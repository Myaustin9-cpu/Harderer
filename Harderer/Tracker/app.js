const paths={
gear:'M3 7h6m4 0h8M3 17h11m4 0h3M9 4h4v6H9zM14 14h4v6h-4z',
Today:'M3 10L12 3l9 7v11h-6v-7H9v7H3z',
Progress:'M4 20v-6m8 6V4m8 16V9',
Plan:'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15',
Log:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h3',
walk:'M2 20L10 5l5 9 3-5 5 11zM7 11l3 2 3-2',
lift:'M6 6v12m-3-9v6m15-9v12m3-9v6M6 12h12M1 12h2m18 0h2',
food:'M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-6 3-5 11h5',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
water:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z',
photo:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
scale:'M3 4h18v16H3zM7 9q5-4 10 0M12 12l3-4',
check:'M5 12l5 5L20 7',close:'M6 6l12 12M18 6L6 18',next:'M9 6l6 6-6 6'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const $=s=>document.querySelector(s),modal=$('dialog'),key='harderer1',day=86400000,iso=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10),today=()=>iso(new Date()),fmt=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}),blank=()=>({start:today(),logs:{},cal:2200,water:128,goal:180})
let data=JSON.parse(localStorage.getItem(key)||'null')||blank(),page='Today',selected='',real=today()
const wasInterrupted=data.syncPending163===true
if(!data.scaleOptIn||!data.enabled163)data.sync=false
let healthReady163=false
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('Storage unavailable. Export a backup before closing.')}}
const dateAt=n=>new Date(Date.parse(data.start)+day*(n-1)).toISOString().slice(0,10),num=d=>1+(Date.parse(d)-Date.parse(data.start))/day,current=()=>Math.max(1,Math.min(75,num(today()))),date=()=>selected||dateAt(current()),log=()=>data.logs[date()]??={},count=d=>Array.from({length:7},(_,i)=>+!!data.logs[d]?.[i]).reduce((a,b)=>a+b),pad=n=>String(n).padStart(2,'0')
function tasks(){return [['walk','Outdoor '+(outside[log().outType]||'Walk').toLowerCase(),'45 min · '+(log().auto0?'Health ✓':'6:15 AM')+''],['lift','Weight lifting','45 min · '+(log().auto1?'Health ✓':'3:15 PM')+''],['food','Follow the diet','No cheat meals or alcohol'],['clock','16-hour fast','Eat from 9 AM to 5 PM'],['water','Drink water', (log().oz||0)+' / '+data.water+' oz · tap to log'],['Plan','Read 10 pages','Personal development'],['photo','Take progress photo','Add in Photos or check manually']]}
function go(p,d=''){page=p;selected=d;render();scrollTo(0,0)}
function toggle(i){if(i===4)return edit('water');if(i<2){log()['manual'+i]=true;log()['auto'+i]=false}log()[i]=!log()[i];if(i<2&&!log()[i])delete log()["end"+i];save();render()}
function ring(n){return '<div class="ring"><svg viewBox="0 0 120 120">'+Array.from({length:7},(_,i)=>'<circle cx="60" cy="60" r="54" pathLength="700" class="'+(i<n?'lit':'')+'"  stroke-width="8" stroke-dasharray="95 605" fill="none" transform="rotate('+(i*360/7-89)+' 60 60)"/>').join('')+'</svg><strong>'+Math.round(n/7*100)+'%</strong><small>Complete</small></div>'}
const palettes=[
 ['Volt','#c1fa52','#101111','#1b1d1d','#282b29','#313433','#56605a'],
 ['Glacier','#80e3ff','#08131f','#102233','#193246','#244457','#537488'],
 ['Violet','#c6a6ff','#120e20','#211a32','#352649','#49355b','#7e6898'],
 ['Lava','#ff8173','#190e10','#291719','#402123','#562d2f','#916260'],
 ['Tide','#53efcd','#07181b','#102829','#17393b','#244749','#507878'],
 ['Sunset','#ffb556','#1c120c','#2a1e16','#402b1b','#573d27','#876a53'],
 ['Rose','#ff99cc','#1c0e1a','#2c1927','#432538','#59344c','#93647f'],
 ['Carbon','#f5f5f5','#000000','#141414','#252525','#373737','#626262']
]
const scenes=['Contour','Peaks','Waves','Solid','Glow','Photo']
const defaults=()=>({palette:0,scene:0,shade:68,photo:'',ui:'handheld',motion:true})
const appearanceKey='harderer-appearance-v1'
function loadLook(){
 try{
  const o=JSON.parse(localStorage.getItem(appearanceKey))
  if(!o||!Number.isInteger(o.palette)||!palettes[o.palette]||!Number.isInteger(o.scene)||!scenes[o.scene]||!Number.isFinite(o.shade)||o.shade<50||o.shade>90||typeof o.photo!=='string'||(o.photo&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(o.photo)))return defaults()
  if(o.scene===5&&!o.photo)o.scene=0
  return {...o,ui:o.ui==='classic'?'classic':'handheld',motion:o.motion!==false}
 }catch{return defaults()}
}
let appearance=loadLook(),draft=null,reading=0
function wallpaper(o){
 let [,accent,bg]=palettes[o.palette]
 if(o.scene===5&&o.photo)return 'linear-gradient(rgba(3,5,8,'+o.shade/100+'),rgba(3,5,8,'+Math.min(.94,o.shade/100+.12)+')),url("'+o.photo+'")'
 if(o.scene===4)return 'radial-gradient(ellipse at 92% 10%,'+accent+'48,transparent 56%),radial-gradient(ellipse at 0% 80%,'+accent+'2a,transparent 60%)'
 if(o.scene===1||o.scene===2)return 'linear-gradient(155deg,'+accent+'1b,transparent 50%)'
 return 'none'
}
function paintLook(o){
 if(!document.body?.style)return
 const p=palettes[o.palette]
 ;['g','bg','panel','soft','l','track'].forEach((k,i)=>document.body.style.setProperty('--'+k,p[i+1]))
 document.body.style.setProperty('--panelGlass',p[3]+'eb')
 document.body.dataset.scene=String(o.scene)
 $('#wall').style.backgroundImage=wallpaper(o)
 $('meta[name=theme-color]').content=p[2]
 applyConsole22(o)
}
function drawDesign(c,o){
 if(!c?.getContext)return
 const color=palettes[o.palette][1]
 c.width=1200;c.height=420
 const x=c.getContext('2d')
 if(o.scene===0){
  x.strokeStyle=color+'2b';x.lineWidth=1.4
  for(let i=0;i<52;i++){x.beginPath();for(let y=-5;y<430;y+=3)x.lineTo(260+i*24+90*Math.sin(y/110+i*.12)+43*Math.sin(y/67-i*.16)+18*Math.cos(y/38+i*.25),y);x.stroke()}
 }else if(o.scene===1){
  for(let i=0;i<4;i++){
   x.beginPath();x.moveTo(0,420)
   for(let a=0;a<=1220;a+=10){
    let y=270+55*i-202*Math.max(0,1-Math.abs(a-685+57*i)/303)-65*Math.cos(a*.014+i*1.7)-11*Math.sin(a*.065+i*5)-8*Math.cos(a*.14+i)
    x.lineTo(a,y)
   }
   x.lineTo(1220,420);x.closePath();x.fillStyle=palettes[o.palette][2];x.fill();x.fillStyle=color+['25','1e','15','0a'][i];x.fill();x.strokeStyle=color+'46';x.lineWidth=2;x.stroke()
  }
 }else if(o.scene===2){
  for(let i=0;i<29;i++){
   x.beginPath();for(let a=0;a<1210;a+=6)x.lineTo(a,100+i*12+Math.sin(a/160+i*.085)*85+Math.cos(a/110-i*.052)*45)
   x.strokeStyle=color+'36';x.lineWidth=1.8;x.stroke()
  }
 }else if(o.scene===4){
  let g=x.createRadialGradient(740,65,8,740,65,420)
  g.addColorStop(0,color+'37');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(0,0,1200,420)
 }
}
function topo(){drawDesign($('main canvas'),appearance)}
function design(){
 draft={...appearance}
 modal.innerHTML=`<div id=design><div class=row><h2>Appearance</h2><button class=icon aria-label="Cancel" onclick="cancelLook()">${icon('close')}</button></div>
 <div class=consoleStyles22><button id=uiHandheld22 onclick="consoleStyle22('handheld')">Pocket Color</button><button id=uiClassic22 onclick="consoleStyle22('classic')">Classic</button></div>
 <label class=motionChoice22><input type=checkbox id=motion22 onchange="consoleMotion22(this.checked)">Animate character</label>
 <div id=sample><div class="hero row"><canvas></canvas><div><strong>Day ${pad(current())}</strong><div class=tag>4 of 7 · Preview</div></div>${ring(4)}</div></div>
 <b>Color scheme</b><div class=swatches>${palettes.map(([n,c],i)=>`<button id="c${i}" onclick="tint(${i})"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
 <b>Background</b><div class=scenes>${scenes.map((n,i)=>`<button id="s${i}" onclick="scene(${i})"><svg viewBox="0 0 40 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${['M2 19Q2 0 19 6T38 1M8 22Q9 6 19 11T39 8M14 22Q14 13 22 17T38 15','M1 20L14 6L21 14L29 3L39 20ZM10 11L14 12L16 9','M1 6Q10 0 20 6T39 6M1 12Q10 6 20 12T39 12M1 18Q10 12 20 18T39 18','M6 3H34V19H6Z','M20 1V5M20 17V21M9 11H13M27 11H31M25 11A5 5 0 1 1 15 11A5 5 0 1 1 25 11','M5 2H35V20H5ZM6 18L15 10L21 15L25 11L34 19M29 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0'][i]}"/></svg>${n}</button>`).join('')}</div>
 <div id=photoTools><label class="btn filepick">Choose photo<input id=pickPhoto type=file accept="image/*" onchange="pickImage(this.files[0])"></label><small>Stored only on this phone. Photos are excluded from log backups.</small>
 <div id=shadeTools><label>Darken photo · <span id=pct></span><input id=shade type=range min=50 max=90 value="${draft.shade}" oninput="draft.shade=Number(this.value);previewLook()"></label><button class=tag onclick="removeImage()">Remove photo</button></div></div>
 <small id=msg role=status></small><div class=actions>${btn('Reset look','resetLook()')}${btn('Save look','commitLook()','primary')}</div></div>`
 if(!modal.open)modal.showModal();previewLook();modal.scrollTop=0
}
function previewLook(){
 paintLook(draft)
 $('#uiHandheld22').setAttribute('aria-pressed',String(draft.ui!=='classic'))
 $('#uiClassic22').setAttribute('aria-pressed',String(draft.ui==='classic'))
 $('#motion22').checked=draft.motion!==false
 for(let i=0;i<palettes.length;i++)$('#c'+i).setAttribute('aria-pressed',String(i===draft.palette))
 for(let i=0;i<scenes.length;i++)$('#s'+i).setAttribute('aria-pressed',String(i===draft.scene))
 $('#sample').style.backgroundImage=wallpaper(draft)
 $('#photoTools').hidden=draft.scene!==5
 $('#shadeTools').hidden=!draft.photo
 $('#shade').value=draft.shade
 $('#pct').textContent=draft.shade+'%'
 $('#design .primary').disabled=draft.scene===5&&!draft.photo
 drawDesign($('#sample canvas'),draft)
 drawDesign($('main canvas'),draft)
}
function scene(i){draft.scene=i;$('#msg').textContent='';previewLook();if(i===5&&!draft.photo)$('#pickPhoto').click()}
function tint(i){draft.palette=i;previewLook()}
function resetLook(){reading++;draft=defaults();$('#msg').textContent='Original look selected. Save to apply.';previewLook()}
function removeImage(){reading++;draft.photo='';draft.scene=0;$('#pickPhoto').value='';previewLook()}
function cancelLook(){reading++;draft=null;modal.close();paintLook(appearance);topo()}
function commitLook(){
 if(!draft||(draft.scene===5&&!draft.photo))return
 try{localStorage.setItem(appearanceKey,JSON.stringify(draft))}catch{$('#msg').textContent='Could not save the background. Try a smaller image or remove the photo.';return}
 appearance=draft;draft=null;reading++;modal.close();paintLook(appearance);render()
}
async function pickImage(file){
 if(!file)return
 const id=++reading,url=URL.createObjectURL(file)
 $('#pickPhoto').value='';$('#msg').textContent='Preparing photo…'
 try{
  const img=new Image()
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url})
  if(id!==reading||!draft||draft.scene!==5)return
  const c=document.createElement('canvas'),scale=Math.min(1,1550/Math.max(img.naturalWidth,img.naturalHeight))
  c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=c.getContext('2d');ctx.fillStyle='#101111';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
  let pic=c.toDataURL('image/jpeg',.82)
  if(pic.length>1000000)pic=c.toDataURL('image/jpeg',.55)
  if(!pic.startsWith('data:image/jpeg;')||pic.length>1500000)throw Error()
  draft.photo=pic;$('#msg').textContent='';previewLook();modal.scrollTop=0
 }catch{if(id===reading&&draft)$('#msg').textContent='Could not load this photo. Try a JPEG or PNG.'}
 finally{URL.revokeObjectURL(url)}
}
function streakInfo(ds){
 let run=0,best=0
 for(let d of ds){
  if(d>today()||(d===today()&&count(d)<7))break
  run=count(d)===7?run+1:0;best=Math.max(run,best)
 }
 if(ds.at(-1)<today()&&run<75)run=0
 return `<div class=streaks><div><strong>${run} ${run===1?'day':'days'}</strong><small>Current streak</small></div><div><strong>${best} ${best===1?'day':'days'}</strong><small>Best streak</small></div></div><small>Day 75 · ${new Date(ds.at(-1)+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</small>`
}
modal.addEventListener('close',()=>{if(draft){reading++;draft=null;paintLook(appearance);topo()}})
paintLook(appearance)

const bar=(a,b)=>'<div class=bar><div style="width:'+Math.min(100,a/b*100)+'%"></div></div>',btn=(t,fn,c='')=>'<button class="btn '+c+'" onclick="'+fn+'">'+t+'</button>'
function collectScale(found,d,k,value,when,hume){
 if(!Number.isFinite(value)||value<=0||(k==='bf'&&value>100)||!Number.isFinite(when)||when<=0)return
 let entry=found[d]??={},src=hume?2:1
 if(entry[k+'Source']>src||entry[k+'Source']===src&&entry[k+'Time']>=when)return
 entry[k]=Math.round(value*10)/10
 entry[k+'Time']=when
 entry[k+'Source']=src
}
function mergeScale(l,v){
 for(let k of ['lb','bf']){
  if(v[k]==null)continue
  let src=l[k+'Source']||0
  if(l[k]&&!src)continue
  if(src>v[k+'Source']||(src===v[k+'Source']&&l[k+'Time']>v[k+'Time']))continue
  for(let suffix of ['','Source','Time'])l[k+suffix]=v[k+suffix]
 }
}
function source(l,k){
 if(!l[k])return 'No reading'
 return ['Manual','Apple Health','Hume Health'][l[k+'Source']||0]||'Manual'
}
function displayBody(l,k){
 return l[k]?l[k].toFixed(1)+(k==='lb'?' lb':'%'):'—'
}
function bodyCard(l){
 return `<section><div class=row><b class=pair>${icon('scale')}Body composition</b>${btn(l.lb||l.bf?'Edit':'Log',"edit('weight')")}</div>
 <div class="row metrics">${['lb','bf'].map(k=>`<div><strong>${displayBody(l,k)}</strong><small>${k==='lb'?'Weight':'Body fat'} · ${source(l,k)}</small></div>`).join('')}</div>
 <button class=tag onclick="scaleHelp()">Hume Health setup ${icon('next')}</button></section>`
}
function scaleHelp(){
 const live=typeof syncHealth==='function'
 modal.innerHTML=`<div class=row><h2>Hume Health</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div>
 <p>In Hume Health, open Profile → Connected Apps → Connect. Allow Hume to write Weight and Body Fat Percentage to Apple Health if offered.</p>
 <p>Weigh in with your scale, open Hume and check the result in Apple Health → Body Measurements.</p>
 <p>${live?'Connect Apple Health below and allow read access for both measurements. Reopen Harderer after a weigh-in or tap Sync now. If access is unavailable, import your Apple Health export.':'Use Import Apple Health after each weigh-in to refresh this version.'}</p>
 <small>Each day uses the latest Hume reading for each measurement, or another Apple Health reading if Hume is missing. Manual entries are protected. Clear a field to resume imports. No data is sent to the scale.</small>
 ${live?btn('Apple Health settings','modal.close();healthSettings()','primary'):''}
 ${btn('Import Apple Health','modal.close();importHealth()')}`
 modal.showModal()
}
function editBody(l){
 popup('Weigh-in',`<p>${fmt(date())}</p>${field('lb','Weight (lb)',l.lb||'')}${field('bf','Body fat (%)',l.bf||'').replace('min="0"','min="0" max="100"')}<small>Changed values are manual and take priority. Clear a field to use Apple Health again on the next sync.</small>`,o=>{
 for(let k of ['lb','bf']){
  if(o[k]===l[k])continue
  delete l[k+'Source'];delete l[k+'Time']
  if(o[k]>0)l[k]=o[k];else delete l[k]
 }
 })
}
function bodyHistory(ds){return bodySummary22(ds)}

function stats(){let l=log(),a=l.cal||0,w=l.oz||0;return `<section><div class=row><b class=pair>${icon('food')}Nutrition</b>${btn('Log food',"edit('food')")}</div><article><strong>${a.toLocaleString()}</strong> / ${data.cal.toLocaleString()} kcal</article>${bar(a,data.cal)}<small>${Math.abs(data.cal-a)} calories ${a>data.cal?'over target':'remaining'}</small><div class="pair summary">${['Protein','Carbs','Fat'].map((v,i)=>'<div><b>'+(l[v]||0)+'g</b><small>'+v+' / '+[180,190,80][i]+'g</small></div>').join('')}</div></section>
<section><div class=row><b class=pair>${icon('water')}Water</b>${btn('+ 16 oz','addWater()','primary')}</div><article><strong>${w}</strong> / ${data.water} oz</article>${bar(w,data.water)}<button class=tag onclick="edit('water')">Edit amount</button></section>
${bodyCard(l)}`}
function addWater(){let l=log();l.oz=(l.oz||0)+16;l[4]=l.oz>=data.water;save();render()}
function pickStart(){
popup('Choose Day 1',`<label>Start date<input type=date name=start required value="${data.start}"></label><p>Pick a past, current or future date. Your logs stay on their original dates.</p><small>Only entries within the new 75 days will count. You can change this again anytime.</small>`,o=>{data.start=o.start;selected='';page='Today'})
}
function home(){let d=date(),n=count(d);return (selected?'<button class="back tag" onclick="go(\'Today\')">← Back to today</button>':'')+`<div class="hero"><canvas></canvas><div class=row><div><button class=date onclick="go('Progress')">${icon('calendar')}${new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}${icon('next')}</button><button onclick="pickStart()" aria-label="Choose Day 1"><h1>DAY ${pad(num(d))} <span>/ 75</span></h1></button><div class=tag>${n===7?'Day complete!':n+' of 7 tasks complete'}</div></div>${ring(n)}</div>${player22(d)}${week(d)}</div>${d===today()?quick()+healthShortcut()+sessionCards(d):''}
<h2>Daily checklist</h2><section class=list>${tasks().map(([k,t,s],i)=>i===0?workout(i,t,s,k):`<button class="task ${log()[i]?'yes':''}" aria-pressed="${!!log()[i]}" onclick="toggle(${i})">${icon(k)}<span><b>${t}</b><small>${s}</small></span><i class=box>${log()[i]?icon('check'):''}</i></button>`).join('')}</section><h2>More today</h2>${dailyFooter()}`}
function progress(){
 const ds=Array.from({length:75},(_,i)=>dateAt(i+1)),total=ds.filter(d=>count(d)===7).length
 return `<h2>Your adventure</h2><section class=playerCard22><div class=row><b>Your character</b><span class=pixelLabel22>75-DAY EVOLUTION</span></div>${player22(today(),true)}<small>Daily tasks earn XP. Each week of tasks unlocks a new form.</small></section>
 ${totalPanel22()}
 <h2>Challenge progress</h2><section><strong>${total} / 75 days</strong>${bar(total,75)}${streakInfo(ds)}<p>Select a day to review or edit.</p><div class=grid>${ds.map((d,i)=>`<button class="${count(d)===7?'done':''} ${d===today()?'now':''}" ${d>today()?'disabled':''} onclick="go('Today','${d}')">${i+1}</button>`).join('')}</div></section>
 ${bodyHistory(ds)}${graph16(ds)}${awards16(ds,total)}${activityHistory(ds)}`
}
function plan(){return `<h2>Training plan</h2><section><p><b>Outdoors · 45 minutes</b></p><p>Tap the activity name to choose a walk, bike ride, run or hike. Tap its box to mark it complete.</p><p><b>Weight lifting · 45 minutes</b></p><p>Choose your own lifting routine. Leave at least three hours between workouts. Include a warm-up and cooldown.</p></section><section><h2>Eating window</h2><p>9 AM breakfast · 600 kcal<br>12 PM lunch · 700 kcal<br>2:30 PM snack · 300 kcal<br>4:30 PM dinner · 600 kcal</p>Fast from 5 PM until 9 AM. Adjust portions to your target.</section><section><h2>Challenge rules</h2><p>Complete all seven tasks daily. If you miss one, use Settings to restart. Restarts are manual. Keep photos in your phone’s camera roll.</p><small>Use an appropriate water target and avoid forcing fluids.</small></section>`}
function startButton(){return `<button class="startDay" onclick="pickStart()">${icon('calendar')} Day 1 · ${new Date(data.start+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})} <b>Change</b></button>`}
function pKeep(p){return ['Log','Photos'].includes(p)&&selected!==today()?selected:''}
function render(){$('#gear').innerHTML=icon('gear');$('nav').innerHTML=['Today','Log','Progress','Photos','Plan'].map(p=>`<button class="${p===page?'active':''}" onclick="go('${p}',pKeep('${p}'))">${icon(p)}${p}</button>`).join('');$('main').innerHTML=startButton()+(page==='Progress'?progress():page==='Plan'?plan():num(today())>75&&!selected&&page==='Today'?progress():date()>today()?'<section>Starts '+fmt(data.start)+'.</section>':page==='Log'?dailyLog():page==='Photos'?photosPage():home());topo();if(page==='Photos'&&$('#photos16'))gallery16()}
function popup(title,body,fn){modal.innerHTML=`<div class=row><h2>${title}</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div><form>${body}<button class="btn primary">Save</button></form>`;modal.querySelector('form').onsubmit=e=>{e.preventDefault();let obj={};for(let [k,v] of new FormData(e.target))obj[k]=k==='start'?v:+v;fn(obj);modal.close();save();render()};modal.showModal()}
const field=(k,t,v,min=0)=>`<label>${t}<input name="${k}" type=number inputmode=decimal step=0.1 min="${min}" value="${v??''}" ${min?'required':''}></label>`
function edit(type){let l=log();if(type==='food'){let fields=add=>['cal','Protein','Carbs','Fat'].map(k=>field(k,k==='cal'?'Calories':k+' (g)',add?'':l[k])).join('');popup('Log food','<label><input style="display:inline;width:auto" type=checkbox onchange="document.getElementById(\'fields\').innerHTML=foodFields(!this.checked);this.form.dataset.replace=this.checked"> Edit daily totals instead</label><div id=fields>'+fields(true)+'</div>',o=>{for(let k in o)l[k]=Math.round(10*(o[k]+($('form').dataset.replace==='true'?0:l[k]||0)))/10});window.foodFields=fields}
else if(type==='weight')editBody(l)
else popup('Water',field('oz','Daily total (oz)',l.oz)+'<small>Only log what you drank. Adjust your target in Settings.</small>',o=>{l.oz=o.oz;l[4]=l.oz>=data.water})}
function settings(){popup('Settings',`<button type=button class="tag" onclick="design()">Appearance ${icon('next')}</button><label>Day 1<input type=date name=start required value="${data.start}"></label><small>Changing Day 1 keeps entries on their original dates.</small>${field('cal','Daily calories',data.cal,1)+field('water','Water (oz)',data.water,1)+field('goal','Goal weight (lb)',data.goal,1)}`,o=>{Object.assign(data,o);selected='';if(data.logs[today()])data.logs[today()][4]=(data.logs[today()].oz||0)>=data.water})
modal.insertAdjacentHTML('beforeend',`<small id=offline>Version 2.2 · Pocket Color · On this iPhone</small><p>Your entries stay on this iPhone. Back up before removing the app.</p><div class=pair>${btn('Back up','backup()')}${btn('Restore',"importLog()")}</div><input hidden style="display:none" type=file id=file accept=".json" onchange="restore(this.files[0])">${btn('Restart challenge','restart()')}`)}
function question(title,note,fn){
modal.innerHTML='<h2>'+title+'</h2><p>'+note+'</p><div class=pair><button class=btn id=cancel>Cancel</button><button class="btn primary" id=agree>Confirm</button></div>'
$('#cancel').onclick=()=>modal.close()
$('#agree').onclick=()=>{modal.close();fn()}
}
function restart(){question('Restart challenge?','This clears logs and starts Day 1 today. Gallery images stay on their original dates.',()=>{sessions21=[];data.logs={};data.start=today();save();go('Today')})}
function backup(){
modal.innerHTML='<h2>Back up</h2><p>Save this text in Notes. Photos and appearance are separate and excluded.</p><textarea readonly></textarea><button class=btn id=sel>Select all</button><button class=btn id=closeBtn>Done</button>'
$('textarea').value=JSON.stringify(data)
$('#sel').onclick=()=>{$('textarea').focus();$('textarea').select();$('textarea').setSelectionRange(0,$('textarea').value.length)}
$('#closeBtn').onclick=()=>modal.close()
}
function importLog(){
modal.innerHTML='<h2>Restore</h2><p>Paste your backup text below.</p><textarea></textarea><button class=btn id=loadBtn>Review</button><button class=btn id=closeBtn>Cancel</button>'
$('#loadBtn').onclick=()=>restore(new Blob([$('textarea').value]))
$('#closeBtn').onclick=()=>modal.close()
}
async function restore(f){if(!f)return;try{let o=JSON.parse(await f.text()),valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d));if(!valid(o.start)||![o.cal,o.goal,o.water].every(x=>Number.isFinite(x)&&x>0)||!o.logs||typeof o.logs!=='object'||Array.isArray(o.logs)||!Object.entries(o.logs).every(([d,l])=>valid(d)&&l&&typeof l==='object'&&!Array.isArray(l)&&Object.values(l).every(v=>typeof v==='boolean'||Number.isFinite(v))))throw Error();question('Replace entries?','Restore '+Object.keys(o.logs).length+' saved dates and replace all current logs?',()=>{delete o.sync;delete o.syncPending163
 for(const l of Object.values(o.logs))if(l.from20){
  for(const k of ['run','burn','minutes','0','1','end0','end1','outType']){
   if(l['has20'+k])l[k]=l['old20'+k];else delete l[k]
   delete l['has20'+k];delete l['old20'+k]
  }
  delete l.from20
 }
 sessions21=[];data=o;save();go('Today')})}catch{$('dialog p').textContent='Please paste valid Harderer backup text.'}}
const outside=['Walk','Bike ride','Run','Hike']
function workout(i,title,detail,kind){
 const l=log(),yes=!!l[i]
 return `<div class="task workout ${yes?'yes':''}">${icon(kind)}<button class=pick onclick="chooseActivity(${i})" aria-label="Change ${title}"><span><b>${title}</b><small>${detail} · <em>Change</em></small></span></button><button class=mark aria-label="Mark ${title} complete" aria-pressed="${yes}" onclick="toggle(${i})"><i class=box>${yes?icon('check'):''}</i></button></div>`
}
function chooseActivity(i){
 const l=log(),options=outside
 modal.innerHTML=`<div class=row><h2>Outdoor activity</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div><p>${fmt(date())} · 45 minutes</p>`+options.map((v,j)=>`<button class="btn ${(l.outType||0)===j?'primary':''}" onclick="setKind(${i},${j})">${v}</button>`).join('')
 modal.showModal()
}
function setKind(i,j){if(log().auto0&&log().outType!==j){log().auto0=false;log()[0]=false;log().manual0=true}log().outType=j;save();modal.close();render()}
function metrics(l){
 return `<div class="row metrics"><div><strong>${l.burn==null?'—':Math.round(l.burn).toLocaleString()}</strong><small>Active kcal</small></div><div><strong>${l.run==null?'—':l.run.toFixed(2)}</strong><small>Running miles</small></div><div><strong>${l.minutes==null?'—':Math.floor(l.minutes)}</strong><small>Workout min</small></div></div>`
}
function activityCard(){
 let l=log()
 return `<section><div class=row><b class=pair>${icon('clock')}Activity</b>${btn('Edit','editActivity()')}</div>${metrics(l)}<small>${l.watch?'Apple Health':'Daily totals'} · Separate from your food target</small>${l.gap?'<p>Less than three hours between sessions. Only the outdoor workout was checked automatically.</p>':''}${l.unknown?'<p>Outdoor status missing. Check the box yourself if you were outside.</p>':''}</section><section>${healthPanel()}</section>`
}
function editActivity(){
 let l=log()
 popup('Activity totals',`<p>${fmt(date())} · Enter your active calories and running distance and workout time. Manual totals do not check boxes.</p><label>Active calories (kcal)<input name=burn type=number inputmode=decimal step=any min=0 value="${l.burn??''}"></label><label>Running distance (mi)<input name=run type=number inputmode=decimal min=0 step=any value="${l.run??''}"></label><label>Workout time (min)<input name=minutes type=number inputmode=decimal min=0 step=any value="${l.minutes??''}"></label>`,o=>{
 for(const k of ['burn','run','minutes']){if(modal.querySelector('[name='+k+']').value==='')delete l[k];else l[k]=o[k]}
 l.watch=false
 })
}
function activityHistory(ds){
 let dates=ds.filter(d=>data.logs[d]?.burn!=null||data.logs[d]?.run!=null||data.logs[d]?.minutes!=null).reverse()
 let sums={}
 for(let d of dates)for(let k of ['burn','run','minutes'])if(data.logs[d][k]!=null)sums[k]=(sums[k]||0)+data.logs[d][k]
 return `<section><h2>Challenge activity</h2>${metrics(sums)}<small>Totals from ${dates.length} logged days</small>${btn('Import Apple Health','importHealth()')}${dates.map(d=>{let l=data.logs[d];return `<button class="row task" onclick="go('Today','${d}')">${fmt(d)}<b>${l.burn??'—'} kcal · ${l.run?.toFixed(2)??'—'} mi · ${l.minutes==null?'—':Math.floor(l.minutes)} min</b></button>`}).join('')}</section>`
}

async function healthXML(file){
 const part=async(p,n)=>new DataView(await file.slice(p,p+n).arrayBuffer())
 const u16=(v,p)=>v.getUint16(p,true),u32=(v,p)=>v.getUint32(p,true)
 if(file.size<4)throw Error('Select the Health export ZIP or its export.xml file.')
 if(u32(await part(0,4),0)!==0x04034b50)return file.stream()
 const pos=Math.max(0,file.size-65557),tail=await part(pos,65557)
 let i=tail.byteLength-22
 while(i>=0&&u32(tail,i)!==0x06054b50)i--
 if(i<0)throw Error('Incomplete ZIP file. Export again or select export.xml.')
 let bytes=u32(tail,i+12),off=u32(tail,i+16)
 if(off===0xffffffff||bytes===0xffffffff||bytes>48000000)throw Error('Unzip the file in Files and choose export.xml.')
 const dir=await part(off,bytes),decoder=new TextDecoder()
 for(let p=0;p+46<=bytes&&u32(dir,p)===0x02014b50;){
  let n=u16(dir,p+28),name=decoder.decode(new Uint8Array(dir.buffer,p+46,n))
  if(/(^|\/)export\.xml$/i.test(name)){
   let loc=u32(dir,p+42),len=u32(dir,p+20),kind=u16(dir,p+10)
   if(loc===0xffffffff||len===0xffffffff)break
   let h=await part(loc,30),start=loc+30+u16(h,26)+u16(h,28)
   let stream=file.slice(start,start+len).stream()
   if(kind===0)return stream
   if(kind===8){try{return stream.pipeThrough(new DecompressionStream('deflate-raw'))}catch{break}}
  }
  p+=46+n+u16(dir,p+30)+u16(dir,p+32)
 }
 throw Error('In Files, tap the ZIP to unzip it. Then choose the main Health XML file inside.')
}
const miles=(v,u)=>Number(v)*({mi:1,km:1/1.609344,m:1/1609.344,yd:1/1760,ft:1/5280}[u]??NaN)
async function parseHealth(file,first,last,tick){
 const stream=await healthXML(file),reader=stream.getReader(),decoder=new TextDecoder()
 const found={},runs=[]
 let currentRun=null,tail='',read=0,previous=0,closed=false
 function putRun(){
  if(!currentRun)return
  let r=currentRun
  runs.push([r.start,r.end,r.seconds,r.type,r.indoor,r.mi,r.date])
  currentRun=null
 }
 function scan(s){
  const tags=/<(?:Record\s+(?=[^>]{0,512}?\btype="HKQuantityTypeIdentifierBody(?:Mass|FatPercentage)")|ActivitySummary\b|MetadataEntry\b|Workout\b|WorkoutStatistics\b|\/Workout\s*>|\/HealthData\s*>)/g
  for(let m of s.matchAll(tags)){
   if(!currentRun&&m[0]==='<MetadataEntry')continue
   let start=m.index,end=s.indexOf('>',start)
   if(end<0)break
   let tag=s.slice(start,end+1)
   if(tag.startsWith('</HealthData')){closed=true;continue}
   if(tag.startsWith('</Workout')){putRun();continue}
   if(tag.startsWith('<WorkoutStatistics')&&(!currentRun||!tag.includes('HKQuantityTypeIdentifierDistanceWalkingRunning')))continue
   let a=Object.fromEntries([...tag.matchAll(/([A-Za-z]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]))
   if(tag.startsWith('<MetadataEntry')){
    if(currentRun&&['HKIndoorWorkout','HKMetadataKeyIndoorWorkout'].includes(a.key))currentRun.indoor=/^(0|false|no)$/i.test(a.value)?0:/^(1|true|yes)$/i.test(a.value)?1:-1
    continue
   }
   if(tag.startsWith('<WorkoutStatistics')){
    let mi=miles(a.sum,a.unit)
    if(Number.isFinite(mi))currentRun.mi=mi
    continue
   }
   let d=(a.dateComponents||a.startDate||'').slice(0,10)
   if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<first||d>last)continue
   if(tag.startsWith('<Record')){
    const fat=a.type==='HKQuantityTypeIdentifierBodyFatPercentage',v=Number(a.value)
    const value=fat?(a.unit==='%'?(v<=1?v*100:v):NaN):v*({kg:2.20462262185,lb:1,lbs:1,g:0.00220462262185,st:14}[a.unit]??NaN)
    collectScale(found,d,fat?'bf':'lb',value,stamp(a.startDate),/hume/i.test(a.sourceName||''))
    continue
   }
   if(tag.startsWith('<ActivitySummary')){
    let burn=Number(a.activeEnergyBurned)*({kcal:1,Cal:1,kJ:1/4.184,J:1/4184}[a.activeEnergyBurnedUnit]??NaN)
    if(Number.isFinite(burn)&&burn>=0)(found[d]??={}).burn=Math.round(burn)
   }else if(a.workoutActivityType){
    currentRun={date:d,type:kinds[a.workoutActivityType.replace('HKWorkoutActivityType','')]||0,start:stamp(a.startDate),end:stamp(a.endDate),seconds:minute(a.duration,a.durationUnit),indoor:-1,mi:miles(a.totalDistance,a.totalDistanceUnit)}
    if(tag.endsWith('/>'))putRun()
   }
  }
 }
 try{
  while(true){
   let {done,value}=await reader.read()
   if(done)break
   read+=value.length
   let s=tail+decoder.decode(value,{stream:true}),cut=s.lastIndexOf('>')+1
   tail=s.slice(cut)
   if(tail.length>131072)tail=tail.slice(-131072)
   scan(s.slice(0,cut))
   if(Date.now()-previous>180){previous=Date.now();await tick(read)}
  }
 }catch(e){await reader.cancel().catch(()=>{});throw e}
 if(!closed)throw Error('Select a complete Apple Health export. No entries changed.')
 return aggregate(runs,found,first,last)
}
const kinds={Walking:52,Cycling:13,Running:37,Hiking:24,TraditionalStrengthTraining:50,FunctionalStrengthTraining:20}
const outdoorTypes=[52,13,37,24]
const minute=(v,u)=>Number(v)*({min:60,s:1,sec:1,h:3600,hr:3600}[u]||0)
function stamp(v){
 let t=Date.parse((v||'').replace(' ','T').replace(/ ([+-]\d\d)(\d\d)$/,'$1:$2'))
 return Number.isFinite(t)?t/1000:0
}
function aggregate(rows,found,first,last){
 const byDay={}
 for(const [start,end,sec,type,indoor,mi,local] of rows){
  if(!Number.isFinite(start)||!start||end<=start)continue
  let d=local||iso(new Date(start*1000))
  if(d<first||d>last)continue
  let duration=Math.min(end-start,Math.max(0,Number(sec)||0))
  let w={start,end,duration,type,indoor,mi:type===37&&Number.isFinite(mi)&&mi>=0?mi:0}
  ;(byDay[d]??=[]).push(w)
 }
 for(let [d,items] of Object.entries(byDay)){
  const l=found[d]??={},sessions=[]
  for(let item of items.sort((a,b)=>b.duration-a.duration||b.mi-a.mi)){
   let other=sessions.find(x=>Math.min(x.end,item.end)>Math.max(x.start,item.start))
   if(!other)sessions.push(item)
   else if(item.start===other.start&&item.end===other.end&&other.type===item.type){
    other.mi=Math.max(other.mi,item.mi)
    other.indoor=Math.max(other.indoor,item.indoor)
   }
  }
  l.minutes=+(sessions.reduce((sum,x)=>sum+x.duration,0)/60).toFixed(2)
  l.run=+sessions.reduce((sum,x)=>sum+x.mi,0).toFixed(2)
  const outs=sessions.filter(x=>x.duration>=2700&&x.indoor===0&&outdoorTypes.includes(x.type))
  const lifts=sessions.filter(x=>x.duration>=2700&&[20,50].includes(x.type))
  const pair=outs.flatMap(o=>lifts.map(b=>[o,b])).find(([o,b])=>Math.max(o.start,b.start)-Math.min(o.end,b.end)>=10800)
  let [out,lift]=pair||[outs[0],outs.length?null:lifts[0]]
  l.healthEnd0=(out?.end||0)*1000;l.healthEnd1=(lift?.end||0)*1000; l.outMatch=out?outdoorTypes.indexOf(out.type)+1:0
  l.liftMatch=!!lift
  l.gap=!!(outs.length&&lifts.length&&!pair)
  l.unknown=!out&&sessions.some(x=>x.duration>=2700&&outdoorTypes.includes(x.type)&&x.indoor<0)
 }
 return found
}
function applyActivity(entries){
 for(let [d,values] of Object.entries(entries)){
  let l=data.logs[d]??={}
  mergeScale(l,values)
  const activity=Object.fromEntries(Object.entries(values).filter(([k])=>!k.startsWith('lb')&&!k.startsWith('bf')))
  if(Object.keys(activity).length)Object.assign(l,activity,{watch:true})
  if(values.minutes==null)continue;delete l.timerMinutes21
  for(let i of [0,1]){
   if(l['manual'+i]||(l[i]&&!l['auto'+i]))continue
   let pass=!!(i?values.liftMatch:values.outMatch)
   if(pass||l['auto'+i])l[i]=l['auto'+i]=pass
   if(!i&&pass)l.outType=values.outMatch-1
  }
 }
 save();render()
}
let syncText=wasInterrupted?'Last refresh was interrupted. Tap Connect to try again.':'',pendingHealth=null,healthTimer,lastRequest=0
function safe164(text){return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function healthPanel(){
 return `<div class=row><b class=pair>${icon('clock')}Apple Health</b><button class=tag onclick="healthSettings()">${data.sync?'Manage':'Connect'}</button></div>
 <small>${safe164(syncText)||(data.sync?'Refreshes on open when access is available.':'Connect workouts and scale readings or import your Health export.')}</small>
 ${data.sync?btn('Sync now','syncHealth(true)'):''}${btn('Import Apple Health','importHealth()')}`
}
let manualStatus=false,stage164=0
function displayStatus(){
 if(manualStatus&&$('#result164'))$('#result164').textContent=syncText
}
function healthStep(n){
 if(!pendingHealth)return
 stage164=n
 syncText=n===1?'Request sent to Apple Health. Check for the permission sheet.':'Apple Health replied. Looking for matching records…'
 displayStatus();render()
}
function authIssue(encoded){
 if(!pendingHealth)return
 let reason=''
 try{reason=new TextDecoder().decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))).slice(0,450)}catch{}
 hkFailure(/entitlement/i.test(reason)?'The installer did not include Apple Health permission. Update through the HealthKit installer, then install this app again without deleting it. '+reason:'Apple Health request failed. '+reason)
}
function healthSettings(){
 modal.innerHTML=`<div class=row><h2>Apple Health</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div>
 <p>Read workouts, routes, energy, steps, walking and running distance, sleep, heart rate, blood pressure and body composition. Food and water stay manual.</p>
 ${btn(data.sync?'Sync now':'Connect Apple Health','enableSync()','primary')}
 <small id=permission164></small>
 <p>Record your workout with Apple Watch or an app that saves to Health. Harderer refreshes when opened, when Health changes while Harderer is active, and every five minutes while in use.</p>
 <small>We save weight, body fat, active and resting calories, running distance, workout minutes and qualification details on your phone. Refreshes replace matching totals. No Health data is uploaded.</small>
 <p>One 45-minute outdoor walk, run, ride or hike and one 45-minute strength session can be checked automatically. Both require a three-hour break between them. Your manual checkmarks take priority.</p>
 <small>Direct sync needs an installer that provisions Apple Health access. You can change permissions in the Health app.</small>
 
 ${data.sync?btn('Turn off automatic sync','disableSync()'):''}
 ${btn('Use automatic checks for this date','autoToday()')}`
 modal.showModal()
}
function autoToday(){
 const l=log()
 for(let i=0;i<2;i++){delete l['manual'+i];if(l.watch&&l.minutes!=null)l['auto'+i]=true}
 modal.close()
 if(l.watch&&l.minutes!=null)applyActivity({[date()]:{minutes:l.minutes,outMatch:l.outMatch,liftMatch:l.liftMatch}})
 else {save();render()}
}
function enableSync(){
 manualStatus=true
 overlay('Apple Health',`<p id=result164 role=status style="overflow-wrap:anywhere"></p><small>Only an update with matching records confirms data was received. You can close this screen while the request runs.</small>${btn('Done','modal.close()','primary')}${btn('Import Health file','modal.close();importHealth()')}`)
 if(!pendingHealth){
 data.enabled163=true;healthReady163=true;syncText='';data.scaleOptIn=true;data.sync=true;syncHealth(true)
 }
 displayStatus()
}
function disableSync(){sessions21=[];data.syncPending163=false;data.sync=false;pendingHealth=null;clearTimeout(healthTimer);try{window.webkit?.messageHandlers?.activitySync?.postMessage('disconnect')}catch{}syncText='Automatic sync off.';modal.close();save();render()}
function syncHealth(force=false){
 if(!data.sync||pendingHealth||(!force&&Date.now()-lastRequest<15000))return
 let handler=window.webkit?.messageHandlers?.activitySync
 if(!handler){hkFailure('The iPhone Health connection is missing. Reopen the installed iPhone app.');return}
 if(data.start>today()&&!force){syncText='Sync starts on Day 1.';render();return}
 data.syncPending163=true
 try{localStorage.setItem(key,JSON.stringify(data))}catch{
 data.syncPending163=false;data.sync=false;syncText='Unable to save. Back up your logs and check available space.';render();return
 }
 stage164=0;pendingHealth={start:data.start}
 lastRequest=Date.now();syncText='Checking Apple Health…';render()
 healthTimer=setTimeout(()=>hkFailure(['No reply from the iPhone app.','No response to the Health permission request.','Health data queries timed out.'][stage164]),60000)
 try{handler.postMessage(Math.floor(new Date((data.start>today()?today():data.start)+'T00:00:00').getTime()/1000))}catch{hkFailure('Could not send the request to the iPhone app.')}
}
function hkFailure(reason){
 clearTimeout(healthTimer);pendingHealth=null
 if(!data.sync)return
 data.syncPending163=false;save();syncText=reason||'HealthKit unavailable or unable to prepare this request.';displayStatus()
 render()
}
let sessions21=[],routeStamp=0
const keys21=['work','move','rest','distance','steps','pulse','sys','dia','lean','mass','fat','sleep']
function hkResults(kind,rows){
 if(!pendingHealth||!data.sync||!keys21.includes(kind))return
 pendingHealth[kind]=rows
 if(keys21.some(k=>pendingHealth[k]===undefined))return
 const batch=pendingHealth,{start,work}=batch
 if(keys21.every(k=>batch[k]===null))return hkFailure('Health could not return data. Unlock the phone and retry.')
 pendingHealth=null;clearTimeout(healthTimer);data.syncPending163=false;save()
 if(start!==data.start||start>today()){syncText='Check Day 1 before syncing.';displayStatus();render();return}
 const end=today()<dateAt(75)?today():dateAt(75)
 const dayOf=t=>iso(new Date(t*1000)),inRange=d=>d>=start&&d<=end
 if(work!==null)sessions21=work.filter(w=>inRange(dayOf(w[0]))).sort((a,b)=>b[0]-a[0])
 const found=work===null?{}:aggregate(sessions21.map(row=>row.slice(0,6)),{},start,end)
 if(work!==null){
  for(const [d,l] of Object.entries(data.logs)){
   if(!inRange(d)||!l.watch||found[d]?.minutes!=null)continue
   Object.assign(found[d]??={}, {minutes:0,run:0,outMatch:0,liftMatch:false,healthEnd0:0,healthEnd1:0,gap:false,unknown:false})
  }
 }
 for(const k of ['move','steps','rest','distance','sys','dia','lean','pulse','mass','fat']){
  for(let [stamp,v,hume] of (batch[k]||[]).slice().sort((a,b)=>a[0]-b[0])){
   const d=dayOf(stamp)
   if(!inRange(d)||!Number.isFinite(v)||v<0)continue
   if(k==='mass'||k==='fat'){collectScale(found,d,k==='mass'?'lb':'bf',k==='mass'?v:v*100,stamp,!!hume);continue}
   ;(found[d]??={})[k==='move'?'burn':k]=k==='distance'?+v.toFixed(2):k==='lean'?+v.toFixed(1):Math.round(v)
  }
 }
 const merged=[]
 for(const [s,e] of (batch.sleep||[]).slice().sort((a,b)=>a[0]-b[0])){
  if(e<=s)continue
  const last=merged.at(-1)
  if(last&&last[1]>=s)last[1]=Math.max(e,last[1]);else merged.push([s,e])
 }
 const sleep={}
 for(const [s,e] of merged){
  const d=dayOf(e-0.01)
  if(inRange(d))sleep[d]=(sleep[d]||0)+e-s
 }
 for(const [d,n] of Object.entries(sleep))(found[d]??={}).sleep=+(n/3600).toFixed(1)
 for(const [d,l] of Object.entries(found)){
  if(l.burn!=null&&l.rest!=null)l.totalEnergy=l.burn+l.rest
  for(const k of ['pulse','sys','dia','lean','sleep','steps']){
   if(l[k]==null)continue
   const prev=data.logs[d]
   if(prev?.[k]!=null&&!prev[k+'HK'])delete l[k]
   else l[k+'HK']=true
  }
 }
 const n=Object.keys(found).length
 if(n)data.lastAuto=Date.now()
 const failed=keys21.filter(k=>batch[k]===null)
 syncText=n?'Updated '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+' · '+sessions21.length+' workouts · '+n+' days':'No matching samples. Check permissions, device sync and Day 1.'
 if(failed.length)syncText+=' · Unavailable: '+failed.join(', ')
 displayStatus();applyActivity(found)
}
function sessionCards(d){
 const l=data.logs[d]||{},list=sessions21.filter(w=>iso(new Date(w[0]*1000))===d)
 const value=(v,t)=>'<div><strong>'+v+'</strong><small>'+t+'</small></div>'
 const show=v=>v==null?'—':v.toLocaleString()
 const summary=`<section class=hk21><div class=row><b>Daily energy</b><small>kcal · Apple Health</small></div><div class="row metrics">${value(show(l.burn),'Active')}${value(show(l.rest),'Resting')}${value(show(l.totalEnergy),'Combined')}</div><small>${show(l.steps)} steps · ${show(l.distance)} mi walking + running</small></section>`
 return summary+list.map(w=>{
  const [s,e,seconds,type,indoor,miles,kcal,bpm,climb,token]=w
  const name=({37:'Run',52:'Walk',13:'Ride',24:'Hike',50:'Weight training',20:'Functional strength',46:'Swim'})[type]||'Workout'
  const pace=miles>0&&seconds>0?clockString(Math.round(seconds/miles)*1000):'—'
  return `<section class=hk21><div class=row><b>${indoor===1?'Indoor ':indoor===0?'Outdoor ':''}${name}</b><small>${new Date(s*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</small></div><div class="row metrics">${value(miles>0?miles.toFixed(2):'—','Miles')}${value(clockString(seconds*1000),'Duration')}${value(pace,'Min / mile')}</div><small>${kcal>=0?Math.round(kcal):'—'} active kcal · ${bpm>0?Math.round(bpm):'—'} avg bpm · ${climb>=0?Math.round(climb):'—'} ft gain</small>${token&&indoor!==1&&miles>0?btn('View GPS route','openRoute('+token+','+Math.floor(s)+')'):''}</section>`
 }).join('')
}
function openRoute(token,stamp){
 routeStamp=stamp
 overlay('Workout route','<p id=route21>Loading from Apple Health…</p>')
 window.webkit.messageHandlers.activitySync.postMessage(String(token))
 setTimeout(()=>{if(routeStamp===stamp&&$('#route21')?.textContent==='Loading from Apple Health…')$('#route21').textContent='Route unavailable. Check Workout Routes permission and try again.'},18000)
}
function routeResult(stamp,pts){
 const box=$('#route21')
 if(stamp!==routeStamp||!box)return
 if(pts.length<2){box.textContent='No GPS route returned. Check Workout Routes permission or the original recording.';return}
 const cos=Math.cos(pts[0][1]*Math.PI/180),X=pts.map(p=>p[0]*cos),Y=pts.map(p=>-p[1])
 const a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y),scale=Math.min(275/(b-a),185/(d-c))
 if(!Number.isFinite(scale)){box.textContent='No route movement available.';return}
 const coords=pts.map((p,i)=>[(160+(X[i]-(a+b)/2)*scale).toFixed(1),(115+(Y[i]-(c+d)/2)*scale).toFixed(1)])
 const dot=(p,col)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" stroke="#101111" stroke-width="2" fill="'+col+'"/>'
 box.innerHTML=`<svg class=course21 viewBox="0 0 320 230" aria-label="Workout path, north up"><polyline points="${coords.join(' ')}" fill="none" stroke="var(--g)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${dot(coords[0],'white')}${dot(coords.at(-1),'#ff7941')}</svg><small>White start · Orange finish · North up</small>`
}
function resumeHealth(){if(healthReady163&&!document.hidden&&data.sync&&!modal.open)syncHealth()}
function healthDataChanged(){lastRequest=0;resumeHealth()}
window.addEventListener('focus',resumeHealth)
window.addEventListener('pageshow',resumeHealth)
document.addEventListener('visibilitychange',resumeHealth)
setInterval(resumeHealth,300000)

function importHealth(){
 modal.innerHTML=`<div class=row><h2>Apple Health</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div>
 <p>Open Health on your iPhone. Tap your profile picture → Export All Health Data. Save to Files, then select the ZIP or export.xml here.</p>
 <small>This reads weight, body fat, active and resting calories, running miles and workout minutes for your challenge dates. Move excludes resting calories. Only running workouts count toward miles. Sources may include apps besides your Watch.</small>
 <p>Processed on this phone. Qualifying sessions automatically check the workout boxes. Manual checks take priority. Import again to update.</p>
 <input type=file id=healthFile onchange="readWatch(this.files[0])"><p id=notice></p>`
 modal.showModal()
}
async function readWatch(file){
 if(!file)return
 const msg=$('#notice'),input=$('#healthFile')
 input.disabled=true
 msg.textContent='Reading file…'
 try{
  let result=await parseHealth(file,data.start,today()<dateAt(75)?today():dateAt(75),async bytes=>{
   if(!modal.open||!msg.isConnected)throw Error('Cancelled')
   msg.textContent='Reading Apple Health · '+(bytes/1048576).toFixed(1)+' MB scanned'
   await new Promise(done=>setTimeout(done,0))
  })
  if(!modal.open||!msg.isConnected)return
  let days=Object.values(result)
  if(!days.length)throw Error('No body readings, Move summaries or workouts found in your challenge dates. You can use Edit to enter them manually.')
  question('Import activity?',days.filter(l=>l.lb).length+' weight and '+days.filter(l=>l.bf).length+' body fat entries, plus '+days.filter(l=>l.minutes!=null||l.burn!=null).length+' activity days. Manual body readings are kept. Matching activity totals are replaced and qualifying sessions checked.',()=>{
   data.lastImport=Date.now();applyActivity(result)
   save();render()
  })
 }catch(e){msg.textContent=e.message||'Unable to read export. Try the unzipped export.xml.';input.value='';input.disabled=false}
}

paths.calendar=paths.Log
paths.Log='M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'
paths.Photos=paths.photo
paths.medal='M7 3h10l-1 7-4 4-4-4zM7 5H3q0 6 5 6m9-6h4q0 6-5 6M12 14v5m-5 2h10'
const DAYMS=86400000,sessionMs=45*60000,restMs=10800000
let alertHandle,pointKey='lb',period=75
function flash(text){
 const box=$('#notice16');if(!box)return
 box.textContent=text;box.hidden=false
 if(typeof clearTimeout==='function')clearTimeout(alertHandle)
 if(typeof setTimeout==='function')alertHandle=setTimeout(()=>box.hidden=true,3400)
}
function overlay(title,inner){
 modal.innerHTML=`<div class=row><h2>${title}</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div>`+inner
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function fasting(at=new Date()){
 let next=new Date(+at),h=at.getHours(),eat=h>=9&&h<17
 if(h>=17)next.setDate(next.getDate()+1)
 next.setHours(eat?17:9,0,0,0)
 return {eat,ms:next-at}
}
function clockString(ms){
 let secs=Math.max(0,Math.ceil(ms/1000))
 return (secs>=3600?pad(Math.floor(secs/3600))+':':'')+pad(Math.floor(secs/60)%60)+':'+pad(secs%60)
}
function fastingInfo(){overlay('Eating window','<p>Eat between 9 AM and 5 PM local time. The countdown switches automatically at each boundary. Check your fast off yourself once you have completed it.</p><strong id=clockFace>'+clockString(fasting().ms)+'</strong><small id=fastDetail></small>')}
function activeSession(){
 return Object.entries(data.logs).find(([d,l])=>l.timerEnd>0)
}
function recovery(d=today()){
 let l=data.logs[d]||{}
 if(l[0]&&l[1])return 0
 return Math.max(0,Math.max(l.end0||0,l.end1||0,l[0]?l.healthEnd0||0:0,l[1]?l.healthEnd1||0:0)+restMs-Date.now())
}
function timing(){
 let a=activeSession(),r=recovery()
 if(a)return [a[1].timerKind?'Weight lifting':'Outdoor session',a[1].timerEnd-Date.now(),'Tap to review']
 if(r)return ['Recovery',r,'Until next session']
 return ['Workout timer',sessionMs,'Choose a session']
}
function quick(){
 let t=timing(),f=fasting()
 return `<div class=live><button onclick="timerMenu()"><b id=tLabel>${t[0]}</b><strong id=tClock>${clockString(t[1])}</strong><small id=tHelp>${t[2]}</small></button><button onclick="fastingInfo()"><b id=fLabel>${f.eat?'Eating window':'Fasting'}</b><strong id=fClock>${clockString(f.ms)}</strong><small id=fHelp>${f.eat?'Closes at 5 PM':'Opens at 9 AM'}</small></button></div>`
}
function timerMenu(){
 const a=activeSession(),r=recovery(),l=data.logs[today()]||{}
 if(a){
  let item=a[1],title=item.timerKind?'Weight lifting':'Outdoor '+(outside[item.timedType]||'walk').toLowerCase()
  return overlay(title,`<strong id=clockFace data-run="1">${clockString(item.timerEnd-Date.now())}</strong><small>45-minute session · ${fmt(a[0])}</small><p>Timing continues with the screen locked. Open the app to confirm completion when time is up.</p>${btn('Confirm completed workout','finishTimer()','primary').replace('<button','<button id=confirmTimer '+(item.timerEnd>Date.now()?'disabled':''))}${btn('Cancel timer','cancelTimer()')}`)
 }
 if(r)return overlay('Recovery',`<strong id=clockFace data-rest="1">${clockString(r)}</strong><p>Three hours from the recorded end of your first session. Tap below to check again.</p>${btn('Check availability','timerMenu()')}`)
 overlay('Workout timer',`<p>Choose a 45-minute session for today. Finish times are saved when you confirm the session.</p>${[0,1].filter(i=>!l[i]).map(i=>btn(i?'Weight lifting':'Outdoor '+(outside[l.outType]||'Walk').toLowerCase(),'beginTimer('+i+')','primary')).join('')||'<p>Both workouts are checked for today.</p>'}<small>Reminders appear inside the app. Use a phone alarm if you need a lock-screen alert.</small>`)
}
function beginTimer(i){
 if(activeSession()||recovery()||num(today())<1||num(today())>75)return
 let l=data.logs[today()]??={}
 if(l[i])return
 Object.assign(l,{timerKind:i,timerEnd:Date.now()+sessionMs,timedType:l.outType||0})
 save();render();timerMenu()
}
function clearTimer(l){delete l.timerEnd;delete l.timerKind;delete l.timedType}
function finishTimer(){
 const a=activeSession();if(!a||a[1].timerEnd>Date.now())return
 const [d,l]=a,i=l.timerKind
 l[i]=true;l['manual'+i]=true;l['auto'+i]=false;l['end'+i]=l.timerEnd
 if(!i)l.outType=l.timedType
 if(l.minutes==null||l.timerMinutes21){l.minutes=(l.minutes||0)+45;l.timerMinutes21=true}
 clearTimer(l);save();modal.close();render();flash('Workout saved · '+fmt(d))
}
function cancelTimer(){question('Cancel timer?','Your workout will stay unchecked.',()=>{const a=activeSession();if(a)clearTimer(a[1]);save();render()})}
let pinged=0
function tick(){
 let t=timing(),f=fasting()
 for(let [id,value] of Object.entries({tLabel:t[0],tClock:clockString(t[1]),tHelp:t[1]<=0?'Ready to confirm':t[2],fLabel:f.eat?'Eating window':'Fasting',fClock:clockString(f.ms),fHelp:f.eat?'Closes at 5 PM':'Opens at 9 AM',fastDetail:f.eat?'Until your window closes':'Until your window opens'})){
 const el=$('#'+id);if(el&&el.textContent!==value)el.textContent=value
 }
 const a=activeSession(),face=$('#clockFace')
 if(face?.dataset)face.textContent=clockString(face.dataset.run?t[1]:face.dataset.rest?recovery():f.ms)
 let done=$('#confirmTimer');if(done)done.disabled=t[1]>0
 if(a&&t[1]<=0&&pinged!==a[1].timerEnd&&!document.hidden){
 pinged=a[1].timerEnd;flash('45 minutes complete · Tap the timer to confirm')
 }
}
function week(d){
 let base=Math.min(69,1+Math.floor((num(d)-1)/7)*7)
 return '<div class=week>'+Array.from({length:7},(_,i)=>{
 let x=dateAt(base+i),n=count(x)
 return `<button aria-label="Day ${base+i}, ${n} tasks complete" class="${d===x?'on':''}" ${x>today()?'disabled':''} onclick="go('Today','${x===today()?'':x}')">${new Date(x+'T12:00').toLocaleDateString('en-US',{weekday:'short'})}<i style="background:linear-gradient(90deg,var(--g) ${100*n/7}%,var(--track) ${100*n/7}%)"></i></button>`
 }).join('')+'</div>'
}
function healthShortcut(){
 const live=typeof syncHealth==='function'
 let time=live?data.lastAuto:data.lastImport
 const last=Number.isFinite(time)?'Last '+(live?'refresh':'import')+' · '+new Date(time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''
 const help=live?(syncText||(!data.sync?'Allow Apple Health access to get started.':last||'Refreshes when you open the app.')):last||'Choose your Apple Health ZIP or XML file.'
 return `<section style="padding:14px;margin:0 0 12px"><div class=row><b class=pair>${icon('clock')}${live?'Apple Health':'Manual import'}</b>${btn(live?(data.sync?'Manage':'Connect'):'Import',live?'healthSettings()':'importHealth()','primary')}</div><small>${safe164(help)}</small></section>`
}
function dailyFooter(){
 let l=log()
 return `<section><div class=row><b class=pair>${icon('photo')}Progress photos</b>${btn('Open',"go('Photos','"+date()+"')")}</div><small>Front, side and back · saved on this device</small></section><section><b>Daily totals</b>${metrics(l)}${btn('Nutrition, water & weight',"go('Log','"+date()+"')")}</section>`
}
function dailyLog(){
 let l=log()
 return `<h2>Daily log</h2><button class=tag onclick="go('Progress')">${fmt(date())} · Change day</button>${sessionCards(date())}${stats()}${btn('Copy yesterday’s food totals','repeat16()')}${vitals(l)}${activityCard()}`
}
const fields16={steps:'Steps',sleep:'Sleep (hours)',pulse:'Resting heart rate (bpm)',sys:'Systolic (mmHg)',dia:'Diastolic (mmHg)',lean:'Lean body mass (lb)'}
function vitals(l){
 return `<section><div class=row><b class=pair>${icon('clock')}Daily health</b>${btn('Edit','editHealth16()')}</div><div class="row metrics">${[['Steps',l.steps?.toLocaleString()],['Sleep',l.sleep!=null?l.sleep+' h':null],['Resting bpm',l.pulse]].map(([k,v])=>'<div><strong>'+(v??'—')+'</strong><small>'+k+'</small></div>').join('')}</div><small>Blood pressure · ${l.sys??'—'}/${l.dia??'—'} mmHg</small><small>Lean body mass · ${l.lean??'—'} lb</small></section>`
}
function editHealth16(){
 let l=log()
 popup('Daily health',Object.entries(fields16).map(([k,t])=>field(k,t,l[k])).join(''),o=>{for(let k in o){if(o[k]!==l[k])delete l[k+'HK'];if(o[k])l[k]=o[k];else delete l[k]}})
}

const units16={trendWeight:'7-day trend weight · lb',rest:'Resting energy',totalEnergy:'Combined energy',distance:'Walking + running · mi',lb:'Weight · lb',bf:'Body fat · %',burn:'Active calories',run:'Running · mi',minutes:'Workout · min',cal:'Food · kcal',Protein:'Protein · g',oz:'Water · oz',...fields16}
function graph16(ds){
 let dates=ds.filter(d=>d<=today()).slice(-period),points=[]
 dates.forEach((d,i)=>{let v=graphValue22(d,pointKey);if(Number.isFinite(v))points.push([i,v])})
 let vs=points.map(p=>p[1]),hi=Math.max(...vs),lo=Math.min(...vs),round=v=>+v.toFixed(2),diff=vs.at(-1)-vs[0]
 let xy=points.map(([i,v])=>[dates.length===1?130:6+240*i/(dates.length-1),hi===lo?61:104-88*(v-lo)/(hi-lo)])
 return `<section><div class=row><b>Trends</b><div class=chips>${[7,30,75].map(n=>`<button class="${n===period?'current':''}" onclick="period=${n};render()">${n}D</button>`).join('')}</div></div>
 <select aria-label="Trend metric" onchange="pointKey=this.value;render()">${Object.entries(units16).map(([k,t])=>`<option value="${k}" ${pointKey===k?'selected':''}>${t}</option>`).join('')}</select>
 ${vs.length?`<article><strong>${round(vs.at(-1))}</strong> Latest · ${vs.length>1?(diff>0?'+':'')+round(diff)+' change':'First entry'}</article>
 <svg class=chart viewBox="0 0 320 120" aria-label="Low ${lo}, high ${hi}">${(hi===lo?[61]:[16,60,104]).map((y,j)=>`<path d="M5 ${y}H251" stroke="var(--l)" stroke-dasharray="4 3"/><text x="318" y="${y+4}" text-anchor="end" fill="var(--muted)" font-size="11">${round(hi-(hi-lo)*j/2)}</text>`).join('')}
 <polyline points="${xy.join(' ')}" stroke="var(--g)" stroke-width="2.5" stroke-linejoin="round" fill="none"/>${xy.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${vs.length>30?2:4}" fill="var(--g)"/>`).join('')}</svg>
 <small>${fmt(dates[points[0][0]])} · ${vs.length} logged ${vs.length===1?'day':'days'} · ${fmt(dates[points.at(-1)[0]])}</small>`:'<p>No entries for this period. Add a measurement in Log to start your chart.</p>'}</section>`
}
function awards16(ds,total){
 let rows=ds.filter(d=>d<=today()).map(d=>data.logs[d]||{}),sum=k=>+rows.reduce((a,r)=>a+Number(r[k]||0),0).toFixed(2)
 let body=rows.filter(r=>r.lb),badges=[[1,'Day one'],[7,'One week'],[15,'In stride'],[30,'Thirty'],[38,'Halfway'],[50,'Fifty'],[60,'Final stretch'],[70,'Last five'],[75,'Finisher']]
 return `<section><div class=row><b>Milestones</b><small>${badges.filter(([n])=>total>=n).length} / 9 earned</small></div><p>Based on fully completed days.</p><div class=medals>${badges.map(([n,t])=>`<div class="medal ${total>=n?'won':''}">${icon('medal')}<b>${t}</b><small>${n} ${n===1?'day':'days'}</small></div>`).join('')}</div></section><section><h2>${total===75?'Finish line':'Your recap'}</h2>${[['Completed days',total+' / 75'],['Outdoor workouts',sum(0)],['Weight lifting sessions',sum(1)],['Miles run',sum('run')],['Workout minutes logged',sum('minutes')],['Reading goal met',sum(5)+' days'],['Photo goal met',sum(6)+' days'],['Weight',body.length?body[0].lb+' → '+body.at(-1).lb+' lb':'—']].map(([k,v])=>`<div class="row breakdown"><small>${k}</small><b>${v}</b></div>`).join('')}</section>`
}
function repeat16(){
 const prev=data.logs[dateAt(num(date())-1)],l=log()
 if(!prev?.cal)return flash('No calories logged yesterday')
 overlay('Copy yesterday?',`<p>Replace food totals for ${fmt(date())} with ${prev.cal} kcal and yesterday’s macros?</p>${btn('Replace totals','applyRepeat16()','primary')}`)
}
function applyRepeat16(){
 let prev=data.logs[dateAt(num(date())-1)]
 if(!prev?.cal)return
 for(let k of ['cal','Protein','Carbs','Fat'])log()[k]=prev[k]||0
 save();modal.close();render()
}
let pose16=0,photos16=[],db16
const poses16=['Front','Side','Back']
function photosPage(){
 return `<h2>Progress photos</h2><section><div class=row><b>Day ${num(date())}</b>${btn(fmt(date()),"go('Progress')")}</div><div class=chips>${poses16.map((p,i)=>`<button class="${pose16===i?'current':''}" onclick="pose16=${i};render()">${p}</button>`).join('')}</div><input hidden type=file id=snap accept="image/*" onchange="savePic16(this.files[0])"><div id=galleryMsg>Loading gallery…</div><div id=photos16></div></section><section><b>On this iPhone</b><p>Keep your originals. The gallery is stored separately from your log backup. Restarting keeps photos by date. Deleting the app can erase them.</p></section>`
}
async function store16(mode,key,value){
 if(!db16)db16=await new Promise((ok,no)=>{
 let req=indexedDB.open('hardererGallery',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('images')
 req.onsuccess=()=>ok(req.result);req.onerror=no
 })
 return new Promise((ok,no)=>{
 let tx=db16.transaction('images',mode==='get'||mode==='keys'?'readonly':'readwrite'),s=tx.objectStore('images')
 let req=mode==='keys'?s.getAllKeys():mode==='get'?s.get(key):mode==='del'?s.delete(key):s.put(value,key)
 tx.oncomplete=()=>ok(req.result);tx.onabort=no;tx.onerror=no
 })
}
async function gallery16(){
 let box=$('#photos16'),msg=$('#galleryMsg'),pose=pose16,d=date()
 if(!box||typeof indexedDB==='undefined'){if(msg)msg.textContent='Local gallery unavailable.';return}
 try{
 let keys=await store16('keys')
 if(!box.isConnected)return
 photos16=keys.filter(k=>k.endsWith('/'+pose)&&k.slice(0,10)>=data.start&&k.slice(0,10)<=dateAt(75)).sort().reverse()
 msg.innerHTML=btn((photos16.includes(d+'/'+pose)?'Replace':'Add')+' '+poses16[pose].toLowerCase()+' photo',"document.querySelector('#snap').click()",'primary')
 box.innerHTML=(photos16.length>=2?btn('Compare photos','compare16()'):'<p>Save this angle on two days to compare.</p>')+'<div class=photoGrid>'+photos16.map((k,i)=>`<button onclick="view16(${i})"><img alt="" loading=lazy>Day ${num(k.slice(0,10))}</button>`).join('')+'</div>'
 const keysHere=photos16
 for(let [i,img] of [...box.querySelectorAll('img')].entries()){
 if(!box.isConnected)return
 img.src=await store16('get',keysHere[i])
 }
 }catch{msg.textContent='Gallery unavailable. Check available storage.'}
}
async function savePic16(f){
 if(!f)return
 let d=date(),key=d+'/'+pose16,url=URL.createObjectURL(f)
 try{
 let img=new Image();img.src=url;await img.decode()
 let c=document.createElement('canvas'),s=Math.min(1,960/Math.max(img.width,img.height))
 c.width=Math.max(1,Math.round(s*img.width));c.height=Math.max(1,Math.round(s*img.height));c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 let val=c.toDataURL('image/jpeg',.82);if(!val.startsWith('data:image/jpeg'))throw Error()
 await store16('put',key,val);(data.logs[d]??={})[6]=true;save();render();flash('Photo saved · Checklist updated')
 }catch{flash('Could not save photo. Try a smaller JPEG.')}finally{URL.revokeObjectURL(url)}
}
async function view16(i){
 let k=photos16[i]
 overlay(poses16[pose16]+' · '+fmt(k.slice(0,10)),`<img id=portrait alt="Progress photo">${btn('Delete photo','delete16('+i+')')}`)
 $('#portrait').src=await store16('get',k)
}
function delete16(i){
 let k=photos16[i]
 question('Delete photo?','This removes the saved image permanently. Your checklist stays unchanged.',async()=>{try{await store16('del',k);render()}catch{flash('Unable to delete photo')}})
}
function compare16(){
 let select=(i,id)=>`<select aria-label="${id} image" onchange="swap16('${id}',this.value)">${photos16.map((k,j)=>`<option value="${j}" ${i===j?'selected':''}>Day ${num(k.slice(0,10))}</option>`).join('')}</select>`
 overlay('Compare · '+poses16[pose16],`<div class=badgeRow>${select(photos16.length-1,'before16')}${select(0,'after16')}</div><div class=compare><img id=before16><img id=after16></div><button class=btn onclick="document.querySelector('#blend').hidden=!document.querySelector('.compare').classList.toggle('stack')">Toggle overlay</button><input hidden id=blend type=range aria-label="Overlay opacity" min=0 max=100 value=50 oninput="document.querySelector('.compare').style.setProperty('--fade',this.value/100)">`)
 swap16('before16',photos16.length-1);swap16('after16',0)
}
async function swap16(id,i){let el=$('#'+id);el.src=await store16('get',photos16[i])}

function refreshDate(){
 const now=today()
 if(now===real||modal.open)return
 real=now
 render()
}
document.addEventListener('visibilitychange',refreshDate)
window.addEventListener('pageshow',refreshDate)
window.addEventListener('focus',refreshDate)
document.addEventListener('visibilitychange',()=>document.body?.classList.toggle('paused22',document.hidden))
modal.addEventListener('close',refreshDate)
setInterval(()=>{refreshDate();tick()},1000)
render()


if(!localStorage.getItem(key))save()
window.loaded163=true
if(data.sync)setTimeout(()=>{healthReady163=true;resumeHealth()},1200)
