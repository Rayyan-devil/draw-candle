/* ============================================================
   js/storage.js — Save / load / autosave / log
   - escHtml (XSS rokna), debounce, structured error log
   - ser / restoreItems (board ko save karne layak banana)
   - buildPayload + save (do backup slots, debounced autosave)
   - load (v5 + purana v4 migrate), pushUndo / undo / redo
   Load order: sab se pehle (baaki files is ke functions use karti hain).
   Classic script hai (module nahi) taake file:// par bhi chale.
   ============================================================ */
'use strict';
const $=id=>document.getElementById(id);

/* ---------- Cache / version: naya code khud aye ----------
   HAR UPDATE par APP_VERSION badlo (index.html ke meta app-version,
   badge aur saare CSS/JS ?v= links ke saath ek hi number rakho).
   Version query ki wajah se browser CSS/JS cache se purana nahi
   uthata. PWA service worker network-first hai (sw.js), is liye
   online naya code, offline aakhri cache — dono kaam saath.
   Hadd: agar browser ne purana index.html hi cache kar rakha hai to
   ye naya code pehli dafa khud nahi aa sakta — ek dafa naya index
   mil jaye to us ke baad ke saare updates fresh ayenge. */
const APP_VERSION='20261227.10';
/* Theme choice: Light / Dark / System. Default System hai, yani
   device/browser ki active theme auto lagegi aur system theme
   badle to board bhi live badal jayega (listener app.js me hai).
   Migration: purane save me sirf dark boolean tha. dark=true ka
   matlab user ne khud Dark chuna tha (purana default light tha),
   is liye wo Dark hi rahega. dark=false purana default bhi ho
   sakta hai, is liye use naye default System par le jate hain. */
const THEME_MODES=['light','dark','system'];
function normalizeThemeMode(mode,legacyDark){
 return THEME_MODES.includes(mode)?mode:(legacyDark?'dark':'system')}
function resolveThemeDark(mode,systemDark){
 return mode==='dark'||(mode==='system'&&!!systemDark)}
function systemPrefersDark(){try{
 return !!(window.matchMedia&&
  window.matchMedia('(prefers-color-scheme: dark)').matches)
}catch(e){return false}}
function appVersionInfo(){try{
 const meta=document.querySelector('meta[name="app-version"]');
 const metaV=meta?meta.getAttribute('content'):'';
 const assets=[...document.querySelectorAll('script[src],link[rel="stylesheet"][href]')]
  .map(el=>el.getAttribute('src')||el.getAttribute('href')||'')
  .filter(u=>/(^|\/)(js|css)\//.test(u));
 const badAssets=assets.filter(u=>!u.includes('?v='+APP_VERSION));
 return{version:APP_VERSION,meta:metaV,assets,badAssets,
  ok:metaV===APP_VERSION&&badAssets.length===0};
}catch(e){return{version:APP_VERSION,meta:'',assets:[],badAssets:[],ok:false}}}
function showAppVersion(){const el=$('appVersion');if(el){
 el.textContent='v'+APP_VERSION;
 el.title='App version v'+APP_VERSION+' — naya update aya ho to ye number badla hoga, hard refresh ki zaroorat nahi'}}
/* PWA: service worker (sw.js) network-first hai — online ho to
   hamesha naya code, offline ho to aakhri cache. Isi liye purana
   "SW unregister" wala tareeqa hata diya. Sirf https/localhost par
   register hota hai; file:// (single file) par khamoshi se skip. */
let deferredInstallPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();
 deferredInstallPrompt=e;const b=$('installBtn');if(b)b.style.display=''});
addEventListener('appinstalled',()=>{deferredInstallPrompt=null;
 const b=$('installBtn');if(b)b.style.display='none';
 logEvent('info','pwa_installed','board app ki tarah install ho gaya')});
function setupInstallButton(){const b=$('installBtn');if(!b)return;
 b.onclick=async()=>{if(!deferredInstallPrompt)return;
  deferredInstallPrompt.prompt();
  try{await deferredInstallPrompt.userChoice}catch(e){}
  deferredInstallPrompt=null;b.style.display='none'}}
function registerServiceWorker(){try{
 if(!('serviceWorker' in navigator))return;
 const okHost=location.protocol==='https:'||
  ['localhost','127.0.0.1'].includes(location.hostname);
 if(!okHost)return;
 if(!document.querySelector('link[rel="manifest"]'))return;
 /* Single-file build me sw.js saath nahi hota — wahan register
    fail hoga, board par koi asar nahi (catch me khamoshi). */
 navigator.serviceWorker.register('sw.js?v='+APP_VERSION)
  .then(reg=>{logEvent('info','pwa_sw','offline service worker register ho gaya');
   reg.addEventListener('updatefound',()=>
    logEvent('info','pwa_update','naya version mil gaya, refresh par lagega'))})
  .catch(()=>{});
}catch(e){}}
function cacheVersionGuard(){try{
 showAppVersion();setupInstallButton();registerServiceWorker();
 const info=appVersionInfo();
 /* Mixed purana/naya load ho to ek dafa version query ke saath
    fresh load karo. Flag loop rokta hai. file:// par nahi. */
 if(info.ok||!/^https?:$/.test(location.protocol))return info;
 if(!info.meta&&!info.badAssets.length)return info;
 const flag='twb_version_reload_'+APP_VERSION;
 if(sessionStorage.getItem(flag))return info;
 sessionStorage.setItem(flag,'1');
 const url=new URL(location.href);
 url.searchParams.set('v',APP_VERSION);
 location.replace(url.toString());
 return info;
}catch(e){return appVersionInfo()}}
/* Back/forward cache (bfcache) se purana code wapas aye to fresh load */
addEventListener('pageshow',e=>{if(e.persisted){try{location.reload()}catch(err){}}});
cacheVersionGuard();

/* SECURE: user text hamesha escape karke HTML me dalo (XSS rokna).
   Canvas par text waisay hi safe hai, HTML wali jagah ye lazmi hai. */
const escHtml=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
/* FAST: debounce — tez typing / bar bar save par kaam ek dafa, aakhir me */
function debounce(fn,ms){let t=null;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
/* RELIABLE: structured error log (console + panel, aakhri 100 entries) */
const LOG=[];let logSeq=0;
function logEvent(level,event,detail){
 const entry={seq:++logSeq,t:new Date().toISOString(),level,event,
  detail:detail===undefined?'':(typeof detail==='string'?detail:(()=>{try{return JSON.stringify(detail)}catch(e){return String(detail)}})()).slice(0,500)};
 LOG.push(entry);if(LOG.length>100)LOG.shift();
 try{console[level==='error'?'error':level==='warn'?'warn':'info'](JSON.stringify(entry))}catch(e){}
 renderLog();return entry}
function renderLog(){const el=$('logList');if(!el)return;
 el.innerHTML='';
 if(!LOG.length){el.textContent='Abhi koi log nahi hai.';return}
 LOG.slice().reverse().forEach(e=>{const d=document.createElement('div');
  if(e.level==='error')d.className='err';else if(e.level==='warn')d.className='warn';
  d.textContent='#'+e.seq+' '+e.t.slice(11,19)+' ['+e.level+'] '+e.event+(e.detail?' — '+e.detail:'');
  el.appendChild(d)})}
function showLogPanel(){renderLog();$('logOverlay').style.display='flex'}
addEventListener('error',e=>logEvent('error','window_error',String(e.message||e.type||'unknown')));
addEventListener('unhandledrejection',e=>logEvent('error','unhandled_rejection',String(e.reason&&e.reason.message||e.reason||'unknown')));
function setSaveStatus(txt){const el=$('saveStatus');if(el)el.textContent=txt}

/* ---------- Save / load (pages ke saath, v4 se migrate) ---------- */
const ser=it=>it.type==='image'?{...it,_src:it.img?it.img.src:it._src,img:undefined}:{...it};
const SAFE_IMG=/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i;
const SAFE_AUDIO=/^data:audio\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i;
const SAFE_COLOR=/^#[0-9a-f]{6}$/i;
function restoreItems(arr){return (arr||[]).filter(r=>r&&typeof r.type==='string').map(r=>{
 const it={...r};
 if(it.color&&!SAFE_COLOR.test(it.color))it.color='#2563eb';
 if(Array.isArray(it.levels))it.levels=it.levels.filter(l=>l&&isFinite(+l.v))
  .map(l=>({v:clamp(+l.v,-2,10),show:l.show!==false,color:SAFE_COLOR.test(l.color||'')?l.color:'#2563eb'}));
 if(it.type==='voice'){
  it.w=clamp(+it.w||190,120,420);it.h=clamp(+it.h||54,42,120);
  it.text=String(it.text||'Voice note').slice(0,60);
  it.duration=Math.max(0,+it.duration||0);
  if(!(it.audio&&SAFE_AUDIO.test(it.audio))){
   logEvent('warn','voice_blocked','ghair mehfooz voice source roka gaya');delete it.audio}}
 if(it.type==='image'){
  if(it._src&&SAFE_IMG.test(it._src)){const img=new Image();img.onload=schedule;img.src=it._src;it.img=img}
  else{logEvent('warn','image_blocked','ghair mehfooz image source roka gaya');delete it._src;delete it.img}}
 return it})}
/* RELIABLE autosave: do backup slots (slot1/slot2) bari bari likhe jate hain.
   Ek slot kharab ho jaye to doosra purana wala kaam ayega. Debounce 250ms.
   Optimistic UI: board foran badalta hai, status pehle 'Saving…' phir 'Saved ✓'. */
let saveSlot=0;
function buildPayload(){syncPage();return{savedAt:Date.now(),
 pages:pages.map(p=>({id:p.id,name:p.name,items:(p.items||[]).map(ser),panX:p.panX||0,panY:p.panY||0,scale:p.scale||1})),
 pageIdx,gridOn,dark,themeMode,snapOn,volumeOn,recentTools,recentColors,thickness,opacityVal,pipUnits,refPrice,compact,fibDefaults,fibDefaultOpts,candlePenAutoNext,priceScaleOn,priceBase,priceAnchorY,dollarsPerUnit,splitOn,tvMode,tradeQty,autoDetectOn}}
const debouncedSave=debounce(()=>{
 const payload=JSON.stringify(buildPayload());
 saveSlot=saveSlot?0:1;const slotKey=KEY+'_slot'+(saveSlot+1);
 try{localStorage.setItem(slotKey,payload);setSaveStatus('Saved ✓')}
 catch(e){logEvent('warn','autosave_quota','slot '+(saveSlot+1)+' full, purana slot saaf karke dobara koshish');
  try{localStorage.removeItem(KEY+'_slot'+(saveSlot?1:2));localStorage.setItem(slotKey,payload);setSaveStatus('Saved ✓')}
  catch(e2){setSaveStatus('Save fail ⚠');logEvent('error','autosave_fail',String(e2&&e2.message||e2))}}
},250);
function save(){setSaveStatus('Saving…');debouncedSave()}
function load(){try{
 /* Do backup slots me se sab se naya sahi wala chuno; phir purana KEY (legacy) */
 let r=null,bestAt=-1;
 [KEY+'_slot1',KEY+'_slot2',KEY].forEach((k,idx)=>{try{
   const cand=JSON.parse(localStorage.getItem(k)||'null');
   if(cand&&cand.pages&&cand.pages.length&&(cand.savedAt||0)>=bestAt){
    r=cand;bestAt=cand.savedAt||0;if(idx<2)saveSlot=idx}
  }catch(e){logEvent('warn','backup_slot_kharab',k+' parha nahi gaya, doosra slot dekha')}});
 if(r&&r.pages&&r.pages.length){
  pages=r.pages.map(p=>({id:p.id||uid(),name:p.name||'Page',items:restoreItems(p.items),
   panX:p.panX||0,panY:p.panY||0,scale:p.scale||1,undo:[],redo:[]}));
  pageIdx=clamp(r.pageIdx||0,0,pages.length-1);
  gridOn=r.gridOn!==false;themeMode=normalizeThemeMode(r.themeMode,r.dark);
  dark=resolveThemeDark(themeMode,systemPrefersDark());snapOn=r.snapOn!==false;volumeOn=r.volumeOn!==false;
  recentTools=r.recentTools||[];recentColors=r.recentColors||[];
  thickness=r.thickness||1;opacityVal=r.opacityVal||1;pipUnits=r.pipUnits||1;refPrice=r.refPrice||4500;compact=!!r.compact;
  candlePenAutoNext=!!r.candlePenAutoNext;priceScaleOn=!!r.priceScaleOn;
  priceBase=+r.priceBase||refPrice;priceAnchorY=+r.priceAnchorY||0;
  dollarsPerUnit=Math.max(.001,+r.dollarsPerUnit||.25);splitOn=!!r.splitOn;
  tvMode=r.tvMode!==false;autoDetectOn=!!r.autoDetectOn;tradeQty=Math.min(100,Math.max(.01,+r.tradeQty||.01));
  if(r.fibDefaults){fibDefaults={retr:sanitizeLevels(r.fibDefaults.retr,'retr'),trend:sanitizeLevels(r.fibDefaults.trend,'trend')}}
  if(r.fibDefaultOpts)fibDefaultOpts={retr:{...fibDefaultOpts.retr,...r.fibDefaultOpts.retr},trend:{...fibDefaultOpts.trend,...r.fibDefaultOpts.trend}};
 }else{
  const old=JSON.parse(localStorage.getItem(OLDKEY)||'null');
  pages=[{id:uid(),name:'Page 1',items:restoreItems(old?.items),
   panX:old?.panX||0,panY:old?.panY||0,scale:old?.scale||1,undo:[],redo:[]}];
  pageIdx=0;gridOn=old?old.gridOn!==false:true;
  themeMode=normalizeThemeMode(old?.themeMode,old?.dark);
  dark=resolveThemeDark(themeMode,systemPrefersDark());
 }}catch(e){logEvent('error','load_fail',String(e&&e.message||e));pages=[{id:uid(),name:'Page 1',items:[],panX:0,panY:0,scale:1,undo:[],redo:[]}];pageIdx=0}}
function pushUndo(){undoStack.push(JSON.stringify(items.map(ser)));if(undoStack.length>80)undoStack.shift();redoStack=[]}
function undo(){if(!undoStack.length)return;redoStack.push(JSON.stringify(items.map(ser)));
 items=restoreItems(JSON.parse(undoStack.pop()));page().items=items;normalizeWaves();fibPanelKey='';selectedIds.clear();lastSelSig='';save();schedule()}
function redo(){if(!redoStack.length)return;undoStack.push(JSON.stringify(items.map(ser)));
 items=restoreItems(JSON.parse(redoStack.pop()));page().items=items;normalizeWaves();fibPanelKey='';selectedIds.clear();lastSelSig='';save();schedule()}
