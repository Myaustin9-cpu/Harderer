(function(){
 const el=id=>document.getElementById(id)
 let raw
 try{raw=localStorage.getItem('harderer1')}catch{
 el('message').textContent='Storage unavailable. Close and reopen the app. Your logs have not been changed.'
 return
 }
 if(raw!==null){
 el('copy').hidden=false
 el('copy').onclick=()=>{
 el('original').hidden=false
 el('original').value=raw
 el('original').focus()
 el('original').select()
 el('original').setSelectionRange(0,raw.length)
 }
 try{
 const o=JSON.parse(raw)
 if(!o||typeof o.logs!=='object'||!o.logs||Array.isArray(o.logs)||!/^\d{4}-\d\d-\d\d$/.test(o.start)||!Number.isFinite(Date.parse(o.start)))throw Error()
 el('message').textContent=Object.keys(o.logs).length+' saved dates found. Save a copy of your logs before continuing. Photos are separate.'
 }catch{el('message').textContent='Saved data could not be read. Copy the original text for recovery. Nothing was overwritten.';return}
 }else el('message').textContent='No saved logs found here. You can restore a backup in Settings.'
 function launch(){
 el('launch').disabled=true
 el('message').textContent='Opening tracker…'
 const failed=()=>{if(!window.loaded163)el('message').textContent='Dashboard could not start. Your original log text is available above if found.'}
 window.addEventListener('error',failed)
 const script=document.createElement('script')
 script.src='app.js'
 script.onerror=failed
 script.onload=()=>{
 if(!window.loaded163){failed();return}
 el('safety').hidden=true
 try{localStorage.setItem('opened163','yes')}catch{}
 }
 document.body.appendChild(script)
 }
 el('launch').disabled=false
 el('launch').onclick=launch
 try{if(raw===null||localStorage.getItem('opened163')==='yes')launch()}catch{}
})()
