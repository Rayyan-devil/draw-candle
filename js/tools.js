/* ============================================================
   js/tools.js — Tools ki definition aur tool wale kaam
   - TOOLS list + HINTS (har tool ki Roman Urdu hint)
   - Fib helpers + ⚙ Fib Setting panel (level show/hide checkbox,
     number edit 1.618 -> 1.620, rang, add/delete, trend fib A-B-C)
   - addBtn / addDiv / renderColors / makeSlider (toolbar helpers)
   - setTool, recent tools, rang lagana, Snap/Grid/Volume/Dark/Compact
   - Selection: align, layer, lock, copy/paste, delete, duplicate
   - Wave 0-5 series (0 origin ->1->2->3->4->5 line connect)
   Toolbar ke buttons banana app.js me hai (state wahan hai),
   yahan sirf definitions hain taake load order saaf rahe.
   ============================================================ */
'use strict';
function factoryFibLevels(kind){
 const retr=[[0,1,'#64748b'],[.236,1,'#06b6d4'],[.382,1,'#2563eb'],[.5,1,'#f59e0b'],[.618,1,'#f59e0b'],[.705,1,'#8b5cf6'],[.786,1,'#f59e0b'],[1,1,'#64748b'],[1.272,0,'#06b6d4'],[1.618,0,'#ec4899'],[2,0,'#ef4444'],[2.618,0,'#8b5cf6']];
 const trend=[[0,1,'#64748b'],[.382,0,'#2563eb'],[.5,0,'#f59e0b'],[.618,1,'#f59e0b'],[.786,0,'#f59e0b'],[1,1,'#10b981'],[1.272,1,'#06b6d4'],[1.382,0,'#2563eb'],[1.5,0,'#8b5cf6'],[1.618,1,'#ec4899'],[2,1,'#ef4444'],[2.618,1,'#8b5cf6'],[3.618,0,'#f59e0b'],[4.236,0,'#64748b']];
 return (kind==='trend'?trend:retr).map(([v,show,color])=>({v,show:!!show,color}));}

function cloneLevels(lv){return (lv||[]).map(l=>({v:+l.v,show:l.show!==false,color:l.color||'#2563eb'}))}
function sanitizeLevels(lv,kind){if(!Array.isArray(lv)||!lv.length)return factoryFibLevels(kind);
 const out=lv.filter(l=>l&&isFinite(+l.v)).map(l=>({v:clamp(+l.v,-2,10),show:l.show!==false,color:/^#[0-9a-f]{6}$/i.test(l.color||'')?l.color:'#2563eb'}));
 return out.length?out:factoryFibLevels(kind)}
function ensureFib(it){if(!it||it.type!=='fib')return it;it.kind=it.kind==='trend'?'trend':'retr';
 if(!Array.isArray(it.levels)||!it.levels.length)it.levels=cloneLevels(fibDefaults[it.kind]);
 if(typeof it.x3!=='number'){it.x3=it.x2;it.y3=it.y2}
 if(it.showArea===undefined)it.showArea=true;
 if(it.showLabels===undefined)it.showLabels=true;
 if(it.extendLines===undefined)it.extendLines=false;return it}
function fmtFib(v){let t=(+v).toFixed(4);while(t.endsWith('0')&&t.split('.')[1].length>3)t=t.slice(0,-1);return t}
function fibLevelY(it,v){return it.kind==='trend'?it.y3+(it.y2-it.y1)*v:it.y1+(it.y2-it.y1)*v}

/* ---------- Toolbar ---------- */
const TOOLS=[
 ['select','↖ Select','V'],['hand','✋ Hand','H'],['|'],['bull','<span class="ci" style="color:#10b981"></span> Bull','B'],
 ['bear','<span class="ci" style="color:#ef4444"></span> Bear','S'],['|'],['zone','▭ Zone','R'],['line','╱ Trendline','L'],
 ['hline','─ Level',''],['fib','Fib','I'],['fibtrend','╱ Trend Fib','Shift+I'],['arrow','➜ Arrow',''],['pen','✎ Pen','P'],['candlepen','🕯️ Candle Pen','Shift+P'],['text','T Text','T'],
 ['bos','BOS',''],['choch','ChoCH',''],['mss','MSS',''],['pool','💧 Pool',''],['wave','Wave 0-5',''],
 ['trade','🎯 Entry/SL/TP',''],['measure','📏 Measure','M'],['crop','✂ Crop','C'],['eraser','🧹 Eraser','E']];
const TOOLNAME={};TOOLS.forEach(t=>{if(t[0]!=='|')TOOLNAME[t[0]]=t[1].replace(/<[^>]+>/g,'').trim()});
const HINTS={select:'Select: drag karo. Shift+click ya khaali jagah drag-box = multi-select. Candle: hara/laal bare handle=wick, neela=body.',hand:'Hand: drag karke board hilao — chhoro ge to inertia se smooth rukega. Wheel/pinch zoom.',bull:'Bull candle: board par drag karo. 🧲 Snap level/grid par chipkayega.',bear:'Bear candle: board par drag karo.',zone:'Zone (OB/FVG/Supply/Demand/Zone/None): drag karke box banao. None chuno to box par kuch likha nahi hoga. Purana zone select karke None chuno to us ka label hat jayega.',line:'Trendline: drag karo, kinare bare handle se theek karo.',hline:'Horizontal Level: click karo, poori line banegi. Drag se upar/neeche.',fib:'Fibonacci: swing ke ek kinare se doosre tak drag karo. Right panel se level show/hide, number edit (1.620 jaisa), rang, add/delete karo.',fibtrend:'Trend Fib: 3 click — A (shuru), B (impulse end), C (retracement end). Extension C se aage lagegi. Setting right panel me hai.',arrow:'Arrow: drag karo, direction dikhao.',pen:'Pen: freehand likho/draw karo.',candlepen:'🕯️ Candle Pen: ⏭ Auto Next ON ho to agli candle dashed Next nishan wali jagah se khud shuru hogi. Board par drag karo — neeche se upar kheenchoge to BUY (hari) candle real time me banegi, neeche ki taraf kheenchoge to SELL (laal) candle. Body width fix hai, sideways drag se nahi badlegi. Chhoro ge to candle fix ho jayegi, phir Select se hilao/resize karo.',text:'Text: click karo aur label likho, Enter = pakka.',bos:'BOS label: jahan structure toota wahan click karo.',choch:'ChoCH label: sirf tab lagao jab candle confirm HL/LH ke paar CLOSE kare — sirf wick paar jana ChoCH nahi.',mss:'MSS label: sirf tab lagao jab dusari candle bhi confirm Level 2 ke paar close kar chuki ho. Level 2 tab confirm hota hai jab retracement ke baad high/low break close ho. Pehli close = sirf watch, MSS nahi.',pool:'Liquidity Pool: click karo, stops wali jagah mark hogi.',wave:'Wave: pehla click (0) origin par lagao, phir (1),(2),(3),(4),(5) khud lagega aur neeli line 0→1→2→3→4→5 connect hogi. Purani 1-5 series load par khud 0 se renumber ho jati hai. Nayi series ke liye Wave button dobara dabao.',trade:'🎯 Position (TradingView jaisa): entry par click karke upar drag = LONG Target, neeche drag = SHORT Target. TP, Entry aur SL ki rang wali dashed marking line NORMAL haalat me bhi har position par hamesha poori chart par dikhegi, right price scale par price label aur saath amount/RR label live badlega; select par sirf handles extra ayenge. Entry/Stop/Target ke right handles alag drag karo — TP/SL barhane par dark shade aakhri candle ke close ko chase karega (profit dark green, loss dark red). Upar Qty set karo.',measure:'📏 Measure: ek point se doosre tak drag karo — Δ units, pips aur % ayega. Units/Pip + Price upar bar me set karo.',crop:'✂ Crop: jis hisse ki screenshot chahiye wahan drag karo, PNG download ho jayegi.',eraser:'Eraser: jis cheez par drag karo wo mit jayegi (locked nahi mitegi).'};


/* ---------- 🕯️ Candle Pen (Rayyan) ----------
   Pen se jis side line kheenchoge, usi side real time me candle
   banti hai: neeche se upar drag = BUY (hari, open neeche close
   upar), neeche ki taraf drag = SELL (laal, open upar close
   neeche). Drag ke doran jo sab se uncha/neeche point gaya wahi
   wick ka high/low hai, is liye wapas palatne par wick banta hai.
   Chhorne par aam candle item fix ho jata hai (select/move/
   resize/undo sab waisa hi). Sirf click (bina drag) = koi candle
   nahi, kyunke direction hi nahi bani.
   Body width hamesha ek standard fix width hai: pen banate waqt
   sideways drag se width nahi badalti, sirf height/direction aur
   palatne par wick banta hai. Fix hone ke baad resize handle se
   width badalna phir bhi mumkin hai. */
const CANDLE_PEN_WIDTH=30;
/* TradingView candle area: har candle ka apna slot (body 30 + gap 22).
   Agli candle hamesha ek slot (52 units) baad — templates bhi dx=52
   use karte hain, Auto Next bhi +52. TV Chart mode me nayi candle
   isi slot grid par snap hoti hai, taake spacing har jagah ek jaisi ho. */
const CANDLE_SLOT=52;
function snapCandleSlot(x){return Math.round(x/CANDLE_SLOT)*CANDLE_SLOT}
function candleSlotIndex(x){return Math.round(x/CANDLE_SLOT)}
/* Time scale: ek slot = 5 minute, slot 0 = 09:00. Label HH:MM. */
function candleSlotTimeLabel(x){
 const mins=9*60+candleSlotIndex(x)*5;
 const m=((mins%1440)+1440)%1440;
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function makeCandlePenDraft(base,start){
 return {...base,type:'candle',side:'bull',x:start.x,
  bodyTop:start.y,bodyBottom:start.y,highY:start.y,lowY:start.y,
  width:CANDLE_PEN_WIDTH,color:'#10b981',_penStart:{x:start.x,y:start.y},
  _penMinY:start.y,_penMaxY:start.y,_penMoved:false}}
function updateCandlePen(draft,cur){
 if(!draft||draft.type!=='candle'||!draft._penStart)return draft;
 const s=draft._penStart;
 draft._penMinY=Math.min(draft._penMinY,cur.y);
 draft._penMaxY=Math.max(draft._penMaxY,cur.y);
 const dy=cur.y-s.y;
 if(Math.abs(dy)>=2)draft._penMoved=true;
 const bull=dy<=0;
 draft.side=bull?'bull':'bear';
 draft.color=bull?'#10b981':'#ef4444';
 /* Body: open = shuru wala point, close = jahan pen ab hai */
 draft.bodyTop=Math.min(s.y,cur.y);
 draft.bodyBottom=Math.max(s.y,cur.y);
 /* Wick: drag ka asal high/low (palatne par wick reh jata hai),
    kam az kam chhoti si wick dono taraf taake candle saaf lage */
 draft.highY=Math.min(draft.bodyTop,draft._penMinY);
 draft.lowY=Math.max(draft.bodyBottom,draft._penMaxY);
 if(draft.highY>=draft.bodyTop)draft.highY=draft.bodyTop-6;
 if(draft.lowY<=draft.bodyBottom)draft.lowY=draft.bodyBottom+6;
 /* Body width fix hai: cur.x (sideways drag) width par asar nahi
    dalta, candle ka center bhi shuru wale point par rehta hai. */
 draft.x=s.x;
 draft.width=CANDLE_PEN_WIDTH;
 return draft}
function finishCandlePen(draft){
 if(!draft||draft.type!=='candle'||!draft._penStart)return null;
 const body=Math.abs(draft.bodyBottom-draft.bodyTop);
 if(!draft._penMoved||body<8)return null; /* sirf click = kuch nahi */
 draft.width=CANDLE_PEN_WIDTH;
 delete draft._penStart;delete draft._penMinY;
 delete draft._penMaxY;delete draft._penMoved;
 return draft}

function addBtn(bar,label,fn,title){const b=document.createElement('button');b.className='btn';b.innerHTML=label;b.title=title||label.replace(/<[^>]+>/g,'');b.onclick=fn;bar.appendChild(b);return b}
function addDiv(bar){const d=document.createElement('div');d.className='div';bar.appendChild(d)}

function renderColors(){colorRow.innerHTML='';
 ['#10b981','#ef4444','#2563eb','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#64748b',...recentColors.filter(c=>!['#10b981','#ef4444','#2563eb','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#64748b'].includes(c))].slice(0,12).forEach(c=>{
  const s=document.createElement('button');s.className='swatch'+(c===color?' active':'');s.style.background=c;s.title=c;
  s.onclick=()=>applyColor(c);colorRow.appendChild(s);});}

function makeSlider(label,min,max,step,val,fmt,onLive){
 const wrap=document.createElement('label');wrap.className='sliderLab';wrap.title=label;
 const inp=document.createElement('input');inp.type='range';inp.min=min;inp.max=max;inp.step=step;inp.value=val;
 const out=document.createElement('b');out.textContent=fmt(val);
 let preSnap=null;
 inp.addEventListener('pointerdown',()=>{preSnap=selItems().length?JSON.stringify(items.map(ser)):null});
 inp.addEventListener('input',()=>{out.textContent=fmt(+inp.value);onLive(+inp.value,preSnap)});
 inp.addEventListener('change',()=>{preSnap=null;save()});
 wrap.append(label,inp,out);bar2.appendChild(wrap);return{inp,out,fmt};
}

function setSnap(v){snapOn=v;snapBtn.textContent=v?'🧲 Snap ON':'🧲 Snap OFF';snapBtn.classList.toggle('active',v);save();schedule()}

function setGrid(v){gridOn=v;gridBtn.textContent=v?'▦ Grid ON':'▦ Grid OFF';save();schedule()}

function setVolume(v){volumeOn=v;volumeBtn.textContent=v?'📊 Volume ON':'📊 Volume OFF';volumeBtn.classList.toggle('active',v);save();schedule()}

function setCompact(v){compact=v;document.body.classList.toggle('compact',v);
 compactBtn.textContent=v?'▦ Normal':'▦ Compact';compactBtn.classList.toggle('active',v);save();schedule()}

function openFibPanel(){fibPanelHidden=false;const s=sel();
 if(!(s&&s.type==='fib'&&selectedIds.size===1)&&tool!=='fib'&&tool!=='fibtrend')setTool('fib');
 fibPanelKey='';renderFibPanel(true)}
function themeButtonLabel(){
 if(themeMode==='light')return '☀️ Light';
 if(themeMode==='dark')return '🌙 Dark';
 return '🖥️ System ('+(dark?'Dark':'Light')+')'}
function syncThemeUI(){
 if(typeof darkBtn!=='undefined'&&darkBtn){
  darkBtn.innerHTML=themeButtonLabel()+' <span aria-hidden="true">▾</span>';
  darkBtn.title='Theme chuno: Light, Dark ya System (default System — device ki theme auto)';
  darkBtn.setAttribute('aria-label','Theme: '+themeMode+'. Theme dropdown kholo')}
 document.querySelectorAll('.themeOption').forEach(b=>{
  const selected=b.dataset.themeMode===themeMode;
  b.classList.toggle('selected',selected);
  b.setAttribute('aria-checked',selected?'true':'false');
  const check=b.querySelector('.themeCheck');
  if(check)check.textContent=selected?'✓':''})}
function applyTheme(saveChoice){
 themeMode=normalizeThemeMode(themeMode,false);
 dark=resolveThemeDark(themeMode,systemPrefersDark());
 document.body.classList.toggle('dark',dark);
 document.documentElement.style.colorScheme=dark?'dark':'light';
 syncThemeUI();
 if(saveChoice)save();
 schedule()}
function setThemeMode(mode){
 themeMode=normalizeThemeMode(mode,false);
 applyTheme(true);
 hint.textContent=themeMode==='system'
  ?'Theme: System — device ki '+(dark?'Dark':'Light')+' theme auto lag gayi, system badle to board bhi badlega.'
  :'Theme: '+(themeMode==='dark'?'Dark':'Light')+' — ye choice save ho gayi.'}
function setDark(v){setThemeMode(v?'dark':'light')}
function setTool(t){
 if(t!=='fibtrend'&&fibTrendPts.length){fibTrendPts=[];if(draft&&draft.type==='fib')draft=null}
 if(t==='fib'||t==='fibtrend')fibPanelHidden=false;
 if(t==='wave'&&tool==='wave'&&waveNext!==0){waveNext=0;curWaveSeries=null;
  hint.textContent='Wave: nayi series shuru — ab 0 origin lagao, line 0→1→2→3→4→5 khud connect hogi.';schedule();return}
 tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===t));
 hint.textContent=HINTS[t]||'';canvas.style.cursor=t==='hand'?'grab':t==='text'?'text':'crosshair';
 if(!['select','hand'].includes(t)){recentTools=[t,...recentTools.filter(x=>x!==t)].slice(0,5);renderRecent();save()}
 schedule()}
const effTool=()=>spacePan?'hand':tool;
function renderRecent(){const bar=$('recentBar');bar.innerHTML='';
 if(!recentTools.length){bar.style.display='none';return}
 bar.style.display='flex';
 const h=document.createElement('div');h.className='rTitle';h.textContent='RECENT';bar.appendChild(h);
 recentTools.forEach(t=>{const b=document.createElement('button');b.className='btn'+(t===tool?' active':'');
  b.innerHTML=TOOLS.find(x=>x[0]===t)?.[1]||t;b.title=TOOLNAME[t];b.onclick=()=>setTool(t);bar.appendChild(b)});}
/* Sirf toolbar ka rang sync karo — select karne se item ka asal
   rang KABHI nahi badalna chahiye (Fib ke har level ka apna rang
   hota hai, select karte hi sab ek rang ho jata tha — Rayyan bug).
   Item ka rang sirf tab badle jab user khud swatch/picker click
   kare, wo kaam applyColor karta hai. */
function syncColorUI(c){if(!c)return;color=c;picker.value=c;renderColors()}
function applyColor(c,custom){syncColorUI(c);
 if(custom){recentColors=[c,...recentColors.filter(x=>x!==c)].slice(0,4)}
 renderColors();
 const s=selItems().filter(i=>i.type!=='image'&&(i.color!==c||i.type==='fib'));
 if(s.length){pushUndo();s.forEach(i=>{i.color=c;if(i.type==='fib')ensureFib(i).levels.forEach(l=>l.color=c)});fibPanelKey='';save();schedule()}}

/* ---------- ⚙ Fib settings panel ---------- */
function fibTarget(){const s=sel();
 if(s&&s.type==='fib'&&selectedIds.size===1)return{kind:ensureFib(s).kind,item:s,key:'item:'+s.id};
 if(tool==='fib')return{kind:'retr',item:null,key:'def:retr'};
 if(tool==='fibtrend')return{kind:'trend',item:null,key:'def:trend'};
 return null}
function refreshFibPanel(){const t=fibTarget();
 if(!t||fibPanelHidden||document.body.classList.contains('present')){$('fibPanel').classList.remove('show');return}
 if(t.key!==fibPanelKey)renderFibPanel(true);else $('fibPanel').classList.add('show')}
function renderFibPanel(force){const panel=$('fibPanel'),t=fibTarget();
 if(!t||fibPanelHidden){panel.classList.remove('show');return}
 fibPanelKey=t.key;
 const levels=t.item?ensureFib(t.item).levels:fibDefaults[t.kind];
 const opts=t.item?t.item:fibDefaultOpts[t.kind];
 const before=()=>{if(t.item)pushUndo()};
 const commitSnap=()=>{if(t.item&&fibEditSnap!==null){
   if(fibEditSnap!==JSON.stringify(items.map(ser))){undoStack.push(fibEditSnap);if(undoStack.length>80)undoStack.shift();redoStack=[]}
   fibEditSnap=null}};
 const snapFocus=()=>{if(t.item&&fibEditSnap===null)fibEditSnap=JSON.stringify(items.map(ser))};
 panel.innerHTML='';
 const h=document.createElement('h3');
 h.innerHTML='<span>⚙ Fib Setting</span>';
 const close=document.createElement('button');close.className='closeBtn';close.textContent='✕';close.title='Panel band karo (⚙ Fib Setting button se wapas)';
 close.onclick=()=>{fibPanelHidden=true;panel.classList.remove('show')};h.appendChild(close);panel.appendChild(h);
 const sub=document.createElement('div');sub.className='sub';
 sub.textContent=(t.kind==='trend'?'Trend Based Fib (A→B→C extension)':'Fib Retracement')+' — '+
  (t.item?'ye selected Fib hai, setting sirf isi par lagegi.':'koi Fib select nahi, ye DEFAULT setting hai — naye Fib par lagegi, pehle se bane par nahi. Board par Fib select karo to usi ki setting khulegi.');
 panel.appendChild(sub);
 const cols=document.createElement('div');cols.className='cols';
 cols.innerHTML='<span>Show</span><span>Level number (apna likho)</span><span>Rang</span><span></span>';panel.appendChild(cols);
 levels.forEach((lv,idx)=>{
  const row=document.createElement('div');row.className='fibRow';
  const chk=document.createElement('input');chk.type='checkbox';chk.checked=lv.show!==false;
  chk.title=fmtFib(lv.v)+' level show/hide';
  chk.onchange=()=>{before();lv.show=chk.checked;save();schedule()};
  const num=document.createElement('input');num.type='number';num.step='0.001';num.min='-2';num.max='10';
  num.value=fmtFib(lv.v);num.title='Level number badlo — maslan 1.618 ki jagah 1.620';
  num.addEventListener('focus',snapFocus);
  num.addEventListener('input',()=>{const v=parseFloat(num.value);
   if(isFinite(v)){lv.v=clamp(v,-2,10);schedule()}});
  num.addEventListener('change',()=>{const v=parseFloat(num.value);
   if(isFinite(v))lv.v=clamp(v,-2,10);else num.value=fmtFib(lv.v);
   levels.sort((a,b)=>a.v-b.v);commitSnap();save();schedule();renderFibPanel(true)});
  const col=document.createElement('input');col.type='color';col.value=/^#[0-9a-f]{6}$/i.test(lv.color||'')?lv.color:'#2563eb';
  col.title='Is level ka rang';
  col.addEventListener('focus',snapFocus);
  col.addEventListener('input',()=>{lv.color=col.value;schedule()});
  col.addEventListener('change',()=>{commitSnap();save();schedule()});
  const del=document.createElement('button');del.className='delBtn';del.textContent='✕';del.title='Ye level delete karo';
  del.onclick=()=>{if(levels.length<=1){hint.textContent='Kam az kam ek level rehna chahiye.';return}
   before();levels.splice(idx,1);save();schedule();renderFibPanel(true)};
  row.append(chk,num,col,del);panel.appendChild(row);});
 const addRow=document.createElement('div');addRow.className='addRow';
 const addInp=document.createElement('input');addInp.type='number';addInp.step='0.001';addInp.min='-2';addInp.max='10';
 addInp.placeholder='Naya level — maslan 1.620';addInp.title='Naya level number likho';
 const addBtnEl=document.createElement('button');addBtnEl.className='btn';addBtnEl.textContent='＋ Level Add';
 const doAdd=()=>{const v=parseFloat(addInp.value);
  if(!isFinite(v)){hint.textContent='Pehle naya level number likho — maslan 1.620';addInp.focus();return}
  const ex=levels.find(l=>Math.abs(l.v-v)<1e-9);
  before();
  if(ex){ex.show=true;hint.textContent=fmtFib(v)+' pehle se hai — show kar diya ✔'}
  else{const pal=['#f59e0b','#ec4899','#06b6d4','#8b5cf6','#10b981','#ef4444','#2563eb'];
   levels.push({v:clamp(v,-2,10),show:true,color:pal[levels.length%pal.length]});
   levels.sort((a,b)=>a.v-b.v);hint.textContent=fmtFib(v)+' level add ho gaya ✔'}
  save();schedule();renderFibPanel(true)};
 addBtnEl.onclick=doAdd;
 addInp.addEventListener('keydown',e=>{if(e.key==='Enter')doAdd()});
 addRow.append(addInp,addBtnEl);panel.appendChild(addRow);
 const btns=document.createElement('div');btns.className='fibBtns';
 const mk=(lab,fn,title)=>{const b=document.createElement('button');b.className='btn';b.textContent=lab;b.title=title||lab;b.onclick=fn;btns.appendChild(b);return b};
 mk('✔ Sab Show',()=>{before();levels.forEach(l=>l.show=true);save();schedule();renderFibPanel(true)});
 mk('✕ Sab Hide',()=>{before();levels.forEach(l=>l.show=false);save();schedule();renderFibPanel(true)});
 mk('↺ Reset',()=>{before();const fresh=factoryFibLevels(t.kind);
   if(t.item)t.item.levels=fresh;else fibDefaults[t.kind]=fresh;
   save();schedule();renderFibPanel(true)},'Factory levels wapas');
 if(t.item){
  mk('⭐ Default Bana Do',()=>{fibDefaults[t.kind]=cloneLevels(levels);
    fibDefaultOpts[t.kind]={showArea:!!opts.showArea,showLabels:opts.showLabels!==false,extendLines:!!opts.extendLines};
    save();hint.textContent='⭐ Ye setting default ban gayi — naye '+(t.kind==='trend'?'Trend Fib':'Fib')+' par yahi lagegi ✔'},
   'Is Fib ki setting naye Fib ke liye default kar do');
  mk('Sab Fib Par Lagao',()=>{pushUndo();let n=0;
    items.forEach(it=>{if(it.type==='fib'&&ensureFib(it).kind===t.kind){
     it.levels=cloneLevels(levels);it.showArea=!!opts.showArea;it.showLabels=opts.showLabels!==false;it.extendLines=!!opts.extendLines;n++}});
    save();schedule();hint.textContent=n+' Fib par ye setting lag gayi ✔'},
   'Is page ke isi qisam ke saare Fib par ye levels lagao');}
 panel.appendChild(btns);
 [['showArea','Area shade (levels ke darmiyan rang)'],
  ['showLabels','Level number labels'],
  ['extendLines','Lines poori screen width tak']].forEach(([key,lab])=>{
  const r=document.createElement('label');r.className='optRow';
  const c=document.createElement('input');c.type='checkbox';
  c.checked=key==='showLabels'?opts.showLabels!==false:!!opts[key];
  c.onchange=()=>{before();opts[key]=c.checked;save();schedule()};
  r.append(c,document.createTextNode(lab));panel.appendChild(r);});
 const note=document.createElement('div');note.className='sub';note.style.marginTop='9px';
 note.textContent=t.kind==='trend'
  ?'Trend Fib: A = shuru, B = impulse ka end, C = retracement ka end. Level ki line = C + (B−A) × level. 1.000 = barabar move, 1.618 = extension target.'
  :'Retracement: 0 se 1 swing hai, 1 se upar wale levels extension hain — checkbox se show karo, number apna likho.';
 panel.appendChild(note);
 panel.classList.add('show');}

/* ---------- Selection / align panel ---------- */

function buildAlignBar(){alignBar.innerHTML='';
 const cnt=document.createElement('span');cnt.id='selCount';alignBar.appendChild(cnt);addDiv(alignBar);
 [['⇤','Left align','left'],['⇔','Center (horizontal)','cx'],['⇥','Right align','right'],
  ['⤒','Top align','top'],['⇕','Middle (vertical)','cy'],['⤓','Bottom align','bottom']
 ].forEach(([lab,title,how])=>{const b=addBtn(alignBar,lab,()=>alignSel(how),title);b.dataset.align=how});
 addDiv(alignBar);
 addBtn(alignBar,'⬆ Layer',()=>layerSel(1),'] — ek layer upar');
 addBtn(alignBar,'⬇ Layer',()=>layerSel(-1),'[ — ek layer neeche');
 addBtn(alignBar,'⇄ Reverse',reverseSel,'Buy ↔ Sell convert — select ki hui cheezen ulti ho jayengi');
 const tradeSetB=addBtn(alignBar,'🎯 Setting',()=>openTradeSettings(),'Position Setting — TP/Entry/SL custom price + lot size (double-click position bhi)');tradeSetB.id='tradeSetBtn';
 const selPngB=addBtn(alignBar,'📸 Selected PNG',exportSelectedPNG,'Sirf select ki hui cheezon ki PNG');selPngB.id='selPngBtn';
 const voiceB=addBtn(alignBar,'▶ Voice',()=>toggleVoicePlay(),'Select ki hui voice note play/pause');voiceB.id='voicePlayBtn';
 const lockB=addBtn(alignBar,'🔒 Lock',toggleLock,'Ctrl+L');lockB.id='lockBtn';
 addBtn(alignBar,'⧉ Copy',copySel,'Ctrl+C');addBtn(alignBar,'⎘ Paste',pasteSel,'Ctrl+V');
 addBtn(alignBar,'🗑',delSel,'Delete');}
let lastSelSig='';
function refreshAlignBar(){const s=selItems();const sig=s.map(i=>i.id+(i.locked?'L':'')).join(',');
 if(sig===lastSelSig)return;lastSelSig=sig;
 alignBar.classList.toggle('show',s.length>0&&!document.body.classList.contains('present'));
 const cnt=$('selCount');if(cnt)cnt.textContent=s.length+' selected';
 alignBar.querySelectorAll('[data-align]').forEach(b=>b.disabled=s.length<2);
 const lb=$('lockBtn');if(lb)lb.textContent=s.length&&s.every(i=>i.locked)?'🔓 Unlock':'🔒 Lock';
 const tb=$('tradeSetBtn');if(tb)tb.disabled=!s.some(i=>i.type==='trade'&&!i.locked);
 const vb=$('voicePlayBtn');if(vb){const v=s.find(i=>i.type==='voice');
  vb.disabled=!v;vb.textContent=v&&playingVoiceId===v.id?'⏸ Voice':'▶ Voice'}
 /* sliders selected ke hisaab se */
 const f=s[0];if(f){if(f.type==='trade'&&typeof qtyInp!=='undefined'&&qtyInp)
   qtyInp.value=clamp(+f.qty||tradeQty,.01,100);
  if(typeof f.lw==='number'){thickness=f.lw;thickCtl.inp.value=f.lw;thickCtl.out.textContent=thickCtl.fmt(f.lw)}
  opacityVal=typeof f.opacity==='number'?f.opacity:1;opCtl.inp.value=opacityVal*100;opCtl.out.textContent=opCtl.fmt(opacityVal*100)}}
function alignSel(how){const s=selItems().filter(i=>!i.locked);if(s.length<2)return;pushUndo();
 const bs=s.map(i=>({i,b:bounds(i)}));
 const minX=Math.min(...bs.map(o=>o.b.x)),maxX=Math.max(...bs.map(o=>o.b.x+o.b.w));
 const minY=Math.min(...bs.map(o=>o.b.y)),maxY=Math.max(...bs.map(o=>o.b.y+o.b.h));
 bs.forEach(({i,b})=>{let dx=0,dy=0;
  if(how==='left')dx=minX-b.x;else if(how==='right')dx=maxX-(b.x+b.w);else if(how==='cx')dx=(minX+maxX)/2-(b.x+b.w/2);
  else if(how==='top')dy=minY-b.y;else if(how==='bottom')dy=maxY-(b.y+b.h);else if(how==='cy')dy=(minY+maxY)/2-(b.y+b.h/2);
  moveItem(i,JSON.parse(JSON.stringify(ser(i))),dx,dy)});
 save();schedule()}
function layerSel(dir,extreme){if(!selectedIds.size)return;pushUndo();
 if(extreme){const s=items.filter(i=>selectedIds.has(i.id)),rest=items.filter(i=>!selectedIds.has(i.id));
  items=dir>0?[...rest,...s]:[...s,...rest];}
 else if(dir>0){for(let k=items.length-2;k>=0;k--)
   if(selectedIds.has(items[k].id)&&!selectedIds.has(items[k+1].id))[items[k],items[k+1]]=[items[k+1],items[k]]}
 else{for(let k=1;k<items.length;k++)
   if(selectedIds.has(items[k].id)&&!selectedIds.has(items[k-1].id))[items[k],items[k-1]]=[items[k-1],items[k]]}
 page().items=items;save();schedule()}
function toggleLock(){const s=selItems();if(!s.length)return;pushUndo();
 const target=!s.every(i=>i.locked);s.forEach(i=>i.locked=target);
 hint.textContent=target?'🔒 Lock ho gaya — ab ye hilega/mitega nahi. Ctrl+L se unlock.':'🔓 Unlock ho gaya.';
 lastSelSig='';save();schedule()}
function copySel(){const s=selItems();if(!s.length)return;
 clipboard=s.map(i=>JSON.parse(JSON.stringify(ser(i))));pasteCount=0;
 hint.textContent=clipboard.length+' cheez copy ho gayi — Ctrl+V se paste karo.'}
function pasteSel(){if(!clipboard.length)return;pushUndo();pasteCount++;
 const off=26*pasteCount,newIds=[],seriesMap=new Map();
 clipboard.forEach(r=>{const c=JSON.parse(JSON.stringify(r));c.id=uid();c.locked=false;
  if(c.type==='wave'&&c.waveSeries){if(!seriesMap.has(c.waveSeries))seriesMap.set(c.waveSeries,uid());c.waveSeries=seriesMap.get(c.waveSeries)}
  moveItem(c,JSON.parse(JSON.stringify(c)),off,off);
  if(c.type==='image'&&c._src){const img=new Image();img.onload=schedule;img.src=c._src;c.img=img}
  items.push(c);newIds.push(c.id)});
 selectedIds=new Set(newIds);setTool('select');save();schedule()}

function delSel(){const s=selItems();if(!s.length)return;
 const locked=s.filter(i=>i.locked);
 if(locked.length===s.length){hint.textContent='🔒 Locked hai — pehle Ctrl+L se unlock karo.';return}
 pushUndo();const ids=new Set(s.filter(i=>!i.locked).map(i=>i.id));
 items=items.filter(i=>!ids.has(i.id));page().items=items;
 if(typeof stopVoicePlayback==='function'&&playingVoiceId&&
  !items.some(i=>i.id===playingVoiceId))stopVoicePlayback();
 selectedIds=new Set([...selectedIds].filter(id=>!ids.has(id)));lastSelSig='';save();schedule()}
function duplicate(){const s=selItems();if(!s.length)return;pushUndo();const newIds=[],seriesMap=new Map();
 s.forEach(it=>{const c=JSON.parse(JSON.stringify(ser(it)));c.id=uid();c.locked=false;
  if(c.type==='wave'&&c.waveSeries){if(!seriesMap.has(c.waveSeries))seriesMap.set(c.waveSeries,uid());c.waveSeries=seriesMap.get(c.waveSeries)}
  moveItem(c,JSON.parse(JSON.stringify(c)),26,26);
  if(c.type==='image')c.img=it.img;
  items.push(c);newIds.push(c.id)});
 selectedIds=new Set(newIds);lastSelSig='';save();schedule()}

/* ---------- ⇄ Reverse (Buy <-> Sell) ----------
   Select ki hui cheezon ko ek horizontal axis par mirror karo:
   buy setup sell ban jata hai, sell setup buy. Poora group ek hi
   axis par ulta hota hai, is liye andar ke rishtay waisay rehte
   hain (FVG candles ke saath, entry confirmation ke saath, SL
   next PDRA ke paar, trade RR bilkul wahi — mirror me faaslay
   nahi badalte). Ek akeli cheez apne center par ulti hoti hai
   (akela FVG box wahi jagah, sirf rang/label ulta).
   Volume bars neeche hi rehte hain, sirf rang ulta hota hai.
   Title aur neeche wali detail notes apni jagah rehte hain,
   un ke lafz ultay ho jate hain (HH->LL, Supply->Demand...).
   Dobara Reverse karne se asal haalat wapas aa jati hai. */
const REVERSE_PAIRS=[['HH','LL'],['HL','LH'],['LONG','SHORT'],['Long','Short'],
 ['BUY','SELL'],['Buy','Sell'],['buy','sell'],['BULL','BEAR'],['Bull','Bear'],
 ['bull','bear'],['Bullish','Bearish'],['bullish','bearish'],
 ['UPTREND','DOWNTREND'],['Uptrend','Downtrend'],['uptrend','downtrend'],
 ['ACCUMULATION','DISTRIBUTION'],['Accumulation','Distribution'],
 ['accumulation','distribution'],['Supply','Demand'],['supply','demand'],
 ['Resistance','Support'],['resistance','support'],
 ['Premium','Discount'],['premium','discount'],
 ['Markup','Markdown'],['markup','markdown'],['Spring','UTAD'],
 ['spring','utad'],['SOS','SOW'],['LPSY','LPS'],['PSY','PS'],['SC','BC'],
 ['Top','Bottom'],['top','bottom'],['Ascending','Descending'],
 ['ascending','descending'],['Higher','Lower'],['higher','lower'],
 ['Highs','Lows'],['highs','lows'],['High','Low'],['high','low'],
 ['Upar','Neeche'],['upar','neeche'],['Reject','Bounce'],
 ['rejection','bounce'],['mehnga','sasta'],[' 100%',' 0%']];
function reverseText(t){
 if(!t||t==='PREMIUM DISCOUNT')return t;
 let out=String(t);
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 REVERSE_PAIRS.forEach(([a,b],i)=>{
  out=out.replace(new RegExp('\\b'+esc(a)+'\\b','g'),'\uE000'+i+'\uE001')});
 REVERSE_PAIRS.forEach(([a,b])=>{
  out=out.replace(new RegExp('\\b'+esc(b)+'\\b','g'),a)});
 REVERSE_PAIRS.forEach(([a,b],i)=>{
  out=out.split('\uE000'+i+'\uE001').join(b)});
 return out}
const REVERSE_COLORS={'#10b981':'#ef4444','#ef4444':'#10b981',
 '#059669':'#dc2626','#dc2626':'#059669','#047857':'#b91c1c',
 '#b91c1c':'#047857','#22c55e':'#f87171','#f87171':'#22c55e'};
const reverseColor=c=>REVERSE_COLORS[String(c||'').toLowerCase()]||c;
function reverseKeepPlace(it,axis){
 if(it.vol)return true;
 if(it.type!=='tag'&&it.type!=='text')return false;
 const t=it.text||'';
 if(/^[A-Z][A-Z +\-—\/]{4,}$/.test(t))return true; /* title apni jagah */
 return (it.fs===13&&Math.abs(it.y-axis)>240)||t.length>=34}
function reverseItems(list){
 if(!list||!list.length)return 0;
 /* Axis: chart wali cheezon ke group ka vertical center.
    Volume/detail/title axis me nahi gine jate, warna poora
    template select karne par axis neeche khisak jayega. */
 const chart=list.filter(i=>i.type!=='volbar'&&!i.vol&&
  !(i.type==='tag'&&(/^[A-Z][A-Z +\-—\/]{4,}$/.test(i.text||'')||
   (i.fs===13&&(i.text||'').length>=24))));
 const src=chart.length?chart:list;
 let axis;
 if(src.length===1&&src[0].type==='trade')axis=src[0].entry;
 else{let lo=Infinity,hi=-Infinity;
  src.forEach(i=>{const b=bounds(i);lo=Math.min(lo,b.y);hi=Math.max(hi,b.y+b.h)});
  axis=(lo+hi)/2}
 const my=y=>2*axis-y;
 list.forEach(it=>{
  switch(it.type){
   case 'candle':{const bt=my(it.bodyBottom),bb=my(it.bodyTop),
     hy=my(typeof it.lowY==='number'?it.lowY:it.bodyBottom),
     ly=my(typeof it.highY==='number'?it.highY:it.bodyTop);
    it.bodyTop=bt;it.bodyBottom=bb;it.highY=hy;it.lowY=ly;
    it.side=it.side==='bull'?'bear':'bull';
    it.color=it.side==='bull'?'#10b981':'#ef4444';break}
   case 'volbar':it.color=reverseColor(it.color);break;
   case 'zone':{const y1=my(it.y2),y2=my(it.y1);it.y1=y1;it.y2=y2;
    it.label=reverseText(it.label||'');
    if(it.label==='Demand'){it.color='#10b981';it.dir='buy'}
    else if(it.label==='Supply'){it.color='#ef4444';it.dir='sell'}
    else if(REVERSE_COLORS[String(it.color||'').toLowerCase()]){
     it.color=reverseColor(it.color);
     it.dir=it.color==='#ef4444'||it.color==='#dc2626'?'sell':'buy'}
    else{/* OB/FVG neutral rang (cyan/purple): buy samajh kar sell
       karo, agli dafa wapas buy — rang se direction saaf dikhe */
     it.dir=it.dir==='sell'?'buy':'sell';
     it.color=it.dir==='sell'?'#ef4444':'#10b981'}
    break}
   case 'line':case 'arrow':case 'measure':
    if(!it.vol){it.y1=my(it.y1);it.y2=my(it.y2)}
    it.color=reverseColor(it.color);break;
   case 'hline':case 'pool':
    it.y=my(it.y);if(it.label)it.label=reverseText(it.label);
    it.color=reverseColor(it.color);break;
   case 'fib':ensureFib(it);
    it.y1=my(it.y1);it.y2=my(it.y2);it.y3=my(it.y3);
    it.color=reverseColor(it.color);break;
   case 'trade':
    it.entry=my(it.entry);it.tp=my(it.tp);it.sl=my(it.sl);break;
   case 'wave':it.y=my(it.y);break;
   case 'pen':it.points=it.points.map(p=>({x:p.x,y:my(p.y)}));
    it.color=reverseColor(it.color);break;
   case 'image':it.y=my(it.y+it.h);it.flipY=!it.flipY;break;
   case 'voice':it.y=my(it.y+(it.h||54));it.text=reverseText(it.text||'Voice note');break;
   case 'text':case 'tag':
    it.text=reverseText(it.text);it.color=reverseColor(it.color);
    if(!reverseKeepPlace(it,axis))it.y=my(it.y)+((it.fs||17)-3);
    break;
   default:
    if(typeof it.y==='number')it.y=my(it.y);
    if(it.color)it.color=reverseColor(it.color);
  }});
 return list.length}
function reverseSel(){
 const s=selItems();
 if(!s.length){hint.textContent='⇄ Reverse: pehle kuch select karo, phir right-click → Reverse.';return}
 const locked=s.filter(i=>i.locked),free=s.filter(i=>!i.locked);
 if(!free.length){
  hint.textContent='🔒 Locked hai — Reverse nahi hoga. Pehle Ctrl+L ya right-click se unlock karo.';
  return}
 pushUndo();reverseItems(free);lastSelSig='';save();schedule();
 hint.textContent='⇄ Reverse ho gaya — Buy ↔ Sell convert ('+free.length+
  ' cheez'+(free.length>1?'en':'')+'). Dobara Reverse = wapas asal.'+
  (locked.length?' 🔒 '+locked.length+' locked cheez nahi ulti — pehle unlock karo.':'')}

/* ---------- Wave 0-5 series (line connect) ---------- */
const WAVE_BLUE='#3b82f6';
function normalizeWaves(){
 /* Har wave series hamesha 0 se shuru hogi: (0) origin, phir (1)..(5).
    Purana autosave 1-5 wala ho to load par har series apni tartib se
    renumber ho jayegi (1,2,3,4,5 -> 0,1,2,3,4), taake board par kabhi
    series 1 se shuru na dikhe. Nayi series bhi 0 se hi banti hai. */
 const groups=[],byId=new Map();
 const newGroup=id=>{const g={id:id||uid(),list:[]};groups.push(g);
  if(id)byId.set(id,g);return g};
 items.forEach((it,idx)=>{if(it.type!=='wave')return;
  const m=String(it.text??'').match(/-?\d+/);
  let n=m?parseInt(m[0],10):(typeof it.waveNum==='number'?it.waveNum:NaN);
  if(!(n>=0&&n<=5))n=idx;
  it._waveOld=n;it._waveOrder=idx;
  let g=it.waveSeries?byId.get(it.waveSeries):null;
  if(!g&&it.waveSeries)g=newGroup(it.waveSeries);
  if(!g){
   /* Bina series wale purane waves: 0 ya 1 aate hi nayi series,
      baaki number us series me jisme pichla number maujood ho. */
   if(n!==0&&n!==1){
    for(let k=groups.length-1;k>=0&&!g;k--)
     if(groups[k].list.length<6&&
        groups[k].list.some(x=>x._waveOld===n-1)&&
        !groups[k].list.some(x=>x._waveOld===n))g=groups[k];
    if(!g)for(let k=groups.length-1;k>=0&&!g;k--)
     if(groups[k].list.length<6)g=groups[k];
   }
   if(!g)g=newGroup(null);
   it.waveSeries=g.id;
  }
  g.list.push(it)});
 const finalGroups=[];
 groups.forEach(g=>{
  const sorted=g.list.slice().sort((a,b)=>
   (a._waveOld-b._waveOld)||(a._waveOrder-b._waveOrder));
  for(let start=0;start<sorted.length;start+=6){
   const chunk=sorted.slice(start,start+6);
   const chunkId=start===0?g.id:(g.id+'_part'+(start/6+1));
   chunk.forEach((it,k)=>{
    it.waveSeries=chunkId;it.waveNum=k;it.text=String(k);
    if(!it.color||['#10b981','#059669'].includes(String(it.color).toLowerCase()))
     it.color=WAVE_BLUE;
    delete it._waveOld;delete it._waveOrder});
   finalGroups.push({id:chunkId,size:chunk.length,
    lastOrder:Math.max(...chunk.map(it=>items.indexOf(it)))});
  }});
 /* Agla number aakhri adhoori series se aage; mukammal 0-5 ke baad
    nayi series phir 0 origin se. Renumber ke baad purani 1-5 series
    0-4 ban jati hai, is liye agla point (5) usi series me lagega. */
 const last=finalGroups.slice().sort((a,b)=>a.lastOrder-b.lastOrder).pop();
 if(last&&last.size<6){curWaveSeries=last.id;waveNext=last.size}
 else{curWaveSeries=null;waveNext=0}
}
function waveGroups(){
 const map=new Map();
 items.forEach(it=>{if(it.type!=='wave')return;
  const key=it.waveSeries||('solo_'+it.id);
  if(!map.has(key))map.set(key,[]);map.get(key).push(it)});
 map.forEach(g=>g.sort((a,b)=>(typeof a.waveNum==='number'?a.waveNum:parseInt(a.text,10)||0)-(typeof b.waveNum==='number'?b.waveNum:parseInt(b.text,10)||0)));
 return[...map.values()].filter(g=>g.length>1);
}
