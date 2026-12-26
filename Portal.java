import com.sun.net.httpserver.*;
import com.fasterxml.jackson.jr.ob.JSON;
import java.nio.file.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import java.sql.*;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.PBEKeySpec;
import static java.nio.charset.StandardCharsets.UTF_8;

public class Portal {
    static final boolean hosted="1".equals(System.getenv("PORTAL_HOSTED"));
    static String verifier() throws Exception {
        String value=System.getenv("PORTAL_VERIFIER");
        if(value!=null && !value.isBlank())return value.trim();
        if(Files.exists(Path.of("demo.hash")))return Files.readString(Path.of("demo.hash")).trim();
        var console=System.console();
        if(console==null || hosted)throw new IllegalStateException("Configure PORTAL_VERIFIER first.");
        char[] password=console.readPassword("Choose a password for the local demo account: ");
        if(password==null || password.length==0)throw new IllegalArgumentException("Password required");
        byte[] salt=new SecureRandom().generateSeed(16);
        var key=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new PBEKeySpec(password,salt,600000,256));
        return Base64.getEncoder().encodeToString(java.nio.ByteBuffer.allocate(48).put(salt).put(key.getEncoded()).array());
    }
    static String sign(String payload)throws Exception{
        Mac mac=Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(verifier().getBytes(UTF_8),"HmacSHA256"));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(payload.getBytes(UTF_8)));
    }
    static boolean valid(String token,long now)throws Exception{
        if(!hosted)return sessions.containsKey(token);
        String[] p=token.split(":",-1);
        return p.length==3 && p[0].matches("[0-9]{13}") && Long.parseLong(p[0])>now &&
            MessageDigest.isEqual(p[2].getBytes(UTF_8),sign(p[0]+":"+p[1]).getBytes(UTF_8));
    }
    // Rebuild a browser's demo schedule in one transaction. Never share its changes with another request.
    static void restore(String saved)throws Exception{
        if(saved==null)return;
        run("DELETE FROM registration WHERE roll=? AND slot<>'CRT-APT'",ROLL);
        if(saved.isEmpty())return;
        for(String row:saved.split(";")){
            String[] p=row.split(":",-1);
            if(p.length!=5)throw new IllegalArgumentException("Invalid saved schedule.");
            if(semesters.getOrDefault(p[0],4)<4 || p[0].equals("CRT-APT"))continue;
            change("add",Map.of("slot",p[0],"code",p[1],"teacher",p[2],"time",p[3],"extra",p[4]));
        }
    }
    static final String ROLL="25B11CS717";
    static final JSON json=JSON.std;
    static final Map<String,Long> sessions=new ConcurrentHashMap<>();
    static Connection db;
    static Map<String,Object> data;
    static final Map<String,List<String>> allowed=new HashMap<>();
    static final Map<String,Map<String,Object>> courses=new LinkedHashMap<>();
    static final Map<String,Integer> semesters=new HashMap<>();
    static int port;

    static PreparedStatement query(String sql,Object... args) throws SQLException {
        PreparedStatement p=db.prepareStatement(sql);
        for(int i=0;i<args.length;i++) p.setObject(i+1,args[i]);
        return p;
    }
    static void run(String sql,Object... args) throws SQLException {
        try(var p=query(sql,args)){p.executeUpdate();}
    }
    @SuppressWarnings("unchecked")
    static void setup(String file) throws Exception {
        data=json.mapFrom(Files.readString(Path.of("catalog.json")));
        int sem=0;
        for(var term:(List<List<Map<String,Object>>>)data.get("plan")){
            sem++;
            for(var c:term){
                String slot=(String)c.get("code");
                semesters.put(slot,sem);
                List<String> choices=new ArrayList<>();
                if(slot.matches("E[0-9]+")){
                    for(var opt:(List<Map<String,Object>>)data.get("options")){
                        if(!opt.get("credits").equals(c.get("credits"))) continue;
                        String code=(String)opt.get("code");
                        courses.put(code,opt);
                        choices.add(code);
                    }
                    if(slot.equals("E1")) choices.add(0,"2501AI07");
                } else {
                    courses.put(slot,c);
                    choices.add(slot);
                }
                allowed.put(slot,choices);
            }
        }
        data.put("allowed",allowed);
        db=DriverManager.getConnection(hosted?"jdbc:hsqldb:mem:portal":"jdbc:hsqldb:file:"+file+";shutdown=true","SA","");
        db.setAutoCommit(false);
        for(String sql:Files.readString(Path.of("schema.sql")).split(";")) if(!sql.isBlank()) run(sql);
        try(var p=query("SELECT roll FROM student");var r=p.executeQuery()){
            if(!r.next()){
                run("INSERT INTO student VALUES(?,?,?)",ROLL,"P. Surya Akhil",verifier());
                for(var f:(List<Map<String,Object>>)data.get("faculty"))
                    run("INSERT INTO faculty VALUES(?,?,?,?)",f.get("id"),f.get("name"),f.get("role"),f.get("topics"));
                for(var c:courses.values())
                    run("INSERT INTO course VALUES(?,?,?)",c.get("code"),c.get("title"),c.get("credits"));
                int time=0;
                for(var c:((List<List<Map<String,Object>>>)data.get("plan")).get(3)){
                    String slot=(String)c.get("code");
                    int period=new int[]{0,35,8,12,17,20,24,26,31,34}[time++];
                    run("INSERT INTO registration VALUES(?,?,?,?,?,?,?)",ROLL,4,slot,allowed.get(slot).getFirst(),null,period,slot.equals("E1")?4:c.get("credits"));
                    run("INSERT INTO meeting VALUES(?,?,?,?)",ROLL,slot,4,period);
                }
            }
        }
        // Migrate pre-existing demo slots before applying the weekly reservations.
        List<String> displaced=new ArrayList<>();
        try(var p=query("SELECT slot,period_id FROM registration WHERE semester=4");var r=p.executeQuery()){
            while(r.next())if(reserved(r.getInt(2))||r.getString(1).equals("CRT-APT"))displaced.add(r.getString(1));
        }
        run("DELETE FROM meeting WHERE semester=4 AND period_id IN (14,15,16,21,22,23,28,29,30,35,36,37,38,39,40,41)");
        run("DELETE FROM registration WHERE slot='CRT-APT'");
        for(String slot:displaced){
            if(slot.equals("CRT-APT"))continue;
            for(int i=0;i<35;i++){
                if(reserved(i))continue;
                try(var p=query("SELECT slot FROM meeting WHERE semester=4 AND period_id=?",i);var r=p.executeQuery()){
                    if(r.next())continue;
                }
                run("UPDATE registration SET period_id=? WHERE slot=?",i,slot);
                run("INSERT INTO meeting VALUES(?,?,4,?)",ROLL,slot,i);
                break;
            }
        }
        run("INSERT INTO registration VALUES(?,4,'CRT-APT','CRT-APT',NULL,35,0)",ROLL);
        for(int i=35;i<38;i++)run("INSERT INTO meeting VALUES(?,'CRT-APT',4,?)",ROLL,i);
        db.commit();
        Runtime.getRuntime().addShutdownHook(new Thread(()->{try{db.close();}catch(Exception ignored){}}));
    }
    static boolean login(String roll,String pass) throws Exception {
        try(var p=query("SELECT verifier FROM student WHERE roll=?",roll.trim().toUpperCase(Locale.ROOT));var r=p.executeQuery()){
            if(!r.next())return false;
            byte[] hash=Base64.getDecoder().decode(r.getString(1));
            var spec=new PBEKeySpec(pass.toCharArray(),Arrays.copyOf(hash,16),600000,256);
            return MessageDigest.isEqual(Arrays.copyOfRange(hash,16,48),SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded());
        }
    }
    static List<Object> registrations() throws Exception {
        var rows=new ArrayList<Object>();
        Map<String,List<Integer>> times=new HashMap<>();
        try(var p=query("SELECT slot,period_id FROM meeting WHERE roll=? ORDER BY period_id",ROLL);var r=p.executeQuery()){
            while(r.next())times.computeIfAbsent(r.getString(1),k->new ArrayList<>()).add(r.getInt(2));
        }
        try(var p=query("SELECT slot,code,instructor,period_id,credits FROM registration WHERE roll=?",ROLL);var r=p.executeQuery()){
            while(r.next())rows.add(Map.of("slot",r.getString(1),"code",r.getString(2),"teacher",r.getInt(3),"time",r.getInt(4),"times",times.getOrDefault(r.getString(1),List.of(r.getInt(4))),"credits",r.getInt(5)));
        }
        return rows;
    }
    static boolean reserved(int i){return i>=35 || i>=14 && i%7<3;}
    static void change(String action,Map<String,String> form) throws Exception {
        String slot=form.getOrDefault("slot",""),code=form.getOrDefault("code","");
        if(!allowed.containsKey(slot))throw new IllegalArgumentException("Invalid course.");
        int sem=semesters.get(slot);
        if(sem<4 || slot.equals("CRT-APT"))throw new IllegalArgumentException("This registration is fixed.");
        if(action.equals("drop")){
            try(var p=query("DELETE FROM registration WHERE roll=? AND slot=?",ROLL,slot)){
                if(p.executeUpdate()!=1)throw new IllegalArgumentException("Registration already removed.");
            }
            return;
        }
        if(!allowed.get(slot).contains(code))throw new IllegalArgumentException("Select an eligible course.");
        int id=Integer.parseInt(form.getOrDefault("teacher","0")),time=Integer.parseInt(form.getOrDefault("time","-1"));
        var course=courses.get(code);
        if(sem==4 && reserved(time))throw new IllegalArgumentException("Period reserved for TH or CRT.");
        if(time<0||time>=42 || (id!=0 && !((Map<?,?>)course.get("matches")).containsKey(""+id)))
            throw new IllegalArgumentException("Choose a listed instructor and time.");
        Object credits=slot.equals("E1")&&code.equals("2501AI07")?4:course.get("credits");
        if(action.equals("add")) run("INSERT INTO registration VALUES(?,?,?,?,?,?,?)",ROLL,sem,slot,code,id==0?null:id,time,credits);
        else try(var p=query("UPDATE registration SET code=?,instructor=?,period_id=?,credits=? WHERE roll=? AND slot=?",code,id==0?null:id,time,credits,ROLL,slot)){
            if(p.executeUpdate()!=1)throw new IllegalArgumentException("Register first.");
        }
        run("DELETE FROM meeting WHERE roll=? AND slot=?",ROLL,slot);
        var times=new TreeSet<Integer>();
        times.add(time);
        for(String part:form.getOrDefault("extra","").split(",")){
            if(part.isEmpty())continue;
            int t=Integer.parseInt(part);
            if(sem==4 && reserved(t))throw new IllegalArgumentException("Period reserved for TH or CRT.");
            if(t<0||t>=42)throw new IllegalArgumentException("Unknown period.");
            times.add(t);
        }
        for(int t:times)run("INSERT INTO meeting VALUES(?,?,?,?)",ROLL,slot,sem,t);
    }
    static void send(HttpExchange x,int status,Object body)throws Exception{
        byte[] b=json.asBytes(body);
        x.getResponseHeaders().set("Content-Type","application/json; charset=utf-8");
        x.sendResponseHeaders(status,b.length);
        x.getResponseBody().write(b);
    }
    static synchronized void api(HttpExchange x,String action)throws Exception{
        if(!"POST".equals(x.getRequestMethod())||!"1".equals(x.getRequestHeaders().getFirst("X-Portal"))){send(x,403,"Access denied");return;}
        Map<String,String> form=new HashMap<>();
        for(String pair:new String(x.getRequestBody().readNBytes(32768),UTF_8).split("&")){
            String[] kv=pair.split("=",2);
            if(kv.length==2)form.put(kv[0],URLDecoder.decode(kv[1],UTF_8));
        }
        long now=System.currentTimeMillis();
        sessions.values().removeIf(v->v<now);
        String token="";
        for(String c:Objects.toString(x.getRequestHeaders().getFirst("Cookie"),"").split("; *"))
            if(c.startsWith("auSession="))token=c.substring(10);
        if(action.equals("login")){
            if(!login(form.getOrDefault("roll",""),form.getOrDefault("password",""))){send(x,401,"Check your roll number and password.");return;}
            token=UUID.randomUUID().toString();
            if(hosted){token=(now+3600000)+":"+token;token+=":"+sign(token);}
            else sessions.put(token,now+3600000);
            x.getResponseHeaders().set("Set-Cookie","auSession="+token+"; HttpOnly; SameSite=Strict; Path=/"+(hosted?"; Secure":""));
        }
        if(!valid(token,now)){send(x,401,"Please sign in again.");return;}
        if(action.equals("logout")){
            sessions.remove(token);
            x.getResponseHeaders().set("Set-Cookie","auSession=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/"+(hosted?"; Secure":""));
            send(x,200,true);return;
        }
        boolean mutate=Set.of("add","update","drop").contains(action);
        try {
            if(hosted)restore(form.get("saved"));
            if(mutate)change(action,form);
            if(!hosted)db.commit();
            send(x,200,mutate?registrations():Map.of("catalog",data,"rows",registrations(),"roll",ROLL,"hosted",hosted));
        }
            catch(SQLIntegrityConstraintViolationException e){
                db.rollback();
                send(x,409,e.getMessage().matches("(?s).*UNIQUE_(PERIOD|MEETING).*")?"Another class already uses this time.":"Course or elective slot already registered.");return;
            }catch(IllegalArgumentException e){db.rollback();send(x,400,e.getMessage());return;}
            catch(Exception e){db.rollback();throw e;}
            finally{if(hosted)db.rollback();}
    }
    public static void main(String[] args)throws Exception{
        port=hosted?Integer.parseInt(System.getenv().getOrDefault("PORT","80")):args.length>0?Integer.parseInt(args[0]):8787;
        setup(args.length>1?args[1]:"data/aditya");
        var server=HttpServer.create(new InetSocketAddress(hosted?"0.0.0.0":"127.0.0.1",port),0);
        server.createContext("/",x->{
            try{
                x.getResponseHeaders().set("Cache-Control","no-store");
                x.getResponseHeaders().set("X-Frame-Options","DENY");
                String path=x.getRequestURI().getPath();
                if(path.startsWith("/api/")){api(x,path.substring(5));return;}
                if(path.equals("/"))path="/index.html";
                if(!path.matches("/(index\\.html|app\\.js|style\\.css|seal\\.png|university\\.svg|(gate|aerial|walk)\\.webp|photos/[0-9]+\\.jpg)")){send(x,404,"Not found");return;}
                byte[] b=Files.readAllBytes(Path.of("web"+path));
                String type=switch(path.substring(path.lastIndexOf('.')+1)){
                    case "js"->"text/javascript"; case "css"->"text/css"; case "svg"->"image/svg+xml";
                    case "webp"->"image/webp";case "jpg"->"image/jpeg"; case "png"->"image/png";default->"text/html; charset=utf-8";};
                x.getResponseHeaders().set("Content-Type",type);
                x.sendResponseHeaders(200,b.length);x.getResponseBody().write(b);
            }catch(Exception e){e.printStackTrace();try{send(x,500,"Unable to process request.");}catch(Exception ignored){}}
            finally{x.close();}
        });
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
        System.out.println("Ready at http://127.0.0.1:"+port);
        if(Boolean.getBoolean("portal.open") && java.awt.Desktop.isDesktopSupported()){
            try{java.awt.Desktop.getDesktop().browse(URI.create("http://127.0.0.1:"+port));}
            catch(Exception e){System.out.println("Open the address above in your browser.");}
        }
    }
}

