const fs=require('fs'),vm=require('vm'),assert=require('assert');
const cache={},dom={},el={addEventListener(){},close(){},showModal(){},insertAdjacentHTML(){},querySelector(){return el}};
const env={console,assert,Blob,scrollTo(){},setInterval(){},setTimeout(){},clearTimeout(){},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},document:{querySelector:s=>s==='dialog'?el:['#photos16','#exportPanel'].includes(s)?null:dom[s]??={...el},querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}}};
const app=fs.readFileSync('Harderer/Tracker/retro.js','utf8')+'\n'+fs.readFileSync('Harderer/Tracker/app.js','utf8');
vm.runInNewContext(app+`
const before=new Date();before.setDate(before.getDate()-74);
data={start:iso(before),cal:2200,water:128,goal:190,logs:{}};
assert.equal(avatarState22().form,0);
for(let i=0;i<7;i++){data.logs[dateAt(i+1)]={};for(let k=0;k<7;k++)data.logs[dateAt(i+1)][k]=true;}
assert.equal(avatarState22().xp,49);assert.equal(avatarState22().form,1);
assert.equal(avatarState22(dateAt(1)).xp,7);
for(let i=7;i<75;i++){data.logs[dateAt(i+1)]={};for(let k=0;k<7;k++)data.logs[dateAt(i+1)][k]=true;}
assert.equal(avatarState22().xp,525);assert.equal(avatarState22().form,11);assert.equal(avatarState22().pct,100);
data.logs[today()][6]=false;assert.equal(avatarState22().xp,524);assert.equal(avatarState22().form,10);

// Totals use daily records, not the sum of overlapping Health/workout distances.
data.logs={};const a=dateAt(73),b=dateAt(74),c=today();
data.logs[a]={burn:100,rest:1500,distance:2.2,run:1};
data.logs[b]={burn:200,rest:1400,distance:3.3,run:2};
data.logs[c]={burn:0,distance:0,run:0};
data.logs['1990-01-01']={burn:9999,rest:9999,distance:9999,run:9999};
data.logs['2990-01-01']={burn:9999,rest:9999,distance:9999,run:9999};
const snapshot=JSON.stringify(data);
for(let i=0;i<3;i++){
 const t=challengeTotals22();assert.equal(t.active.value,300);assert.equal(t.active.days,3);
 assert.equal(t.total.value,3200);assert.equal(t.total.days,2);
 assert.equal(t.distance.value,5.5);assert.equal(t.run.value,3);
 totalPanel22();avatarState22();
}
assert.equal(JSON.stringify(data),snapshot);
data.logs[b].burn=250;assert.equal(challengeTotals22().active.value,350);
delete data.logs[b].rest;assert.equal(challengeTotals22().total.value,1600);
data.logs={};assert.equal(challengeTotals22().active.value,null);

// Seven calendar days, one daily weigh-in; missing days are not zero weight.
data.logs[dateAt(60)]={lb:250};data.logs[dateAt(70)]={lb:204,lbSource:2};data.logs[c]={lb:200,bf:22.5,lean:155,lbSource:2,bfSource:2,leanHK:true};
assert.equal(weightTrend22(c).value,202);assert.equal(weightTrend22(c).days,2);
assert.equal(graphValue22(dateAt(74),'trendWeight'),null);
assert.equal(graphValue22(c,'trendWeight'),202);
assert(bodySummary22(challengeDates22()).includes('202.0'));
data.logs[c].lb=202;assert.equal(weightTrend22(c).value,203);
const updated=bodySummary22(challengeDates22());
assert(updated.includes('203.0')&&updated.includes('22.5')&&updated.includes('155.0'));
assert.equal(data.logs[c].lb,202);assert.equal(data.logs[c].bf,22.5);

// Existing appearance data migrates without discarding palette/background/photo.
localStorage.setItem(appearanceKey,JSON.stringify({palette:3,scene:5,shade:75,photo:'data:image/jpeg;base64,AA=='}));
const look=loadLook();assert.equal(look.palette,3);assert.equal(look.scene,5);assert.equal(look.photo,'data:image/jpeg;base64,AA==');assert.equal(look.ui,'handheld');assert(look.motion);
localStorage.setItem(appearanceKey,JSON.stringify({...look,ui:'classic',motion:false}));
assert.equal(loadLook().ui,'classic');assert.equal(loadLook().motion,false);
console.log('PASS display: 12 avatar forms, historical XP, totals without duplication, live trend weight, missing-data handling and appearance migration');
`,env);
