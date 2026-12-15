/* Табель хабарламасы (Web Push): қосу/өшіру батырмасы және жазылуды серверге жіберу */
(() => {
'use strict';
const API='https://saghat-api.g-had-nk.workers.dev';
const tok=()=>{try{return localStorage.getItem('sg_tok')||''}catch(_){return ''}};
const supported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const unb64u=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function api(path,body){
  try{
    const t=tok();
    const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});
    return {ok:r.ok,status:r.status,data:await r.json().catch(()=>({}))};
  }catch(e){return {ok:false,status:0,data:{}}}
}
async function currentSub(){
  try{const reg=await navigator.serviceWorker.ready;return await reg.pushManager.getSubscription()}catch(_){return null}
}
async function doSubscribe(){
  const k=await api('/api/push/key');
  if(!k.ok||!k.data.key)return 'nokey';
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub){
    try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64u(k.data.key)})}
    catch(e){return 'fail'}
  }
  const j=sub.toJSON();
  const r=await api('/api/push/subscribe',{endpoint:j.endpoint,keys:j.keys});
  if(r.ok){try{localStorage.setItem('push_sync_tok',tok())}catch(_){}return 'ok'}
  return 'fail';
}
async function doUnsubscribe(){
  const sub=await currentSub();
  if(sub){await api('/api/push/unsubscribe',{endpoint:sub.endpoint});try{await sub.unsubscribe()}catch(_){}}
  try{localStorage.removeItem('push_sync_tok')}catch(_){}
}
async function syncIfNeeded(){                // басқа күзетші кірсе, жазылуды сол күзетшіге ауыстырады
  if(!supported()||!tok()||Notification.permission!=='granted')return;
  let last='';try{last=localStorage.getItem('push_sync_tok')||''}catch(_){}
  if(last!==tok()&&await currentSub())await doSubscribe();
}
const STYLE='margin:0 0 14px;padding:14px 20px;font-size:15px;line-height:1.4';
const BTN='margin-top:10px;padding:10px 16px;border-radius:14px;border:0;font-size:15px;font-weight:700;background:#1B3E52;color:#fff;cursor:pointer';
async function state(){
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  if(!supported())return ios&&!standalone?'ios':'nosup';
  if(Notification.permission==='denied')return 'denied';
  if(Notification.permission==='granted')return (await currentSub())?'on':'off';
  return 'default';
}
const TEXT={
  ios:['Хабарлама алу үшін қолданбаны телефонға орнатыңыз: Safari-де «Бөлісу» → «Үй экранына қосу», содан кейін сол белгіден ашыңыз.',''],
  nosup:['Бұл браузер хабарламаны қолдамайды.',''],
  denied:['Хабарлама бұғатталған. Телефон баптауларынан осы қолданбаға хабарламаға рұқсат беріңіз.',''],
  default:['Табельге өзгеріс енгізілгенде хабарлама алыңыз.','Хабарламаны қосу'],
  off:['Табельге өзгеріс енгізілгенде хабарлама алыңыз.','Хабарламаны қосу'],
  on:['🔔 Табель хабарламасы қосулы.','Өшіру']
};
let busy=false;
async function render(){
  const app=document.getElementById('h-app');
  let box=document.getElementById('push-box');
  if(!app||!tok()){if(box)box.remove();return}
  const sec=document.getElementById('v-hours');if(sec&&sec.hidden)return;
  if(!box){box=document.createElement('div');box.id='push-box';box.className='card';box.style.cssText=STYLE;app.before(box)}
  if(busy)return;
  const s=await state();
  if(box.dataset.s===s)return;
  box.dataset.s=s;
  const [txt,btn]=TEXT[s];
  box.innerHTML='<div>'+txt+'</div>'+(btn?'<button type="button" id="push-btn" style="'+BTN+'">'+btn+'</button>':'');
  const b=box.querySelector('#push-btn');
  if(b)b.onclick=async()=>{
    busy=true;b.disabled=true;
    try{
      if(s==='on'){await doUnsubscribe()}
      else{
        const p=Notification.permission==='granted'?'granted':await Notification.requestPermission();
        if(p==='granted'){const r=await doSubscribe();if(r!=='ok')box.firstChild.textContent='Қосу сәтсіз болды. Интернетті тексеріп, қайталаңыз.'}
      }
    }catch(e){}
    busy=false;
    if(box.dataset.s&&box.firstChild&&box.firstChild.textContent.startsWith('Қосу'))return;
    box.dataset.s='';render();
  };
}
setInterval(render,2500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncIfNeeded();render()}});
window.addEventListener('hashchange',()=>setTimeout(render,100));
syncIfNeeded();render();
})();
