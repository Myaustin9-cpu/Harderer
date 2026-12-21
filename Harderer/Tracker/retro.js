// Display-only character progression and summaries. Daily logs remain the source of truth.
const consolePalettes22=[
 ['#6954ad','#3f326f','#af2856','#167b9b'],
 ['#367f9c','#20465e','#a02e5c','#08778b'],
 ['#7454b6','#402c70','#863d9c','#276eac'],
 ['#b4494e','#6b2936','#a62d46','#286e94'],
 ['#397b73','#214d49','#a02e62','#17677c'],
 ['#c47b36','#704927','#9b3652','#23748b'],
 ['#ac5c86','#62324f','#9d245c','#2b6e9c'],
 ['#555867','#2c2e3a','#8e335b','#34728b']
];
const forms22=['Rookie','Getting going','Building','Finding rhythm','Steady','Momentum','Athlete','Getting strong','Powerhouse','Elite','Legend','Finisher'];

function applyConsole22(o){
 const body=document.body;
 if(!body?.style)return;
 body.dataset.console=o.ui==='classic'?'classic':'handheld';
 body.dataset.motion=o.motion===false?'off':'on';
 body.style.setProperty('--ink','#f7f8f4');body.style.setProperty('--muted','#abb1af');
 if(o.ui==='classic')return;
 const [shell,deep,accent,second]=consolePalettes22[o.palette]||consolePalettes22[0];
 const values={shell,shellDeep:deep,g:accent,second,bg:'#f0e7d3',panel:'#fff8e9',soft:'#e8dec9',ink:'#272841',muted:'#666273',l:'#a59ca9',track:'#c5bba9',panelGlass:'#fff8e9fa'};
 for(const [key,value] of Object.entries(values))body.style.setProperty('--'+key,value);
 const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=shell;
}
function consoleStyle22(value){draft.ui=value;previewLook()}
function consoleMotion22(value){draft.motion=value;previewLook()}
function challengeDates22(until=today()){
 const end=until<today()?until:today();
 return Array.from({length:75},(_,i)=>dateAt(i+1)).filter(d=>d<=end);
}
function avatarState22(until=today()){
 const xp=Math.min(525,challengeDates22(until).reduce((n,d)=>n+count(d),0));
 const form=xp===525?11:Math.min(10,Math.floor(xp/49));
 const start=form===11?525:form*49,next=form>=10?525:(form+1)*49;
 return {xp,form,start,next,name:forms22[form],pct:next===start?100:100*(xp-start)/(next-start)};
}
function sprite22(form,extra=''){
 return `<span class="sprite22 ${extra}" style="--sprite-x:${(form%4)*100/3}%;--sprite-y:${Math.floor(form/4)*50}%" aria-hidden="true"></span>`;
}
function player22(until=today(),large=false){
 const a=avatarState22(until),left=a.next-a.xp;
 return `<div class="player22 ${large?'playerLarge22':''}">
 <button class=playerStage22 onclick="evolution22()" aria-label="View character evolution. ${a.name}, form ${a.form+1} of 12">
 <span class=stageTag22>PLAYER 01</span><span class=star22 aria-hidden=true>✦</span>
 <span class=spriteMotion22>${sprite22(a.form)}</span><span class=stageFloor22 aria-hidden=true></span>
 </button><div class=playerStats22><span class=pixelLabel22>FORM ${String(a.form+1).padStart(2,'0')} / 12</span>
 <b class=playerName22>${a.name}</b><span class=xpCount22>${a.xp} <small>/ 525 XP</small></span>
 <div class=xpTrack22 role=progressbar aria-label="Progress toward next character form" aria-valuenow="${Math.round(a.pct)}" aria-valuemin=0 aria-valuemax=100><i style="width:${a.pct}%"></i></div>
 <small>${left?left+' tasks to next form':'All 75 days complete!'}</small>
 <button class=tag onclick="evolution22()">View evolution ${icon('next')}</button></div></div>`;
}
function evolution22(){
 const a=avatarState22(date());
 modal.innerHTML=`<div class=row><h2>Your character</h2><button class=icon aria-label=Close onclick="modal.close()">${icon('close')}</button></div>
 <p>One XP for each completed task. Every 49 XP unlocks the next weekly form. The final form needs all 525 tasks across 75 days.</p>
 <div class=evolutionGrid22>${forms22.map((name,i)=>`<div class="evolutionItem22 ${i===a.form?'current':''} ${i>a.form?'locked':''}">
 <div class=evolutionFrame22>${sprite22(i)}</div><b>${i===11?'Day 75':'Week '+(i+1)}</b><small>${name}</small><small>${i===11?525:i*49} XP ${i<=a.form?'· Unlocked':''}</small></div>`).join('')}</div>
 <small>The character reflects challenge completion. Your actual measurements are shown in Body composition.</small>`;
 if(!modal.open)modal.showModal();
}
function summedMetric22(dates,key){
 const readings=dates.map(d=>data.logs[d]?.[key]).filter(v=>Number.isFinite(v)&&v>=0);
 return {value:readings.length?readings.reduce((a,b)=>a+b,0):null,days:readings.length};
}
function challengeTotals22(){
 const dates=challengeDates22();
 const combined=dates.map(d=>data.logs[d]).filter(l=>Number.isFinite(l?.burn)&&l.burn>=0&&Number.isFinite(l?.rest)&&l.rest>=0);
 return {
  active:summedMetric22(dates,'burn'),distance:summedMetric22(dates,'distance'),run:summedMetric22(dates,'run'),
  total:{value:combined.length?combined.reduce((n,l)=>n+l.burn+l.rest,0):null,days:combined.length}
 };
}
function totalPanel22(){
 const t=challengeTotals22();
 const items=[['active','Active calories','kcal',0,'01'],['total','Total calories','kcal',0,'02'],['distance','Run + walk','miles',2,'03'],['run','Run workouts','miles',2,'04']];
 return `<section class=totals22><div class=row><h2>Challenge totals</h2><span class=pixelLabel22>75-DAY STATS</span></div>
 <div class=totalGrid22>${items.map(([k,name,unit,digits,number])=>`<div class="totalTile22 total-${k}"><span class=tileNumber22>${number}</span><b>${name}</b>
 <strong>${t[k].value===null?'—':t[k].value.toLocaleString('en-US',{maximumFractionDigits:digits})}</strong><span class=totalUnit22>${unit}</span>
 <small>${t[k].days?t[k].days+' recorded '+(t[k].days===1?'day':'days'):'Waiting for data'}</small></div>`).join('')}</div>
 <small>Total calories = active + resting on days with both readings. Run workouts are part of run + walk distance; they are not added together.</small></section>`;
}
function weightTrend22(day){
 const start=new Date(day+'T12:00:00');start.setDate(start.getDate()-6);
 const first=iso(start),dates=challengeDates22(day).filter(d=>d>=first&&Number.isFinite(data.logs[d]?.lb)&&data.logs[d].lb>0);
 return {value:dates.length?dates.reduce((sum,d)=>sum+data.logs[d].lb,0)/dates.length:null,days:dates.length};
}
function graphValue22(day,metric){
 // Plot rolling averages only on actual weigh-in dates, so gaps are not invented data.
 if(metric==='trendWeight')return Number.isFinite(data.logs[day]?.lb)?weightTrend22(day).value:null;
 return data.logs[day]?.[metric];
}
function bodySummary22(ds){
 const dates=ds.filter(d=>d<=today());
 const latest=k=>dates.filter(d=>Number.isFinite(data.logs[d]?.[k])&&data.logs[d][k]>0).at(-1);
 const weightDay=latest('lb'),fatDay=latest('bf'),leanDay=latest('lean');
 const trend=weightTrend22(today());
 function latestTile(k,d,title,unit){
  const l=d?data.logs[d]:null,points=dates.filter(day=>Number.isFinite(data.logs[day]?.[k])&&data.logs[day][k]>0);
  const change=points.length>1?l[k]-data.logs[points[0]][k]:null;
  const origin=k==='lean'?(l?.leanHK?'Apple Health':'Manual'):l?source(l,k):'';
  return `<div class=bodyTile22><b>${title}</b><strong>${l?l[k].toFixed(1):'—'}<span>${unit}</span></strong><small>${d?fmt(d)+' · '+origin:'No reading yet'}</small>
  ${change!==null?`<small>${change>0?'+':''}${change.toFixed(1)} ${k==='bf'?'pp':'lb'} since first</small>`:''}</div>`;
 }
 const history=dates.filter(d=>['lb','bf','lean'].some(k=>Number.isFinite(data.logs[d]?.[k])&&data.logs[d][k]>0)).reverse();
 return `<section class=bodySummary22><div class=row><h2>Body composition</h2><span class=liveBadge22>LATEST READINGS</span></div>
 <div class=bodyGrid22>${latestTile('lb',weightDay,'Latest weight','lb')}<div class="bodyTile22 trendTile22"><b>7-day trend weight</b><strong>${trend.value===null?'—':trend.value.toFixed(1)}<span>lb</span></strong><small>${trend.days?trend.days+' daily '+(trend.days===1?'reading':'readings')+' · last 7 days':'No weigh-ins in the last 7 days'}</small><small>Average of recorded days</small></div>
 ${latestTile('bf',fatDay,'Body fat','%')}${latestTile('lean',leanDay,'Lean mass','lb')}</div>
 <div class=bodyFooter22><b>Weight goal · ${data.goal} lb</b><small>Updates after Health sync. Manual entries keep priority.</small></div>
 <details class=bodyHistory22><summary>Measurement history · ${history.length} ${history.length===1?'day':'days'}</summary>
 ${history.map(d=>`<button class="row task" onclick="go('Today','${d}')"><small>${fmt(d)}</small><b>${displayBody(data.logs[d],'lb')} · ${displayBody(data.logs[d],'bf')}</b></button>`).join('')||'<p>Add or sync your first weigh-in to start.</p>'}</details></section>`;
}
