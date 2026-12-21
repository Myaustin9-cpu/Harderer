const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../Harderer/Tracker');
const output=process.env.UI_OUTPUT||'/tmp/harderer-ui';
fs.mkdirSync(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png'};
const server=http.createServer((req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204).end();return}
 const file=path.join(root,req.url==='/'?'index.html':req.url.split('?')[0]);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.readFile(file,(e,b)=>{if(e){res.writeHead(404).end();return}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(b)});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,timezoneId:'America/Chicago'});
 const page=await context.newPage(),errors=[],overflows=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text())});
 await page.addInitScript(()=>{
  if(localStorage.getItem('harderer1'))return;
  const iso=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const start=new Date();start.setDate(start.getDate()-14);
  const data={start:iso(start),cal:2200,water:128,goal:190,logs:{},enabled163:true,scaleOptIn:true,sync:false};
  for(let i=0;i<15;i++){
   const d=new Date(start);d.setDate(d.getDate()+i);
   const l={burn:480+i*12,rest:1700,distance:3.2+i*.05,run:i%2?3:0,minutes:90,lb:216-i*.3,bf:25-i*.05,lbSource:2,bfSource:2,lean:156+i*.05,leanHK:true,steps:7800+i*100,oz:128,cal:2110,watch:true};
   for(let k=0;k<7;k++)l[k]=i<14||k<2;
   data.logs[iso(d)]=l;
  }
  localStorage.setItem('harderer1',JSON.stringify(data));localStorage.setItem('opened163','yes');
 });
 await page.goto(`http://127.0.0.1:${server.address().port}`);await page.waitForFunction(()=>window.loaded163);await page.evaluate(()=>document.fonts.ready);
 const before=await page.evaluate(()=>JSON.stringify(data.logs));
 assert.equal(await page.evaluate(()=>document.body.dataset.console),'handheld');
 assert.equal(await page.evaluate(()=>document.fonts.check('12px pixel')),true);
 const sprite=await page.evaluate(async()=>{const i=new Image();i.src='avatar-color.png';await i.decode();return [i.naturalWidth,i.naturalHeight]});
 assert.deepEqual(sprite,[1536,1024]);
 await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=2;c.height=2;await store16('put',dateAt(1)+'/0',c.toDataURL('image/png'))});
 const photo=await page.evaluate(()=>store16('get',dateAt(1)+'/0'));
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:844});
  for(const tab of ['Today','Log','Progress','Photos','Plan']){
   await page.getByRole('button',{name:tab,exact:true}).last().click();
   if(tab==='Photos')await page.waitForSelector('.photoGrid img');
   const bad=await page.evaluate(()=>[...document.querySelectorAll('main,header,main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName,cls:e.className,right:e.getBoundingClientRect().right})).slice(0,5));
   if(bad.length)overflows.push({width,tab,bad});
   if(width===390&&['Today','Progress','Photos'].includes(tab))await page.screenshot({path:path.join(output,tab.toLowerCase()+'.png'),fullPage:true});
  }
 }
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Today',exact:true}).last().click();
 const animation=await page.locator('.spriteMotion22').evaluate(e=>getComputedStyle(e).animationName);assert.equal(animation,'idle22');
 await page.getByRole('button',{name:'View evolution',exact:true}).click();
 assert.equal(await page.locator('.evolutionItem22').count(),12);
 await page.screenshot({path:path.join(output,'evolution.png')});await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Appearance',exact:true}).click();
 await page.getByRole('button',{name:'Classic',exact:true}).click();
 await page.getByRole('checkbox',{name:'Animate character'}).uncheck();
 await page.evaluate(()=>commitLook());
 assert.equal(await page.evaluate(()=>document.body.dataset.console),'classic');
 assert.equal(await page.locator('.spriteMotion22').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.reload();await page.waitForFunction(()=>window.loaded163);
 assert.equal(await page.evaluate(()=>document.body.dataset.console),'classic');
 await page.getByRole('button',{name:'Appearance',exact:true}).click();
 await page.getByRole('button',{name:'Pocket Color',exact:true}).click();
 await page.getByRole('checkbox',{name:'Animate character'}).check();
 await page.evaluate(()=>commitLook());
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.locator('.spriteMotion22').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.getByRole('button',{name:'Progress',exact:true}).last().click();
 await page.locator('.grid button').first().click();
 assert.equal(await page.evaluate(()=>date()),await page.evaluate(()=>dateAt(1)));
 await page.getByRole('button',{name:'Photos',exact:true}).last().click();await page.waitForSelector('.photoGrid img');
 assert.equal(await page.evaluate(()=>store16('get',dateAt(1)+'/0')),photo);
 assert.equal(await page.evaluate(()=>JSON.stringify(data.logs)),before);
 await page.evaluate(()=>go('Progress'));
 await page.locator('select').selectOption('trendWeight');
 assert.equal(await page.evaluate(()=>pointKey),'trendWeight');
 assert.equal(await page.locator('svg.chart').count(),1);
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({errors,overflows,checks:['all five tabs at 320/390/430px','12 forms','bundled font and sprite','motion preference and reduced motion','theme persists','historical day and photo preserved','logs unchanged','trend chart']},null,2));
 await browser.close();server.close();
 assert.deepEqual(errors,[]);assert.deepEqual(overflows,[]);
 console.log('PASS UI: responsive tabs, theme persistence, animation preferences, historical photos, unchanged logs and trend chart');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
