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

const canvas=$('canvas'),ctx=canvas.getContext('2d'),hint=$('hint'),textInput=$('textInput');
const KEY='twb_pro_v5',OLDKEY='twb_pro_v4';
let tool='select',color='#10b981',recentColors=[],recentTools=[];
let pages=[],pageIdx=0,items=[],selectedIds=new Set(),undoStack=[],redoStack=[],clipboard=[],pasteCount=0;
let panX=0,panY=0,scale=1,tPanX=0,tPanY=0,tScale=1,gridOn=true,themeMode='system',dark=resolveThemeDark(themeMode,systemPrefersDark()),snapOn=true,volumeOn=true,spacePan=false,waveNext=0;
let thickness=1,opacityVal=1,pipUnits=1,refPrice=4500,compact=false,curWaveSeries=null;
let fibTrendPts=[],fibPanelHidden=false,fibPanelKey='',fibEditSnap=null;

let fibDefaults={retr:factoryFibLevels('retr'),trend:factoryFibLevels('trend')};
let fibDefaultOpts={retr:{showArea:true,showLabels:true,extendLines:false},trend:{showArea:true,showLabels:true,extendLines:false}};

let mode=null,draft=null,snapshot=null,snapshots=null,activeHandle=null,dragW={x:0,y:0},dragS={x:0,y:0},dragPan={x:0,y:0},penPts=[],editingId=null;
let marquee=null,cropRect=null,snapGuides={x:null,y:null},exporting=false,dirty=true,panVel={x:0,y:0},lastPanT=0,lastPanPos=null,zoomSavePending=false;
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
addBtn(bar2,'🗑 Delete',delSel,'Del');addBtn(bar2,'🧹 Clear',()=>{if(items.length&&confirm('Is page ka board saaf kar dein? (locked bhi jayengi)')){pushUndo();items=[];page().items=items;selectedIds.clear();save();schedule()}});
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

const alignBar=$('alignBar'); /* align panel ka element (buildAlignBar tools.js me) */

/* ---------- Pages / slides ---------- */
function syncPage(){const p=page();if(!p)return;p.items=items;p.panX=panX;p.panY=panY;p.scale=scale;p.undo=undoStack;p.redo=redoStack}
function loadPage(){const p=page();items=p.items||[];normalizeWaves();panX=tPanX=p.panX||0;panY=tPanY=p.panY||0;scale=tScale=p.scale||1;
 undoStack=p.undo||[];redoStack=p.redo||[];selectedIds.clear();lastSelSig='';renderPages();schedule()}
function switchPage(i){if(i<0||i>=pages.length||i===pageIdx)return;syncPage();pageIdx=i;loadPage();save();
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
 ['↶ Undo',undo],['↷ Redo',redo],['⚙ Fib Setting',openFibPanel],['╱ Trend Fib (A-B-C)',()=>setTool('fibtrend')],['❓ Shortcuts / Madad',()=>$('help').style.display='flex']];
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
 if(it.type==='trade'){const mx=(it.x1+it.x2)/2;return[{n:'tp',x:mx,y:it.tp,k:'green'},{n:'entry',x:mx,y:it.entry,k:'blue'},{n:'sl',x:mx,y:it.sl,k:'red'},
  {n:'x1',x:it.x1,y:it.entry,k:'blue'},{n:'x2',x:it.x2,y:it.entry,k:'blue'}]}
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
 else if(it.type==='trade'){const x1=Math.min(it.x1,it.x2),x2=Math.max(it.x1,it.x2),long=it.tp<it.entry;
  ctx.fillStyle='rgba(16,185,129,.18)';ctx.fillRect(x1,Math.min(it.entry,it.tp),x2-x1,Math.abs(it.tp-it.entry));
  ctx.fillStyle='rgba(239,68,68,.18)';ctx.fillRect(x1,Math.min(it.entry,it.sl),x2-x1,Math.abs(it.sl-it.entry));
  [['TP',it.tp,'#059669'],['ENTRY',it.entry,'#2563eb'],['SL',it.sl,'#dc2626']].forEach(([t,y,col])=>{
   ctx.strokeStyle=col;ctx.lineWidth=2.4*lw;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();label(t,x1+4,y-6,col);});
  const risk=Math.abs(it.entry-it.sl),rr=risk>0?Math.abs(it.tp-it.entry)/risk:0;
  label((long?'LONG ':'SHORT ')+'RR 1:'+rr.toFixed(2),x2-4,Math.min(it.tp,it.sl)-10,rr>=1?'#059669':'#dc2626','right');}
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
function draw(now){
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
 items.forEach(it=>{if(isVisible(it))drawItem(it,now)}); /* lazy render: screen se bahar wale skip */
 if(draft)drawItem(draft,now);ctx.restore();
 /* Empty state guide — board khaali ho tabhi */
 const emptyEl=$('emptyState');
 if(emptyEl)emptyEl.classList.toggle('show',!exporting&&items.length===0&&!draft);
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
 $('zLab').textContent=Math.round(scale*100)+'%';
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
 if(dirty||anim||selectedIds.size||marquee||cropRect){dirty=false;draw(now)}}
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
 if(t==='bull'||t==='bear')draft={...base,type:'candle',side:t,x:w.x,bodyTop:w.y,bodyBottom:w.y,highY:null,lowY:null,width:30,color:t==='bull'?'#10b981':'#ef4444'};
 else if(t==='zone')draft=makeZoneDraft(base,w);
 else if(t==='trade')draft={...base,type:'trade',x1:w.x,x2:w.x+10,entry:w.y,tp:w.y-70,sl:w.y+45,color};
 else if(t==='measure')draft={...base,type:'measure',x1:w.x,y1:w.y,x2:w.x,y2:w.y,color:'#8b5cf6'};
 else if(t==='pen'){penPts=[raw];draft={...base,type:'pen',points:penPts,color}}
 else if(t==='candlepen'){draft=makeCandlePenDraft(base,w);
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
   else if(draft.type==='trade'){draft.x2=Math.max(draft.x1+40,w.x);draft.entry=w.y;
    const dir=dragW.y-w.y>=0?1:-1;draft.tp=w.y-80*dir;draft.sl=w.y+50*dir}
   else{draft.x2=w.x;draft.y2=w.y}}
  schedule();return}
 if(mode==='move'&&snapshots){
  let dx=raw.x-dragW.x,dy=raw.y-dragW.y;
  /* Snap: pehli selected cheez ke kinare ko level/grid par magnet */
  const first=selItems().find(i=>snapshots.has(i.id));
  if(first&&snapOn){const sb=bounds(snapshots.get(first.id));
   const snapped=snapPoint({x:sb.x+dx,y:sb.y+dy},selectedIds);
   dx=snapped.x-sb.x;dy=snapped.y-sb.y}
  snapshots.forEach((snap,id)=>{const it=items.find(i=>i.id===id);if(it)moveItem(it,snap,dx,dy)});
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
 else if(s.type==='trade'){if(['tp','entry','sl'].includes(activeHandle))s[activeHandle]=w.y;else s[activeHandle]=w.x}
 else if(s.type==='hline'||s.type==='pool')s.y=w.y;
 else if(s.type==='zone'){if(activeHandle.includes('w'))s.x1=w.x;if(activeHandle.includes('e'))s.x2=w.x;
  if(activeHandle.includes('n'))s.y1=w.y;if(activeHandle.includes('s'))s.y2=w.y}
 else if(s.type==='image'){const min=30;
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
    hint.textContent=(done.side==='bull'?'🕯️ BUY':'🕯️ SELL')+' candle fix ho gayi ✔ Select tool se hilao, handle se body/wick resize karo.'}
   else hint.textContent='🕯️ Candle Pen: sirf click se candle nahi banti — upar ya neeche drag karo.'}
  else{pushUndo();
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
canvas.addEventListener('wheel',e=>{e.preventDefault();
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
  ['⇄ Reverse (Buy ↔ Sell)','',reverseSel,!any],['sep'],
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
  if(presenting){togglePresent();return}
  $('help').style.display='none';$('guide').style.display='none';
  fibTrendPts=[];if(draft&&draft.type==='fib')draft=null;selectedIds.clear();lastSelSig='';schedule();return}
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
renderColors();buildAlignBar();loadPage();renderRecent();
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
setTool('select');resize();
requestAnimationFrame(()=>setTimeout(()=>{const sk=$('skeleton');
 if(sk){sk.classList.add('done');setTimeout(()=>sk.remove(),420)}},260));
try{if(!localStorage.getItem(KEY+'_seen')&&!localStorage.getItem(OLDKEY+'_seen'))$('guide').style.display='flex'}catch(e){}
