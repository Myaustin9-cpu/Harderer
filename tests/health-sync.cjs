const fs=require('fs'),vm=require('vm'),assert=require('assert')
const cache={},calls=[],dom={},el={addEventListener(){},close(){},showModal(){},insertAdjacentHTML(){},querySelector(){return el}}
const env={console,assert,calls,Blob,scrollTo(){},setInterval(){},setTimeout(){},clearTimeout(){},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},document:{querySelector:s=>s==='dialog'?el:['#photos16','#exportPanel'].includes(s)?null:dom[s]??={...el},querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},webkit:{messageHandlers:{healthWrite:{postMessage:r=>calls.push(r)}}}}}
const app=fs.readFileSync('Harderer/Tracker/retro.js','utf8')+'\n'+fs.readFileSync('Harderer/Tracker/app.js','utf8')
cache.harderer1=JSON.stringify({start:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),cal:2200,water:128,goal:180,logs:{[new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)]:{oz:16,lb:195}},feed17:true})
env.window.webkit.messageHandlers.activitySync={postMessage:r=>calls.push(r)}
vm.runInNewContext(app+`
for(const tab of ['Today','Log','Progress','Photos','Plan'])go(tab)
go('Today');healthSettings()
log().cal=600
const ts=Date.parse(today()+'T09:00:00')/1000
function simulate(length=1440){
 enableSync()
 const work=[[ts,ts+length,length,37,0,3,340,156,70,1]]
 for(let k of keys21)hkResults(k,({work,move:[[ts,560]],steps:[[ts,8000]],rest:[[ts,1400]],distance:[[ts,4.8]],mass:[[ts,202,1]],fat:[[ts,0.17,1]],sleep:[[ts-7200,ts],[ts-3600,ts+3600]],pulse:[[ts,60]],sys:[[ts,112]],dia:[[ts,71]],lean:[[ts,150]]})[k])
}
simulate();simulate()
const l=log()
assert(l.run===3&&l.minutes===24&&l.burn===560&&l.totalEnergy===1960)
assert(l.oz===16&&l.cal===600&&l.lb===195&&l.bf===17&&l.sleep===3&&l.steps===8000)
assert(l.sys===112&&l.dia===71&&l.pulse===60&&l.lean===150&&l.distance===4.8)
assert(!l[0]);assert(sessionCards(today()).includes('08:00'))
openRoute(1,ts);routeResult(ts,[[-80,35],[-80.1,35.02]])
assert($('#route21').innerHTML.includes('polyline'))
simulate(2700);assert(l[0])
go('Log');go('Progress');go('Today')

// A partial query failure keeps the last workout instead of erasing it.
enableSync()
for(const k of keys21)hkResults(k,k==='work'?null:[])
assert(l.run===3&&l[0]&&sessions21.length===1)
// A successful empty query removes automatic credit for deleted workouts.
enableSync()
for(const k of keys21)hkResults(k,[])
assert(l.run===0&&l.minutes===0&&!l[0]&&sessions21.length===0)
// Manual checks and food/water entries must survive imported deletions.
l[0]=true;l.manual0=true;l.auto0=false
simulate(2700)
enableSync()
for(const k of keys21)hkResults(k,[])
assert(l[0]&&l.manual0&&l.oz===16&&l.cal===600)
// A locked phone or temporary error must not silently disable future sync.
enableSync();hkFailure('Health data is protected while the phone is locked.')
assert(data.sync&&pendingHealth===null&&!data.syncPending163)
// A stale response after failure cannot modify local data.
hkResults('work',[[ts,ts+3600,3600,37,0,999]])
assert(l.run===0)
disableSync();assert(!data.sync&&calls.at(-1)==='disconnect')
console.log('PASS Health sync: repeat imports, partial failure, deletions, manual overrides, energy, sleep, route, retry and disconnect')
`,env)
