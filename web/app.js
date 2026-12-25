
'use strict'
const $=s=>document.querySelector(s), page=$('#page'), modal=$('dialog'), detail=$('#detail'), semester=$('#semester')
const names=['Home','Course registration','Faculty directory','Timetable','Curriculum']
const icons=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 4H20V21H4ZM8 9H16M8 14H16','M3 21V18Q3 12 10 12T17 18V21M10 3a4 4 0 1 1 0 8a4 4 0 1 1 0 -8M17 6Q23 8 17 12M19 14L22 20','M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20']
const terms=['I','II','III','IV','V','VI','VII','VIII'],days=['Mon','Tue','Wed','Thu','Fri','Sat']
const periods=['09:30–10:20','10:30–11:20','11:20–12:10','13:00–13:50','13:50–14:40','14:50–15:40','15:40–16:20']
const sample=['DMS DMS - DM OOPC++ OOPC++ ADSAA','OOPC++ OOPC++ - ADSAA ADSAA DMS ASE','TH TH TH DMS DMS DAE DAE','TH TH TH DM ADSAA DAE DAE','TH TH TH DMS DM OOPC++ OOPC++','TH TH TH ES-II ES-II ES-II ES-II'].flatMap(x=>x.split(' '))
const subjects={
 DAE:['Data Analysis Essentials','Mirthipati Satyavathi','RB-220','2501AI06'],
 'OOPC++':['Object Oriented Programming through C++','Dr. Appawala Jayanthi','RB-220','2501CS08'],
 ADSAA:['Advanced Data Structures & Algorithm Analysis','Ponnada Latha Sree','RB-221','2501CS10'],
 DMS:['Database Management Systems','Dr. M V B Murali Krishna M','RB-221','2501IT05'],
 ASE:['Agile Software Engineering','Chikkala Lova Lakshmi','RB-221','2501IT07'],
 DM:['Discrete Mathematics','Dadi Sandhya Saraswathi','RB-221','2501MA08'],
 'ES-II':['Employability Skills - II','Marni Srinu','RB-301','2501UC13'],
 TH:['Technical Hour','Surampudi Nagendra Ganapathi','AGBI-2.1','TH']}
const hours=i=>i===36?'10:20–11:10':i===18?'13:51–14:40':periods[i%7]
const when=i=>days[Math.floor(i/7)]+' · '+hours(i)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sum=list=>list.reduce((a,c)=>a+c.credits,0)
const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
let catalog,rows,all,term,registered,tab=0,notice,reference=false
const person=id=>catalog.faculty.find(f=>f.id===+id)
const course=(code,slot)=>slot==='E1'&&code==='2501AI07'?catalog.cv:all.find(c=>c.code===code)
const rowFor=s=>rows.find(r=>r.slot===s)
const face=f=>`<div class="person"><img src="photos/${f.id}.jpg" alt=""><span>${esc(f.name)}<sub>${esc(f.role)}</sub></span></div>`
const count=(c,f)=>c.matches[f.id]
const matches=c=>catalog.faculty.filter(f=>count(c,f)!=null).sort((a,b)=>count(c,b)-count(c,a))
const taught=n=>n<0?"Semester III sample · count unavailable":`Taught ${n} ${n===1?'time':'times'}`
const blank=t=>`<div class="empty">${t}</div>`
function toast(t){clearTimeout(notice);$('#toast').hidden=false;$('#toast').textContent=t;notice=setTimeout(()=>$('#toast').hidden=true,3200)}
let hosted=false
const storageKey='cse-demo-schedule-v1'
async function api(path,form={}){
 const body=new URLSearchParams(form)
 const saved=localStorage.getItem(storageKey)
 if(saved!==null)body.set('saved',saved)
 const res=await fetch('/api/'+path,{method:'POST',headers:{'X-Portal':'1'},body})
 const out=await res.json()
 if(!res.ok){if(res.status===401&&path!=='login')signout();throw Error(out)}
 if(path==='login')hosted=out.hosted
 if(hosted&&Array.isArray(out)){
  localStorage.setItem(storageKey,out.map(r=>[r.slot,r.code,r.teacher,r.time,r.times.join(',')].join(':')).join(';'))
 }
 return out
}
function signout(){
 modal.close();$('#portal').hidden=true;$('#welcome').hidden=false;$('#login').reset();page.innerHTML='';detail.innerHTML=''
 $('#login').password.type='password';$('#show').textContent='Show'
}
function enter(){$('#intro').hidden=true;$('#welcome').hidden=false}
const timer=setTimeout(enter,7000)
$('#skip').onclick=()=>{clearTimeout(timer);enter()}
$('#show').onclick=e=>{
 const p=$('#login').password
 p.type=p.type==='password'?'text':'password';e.target.textContent=p.type==='password'?'Show':'Hide'
}
$('#login').onsubmit=async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;$('.error').textContent=''
 try{
  const state=await api('login',new FormData(e.target))
  catalog=state.catalog;rows=state.rows;all=[...catalog.plan.flat(),...catalog.options]
  $('#welcome').hidden=true;$('#portal').hidden=false;e.target.reset()
  semester.innerHTML=terms.map((t,i)=>opt(i,'Semester '+t)).join('');semester.value=3;show(0)
 }catch(err){$('.error').textContent=err.message}finally{btn.disabled=false}
}
$('#logout').onclick=async()=>{try{await api('logout')}finally{signout()}}
$('#close').onclick=()=>modal.close()
semester.onchange=()=>show(tab)
function show(n){
 tab=n;term=catalog.plan[+semester.value];registered=term.map(c=>rowFor(c.code)).filter(Boolean)
 reference=semester.value==='2'&&!registered.length
 $('#title').textContent=names[n]
 $('nav').innerHTML=names.map((name,i)=>`<button data-tab="${i}" class="${n===i?'active':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="${icons[i]}"/></svg>${name}</button>`).join('')
 ;[home,browse,directory,timetable,plan][n]()
}
function home(){
 page.innerHTML=`<div class="hero"><small>SEMESTER ${terms[semester.value]} · 2025 BATCH</small><h2>Welcome, Akhil</h2><p>${registered.length} registered courses &nbsp; · &nbsp; ${sum(registered)} credits</p><button data-tab="1">Manage registration →</button></div>
 <div class="heading"><h2>Registered courses</h2><button data-tab="3">View timetable →</button></div>
 ${registered.length?`<div class="box"><table><thead><tr><th>S.No</th><th>Course code</th><th>Course name</th><th>Credits</th><th>Action</th></tr></thead>
 <tbody>${registered.map((r,i)=>`<tr><td>${i+1}</td><td>${r.code}</td><td><b>${esc(course(r.code,r.slot).title)}</b>${r.teacher?`<sub>${esc(person(r.teacher).name)}</sub>`:''}</td><td>${r.credits}</td><td><button data-edit="${r.slot}">Edit</button></td></tr>`).join('')}</tbody>
 <tfoot><tr><td colspan="3">Total credits</td><td colspan="2">${sum(registered)}</td></tr></tfoot></table></div>`:blank('No registrations yet. Choose Manage registration to get started.')}
 <p class="muted">${hosted?'Student demo · Changes are saved in this browser only.':'Local student demo · Changes are saved on this computer.'}</p>`
}
function browse(){
 page.innerHTML=`<p>Choose a course to compare faculty and select a time.</p><div class="filters"><input type="search" placeholder="Search by title or course code" id="search"><select id="status" aria-label="Registration status"><option>All courses</option><option>Available</option><option>Registered</option></select></div><div id="results"></div>`
 function filter(){
  const list=term.filter(c=>{
   const r=rowFor(c.code),q=$('#search').value.toLowerCase()
   return [true,!r,!!r][$('#status').selectedIndex]&&[c,...catalog.allowed[c.code].map(x=>course(x,c.code))].some(x=>(x.title+x.code).toLowerCase().includes(q))
  })
  $('#results').innerHTML=list.length?`<div class="grid">${list.map(c=>{
   const r=rowFor(c.code),x=r?course(r.code,c.code):c
   return `<div class="card"><div><small>${x.code} · ${x.credits} CREDITS</small><h3>${esc(x.title)}</h3></div>
   <p>${r?`<span class="tag">Registered</span> &nbsp; ${r.times.map(when).join("<br>")}<br>${esc(person(r.teacher)?.name||'Faculty unassigned')}`:c.code.startsWith('E')?catalog.allowed[c.code].length+' elective options':matches(c).length+' faculty matches'}</p><button data-edit="${c.code}">${r?'Edit registration':'Register'}</button></div>`
  }).join('')}</div>`:blank('No courses match these filters.')
 }
 $('#search').oninput=$('#status').onchange=filter;filter()
}
function directory(){
 const options=[...new Set(term.flatMap(c=>catalog.allowed[c.code]))].map(x=>course(x)).filter(Boolean)
 page.innerHTML=`<p>Search all 64 CSE faculty members or filter by a subject from semester ${terms[semester.value]}. Counts show how often each subject was taught.</p>
 <div class="filters"><input type="search" id="search" placeholder="Search name, expertise or designation"><select id="subject" aria-label="Subject">${opt('','All subjects')+options.map(c=>opt(c.code,c.title)).join('')}</select><select id="min" aria-label="Teaching experience">${[0,1,3,5,10].map(n=>opt(n,n?n+'+ times taught':'Any experience')).join('')}</select></div><div id="results"></div>`
 function filter(){
  const c=course($('#subject').value),q=$('#search').value.toLowerCase()
  $('#min').disabled=!c
  const list=(c?matches(c):catalog.faculty).filter(f=>(!c||!+$("#min").value||count(c,f)>=+$('#min').value)&&(f.name+' '+f.role+' '+f.topics).toLowerCase().includes(q))
  $('#results').innerHTML=`<p class="muted">${list.length} faculty members</p><br>`+(list.length?`<div class="grid">${list.map(f=>`<div class="card">${face(f)}${c?`<span class="tag">${esc(c.title)} · ${taught(count(c,f))}</span>`:''}<p class="clip">${esc(f.topics)}</p><button data-profile="${f.id}">View profile →</button></div>`).join('')}</div>`:blank('No matching teaching record. Try another subject or search term.'))
 }
 $('#search').oninput=$('#subject').onchange=$('#min').onchange=filter;filter()
}
function profile(id){
 const f=person(id)
 detail.innerHTML=`${face(f)}<br><h2>Teaching experience</h2><p>${esc(f.topics)}</p><p class="muted">Numbers in brackets represent times taught. Source · CSE faculty list.</p>`+term.map(c=>{
  const code=catalog.allowed[c.code].find(x=>count(course(x),f)!=null)
  return code?`<button class="wide" data-pick="${c.code}" data-id="${id}" data-code="${code}">${esc(course(code).title)} →</button>`:''
 }).join('')
 modal.showModal()
}
function plan(){
 page.innerHTML=`<p>B.Tech CSE · 2025 intake · 160 credits over eight semesters</p><div class="heading"><h2>Suggested plan · ${sum(term)} credits</h2><button data-tab="1">Register →</button></div>
 <div class="box"><table><thead><tr><th>Code</th><th>Course</th><th>Credits</th></tr></thead>${term.filter(c=>c.code!=='CRT-APT').map(c=>`<tr><td>${c.code}</td><td>${esc(c.title)}</td><td>${c.credits}</td></tr>`).join('')}</table></div>
 ${semester.value==='3'?'<p class="note">The registration screenshot includes CRT-Aptitude and gives Computer Vision 4 credits in place of the 2-credit elective. The minor stream catalogue lists Computer Vision for 3 credits.</p>':''}
 <h2>Minor streams and open electives</h2><div class="filters"><select id="stream" aria-label="Stream">${[...new Set(catalog.options.flatMap(x=>x.streams))].map(x=>opt(x,x)).join('')}</select></div><div id="results"></div>`
 const refresh=()=>$('#results').innerHTML=`<div class="box"><table><thead><tr><th>Code</th><th>Elective</th><th>Credits</th><th>Prerequisite</th></tr></thead>${catalog.options.filter(c=>c.streams.includes($('#stream').value)).map(c=>`<tr><td>${c.code}</td><td>${esc(c.title)}</td><td>${c.credits}</td><td>${esc(c.prereq||'–')}</td></tr>`).join('')}</table></div>`
 $('#stream').onchange=refresh;refresh()
}
function timetable(){
 const list=reference?Object.entries(subjects).map(([key,[title,teacher,room]])=>({key,title,teacher,room})):registered.map(r=>({key:r.code,title:course(r.code,r.slot).title,teacher:person(r.teacher)?.name||'Unassigned',room:'—',slot:r.slot}))
 page.innerHTML=`<div class="filters"><button id="mine" class="${reference?'':'primary'}">My schedule</button><button id="sample" class="${reference?'primary':''}">Semester III sample</button></div>
 <p class="note">${reference?'Semester III · Reference timetable from your screenshot. RB is Ramanujan Bhavan. AGBI is Aditya Global Business Incubator.':'Demo schedule · Choose weekly periods in Edit registration. Faculty choices and times are provisional.'}</p>
 <div class="box"><table class="week"><thead><tr><th>Day</th>${periods.map((s,i)=>`<th>${i+1}<sub>${s}</sub></th>`).join('')}</tr></thead>${days.map((d,j)=>`<tr><th>${d}</th>${periods.map((s,k)=>{
  const i=j*7+k,r=registered.find(a=>a.times.includes(i)),key=reference?sample[i]:r?.code
  return `<td>${hours(i)!==s?`<sub>${hours(i)}</sub>`:''}${reference?key:r?`<button data-edit="${r.slot}">${key}</button>`:'–'}</td>`
 }).join('')}</tr>`).join('')}</table></div>
 ${list.length?`<div class="box"><table><thead><tr><th>Course</th><th>Faculty</th><th>${reference?'Room':'Time'}</th></tr></thead>${list.map(x=>`<tr><td><b>${x.key}</b><sub>${esc(x.title)}</sub></td><td>${esc(x.teacher)}</td><td>${reference?x.room:rowFor(x.slot).times.map(when).join("<br>")}</td></tr>`).join('')}</table></div>`:blank('Register for a course to fill your timetable.')}`
 $('#sample').onclick=()=>{reference=true;timetable()};$('#mine').onclick=()=>{reference=false;timetable()}
}
function edit(slot,pick,preferred){
 const r=rowFor(slot),codes=catalog.allowed[slot],busy=registered.filter(x=>x.slot!==slot).flatMap(x=>x.times)
 let code=preferred||r?.code||codes.find(x=>!rows.some(y=>y.code===x))||codes[0],teacher=+(pick||r?.teacher||0)
 detail.innerHTML=`<small>${r?'EDIT REGISTRATION':'NEW REGISTRATION'}</small><h2 id="course"></h2>
 ${slot.startsWith('E')?`<label>Elective ${slot.slice(1)}<select id="elective">${codes.map(x=>opt(x,x+' · '+course(x,slot).title)).join('')}</select></label>`:''}
 <p class="muted" id="info"></p><label>Faculty preference</label><div class="choices"></div>
 <div id="preset"></div><label>First weekly period · demo schedule<select id="time">${Array.from({length:42},(_,i)=>busy.includes(i)?'':opt(i,when(i))).join('')}</select></label>
 <details><summary>Additional weekly periods</summary><div id="extras"></div></details>
 <p role="alert" class="error"></p><div class="actions">${r?'<button class="danger" id="drop">Drop course</button>':''}<button class="primary" id="save">${r?'Save changes':'Register'}</button></div>`
 if(r)$('#time').value=r.time
 let extras=new Set(r?.times.filter(i=>i!==r.time)||[])
 function extraFields(){
  extras.delete(+$('#time').value)
  $('#extras').innerHTML=Array.from({length:42},(_,i)=>busy.includes(i)||i===+$('#time').value?'':`<label><input type="checkbox" value="${i}" ${extras.has(i)?'checked':''}>${when(i)}</label>`).join('')
  $('summary').textContent='Additional weekly periods ('+extras.size+')'
 }
 $('#extras').onchange=e=>{
  const i=+e.target.value
  if(e.target.checked)extras.add(i);else extras.delete(i)
  $('summary').textContent='Additional weekly periods ('+extras.size+')'
 }
 $('#time').onchange=extraFields
 extraFields()
 const sampleKey=Object.keys(subjects).find(k=>subjects[k][3]===slot)
 if(sampleKey){
  const [,faculty,room]=subjects[sampleKey]
  const id=({DAE:44,'OOPC++':16,ADSAA:41,DMS:17,ASE:55,'ES-II':26})[sampleKey]
  const times=sample.flatMap((k,i)=>k===sampleKey?[i]:[])
  const conflict=times.some(i=>busy.includes(i))
  $('#preset').innerHTML=`<p class="muted">Semester III sample · ${faculty} · ${room}<br>${times.map(when).join(', ')}</p><button id="useSample" ${conflict?'disabled':''}>${conflict?'Sample periods conflict':id?'Use sample faculty and periods':'Use sample periods'}</button>`
  $('#useSample').onclick=()=>{
   teacher=id||0;$('#time').value=times[0];extras=new Set(times.slice(1));extraFields();choices()
   $('.selected')?.scrollIntoView({block:'nearest'})
  }
 }
 function choices(){
  const c=course(code,slot),fs=matches(c)
  $('#course').textContent=c.title
  $('#info').textContent=code+' · '+c.credits+' credits · '+(c.streams?c.streams.join(' / ')+' · ':'')+(fs.length?'Ranked by times taught. Assignments are provisional.':'No matching faculty record in the supplied list.')
  $('.choices').innerHTML=[{id:0},...fs].map(f=>`<button class="${f.id===teacher?'selected':''}" data-teach="${f.id}">${f.id?`<span class="person"><img src="photos/${f.id}.jpg" alt=""><span>${esc(f.name)}<sub>${esc(f.role)} · ${taught(count(c,f))}</sub></span></span>`:'Leave unassigned'}</button>`).join('')
  $('.choices').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   teacher=+b.dataset.teach;$('.choices .selected').classList.remove('selected');b.classList.add('selected')
  }
 }
 if($('#elective')){$('#elective').value=code;$('#elective').onchange=e=>{code=e.target.value;teacher=0;choices()}}
 choices()
 async function save(action){
  try{
   rows=await api(action,{slot,code,teacher,time:$('#time').value,extra:[...extras].join(',')});modal.close();show(tab===2?0:tab);toast(action==='drop'?'Course dropped':'Registration saved')
  }catch(err){$('#detail .error').textContent=err.message}
 }
 $('#save').onclick=()=>save(r?'update':'add')
 if(r)$('#drop').onclick=()=>{if(confirm('Drop '+course(r.code,slot).title+' from your registrations?'))save('drop')}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset
 if(!d)return
 if(d.tab!=null)show(+d.tab)
 if(d.edit)edit(d.edit)
 if(d.profile)profile(d.profile)
 if(d.pick)edit(d.pick,d.id,d.code)
})

