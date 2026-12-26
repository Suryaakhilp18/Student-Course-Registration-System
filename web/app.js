
'use strict'
const $=s=>document.querySelector(s), page=$('#page'), modal=$('dialog'), detail=$('#detail'), semester=$('#semester')
const names=['Home','Course registration','Faculty directory','Timetable','Curriculum']
const icons=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 4H20V21H4ZM8 9H16M8 14H16','M3 21V18Q3 12 10 12T17 18V21M10 3a4 4 0 1 1 0 8a4 4 0 1 1 0 -8M17 6Q23 8 17 12M19 14L22 20','M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20']
const terms=['I','II','III','IV','V','VI','VII','VIII'],days=['Mon','Tue','Wed','Thu','Fri','Sat']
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

const periods=['09:30-10:20','10:20-11:10','11:20-12:10','13:10-14:00','14:00-14:50','15:00-15:50','15:50-16:30']
const past=()=>+semester.value<3
const block=i=>semester.value!=='3'?'':i>=38?'TH':i>=35?'CRT':i>=14&&i%7<3?'TH':''
const hours=i=>periods[i%7]
const when=i=>days[Math.floor(i/7)]+' · '+hours(i)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sum=list=>list.reduce((a,c)=>a+c.credits,0)
const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
let catalog,rows,all,term,registered,tab=0,notice
const person=id=>catalog.faculty.find(f=>f.id===+id)
const course=(code,slot)=>slot==='E1'&&code==='2501AI07'?catalog.cv:all.find(c=>c.code===code)
const rowFor=s=>rows.find(r=>r.slot===s)
const face=f=>`<div class="person"><img src="photos/${f.id}.jpg" alt=""><span>${esc(f.name)}<sub>${esc(f.role)}</sub></span></div>`
const count=(c,f)=>c.matches[f.id]
const matches=c=>catalog.faculty.filter(f=>count(c,f)!=null&&count(c,f)!==0).sort((a,b)=>count(c,b)-count(c,a))
const taught=n=>n<0?"Semester III sample · count unavailable":`Taught ${n} ${n===1?'time':'times'}`
const blank=t=>`<div class="empty">${t}</div>`
function toast(t){clearTimeout(notice);$('#toast').hidden=false;$('#toast').textContent=t;notice=setTimeout(()=>$('#toast').hidden=true,3200)}
let hosted=false
const storageKey='cse-demo-schedule-v1'
async function api(path,form={}){
 const body=new URLSearchParams(form)
 let saved=localStorage.getItem(storageKey)
 // Preserve earlier browser registrations while removing periods now reserved for TH and CRT.
 if(saved && !localStorage.getItem(storageKey+'-updated')){
  const old=saved.split(';').map(line=>line.split(':'))
  const current=old.filter(r=>/^(E1|2501(MA09|IT06|CS13|AI02|CS11|AI34|UC14|AC03))$/.test(r[0]))
  const free=Array.from({length:35},(_,i)=>i).filter(i=>i<14||i%7>=3)
  const used=new Set()
  for(const r of current){
   const times=[...new Set([+r[3],...r[4].split(',').filter(Boolean).map(Number)])].filter(i=>free.includes(i))
   times.forEach(i=>used.add(i))
   r[3]=times[0];r[4]=times.slice(1).join(',')
  }
  for(const r of current)if(r[3]==null){
   const t=free.find(i=>!used.has(i));if(t==null)throw Error('No free periods for this schedule.')
   r[3]=t;used.add(t)
  }
  saved=old.map(r=>r.join(':')).join(';')
 }
 if(saved!==null)body.set('saved',saved)
 const res=await fetch('/api/'+path,{method:'POST',headers:{'X-Portal':'1'},body})
 const out=await res.json()
 if(!res.ok){if(res.status===401&&path!=='login')signout();throw Error(out)}
 if(path==='login'){
  hosted=out.hosted
  if(hosted&&saved!==null){localStorage.setItem(storageKey,saved);localStorage.setItem(storageKey+'-updated','1')}
 }
 if(hosted&&Array.isArray(out)){
  localStorage.setItem(storageKey,out.map(r=>[r.slot,r.code,r.teacher,r.time,r.times.join(',')].join(':')).join(';'))
 }
 return out
}
function signout(){
 modal.close();$('#portal').hidden=true;$('#welcome').hidden=false;$('#login').reset();page.innerHTML='';detail.innerHTML=''
 $('#login').password.type='password';$('#show').textContent='Show'
}
const intro = $('#intro')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function enter(){
 clearTimeout(timer)
 intro.hidden = true
 $('#welcome').hidden = false
}
const timer = setTimeout(enter, reduced ? 1500 : 9900)
$('#skip').onclick = enter
if(!reduced){
 const photos = [...intro.querySelectorAll('.shot')]
 Promise.race([
  Promise.allSettled(photos.map(photo => photo.decode())),
  new Promise(resolve => setTimeout(resolve, 650))
 ]).then(()=>{
  if(intro.hidden) return
  intro.classList.add('playing')
  intro.onanimationend = event => {
   if(event.animationName === 'land') enter()
  }
 })
}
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
semester.onchange=()=>{Object.assign(filters,{subject:'',q:'',min:0,role:''});show(tab)}
function show(n){
 tab=n;term=catalog.plan[+semester.value];registered=term.map(c=>rowFor(c.code)).filter(Boolean)
 if(past())registered=term.map(c=>({...c,slot:c.code,times:[]}))
 $('#title').textContent=names[n]
 $('nav').innerHTML=names.map((name,i)=>`<button data-tab="${i}" class="${n===i?'active':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="${icons[i]}"/></svg>${name}</button>`).join('')
 ;[home,browse,directory,timetable,plan][n]()
}
function historyTable(){
 page.innerHTML=`<div class="hero"><small>SEMESTER ${terms[semester.value]} / 2025 BATCH</small><h2>Registration history</h2><p>${term.length} courses &middot; ${sum(term)} credits</p></div>
 <div class="heading"><h2>Registered courses</h2><span class="tag">Previous semester</span></div>
 <div class="box"><table><thead><tr><th>S.No</th><th>Course code</th><th>Course name</th><th>Credits</th></tr></thead><tbody>${term.map((c,i)=>`<tr><td>${i+1}</td><td>${c.code}</td><td>${esc(c.title)}</td><td>${c.credits}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Total credits</td><td>${sum(term)}</td></tr></tfoot></table></div>`
}
function home(){
 if(past())return historyTable()
 page.innerHTML=`<div class="hero"><small>SEMESTER ${terms[semester.value]} · 2025 BATCH</small><h2>Welcome, Akhil</h2><p>${registered.length} registered courses &nbsp; · &nbsp; ${sum(registered)} credits</p><button data-tab="1">Manage registration →</button></div>
 <div class="heading"><h2>Registered courses</h2><button data-tab="3">View timetable →</button></div>
 ${registered.length?`<div class="box"><table><thead><tr><th>S.No</th><th>Course code</th><th>Course name</th><th>Credits</th><th>Action</th></tr></thead>
 <tbody>${registered.map((r,i)=>`<tr><td>${i+1}</td><td>${r.code}</td><td><b>${esc(course(r.code,r.slot).title)}</b>${r.teacher?`<sub>${esc(person(r.teacher).name)}</sub>`:''}</td><td>${r.credits}</td><td>${r.slot==='CRT-APT'?'<span class="tag">Fixed</span>':`<button data-edit="${r.slot}">Edit</button>`}</td></tr>`).join('')}</tbody>
 <tfoot><tr><td colspan="3">Total credits</td><td colspan="2">${sum(registered)}</td></tr></tfoot></table></div>`:blank('No registrations yet. Choose Manage registration to get started.')}
 <p class="muted">${hosted?'Student demo · Changes are saved in this browser only.':'Local student demo · Changes are saved on this computer.'}</p>`
}
function browse(){
 if(past())return historyTable()
 page.innerHTML=`<p>Choose a course to compare faculty and select a time.</p><div class="filters"><input type="search" placeholder="Search by title or course code" id="search"><select id="status" aria-label="Registration status"><option>All courses</option><option>Available</option><option>Registered</option></select></div><div id="results"></div>`
 function filter(){
  const list=term.filter(c=>{
   const r=rowFor(c.code),q=$('#search').value.toLowerCase()
   return [true,!r,!!r][$('#status').selectedIndex]&&[c,...catalog.allowed[c.code].map(x=>course(x,c.code))].some(x=>(x.title+x.code).toLowerCase().includes(q))
  })
  $('#results').innerHTML=list.length?`<div class="grid">${list.map(c=>{
   const r=rowFor(c.code),x=r?course(r.code,c.code):c
   return `<div class="card"><div><small>${x.code} · ${x.credits} CREDITS</small><h3>${esc(x.title)}</h3></div>
   <p>${r?`<span class="tag">Registered</span> &nbsp; ${r.times.map(when).join("<br>")}<br>${esc(person(r.teacher)?.name||'Faculty unassigned')}`:c.code.startsWith('E')?catalog.allowed[c.code].length+' elective options':matches(c).length+' faculty matches'}</p><button data-edit="${c.code}" ${c.code==='CRT-APT'?'disabled':''}>${c.code==='CRT-APT'?'Fixed session':r?'Edit registration':'Register'}</button></div>`
  }).join('')}</div>`:blank('No courses match these filters.')
 }
 $('#search').oninput=$('#status').onchange=filter;filter()
}

const filters={subject:'',q:'',min:0,role:'',sort:'experience'}
const normalized=t=>t.toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()
function directory(){
 const options=[...new Set(term.flatMap(c=>catalog.allowed[c.code]))].map(x=>course(x)).filter(Boolean)
 if(filters.subject!=='all'&&!options.some(c=>c.code===filters.subject))filters.subject=''
 const roleOf=f=>/assoc/i.test(f.role)?'Associate professor':/asst|assistant/i.test(f.role)?'Assistant professor':'Professor'
 page.innerHTML=`<p>Compare faculty by subject and number of times taught.</p>
 <div class="filterPanel">
 <label>Subject<select id="subject">${opt('','Semester '+terms[semester.value]+' subjects')+options.map(c=>opt(c.code,c.title)).join('')+opt('all','Entire department')}</select></label>
 <label>Search<input type="search" id="search" placeholder="Name or expertise"></label>
 <label>Times taught<select id="min">${[0,1,3,5,10,15].map(n=>opt(n,n?n+' or more':'Any')).join('')}</select></label>
 <label>Designation<select id="designation">${opt('','Any designation')+[...new Set(catalog.faculty.map(roleOf))].map(x=>opt(x,x)).join('')}</select></label>
 <label>Sort by<select id="sort">${opt('experience','Most times taught')+opt('name','Name A to Z')}</select></label>
 <button id="reset">Clear filters</button></div><div id="results"></div>`
 function filter(){
  const q=normalized(filters.q),specific=options.find(c=>c.code===filters.subject)
  const pool=specific?[specific]:filters.subject==='all'?all:options
  const results=[]
  for(const f of catalog.faculty){
   if(filters.role&&roleOf(f)!==filters.role)continue
   const hitName=normalized(f.name).includes(q)
   const relevant=pool.filter(c=>count(c,f)!=null&&count(c,f)!==0&&(!+filters.min||count(c,f)>=+filters.min))
   const found=relevant.filter(c=>hitName||normalized(c.title+' '+c.code).includes(q))
   if(!found.length&&!(filters.subject==='all'&&!+filters.min&&(hitName||(!options.some(c=>normalized(c.title)===q)&&normalized(f.topics).includes(q)))))continue
   found.sort((a,b)=>count(b,f)-count(a,f))
   results.push({f,found,score:found.length?count(found[0],f):-2})
  }
  results.sort((a,b)=>(filters.sort==='experience'?b.score-a.score:0)||a.f.name.localeCompare(b.f.name))
  $('#results').innerHTML=`<div class="heading"><h3>${results.length} ${results.length===1?'match':'matches'}</h3><span class="muted">${esc(specific?.title||$('#subject').selectedOptions[0].textContent)}</span></div>`+(results.length?`<div class="grid">${results.map(({f,found})=>`<div class="card">${face(f)}${found.length?found.slice(0,3).map(c=>`<span class="tag">${esc(c.title)} · ${taught(count(c,f))}</span>`).join(''):`<p class="clip">${esc(f.topics)}</p>`}<button data-profile="${f.id}">View profile →</button></div>`).join('')}</div>`:blank('No faculty match all selected filters. Try a different subject or a lower teaching count.'))
 }
 for(const [id,key] of Object.entries({subject:'subject',search:'q',min:'min',designation:'role',sort:'sort'})){
  const el=$('#'+id);el.value=filters[key]
  el[id==='search'?'oninput':'onchange']=()=>{filters[key]=el.value;filter()}
 }
 $('#reset').onclick=()=>{Object.assign(filters,{subject:'',q:'',min:0,role:'',sort:'experience'});directory()}
 filter()
}
function profile(id){
 const f=person(id)
 detail.innerHTML=`${face(f)}<br><h2>Teaching experience</h2><p>${esc(f.topics)}</p><p class="muted">Numbers in brackets represent times taught. Source · CSE faculty list.</p>`+term.filter(()=>!past()).map(c=>{
  const code=catalog.allowed[c.code].find(x=>(!filters.subject||filters.subject==='all'||filters.subject===x)&&count(course(x),f)!=null&&count(course(x),f)!==0)
  return code?`<button class="wide" data-pick="${c.code}" data-id="${id}" data-code="${code}">${esc(course(code).title)} →</button>`:''
 }).join('')
 modal.showModal()
}
function plan(){
 page.innerHTML=`<p>B.Tech CSE · 2025 intake · 160 credits over eight semesters</p><div class="heading"><h2>Suggested plan · ${sum(term)} credits</h2><button data-tab="1">${past()?'View registrations':'Register'} →</button></div>
 <div class="box"><table><thead><tr><th>Code</th><th>Course</th><th>Credits</th></tr></thead>${term.filter(c=>c.code!=='CRT-APT').map(c=>`<tr><td>${c.code}</td><td>${esc(c.title)}</td><td>${c.credits}</td></tr>`).join('')}</table></div>
 ${semester.value==='3'?'<p class="note">The registration screenshot includes CRT-Aptitude and gives Computer Vision 4 credits in place of the 2-credit elective. The minor stream catalogue lists Computer Vision for 3 credits.</p>':''}
 <h2>Minor streams and open electives</h2><div class="filters"><select id="stream" aria-label="Stream">${[...new Set(catalog.options.flatMap(x=>x.streams))].map(x=>opt(x,x)).join('')}</select></div><div id="results"></div>`
 const refresh=()=>$('#results').innerHTML=`<div class="box"><table><thead><tr><th>Code</th><th>Elective</th><th>Credits</th><th>Prerequisite</th></tr></thead>${catalog.options.filter(c=>c.streams.includes($('#stream').value)).map(c=>`<tr><td>${c.code}</td><td>${esc(c.title)}</td><td>${c.credits}</td><td>${esc(c.prereq||'–')}</td></tr>`).join('')}</table></div>`
 $('#stream').onchange=refresh;refresh()
}

function timetable(){
 const historical=semester.value==='2'
 const meetings=past()?[]:registered
 const draw=i=>{
  if(historical){
   const key=sample[i]
   return key==='-'?'<td class="free">-</td>':`<td title="${esc(subjects[key][0])}">${key}</td>`
  }
  const fixed=block(i),r=meetings.find(a=>a.times.includes(i))
  if(fixed)return `<td class="${fixed}">${fixed}</td>`
  if(!r)return '<td class="free">–</td>'
  const title=course(r.code,r.slot).title
  return `<td><button data-edit="${r.slot}" title="${esc(title)}">${r.code}</button></td>`
 }
 page.innerHTML=`<div class="heading"><h2>${historical?'Semester III reference':'Weekly schedule'}</h2><span class="muted">Semester ${terms[semester.value]} · 24-hour clock</span></div>
 <div class="box"><table class="week"><thead><tr><th>Day</th>${periods.map((s,i)=>`${i===3?'<th class="lunch">Lunch<sub>12:10–13:10</sub></th>':''}<th>${i+1}<sub>${s}</sub></th>`).join('')}</tr></thead>
 <tbody>${days.map((day,j)=>`<tr><th scope="row">${day}</th>${periods.map((_,k)=>`${k===3&&j===0?'<td class="lunch" rowspan="6">Lunch<br>break</td>':''}${draw(j*7+k)}`).join('')}</tr>`).join('')}</tbody></table></div>
 ${semester.value==='3'?'<div class="legend"><strong>TH</strong> T-Hub <strong>CRT</strong> Campus recruitment training</div>':''}
 <p class="muted">${historical?'Earlier sample mapped to the current bell times.':past()?'No historical period assignments were supplied.':'Select a course code to edit its demo periods.'} Lunch is reserved from 12:10 to 13:10 each day.</p>
 <div class="heading"><h2>Course details</h2><button data-tab="1">${past()?'View registrations':'Manage registration'} →</button></div>
 ${historical?`<div class="box"><table><thead><tr><th>Course</th><th>Faculty</th><th>Room</th></tr></thead>${Object.entries(subjects).map(([key,[title,name,room]])=>`<tr><td>${key}<sub>${esc(title)}</sub></td><td>${esc(name)}</td><td>${room}</td></tr>`).join('')}</table></div>`:meetings.length?`<div class="box"><table><thead><tr><th>Course</th><th>Faculty</th><th>Periods</th></tr></thead>${registered.map(r=>`<tr><td><b>${r.code}</b><sub>${esc(course(r.code,r.slot).title)}</sub></td><td>${esc(person(r.teacher)?.name||'Unassigned')}</td><td>${r.times.map(when).join('<br>')}</td></tr>`).join('')}</table></div>`:blank('No periods recorded for this semester.')}`
}
function edit(slot,pick,preferred){
 if(past()||slot==='CRT-APT')return
 const r=rowFor(slot),codes=catalog.allowed[slot],busy=registered.filter(x=>x.slot!==slot).flatMap(x=>x.times)
 let code=preferred||r?.code||codes.find(x=>!rows.some(y=>y.code===x))||codes[0],teacher=+(pick||r?.teacher||0)
 detail.innerHTML=`<small>${r?'EDIT REGISTRATION':'NEW REGISTRATION'}</small><h2 id="course"></h2>
 ${slot.startsWith('E')?`<label>Elective ${slot.slice(1)}<select id="elective">${codes.map(x=>opt(x,x+' · '+course(x,slot).title)).join('')}</select></label>`:''}
 <p class="muted" id="info"></p><label>Faculty preference</label><div class="choices"></div>
 <div id="preset"></div><label>First weekly period · demo schedule<select id="time">${Array.from({length:42},(_,i)=>block(i)||busy.includes(i)?'':opt(i,when(i))).join('')}</select></label>
 <details><summary>Additional weekly periods</summary><div id="extras"></div></details>
 <p role="alert" class="error"></p><div class="actions">${r?'<button class="danger" id="drop">Drop course</button>':''}<button class="primary" id="save">${r?'Save changes':'Register'}</button></div>`
 if(r)$('#time').value=r.time
 let extras=new Set(r?.times.filter(i=>i!==r.time)||[])
 function extraFields(){
  extras.delete(+$('#time').value)
  $('#extras').innerHTML=Array.from({length:42},(_,i)=>block(i)||busy.includes(i)||i===+$('#time').value?'':`<label><input type="checkbox" value="${i}" ${extras.has(i)?'checked':''}>${when(i)}</label>`).join('')
  $('summary').textContent='Additional weekly periods ('+extras.size+')'
 }
 $('#extras').onchange=e=>{
  const i=+e.target.value
  if(e.target.checked)extras.add(i);else extras.delete(i)
  $('summary').textContent='Additional weekly periods ('+extras.size+')'
 }
 $('#time').onchange=extraFields
 extraFields()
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

