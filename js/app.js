/* ============================================================
   js/app.js — Asal app: state, toolbar banana, canvas draw,
   pointer/touch, pages, search (Ctrl+K), export/import,
   keyboard shortcuts aur Start (boot).
   Load order (index.html me): storage.js -> templates.js ->
   tools.js -> app.js. Saari files classic scripts hain aur
   ek hi global scope share karti hain (module nahi, is liye
   file:// par double-click se bhi chal jata hai).
   ============================================================ */
'use strict';

const canvas=$('canvas'),hint=$('hint'),textInput=$('textInput');
let ctx=canvas.getContext('2d'); /* compare/selected render me waqti tor par badalta hai */
const KEY='twb_pro_v5',OLDKEY='twb_pro_v4';
let tool='select',color='#10b981',recentColors=[],recentTools=[];
let pages=[],pageIdx=0,items=[],selectedIds=new Set(),undoStack=[],redoStack=[],clipboard=[],pasteCount=0;
let panX=0,panY=0,scale=1,tPanX=0,tPanY=0,tScale=1,gridOn=true,themeMode='system',dark=resolveThemeDark(themeMode,systemPrefersDark()),snapOn=true,volumeOn=true,spacePan=false,waveNext=0;
let thickness=1,opacityVal=1,pipUnits=1,refPrice=4500,compact=false,curWaveSeries=null;
let fibTrendPts=[],fibPanelHidden=false,fibPanelKey='',fibEditSnap=null;
/* Naye features ki state (settings autosave me jati hain) */
let candlePenAutoNext=false,nextCandlePos=null;
let priceScaleOn=false,priceBase=4500,priceAnchorY=0,dollarsPerUnit=.25;
/* 📈 TV Chart mode (TradingView jaisa): crosshair + price/time scale +
   candle slot area. Default ON — Rayyan ne advance chart manga hai.
   Band karne par purana saaf whiteboard wapas. */
let tvMode=true,tradeQty=.01,crosshairPos=null;
let tradePanelId=null; /* double-click position setting panel */
let tvBtn,qtyInp;
let splitOn=false,compareCacheKey='',compareItemsCache=[];
let playState=null,suppressPlayFilter=false;
let voiceRecorder=null,voiceChunks=[],voiceStream=null,voiceStartedAt=0,voiceStopTimer=null;
let voiceAudio=null,playingVoiceId=null;
let autoNextBtn,splitBtn,priceScaleBtn,voiceBtn,priceBaseInp,priceUnitInp;
let autoDetectOn=false,autoDetectBtn=null,autoDetectCache={key:'',res:null},autoDetectSummary=''; /* 🤖 default OFF */

let fibDefaults={retr:factoryFibLevels('retr'),trend:factoryFibLevels('trend')};
let fibDefaultOpts={retr:{showArea:true,showLabels:true,extendLines:false},trend:{showArea:true,showLabels:true,extendLines:false}};

let mode=null,draft=null,snapshot=null,snapshots=null,activeHandle=null,dragW={x:0,y:0},dragS={x:0,y:0},dragPan={x:0,y:0},penPts=[],editingId=null;
let marquee=null,cropRect=null,snapGuides={x:null,y:null},exporting=false,dirty=true,panVel={x:0,y:0},lastPanT=0,lastPanPos=null,zoomSavePending=false;
let chaseContextItems=null; /* Selected PNG me dark chase asal board candles se */
const pointers=new Map();let pinch=null;
const uid=()=>'el_'+Math.random().toString(36).slice(2,10);
const page=()=>pages[pageIdx];
const selItems=()=>items.filter(i=>selectedIds.has(i.id));
const sel=()=>selItems()[0]||null;
const s2w=(x,y)=>({x:(x-panX)/scale,y:(y-panY)/scale});
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function schedule(){dirty=true}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

TOOLS.forEach(t=>{
 if(t[0]==='|'){const d=document.createElement('div');d.className='div';$('toolbar').appendChild(d);return}
 const b=document.createElement('button');b.className='btn '+t[0];b.dataset.tool=t[0];b.innerHTML=t[1];
 b.title=TOOLNAME[t[0]]+(t[2]?' ('+t[2]+')':'');b.onclick=()=>setTool(t[0]);$('toolbar').appendChild(b);
});

const bar2=$('bar2');
const zoneSel=document.createElement('select');zoneSel.title='Zone ki qisam — None = box par koi label nahi';
[['OB','OB'],['FVG','FVG'],['Supply','Supply'],['Demand','Demand'],['Zone','Zone'],['','None']]
 .forEach(([value,text])=>{const o=document.createElement('option');o.value=value;o.textContent=text;zoneSel.appendChild(o)});
bar2.appendChild(zoneSel);
/* Zone label: dropdown me None ki value khaali hai, is liye naya box
   bina kisi likhai ke banta hai. Purana zone select ho to dropdown
   badalne se usi ka label badal/hat jata hai (locked zone nahi badlega). */
function zoneLabelFromValue(v){return v==='None'?'':(v||'')}
function makeZoneDraft(base,w){return{...base,type:'zone',x1:w.x,y1:w.y,x2:w.x,y2:w.y,
 color,label:zoneLabelFromValue(zoneSel.value)}}
function applyZoneLabelToSelected(value){
 const label=zoneLabelFromValue(value);
 const zones=selItems().filter(i=>i.type==='zone'&&!i.locked);
 if(!zones.length)return 0;
 if(zones.some(z=>(z.label||'')!==label)){
  pushUndo();zones.forEach(z=>z.label=label);save();schedule()}
 return zones.length}
function syncZoneSel(){
 const zones=selItems().filter(i=>i.type==='zone');
 if(!zones.length)return;
 const labels=[...new Set(zones.map(z=>z.label||''))];
 if(labels.length!==1)return;
 const value=['OB','FVG','Supply','Demand','Zone'].includes(labels[0])?labels[0]:'';
 if(zoneSel.value!==value)zoneSel.value=value}
zoneSel.onchange=()=>{
 const zones=selItems().filter(i=>i.type==='zone');
 const changed=applyZoneLabelToSelected(zoneSel.value);
 if(changed)hint.textContent=zoneSel.value
  ?'Zone label: '+zoneSel.value+' lag gaya ✔'
  :'Zone label: None — box par ab kuch likha nahi hoga ✔';
 else if(zones.length)hint.textContent='🔒 Locked zone ka label nahi badlega — pehle unlock karo.';
 else hint.textContent=zoneSel.value
  ?'Agla zone box: '+zoneSel.value+' label ke saath banega.'
  :'Agla zone box: None — box par kuch likha nahi hoga.'};
const colorRow=document.createElement('span');colorRow.style.display='contents';bar2.appendChild(colorRow);
const picker=document.createElement('input');picker.type='color';picker.value=color;picker.title='Custom rang chuno';
picker.oninput=e=>applyColor(e.target.value,true);bar2.appendChild(picker);

addDiv(bar2);
/* Thickness + opacity sliders */

const thickCtl=makeSlider('Motai',0.5,4,0.1,thickness,v=>v.toFixed(1)+'x',(v,pre)=>{
 thickness=v;const s=selItems().filter(i=>i.type!=='image');
 if(s.length){if(pre&&!makeSlider._pushed){undoStack.push(pre);redoStack=[];makeSlider._pushed=true;setTimeout(()=>makeSlider._pushed=false,600)}
  s.forEach(i=>i.lw=v);schedule()}});
const opCtl=makeSlider('Opacity',10,100,1,100,v=>Math.round(v)+'%',(v,pre)=>{
 opacityVal=v/100;const s=selItems();
 if(s.length){if(pre&&!makeSlider._pushed2){undoStack.push(pre);redoStack=[];makeSlider._pushed2=true;setTimeout(()=>makeSlider._pushed2=false,600)}
  s.forEach(i=>i.opacity=opacityVal);schedule()}});
addDiv(bar2);
const snapBtn=addBtn(bar2,'🧲 Snap ON',()=>setSnap(!snapOn),'Shift+G — grid/level par magnet');

/* Template menu: button dabane par list khulti hai, har template par
   hover (desktop) ya click/tap (mobile) karne se SIDE me submenu khulta
   hai — Ex 1, Ex 2, ... (minimum 2, max 5). Ex par click = template lag gaya. */
const tplBtn=document.createElement('button');tplBtn.className='btn';tplBtn.id='tplBtn';
tplBtn.textContent='📐 Template chuno… ▾';
tplBtn.title='Template chuno — hover/click par side me Ex 1, Ex 2 examples khulenge';
bar2.appendChild(tplBtn);
const tplMenu=document.createElement('div');tplMenu.id='tplMenu';tplMenu.className='ui';
tplMenu.setAttribute('role','menu');
TEMPLATE_NAMES.forEach(name=>{
 const row=document.createElement('div');row.className='tplRow';row.dataset.name=name;
 const main=document.createElement('button');main.className='tplMain';main.type='button';
 main.innerHTML='<span>'+escHtml(name)+'</span><span class="tplArrow">▸</span>';
 const sub=document.createElement('div');sub.className='tplSub';
 TEMPLATE_EXAMPLES[name].forEach((lab,i)=>{
  const b=document.createElement('button');b.className='tplEx';b.type='button';
  b.innerHTML='<b>Ex '+(i+1)+'</b><span>'+escHtml(lab)+'</span>';
  b.onclick=e=>{e.stopPropagation();closeTplMenu();template(name,i+1)};
  sub.appendChild(b)});
 row.append(main,sub);
 /* Desktop hover: side submenu khud khule. Mobile click/tap: wahi row
    click karne par side submenu khule (doosra click band). */
 row.addEventListener('mouseenter',()=>openTplSub(row));
 main.onclick=e=>{e.stopPropagation();
  if(row.classList.contains('open'))row.classList.remove('open');
  else openTplSub(row)};
 tplMenu.appendChild(row)});
document.body.appendChild(tplMenu);
function openTplSub(row){tplMenu.querySelectorAll('.tplRow.open')
  .forEach(r=>{if(r!==row)r.classList.remove('open')});
 row.classList.add('open');
 /* Submenu fixed hai (menu scroll ke andar side wala kat na jaye):
    row ke side me khulta hai, jagah na ho to left taraf. */
 const r=row.getBoundingClientRect(),sub=row.querySelector('.tplSub'),
  w=Math.min(205,innerWidth*.56);
 sub.style.left=(r.right+6+w<=innerWidth?r.right+6:Math.max(6,r.left-w-6))+'px';
 sub.style.top=Math.max(6,Math.min(r.top-6,innerHeight-sub.offsetHeight-8))+'px'}
function closeTplMenu(){tplMenu.classList.remove('show');
 tplMenu.querySelectorAll('.tplRow.open').forEach(r=>r.classList.remove('open'))}
function openTplMenu(){const r=tplBtn.getBoundingClientRect();
 tplMenu.style.left=Math.max(6,Math.min(r.left,innerWidth-286))+'px';
 tplMenu.style.top=(r.bottom+6)+'px';
 tplMenu.style.maxHeight=Math.max(220,innerHeight-r.bottom-18)+'px';
 tplMenu.classList.add('show')}
tplBtn.onclick=e=>{e.stopPropagation();
 tplMenu.classList.contains('show')?closeTplMenu():openTplMenu()};
document.addEventListener('pointerdown',e=>{
 if(tplMenu.classList.contains('show')&&!tplMenu.contains(e.target)&&e.target!==tplBtn)
  closeTplMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTplMenu()});
addEventListener('resize',()=>{if(tplMenu.classList.contains('show'))openTplMenu()});
tplMenu.addEventListener('scroll',()=>{const open=tplMenu.querySelector('.tplRow.open');
 if(open)openTplSub(open)});
addBtn(bar2,'⧉ Duplicate',duplicate,'Ctrl+D');addBtn(bar2,'↶ Undo',undo,'Ctrl+Z');addBtn(bar2,'↷ Redo',redo,'Ctrl+Y');
addBtn(bar2,'🗑 Delete',delSel,'Del');addBtn(bar2,'🧹 Clear',()=>{if(items.length&&confirm('Is page ka board saaf kar dein? (locked bhi jayengi)')){stopTemplatePlay();stopVoicePlayback();pushUndo();items=[];page().items=items;selectedIds.clear();nextCandlePos=null;save();schedule()}});
addBtn(bar2,'🖼 Image',()=>{$('fileInput').accept='image/*';$('fileInput').click()});
addBtn(bar2,'💾 PNG',exportPNG,'Ctrl+S');addBtn(bar2,'🖼 WebP',exportWebP,'Chhoti file — WebP export');addBtn(bar2,'⬇ JSON',exportJSON);addBtn(bar2,'⬆ Load',()=>{$('fileInput').accept='.json';$('fileInput').click()});
const gridBtn=addBtn(bar2,'▦ Grid ON',()=>setGrid(!gridOn),'G');

const volumeBtn=addBtn(bar2,'📊 Volume ON',()=>setVolume(!volumeOn),'Template volume bars ON/OFF');

const darkBtn=addBtn(bar2,'🖥️ System ▾',()=>toggleThemeMenu(),
 'Theme chuno: Light, Dark ya System (default System)');
darkBtn.id='themeBtn';darkBtn.setAttribute('aria-haspopup','menu');
darkBtn.setAttribute('aria-expanded','false');
/* Theme dropdown: button click par Light / Dark / System khulta hai.
   Default System hai. Choice save hoti hai; System mode me device
   ki theme live suni jati hai (neeche matchMedia listener). */
const themeMenu=document.createElement('div');
themeMenu.id='themeMenu';themeMenu.setAttribute('role','menu');
themeMenu.setAttribute('aria-label','Theme chuno');
[['light','☀️','Light','Hamesha light'],
 ['dark','🌙','Dark','Hamesha dark'],
 ['system','🖥️','System','Device ki theme auto (default)']]
 .forEach(([mode,icon,name,detail])=>{
  const b=document.createElement('button');
  b.type='button';b.className='themeOption';b.dataset.themeMode=mode;
  b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked','false');
  b.innerHTML='<span class="themeCheck" aria-hidden="true"></span>'+
   '<span class="themeIcon" aria-hidden="true">'+icon+'</span>'+
   '<span class="themeText"><b>'+name+'</b><small>'+detail+'</small></span>';
  b.onclick=()=>{setThemeMode(mode);closeThemeMenu();darkBtn.focus()};
  themeMenu.appendChild(b)});
document.body.appendChild(themeMenu);
function positionThemeMenu(){
 const r=darkBtn.getBoundingClientRect(),pad=8;
 themeMenu.style.visibility='hidden';themeMenu.classList.add('show');
 const w=themeMenu.offsetWidth,h=themeMenu.offsetHeight;
 const left=clamp(r.left,pad,Math.max(pad,innerWidth-w-pad));
 let top=r.bottom+6;
 if(top+h>innerHeight-pad)top=Math.max(pad,r.top-h-6);
 themeMenu.style.left=left+'px';themeMenu.style.top=top+'px';
 themeMenu.style.visibility=''}
function openThemeMenu(){syncThemeUI();positionThemeMenu();
 darkBtn.setAttribute('aria-expanded','true');
 const selected=themeMenu.querySelector('.themeOption.selected')||
  themeMenu.querySelector('.themeOption');
 if(selected)selected.focus()}
function closeThemeMenu(){themeMenu.classList.remove('show');
 darkBtn.setAttribute('aria-expanded','false')}
function toggleThemeMenu(){
 themeMenu.classList.contains('show')?closeThemeMenu():openThemeMenu()}
document.addEventListener('pointerdown',e=>{
 if(themeMenu.classList.contains('show')&&
    !themeMenu.contains(e.target)&&!darkBtn.contains(e.target))
  closeThemeMenu()});
themeMenu.addEventListener('keydown',e=>{
 const options=[...themeMenu.querySelectorAll('.themeOption')];
 const idx=options.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();closeThemeMenu();darkBtn.focus()}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  const next=e.key==='ArrowDown'?(idx+1)%options.length:
   (idx-1+options.length)%options.length;
  options[next].focus()}});
addEventListener('resize',()=>{
 if(themeMenu.classList.contains('show'))positionThemeMenu()});
/* System theme live suno: sirf System mode me board khud badlega.
   Light/Dark manual choice par system change asar nahi karega. */
const systemThemeQuery=window.matchMedia?
 window.matchMedia('(prefers-color-scheme: dark)'):null;
function onSystemThemeChange(){
 if(themeMode==='system')applyTheme(false)}
if(systemThemeQuery){
 if(systemThemeQuery.addEventListener)
  systemThemeQuery.addEventListener('change',onSystemThemeChange);
 else if(systemThemeQuery.addListener)
  systemThemeQuery.addListener(onSystemThemeChange)}
addBtn(bar2,'▶ Present',togglePresent,'F — presentation mode');
addBtn(bar2,'🔍 Search',openSearch,'Ctrl+K — tool search');
addBtn(bar2,'❓ Madad',()=>$('help').style.display='flex');
addDiv(bar2);
const pipLab=document.createElement('label');pipLab.className='sliderLab';pipLab.title='Measure: kitne board units = 1 pip';
const pipInp=document.createElement('input');pipInp.type='number';pipInp.min='0.01';pipInp.step='0.5';pipInp.value=pipUnits;
pipInp.onchange=()=>{pipUnits=Math.max(.01,+pipInp.value||1);pipInp.value=pipUnits;save();schedule()};
pipLab.append('Units/Pip',pipInp);bar2.appendChild(pipLab);
const priceLab=document.createElement('label');priceLab.className='sliderLab';priceLab.title='Measure % ke liye maujooda price (gold maslan 4500)';
const priceInp=document.createElement('input');priceInp.type='number';priceInp.min='1';priceInp.step='10';priceInp.value=refPrice;
priceInp.onchange=()=>{refPrice=Math.max(1,+priceInp.value||4500);priceInp.value=refPrice;save();schedule()};
priceLab.append('Price',priceInp);bar2.appendChild(priceLab);
addDiv(bar2);
const compactBtn=addBtn(bar2,'▦ Compact',()=>setCompact(!compact),'Toolbar chhota / normal — chhoti screen ke liye');


addBtn(bar2,'🩺 Self Test',runSelfTest,'Templates geometry + system check — board kharab nahi hoga');
addBtn(bar2,'📜 Log',showLogPanel,'Structured error log panel');
addBtn(bar2,'⚙ Fib Setting',openFibPanel,'Fib levels show/hide, number edit, add/delete — trend fib bhi');
addDiv(bar2);
autoNextBtn=addBtn(bar2,'⏭ Auto Next OFF',()=>setAutoNext(!candlePenAutoNext),'Candle Pen: agli candle khud agli jagah se shuru ho');
addBtn(bar2,'📸 Selected PNG',exportSelectedPNG,'Sirf select ki hui cheezon ki PNG');
addBtn(bar2,'▶ Step Play',()=>startTemplatePlay(true),'Template/board candle ek ek karke dikhao — Play/Pause, Prev, Next');
splitBtn=addBtn(bar2,'◧ Split Compare OFF',()=>setSplit(!splitOn),'Right side doosra page ya Reverse mirror — buy/sell compare');
priceScaleBtn=addBtn(bar2,'💲 Price Scale OFF',()=>setPriceScale(!priceScaleOn),'Right side dollar price scale ON/OFF');
const priceBaseLab=document.createElement('label');priceBaseLab.className='sliderLab';priceBaseLab.title='Price scale: anchor line par base price (dollar)';
priceBaseInp=document.createElement('input');priceBaseInp.type='number';priceBaseInp.step='1';priceBaseInp.value=priceBase;
priceBaseInp.onchange=()=>{priceBase=+priceBaseInp.value||priceBase;priceBaseInp.value=priceBase;refPrice=priceBase;priceInp.value=refPrice;save();schedule()};
priceBaseLab.append('Base $',priceBaseInp);bar2.appendChild(priceBaseLab);
const priceUnitLab=document.createElement('label');priceUnitLab.className='sliderLab';priceUnitLab.title='Price scale: ek board unit = kitne dollar (maslan 0.25 = 4 unit par 1 dollar)';
priceUnitInp=document.createElement('input');priceUnitInp.type='number';priceUnitInp.min='0.001';priceUnitInp.step='0.05';priceUnitInp.value=dollarsPerUnit;
priceUnitInp.onchange=()=>{dollarsPerUnit=Math.max(.001,+priceUnitInp.value||.25);priceUnitInp.value=dollarsPerUnit;save();schedule()};
priceUnitLab.append('$/unit',priceUnitInp);bar2.appendChild(priceUnitLab);
addBtn(bar2,'⚓ Anchor',anchorPriceScale,'Screen center ko price scale ka base (anchor) banao');
addBtn(bar2,'⭐ Mere Templates',openMyTplPanel,'Apna board naam se save karo, baad me lagao/delete karo');
addBtn(bar2,'🔗 Share Link',copyShareLink,'Poora board link me encode karke copy karo — bara board ho to link lamba hoga');
voiceBtn=addBtn(bar2,'🎙 Voice Note',toggleVoiceRecord,'Voice record karke board par lagao — browser permission mangega');
addDiv(bar2);
tvBtn=addBtn(bar2,'📈 TV Chart ON',()=>setTvMode(!tvMode),'TradingView jaisa chart: crosshair dashed lines, right price scale, neeche time scale, har candle ka apna slot area');
autoDetectBtn=addBtn(bar2,'🤖 Auto Detect OFF',()=>setAutoDetect(!autoDetectOn),'AI marking: candle draw karo, BOS/MSS/ChoCH/Level 2 khud lagega — default OFF, tumhari drawing nahi mitegi');
const qtyLab=document.createElement('label');qtyLab.className='sliderLab';
qtyLab.title='Position Qty (lot) — gold: 1 lot = 100 oz, Stop/Target amount isi hisaab se ayega. Selected position par bhi lag jayega';
qtyInp=document.createElement('input');qtyInp.type='number';qtyInp.min='0.01';qtyInp.step='0.01';qtyInp.value=tradeQty;
qtyInp.onchange=()=>{tradeQty=clamp(+qtyInp.value||.01,.01,100);qtyInp.value=tradeQty;
 const s=sel();if(s&&s.type==='trade'&&!s.locked){pushUndo();s.qty=tradeQty;save()}
 schedule();hint.textContent='🎯 Qty '+tradeQty+' lot — Stop/Target amount isi hisaab se ayega (gold 1 lot = 100 oz).'};
qtyLab.append('Qty',qtyInp);bar2.appendChild(qtyLab);

const alignBar=$('alignBar'); /* align panel ka element (buildAlignBar tools.js me) */

/* ---------- Pages / slides ---------- */
function syncPage(){const p=page();if(!p)return;p.items=items;p.panX=panX;p.panY=panY;p.scale=scale;p.undo=undoStack;p.redo=redoStack}
function loadPage(){const p=page();items=p.items||[];normalizeWaves();panX=tPanX=p.panX||0;panY=tPanY=p.panY||0;scale=tScale=p.scale||1;
 undoStack=p.undo||[];redoStack=p.redo||[];selectedIds.clear();lastSelSig='';renderPages();schedule()}
function switchPage(i){if(i<0||i>=pages.length||i===pageIdx)return;stopTemplatePlay();nextCandlePos=null;syncPage();pageIdx=i;loadPage();save();
 hint.textContent='📄 '+page().name+' ('+(i+1)+'/'+pages.length+')'}
function renderPages(){const bar=$('pagesBar');bar.innerHTML='';
 pages.forEach((p,i)=>{const b=document.createElement('button');
  b.className='pageTab'+(i===pageIdx?' active':'');b.title='Click = page kholo • Double-click = naam badlo';
  b.innerHTML=escHtml(p.name)+(pages.length>1&&i===pageIdx?'<span class="x" title="Page delete">✕</span>':'');
  b.onclick=e=>{if(e.target.classList.contains('x')){deletePage(i)}else switchPage(i)};
  b.ondblclick=e=>{e.preventDefault();const n=prompt('Page ka naam:',p.name);
   if(n&&n.trim()){p.name=n.trim().slice(0,28);renderPages();save()}};
  bar.appendChild(b)});
 const add=document.createElement('button');add.className='pageTab';add.textContent='＋ Page';add.title='Naya page/slide';
 add.onclick=()=>{syncPage();pages.push({id:uid(),name:'Page '+(pages.length+1),items:[],panX:0,panY:0,scale:1,undo:[],redo:[]});
  pageIdx=pages.length-1;loadPage();save();hint.textContent='📄 Naya page ban gaya.'};
 bar.appendChild(add);}
function deletePage(i){if(pages.length<2)return;
 if(!confirm('"'+pages[i].name+'" page delete kar dein?'))return;
 syncPage();pages.splice(i,1);pageIdx=clamp(pageIdx,0,pages.length-1);loadPage();save()}

/* ---------- Presentation ---------- */
function togglePresent(){const on=!document.body.classList.contains('present');
 document.body.classList.toggle('present',on);lastSelSig='';refreshAlignBar();
 if(on){document.documentElement.requestFullscreen?.().catch(()=>{})}
 else if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
 schedule()}
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement&&document.body.classList.contains('present')){
  document.body.classList.remove('present');lastSelSig='';refreshAlignBar();schedule()}});

/* ---------- Search palette (Ctrl+K) ---------- */
const ACTIONS=[
 ...TEMPLATE_NAMES.flatMap(n=>TEMPLATE_EXAMPLES[n].map((lab,i)=>
  ['📐 Template: '+n+' Ex '+(i+1)+' '+lab,()=>template(n,i+1)])),
 ['▶ Presentation mode',togglePresent],['💾 PNG save',exportPNG],['🖼 WebP save',exportWebP],
 ['🩺 Self Test',runSelfTest],['📜 Error Log',showLogPanel],['✂ Crop screenshot',()=>setTool('crop')],
 ['⬇ JSON save',exportJSON],['🖼 Image lagao',()=>{$('fileInput').accept='image/*';$('fileInput').click()}],
 ['🧲 Snap ON/OFF',()=>setSnap(!snapOn)],['▦ Grid ON/OFF',()=>setGrid(!gridOn)],['📊 Volume ON/OFF',()=>setVolume(!volumeOn)],
 ['☀️ Theme: Light',()=>setThemeMode('light')],['🌙 Theme: Dark',()=>setThemeMode('dark')],['🖥️ Theme: System',()=>setThemeMode('system')],['⧉ Duplicate',duplicate],['⎘ Paste',pasteSel],
 ['🔒 Lock / Unlock',toggleLock],['⇄ Reverse selected (Buy ↔ Sell)',reverseSel],['⬆ Layer upar',()=>layerSel(1)],['⬇ Layer neeche',()=>layerSel(-1)],
 ['↶ Undo',undo],['↷ Redo',redo],['⚙ Fib Setting',openFibPanel],
 ['⏭ Candle Pen Auto Next ON/OFF',()=>setAutoNext(!candlePenAutoNext)],
 ['📸 Selected PNG (sirf selected hissa)',exportSelectedPNG],
 ['▶ Template Step Play (candle ek ek)',()=>startTemplatePlay(true)],
 ['◧ Split Compare buy/sell ON/OFF',()=>setSplit(!splitOn)],
 ['💲 Price Scale dollar ON/OFF',()=>setPriceScale(!priceScaleOn)],
 ['⚓ Price Scale Anchor center par',anchorPriceScale],
 ['⭐ Mere Templates save/apply/delete',openMyTplPanel],
 ['🔗 Share Link copy karo',copyShareLink],
 ['🎙 Voice Note record karo',toggleVoiceRecord],
 ['📈 TV Chart crosshair/price/time scale ON/OFF',()=>setTvMode(!tvMode)],
 ['🤖 Auto Detect AI marking BOS/MSS/ChoCH ON/OFF',()=>setAutoDetect(!autoDetectOn)],
 ['🎯 Position Setting (TP/Entry/SL price + lot)',()=>openTradeSettings()],['╱ Trend Fib (A-B-C)',()=>setTool('fibtrend')],['❓ Shortcuts / Madad',()=>$('help').style.display='flex']];
let searchSelIdx=0,searchResults=[];
function openSearch(){$('searchOverlay').style.display='flex';$('searchInput').value='';
 renderSearch('');setTimeout(()=>$('searchInput').focus(),0)}
function closeSearch(){$('searchOverlay').style.display='none'}
function renderSearch(q){q=q.trim().toLowerCase();
 const toolEntries=TOOLS.filter(t=>t[0]!=='|').map(t=>[TOOLNAME[t[0]]+' tool',()=>setTool(t[0]),t[2]||'']);
 searchResults=[...toolEntries,...ACTIONS.map(a=>[a[0],a[1],''])]
  .filter(([name])=>!q||name.toLowerCase().includes(q));
 searchSelIdx=clamp(searchSelIdx,0,Math.max(0,searchResults.length-1));
 const list=$('searchList');list.innerHTML='';
 if(!searchResults.length){list.innerHTML='<div class="none">Kuch nahi mila — doosra lafz likho.</div>';return}
 searchResults.forEach(([name,fn,key],i)=>{const b=document.createElement('button');
  b.className=i===searchSelIdx?'sel':'';b.innerHTML='<span>'+escHtml(name)+'</span>'+(key?'<kbd>'+escHtml(key)+'</kbd>':'');
  b.onclick=()=>{closeSearch();fn()};list.appendChild(b)});}
const debouncedSearch=debounce(v=>renderSearch(v),120);
$('searchInput').addEventListener('input',e=>{searchSelIdx=0;debouncedSearch(e.target.value)});
$('searchInput').addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'){e.preventDefault();searchSelIdx=clamp(searchSelIdx+1,0,searchResults.length-1);renderSearch($('searchInput').value)}
 else if(e.key==='ArrowUp'){e.preventDefault();searchSelIdx=clamp(searchSelIdx-1,0,searchResults.length-1);renderSearch($('searchInput').value)}
 else if(e.key==='Enter'){const r=searchResults[searchSelIdx];if(r){closeSearch();r[1]()}}
 else if(e.key==='Escape')closeSearch();});


let viewRect=null;
function isVisible(it){
 if(exporting||!viewRect)return true;
 if(selectedIds.has(it.id))return true;
 if(it.type==='hline'||it.type==='pool')return true; /* poori width wali lines */
 if(it.type==='fib'&&it.extendLines)return true;
 try{const b=bounds(it);
  return b.x+b.w>=viewRect.x1&&b.x<=viewRect.x2&&b.y+b.h>=viewRect.y1&&b.y<=viewRect.y2}
 catch(e){return true}}
function drawWaveLines(){
 /* Har series ki line 0→1→2→3→4→5, number ke center se center tak.
    Line items se banti hai, is liye number hilane par khud saath hilti hai. */
 waveGroups().forEach(g=>{
  if(playState&&!suppressPlayFilter)g=g.filter(it=>playState.revealed.has(it.id));
  if(g.length<2)return;
  if(viewRect&&!exporting&&!g.some(it=>it.x>=viewRect.x1&&it.x<=viewRect.x2&&it.y>=viewRect.y1&&it.y<=viewRect.y2))return;
  ctx.save();
  ctx.globalAlpha=Math.min(...g.map(it=>typeof it.opacity==='number'?it.opacity:1));
  ctx.lineJoin='round';ctx.lineCap='round';
  for(let k=1;k<g.length;k++){const a=g[k-1],b=g[k];
   ctx.strokeStyle=b.color||a.color||WAVE_BLUE;
   ctx.lineWidth=2.2*(typeof b.lw==='number'?b.lw:1);
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
  ctx.restore();});
}

/* ---------- Geometry ---------- */
function candleM(it){const bt=Math.min(it.bodyTop,it.bodyBottom),bb=Math.max(it.bodyTop,it.bodyBottom),w=Math.max(12,it.width||28);
 const dw=Math.max(14,(bb-bt)*.35);return{x:it.x,width:w,bodyTop:bt,bodyBottom:bb,
 highY:typeof it.highY==='number'?Math.min(bt,it.highY):bt-dw,lowY:typeof it.lowY==='number'?Math.max(bb,it.lowY):bb+dw}}
function bounds(it){
 if(it.type==='candle'){const m=candleM(it);return{x:m.x-m.width/2,y:m.highY,w:m.width,h:Math.max(8,m.lowY-m.highY)}}
 if(it.type==='volbar')return{x:it.x-it.width/2,y:it.y-it.h,w:it.width,h:it.h};
 if(it.type==='fib'){ensureFib(it);const xs=[it.x1,it.x2,it.x3];
  const ys=[it.y1,it.y2,it.y3,...it.levels.filter(l=>l.show!==false).map(l=>fibLevelY(it,l.v))];
  return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(60,Math.max(...xs)-Math.min(...xs)+64),h:Math.max(20,Math.max(...ys)-Math.min(...ys))}}
 if(['zone','line','arrow','measure'].includes(it.type))return{x:Math.min(it.x1,it.x2),y:Math.min(it.y1,it.y2),w:Math.max(6,Math.abs(it.x2-it.x1)),h:Math.max(6,Math.abs(it.y2-it.y1))};
 if(it.type==='hline'||it.type==='pool')return{x:it.x-160,y:it.y-10,w:320,h:20};
 if(it.type==='trade')return{x:Math.min(it.x1,it.x2),y:Math.min(it.tp,it.sl,it.entry),w:Math.max(40,Math.abs(it.x2-it.x1)),h:Math.max(20,Math.abs(it.tp-it.sl))};
 if(it.type==='image')return{x:it.x,y:it.y,w:it.w,h:it.h};
 if(it.type==='voice')return{x:it.x,y:it.y,w:it.w||190,h:it.h||54};
 if(it.type==='pen'){const xs=it.points.map(p=>p.x),ys=it.points.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(8,Math.max(...xs)-Math.min(...xs)),h:Math.max(8,Math.max(...ys)-Math.min(...ys))}}
 if(it.type==='wave')return{x:it.x-18,y:it.y-26,w:36,h:52};
 const fs=it.fs||17;ctx.font='bold '+fs+'px "Segoe UI",sans-serif';const w=Math.max(36,ctx.measureText(it.text||'').width);
 return{x:it.x-7,y:it.y-fs-4,w:w+14,h:fs+11};
}
function handles(it){
 if(it.type==='candle'){const m=candleM(it),my=(m.bodyTop+m.bodyBottom)/2;return[
  {n:'wickTop',x:m.x,y:m.highY,k:'green'},{n:'wickBot',x:m.x,y:m.lowY,k:'red'},
  {n:'bodyTop',x:m.x,y:m.bodyTop,k:'blue'},{n:'bodyBot',x:m.x,y:m.bodyBottom,k:'blue'},
  {n:'widthL',x:m.x-m.width/2,y:my,k:'blue'},{n:'widthR',x:m.x+m.width/2,y:my,k:'blue'}]}
 if(it.type==='fib'){ensureFib(it);const hs=[{n:'p1',x:it.x1,y:it.y1,k:'blue'},{n:'p2',x:it.x2,y:it.y2,k:'blue'}];
  if(it.kind==='trend')hs.push({n:'p3',x:it.x3,y:it.y3,k:'green'});return hs}
 if(['line','arrow','measure'].includes(it.type))return[{n:'p1',x:it.x1,y:it.y1,k:'blue'},{n:'p2',x:it.x2,y:it.y2,k:'blue'}];
 if(it.type==='trade'){const x1=Math.min(it.x1,it.x2),x2=Math.max(it.x1,it.x2);
  /* TradingView position handles: Target/Entry/Stop right kinare par
     alag alag drag hote hain, left/right kinare se box chaura hota hai */
  return[{n:'tp',x:x2,y:it.tp,k:'green'},{n:'entry',x:x2,y:it.entry,k:'blue'},{n:'sl',x:x2,y:it.sl,k:'red'},
  {n:'x1',x:x1,y:it.entry,k:'blue'},{n:'x2w',x:x2,y:(it.tp+it.sl)/2,k:'blue'}]}
 if(it.type==='hline'||it.type==='pool')return[{n:'y',x:it.x,y:it.y,k:'blue'}];
 const b=bounds(it),mx=b.x+b.w/2,my=b.y+b.h/2;
 return[{n:'nw',x:b.x,y:b.y,k:'blue'},{n:'n',x:mx,y:b.y,k:'blue'},{n:'ne',x:b.x+b.w,y:b.y,k:'blue'},{n:'e',x:b.x+b.w,y:my,k:'blue'},
 {n:'se',x:b.x+b.w,y:b.y+b.h,k:'blue'},{n:'s',x:mx,y:b.y+b.h,k:'blue'},{n:'sw',x:b.x,y:b.y+b.h,k:'blue'},{n:'w',x:b.x,y:my,k:'blue'}];
}
function hitHandle(it,wx,wy){const r=Math.max(16/scale,13);let best=null,bd=1e9;
 for(const h of handles(it)){const d=Math.hypot(wx-h.x,wy-h.y);if(d<=r&&d<bd){bd=d;best=h.n}}return best}
function hit(it,wx,wy){
 if(it.vol&&!volumeOn)return false;
 if(['line','arrow','measure'].includes(it.type)){const dx=it.x2-it.x1,dy=it.y2-it.y1,l=dx*dx+dy*dy||1;
  const t=clamp(((wx-it.x1)*dx+(wy-it.y1)*dy)/l,0,1);
  return Math.hypot(wx-(it.x1+t*dx),wy-(it.y1+t*dy))<=12/scale}
 const b=bounds(it),p=7/scale;return wx>=b.x-p&&wx<=b.x+b.w+p&&wy>=b.y-p&&wy<=b.y+b.h+p;
}
function moveItem(s,snap,dx,dy){
 if(s.type==='fib'){s.x1=snap.x1+dx;s.y1=snap.y1+dy;s.x2=snap.x2+dx;s.y2=snap.y2+dy;
  s.x3=(typeof snap.x3==='number'?snap.x3:snap.x2)+dx;s.y3=(typeof snap.y3==='number'?snap.y3:snap.y2)+dy}
 else if(['zone','line','arrow','measure'].includes(s.type)){s.x1=snap.x1+dx;s.y1=snap.y1+dy;s.x2=snap.x2+dx;s.y2=snap.y2+dy}
 else if(s.type==='candle'){const m=candleM(snap);s.x=m.x+dx;s.bodyTop=m.bodyTop+dy;s.bodyBottom=m.bodyBottom+dy;s.highY=m.highY+dy;s.lowY=m.lowY+dy}
 else if(s.type==='trade'){s.x1=snap.x1+dx;s.x2=snap.x2+dx;s.entry=snap.entry+dy;s.tp=snap.tp+dy;s.sl=snap.sl+dy}
 else if(s.type==='pen')s.points=snap.points.map(p=>({x:p.x+dx,y:p.y+dy}));
 else{s.x=snap.x+dx;s.y=snap.y+dy}
}

/* ---------- 🧲 Snap (grid + levels magnet) ---------- */
function snapPoint(w,excludeIds){
 snapGuides={x:null,y:null};
 if(!snapOn)return w;
 const thr=9/scale;let{x,y}=w;
 /* Level snap — doosri cheezon ke khaas Y (aur candle X) */
 let bestY=null,bdY=thr,bestX=null,bdX=thr;
 items.forEach(it=>{if(excludeIds&&excludeIds.has(it.id))return;
  const ys=[],xs=[];
  if(it.type==='hline'||it.type==='pool')ys.push(it.y);
  else if(it.type==='candle'){const m=candleM(it);ys.push(m.bodyTop,m.bodyBottom,m.highY,m.lowY);xs.push(m.x)}
  else if(it.type==='trade')ys.push(it.entry,it.tp,it.sl);
  else if(it.type==='zone')ys.push(it.y1,it.y2);
  else if(it.type==='fib'){ensureFib(it);it.levels.filter(l=>l.show!==false).forEach(l=>ys.push(fibLevelY(it,l.v)))}
  ys.forEach(v=>{const d=Math.abs(v-y);if(d<bdY){bdY=d;bestY=v}});
  xs.forEach(v=>{const d=Math.abs(v-x);if(d<bdX){bdX=d;bestX=v}});});
 if(bestY!==null){y=bestY;snapGuides.y=y}
 if(bestX!==null){x=bestX;snapGuides.x=x}
 /* Grid snap — 10 units, sirf qareeb ho to magnet */
 const g=10,gx=Math.round(x/g)*g,gy=Math.round(y/g)*g;
 if(snapGuides.x===null&&Math.abs(gx-x)<=6/scale){x=gx;snapGuides.x=x}
 if(snapGuides.y===null&&Math.abs(gy-y)<=6/scale){y=gy;snapGuides.y=y}
 return{x,y};
}

/* ---------- Drawing ---------- */
function label(txt,x,y,c,align){ctx.font='bold 14px "Segoe UI",sans-serif';ctx.textAlign=align||'left';
 const w=ctx.measureText(txt).width;ctx.fillStyle=dark?'rgba(15,23,42,.85)':'rgba(255,255,255,.88)';
 ctx.beginPath();ctx.roundRect((align==='right'?x-w-6:x-3),y-15,w+8,20,5);ctx.fill();ctx.fillStyle=c;ctx.fillText(txt,x,y);ctx.textAlign='left'}
function measureText(it){const dy=Math.abs(it.y2-it.y1),dx=Math.abs(it.x2-it.x1);
 const pips=dy/Math.max(.01,pipUnits),priceMove=pips*0.1,pct=refPrice>0?priceMove/refPrice*100:0;
 return{dy,dx,pips,pct,dir:it.y2<it.y1?'▲ upar':'▼ neeche'}}
function drawItem(it,now){
 if(it.vol&&!volumeOn)return;
 ctx.save();const c=it.color||'#2563eb',lw=typeof it.lw==='number'?it.lw:1;
 ctx.globalAlpha=typeof it.opacity==='number'?it.opacity:1;
 if(it.type==='image'&&it.img){
  if(it.flipY){ctx.translate(0,2*it.y+it.h);ctx.scale(1,-1);
   ctx.drawImage(it.img,it.x,it.y,it.w,it.h)}
  else ctx.drawImage(it.img,it.x,it.y,it.w,it.h)}
 else if(it.type==='candle'){const m=candleM(it);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2.4*lw;
  ctx.beginPath();ctx.moveTo(m.x,m.highY);ctx.lineTo(m.x,m.bodyTop);ctx.moveTo(m.x,m.bodyBottom);ctx.lineTo(m.x,m.lowY);ctx.stroke();
  ctx.beginPath();ctx.roundRect(m.x-m.width/2,m.bodyTop,m.width,Math.max(6,m.bodyBottom-m.bodyTop),3);ctx.fill();ctx.stroke();}
 else if(it.type==='volbar'){ctx.fillStyle=rgba(c,.55);ctx.strokeStyle=c;ctx.lineWidth=1.6*lw;
  ctx.beginPath();ctx.roundRect(it.x-it.width/2,it.y-it.h,it.width,it.h,2);ctx.fill();ctx.stroke();}
 else if(it.type==='zone'){const b=bounds(it);ctx.fillStyle=rgba(c,.20);ctx.strokeStyle=c;ctx.lineWidth=2*lw;
  ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,4);ctx.fill();ctx.stroke();
  /* Patla zone (FVG/OB jaisa) ho to label box ke BAHAR upar lagao,
     warna label candle ke peeche chhup jata hai. Bara zone ho to
     label andar hi saaf rehta hai. */
  if(it.label)label(it.label,b.x+5,b.h<30?b.y-6:b.y+17,c);}
 else if(it.type==='line'||it.type==='arrow'){ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2.6*lw;ctx.lineCap='round';
  ctx.setLineDash(Array.isArray(it.dash)?it.dash:[]);
  ctx.beginPath();ctx.moveTo(it.x1,it.y1);ctx.lineTo(it.x2,it.y2);ctx.stroke();ctx.setLineDash([]);
  if(it.type==='arrow'){const a=Math.atan2(it.y2-it.y1,it.x2-it.x1),hs=15*Math.max(.7,lw);ctx.beginPath();
   ctx.moveTo(it.x2,it.y2);ctx.lineTo(it.x2-hs*Math.cos(a-.42),it.y2-hs*Math.sin(a-.42));
   ctx.lineTo(it.x2-hs*Math.cos(a+.42),it.y2-hs*Math.sin(a+.42));ctx.closePath();ctx.fill();}}
 else if(it.type==='hline'||it.type==='pool'){const w=1e5;ctx.strokeStyle=c;ctx.lineWidth=(it.type==='pool'?2.2:2)*lw;ctx.setLineDash(it.type==='pool'?[8,6]:[2,0]);
  ctx.beginPath();ctx.moveTo(it.x-w,it.y);ctx.lineTo(it.x+w,it.y);ctx.stroke();ctx.setLineDash([]);
  label(it.type==='pool'?'💧 Liquidity Pool':(it.label||'Level'),it.x+8,it.y-6,c);}
 else if(it.type==='fib'){ensureFib(it);
  const baseA=typeof it.opacity==='number'?it.opacity:1;
  const ptsX=[it.x1,it.x2,it.x3];
  let lx=Math.min(...ptsX),rx=Math.max(...ptsX);if(rx-lx<40)rx=lx+40;
  if(it.extendLines){lx=(-panX)/scale-20;rx=(innerWidth-panX)/scale+20}
  const vis=it.levels.filter(l=>l.show!==false).slice().sort((a,b)=>a.v-b.v);
  const hotV=[.5,.618,.786,1.618];
  /* Area shade — dikhne wale levels ke darmiyan halka rang */
  if(it.showArea)for(let k=1;k<vis.length;k++){const yA=fibLevelY(it,vis[k-1].v),yB=fibLevelY(it,vis[k].v);
   ctx.globalAlpha=baseA*(k%2?.10:.055);ctx.fillStyle=vis[k].color||c;
   ctx.fillRect(lx,Math.min(yA,yB),rx-lx,Math.abs(yB-yA));}
  ctx.globalAlpha=baseA;
  vis.forEach(l=>{const y=fibLevelY(it,l.v),hot=hotV.some(h=>Math.abs(h-l.v)<1e-9);
   ctx.strokeStyle=l.color||c;ctx.lineWidth=(hot?2.3:1.6)*lw;ctx.setLineDash(hot?[]:[6,5]);
   ctx.beginPath();ctx.moveTo(lx,y);ctx.lineTo(rx,y);ctx.stroke();ctx.setLineDash([]);
   if(it.showLabels!==false){const labelX=it.extendLines?Math.min(rx-76,(innerWidth-panX)/scale-76):rx+6;
    label(fmtFib(l.v),labelX,y+4,l.color||c);}});
  if(!vis.length&&it.showLabels!==false)
   label('Fib — saare levels hide hain (⚙ setting se show karo)',lx+6,Math.min(it.y1,it.y2)-10,c);
  /* A-B (aur trend me B-C) guide line + points */
  ctx.strokeStyle=c;ctx.lineWidth=1.6*lw;ctx.setLineDash([3,4]);
  ctx.beginPath();ctx.moveTo(it.x1,it.y1);ctx.lineTo(it.x2,it.y2);
  if(it.kind==='trend')ctx.lineTo(it.x3,it.y3);ctx.stroke();ctx.setLineDash([]);
  const marks=it.kind==='trend'?[['A',it.x1,it.y1],['B',it.x2,it.y2],['C',it.x3,it.y3]]
                               :[['A',it.x1,it.y1],['B',it.x2,it.y2]];
  marks.forEach(([t,x,y])=>{ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);
   ctx.fillStyle=c;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.stroke();
   if(it.showLabels!==false)label(t,x+8,y-8,c);});}
 else if(it.type==='trade'){const x1=Math.min(it.x1,it.x2),x2=Math.max(it.x1,it.x2),info=tradeInfo(it);
  /* TradingView long/short position: Target hara, Stop laal, Entry
     neeli line. Bara box ho to Stop/Target price + amount + Qty + RR
     labels andar; chhota template box ho to compact TP/SL/RR. */
  ctx.fillStyle='rgba(16,185,129,.20)';ctx.fillRect(x1,Math.min(it.entry,it.tp),x2-x1,Math.abs(it.tp-it.entry));
  ctx.fillStyle='rgba(239,68,68,.20)';ctx.fillRect(x1,Math.min(it.entry,it.sl),x2-x1,Math.abs(it.sl-it.entry));
  /* Dark chase shade (TradingView video jaisa): NORMAL haalat me
     bhi har position par hamesha dikhta hai, select karna lazmi
     nahi. Box ke andar aakhri candle ke CLOSE tak gehra rang
     bharta hai. TP/SL jitna bhi barhao, dark hissa close ko chase
     karke wahi rukta hai; us se aage halka rang rehta hai.
     Bold dark rang hisse ke mutabiq: green (TP) hisse me
     bold green, red (SL) hisse me bold red. Select par sirf
     handles/outline extra ate hain. */
  const chase=tradeChaseShade(it,chaseContextItems||items);
  if(chase&&chase.height>0){
   ctx.fillStyle=chase.fill;
   ctx.fillRect(chase.x1,chase.top,chase.x2-chase.x1,chase.height);
   ctx.strokeStyle=chase.lineColor;
   ctx.lineWidth=2.8*lw;ctx.beginPath();
   ctx.moveTo(chase.x1,chase.closeY);ctx.lineTo(chase.x2,chase.closeY);
   ctx.moveTo(chase.x2,chase.top);ctx.lineTo(chase.x2,chase.bottom);
   ctx.stroke();
   if((x2-x1)>=170)label(chase.status+' '+
    (chase.amount>=0?'+$':'-$')+Math.abs(chase.amount).toFixed(2),
    chase.x2-6,chase.closeY+(chase.closeY<it.entry?18:-8),
    chase.lineColor,'right');
  }
  ctx.strokeStyle='rgba(100,116,139,.65)';ctx.lineWidth=1.2*lw;
  ctx.strokeRect(x1,Math.min(it.tp,it.sl),x2-x1,Math.abs(it.tp-it.sl));
  [['Target',it.tp,'#059669'],['Entry',it.entry,'#2563eb'],['Stop',it.sl,'#dc2626']].forEach(([t,y,col])=>{
   ctx.strokeStyle=col;ctx.lineWidth=2.4*lw;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke()});
  const wide=(x2-x1)>=170;
  if(wide){
   label('Target: '+info.tpPrice.toFixed(2)+'  (+$'+info.targetAmount.toFixed(2)+')',
    x1+6,it.tp+(info.long?18:-8),'#059669');
   label('Stop: '+info.slPrice.toFixed(2)+'  (-$'+Math.abs(info.stopAmount).toFixed(2)+')',
    x1+6,it.sl+(info.long?-8:18),'#dc2626');
   label((info.long?'LONG':'SHORT')+'  Entry '+info.entryPrice.toFixed(2)+
    '  Qty '+info.qty+'  RR 1:'+info.rr.toFixed(2),
    x1+6,it.entry+(info.long?18:-8),'#2563eb');
  }else{
   label('TP '+info.tpPrice.toFixed(1),x1+4,it.tp-6,'#059669');
   label('ENTRY',x1+4,it.entry-6,'#2563eb');
   label('SL '+info.slPrice.toFixed(1),x1+4,it.sl-6,'#dc2626');
   label((info.long?'LONG ':'SHORT ')+'RR 1:'+info.rr.toFixed(2),
    x2-4,Math.min(it.tp,it.sl)-10,info.rr>=1?'#059669':'#dc2626','right');
  }}
 else if(it.type==='measure'){const m=measureText(it);
  ctx.strokeStyle='#8b5cf6';ctx.fillStyle='#8b5cf6';ctx.lineWidth=2.2*lw;ctx.setLineDash([7,5]);
  ctx.beginPath();ctx.moveTo(it.x1,it.y1);ctx.lineTo(it.x2,it.y2);ctx.stroke();ctx.setLineDash([]);
  [[it.x1,it.y1],[it.x2,it.y2]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill()});
  ctx.strokeStyle='rgba(139,92,246,.55)';ctx.lineWidth=1.4;ctx.setLineDash([3,4]);
  ctx.beginPath();ctx.moveTo(it.x1,it.y1);ctx.lineTo(it.x1,it.y2);ctx.lineTo(it.x2,it.y2);ctx.stroke();ctx.setLineDash([]);
  label('📏 '+m.dir+' Δ'+m.dy.toFixed(1)+' units = '+m.pips.toFixed(1)+' pips = '+m.pct.toFixed(2)+'%',
   (it.x1+it.x2)/2+8,(it.y1+it.y2)/2-8,'#7c3aed');}
 else if(it.type==='pen'&&it.points.length>1){ctx.strokeStyle=c;ctx.lineWidth=2.6*lw;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(it.points[0].x,it.points[0].y);it.points.forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();}
 else if(it.type==='wave'){const n=typeof it.waveNum==='number'?it.waveNum:(parseInt(it.text,10)||0);
  ctx.beginPath();ctx.arc(it.x,it.y,4.5,0,Math.PI*2);
  ctx.fillStyle=dark?'#0f172a':'#ffffff';ctx.fill();
  ctx.strokeStyle=c;ctx.lineWidth=2*lw;ctx.stroke();
  ctx.fillStyle=c;ctx.font='bold 15px "Segoe UI",sans-serif';ctx.textAlign='center';
  ctx.fillText('('+n+')',it.x,n%2?it.y-13:it.y+23);ctx.textAlign='left';}
 else if(it.type==='voice'){const w=it.w||190,h=it.h||54,playing=playingVoiceId===it.id;
  ctx.fillStyle=dark?'rgba(30,41,59,.94)':'rgba(255,255,255,.95)';
  ctx.strokeStyle=playing?'#ef4444':'#8b5cf6';ctx.lineWidth=2.2*lw;
  ctx.beginPath();ctx.roundRect(it.x,it.y,w,h,Math.min(18,h/2));ctx.fill();ctx.stroke();
  ctx.fillStyle=playing?'#ef4444':'#8b5cf6';
  ctx.beginPath();ctx.arc(it.x+24,it.y+h/2,15,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';
  if(playing){ctx.fillRect(it.x+19,it.y+h/2-7,4,14);ctx.fillRect(it.x+26,it.y+h/2-7,4,14)}
  else{ctx.beginPath();ctx.moveTo(it.x+20,it.y+h/2-8);ctx.lineTo(it.x+31,it.y+h/2);
   ctx.lineTo(it.x+20,it.y+h/2+8);ctx.closePath();ctx.fill()}
  ctx.fillStyle=dark?'#f1f5f9':'#1e293b';ctx.font='bold 14px "Segoe UI",sans-serif';
  ctx.fillText('🎙 '+(it.text||'Voice note'),it.x+47,it.y+h/2-2);
  ctx.fillStyle=dark?'#94a3b8':'#64748b';ctx.font='bold 12px "Segoe UI",sans-serif';
  ctx.fillText(fmtVoiceDuration(it.duration)+' • double-click play',it.x+47,it.y+h/2+16);}
 else if(it.type==='text'||it.type==='tag'){const fs=it.fs||17;ctx.font='bold '+fs+'px "Segoe UI",sans-serif';
  if(it.type==='tag'){const w=ctx.measureText(it.text).width;ctx.fillStyle=rgba(c,.16);ctx.strokeStyle=c;ctx.lineWidth=1.8*lw;
   ctx.beginPath();ctx.roundRect(it.x-7,it.y-fs-4,w+14,fs+11,7);ctx.fill();ctx.stroke();}
  ctx.fillStyle=c;ctx.fillText(it.text,it.x,it.y);}
 /* Selection glow + bare handles (sirf single par handles) */
 if(!exporting&&selectedIds.has(it.id)&&effTool()!=='eraser'){const b=bounds(it);
  const pulse=.5+.5*Math.sin(now/280);
  ctx.globalAlpha=1;ctx.shadowColor='rgba(37,99,235,'+(.45+.4*pulse)+')';ctx.shadowBlur=10+10*pulse;
  ctx.strokeStyle='#2563eb';ctx.lineWidth=1.7/scale;ctx.setLineDash([6/scale,4/scale]);
  ctx.lineDashOffset=-(now/45)%(10/scale);
  ctx.strokeRect(b.x-4/scale,b.y-4/scale,b.w+8/scale,b.h+8/scale);
  ctx.setLineDash([]);ctx.lineDashOffset=0;ctx.shadowBlur=0;
  if(it.locked)label('🔒',b.x+b.w-2,b.y-8/scale,'#64748b');
  if(selectedIds.size===1&&!it.locked)handles(it).forEach(h=>{
   ctx.beginPath();ctx.arc(h.x,h.y,7.5/scale,0,Math.PI*2);
   ctx.fillStyle=h.k==='green'?'#10b981':h.k==='red'?'#ef4444':'#fff';ctx.fill();
   ctx.lineWidth=2.4/scale;ctx.strokeStyle=h.k==='green'?'#047857':h.k==='red'?'#b91c1c':'#2563eb';ctx.stroke();
   ctx.beginPath();ctx.arc(h.x,h.y,2.2/scale,0,Math.PI*2);
   ctx.fillStyle=h.k==='green'?'#ecfdf5':h.k==='red'?'#fef2f2':'#2563eb';ctx.fill();});}
 ctx.restore();
}

/* ---------- 🤖 Auto Detect (AI marking, default OFF) ----------
   Rayyan ki saari corrected knowledge ek engine me: candle draw
   karo, engine har candle ko MT5 bot ki tarah parhta hai aur
   khud marking lagata hai — BOS line+label, HH/HL/LH/LL sirf
   confirm par, latest Level 2, MSS (pehli close Watch, dusari
   MSS confirm), ChoCH (bara move, LH ke baad 1 close, wave
   0-5), Sweep, Liquidity Pool, trendline, MSS ke baad estimated
   retest. Impulse chal rahi ho, ek opposite candle bane lekin
   retracement confirm na ho aur agli candle high/low ke paar
   CLOSE kar de to wo sirf BOS hai — us opposite candle se
   HL/LH, Level 2 ya PDRA nahi banega (Rayyan fix).
   PDRA (FVG/OB/Supply/Demand) HAR JAGAH nahi dikhega:
   sirf jo Level 1 ya Level 2 ke SAAMNE hai, har level ke liye
   ek sab se qareebi PDRA, baaki sab gayab (Rayyan fix).
   Side bhi sakht hai (Rayyan 28 Dec): trade Level 1/2 par leni
   hai to entry PDRA level ke RIGHT saamne dekho (level origin
   candle ke baad bana PDRA, jahan price test karegi); SL
   rakhna hai to level ke LEFT peeche wala PDRA dekho (level se
   pehle bana, price me level ke peeche). Left wala PDRA entry
   nahi banega, right wala SL nahi banega. Labels saaf:
   "LVL1 samne RIGHT entry" aur "LVL2 SL left".
   Rules sakht hain: swing confirm =
   retracement + CLOSE break, wick kabhi saboot nahi, jhoota
   label nahi aur confirm wala missing bhi nahi.
   Marks alag layer hain — items me nahi jate, save nahi hote,
   user ki drawing kabhi nahi mit ti. OFF karo to saaf. */
function setAutoDetect(v){autoDetectOn=!!v;autoDetectCache={key:'',res:null};
 syncFeatureUI();save();schedule();
 hint.textContent=autoDetectOn
  ?'🤖 Auto Detect ON — candle draw karo, BOS/MSS/ChoCH/Level 2 marking khud lagegi har candle par. Tumhari drawing nahi mitegi.'
  :'🤖 Auto Detect OFF — auto marking saaf, sirf tumhari drawing hai.'}
function autoCandles(list){
 const cs=(list||[]).filter(it=>it.type==='candle'&&!it.vol)
  .map(it=>{const m=candleM(it);
   const bull=it.side?it.side==='bull':(it.color==='#10b981');
   /* price = -y (upar = zyada price) */
   return{x:m.x,w:m.width,bull,
    o:-(bull?m.bodyBottom:m.bodyTop),c:-(bull?m.bodyTop:m.bodyBottom),
    h:-m.highY,l:-m.lowY,raw:it}})
  .sort((a,b)=>a.x-b.x);
 /* Ek hi slot par do candle hon to aakhri wali asal hai */
 const out=[];cs.forEach(c=>{const p=out[out.length-1];
  if(p&&Math.abs(p.x-c.x)<6)out[out.length-1]=c;else out.push(c)});
 out.forEach((c,i)=>c.i=i);return out}
function autoDetectMarks(list){
 const cs=autoCandles(list),marks=[];
 const res={marks,trend:'range',summary:'🤖 Auto: candle draw karo',bos:0,mss:false,watch:false,choch:false,level1:null,level2:null,zones:[],pdra:[]};
 if(cs.length<3)return res;
 const ranges=cs.map(c=>Math.max(4,c.h-c.l)).sort((a,b)=>a-b);
 const med=ranges[Math.floor(ranges.length/2)]||40;
 const thr=Math.max(14,med*.45),tol=Math.max(3,med*.07);
 const slot=cs.length>1?Math.max(26,(cs[cs.length-1].x-cs[0].x)/(cs.length-1)):52;
 const tag=(text,x,y,color)=>marks.push({kind:'tag',text,x,y,color});
 const hline=(x1,x2,y,color,text,above)=>marks.push({kind:'hline',x1,x2,y,color,text:text||'',above:above!==false});
 /* --- Swing zigzag: extreme tab confirm jab retracement aye
    (close extreme se thr door) — us se pehle swing nahi --- */
 const swings=[];let dir=0,ext=cs[0],extType=null;
 const pushSwing=(type,c,confirmI)=>{const s={type,i:c.i,x:c.x,
   price:type==='H'?c.h:c.l,y:-(type==='H'?c.h:c.l),confirmI};
  const p=swings[swings.length-1];
  if(p&&p.type===type){if((type==='H'&&s.price>p.price)||
    (type==='L'&&s.price<p.price))swings[swings.length-1]=s}
  else swings.push(s);return swings[swings.length-1]};
 let hiC=cs[0],loC=cs[0];
 for(let k=1;k<cs.length;k++){const c=cs[k];
  if(dir===0){if(c.h>hiC.h)hiC=c;if(c.l<loC.l)loC=c;
   if(hiC.i<k&&c.c<=hiC.h-thr&&hiC.i>=loC.i){pushSwing('H',hiC,k);dir=-1;ext=loC=c}
   else if(loC.i<k&&c.c>=loC.l+thr){pushSwing('L',loC,k);dir=1;ext=hiC=c}
   continue}
  if(dir===-1){ /* down leg, low dhoond rahe hain */
   if(c.l<ext.l)ext=c;
   if(c.c>=ext.l+thr&&k>ext.i){pushSwing('L',ext,k);dir=1;ext=c}}
  else{ /* up leg, high dhoond rahe hain */
   if(c.h>ext.h)ext=c;
   if(c.c<=ext.h-thr&&k>ext.i){pushSwing('H',ext,k);dir=-1;ext=c}}}
 /* Aakhri extreme abhi confirm nahi — label nahi lagega (jhoota
    HH/HL wali galti dobara nahi). Sirf BOS break candle par
    HH/LL ayega kyunke wahan close break saboot hai. */
 /* --- Retracement confirm tartib (bot DetectRetracementStart
    jaisi): opposite candle pehli candle ke low/high ke paar
    CLOSE kare (engulfing ya doosari opposite candle pehli
    opposite ke extreme ke paar close), ya inside-bar boundary
    break. Ek chhoti opposite candle akeli retracement confirm
    NAHI hai — impulse me us ke baad high/low paar CLOSE sirf
    BOS hai, HL/LH + Level 2 + PDRA us se nahi banta. --- */
 const retraceConfirmed=(dir,fromI,endI)=>{
  for(let k=Math.max(1,fromI+1);k<endI;k++){const c=cs[k],prior=cs[k-1];
   const opp=dir>0?!c.bull:c.bull;if(!opp)continue;
   if(dir>0?c.c<prior.l:c.c>prior.h)return true;
   if(k>=2){const mother=cs[k-2],inside=prior;
    if(dir>0?mother.bull&&inside.h<=mother.h&&inside.l>=mother.l&&c.c<mother.o
      :!mother.bull&&inside.h<=mother.h&&inside.l>=mother.l&&c.c>mother.o)
     return true}}
  return false};
 /* --- BOS events: origin swing, retracement swing, phir CLOSE
    paar. Wick paar = BOS nahi. Retracement confirm ke baghair
    impulse break bhi BOS hai, lekin impulseOnly: sirf BOS
    label, HL/LH/Level 2/PDRA nahi (Rayyan fix). --- */
 const bosEvents=[];
 for(let s=0;s+1<swings.length;s++){const org=swings[s],ret=swings[s+1];
  if(org.type==='H'&&ret.type==='L'){
   for(let k=ret.i+1;k<cs.length;k++){const c=cs[k];
    if(c.c<ret.price)break; /* structure pehle toot gaya */
    if(c.c>org.price){bosEvents.push({dir:1,org,ret,breakI:k,impulseOnly:!retraceConfirmed(1,org.i,k)});break}}}
  if(org.type==='L'&&ret.type==='H'){
   for(let k=ret.i+1;k<cs.length;k++){const c=cs[k];
    if(c.c>ret.price)break;
    if(c.c<org.price){bosEvents.push({dir:-1,org,ret,breakI:k,impulseOnly:!retraceConfirmed(-1,org.i,k)});break}}}}
 bosEvents.sort((a,b)=>a.breakI-b.breakI);
 /* Ek hi origin ka BOS ek hi baar */
 const seenOrg=new Set(),bosList=bosEvents.filter(e=>{
  const key=e.org.type+e.org.i;if(seenOrg.has(key))return false;
  seenOrg.add(key);return true});
 /* --- Structure tartib se: continuation break = BOS, opposite
    break = MSS/ChoCH (BOS nahi). Trend flip sirf MSS confirm
    (2 closes) ya ChoCH (bara move + LH ke baad 1 close) par.
    Pehli close sirf Watch — bias flip nahi hota. --- */
 const lvlCandidate=(up,base,beforeI)=>{let lvl=base.ret;
  swings.forEach((sw,si)=>{const prev=swings[si-1];
   if(sw.i>base.breakI&&sw.i<beforeI&&prev&&
    sw.type===(up?'L':'H')&&(up?sw.price>lvl.price:sw.price<lvl.price)&&
    retraceConfirmed(up?1:-1,prev.i,sw.i+1)&&
    swings.some(t=>t.i>sw.i&&t.i<beforeI&&t.type===(up?'H':'L')))lvl=sw});
  return lvl};
 const closesBeyond=(up,lvl,fromI)=>{const cl=[];
  for(let k=fromI;k<cs.length;k++){
   if(up?cs[k].c<lvl.price:cs[k].c>lvl.price)cl.push(k);
   else if(cl.length)break}return cl};
 let trendDir=0,segmentBos=[],acceptedBosAll=[],lastAccepted=null,flip=null,watchInfo=null,latestImpulseBos=null;
 bosList.forEach(e=>{
  if(trendDir===0||e.dir===trendDir){
   trendDir=e.dir;acceptedBosAll.push(e);watchInfo=null;
   if(e.impulseOnly)latestImpulseBos=e;
   else{segmentBos.push(e);lastAccepted=e}
   return}
  if(e.impulseOnly)return; /* retracement confirm nahi = MSS/ChoCH flip bhi nahi */
  const up=trendDir>0,lvl=lvlCandidate(up,lastAccepted,cs.length);
  const closes=closesBeyond(up,lvl,Math.max(lastAccepted.breakI,lvl.i)+1);
  if(!closes.length)return; /* minor break, Level 2 nahi toota */
  const lhBefore=swings.some(sw=>sw.i>lastAccepted.breakI&&sw.i<closes[0]&&
   sw.type===(up?'H':'L')&&
   (up?sw.price<cs[lastAccepted.breakI].h:sw.price>cs[lastAccepted.breakI].l));
  const bigMove=segmentBos.length>=2;
  if(bigMove&&lhBefore){flip={kind:'choch',closes,lvl,up,event:e,base:lastAccepted};
   trendDir=e.dir;segmentBos=[];lastAccepted=e;watchInfo=null}
  else if(closes.length>=2){flip={kind:'mss',closes,lvl,up,event:e,base:lastAccepted};
   trendDir=e.dir;segmentBos=[];lastAccepted=e;watchInfo=null}
  else watchInfo={closes,lvl,up,base:lastAccepted}});
 const shownBos=acceptedBosAll;
 res.bos=shownBos.length;
 const labeledSwing=new Set();
 shownBos.forEach(e=>{const bc=cs[e.breakI];
  hline(e.org.x,bc.x+slot*.4,e.org.y,'#2563eb','BOS',e.dir>0);
  if(e.impulseOnly)return; /* sirf BOS — HH/HL/LH/LL label nahi */
  if(e.dir>0){tag('HH',bc.x,-bc.h-16,'#10b981');
   const prevL=[...swings].reverse().find(sw=>sw.type==='L'&&sw.i<e.ret.i);
   if(!labeledSwing.has('L'+e.ret.i)){labeledSwing.add('L'+e.ret.i);
    tag(prevL&&e.ret.price<prevL.price?'LL':'HL',e.ret.x,e.ret.y+26,'#10b981')}}
  else{tag('LL',bc.x,-bc.l+30,'#ef4444');
   const prevH=[...swings].reverse().find(sw=>sw.type==='H'&&sw.i<e.ret.i);
   if(!labeledSwing.has('H'+e.ret.i)){labeledSwing.add('H'+e.ret.i);
    tag(prevH&&e.ret.price>prevH.price?'HH':'LH',e.ret.x,e.ret.y-16,'#ef4444')}}});
 const lastBos=segmentBos[segmentBos.length-1]||null;
 if(trendDir)res.trend=trendDir>0?'up':'down';
 /* --- Trendline: aakhri do HL (up) / LH (down) jodo --- */
 const sameBos=segmentBos;
 if(sameBos.length>=2){const a=sameBos[sameBos.length-2].ret,
   b=sameBos[sameBos.length-1].ret;
  if(b.i>a.i)marks.push({kind:'line',x1:a.x,y1:a.y,x2:cs[cs.length-1].x,
   y2:b.y+(b.y-a.y)/Math.max(1,b.x-a.x)*(cs[cs.length-1].x-b.x),
   color:lastBos.dir>0?'#10b981':'#ef4444',text:''})}
 /* --- PDRA sirf Level 1 / Level 2 ke SAAMNE wala (Rayyan fix):
    FVG har jagah nahi dikhega. Pehle saare PDRA candidates
    (OB, FVG, Supply/Demand) jama karo, phir har level ke liye
    sirf EK sab se qareebi PDRA chuno jo level ko contain kare
    ya us ke bilkul saamne (qareeb) ho. Jo PDRA kisi level ke
    saamne nahi, wo gayab. Level 1 = BOS origin swing (bot pt1),
    Level 2 = latest confirm HL/LH (bot pt2). MSS/ChoCH flip ke
    baad Level 1 = toota hua Level 2, Level 2 = purana extreme
    (bot tartib pt1=old pt2, pt2=old pt3). Mitigated PDRA
    (far side paar CLOSE) ab PDRA nahi, wo bhi nahi dikhega.
    Direction bhi trend wali hi: uptrend me buy PDRA, down me
    sell PDRA — opposite zone saamne ho tab bhi entry PDRA nahi. --- */
 const pdraCands=[];
 const addPdra=(mark,dir,top,bot,prio,candI)=>{mark.pdraDir=dir;mark.pdraPrio=prio||1;mark.candI=candI;
  mark.pdraTop=Math.max(top,bot);mark.pdraBot=Math.min(top,bot);
  pdraCands.push(mark)};
 /* OB candidate: aakhri BOS se pehle wali aakhri opposite candle */
 if(lastBos){const bc=cs[lastBos.breakI];
  for(let k=lastBos.breakI-1;k>=lastBos.org.i;k--){const c=cs[k];
   if(lastBos.dir>0?!c.bull:c.bull){
    const dead=cs.slice(k+1).some(x=>lastBos.dir>0?x.c<c.l:x.c>c.h);
    if(!dead)addPdra({kind:'zone',x1:c.x-c.w/2,y1:-c.h,
     x2:bc.x+slot*2.2,y2:-c.l,
     color:lastBos.dir>0?'#10b981':'#ef4444',text:'OB'},
     lastBos.dir,c.h,c.l,1,k);
    break}}}
 /* FVG candidates: candle1 aur candle3 ke darmiyan asal gap,
    mitigated (close gap ke paar) wala candidate hi nahi */
 for(let k=1;k+1<cs.length;k++){const a=cs[k-1],b=cs[k+1];
  let f=null;
  if(b.l>a.h+Math.max(6,med*.15))f={dir:1,top:b.l,bot:a.h};
  else if(b.h<a.l-Math.max(6,med*.15))f={dir:-1,top:a.l,bot:b.h};
  if(!f)continue;
  if(cs.slice(k+2).some(x=>f.dir>0?x.c<f.bot:x.c>f.top))continue;
  const c=cs[k];
  addPdra({kind:'zone',x1:c.x-c.w/2,y1:-f.top,
   x2:Math.min(cs[cs.length-1].x,c.x+slot*5),y2:-f.bot,
   color:f.dir>0?'#06b6d4':'#f59e0b',text:'FVG'},f.dir,f.top,f.bot,2,k)}
 /* --- Supply / Demand candidates: 2-4 chhoti base candles ke
    baad displacement close base ke paar. Ek opposite candle OB
    hai, Supply/Demand us se alag base zone hai. Box origin base
    se lamba right tak jata hai; price zone test kare to halka.
    Mitigated zone PDRA nahi raha, candidate nahi banega. --- */
 const sdCandidates=[];
 for(let d=2;d<cs.length;d++){const disp=cs[d],dispBody=Math.abs(disp.c-disp.o);
  if(dispBody<med*.62)continue;
  for(let len=4;len>=2;len--){if(d-len<0)continue;
   const base=cs.slice(d-len,d);
   const baseHigh=Math.max(...base.map(c=>c.h));
   const baseLow=Math.min(...base.map(c=>c.l));
   const proximalUp=Math.max(...base.map(c=>Math.max(c.o,c.c)));
   const proximalDown=Math.min(...base.map(c=>Math.min(c.o,c.c)));
   if(baseHigh-baseLow>med*1.3||base.some(c=>
    Math.abs(c.c-c.o)>Math.max(14,med*.58)||c.h-c.l>med*1.08))continue;
   let zoneDir=0;
   if(disp.bull&&disp.c>=baseHigh+thr*.3&&disp.o<=proximalUp+thr)zoneDir=1;
   else if(!disp.bull&&disp.c<=baseLow-thr*.3&&disp.o>=proximalDown-thr)zoneDir=-1;
   if(!zoneDir)continue;
   sdCandidates.push({dir:zoneDir,baseStart:base[0].i,baseEnd:base[base.length-1].i,
    dispI:d,baseHigh,baseLow,proximal:zoneDir>0?proximalUp:proximalDown,
    distal:zoneDir>0?baseLow:baseHigh,strength:dispBody});
   break}}
 const sdSeen=new Map();
 sdCandidates.forEach(z=>{const key=z.dir+':'+z.baseStart+':'+z.baseEnd;
  const old=sdSeen.get(key);
  if(!old||z.dispI>=old.dispI)sdSeen.set(key,z)});
 [...sdSeen.values()].forEach(z=>{
  let mitigated=false,tested=false;
  for(let k=z.dispI+1;k<cs.length;k++){const c=cs[k];
   if(z.dir>0?c.c<z.distal:c.c>z.distal){mitigated=true;break}
   if(z.dir>0?c.l<=z.proximal&&c.c>=z.distal:
      c.h>=z.proximal&&c.c<=z.distal)tested=true}
  if(mitigated)return; /* mitigated = PDRA khatam, nahi dikhega */
  const name=z.dir>0?'Demand':'Supply';
  const text=name+(tested?' tested':'');
  const origin=cs[z.baseStart];
  const x1=origin.x-origin.w/2;
  const x2=Math.max(cs[cs.length-1].x+slot*2.2,x1+slot*4);
  addPdra({kind:'zone',zoneType:name.toLowerCase(),originI:z.baseStart,
   baseEndI:z.baseEnd,dispI:z.dispI,mitigated:false,tested,
   x1,y1:z.dir>0?-z.proximal:-z.distal,x2,
   y2:z.dir>0?-z.distal:-z.proximal,
   color:z.dir>0?'#10b981':'#ef4444',text,
   alpha:tested?.09:.16,dashed:tested,labelInside:true},
   z.dir,Math.max(z.proximal,z.distal),Math.min(z.proximal,z.distal),3,z.baseStart)});
 /* --- Level 1 / Level 2, entry PDRA RIGHT, SL PDRA LEFT ---
    Rayyan 28 Dec: trade Level 1/2 par leni hai to un levels ke
    RIGHT side par dekho (entry PDRA test area, level origin
    candle ke baad bana), SL waghera rakhna hai to level ke
    LEFT side par dekho (level se pehle bana peeche wala PDRA,
    buy me level ke neeche / sell me level ke upar). Har level
    ke liye ek entry PDRA aur zyada se zyada ek SL PDRA; SL
    PDRA sirf tab jab us level ka entry PDRA mila ho. Left wala
    kabhi entry nahi, right wala kabhi SL nahi. */
 let lvl1=null,lvl2pdra=null;
 const latestBosAny=acceptedBosAll[acceptedBosAll.length-1]||null;
 if(latestBosAny&&latestBosAny.dir===trendDir)
  lvl1={n:1,i:latestBosAny.org.i,price:latestBosAny.org.price,x:latestBosAny.org.x,y:latestBosAny.org.y};
 if(lastBos){const l2=lvlCandidate(lastBos.dir>0,lastBos,cs.length);
  lvl2pdra={n:2,i:l2.i,price:l2.price,x:l2.x,y:l2.y}}
 else if(flip){lvl1={n:1,i:flip.lvl.i,price:flip.lvl.price,x:flip.lvl.x,y:flip.lvl.y};
  const ext=swings.filter(sw=>sw.i<flip.closes[0]&&
    sw.type===(flip.up?'H':'L'))
   .sort((a,b)=>flip.up?b.price-a.price:a.price-b.price)[0];
  if(ext)lvl2pdra={n:2,i:ext.i,price:ext.price,x:ext.x,y:ext.y}}
 if(lvl1)res.level1={x:lvl1.x,y:lvl1.y,price:lvl1.price};
 const pdraNear=Math.max(thr,med*.6),chosenPdra=new Map(),chosenSl=new Map();
 const pdraDist=(m,lv)=>lv.price>m.pdraTop?lv.price-m.pdraTop
  :lv.price<m.pdraBot?m.pdraBot-lv.price:0;
 const pickPdra=(lv,side,exclude)=>{
  let best=null,bestDist=Infinity;
  pdraCands.forEach(m=>{
   if(m===exclude)return;
   if(trendDir&&m.pdraDir!==trendDir)return;
   /* Side sakht: entry = level origin ke baad (right),
      SL = level origin se pehle (left) aur price me peeche */
   if(side==='entry'&&m.candI<lv.i)return;
   if(side==='sl'&&(m.candI>=lv.i||
    (trendDir>0?m.pdraBot>lv.price+tol:m.pdraTop<lv.price-tol)))return;
   /* Impulse BOS wali leg se bana PDRA nahi dikhega; purana
      confirm Level 2 ke saamne wala asal PDRA reh sakta hai. */
   if(latestImpulseBos&&(!lastBos||latestImpulseBos.breakI>lastBos.breakI)&&
    m.candI>=latestImpulseBos.org.i)return;
   const dist=pdraDist(m,lv);
   /* Barabar qareeb hon to bara base zone (Demand/Supply) pehle,
      phir FVG, phir akeli OB candle — ek hi PDRA area hai */
   if(dist<=pdraNear&&(dist<bestDist-2||
    (Math.abs(dist-bestDist)<=2&&best&&m.pdraPrio>best.pdraPrio)))
    {best=m;bestDist=Math.min(bestDist,dist)}});
  return best};
 [lvl1,lvl2pdra].filter(Boolean).forEach(lv=>{
  const entry=pickPdra(lv,'entry',null);
  if(!entry)return;
  if(!chosenPdra.has(entry))chosenPdra.set(entry,[]);
  chosenPdra.get(entry).push(lv.n);
  const sl=pickPdra(lv,'sl',entry);
  if(sl){if(!chosenSl.has(sl))chosenSl.set(sl,[]);
   chosenSl.get(sl).push(lv.n)}});
 chosenPdra.forEach((lvls,m)=>{m.pdraLevels=lvls;m.pdraSide='entry';
  m.text=m.text+' \u2022 LVL'+lvls.join('+LVL')+' samne RIGHT entry';
  marks.push(m);if(m.zoneType)res.zones.push(m);
  res.pdra.push({text:m.text,levels:lvls,side:'entry'})});
 chosenSl.forEach((lvls,m)=>{
  /* Ek hi candidate entry bhi ho (doosre level ke liye) to usi
     mark par SL label jod do, duplicate box nahi banega. */
  if(chosenPdra.has(m)){m.slLevels=lvls;
   m.text=m.text+' \u2022 LVL'+lvls.join('+LVL')+' SL left';
   res.pdra.push({text:m.text,levels:lvls,side:'sl'});return}
  const slMark={...m,pdraLevels:lvls,slLevels:lvls,pdraSide:'sl',
   alpha:typeof m.alpha==='number'?Math.min(m.alpha,.09):.09,dashed:true,
   text:m.text+' \u2022 LVL'+lvls.join('+LVL')+' SL left'};
  marks.push(slMark);if(slMark.zoneType)res.zones.push(slMark);
  res.pdra.push({text:slMark.text,levels:lvls,side:'sl'})});
 /* --- Liquidity pool: barabar highs/lows --- */
 const poolDone=new Set();
 for(let s=0;s<swings.length;s++)for(let t=s+2;t<swings.length;t++){
  const a=swings[s],b=swings[t];
  if(a.type===b.type&&Math.abs(a.price-b.price)<=tol&&
   !poolDone.has(a.type+a.i)){
   poolDone.add(a.type+a.i);
   hline(a.x,b.x+slot*.5,a.y,'#06b6d4','💧 Pool',a.type==='H');break}}
 /* --- Sweep: wick swing ke paar, close wapas andar --- */
 swings.forEach(s=>{for(let k=s.i+2;k<cs.length;k++){const c=cs[k];
   if(s.type==='H'){if(c.c>s.price)break;
    if(c.h>s.price+tol&&c.c<s.price){
     tag('Sweep',c.x,-c.h-16,'#f59e0b');break}}
   else{if(c.c<s.price)break;
    if(c.l<s.price-tol&&c.c>s.price){
     tag('Sweep',c.x,-c.l+30,'#f59e0b');break}}}});
 /* --- Latest Level 2 + MSS / ChoCH --- */
 let summaryParts=[];
 const showFlip=(info)=>{const{closes,lvl,up}=info;
  res.level2={x:lvl.x,y:lvl.y,price:lvl.price};
  const endX=cs[closes[Math.min(1,closes.length-1)]].x+slot*.4;
  hline(lvl.x,endX,lvl.y,'#8b5cf6','Level 2 \u2713',!up);
  if(info.kind==='choch'){res.choch=true;const bc=cs[closes[0]];
   hline(lvl.x,bc.x+slot*.4,lvl.y,'#f59e0b','ChoCH',!up);
   const top=up?swings.filter(sw=>sw.type==='H'&&sw.i<=lvl.i)
     .sort((a,b)=>b.price-a.price)[0]
    :swings.filter(sw=>sw.type==='L'&&sw.i<=lvl.i)
     .sort((a,b)=>a.price-b.price)[0];
   const pts=[];if(top)pts.push({x:top.x,y:top.y});
   swings.filter(sw=>top&&sw.i>top.i&&sw.i<closes[0]).forEach(sw=>{
    if(!pts.length||Math.abs(sw.x-pts[pts.length-1].x)>4)
     pts.push({x:sw.x,y:sw.y})});
   pts.push({x:bc.x,y:up?-bc.l:-bc.h});
   const wavePts=pts.length>6?[pts[0],...pts.slice(-5)]:pts;
   wavePts.forEach((pt,n)=>marks.push({kind:'wave',x:pt.x,y:pt.y,n,
    color:'#2563eb'}));
   for(let n=1;n<wavePts.length;n++)marks.push({kind:'line',
    x1:wavePts[n-1].x,y1:wavePts[n-1].y,x2:wavePts[n].x,
    y2:wavePts[n].y,color:'#2563eb',text:'',thin:true});
   summaryParts.push('ChoCH confirm (1 close)');
  }else{res.mss=true;const bc=cs[closes[1]];
   tag('MSS \u2713',bc.x,up?lvl.y+30:lvl.y-16,'#8b5cf6');
   tag('Watch',cs[closes[0]].x,up?lvl.y+30:lvl.y-16,'#f59e0b');
   marks.push({kind:'zone',x1:bc.x,y1:lvl.y-9,
    x2:bc.x+slot*3,y2:lvl.y+9,color:'#8b5cf6',text:'Est. Retest'});
   summaryParts.push('MSS confirm (2 closes)')}};
 if(flip)showFlip(flip);
 if(lastBos){const up=lastBos.dir>0;
  const lvl=lvlCandidate(up,lastBos,cs.length);
  res.level2={x:lvl.x,y:lvl.y,price:lvl.price};
  const closes=closesBeyond(up,lvl,Math.max(lastBos.breakI,lvl.i)+1);
  const endX=closes.length?cs[closes[0]].x+slot*.4:cs[cs.length-1].x;
  hline(lvl.x,endX,lvl.y,'#8b5cf6','Level 2 \u2713',!up);
  if(closes.length===1){res.watch=true;
   tag('Watch',cs[closes[0]].x,up?lvl.y+30:lvl.y-16,'#f59e0b');
   summaryParts.push('1st close Level 2 paar — sirf Watch, MSS nahi');
  }else summaryParts.push('Level 2 latest wala laga hai');
 }
 if(latestImpulseBos&&(!lastBos||latestImpulseBos.breakI>lastBos.breakI))
  summaryParts.push('impulse BOS — retracement confirm nahi, us ek opposite candle se HL/LH, naya Level 2 ya naya PDRA nahi');
 if(res.pdra.length)summaryParts.push('entry PDRA level ke RIGHT, SL PDRA level ke LEFT: '+
  res.pdra.map(p=>p.text).join(', '));
 else if(lvl1||lvl2pdra)summaryParts.push(
  'koi entry PDRA LVL1/LVL2 ke RIGHT samne nahi — FVG/zone nahi dikhaya');
 res.summary='🤖 Auto: '+(res.trend==='up'?'Uptrend':res.trend==='down'?
  'Downtrend':'Range / structure ban raha hai')+
  (res.bos?' • BOS ×'+res.bos:'')+
  (summaryParts.length?' • '+summaryParts.join(' • '):'');
 /* Label takrao kam karo: qareebi tag neeche/upar stagger */
 const tags=marks.filter(m=>m.kind==='tag');
 tags.forEach((t,idx)=>{for(let j=0;j<idx;j++){const o=tags[j];
   if(Math.abs(o.x-t.x)<64&&Math.abs(o.y-t.y)<22)t.y+=t.y>=o.y?24:-24}});
 return res}
function drawAutoDetect(list){
 if(!autoDetectOn)return 0;
 const cs=(list||[]).filter(it=>it.type==='candle');
 const key=cs.map(c=>[c.x,c.bodyTop,c.bodyBottom,c.highY,c.lowY,c.side].join(',')).join('|');
 if(key!==autoDetectCache.key)autoDetectCache={key,res:autoDetectMarks(list)};
 const res=autoDetectCache.res;let drawn=0;
 if(!exporting&&res.summary!==autoDetectSummary){autoDetectSummary=res.summary;hint.textContent=res.summary+' — OFF karne par marking saaf, drawing waisi hi.'}
 /* Jo label user/template pehle se laga chuka hai wahi dobara nahi */
 const existing=(list||[]).filter(it=>it.type==='tag'||it.type==='text');
 ctx.save();
 res.marks.forEach(m=>{
  if(m.kind==='tag'&&existing.some(e=>(e.text||'')===m.text&&
   Math.hypot(e.x-m.x,e.y-m.y)<70))return;
  drawn++;
  if(m.kind==='hline'){ctx.strokeStyle=m.color;ctx.lineWidth=2;
   ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(m.x1,m.y);
   ctx.lineTo(m.x2,m.y);ctx.stroke();ctx.setLineDash([]);
   if(m.text)label(m.text,(m.x1+m.x2)/2-24,m.above?m.y-8:m.y+22,m.color)}
  else if(m.kind==='line'){ctx.strokeStyle=m.color;
   ctx.lineWidth=m.thin?2:2.4;ctx.setLineDash(m.thin?[]:[10,7]);
   ctx.beginPath();ctx.moveTo(m.x1,m.y1);ctx.lineTo(m.x2,m.y2);
   ctx.stroke();ctx.setLineDash([])}
  else if(m.kind==='zone'){ctx.fillStyle=rgba(m.color,
    typeof m.alpha==='number'?m.alpha:.16);
   ctx.strokeStyle=m.color;ctx.lineWidth=1.8;
   ctx.setLineDash(m.dashed?[7,5]:[]);
   const x=Math.min(m.x1,m.x2),y=Math.min(m.y1,m.y2);
   ctx.beginPath();ctx.roundRect(x,y,Math.abs(m.x2-m.x1),
    Math.abs(m.y2-m.y1),4);ctx.fill();ctx.stroke();ctx.setLineDash([]);
   if(m.text&&m.labelInside)label(m.text,x+Math.abs(m.x2-m.x1)-5,
    y+Math.min(17,Math.max(12,Math.abs(m.y2-m.y1)/2+5)),m.color,'right');
   else if(m.text)label(m.text,x+5,y-6,m.color)}
  else if(m.kind==='wave'){ctx.strokeStyle=m.color;ctx.lineWidth=2;
   ctx.fillStyle=dark?'rgba(15,23,42,.9)':'rgba(255,255,255,.92)';
   ctx.beginPath();ctx.arc(m.x,m.y,11,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle=m.color;ctx.font='bold 12px "Segoe UI",sans-serif';
   ctx.textAlign='center';ctx.fillText('('+m.n+')',m.x,m.y+4);
   ctx.textAlign='left'}
  else if(m.kind==='tag'){ctx.font='bold 14px "Segoe UI",sans-serif';
   const w=ctx.measureText(m.text).width+16;
   ctx.fillStyle=dark?'rgba(15,23,42,.88)':'rgba(255,255,255,.9)';
   ctx.strokeStyle=m.color;ctx.lineWidth=1.8;
   ctx.beginPath();ctx.roundRect(m.x-w/2,m.y-15,w,21,6);ctx.fill();ctx.stroke();
   ctx.fillStyle=m.color;ctx.textAlign='center';
   ctx.fillText(m.text,m.x,m.y);ctx.textAlign='left'}});
 ctx.restore();return drawn}

function draw(now){
 if(playingVoiceId&&!items.some(i=>i.id===playingVoiceId))stopVoicePlayback();
 ctx.fillStyle=dark?'#0f172a':'#ffffff';ctx.fillRect(0,0,innerWidth,innerHeight);
 if(gridOn){const step=26*scale;ctx.fillStyle=dark?'#334155':'#cbd5e1';
  const ox=((panX%step)+step)%step,oy=((panY%step)+step)%step;
  ctx.beginPath();
  for(let x=ox;x<innerWidth;x+=step)for(let y=oy;y<innerHeight;y+=step){ctx.moveTo(x+1.3,y);ctx.arc(x,y,1.3,0,Math.PI*2)}
  ctx.fill()}
 ctx.save();ctx.translate(panX,panY);ctx.scale(scale,scale);
 const margin=90/scale;
 viewRect={x1:-panX/scale-margin,y1:-panY/scale-margin,
  x2:(innerWidth-panX)/scale+margin,y2:(innerHeight-panY)/scale+margin};
 drawWaveLines();
 const drawList=playState?items.filter(it=>playState.revealed.has(it.id)):items;
 drawList.forEach(it=>{if(isVisible(it))drawItem(it,now)}); /* lazy render: screen se bahar wale skip */
 if((priceScaleOn||tvMode)&&!playState)drawSelectedCandlePrice();
 if(draft)drawItem(draft,now);
 if(autoDetectOn)drawAutoDetect(draft&&draft.type==='candle'?[...drawList,draft]:drawList);
 ctx.restore();
 if(!exporting){drawNextCandleMarker();if(tvMode)drawTvChart();else if(priceScaleOn)drawPriceScale()}
 /* Position marking normal + export dono me hamesha. */
 drawTradeMarkings();
 if(!exporting&&splitOn)drawCompare(now)
 /* Empty state guide — board khaali ho tabhi */
 const emptyEl=$('emptyState'),showEmpty=!exporting&&items.length===0&&!draft;
 if(emptyEl&&emptyEl._shown!==showEmpty){emptyEl._shown=showEmpty;
  emptyEl.classList.toggle('show',showEmpty)}
 if(!exporting){
  /* Snap guide lines */
  ctx.save();ctx.strokeStyle='rgba(245,158,11,.9)';ctx.lineWidth=1.4;ctx.setLineDash([7,5]);
  if(snapGuides.y!==null){const y=snapGuides.y*scale+panY;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(innerWidth,y);ctx.stroke()}
  if(snapGuides.x!==null){const x=snapGuides.x*scale+panX;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,innerHeight);ctx.stroke()}
  ctx.restore();
  /* Marquee (multi-select box) */
  if(marquee){const x=Math.min(marquee.x1,marquee.x2),y=Math.min(marquee.y1,marquee.y2);
   const w=Math.abs(marquee.x2-marquee.x1),h=Math.abs(marquee.y2-marquee.y1);
   ctx.fillStyle='rgba(37,99,235,.12)';ctx.fillRect(x,y,w,h);
   ctx.strokeStyle='#2563eb';ctx.lineWidth=1.6;ctx.setLineDash([6,4]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([])}
  /* Crop rect */
  if(cropRect){const x=Math.min(cropRect.x1,cropRect.x2),y=Math.min(cropRect.y1,cropRect.y2);
   const w=Math.abs(cropRect.x2-cropRect.x1),h=Math.abs(cropRect.y2-cropRect.y1);
   ctx.fillStyle='rgba(2,6,23,.45)';
   ctx.fillRect(0,0,innerWidth,y);ctx.fillRect(0,y+h,innerWidth,innerHeight-y-h);
   ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,innerWidth-x-w,h);
   ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([8,5]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);
   ctx.fillStyle='#fff';ctx.font='bold 14px "Segoe UI",sans-serif';
   ctx.fillText('✂ '+Math.round(w)+' × '+Math.round(h)+' — chhoro to screenshot download',x+6,Math.max(18,y-8));}
 }
 const zTxt=Math.round(scale*100)+'%';
 if($('zLab').textContent!==zTxt)$('zLab').textContent=zTxt;
 refreshAlignBar();refreshFibPanel();syncZoneSel();
}
function resize(){const dpr=Math.min(2,devicePixelRatio||1);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);schedule()}
addEventListener('resize',resize);
/* Smooth render loop — display refresh (120Hz tak) ke saath, sirf zaroorat par draw */
let lastFrame=performance.now();
function loop(now){requestAnimationFrame(loop);
 const dt=Math.min(50,now-lastFrame);lastFrame=now;let anim=false;
 /* Animated zoom (cursor par) */
 if(Math.abs(tScale-scale)>.0004||Math.abs(tPanX-panX)>.05||Math.abs(tPanY-panY)>.05){
  const k=1-Math.pow(.0018,dt/1000); /* ~smooth exponential */
  scale+=(tScale-scale)*k;panX+=(tPanX-panX)*k;panY+=(tPanY-panY)*k;anim=true;
 }else if(zoomSavePending){scale=tScale;panX=tPanX;panY=tPanY;zoomSavePending=false;save()}
 /* Inertia pan */
 if(mode!=='pan'&&(Math.abs(panVel.x)>.02||Math.abs(panVel.y)>.02)){
  panX+=panVel.x*dt;tPanX=panX;panY+=panVel.y*dt;tPanY=panY;
  const decay=Math.pow(.0018,dt/1000);panVel.x*=decay;panVel.y*=decay;anim=true;
  if(Math.abs(panVel.x)<=.02&&Math.abs(panVel.y)<=.02){panVel={x:0,y:0};save()}}
 if(!document.hidden&&(dirty||anim||selectedIds.size||marquee||cropRect||crosshairPos)){dirty=false;draw(now)}}
requestAnimationFrame(loop);

/* ---------- Pointer (mouse + touch + pinch, coalesced sub-pixel) ---------- */
function eraseAt(wx,wy){const n=items.length;items=items.filter(it=>it.locked||!hit(it,wx,wy));
 if(items.length!==n){page().items=items;
  selectedIds=new Set([...selectedIds].filter(id=>items.some(i=>i.id===id)));lastSelSig='';save();schedule()}}
canvas.addEventListener('pointerdown',e=>{
 hideCtx();
 if(e.button===2)return; /* right-click menu contextmenu par */
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 panVel={x:0,y:0};
 if(pointers.size===2){const p=[...pointers.values()];
  pinch={d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),scale,panX,panY,cx:(p[0].x+p[1].x)/2,cy:(p[0].y+p[1].y)/2};
  mode='pinch';marquee=null;cropRect=null;draft=null;fibTrendPts=[];return}
 if(textInput.style.display==='block')commitText();
 const t=effTool(),raw=s2w(e.clientX,e.clientY);dragS={x:e.clientX,y:e.clientY};
 if(t==='hand'||e.button===1){mode='pan';dragPan={x:panX,y:panY};lastPanT=performance.now();
  lastPanPos={x:e.clientX,y:e.clientY};canvas.style.cursor='grabbing';return}
 if(t==='crop'){mode='crop';cropRect={x1:e.clientX,y1:e.clientY,x2:e.clientX,y2:e.clientY};schedule();return}
 const w=snapPoint(raw,selectedIds);dragW=w;
 if(t==='eraser'){mode='erase';pushUndo();eraseAt(raw.x,raw.y);return}
 if(t==='text'){openText(e.clientX,e.clientY,raw.x,raw.y,null);return}
 if(['bos','choch','mss','pool','wave','hline'].includes(t)){pushUndo();
  let it;const base={id:uid(),lw:thickness,opacity:opacityVal};
  if(t==='pool')it={...base,type:'pool',x:w.x,y:w.y,color:'#06b6d4'};
  else if(t==='hline')it={...base,type:'hline',x:w.x,y:w.y,color,label:'Level'};
  else if(t==='wave'){if(waveNext===0||!curWaveSeries)curWaveSeries=uid();
   it={...base,type:'wave',x:raw.x,y:raw.y,text:String(waveNext),waveNum:waveNext,waveSeries:curWaveSeries,color:WAVE_BLUE};
   waveNext=waveNext>=5?0:waveNext+1;if(waveNext===0)curWaveSeries=null}
  else it={...base,type:'tag',x:raw.x,y:raw.y,text:t.toUpperCase(),color:t==='bos'?'#2563eb':t==='choch'?'#f59e0b':'#8b5cf6'};
  items.push(it);selectedIds=new Set([it.id]);lastSelSig='';save();schedule();return}
 if(t==='fibtrend'){
  fibTrendPts.push(w);selectedIds.clear();lastSelSig='';
  const base={id:uid(),lw:thickness,opacity:opacityVal};
  if(fibTrendPts.length===1){draft={...base,type:'fib',kind:'trend',x1:w.x,y1:w.y,x2:w.x,y2:w.y,x3:w.x,y3:w.y,
    color,levels:cloneLevels(fibDefaults.trend),...fibDefaultOpts.trend};
   hint.textContent='Trend Fib: A lag gaya ✔ Ab B click karo (impulse ka end).'}
  else if(fibTrendPts.length===2){draft.x2=w.x;draft.y2=w.y;draft.x3=w.x;draft.y3=w.y;
   hint.textContent='Trend Fib: B lag gaya ✔ Ab C click karo (retracement ka end) — extension wahan se lagegi.'}
  else{pushUndo();const[A,B,C]=fibTrendPts;
   const it={...base,type:'fib',kind:'trend',x1:A.x,y1:A.y,x2:B.x,y2:B.y,x3:C.x,y3:C.y,
    color,levels:cloneLevels(fibDefaults.trend),...fibDefaultOpts.trend};
   items.push(it);selectedIds=new Set([it.id]);lastSelSig='';fibTrendPts=[];draft=null;
   hint.textContent='Trend Fib ban gaya ✔ Right panel se levels show/hide, number edit (1.620 jaisa), rang badlo.';
   save()}
  schedule();return}
 if(t==='select'){
  const s=sel();
  if(s&&selectedIds.size===1&&!s.locked){const h=hitHandle(s,raw.x,raw.y);
   if(h){pushUndo();mode='handle';activeHandle=h;snapshot=JSON.parse(JSON.stringify(ser(s)));dragW=raw;return}}
  const found=[...items].reverse().find(i=>hit(i,raw.x,raw.y));
  if(found){
   if(e.shiftKey){selectedIds.has(found.id)?selectedIds.delete(found.id):selectedIds.add(found.id);
    lastSelSig='';schedule();return}
   if(!selectedIds.has(found.id)){selectedIds=new Set([found.id]);lastSelSig='';
    if(found.color)syncColorUI(found.color)}
   if(found.locked){hint.textContent='🔒 Locked hai — Ctrl+L ya right-click se unlock karo.';schedule();return}
   pushUndo();mode='move';dragW=raw;
   snapshots=new Map(selItems().filter(i=>!i.locked).map(i=>[i.id,JSON.parse(JSON.stringify(ser(i)))]));
  }else{
   mode='marquee';
   marquee={x1:e.clientX,y1:e.clientY,x2:e.clientX,y2:e.clientY,add:e.shiftKey,
    base:e.shiftKey?new Set(selectedIds):new Set()};
   if(!e.shiftKey){selectedIds.clear();lastSelSig=''}
  }
  schedule();return}
 mode='create';dragW=w;
 const base={id:uid(),lw:thickness,opacity:opacityVal};
 if(t==='bull'||t==='bear')draft={...base,type:'candle',side:t,x:tvMode&&snapOn?snapCandleSlot(w.x):w.x,bodyTop:w.y,bodyBottom:w.y,highY:null,lowY:null,width:30,color:t==='bull'?'#10b981':'#ef4444'};
 else if(t==='zone')draft=makeZoneDraft(base,w);
 else if(t==='trade')draft=makeTradeDraft(base,w);
 else if(t==='measure')draft={...base,type:'measure',x1:w.x,y1:w.y,x2:w.x,y2:w.y,color:'#8b5cf6'};
 else if(t==='pen'){penPts=[raw];draft={...base,type:'pen',points:penPts,color}}
 else if(t==='candlepen'){let start=(candlePenAutoNext&&nextCandlePos)?nextCandlePos:w;
  if(tvMode&&snapOn&&!nextCandlePos)start={x:snapCandleSlot(start.x),y:start.y};
  draft=makeCandlePenDraft(base,start);
  hint.textContent='🕯️ Candle Pen: upar kheenchoge to BUY hari candle, neeche kheenchoge to SELL laal candle — real time me ban rahi hai.'}
 else if(t==='fib')draft={...base,type:'fib',kind:'retr',x1:w.x,y1:w.y,x2:w.x,y2:w.y,x3:w.x,y3:w.y,
  color,levels:cloneLevels(fibDefaults.retr),...fibDefaultOpts.retr};
 else draft={...base,type:t,x1:w.x,y1:w.y,x2:w.x,y2:w.y,color};
 schedule();
});
canvas.addEventListener('pointermove',e=>{
 /* Coalesced events = sub-pixel smooth drag (120Hz mouse/touch) */
 const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
 const last=evs[evs.length-1]||e;
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:last.clientX,y:last.clientY});
 if(mode==='pinch'&&pointers.size===2&&pinch){const p=[...pointers.values()];
  const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),cx=(p[0].x+p[1].x)/2,cy=(p[0].y+p[1].y)/2;
  const ns=clamp(pinch.scale*d/Math.max(1,pinch.d),.2,4);
  const wx=(pinch.cx-pinch.panX)/pinch.scale,wy=(pinch.cy-pinch.panY)/pinch.scale;
  scale=tScale=ns;panX=tPanX=cx-wx*scale;panY=tPanY=cy-wy*scale;schedule();return}
 const raw=s2w(last.clientX,last.clientY);
 crosshairPos={sx:last.clientX,sy:last.clientY,x:raw.x,y:raw.y};
 if(mode==='pan'){panX=tPanX=dragPan.x+last.clientX-dragS.x;panY=tPanY=dragPan.y+last.clientY-dragS.y;
  const now=performance.now(),dt=Math.max(1,now-lastPanT);
  if(lastPanPos){const vx=(last.clientX-lastPanPos.x)/dt,vy=(last.clientY-lastPanPos.y)/dt;
   panVel.x=panVel.x*.65+vx*.35;panVel.y=panVel.y*.65+vy*.35}
  lastPanT=now;lastPanPos={x:last.clientX,y:last.clientY};schedule();return}
 if(mode==='crop'&&cropRect){cropRect.x2=last.clientX;cropRect.y2=last.clientY;schedule();return}
 if(mode==='marquee'&&marquee){marquee.x2=last.clientX;marquee.y2=last.clientY;
  const a=s2w(Math.min(marquee.x1,marquee.x2),Math.min(marquee.y1,marquee.y2));
  const b=s2w(Math.max(marquee.x1,marquee.x2),Math.max(marquee.y1,marquee.y2));
  selectedIds=new Set(marquee.base);
  items.forEach(it=>{if(it.vol&&!volumeOn)return;const bb=bounds(it);
   if(bb.x< b.x&&bb.x+bb.w>a.x&&bb.y<b.y&&bb.y+bb.h>a.y)selectedIds.add(it.id)});
  lastSelSig='';schedule();return}
 if(fibTrendPts.length&&draft&&draft.type==='fib'&&!pointers.size){
  const w=snapPoint(raw,null);
  if(fibTrendPts.length===1){draft.x2=w.x;draft.y2=w.y;draft.x3=w.x;draft.y3=w.y}
  else if(fibTrendPts.length===2){draft.x3=w.x;draft.y3=w.y}
  schedule();return}
 if(mode==='erase'){eraseAt(raw.x,raw.y);return}
 if(mode==='create'&&draft){
  if(draft.type==='pen'){evs.forEach(ev=>penPts.push(s2w(ev.clientX,ev.clientY)));draft.points=penPts}
  else if(draft._penStart){const w=snapPoint(raw,null);updateCandlePen(draft,w);
   hint.textContent=draft.side==='bull'
    ?'🕯️ BUY candle ban rahi hai (hari) — chhoro ge to fix ho jayegi.'
    :'🕯️ SELL candle ban rahi hai (laal) — chhoro ge to fix ho jayegi.'}
  else{const w=snapPoint(raw,null);
   if(draft.type==='candle'){draft.bodyBottom=w.y;const dw=Math.abs(raw.x-draft.x)*2;
    if(dw>18)draft.width=clamp(dw,12,130)}
   else if(draft.type==='trade'){updateTradeDraft(draft,w);
    hint.textContent=tradeMarkingHint(draft)}
   else{draft.x2=w.x;draft.y2=w.y}}
  schedule();return}
 if(mode==='move'&&snapshots){
  let dx=raw.x-dragW.x,dy=raw.y-dragW.y;
  /* Snap: pehli selected cheez ke kinare ko level/grid par magnet */
  const first=selItems().find(i=>snapshots.has(i.id));
  if(first&&snapOn){const sb=bounds(snapshots.get(first.id));
   const snapped=snapPoint({x:sb.x+dx,y:sb.y+dy},selectedIds);
   dx=snapped.x-sb.x;dy=snapped.y-sb.y;
   /* TV Chart: akeli candle hilao to apne slot area par snap hogi */
   if(tvMode&&first.type==='candle'&&snapshots.size===1){
    const snapC=snapshots.get(first.id);
    dx=snapCandleSlot(snapC.x+dx)-snapC.x}}
  snapshots.forEach((snap,id)=>{const it=items.find(i=>i.id===id);if(it)moveItem(it,snap,dx,dy)});
  const movedTrade=selItems().find(i=>i.type==='trade');
  if(movedTrade)hint.textContent=tradeMarkingHint(movedTrade);
  schedule();return}
 const s=sel();if(!s||!snapshot||mode!=='handle')return;
 const w=snapPoint(raw,selectedIds),dx=raw.x-dragW.x,dy=raw.y-dragW.y;
 if(s.type==='fib'){if(activeHandle==='p1'){s.x1=w.x;s.y1=w.y}
   else if(activeHandle==='p3'){s.x3=w.x;s.y3=w.y}else{s.x2=w.x;s.y2=w.y}}
 else if(['line','arrow','measure'].includes(s.type)){if(activeHandle==='p1'){s.x1=w.x;s.y1=w.y}else{s.x2=w.x;s.y2=w.y}}
 else if(s.type==='candle'){const m=candleM(snapshot);
  if(activeHandle==='wickTop')s.highY=Math.min(m.bodyTop,w.y);
  else if(activeHandle==='wickBot')s.lowY=Math.max(m.bodyBottom,w.y);
  else if(activeHandle==='bodyTop'){const nt=Math.min(m.bodyBottom-10,w.y);s.bodyTop=nt;s.highY=Math.min(nt,m.highY+(nt-m.bodyTop))}
  else if(activeHandle==='bodyBot'){const nb=Math.max(m.bodyTop+10,w.y);s.bodyBottom=nb;s.lowY=Math.max(nb,m.lowY+(nb-m.bodyBottom))}
  else s.width=clamp(Math.abs(raw.x-m.x)*2,12,150);}
 else if(s.type==='trade'){applyTradeHandle(s,activeHandle,w);
  hint.textContent=tradeMarkingHint(s)}
 else if(s.type==='hline'||s.type==='pool')s.y=w.y;
 else if(s.type==='zone'){if(activeHandle.includes('w'))s.x1=w.x;if(activeHandle.includes('e'))s.x2=w.x;
  if(activeHandle.includes('n'))s.y1=w.y;if(activeHandle.includes('s'))s.y2=w.y}
 else if(s.type==='image'||s.type==='voice'){const min=s.type==='voice'?90:30;
  if(activeHandle.includes('e'))s.w=Math.max(min,snapshot.w+dx);
  if(activeHandle.includes('s'))s.h=Math.max(min,snapshot.h+dy);
  if(activeHandle.includes('w')){const nw=Math.max(min,snapshot.w-dx);s.x=snapshot.x+snapshot.w-nw;s.w=nw}
  if(activeHandle.includes('n')){const nh=Math.max(min,snapshot.h-dy);s.y=snapshot.y+snapshot.h-nh;s.h=nh}}
 schedule();
});
function endPointer(e){pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
 snapGuides={x:null,y:null};
 if(mode==='crop'&&cropRect){const r=cropRect;cropRect=null;exportCrop(r)}
 if(mode==='marquee'){marquee=null;lastSelSig='';
  if(selectedIds.size>1)hint.textContent=selectedIds.size+' cheezen select — neeche Align panel se align/layer/lock karo.'}
 if(mode==='create'&&draft){
  if(draft._penStart){const done=finishCandlePen(draft);
   if(done){pushUndo();items.push(done);selectedIds=new Set([done.id]);lastSelSig='';
    if(candlePenAutoNext)nextCandlePos={x:done.x+CANDLE_SLOT,
     y:done.side==='bull'?done.bodyTop:done.bodyBottom};
    hint.textContent=(done.side==='bull'?'🕯️ BUY':'🕯️ SELL')+' candle fix ho gayi ✔ Select tool se hilao, handle se body/wick resize karo.'}
   else hint.textContent='🕯️ Candle Pen: sirf click se candle nahi banti — upar ya neeche drag karo.'}
  else{pushUndo();delete draft._entryY;
   if(draft.type==='candle'){const a=draft.bodyTop,b=draft.bodyBottom;
    if(Math.abs(b-a)<10){draft.bodyTop=a-38;draft.bodyBottom=a+16}else{draft.bodyTop=Math.min(a,b);draft.bodyBottom=Math.max(a,b)}
    const m=candleM(draft);draft.highY=m.highY;draft.lowY=m.lowY}
   if(draft.type!=='pen'||draft.points.length>1){items.push(draft);selectedIds=new Set([draft.id]);lastSelSig=''}}
  draft=null}
 if(mode==='pan'){ /* inertia: velocity pehle se track hai, loop smooth rokega */
  if(Math.hypot(panVel.x,panVel.y)<.08)panVel={x:0,y:0}}
 if(mode&&mode!=='pinch')save();
 if(pointers.size===0){mode=null;activeHandle=null;snapshot=null;snapshots=null;
  canvas.style.cursor=effTool()==='hand'?'grab':effTool()==='text'?'text':'crosshair'}
 schedule();}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('pointerleave',()=>{crosshairPos=null;schedule()});
canvas.addEventListener('wheel',e=>{e.preventDefault();
 /* TradingView jaisa: wheel = cursor par smooth zoom,
    Shift+wheel = chart left/right smooth scroll */
 if(e.shiftKey){tPanX-=e.deltaY;tPanY=panY;zoomSavePending=true;schedule();return}
 setZoom(tScale*(e.deltaY<0?1.12:.89),e.clientX,e.clientY)},{passive:false});
function setZoom(ns,cx=innerWidth/2,cy=innerHeight/2){
 /* Animated zoom — target set karo, loop cursor point pakad kar smooth le jayega */
 const w={x:(cx-tPanX)/tScale,y:(cy-tPanY)/tScale};
 tScale=clamp(ns,.2,4);tPanX=cx-w.x*tScale;tPanY=cy-w.y*tScale;zoomSavePending=true;schedule()}
$('zIn').onclick=()=>setZoom(tScale*1.22);$('zOut').onclick=()=>setZoom(tScale/1.22);
$('zReset').onclick=()=>{tPanX=0;tPanY=0;tScale=1;zoomSavePending=true;schedule()};

/* ---------- Right-click menu ---------- */
const ctxMenu=$('ctxMenu');
function hideCtx(){ctxMenu.style.display='none'}
function showCtx(x,y){const s=selItems(),multi=s.length>1,any=s.length>0;
 const locked=s.length&&s.every(i=>i.locked);
 const rows=[
  ['⧉ Duplicate','Ctrl+D',duplicate,!any],['⎘ Copy','Ctrl+C',copySel,!any],
  ['⎘ Paste','Ctrl+V',pasteSel,!clipboard.length],
  ['⇄ Reverse (Buy ↔ Sell)','',reverseSel,!any],
  ['🎯 Position Setting (TP/Entry/SL + lot)','double-click',()=>openTradeSettings(s.find(i=>i.type==='trade')),!s.some(i=>i.type==='trade')],
  ['📸 Selected PNG','',exportSelectedPNG,!any],
  ['▶/⏸ Voice play/pause','',()=>toggleVoicePlay(),!s.some(i=>i.type==='voice')],['sep'],
  ['⬆ Layer upar',']',()=>layerSel(1),!any],['⬇ Layer neeche','[',()=>layerSel(-1),!any],
  ['⏫ Sab se aage','Shift+]',()=>layerSel(1,true),!any],['⏬ Sab se peeche','Shift+[',()=>layerSel(-1,true),!any],['sep'],
  ['⇤ Left align','',()=>alignSel('left'),!multi],['⇔ Center align','',()=>alignSel('cx'),!multi],
  ['⤒ Top align','',()=>alignSel('top'),!multi],['⇕ Middle align','',()=>alignSel('cy'),!multi],['sep'],
  [locked?'🔓 Unlock':'🔒 Lock','Ctrl+L',toggleLock,!any],
  ['🗑 Delete','Del',delSel,!any]];
 ctxMenu.innerHTML='';
 rows.forEach(r=>{if(r[0]==='sep'){const d=document.createElement('div');d.className='sep';ctxMenu.appendChild(d);return}
  const b=document.createElement('button');b.disabled=r[3];
  b.innerHTML='<span>'+escHtml(r[0])+'</span>'+(r[1]?'<kbd>'+escHtml(r[1])+'</kbd>':'');
  b.onclick=()=>{hideCtx();r[2]()};ctxMenu.appendChild(b)});
 ctxMenu.style.display='block';ctxMenu.classList.remove('pop');void ctxMenu.offsetWidth;ctxMenu.classList.add('pop');
 ctxMenu.style.left=clamp(x,6,innerWidth-228)+'px';
 ctxMenu.style.top=clamp(y,6,innerHeight-ctxMenu.offsetHeight-6)+'px';}
canvas.addEventListener('contextmenu',e=>{e.preventDefault();
 const w=s2w(e.clientX,e.clientY);
 const found=[...items].reverse().find(i=>hit(i,w.x,w.y));
 if(found&&!selectedIds.has(found.id)){selectedIds=new Set([found.id]);lastSelSig='';if(found.color)syncColorUI(found.color);schedule()}
 showCtx(e.clientX,e.clientY)});
addEventListener('pointerdown',e=>{if(!ctxMenu.contains(e.target))hideCtx()});

/* ---------- Text (inline, smooth) ---------- */
function sizeTextInput(){ctx.font='700 '+textInput.style.fontSize+' "Segoe UI",sans-serif';
 textInput.style.width=clamp(ctx.measureText(textInput.value||textInput.placeholder).width+36,170,innerWidth-24)+'px'}
function openText(sx,sy,wx,wy,existing){editingId=existing?existing.id:null;
 textInput.dataset.cancel='';
 textInput.style.fontSize=clamp(17*scale,14,30)+'px';
 textInput.style.left=clamp(sx,8,innerWidth-190)+'px';
 textInput.style.top=clamp(sy-16,8,innerHeight-60)+'px';
 textInput.style.display='block';textInput.classList.remove('pop');void textInput.offsetWidth;textInput.classList.add('pop');
 textInput.value=existing?existing.text:'';
 textInput.dataset.wx=wx;textInput.dataset.wy=wy+6;sizeTextInput();
 setTimeout(()=>{textInput.focus();textInput.select()},0)}
function commitText(){if(textInput.style.display!=='block')return;
 if(textInput.dataset.cancel){textInput.style.display='none';editingId=null;return}
 const v=textInput.value.trim();
 if(editingId){const t=items.find(i=>i.id===editingId);
  if(t&&!t.locked){pushUndo();if(v){t.text=v;if(t.type==='wave')normalizeWaves()}else{items=items.filter(i=>i.id!==editingId);page().items=items;if(t.type==='wave')normalizeWaves()}}}
 else if(v){pushUndo();const el={id:uid(),type:'text',x:+textInput.dataset.wx,y:+textInput.dataset.wy,
  text:v,color,lw:thickness,opacity:opacityVal};items.push(el);selectedIds=new Set([el.id]);lastSelSig=''}
 textInput.style.display='none';editingId=null;save();schedule()}
textInput.addEventListener('input',sizeTextInput);
textInput.addEventListener('blur',()=>setTimeout(commitText,60));
textInput.addEventListener('keydown',e=>{e.stopPropagation();
 if(e.key==='Enter')commitText();
 if(e.key==='Escape'){textInput.dataset.cancel='1';textInput.style.display='none';editingId=null}});
canvas.addEventListener('dblclick',e=>{const w=s2w(e.clientX,e.clientY);
 const v=[...items].reverse().find(i=>i.type==='voice'&&hit(i,w.x,w.y));
 if(v){selectedIds=new Set([v.id]);lastSelSig='';toggleVoicePlay(v);schedule();return}
 const tr=[...items].reverse().find(i=>i.type==='trade'&&hit(i,w.x,w.y));
 if(tr){openTradeSettings(tr);return}
 const t=[...items].reverse().find(i=>['text','tag','wave'].includes(i.type)&&hit(i,w.x,w.y));
 if(t&&!t.locked){selectedIds=new Set([t.id]);lastSelSig='';if(t.color)syncColorUI(t.color);openText(e.clientX,e.clientY,t.x,t.y-6,t)}});


/* ---------- Export / import ---------- */
function download(name,href){const a=document.createElement('a');a.download=name;a.href=href;a.click()}
function downloadBlob(name,blob){const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.download=name;a.href=url;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),4000)}
/* RELIABLE: export timeout — 8 second me na ho to saaf error, latka nahi rehta */
function canvasToBlobTimeout(cv,type,quality,ms=8000){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('export timeout '+ms+'ms')),ms);
  try{cv.toBlob(b=>{clearTimeout(timer);
    if(b)resolve(b);else reject(new Error('export khaali aya'))},type,quality)}
  catch(e){clearTimeout(timer);reject(e)}})}
function renderClean(){exporting=true;draw(performance.now());exporting=false}
async function exportImage(format){
 renderClean();
 const t=document.createElement('canvas');t.width=canvas.width;t.height=canvas.height;
 const tc=t.getContext('2d');tc.fillStyle=dark?'#0f172a':'#fff';tc.fillRect(0,0,t.width,t.height);tc.drawImage(canvas,0,0);
 const base='trading-whiteboard-'+page().name.replace(/[^\w-]+/g,'_');
 try{
  if(format==='webp'){
   const blob=await canvasToBlobTimeout(t,'image/webp',0.9);
   if(blob.type!=='image/webp')throw new Error('browser WebP export support nahi karta');
   downloadBlob(base+'.webp',blob);
   hint.textContent='🖼 WebP download ho gayi ✔ ('+Math.max(1,Math.round(blob.size/1024))+' KB)';
   logEvent('info','export_webp',blob.size+' bytes');
  }else{
   const blob=await canvasToBlobTimeout(t,'image/png');
   downloadBlob(base+'.png',blob);
   logEvent('info','export_png',blob.size+' bytes');
  }
 }catch(e){
  logEvent('error','export_fail',String(e&&e.message||e));
  hint.textContent='⚠ Export nahi hua: '+String(e&&e.message||e)+' — PNG try karo.';
  if(format==='webp')exportImage('png');
 }
 schedule()}
function exportPNG(){exportImage('png')}
function exportWebP(){exportImage('webp')}
async function exportCrop(r){const x=Math.min(r.x1,r.x2),y=Math.min(r.y1,r.y2);
 const w=Math.abs(r.x2-r.x1),h=Math.abs(r.y2-r.y1);
 if(w<12||h<12){hint.textContent='✂ Crop bohat chhota tha — dobara drag karo.';schedule();return}
 renderClean();
 const dpr=Math.min(2,devicePixelRatio||1);
 const t=document.createElement('canvas');t.width=Math.round(w*dpr);t.height=Math.round(h*dpr);
 const tc=t.getContext('2d');tc.fillStyle=dark?'#0f172a':'#fff';tc.fillRect(0,0,t.width,t.height);
 tc.drawImage(canvas,x*dpr,y*dpr,w*dpr,h*dpr,0,0,t.width,t.height);
 try{const blob=await canvasToBlobTimeout(t,'image/png');
  downloadBlob('whiteboard-crop.png',blob);
  hint.textContent='✂ Crop screenshot download ho gayi ✔';logEvent('info','export_crop',blob.size+' bytes')}
 catch(e){logEvent('error','crop_fail',String(e&&e.message||e));
  hint.textContent='⚠ Crop export nahi hua: '+String(e&&e.message||e)}
 setTool('select');schedule()}
function exportJSON(){syncPage();
 const blob=new Blob([JSON.stringify({app:'TradingWhiteboardPro',version:5,
  pages:pages.map(p=>({name:p.name,items:(p.items||[]).map(ser),panX:p.panX||0,panY:p.panY||0,scale:p.scale||1})),
  pageIdx,fibDefaults,fibDefaultOpts},null,2)],{type:'application/json'});
 downloadBlob('trading-whiteboard.json',blob);logEvent('info','export_json',blob.size+' bytes')}
/* FAST: image import par compress — max 1600px, WebP (na mile to JPEG).
   Bari photo board aur autosave dono ko sust karti hai, is liye chhoti karke rakho. */
async function compressImageFile(f){
 const url=URL.createObjectURL(f);
 try{
  const img=new Image();
  await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('image parhi nahi gayi'));img.src=url});
  const maxSide=1600,scaleDown=Math.min(1,maxSide/Math.max(img.width,img.height));
  const w=Math.max(1,Math.round(img.width*scaleDown)),h=Math.max(1,Math.round(img.height*scaleDown));
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  cv.getContext('2d').drawImage(img,0,0,w,h);
  let src=cv.toDataURL('image/webp',0.82);
  if(!src.startsWith('data:image/webp'))src=cv.toDataURL('image/jpeg',0.85);
  logEvent('info','image_compress',img.width+'x'+img.height+' -> '+w+'x'+h+', file '+Math.round(f.size/1024)+'KB -> data '+Math.round(src.length*3/4/1024)+'KB');
  return{src,imgW:img.width,imgH:img.height};
 }finally{URL.revokeObjectURL(url)}}
$('fileInput').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.name.endsWith('.json')){f.text().then(txt=>{try{const r=JSON.parse(txt);syncPage();
   if(r.pages&&r.pages.length){
    pages=r.pages.map(p=>({id:uid(),name:p.name||'Page',items:restoreItems(p.items),
     panX:p.panX||0,panY:p.panY||0,scale:p.scale||1,undo:[],redo:[]}));
    pageIdx=clamp(r.pageIdx||0,0,pages.length-1);
   }else{ /* purana v4 JSON */
    pages=[{id:uid(),name:'Page 1',items:restoreItems(r.items),panX:r.panX||0,panY:r.panY||0,scale:r.scale||1,undo:[],redo:[]}];
    pageIdx=0;}
   if(r.fibDefaults)fibDefaults={retr:sanitizeLevels(r.fibDefaults.retr,'retr'),trend:sanitizeLevels(r.fibDefaults.trend,'trend')};
   if(r.fibDefaultOpts)fibDefaultOpts={retr:{...fibDefaultOpts.retr,...r.fibDefaultOpts.retr},trend:{...fibDefaultOpts.trend,...r.fibDefaultOpts.trend}};
   loadPage();fibPanelKey='';save();hint.textContent='Board load ho gaya ✔ ('+pages.length+' page)'}
  catch(err){alert('JSON file theek nahi hai')}});return}
 compressImageFile(f).then(({src,imgW,imgH})=>{
  const img=new Image();img.onload=()=>{pushUndo();
   const c=s2w(innerWidth/2,innerHeight/2),w=Math.min(380,imgW),h=w/imgW*imgH;
   const el={id:uid(),type:'image',img,_src:src,x:c.x-w/2,y:c.y-h/2,w,h,opacity:opacityVal};
   items.push(el);selectedIds=new Set([el.id]);lastSelSig='';setTool('select');save();schedule();
   hint.textContent='🖼 Image lag gayi (compress karke rakhi hai taake board sust na ho) ✔'};
  img.src=src;
 }).catch(err=>{logEvent('error','image_import_fail',String(err&&err.message||err));
  hint.textContent='⚠ Image nahi lagi: '+String(err&&err.message||err)});});


/* ============================================================
   Naye features (Rayyan, 26 Dec): Auto Next, Selected PNG,
   Template Step Play, Split Compare, Price Scale, Mere
   Templates, Share Link, Voice Note.
   ============================================================ */
function syncFeatureUI(){
 if(autoNextBtn){autoNextBtn.textContent=candlePenAutoNext?'⏭ Auto Next ON':'⏭ Auto Next OFF';
  autoNextBtn.classList.toggle('active',candlePenAutoNext)}
 if(splitBtn){splitBtn.textContent=splitOn?'◧ Split Compare ON':'◧ Split Compare OFF';
  splitBtn.classList.toggle('active',splitOn)}
 if(priceScaleBtn){priceScaleBtn.textContent=priceScaleOn?'💲 Price Scale ON':'💲 Price Scale OFF';
  priceScaleBtn.classList.toggle('active',priceScaleOn)}
 if(tvBtn){tvBtn.textContent=tvMode?'📈 TV Chart ON':'📈 TV Chart OFF';
  tvBtn.classList.toggle('active',tvMode)}
 if(autoDetectBtn){autoDetectBtn.textContent=autoDetectOn?'🤖 Auto Detect ON':'🤖 Auto Detect OFF';
  autoDetectBtn.classList.toggle('active',autoDetectOn)}
 if(qtyInp)qtyInp.value=tradeQty;
 if(priceBaseInp)priceBaseInp.value=priceBase;
 if(priceUnitInp)priceUnitInp.value=dollarsPerUnit;
 document.body.classList.toggle('splitOn',splitOn);
 if(voiceBtn&&!voiceRecorder)voiceBtn.textContent='🎙 Voice Note'}
function setAutoNext(v){candlePenAutoNext=!!v;
 if(!candlePenAutoNext)nextCandlePos=null;
 else if(!nextCandlePos){const cs=items.filter(i=>i.type==='candle');
  if(cs.length){const last=cs[cs.length-1];
   nextCandlePos={x:last.x+CANDLE_SLOT,y:last.side==='bull'?last.bodyTop:last.bodyBottom}}}
 syncFeatureUI();save();schedule();
 hint.textContent=candlePenAutoNext
  ?'⏭ Auto Next ON — Candle Pen ki agli candle dashed Next nishan wali jagah se khud shuru hogi.'
  :'⏭ Auto Next OFF — Candle Pen jahan drag karo wahi se shuru hogi.'}
function drawNextCandleMarker(){
 if(!candlePenAutoNext||!nextCandlePos||tool!=='candlepen')return;
 const x=nextCandlePos.x*scale+panX,y=nextCandlePos.y*scale+panY;
 ctx.save();ctx.strokeStyle='#f59e0b';ctx.lineWidth=2;ctx.setLineDash([6,4]);
 ctx.strokeRect(x-15*scale,y-42*scale,30*scale,84*scale);ctx.setLineDash([]);
 ctx.fillStyle='#f59e0b';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
 ctx.font='bold 12px "Segoe UI",sans-serif';ctx.textAlign='center';
 ctx.fillText('Next',x,y-48*scale);ctx.restore()}

/* ---------- 📸 Selected PNG (sirf selected hissa) ---------- */
function unionBounds(list){
 if(!list||!list.length)return null;
 let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;
 list.forEach(it=>{const b=bounds(it);
  x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);
  x2=Math.max(x2,b.x+b.w);y2=Math.max(y2,b.y+b.h)});
 return{x:x1,y:y1,w:Math.max(10,x2-x1),h:Math.max(10,y2-y1)}}
function renderItemsCanvas(list,pad=26){
 const b=unionBounds(list);if(!b)return null;
 const factor=Math.min(2,2400/Math.max(b.w+pad*2,b.h+pad*2,1));
 const cv=document.createElement('canvas');
 cv.width=Math.max(20,Math.round((b.w+pad*2)*factor));
 cv.height=Math.max(20,Math.round((b.h+pad*2)*factor));
 const mainCtx=ctx,savedItems=items,savedView=viewRect,
  savedExporting=exporting,savedSel=selectedIds,
  savedChaseContext=chaseContextItems;
 try{
  ctx=cv.getContext('2d');items=list;chaseContextItems=savedItems;
  viewRect=null;suppressPlayFilter=true;
  exporting=true;selectedIds=new Set();
  ctx.fillStyle=dark?'#0f172a':'#ffffff';ctx.fillRect(0,0,cv.width,cv.height);
  if(gridOn){ctx.fillStyle=dark?'#334155':'#cbd5e1';ctx.beginPath();
   const step=26*factor;
   for(let x=step/2;x<cv.width;x+=step)
    for(let y=step/2;y<cv.height;y+=step){
     ctx.moveTo(x+1.3,y);ctx.arc(x,y,1.3,0,Math.PI*2)}
   ctx.fill()}
  ctx.save();ctx.scale(factor,factor);
  ctx.translate(pad-b.x,pad-b.y);
  drawWaveLines();
  list.forEach(it=>drawItem(it,performance.now()));
  ctx.restore();
 }finally{
  ctx=mainCtx;items=savedItems;chaseContextItems=savedChaseContext;
  viewRect=savedView;suppressPlayFilter=false;
  exporting=savedExporting;selectedIds=savedSel}
 return cv}
async function exportSelectedPNG(){
 const s=selItems();
 if(!s.length){hint.textContent='📸 Selected PNG: pehle kuch select karo, phir ye button dabao.';return}
 const cv=renderItemsCanvas(s,26);
 if(!cv){hint.textContent='📸 Selected PNG nahi bani — selection khaali hai.';return}
 try{const blob=await canvasToBlobTimeout(cv,'image/png');
  downloadBlob('whiteboard-selected.png',blob);
  hint.textContent='📸 Selected PNG download ho gayi ✔ ('+s.length+' cheez'+(s.length>1?'en':'')+')';
  logEvent('info','export_selected_png',blob.size+' bytes, '+s.length+' items')}
 catch(e){logEvent('error','selected_png_fail',String(e&&e.message||e));
  hint.textContent='⚠ Selected PNG nahi bani: '+String(e&&e.message||e)}
 schedule()}

/* ---------- ▶ Template Step Play (candle ek ek) ---------- */
function playItemKey(it){
 const t=it.text||'';
 if(it.type==='tag'&&/^[A-Z][A-Z +\-—\/]{4,}$/.test(t))return -1e9; /* title pehle */
 if(it.type==='tag'&&it.fs===13&&t.length>=24)return 1e9; /* detail aakhir me */
 const b=bounds(it);return b.x+b.w/2}
function buildPlaySteps(list){
 const sorted=(list||[]).slice().sort((a,b)=>
  playItemKey(a)-playItemKey(b)||
  ((a.type==='volbar')-(b.type==='volbar')));
 const steps=[];
 sorted.forEach(it=>{const k=playItemKey(it),last=steps[steps.length-1];
  if(last&&Math.abs(k-last.key)<=24&&Math.abs(k)<1e8)last.ids.push(it.id);
  else steps.push({key:k,ids:[it.id]})});
 return steps}
function renderPlayBar(){
 const bar=$('playBar');if(!bar)return;
 if(!playState){bar.classList.remove('show');bar.innerHTML='';return}
 bar.classList.add('show');bar.innerHTML='';
 const mk=(lab,fn,title)=>{const b=document.createElement('button');
  b.className='btn';b.textContent=lab;b.title=title;b.onclick=fn;bar.appendChild(b);return b};
 mk('⏮ Prev',()=>setPlayStep(playState.idx-1),'Pichla step (←)');
 mk(playState.playing?'⏸ Pause':'▶ Play',togglePlayPause,'Play / Pause');
 mk('Next ⏭',()=>setPlayStep(playState.idx+1),'Agla step (→)');
 const prog=document.createElement('span');prog.id='playProgress';
 prog.textContent='Step '+playState.idx+' / '+playState.steps.length;
 bar.appendChild(prog);
 mk('✕ Band',stopTemplatePlay,'Step Play band karo (Esc)')}
function setPlayStep(n){
 if(!playState)return;
 playState.idx=clamp(n,0,playState.steps.length);
 playState.revealed=new Set(
  playState.steps.slice(0,playState.idx).flatMap(s=>s.ids));
 if(playState.idx>=playState.steps.length)pauseTemplatePlay();
 renderPlayBar();schedule()}
function pauseTemplatePlay(){
 if(playState){playState.playing=false;
  if(playState.timer)clearInterval(playState.timer);
  playState.timer=null;renderPlayBar()}}
function togglePlayPause(){
 if(!playState)return;
 if(playState.playing){pauseTemplatePlay();return}
 if(playState.idx>=playState.steps.length)playState.idx=0;
 playState.playing=true;
 playState.timer=setInterval(()=>{
  if(!playState){return}
  if(playState.idx>=playState.steps.length){pauseTemplatePlay();return}
  setPlayStep(playState.idx+1)},950);
 renderPlayBar();schedule()}
function startTemplatePlay(autoplay){
 if(!items.length){
  hint.textContent='▶ Step Play: pehle Template lagao ya board par kuch banao, phir Step Play dabao.';return}
 stopTemplatePlay();
 playState={steps:buildPlaySteps(items),idx:0,revealed:new Set(),
  playing:false,timer:null};
 selectedIds.clear();lastSelSig='';
 setPlayStep(0);
 hint.textContent='▶ Step Play: candle ek ek karke ayegi — Play/Pause, Prev, Next neeche hai. Esc = band.';
 if(autoplay)togglePlayPause();
 schedule()}
function stopTemplatePlay(){
 if(playState&&playState.timer)clearInterval(playState.timer);
 playState=null;renderPlayBar();schedule()}

/* ---------- ◧ Split Compare (buy/sell side by side) ---------- */
function setSplit(v){splitOn=!!v;compareCacheKey='';
 syncFeatureUI();save();schedule();
 hint.textContent=splitOn
  ?'◧ Split Compare ON — left tumhara board (editing yahi), right '+
   (pages.length>1?'doosra page':'Reverse mirror (buy ka sell / sell ka buy)')+' sirf compare ke liye.'
  :'◧ Split Compare OFF — poora board wapas ek hi hai.'}
function compareSource(){
 if(pages.length>1){
  const p=pages[(pageIdx+1)%pages.length];
  return{list:p.items||[],label:'Compare: '+p.name+' (right — sirf dekhna)'}}
 /* Fingerprint me audio/image data nahi — warna har frame
    bari string banti aur board sust hota. Geometry/text/rang
    badle to mirror khud refresh ho jata hai. */
 const key=JSON.stringify(items.map(it=>{
  const{audio,_src,img,...rest}=ser(it);return rest}));
 if(key!==compareCacheKey){compareCacheKey=key;
  compareItemsCache=restoreItems(JSON.parse(key));
  reverseItems(compareItemsCache)}
 return{list:compareItemsCache,
  label:'Compare: Reverse mirror — buy ka sell / sell ka buy (right — sirf dekhna)'}}
function drawCompare(now){
 const cv=$('compareCanvas');if(!cv||!splitOn)return;
 const dpr=Math.min(2,devicePixelRatio||1);
 const w=Math.floor(innerWidth/2),h=innerHeight;
 if(cv.width!==w*dpr||cv.height!==h*dpr){cv.width=w*dpr;cv.height=h*dpr}
 const src=compareSource();
 const lab=$('compareLabel');if(lab)lab.textContent=src.label;
 const mainCtx=ctx,savedItems=items,savedView=viewRect,
  savedExporting=exporting,savedSel=selectedIds;
 try{
  ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle=dark?'#0f172a':'#ffffff';ctx.fillRect(0,0,w,h);
  if(gridOn){ctx.fillStyle=dark?'#334155':'#cbd5e1';ctx.beginPath();
   for(let x=13;x<w;x+=26)for(let y=13;y<h;y+=26){
    ctx.moveTo(x+1.3,y);ctx.arc(x,y,1.3,0,Math.PI*2)}
   ctx.fill()}
  const list=src.list.filter(it=>!(it.vol&&!volumeOn));
  const b=unionBounds(list);
  if(!b){ctx.fillStyle=dark?'#94a3b8':'#64748b';
   ctx.font='bold 15px "Segoe UI",sans-serif';ctx.textAlign='center';
   ctx.fillText('Compare board khaali hai',w/2,h/2);ctx.textAlign='left';return}
  const pad=46,fit=Math.min((w-pad*2)/Math.max(10,b.w),
   (h-190)/Math.max(10,b.h),1.6);
  const ox=(w-b.w*fit)/2-b.x*fit,oy=(h-b.h*fit)/2+34-b.y*fit;
  items=list;viewRect=null;exporting=true;selectedIds=new Set();suppressPlayFilter=true;
  ctx.save();ctx.translate(ox,oy);ctx.scale(fit,fit);
  drawWaveLines();
  list.forEach(it=>drawItem(it,now));
  ctx.restore();
 }finally{
  ctx=mainCtx;items=savedItems;viewRect=savedView;suppressPlayFilter=false;
  exporting=savedExporting;selectedIds=savedSel}}

/* ---------- 📈 TV Chart mode (TradingView jaisa) ----------
   Crosshair dashed lines + right price label, neeche time scale,
   har candle ka apna slot area (52 units), position tool ke
   Stop/Target amount + RR real time. Band karne par purana
   saaf whiteboard wapas — koi item nahi badalta. */
function setTvMode(v){tvMode=!!v;if(!tvMode)crosshairPos=null;
 syncFeatureUI();save();schedule();
 hint.textContent=tvMode
  ?'📈 TV Chart ON — crosshair dashed lines, right price scale, neeche time scale, har candle ka apna slot area. Wheel zoom, Shift+wheel left/right scroll.'
  :'📈 TV Chart OFF — purana saaf whiteboard wapas.'}
function tradeInfo(it){
 const long=it.tp<it.entry;
 const qty=clamp(+it.qty||tradeQty||.01,.01,100);
 const entryPrice=priceAtY(it.entry),tpPrice=priceAtY(it.tp),
  slPrice=priceAtY(it.sl);
 const reward=Math.abs(tpPrice-entryPrice),
  risk=Math.abs(entryPrice-slPrice);
 /* Gold: 1 lot = 100 oz, is liye amount = price move x qty x 100 */
 return{long,qty,entryPrice,tpPrice,slPrice,reward,risk,
  rr:risk>0?reward/risk:0,
  targetAmount:reward*qty*100,stopAmount:-risk*qty*100}}
function makeTradeDraft(base,w){
 return{...base,type:'trade',x1:w.x,x2:w.x+300,entry:w.y,
  tp:w.y-90,sl:w.y+60,qty:tradeQty,color:'#2563eb',_entryY:w.y}}
function updateTradeDraft(draft,w){
 /* Entry se upar drag = LONG Target wahan, neeche drag = SHORT.
    Stop doosri taraf reward ke hisaab se (RR takreeban 1.5),
    baad me teeno handles alag drag karke badlo. */
 const entry=draft._entryY;
 draft.entry=entry;
 draft.x2=Math.max(draft.x1+120,w.x);
 const dy=w.y-entry;
 if(dy<=0){const reward=Math.max(24,-dy);
  draft.tp=entry-reward;draft.sl=entry+reward/1.5}
 else{const reward=Math.max(24,dy);
  draft.tp=entry+reward;draft.sl=entry-reward/1.5}
 return draft}
function applyTradeHandle(it,handle,w){
 /* Entry/Stop/Target alag drag, lekin tartib kabhi nahi tootegi:
    LONG me Target upar, Entry beech, Stop neeche (SHORT ulta).
    Is liye RR/amount hamesha sahi hisaab deta hai. */
 const x1=Math.min(it.x1,it.x2),x2=Math.max(it.x1,it.x2);
 const long=it.tp<it.entry,gap=4;
 if(handle==='x1')it.x1=Math.min(w.x,x2-60);
 else if(handle==='x2w'||handle==='x2')it.x2=Math.max(w.x,x1+60);
 else if(handle==='tp')it.tp=long?Math.min(w.y,it.entry-gap)
  :Math.max(w.y,it.entry+gap);
 else if(handle==='sl')it.sl=long?Math.max(w.y,it.entry+gap)
  :Math.min(w.y,it.entry-gap);
 else if(handle==='entry'){
  const lo=Math.min(it.tp,it.sl)+gap,hi=Math.max(it.tp,it.sl)-gap;
  it.entry=clamp(w.y,lo,hi)}
 return it}
/* ---------- ⚙ Position Setting (double-click) ----------
   Position par double-click karo to setting khulti hai: TP,
   Entry aur SL ki custom price aur lot size apne hisaab se
   rakho. Profit, loss aur RR likhte hi live hisaab ata hai.
   Galat tartib ho (LONG me TP > Entry > SL nahi, SHORT me
   TP < Entry < SL nahi) to warning ati hai aur Save band
   rehta hai — galat position save nahi hoti. Save par ek
   Undo step banta hai, Cancel par kuch nahi badalta.
   Gold hisaab wahi hai: 1 lot = 100 oz. */
function tradeSettingsCalc(long,entry,tp,sl,qty){
 const q=+qty;
 const calc={long:!!long,entry:+entry,tp:+tp,sl:+sl,qty:q,
  reward:long?tp-entry:entry-tp,risk:long?entry-sl:sl-entry,
  rr:0,targetAmount:0,stopAmount:0,valid:false,error:''};
 if(![calc.entry,calc.tp,calc.sl,q].every(isFinite)){
  calc.error='⚠ Saari price aur lot size number me likho.';return calc}
 if(calc.entry<=0||calc.tp<=0||calc.sl<=0){
  calc.error='⚠ Price zero se bari honi chahiye.';return calc}
 if(q<.01||q>100){
  calc.error='⚠ Lot size 0.01 se 100 ke darmiyan rakho.';return calc}
 if(calc.reward<=0||calc.risk<=0){
  calc.error=long
   ?'⚠ LONG tartib galat hai: TP > Entry > SL hona chahiye. Save nahi hoga.'
   :'⚠ SHORT tartib galat hai: TP < Entry < SL hona chahiye. Save nahi hoga.';
  return calc}
 const minGap=4*Math.max(.001,dollarsPerUnit);
 if(calc.reward<minGap||calc.risk<minGap){
  calc.error='⚠ TP/SL Entry se bohat qareeb hai — kam az kam $'+
   minGap.toFixed(2)+' ka faasla rakho. Save nahi hoga.';return calc}
 calc.rr=calc.reward/calc.risk;
 calc.targetAmount=calc.reward*q*100;
 calc.stopAmount=-calc.risk*q*100;
 calc.valid=true;return calc}
function applyTradeSettings(it,long,entry,tp,sl,qty){
 const calc=tradeSettingsCalc(long,entry,tp,sl,qty);
 if(!calc.valid||!it||it.locked)return calc;
 pushUndo();
 it.entry=yAtPrice(calc.entry);it.tp=yAtPrice(calc.tp);
 it.sl=yAtPrice(calc.sl);it.qty=calc.qty;
 tradeQty=calc.qty;if(qtyInp)qtyInp.value=calc.qty;
 save();schedule();return calc}
function closeTradeSettings(){
 tradePanelId=null;
 const panel=$('tradePanel');if(panel)panel.classList.remove('show')}
function openTradeSettings(it){
 it=it||selItems().find(i=>i.type==='trade');
 if(!it){hint.textContent='🎯 Position Setting: pehle position select karo, ya position par double-click karo.';return null}
 if(it.locked){hint.textContent='🔒 Position locked hai — setting nahi khulegi. Pehle Ctrl+L ya right-click se unlock karo.';return null}
 selectedIds=new Set([it.id]);lastSelSig='';
 if(it.color)syncColorUI(it.color);
 tradePanelId=it.id;renderTradePanel(it);schedule();return it}
function renderTradePanel(it){
 const panel=$('tradePanel');if(!panel||!it)return;
 const info=tradeInfo(it);let long=info.long;
 panel.innerHTML='';
 const h=document.createElement('h3');
 h.innerHTML='<span>🎯 Position Setting</span>';
 const close=document.createElement('button');close.className='closeBtn';
 close.textContent='✕';close.title='Setting band karo (Cancel)';
 close.onclick=closeTradeSettings;h.appendChild(close);panel.appendChild(h);
 const sub=document.createElement('div');sub.className='sub';
 sub.textContent='TP, Entry aur SL ki custom price aur lot size rakho — profit, loss aur RR live hisaab ayega. Save dabane par hi board par lagega (Undo se wapas bhi hoga). Gold: 1 lot = 100 oz.';
 panel.appendChild(sub);
 const dirRow=document.createElement('div');dirRow.className='dirRow';
 const longBtn=document.createElement('button');
 longBtn.className='dirBtn long';longBtn.textContent='▲ LONG (Buy)';
 const shortBtn=document.createElement('button');
 shortBtn.className='dirBtn short';shortBtn.textContent='▼ SHORT (Sell)';
 dirRow.append(longBtn,shortBtn);panel.appendChild(dirRow);
 const mkField=(id,label,cls,value,step)=>{
  const row=document.createElement('div');row.className='fld';
  const lab=document.createElement('label');lab.className=cls;
  lab.textContent=label;lab.htmlFor=id;
  const inp=document.createElement('input');inp.type='number';
  inp.id=id;inp.step=step;inp.value=value;
  row.append(lab,inp);panel.appendChild(row);return inp};
 const tpInp=mkField('tradeTpInp','TP price','tp',info.tpPrice.toFixed(2),'0.01');
 const entryInp=mkField('tradeEntryInp','Entry price','entry',info.entryPrice.toFixed(2),'0.01');
 const slInp=mkField('tradeSlInp','SL price','sl',info.slPrice.toFixed(2),'0.01');
 const qtyField=mkField('tradeQtyInp','Lot size (Qty)','qty',info.qty,'0.01');
 qtyField.min='0.01';qtyField.max='100';
 const calcBox=document.createElement('div');calcBox.className='calc';
 calcBox.id='tradeCalcSummary';panel.appendChild(calcBox);
 const warn=document.createElement('div');warn.className='warn';
 warn.id='tradeCalcWarn';panel.appendChild(warn);
 const btnRow=document.createElement('div');btnRow.className='btnRow';
 const saveBtn=document.createElement('button');
 saveBtn.className='btn primary';saveBtn.id='tradeSaveBtn';
 saveBtn.textContent='✔ Save';
 const cancelBtn=document.createElement('button');
 cancelBtn.className='btn';cancelBtn.textContent='Cancel';
 cancelBtn.onclick=()=>{closeTradeSettings();
  hint.textContent='🎯 Position Setting cancel — kuch nahi badla.'};
 btnRow.append(saveBtn,cancelBtn);panel.appendChild(btnRow);
 const readCalc=()=>tradeSettingsCalc(long,+entryInp.value,
  +tpInp.value,+slInp.value,+qtyField.value);
 const update=()=>{
  longBtn.classList.toggle('active',long);
  shortBtn.classList.toggle('active',!long);
  const c=readCalc();
  if(c.valid){
   calcBox.innerHTML=(long?'▲ LONG':'▼ SHORT')+
    ' • Lot '+c.qty+'<br><span class="profit">TP profit +$'+
    c.targetAmount.toFixed(2)+'</span> ('+c.reward.toFixed(2)+
    ' price move)<br><span class="loss">SL loss -$'+
    Math.abs(c.stopAmount).toFixed(2)+'</span> ('+
    c.risk.toFixed(2)+' price move)<br>RR 1:'+c.rr.toFixed(2);
   warn.textContent='';warn.classList.remove('show');
   saveBtn.disabled=false;
  }else{
   calcBox.innerHTML=(long?'▲ LONG':'▼ SHORT')+
    '<br>Profit / loss / RR ke liye sahi tartib rakho.';
   warn.textContent=c.error;warn.classList.add('show');
   saveBtn.disabled=true}
  return c};
 const setDirection=v=>{
  if(long===v){update();return}
  /* Direction badlo to TP/SL Entry ke doosri taraf mirror ho
     jayenge, taake tartib sahi rahe aur faaslay waisay rahen */
  const entry=+entryInp.value,tp=+tpInp.value,sl=+slInp.value;
  if([entry,tp,sl].every(isFinite)){
   tpInp.value=(2*entry-tp).toFixed(2);
   slInp.value=(2*entry-sl).toFixed(2)}
  long=v;update()};
 longBtn.onclick=()=>setDirection(true);
 shortBtn.onclick=()=>setDirection(false);
 [tpInp,entryInp,slInp,qtyField].forEach(inp=>{
  inp.oninput=update;
  inp.addEventListener('keydown',e=>{
   if(e.key==='Enter'){e.preventDefault();e.stopPropagation();
    if(!saveBtn.disabled)saveBtn.click()}
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();
    closeTradeSettings()}})});
 saveBtn.onclick=()=>{
  const target=items.find(i=>i.id===tradePanelId);
  if(!target){closeTradeSettings();
   hint.textContent='🎯 Wo position board par nahi rahi — setting band kar di.';return}
  if(target.locked){hint.textContent='🔒 Position locked hai — Save nahi hua. Pehle unlock karo.';return}
  const c=applyTradeSettings(target,long,+entryInp.value,
   +tpInp.value,+slInp.value,+qtyField.value);
  if(!c.valid){warn.textContent=c.error;warn.classList.add('show');
   saveBtn.disabled=true;return}
  closeTradeSettings();
  hint.textContent='🎯 Position Setting save ho gayi ✔ '+
   (c.long?'LONG':'SHORT')+' Entry '+c.entry.toFixed(2)+
   ' • TP '+c.tp.toFixed(2)+' (+$'+c.targetAmount.toFixed(2)+
   ') • SL '+c.sl.toFixed(2)+' (-$'+
   Math.abs(c.stopAmount).toFixed(2)+') • Lot '+c.qty+
   ' • RR 1:'+c.rr.toFixed(2)+' — Undo se wapas hoga.'};
 update();
 panel.classList.add('show');
 setTimeout(()=>{entryInp.focus();if(entryInp.select)entryInp.select()},0)}

/* ---------- 🎯 Position TP/SL real-time marking ----------
   TradingView video jaisa: HAR position par NORMAL haalat me bhi
   hamesha marking dikhti hai — select karna lazmi nahi. Teeno
   level ki rang wali dashed line poori chart width par, right
   price scale par usi rang ka price label, aur scale se pehle
   amount/RR label. Drag ke har frame me price, amount aur RR
   live badalta hai; select par sirf handles/outline extra ate
   hain. Crosshair halki grey hai, marking moti rang wali — dono
   alag saaf pehchane jate hain. Export me bhi labels ate hain;
   Step Play me sirf revealed position ki marking ati hai. */
function tradeChaseShade(it,list){
 /* TradingView long/short position usool (support doc research):
    PnL sirf tool AREA ke andar wali bars se banta hai. Is liye
    candle ka center box ke x1..x2 ke andar hona lazmi hai —
    bahar wali candle aadha slot qareeb ho tab bhi chase nahi
    hogi. Box resize karne par andar wali candles badal jati hain.
    Tartib: pehle kisi andar wali candle ki range Entry ko chhue
    (position open), phir TP ya SL pehle hit ho to Closed PnL
    wahi ruk jata hai, warna aakhri andar wali candle ke close
    par Open PnL. Entry kabhi hit na ho to dark chase nahi. */
 const x1=Math.min(it.x1,it.x2),x2=Math.max(it.x1,it.x2);
 const candles=(list||[]).filter(c=>c&&c.type==='candle'&&!c.vol&&
  c.x>=x1&&c.x<=x2).sort((a,b)=>a.x-b.x);
 if(!candles.length)return null;
 const info=tradeInfo(it);
 let entered=false,last=null,lastM=null,closed=null;
 for(const candle of candles){
  const m=candleM(candle);
  const openY=candle.side==='bull'?m.bodyBottom:m.bodyTop;
  const closeRawY=candle.side==='bull'?m.bodyTop:m.bodyBottom;
  if(!entered){
   if(m.highY<=it.entry&&m.lowY>=it.entry)entered=true;
   else continue}
  last=candle;lastM=m;
  const tpHit=info.long?m.highY<=it.tp:m.lowY>=it.tp;
  const slHit=info.long?m.lowY>=it.sl:m.highY<=it.sl;
  if(tpHit||slHit){
   /* Ek hi candle me dono hit hon to asal tartib candle data se
      maloom nahi; open se qareebi level pehle mana jata hai. */
   const key=tpHit&&slHit
    ?(Math.abs(openY-it.tp)<=Math.abs(openY-it.sl)?'tp':'sl')
    :(tpHit?'tp':'sl');
   closed={candle,m,key,y:key==='tp'?it.tp:it.sl};
   break}
}
 if(!entered||!last)return null;
 const candle=closed?closed.candle:last;
 const m=closed?closed.m:lastM;
 const rawCloseY=closed?closed.y
  :(candle.side==='bull'?m.bodyTop:m.bodyBottom);
 const closeY=clamp(rawCloseY,Math.min(it.tp,it.sl),
  Math.max(it.tp,it.sl));
 const closePrice=priceAtY(closeY);
 /* Andar wala BOLD dark rang hisse ke mutabiq: close TP wale
    green hisse me ho to bold green, SL wale red hisse me ho to
    bold red — LONG/SHORT dono me yahi usool hai. */
 const region=(info.long?closeY<it.entry:closeY>it.entry)?'tp':'sl';
 const profit=region==='tp';
 const amount=(info.long?closePrice-info.entryPrice
  :info.entryPrice-closePrice)*info.qty*100;
 const top=Math.min(it.entry,closeY),bottom=Math.max(it.entry,closeY);
 return{candle,rawCloseY,closeY,closePrice,profit,region,amount,
  status:closed?'Closed PnL':'Open PnL',closed:!!closed,
  closedKey:closed?closed.key:null,insideCount:candles.length,
  fill:region==='tp'?'rgba(5,150,105,.62)':'rgba(220,38,38,.62)',
  lineColor:region==='tp'?'#047857':'#b91c1c',
  x1,x2:Math.min(x2,m.x+m.width/2),top,bottom,
  height:bottom-top}}
function tradeMarkingRows(it){
 const info=tradeInfo(it);
 const activeKey=draft===it?'tp'
  :(mode==='handle'&&['tp','entry','sl'].includes(activeHandle)
   ?activeHandle:(mode==='move'&&selectedIds.has(it.id)?'entry':null));
 return[
  {key:'tp',name:'TP',y:it.tp,price:info.tpPrice,color:'#059669',
   amountText:'TP +$'+info.targetAmount.toFixed(2),
   compactText:'TP +$'+info.targetAmount.toFixed(2),
   active:activeKey==='tp'},
  {key:'entry',name:'ENTRY',y:it.entry,price:info.entryPrice,
   color:'#2563eb',
   amountText:'ENTRY · RR 1:'+info.rr.toFixed(2)+' · Qty '+info.qty,
   compactText:'ENTRY RR 1:'+info.rr.toFixed(2),
   active:activeKey==='entry'},
  {key:'sl',name:'SL',y:it.sl,price:info.slPrice,color:'#dc2626',
   amountText:'SL -$'+Math.abs(info.stopAmount).toFixed(2),
   compactText:'SL -$'+Math.abs(info.stopAmount).toFixed(2),
   active:activeKey==='sl'}]}
function tradeMarkingHint(it){
 const info=tradeInfo(it);
 return '🎯 '+(info.long?'LONG':'SHORT')+' marking: TP '+
  info.tpPrice.toFixed(2)+' (+$'+info.targetAmount.toFixed(2)+
  ') • Entry '+info.entryPrice.toFixed(2)+' • SL '+
  info.slPrice.toFixed(2)+' (-$'+Math.abs(info.stopAmount).toFixed(2)+
  ') • RR 1:'+info.rr.toFixed(2)}
function activeTradeMarkingItems(){
 /* Rayyan: normal bhi aisa hi show ho. Is liye selection, TV mode
    ya drag shart nahi — board ki har position hamesha marking
    degi. Draft bhi shamil hai; Step Play me sirf revealed wali. */
 const visible=playState&&!suppressPlayFilter
  ?items.filter(i=>playState.revealed.has(i.id)):items;
 const trades=visible.filter(i=>i.type==='trade');
 if(draft&&draft.type==='trade'&&!trades.includes(draft))
  trades.push(draft);
 return trades}
function drawTradeMarkings(){
 const trades=activeTradeMarkingItems();
 if(!trades.length)return 0;
 const edge=splitOn?innerWidth/2:innerWidth;
 const priceW=82,chartW=Math.max(120,edge-priceW),
  chartH=Math.max(80,innerHeight-(tvMode?30:0));
 const rows=[];
 trades.forEach(it=>tradeMarkingRows(it).forEach(r=>
  rows.push({...r,sy:r.y*scale+panY})));
 const visible=rows.filter(r=>r.sy>=-24&&r.sy<=chartH+24);
 if(!visible.length)return 0;
 /* Labels takrayen nahi: qareebi TP/Entry/SL hon to price aur
    amount pill thoda upar/neeche stagger, line asal jagah par hi */
 const sorted=visible.slice().sort((a,b)=>a.sy-b.sy);
 sorted.forEach((r,i)=>{
  r.labelY=clamp(r.sy,14,chartH-14);
  if(i)r.labelY=Math.max(r.labelY,sorted[i-1].labelY+25)});
 for(let i=sorted.length-1;i>=0;i--){
  sorted[i].labelY=Math.min(sorted[i].labelY,
   chartH-14-(sorted.length-1-i)*25);
  if(i<sorted.length-1)sorted[i].labelY=Math.min(
   sorted[i].labelY,sorted[i+1].labelY-25)}
 ctx.save();
 visible.forEach(r=>{
  /* Poori chart width par rang wali dashed marking line */
  ctx.save();
  ctx.globalAlpha=r.active?1:.9;
  ctx.strokeStyle=r.color;ctx.lineWidth=r.active?2.4:1.6;
  ctx.setLineDash(r.key==='entry'?[11,5]:[8,5]);
  ctx.shadowColor=rgba(r.color,.45);
  ctx.shadowBlur=r.active?7:3;
  ctx.beginPath();ctx.moveTo(0,r.sy);ctx.lineTo(chartW,r.sy);
  ctx.stroke();ctx.restore();
  /* Label stagger hua ho to chhoti connector line asal level tak */
  if(Math.abs(r.labelY-r.sy)>2){
   ctx.save();ctx.strokeStyle=r.color;ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(chartW-3,r.sy);
   ctx.lineTo(chartW-3,r.labelY);ctx.stroke();ctx.restore()}
  /* Amount/RR pill — right scale se bilkul pehle, line ke saath */
  ctx.font='bold 12px "Segoe UI",sans-serif';
  let amountText=r.amountText;
  let amountW=ctx.measureText(amountText).width+18;
  if(amountW>chartW-16){
   amountText=r.compactText;
   amountW=ctx.measureText(amountText).width+18}
  const amountX=Math.max(8,chartW-8-amountW);
  ctx.beginPath();
  ctx.roundRect(amountX,r.labelY-11,amountW,22,5);
  ctx.fillStyle=r.active?r.color
   :(dark?'rgba(15,23,42,.92)':'rgba(255,255,255,.94)');
  ctx.fill();ctx.strokeStyle=r.color;ctx.lineWidth=r.active?2:1.4;
  ctx.stroke();
  ctx.fillStyle=r.active?'#ffffff':r.color;
  ctx.textAlign='center';
  ctx.fillText(amountText,amountX+amountW/2,r.labelY+4);
  /* Right price scale par usi rang ka price label */
  ctx.beginPath();
  ctx.roundRect(chartW+2,r.labelY-11,priceW-6,22,4);
  ctx.fillStyle=r.color;ctx.fill();
  if(r.active){ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke()}
  ctx.fillStyle='#ffffff';ctx.textAlign='center';
  ctx.font='bold 12px "Segoe UI",sans-serif';
  ctx.fillText(r.price.toFixed(2),chartW+priceW/2-1,r.labelY+4);
  ctx.textAlign='left'});
 ctx.restore();
 return visible.length}
function drawTvChart(){
 const edge=splitOn?innerWidth/2:innerWidth;
 const priceW=82,timeH=30,chartW=edge-priceW,chartH=innerHeight-timeH;
 ctx.save();
 /* Candle slot area: har candle ka apna area, agli candle ek
    slot baad. Halki vertical lines slot kinaron par, har 5 slot
    par thodi saaf line (time label wahi). */
 const leftW=-panX/scale,rightW=(chartW-panX)/scale;
 const firstSlot=Math.floor(leftW/CANDLE_SLOT)-1,
  lastSlot=Math.ceil(rightW/CANDLE_SLOT)+1;
 for(let s=firstSlot;s<=lastSlot;s++){
  const x=(s*CANDLE_SLOT-CANDLE_SLOT/2)*scale+panX;
  if(x<0||x>chartW)continue;
  const major=((s%5)+5)%5===0;
  ctx.strokeStyle=dark?(major?'rgba(71,85,105,.55)':'rgba(51,65,85,.34)')
   :(major?'rgba(148,163,184,.55)':'rgba(203,213,225,.5)');
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,chartH);ctx.stroke()}
 /* Right price scale (maujooda wala) + neeche time scale */
 drawPriceScale();
 ctx.fillStyle=dark?'rgba(15,23,42,.88)':'rgba(255,255,255,.9)';
 ctx.fillRect(0,chartH,edge,timeH);
 ctx.strokeStyle=dark?'#334155':'#cbd5e1';ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(0,chartH);ctx.lineTo(edge,chartH);ctx.stroke();
 ctx.font='bold 11.5px "Segoe UI",sans-serif';ctx.textAlign='center';
 for(let s=firstSlot;s<=lastSlot;s++){
  if(((s%5)+5)%5!==0)continue;
  const x=s*CANDLE_SLOT*scale+panX;
  if(x<24||x>chartW-10)continue;
  ctx.strokeStyle=dark?'#475569':'#94a3b8';
  ctx.beginPath();ctx.moveTo(x,chartH);ctx.lineTo(x,chartH+7);ctx.stroke();
  ctx.fillStyle=dark?'#cbd5e1':'#334155';
  ctx.fillText(candleSlotTimeLabel(s*CANDLE_SLOT),x,chartH+21)}
 ctx.fillStyle=dark?'#94a3b8':'#64748b';ctx.textAlign='right';
 ctx.fillText('5m',edge-8,chartH+21);
 /* Crosshair: mouse ke saath dashed H/V, right price label,
    neeche time label — TradingView jaisa */
 if(crosshairPos&&crosshairPos.sx<=chartW&&crosshairPos.sy<=chartH){
  const{sx,sy}=crosshairPos;
  ctx.strokeStyle=dark?'rgba(148,163,184,.85)':'rgba(100,116,139,.85)';
  ctx.lineWidth=1;ctx.setLineDash([6,5]);
  ctx.beginPath();ctx.moveTo(0,sy);ctx.lineTo(chartW,sy);
  ctx.moveTo(sx,0);ctx.lineTo(sx,chartH);ctx.stroke();ctx.setLineDash([]);
  /* Price label right scale par */
  ctx.fillStyle=dark?'#334155':'#e2e8f0';
  ctx.beginPath();ctx.roundRect(chartW+2,sy-11,priceW-6,22,4);ctx.fill();
  ctx.fillStyle=dark?'#f1f5f9':'#1e293b';ctx.textAlign='center';
  ctx.font='bold 12px "Segoe UI",sans-serif';
  ctx.fillText(fmtPrice(priceAtY(crosshairPos.y)),chartW+priceW/2-1,sy+4);
  /* Time label neeche scale par */
  const tl=candleSlotTimeLabel(crosshairPos.x);
  ctx.fillStyle=dark?'#334155':'#e2e8f0';
  ctx.beginPath();ctx.roundRect(sx-27,chartH+4,54,22,4);ctx.fill();
  ctx.fillStyle=dark?'#f1f5f9':'#1e293b';
  ctx.fillText(tl,sx,chartH+19)}
 ctx.restore()}

/* ---------- 💲 Price Scale (right side dollar hisaab) ---------- */
function priceAtY(y){return priceBase+(priceAnchorY-y)*dollarsPerUnit}
function yAtPrice(price){return priceAnchorY-(price-priceBase)/Math.max(.001,dollarsPerUnit)}
function fmtPrice(v){return '$'+(+v).toFixed(Math.abs(v)>=100?1:2)}
function candlePriceInfo(it){
 const m=candleM(it),open=it.side==='bull'?m.bodyBottom:m.bodyTop,
  close=it.side==='bull'?m.bodyTop:m.bodyBottom;
 return{open:priceAtY(open),high:priceAtY(m.highY),
  low:priceAtY(m.lowY),close:priceAtY(close),
  bodyMove:Math.abs(priceAtY(close)-priceAtY(open)),
  rangeMove:Math.abs(priceAtY(m.highY)-priceAtY(m.lowY))}}
function setPriceScale(v){priceScaleOn=!!v;syncFeatureUI();save();schedule();
 hint.textContent=priceScaleOn
  ?'💲 Price Scale ON — right side dollar scale hai. Base $ aur $/unit upar set karo, ⚓ Anchor se center ko base banao. Candle select karo to O/H/L/C hisaab ayega.'
  :'💲 Price Scale OFF.'}
function anchorPriceScale(){
 priceAnchorY=s2w(splitOn?innerWidth/4:innerWidth/2,innerHeight/2).y;
 priceScaleOn=true;syncFeatureUI();save();schedule();
 hint.textContent='⚓ Anchor lag gaya — screen center ab '+fmtPrice(priceBase)+
  ' hai, upar price barhegi neeche ghategi ($'+dollarsPerUnit+'/unit).'}
function drawPriceScale(){
 const edge=splitOn?innerWidth/2:innerWidth,stripW=82,x0=edge-stripW;
 ctx.save();
 ctx.fillStyle=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.86)';
 ctx.fillRect(x0,0,stripW,innerHeight);
 ctx.strokeStyle=dark?'#334155':'#cbd5e1';ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0,innerHeight);ctx.stroke();
 const target=64/scale;
 const step=[5,10,20,50,100,200,500,1000,2000].find(v=>v>=target)||2000;
 const topY=-panY/scale,botY=(innerHeight-panY)/scale;
 ctx.font='bold 11.5px "Segoe UI",sans-serif';ctx.textAlign='right';
 for(let y=Math.ceil(topY/step)*step;y<=botY;y+=step){
  const sy=y*scale+panY;
  ctx.strokeStyle=dark?'#475569':'#94a3b8';
  ctx.beginPath();ctx.moveTo(x0,sy);ctx.lineTo(x0+9,sy);ctx.stroke();
  ctx.fillStyle=dark?'#cbd5e1':'#334155';
  ctx.fillText(fmtPrice(priceAtY(y)),edge-7,sy+4)}
 const ay=priceAnchorY*scale+panY;
 if(ay>=-20&&ay<=innerHeight+20){
  ctx.strokeStyle='#f59e0b';ctx.lineWidth=2;ctx.setLineDash([7,5]);
  ctx.beginPath();ctx.moveTo(x0-26,ay);ctx.lineTo(edge,ay);ctx.stroke();
  ctx.setLineDash([]);ctx.fillStyle='#f59e0b';ctx.textAlign='right';
  ctx.fillText('⚓ '+fmtPrice(priceBase),edge-7,ay-7)}
 ctx.restore()}
function drawSelectedCandlePrice(){
 const s=sel();
 if(!s||s.type!=='candle'||selectedIds.size!==1)return;
 const info=candlePriceInfo(s),m=candleM(s);
 const x=m.x+m.width/2+12;let y=m.bodyTop;
 [['O '+fmtPrice(info.open),'#64748b'],
  ['H '+fmtPrice(info.high),'#059669'],
  ['L '+fmtPrice(info.low),'#dc2626'],
  ['C '+fmtPrice(info.close),'#2563eb'],
  ['Body $'+info.bodyMove.toFixed(2)+' • Range $'+info.rangeMove.toFixed(2),'#7c3aed']]
  .forEach(([t,c])=>{label(t,x,y,c);y+=23})}

/* ---------- ⭐ Mere Templates (naam se save/apply/delete) ---------- */
const MY_TPL_KEY=KEY+'_my_templates';
function loadMyTemplates(){
 try{const arr=JSON.parse(localStorage.getItem(MY_TPL_KEY)||'[]');
  return Array.isArray(arr)?arr.filter(t=>t&&t.name&&Array.isArray(t.items)):[]
 }catch(e){logEvent('warn','my_templates_kharab',String(e&&e.message||e));return[]}}
function storeMyTemplates(list){
 try{localStorage.setItem(MY_TPL_KEY,JSON.stringify(list));return true}
 catch(e){logEvent('error','my_templates_save_fail',String(e&&e.message||e));
  hint.textContent='⚠ Mera template save nahi hua — browser storage full ho sakta hai (image/voice zyada hai).';
  return false}}
function saveMyTemplate(selectedOnly){
 const list=selectedOnly?selItems():items;
 if(!list.length){
  hint.textContent=selectedOnly
   ?'⭐ Pehle kuch select karo, phir selected template save karo.'
   :'⭐ Board khaali hai — pehle kuch banao, phir template save karo.';return null}
 const name=(prompt('Apne template ka naam likho:',
  page().name+' template')||'').trim().slice(0,48);
 if(!name)return null;
 const entry={id:uid(),name,createdAt:Date.now(),
  items:list.map(it=>JSON.parse(JSON.stringify(ser(it))))};
 const all=loadMyTemplates();all.unshift(entry);
 if(!storeMyTemplates(all.slice(0,40)))return null;
 renderMyTplPanel();
 hint.textContent='⭐ "'+name+'" template save ho gaya ('+list.length+' cheezen) ✔';
 return entry}
function applyMyTemplate(id){stopTemplatePlay();
 const entry=loadMyTemplates().find(t=>t.id===id);
 if(!entry){hint.textContent='⭐ Ye template nahi mila — list refresh kar di hai.';renderMyTplPanel();return}
 const clone=restoreItems(JSON.parse(JSON.stringify(entry.items)));
 const seriesMap=new Map(),newIds=[];
 clone.forEach(it=>{it.id=uid();it.locked=false;
  if(it.type==='wave'&&it.waveSeries){
   if(!seriesMap.has(it.waveSeries))seriesMap.set(it.waveSeries,uid());
   it.waveSeries=seriesMap.get(it.waveSeries)}
  newIds.push(it.id)});
 const b=unionBounds(clone),c=s2w(splitOn?innerWidth/4:innerWidth/2,innerHeight/2);
 if(b)clone.forEach(it=>moveItem(it,JSON.parse(JSON.stringify(ser(it))),
  c.x-(b.x+b.w/2),c.y-(b.y+b.h/2)));
 pushUndo();items.push(...clone);page().items=items;normalizeWaves();
 selectedIds=new Set(newIds);lastSelSig='';setTool('select');save();schedule();
 hint.textContent='⭐ "'+entry.name+'" template lag gaya ✔ Ab drag karke apne hisaab se badlo.'}
function deleteMyTemplate(id){
 const all=loadMyTemplates(),entry=all.find(t=>t.id===id);
 if(!entry)return;
 if(!confirm('"'+entry.name+'" template delete kar dein?'))return;
 storeMyTemplates(all.filter(t=>t.id!==id));renderMyTplPanel();
 hint.textContent='⭐ "'+entry.name+'" template delete ho gaya.'}
function renderMyTplPanel(){
 const panel=$('myTplPanel');if(!panel)return;
 const list=loadMyTemplates();
 panel.innerHTML='';
 const h=document.createElement('h3');
 h.innerHTML='<span>⭐ Mere Templates</span>';
 const close=document.createElement('button');close.className='closeBtn';
 close.textContent='✕';close.title='Panel band karo';
 close.onclick=()=>panel.classList.remove('show');
 h.appendChild(close);panel.appendChild(h);
 const sub=document.createElement('div');sub.className='sub';
 sub.textContent='Apna board naam se save karo, baad me ek click me wapas lagao. Apply karne par template board ke center me ayega, purana kaam nahi mitega.';
 panel.appendChild(sub);
 const saveRow=document.createElement('div');saveRow.className='myTplSave';
 const b1=document.createElement('button');b1.className='btn primary';
 b1.textContent='💾 Poora board save';b1.onclick=()=>saveMyTemplate(false);
 const b2=document.createElement('button');b2.className='btn';
 b2.textContent='💾 Sirf selected save';b2.onclick=()=>saveMyTemplate(true);
 saveRow.append(b1,b2);panel.appendChild(saveRow);
 if(!list.length){const d=document.createElement('div');d.className='sub';
  d.textContent='Abhi koi apna template save nahi hai.';panel.appendChild(d);return}
 list.forEach(t=>{
  const row=document.createElement('div');row.className='myTplRow';
  const info=document.createElement('div');
  info.innerHTML='<b>'+escHtml(t.name)+'</b><small>'+
   t.items.length+' cheezen • '+
   new Date(t.createdAt||Date.now()).toLocaleDateString()+'</small>';
  const apply=document.createElement('button');apply.className='btn';
  apply.textContent='▶ Lagao';apply.onclick=()=>applyMyTemplate(t.id);
  const del=document.createElement('button');del.className='btn del';
  del.textContent='🗑';del.title='Template delete karo';
  del.onclick=()=>deleteMyTemplate(t.id);
  row.append(info,apply,del);panel.appendChild(row)})}
function openMyTplPanel(){
 const panel=$('myTplPanel');if(!panel)return;
 renderMyTplPanel();panel.classList.toggle('show')}

/* ---------- 🔗 Share Link (board URL me encode) ----------
   Hadd saaf hai: poora board link ke andar jata hai, is liye
   bara board / image / voice note ho to link bohat lamba ho
   sakta hai aur kuch apps use kaat sakti hain. Wahan JSON
   file behtar hai. Link ka # wala hissa server ko nahi jata. */
function sharePayloadObject(){syncPage();
 return{app:'TradingWhiteboardPro',version:6,
  pages:pages.map(p=>({name:p.name,items:(p.items||[]).map(ser),
   panX:p.panX||0,panY:p.panY||0,scale:p.scale||1})),
  pageIdx,gridOn,themeMode,snapOn,volumeOn,
  candlePenAutoNext,priceScaleOn,priceBase,priceAnchorY,dollarsPerUnit,tvMode,tradeQty}}
function bytesToB64Url(bytes){
 let bin='';const chunk=0x8000;
 for(let i=0;i<bytes.length;i+=chunk)
  bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));
 return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64UrlToBytes(str){
 const b64=str.replace(/-/g,'+').replace(/_/g,'/');
 const bin=atob(b64+'='.repeat((4-b64.length%4)%4));
 const bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return bytes}
function encodeSharePayload(obj){
 return 'p.'+bytesToB64Url(new TextEncoder().encode(JSON.stringify(obj)))}
function decodeSharePayload(data){
 if(!data||!data.startsWith('p.'))throw new Error('share data format theek nahi');
 return JSON.parse(new TextDecoder().decode(b64UrlToBytes(data.slice(2))))}
async function encodeShareData(obj){
 const plain=encodeSharePayload(obj);
 try{
  if(typeof CompressionStream==='function'){
   const stream=new Blob([JSON.stringify(obj)]).stream()
    .pipeThrough(new CompressionStream('gzip'));
   const buf=new Uint8Array(await new Response(stream).arrayBuffer());
   const z='z.'+bytesToB64Url(buf);
   if(z.length<plain.length)return z}
 }catch(e){logEvent('warn','share_compress_fail',String(e&&e.message||e))}
 return plain}
async function decodeShareData(data){
 if(data&&data.startsWith('z.')){
  if(typeof DecompressionStream!=='function')
   throw new Error('is browser me compressed share link nahi khulta');
  const stream=new Blob([b64UrlToBytes(data.slice(2))]).stream()
   .pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text())}
 return decodeSharePayload(data)}
async function copyShareLink(){
 try{
  const data=await encodeShareData(sharePayloadObject());
  const url=location.href.split('#')[0]+'#board='+data;
  let copied=false;
  try{await navigator.clipboard.writeText(url);copied=true}catch(e){}
  if(!copied)prompt('Share link copy karo (bara board ho to link lamba hoga):',url);
  hint.textContent='🔗 Share link '+(copied?'copy ho gaya ✔':'tayyar hai')+
   ' ('+url.length+' characters)'+
   (url.length>7000?' — ⚠ link bohat lamba hai, kuch apps kaat sakti hain; JSON file behtar rahegi.':
    ' — jise bhejo ge us ke board par yehi khulega.');
  logEvent('info','share_link',url.length+' chars');
  return url;
 }catch(e){logEvent('error','share_link_fail',String(e&&e.message||e));
  hint.textContent='⚠ Share link nahi bana: '+String(e&&e.message||e);return null}}
function applyShareObject(r){
 if(!r||!Array.isArray(r.pages)||!r.pages.length)
  throw new Error('share link me board nahi mila');
 stopTemplatePlay();stopVoicePlayback();
 pages=r.pages.map(p=>({id:uid(),name:String(p.name||'Page').slice(0,28),
  items:restoreItems(p.items),panX:+p.panX||0,panY:+p.panY||0,
  scale:+p.scale||1,undo:[],redo:[]}));
 pageIdx=clamp(+r.pageIdx||0,0,pages.length-1);
 if(r.gridOn!==undefined)gridOn=!!r.gridOn;
 if(r.snapOn!==undefined)snapOn=!!r.snapOn;
 if(r.volumeOn!==undefined)volumeOn=!!r.volumeOn;
 if(r.themeMode)themeMode=normalizeThemeMode(r.themeMode,false);
 candlePenAutoNext=!!r.candlePenAutoNext;nextCandlePos=null;
 priceScaleOn=!!r.priceScaleOn;priceBase=+r.priceBase||priceBase;
 priceAnchorY=+r.priceAnchorY||0;
 dollarsPerUnit=Math.max(.001,+r.dollarsPerUnit||dollarsPerUnit);
 tvMode=r.tvMode!==false;tradeQty=clamp(+r.tradeQty||tradeQty,.01,100);
 loadPage();applyTheme(false);syncFeatureUI();
 gridBtn.textContent=gridOn?'▦ Grid ON':'▦ Grid OFF';
 volumeBtn.textContent=volumeOn?'📊 Volume ON':'📊 Volume OFF';
 snapBtn.textContent=snapOn?'🧲 Snap ON':'🧲 Snap OFF';
 save();schedule();
 hint.textContent='🔗 Share link wala board khul gaya ✔ ('+pages.length+' page)'}
async function applyShareFromHash(){
 const m=location.hash.match(/[#&]board=([^&]+)/);
 if(!m)return false;
 try{applyShareObject(await decodeShareData(decodeURIComponent(m[1])));
  logEvent('info','share_link_open',pages.length+' page');return true}
 catch(e){logEvent('error','share_link_open_fail',String(e&&e.message||e));
  hint.textContent='⚠ Share link nahi khula: '+String(e&&e.message||e)+
   ' — link adhoora/kaata hua ho sakta hai.';return false}}

/* ---------- 🎙 Voice Note (record, board par pill, play) ---------- */
function fmtVoiceDuration(sec){
 sec=Math.max(0,Math.round(+sec||0));
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function stopVoicePlayback(){
 if(voiceAudio){try{voiceAudio.pause()}catch(e){}}
 voiceAudio=null;playingVoiceId=null;lastSelSig='';schedule()}
function toggleVoicePlay(item){
 const v=item||selItems().find(i=>i.type==='voice');
 if(!v){hint.textContent='🎙 Pehle voice note select karo, phir play dabao.';return}
 if(playingVoiceId===v.id){stopVoicePlayback();
  hint.textContent='⏸ Voice note ruk gaya.';return}
 if(!v.audio){hint.textContent='⚠ Is voice note ki audio nahi mili.';return}
 stopVoicePlayback();
 voiceAudio=new Audio(v.audio);playingVoiceId=v.id;lastSelSig='';
 voiceAudio.onended=()=>{stopVoicePlayback()};
 voiceAudio.onerror=()=>{stopVoicePlayback();
  hint.textContent='⚠ Voice note play nahi hua.'};
 voiceAudio.play().then(()=>{
  hint.textContent='▶ Voice note chal raha hai ('+fmtVoiceDuration(v.duration)+') — dobara dabao to rukega.';
  schedule()}).catch(e=>{
  stopVoicePlayback();
  hint.textContent='⚠ Voice play nahi hua: '+String(e&&e.message||e)});
 schedule()}
async function toggleVoiceRecord(){
 if(voiceRecorder){try{voiceRecorder.stop()}catch(e){}return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||
    typeof MediaRecorder==='undefined'){
  hint.textContent='⚠ Is browser me voice recording support nahi hai — Chrome/Edge try karo.';return}
 try{
  voiceStream=await navigator.mediaDevices.getUserMedia({audio:true});
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg']
   .find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
  voiceRecorder=new MediaRecorder(voiceStream,mime?{mimeType:mime}:undefined);
  voiceChunks=[];voiceStartedAt=Date.now();
  voiceRecorder.ondataavailable=e=>{if(e.data&&e.data.size)voiceChunks.push(e.data)};
  voiceRecorder.onstop=finishVoiceRecord;
  voiceRecorder.start();
  if(voiceBtn)voiceBtn.textContent='⏹ Voice Stop';
  hint.textContent='🎙 Recording chal rahi hai… bolo, phir ⏹ Voice Stop dabao (max 2 minute).';
  voiceStopTimer=setTimeout(()=>{if(voiceRecorder)try{voiceRecorder.stop()}catch(e){}},120000);
 }catch(e){
  logEvent('warn','voice_permission',String(e&&e.message||e));
  hint.textContent='⚠ Mic permission nahi mili — browser ke address bar se microphone allow karo, phir dobara try karo.';
  if(voiceStream)voiceStream.getTracks().forEach(t=>t.stop());
  voiceStream=null;voiceRecorder=null;syncFeatureUI()}}
function finishVoiceRecord(){
 const duration=(Date.now()-voiceStartedAt)/1000;
 const type=(voiceRecorder&&voiceRecorder.mimeType)||'audio/webm';
 const blob=new Blob(voiceChunks,{type});
 if(voiceStopTimer)clearTimeout(voiceStopTimer);
 voiceStopTimer=null;voiceRecorder=null;voiceChunks=[];
 if(voiceStream)voiceStream.getTracks().forEach(t=>t.stop());
 voiceStream=null;syncFeatureUI();
 if(!blob.size||duration<.4){
  hint.textContent='🎙 Recording bohat chhoti thi — voice note nahi bana.';return}
 const reader=new FileReader();
 reader.onload=()=>{
  const c=s2w(splitOn?innerWidth/4:innerWidth/2,innerHeight/2);
  pushUndo();
  const it={id:uid(),type:'voice',x:c.x-95,y:c.y-27,w:190,h:54,
   text:'Voice note',audio:String(reader.result),duration,
   color:'#8b5cf6',lw:thickness,opacity:opacityVal};
  items.push(it);page().items=items;
  selectedIds=new Set([it.id]);lastSelSig='';setTool('select');
  save();schedule();
  hint.textContent='🎙 Voice note board par lag gaya ('+fmtVoiceDuration(duration)+
   ') ✔ Double-click se play, Delete se hatao.'+
   (blob.size>900000?' ⚠ Bari audio hai, autosave/share link lamba ho sakta hai.':'')};
 reader.onerror=()=>{hint.textContent='⚠ Voice note save nahi hua.'};
 reader.readAsDataURL(blob)}

/* ---------- Keyboard ---------- */
addEventListener('keydown',e=>{
 if(document.activeElement===textInput||document.activeElement===$('searchInput'))return;
 const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 /* Ctrl+O / Ctrl+K dropdown focus ho tab bhi chalein (welcome ke
    Template button ke baad select focus me rehta hai) */
 if(mod&&k==='o'){e.preventDefault();$('fileInput').accept='.json';$('fileInput').click();return}
 if(mod&&k==='k'){e.preventDefault();openSearch();return}
 const tag=document.activeElement?.tagName;
 if(['INPUT','SELECT','TEXTAREA'].includes(tag)&&e.key!=='Escape')return;
 const presenting=document.body.classList.contains('present');
 if(e.key==='Escape'){hideCtx();closeSearch();
  if(playState){stopTemplatePlay();return}
  if(presenting){togglePresent();return}
  $('help').style.display='none';$('guide').style.display='none';
  fibTrendPts=[];if(draft&&draft.type==='fib')draft=null;selectedIds.clear();lastSelSig='';schedule();return}
 if(playState&&e.key==='ArrowRight'){e.preventDefault();setPlayStep(playState.idx+1);return}
 if(playState&&e.key==='ArrowLeft'){e.preventDefault();setPlayStep(playState.idx-1);return}
 if(e.key==='PageDown'||(presenting&&e.key==='ArrowRight')){e.preventDefault();switchPage(pageIdx+1);return}
 if(e.key==='PageUp'||(presenting&&e.key==='ArrowLeft')){e.preventDefault();switchPage(pageIdx-1);return}
 if(e.code==='Space'&&!spacePan){e.preventDefault();spacePan=true;canvas.style.cursor='grab';return}
 if(mod&&k==='z'&&!e.shiftKey){e.preventDefault();undo();return}
 if(mod&&(k==='y'||(k==='z'&&e.shiftKey))){e.preventDefault();redo();return}
 if(mod&&k==='d'){e.preventDefault();duplicate();return}
 if(mod&&k==='s'){e.preventDefault();exportPNG();return}
 if(mod&&k==='c'){e.preventDefault();copySel();return}
 if(mod&&k==='v'){e.preventDefault();pasteSel();return}
 if(mod&&k==='a'){e.preventDefault();selectedIds=new Set(items.filter(i=>!(i.vol&&!volumeOn)).map(i=>i.id));lastSelSig='';schedule();return}
 if(mod&&k==='l'){e.preventDefault();toggleLock();return}
 if(e.code==='BracketRight'){e.shiftKey?layerSel(1,true):layerSel(1);return}
 if(e.code==='BracketLeft'){e.shiftKey?layerSel(-1,true):layerSel(-1);return}
 if(e.key==='Delete'||e.key==='Backspace'){delSel();return}
 if(e.key==='?'||e.key==='F1'){e.preventDefault();$('help').style.display='flex';return}
 if(e.key.startsWith('Arrow')){const s=selItems().filter(i=>!i.locked);if(!s.length)return;
  e.preventDefault();const st=(e.shiftKey?10:2)/scale;
  const dx=e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0,dy=e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0;
  pushUndo();s.forEach(it=>moveItem(it,JSON.parse(JSON.stringify(ser(it))),dx,dy));save();schedule();return}
 if(k==='g'&&!mod){e.shiftKey?setSnap(!snapOn):setGrid(!gridOn);return}
 if(k==='f'&&!mod){togglePresent();return}
 const map={v:'select',h:'hand',b:'bull',s:'bear',r:'zone',l:'line',p:'pen',t:'text',e:'eraser',m:'measure',c:'crop'};
 if(k==='i'&&!mod){setTool(e.shiftKey?'fibtrend':'fib');return}
 if(k==='p'&&!mod&&e.shiftKey){setTool('candlepen');return}
 if(map[k]&&!mod)setTool(map[k]);
});
addEventListener('keyup',e=>{if(e.code==='Space'){spacePan=false;canvas.style.cursor=tool==='hand'?'grab':'crosshair'}});
$('guideClose').onclick=()=>{$('guide').style.display='none';try{localStorage.setItem(KEY+'_seen','1')}catch(e){}};
$('helpClose').onclick=()=>$('help').style.display='none';
document.querySelectorAll('.overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)o.style.display='none'}));

/* ---------- Start ---------- */
load();
applyTheme(false);
gridBtn.textContent=gridOn?'▦ Grid ON':'▦ Grid OFF';
volumeBtn.textContent=volumeOn?'📊 Volume ON':'📊 Volume OFF';volumeBtn.classList.toggle('active',volumeOn);
snapBtn.textContent=snapOn?'🧲 Snap ON':'🧲 Snap OFF';snapBtn.classList.toggle('active',snapOn);
thickCtl.inp.value=thickness;thickCtl.out.textContent=thickCtl.fmt(thickness);
opCtl.inp.value=opacityVal*100;opCtl.out.textContent=opCtl.fmt(opacityVal*100);
pipInp.value=pipUnits;priceInp.value=refPrice;
document.body.classList.toggle('compact',compact);compactBtn.textContent=compact?'▦ Normal':'▦ Compact';compactBtn.classList.toggle('active',compact);
renderColors();buildAlignBar();loadPage();renderRecent();syncFeatureUI();renderMyTplPanel();
/* Empty welcome buttons: Open JSON / Help / Template (toolbar wala
   dropdown kholo + pulse ishara) / Guide. Welcome khud draw() me
   items khaali hon tabhi show hoti hai. */
$('emptyOpen').onclick=()=>{$('fileInput').accept='.json';$('fileInput').click()};
$('emptyHelp').onclick=()=>$('help').style.display='flex';
$('emptyTemplate').onclick=()=>{tplBtn.scrollIntoView({block:'nearest'});
 tplBtn.classList.remove('tplPulse');void tplBtn.offsetWidth;tplBtn.classList.add('tplPulse');
 tplBtn.focus();openTplMenu()};
$('emptyGuide').onclick=()=>$('guide').style.display='flex';
$('logClose').onclick=()=>$('logOverlay').style.display='none';
$('logClear').onclick=()=>{LOG.length=0;renderLog()};
$('logSelfTest').onclick=()=>runSelfTest();
logEvent('info','board_start',pages.length+' page, '+items.length+' cheezen current page par');
applyShareFromHash();
setTool('select');resize();
requestAnimationFrame(()=>setTimeout(()=>{const sk=$('skeleton');
 if(sk){sk.classList.add('done');setTimeout(()=>sk.remove(),420)}},260));
try{if(!location.hash.includes('board=')&&!localStorage.getItem(KEY+'_seen')&&!localStorage.getItem(OLDKEY+'_seen'))$('guide').style.display='flex'}catch(e){}
