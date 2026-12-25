import java.security.SecureRandom;
import java.nio.ByteBuffer;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

class Verifier {
    public static void main(String[] args) throws Exception {
        char[] pass=System.console().readPassword("New demo password: ");
        if(pass==null || pass.length==0)throw new IllegalArgumentException("Password required");
        byte[] salt=new SecureRandom().generateSeed(16);
        var key=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new PBEKeySpec(pass,salt,600000,256));
        System.out.println(Base64.getEncoder().encodeToString(ByteBuffer.allocate(48).put(salt).put(key.getEncoded()).array()));
    }
}
