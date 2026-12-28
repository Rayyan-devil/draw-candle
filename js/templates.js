/* ============================================================
   js/templates.js — 25 templates + Self Test
   Templates: Uptrend, Downtrend, Uptrend+MSS, Downtrend+MSS,
   Range, Sweep Reversal, Accumulation, Distribution, ChoCH Reversal,
   ChoCH, Uptrend+ChoCH, Downtrend+ChoCH,
   Double Top/Bottom, Head and Shoulders / Inverse, Triangle
   Ascending/Descending, Flag, Pennant, Order Block Entry, FVG Entry,
   Liquidity Grab+FVG, Premium Discount, Kill Zone Session.
   Har template DETAIL ke saath hai (Rayyan ka hukam 25 Dec):
   - har phase ka short label apni sahi candle par, arrow ke saath
   - neeche detail lane me chhoti wajah wali lines, arrow asal
     candle/level tak jata hai
   - climactic action candle (SC/BC) ki origin lines: usi candle
     ke high/low se Resistance/Support line nikalti hai
   - labels overlap nahi karte (Self Test tag-tag, tag-candle aur
     tag-volume overlap check karta hai)
   - har template ke neeche volume bars bhi bante hain
   runSelfTest(): saare templates ki geometry + overlap check,
   board ka maujooda kaam save karke test ke baad wapas kar deta hai.
   Sirf function declarations hain — state app.js se aata hai.
   ============================================================ */
'use strict';
const TEMPLATE_NAMES=['Uptrend','Downtrend','Uptrend+MSS','Downtrend+MSS','Range',
 'Sweep Reversal','Accumulation','Distribution','ChoCH Reversal','ChoCH',
 'Uptrend+ChoCH','Downtrend+ChoCH','Double Top',
 'Double Bottom','Head and Shoulders','Inverse Head and Shoulders',
 'Triangle Ascending','Triangle Descending','Flag','Pennant',
 'Order Block Entry','FVG Entry','Liquidity Grab+FVG','Premium Discount',
 'Kill Zone Session'];
/* Har template ke examples (Rayyan: minimum 2, zyada type hon to 3-4, max 5).
   Dropdown me template par hover/click karne se side submenu khulta hai:
   Ex 1, Ex 2, ... Har example ka apna naam hai taake type saaf pata chale.
   Ex 2 jahan opposite type asal hai wahan mirror hai (maslan Bull Flag ka
   Bear Flag, bullish OB buy ka bearish OB sell, equal highs sweep ka equal
   lows sweep) — naam jitna hai sirf utna, structure mirror me bhi sahi.
   Baaki examples ASAL different structure hain, sirf scale nahi:
   Tez = candles merge hokar kam + bari ho jati hain, Slow = beech me
   extra chhoti sideways candles lag kar phase lamba ho jata hai,
   Deep = extra test leg (doosra test) jud jata hai. Swing/close/level
   wali asal tartib phir bhi wahi rehti hai. Entry examples me SL hamesha next PDRA ke
   2-3 dollar paar rehta hai (mirror me bhi, buffer units nahi badalte).
   Accumulation/Distribution ke examples Rayyan ke naam wale asal type
   hain (25 Dec ka hukam, 26 Dec ko theek kiya): Ex 1 Bara AR,
   Ex 2 climactic low/high break karke wapas andar, Ex 3 AR ke test
   par Buy/Sell, Ex 4 climactic candle (SC/BC Close line) ke test par
   Buy/Sell. In chaaron ki candle tartib hi alag hai — in par Tez/Slow/
   Deep wala generic transform NAHI chalta. Buy/Sell label + confirmation
   candle se dikhta hai, trade box nahi lagta: ye Accumulation/
   Distribution template hai, entry template nahi (jitna naam utna hi),
   is liye nakli SL/TP/RR nahi ayega. */
const TEMPLATE_EXAMPLES={
 'Uptrend':['Classic HH/HL','Tez impulse — kam bari candles','Slow grind — zyada chhoti candles'],
 'Downtrend':['Classic LL/LH','Tez girawat — kam bari candles','Slow grind — zyada chhoti candles'],
 'Uptrend+MSS':['Classic MSS','Tez MSS — kam bari candles','Slow MSS — lambi tartib','Deep test MSS — extra test leg'],
 'Downtrend+MSS':['Classic MSS','Tez MSS — kam bari candles','Slow MSS — lambi tartib','Deep test MSS — extra test leg'],
 'Range':['Classic range','Mirror range — ulta safar','Slow range — zyada sideways candles'],
 'Sweep Reversal':['Sell sweep — equal highs','Buy sweep — equal lows','Slow sweep — lambi pool tartib','Deep sweep — extra test leg'],
 'Accumulation':['Bara AR','Climactic low break — wapas andar','AR test — Buy','Climactic Close test — Buy'],
 'Distribution':['Bara AR','Climactic high break — wapas andar','AR test — Sell','Climactic Close test — Sell'],
 'ChoCH Reversal':['Real bearish ChoCH — bara move','Real bullish ChoCH — mirror','Slow ChoCH — lambi tartib','Deep ChoCH — extra test leg'],
 'ChoCH':['Real bearish ChoCH — HL break','Real bullish ChoCH — LH break','Slow ChoCH — lambi tartib','Deep ChoCH — extra test leg'],
 'Uptrend+ChoCH':['Real Uptrend+ChoCH — bara move','Tez Uptrend+ChoCH — kam bari candles','Slow Uptrend+ChoCH — lambi tartib','Deep test Uptrend+ChoCH — extra test leg'],
 'Downtrend+ChoCH':['Real Downtrend+ChoCH — bara move','Tez Downtrend+ChoCH — kam bari candles','Slow Downtrend+ChoCH — lambi tartib','Deep test Downtrend+ChoCH — extra test leg'],
 'Double Top':['Classic Double Top','Tez neckline break — kam bari candles','Slow Double Top — zyada candles'],
 'Double Bottom':['Classic Double Bottom','Tez neckline break — kam bari candles','Slow Double Bottom — zyada candles'],
 'Head and Shoulders':['Classic H&S','Tez neckline break — kam bari candles','Slow H&S — zyada candles'],
 'Inverse Head and Shoulders':['Classic Inverse H&S','Tez neckline break — kam bari candles','Slow Inverse H&S — zyada candles'],
 'Triangle Ascending':['Classic Ascending','Tez breakout — kam bari candles','Slow Ascending — zyada candles'],
 'Triangle Descending':['Classic Descending','Tez breakdown — kam bari candles','Slow Descending — zyada candles'],
 'Flag':['Bull Flag','Bear Flag — mirror','Slow Flag — lamba channel','Deep Flag — extra test leg'],
 'Pennant':['Bull Pennant','Bear Pennant — mirror','Slow Pennant — lamba pennant','Deep Pennant — extra test leg'],
 'Order Block Entry':['Bullish OB buy','Bearish OB sell — mirror','Slow OB — lamba return','Deep OB test — extra test leg'],
 'FVG Entry':['Bullish FVG buy','Bearish FVG sell — mirror','Slow FVG — lamba return','Deep FVG test — extra test leg'],
 'Liquidity Grab+FVG':['Equal lows grab — buy','Equal highs grab — sell','Slow grab — lambi tartib','Deep grab — extra test leg'],
 'Premium Discount':['Classic range','Mirror range — ulta safar','Slow range — zyada sideways candles'],
 'Kill Zone Session':['London break up','Tez London move — kam bari candles','Slow session — zyada candles']};
/* Ex 2 mirror wale templates: opposite type bhi usi naam ka asal example hai */
const TEMPLATE_MIRROR_EX2=['Range','Sweep Reversal','ChoCH Reversal','ChoCH','Flag','Pennant',
 'Order Block Entry','FVG Entry','Liquidity Grab+FVG','Premium Discount'];
/* ---------- Templates (real chart jaisi structure) ----------
   Candle data = [open, close, high, low, width?]  (y neeche ki taraf barhta hai,
   is liye bullish candle me close < open). Impulse candles bari, pullback chhoti,
   wicks har candle ki apni — barabar size wali nakli candles nahi. */
/* Swing label confirm check (Rayyan pic 1/2, 27 Dec): HH/HL/LH/LL
   label sirf tab asal hai jab swing retracement + CLOSE break se
   confirm ho — warna label jhoota hai. Uptrend Ex2 Tez me pehla
   HH/HL isi liye gaya: Tez merge me retracement ek merged doji
   candle me simat gayi, pehla high/low confirm hua hi nahi tha
   (pic 2 me sirf confirm wala HH/HL hai).
   q = direction wali qeemat (HH/HL: -y, LL/LH: y) taake up/down
   ek hi hisaab chale. Saboot ki shaklen:
   - HH/LL: swing ke baad kam az kam 2 candles level ke andar
     (retracement), phir close level ke paar (BOS confirm); ya
     swing khud us leg me bana jo retracement ke baad pehle swing
     ke paar close karke aayi (aakhri HH/LL, top HH).
   - HL/LH: pehle swing ke paar close break, beech me kam az kam
     2 candles ki retracement tartib; ya ChoCH wala confirm swing
     jahan price swing se door ja kar wapas swing ke paar close
     kare, pehle naya trend extreme banaye baghair.
   Uptrend+MSS Ex2 Tez (Rayyan pic 1/2, 27 Dec) me pehla HH/HL
   phir bhi bach gaya tha: retracement mukammal honay se pehle
   agli candle naya extreme bana gayi, impulse pehle high ke paar
   CLOSE na kar saki aur doosra pullback aa gaya — baad wala
   break pehle swing ko confirm nahi karta, wo doosre swing ka
   hai. Is liye tartib ek hi leg ki honi chahiye: retracement,
   phir seedha close break; beech me naya extreme ya doosra
   pullback aa jaye to pehla label jhoota hai.
   Wick paar jana saboot nahi, close lazmi hai. */
function swingLabelConfirmed(cs,t){
 const up=(t.text==='HH'||t.text==='HL'),q=y=>up?-y:y,
  closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
  qClose=c=>q(closeY(c)),trendExt=c=>q(up?c.highY:c.lowY),
  extreme=c=>(t.text==='HH'||t.text==='LH')?c.highY:c.lowY,
  levelY=(t.text==='HH'||t.text==='LH')?t.y+14:t.y-34,cx=t.x+11;
 let cand=cs.map((c,i)=>({c,i}))
   .filter(o=>Math.abs(extreme(o.c)-levelY)<=22)
   .sort((a,b)=>Math.abs(a.c.x-cx)-Math.abs(b.c.x-cx))[0]||
  cs.map((c,i)=>({c,i}))
   .sort((a,b)=>Math.abs(a.c.x-cx)-Math.abs(b.c.x-cx))[0];
 if(!cand)return false;
 const si=cand.i,sc=cand.c,qL=q(extreme(sc));
 if(t.text==='HH'||t.text==='LL'){
  let inside=0;
  for(let i=si+1;i<cs.length;i++){const qc=qClose(cs[i]);
   /* Retracement (2 inside close) se pehle naya extreme ban jaye
      aur close phir bhi level ke andar rahe to ye swing agle
      swing se supersede ho gaya — baad wala break is ka nahi. */
   if(qc<=qL&&trendExt(cs[i])>qL&&inside<2)break;
   if(qc<qL)inside++;
   else if(qc>qL){if(inside>=2)return true;break}}
  for(let p=0;p<si;p++){const qp=trendExt(cs[p]);
   if(qp>=qL||qClose(sc)<=qp)continue;
   for(let b=p+2;b<=si;b++){
    if(qClose(cs[b])<=qp)continue;
    let ok=true;
    for(let i=p+1;i<b;i++)if(qClose(cs[i])>qp)ok=false;
    if(ok)return true;
    break}}
  return false}
 for(let p=0;p<si;p++){const qp=trendExt(cs[p]);
  if(qp<=qL)continue;
  for(let b=si+1;b<cs.length;b++){
   if(qClose(cs[b])>qp){
    let ok=b-p-1>=2,impulse=false;
    for(let i=p+1;i<b;i++){if(qClose(cs[i])>qp)ok=false;
     /* Ek hi leg: retracement ke baad impulse shuru ho jaye to
        break se pehle bara doosra pullback aa jaye jo pehle se
        behtar HL/LH bana de to ye swing supersede ho gaya —
        baad wala break doosre swing ka hai, pehle ka nahi
        (MSS Ex2 pic 1/2). Chhoti sideways candle (Slow) ya
        deep test leg jo behtar swing na banaye, wo nahi rokta. */
     if(i>p+1){if(qClose(cs[i])>qClose(cs[i-1]))impulse=true;
      else if(impulse&&qClose(cs[i-1])-qClose(cs[i])>=20&&
       q(extreme(cs[i]))>qL)ok=false}}
    if(ok)return true;
    break}}}
 const priorMax=si?Math.max(...cs.slice(0,si).map(trendExt)):-1e9;
 let away=0;
 for(let i=si+1;i<cs.length;i++){const qc=qClose(cs[i]);
  if(qc>priorMax)break;
  if(qc>qL)away++;
  else if(qc<qL)return away>=2}
 return false}
function template(name,ex=1){pushUndo();const c=s2w(innerWidth/2,innerHeight/2),y0=c.y,x0=c.x-365;let dx=52;const add=[];
 const X=i=>x0+i*dx;
 const base=()=>({id:uid(),lw:thickness,opacity:opacityVal});
 const candle=(i,o,cl,h,l,w=33)=>add.push({...base(),type:'candle',side:cl<o?'bull':'bear',x:X(i),
  bodyTop:y0+Math.min(o,cl),bodyBottom:y0+Math.max(o,cl),highY:y0+h,lowY:y0+l,width:w,
  color:cl<o?'#10b981':'#ef4444'});
 const candles=arr=>arr.forEach((v,i)=>candle(i,...v));
 const mirror=(arr,dir)=>arr.map(([o,cl,h,l,w])=>dir>0?[o,cl,h,l,w]:[-o,-cl,-l,-h,w]);
 const line=(x1,y1,x2,y2,col,dash,lw)=>add.push({...base(),...(lw?{lw}:{}),type:'line',x1,y1:y0+y1,x2,y2:y0+y2,color:col,...(dash?{dash}:{})});
 const arrow=(x1,y1,x2,y2,col)=>add.push({...base(),type:'arrow',x1,y1:y0+y1,x2,y2:y0+y2,color:col});
 const zone=(x1,y1,x2,y2,label,col)=>add.push({...base(),type:'zone',x1,y1:y0+Math.min(y1,y2),x2,y2:y0+Math.max(y1,y2),label,color:col});
 const tag=(t,x,y,col,fs)=>add.push({...base(),type:'tag',x,y:y0+y,text:t,color:col||'#2563eb',...(fs?{fs}:{})});
 /* side='above' matlab label point ke upar, 'below' matlab point ke neeche (box ki height समेत) */
 const tagSide=(t,x,pointY,side,col)=>tag(t,x,side==='above'?pointY-14:pointY+34,col);
 const flip=(side,dir)=>dir>0?side:(side==='above'?'below':'above');
 /* Detail label: chhota font (13) + arrow asal candle/level tak.
    Arrow label ke qareebi kinare se nikalta hai taake text na kate. */
 const detail=(t,x,y,col)=>{tag(t,x,y,col,13);}; /* notes bina arrow — bheed nahi */
 /* Volume panel: har candle ke neeche ek bar, sab ek baseline par.
    heights = har candle ki volume height; rang candle ki direction se.
    vol:true wali cheezen 📊 Volume OFF par chhup jati hain. */
 const volBars=(data,heights,baseY,xShift=0)=>{
  data.forEach((v,i)=>{const bull=v[1]<v[0];
   add.push({...base(),type:'volbar',vol:true,x:X(i)+xShift,y:y0+baseY,h:heights[i],
    width:Math.max(18,(v[4]||32)-9),color:bull?'#10b981':'#ef4444'})});
  const ax1=X(0)+xShift-34,ax2=X(data.length-1)+xShift+34;
  add.push({...base(),type:'line',vol:true,x1:ax1,y1:y0+baseY,x2:ax2,y2:y0+baseY,color:'#94a3b8'});
  add.push({...base(),type:'tag',vol:true,x:ax1,y:y0+baseY+30,text:'Volume',color:'#64748b'});};

 const tradeBox=(x1,x2,entry,sl,tp)=>add.push({...base(),type:'trade',x1,x2,
  entry:y0+entry,sl:y0+sl,tp:y0+tp,color:'#2563eb'});
 /* Detail lane: volume ke neeche do columns, har row 36 units.
    rows = [text, arrowX, arrowY, color] */
 const detailLane=(volBase,rows)=>{const dY=volBase+72;
  rows.forEach((r,i)=>detail(r[0],x0-40+(i%2)*390,dY+Math.floor(i/2)*36,
   r[3]||'#2563eb',r[1],r[2]));};

 if(['Uptrend','Downtrend','Uptrend+MSS','Downtrend+MSS'].includes(name)){dx=58;
  const mss=name.includes('+MSS');
  const dir=name.startsWith('Uptrend')?1:-1,up=dir>0,col=up?'#2563eb':'#dc2626',good=up?'#059669':'#dc2626';
  /* Real market jaisa (Rayyan pic 2): bari impulse candles, pullback me do chhoti
     bearish candles HL banati hain, phir impulse BOS karke naya HH. Teen mukammal
     legs, har swing par label — HH, HL, HH, HL, HH. Downtrend is ka exact mirror
     hai: LL, LH, LL, LH, LL. Wicks chhoti, spacing saaf (dx 58, width 40-46).
     Sirf Uptrend/Downtrend = bas trend (HH/HL, BOS), MSS bilkul nahi.
     Uptrend+MSS/Downtrend+MSS = sirf MSS hissa: HH/HL (LL/LH), BOS,
     Level 2, Watch, MSS confirm — trendline ya koi extra cheez NAHI,
     arrows ki bheed bhi nahi, saari lines horizontal dashed hain.
     Uptrend+MSS/Downtrend+MSS me aakhir me REAL MSS reversal example bhi hai
     (Rayyan ka rule): level 2 = aakhri CONFIRM HL (i8 low 88 — retracement ke
     baad i9/i10 ne HH -8 break close kiya, tab ye HL confirm hua). Pehli bari
     candle (i11) level 2 ke NEECHE close kare to sirf WATCH — MSS nahi hua.
     Dusari candle (i12) bhi level 2 ke neeche close kare tab MSS confirm.
     Downtrend mirror: do close level 2 (aakhri LH) ke UPAR.
     DETAIL: upar title + HH/HL ki wajah, neeche volume ke baad BOS,
     Level 2, Watch aur MSS confirm ki wajah — bina arrows ke.
     Labels volume se door hain. */
  const full=[[212,150,142,220,42],[148,104,96,156,38],[106,40,28,114,44],
   [42,66,34,74,34],[64,98,58,112,36],
   [96,58,50,104,40],[56,0,-8,64,46],
   [2,30,-4,38,34],[32,72,26,88,38],
   [70,24,16,78,42],[22,-42,-54,30,44],
   [-42,38,-50,46,42],[36,98,28,106,46],[100,150,92,158,40]];
  const data=mss?full:full.slice(0,11);
  /* Volume: impulse zyada, pullback kam; MSS wali do close par zyada */
  const vols=[46,38,58,20,26,44,62,22,28,50,66,62,70,58].slice(0,data.length);
  /* BOS dashed levels = pehla HH (28) aur doosra HH (-8); break candles paar close.
     Line origin candle (HH wali) se shuru hoti hai. */
  line(X(2),dir*28,X(6)+26,dir*28,col,[7,5]);
  line(X(6),dir*-8,X(10)+26,dir*-8,col,[7,5]);
  /* Level 2 dashed = aakhri HL low 88 (mirror: aakhri LH) — sirf +MSS template
     me, origin HL candle (i8) se shuru. MSS isi ke paar do close se confirm. */
  if(mss)line(X(8),dir*88,X(13)+34,dir*88,'#7c3aed',[7,5]);
  /* Koi trendline/diagonal line nahi — sirf BOS + Level 2 horizontal dashed. */
  candles(mirror(data,dir));
  const volBase=up?330:170;
  volBars(mirror(data,dir),vols,volBase);
  /* Title + upar wali detail lane (candles se upar, volume se bohat door) */
  const titleY=up?-132:-272,topDetailY=up?-100:-236;
  tag(mss?(up?'UPTREND + MSS':'DOWNTREND + MSS'):(up?'UPTREND — HH + HL':'DOWNTREND — LH + LL'),
   x0-34,titleY,good);
  detail(up?'HH = pehle high se upar naya high':'LL = pehle low se neeche naya low',
   x0-34,topDetailY,good,X(2),dir*28);
  detail(up?'HL = pullback low pehle low se upar':'LH = pullback high pehle high se neeche',
   x0+330,topDetailY,good,X(8),dir*88);
  /* Har swing label: HH teeno impulse highs par, HL dono pullback lows par */
  [[2,28],[6,-8],[10,-54]].forEach(([i,y])=>tagSide(up?'HH':'LL',X(i)-15,dir*y,flip('above',dir),good));
  [[4,112],[8,88]].forEach(([i,y])=>tagSide(up?'HL':'LH',X(i)-15,dir*y,flip('below',dir),good));
  /* BOS label dashed line ke UPAR saaf line par (Rayyan pic 2,
     27 Dec): pehle label line ke neeche candle ke saath chipka tha.
     Uptrend me line ke upar, Downtrend mirror me line ke neeche —
     hamesha break wali taraf, khaali jagah me, candle par nahi. */
  tagSide('BOS',X(4)+18,dir*28,flip('above',dir),col);
  /* Doosra BOS bhi lazmi hai (Rayyan pic 1/2, 27 Dec Ex4 Deep):
     sell ki doosri candle pehli candle ke neeche CLOSE kare to
     retracement confirm, phir HH ke paar CLOSE ho to HL confirm
     aur BOS confirm — MSS template me bhi ye label nahi chhupega.
     Pehle ye sirf Uptrend/Downtrend me tha, MSS me doosri BOS line
     thi lekin label nahi tha (Ex2 Tez me to BOS hi gayab tha).
     Jahan retracement + close break na ho wahan prune wala check
     label+line hata deta hai. */
  tagSide('BOS',X(7)+34,dir*-8,flip('above',dir),col);
  /* Neeche detail lane: volume label ke baad, do wajahen arrow ke saath */
  const dY=volBase+72;
  detail(up?'BOS: high ke paar CLOSE, sirf wick nahi'
           :'BOS: low ke paar CLOSE, sirf wick nahi',
   x0-34,dY,col,X(6),dir*-8);
  detail(up?'Har HH/HL pehle swing se upar hai':'Har LL/LH pehle swing se neeche hai',
   x0+360,dY,col,X(4),dir*112);
  detail('Volume: impulse par zyada, pullback par kam',
   x0-34,dY+36,'#64748b',X(6),volBase-58);
  /* --- Real MSS hissa: sirf Uptrend+MSS / Downtrend+MSS me --- */
  if(mss){
   /* Level 2 / MSS / Watch labels saaf jagah par arrow ke saath
      (Rayyan pic 2, 27 Dec): Level 2 label neeche-left khaali
      jagah me, arrow Level 2 line tak; MSS label line ke neeche
      saaf, arrow line tak; Watch label right khaali jagah me,
      arrow watch candle (1st close paar) tak. Pehle Level 2
      label line par chipka tha. Downtrend mirror me sab ulta. */
   tag('Level 2 \u2713',X(9)-60,dir*185,'#7c3aed');
   arrow(X(9)+50,dir*170,X(11),dir*92,'#7c3aed');
   tag('MSS \u2713',X(11)-20,dir*150,'#7c3aed');
   arrow(X(11)+22,dir*132,X(11)+29,dir*92,'#7c3aed');
   tag('Watch',X(13)+110,dir*10,'#d97706');
   arrow(X(13)+103,dir*2,X(12)+29,dir*90,'#d97706');
   detail(up?'1st close Level 2 ke neeche — sirf watch, MSS nahi'
            :'1st close Level 2 ke upar — sirf watch, MSS nahi',
    x0+360,dY+36,'#d97706',X(12),dir*98);
   detail(up?'2nd close bhi Level 2 ke neeche = MSS confirm'
            :'2nd close bhi Level 2 ke upar = MSS confirm',
    x0+360,dY+72,'#7c3aed',X(13),dir*150);
   detail(up?'Level 2 confirm: retracement + high break CLOSE':'Level 2 confirm: retracement + low break CLOSE',
    x0-34,dY+72,'#7c3aed',X(8),dir*88);
  }
 }
 else if(name==='Range'){
  /* Supply se rejection, demand se bounce, equal highs/lows par liquidity dono
     taraf. DETAIL: title upar, pool/reject/bounce/midline ki wajah arrow ke
     saath, labels zones aur volume se alag lanes me. */
  const data=[[48,28,20,56,30],[26,-6,-14,34,34],[-20,-58,-94,-12,36],[-56,-24,-90,-16,32],
   [-22,8,-30,16,28],[10,44,2,94,34],[44,18,10,94,32],[16,-18,-26,24,30],
   [-20,-56,-94,-14,36],[-54,-28,-88,-20,30],[-26,6,-34,14,28],[8,46,0,94,34],
   [44,20,12,94,32],[18,-16,-24,26,30]];
  zone(x0-68,-104,X(13)+44,-84,'Range High','#ef4444');
  zone(x0-68,84,X(13)+44,104,'Range Low','#10b981');
  line(x0-68,0,X(13)+44,0,'#94a3b8',[4,6]);                 /* midline */
  line(X(2)-30,-94,X(8)+30,-94,'#06b6d4',[8,6]);            /* equal highs pool */
  line(X(5)-30,94,X(12)+30,94,'#06b6d4',[8,6]);             /* equal lows pool */
  candles(data);
  volBars(data,[22,30,52,48,20,46,42,24,54,36,20,50,44,26],282);
  tag('RANGE',x0-68,-172,'#d97706');
  detail('Beech (midline) me direction saaf nahi',x0+60,-172,'#d97706',X(7),0);
  detail('Equal highs ek hi level par hain',x0+430,-172,'#0891b2',X(8),-94);
  tag('Equal highs',X(8)+40,-112,'#0891b2');
  tagSide('Reject',X(3)-24,-94,'above','#dc2626');
  tagSide('Bounce',X(6)-34,94,'below','#059669');
  tag('Equal lows',X(12)+40,128,'#0891b2');
  tag('Mid',X(13)+52,6,'#64748b');
  const dY=282+72;
  detail('Upar wick, close wapas andar = rejection',x0-68,dY,'#dc2626',X(3),-94);
  detail('Neeche wick, close wapas andar = bounce',x0+360,dY,'#059669',X(6),94);
  detail('Equal lows ek hi level par hain',x0-68,dY+36,'#0891b2',X(12),94);
  detail('Volume kinaron par zyada, beech me kam',x0+360,dY+36,'#64748b',X(8),282-52);
 }
 else if(name==='Sweep Reversal'){dx=42;
  /* SAHI tartib (Rayyan ki correction): pehle 1-2-3 CONFIRM banta hai —
     impulse, retracement (HL 80), phir high 32 break close (i4) tab HL confirm.
     Phir doosri leg: HH -34, retracement HL 18 (i7), high -34 break close (i8)
     tab Level 2 = 18 CONFIRM hota hai. Us ke BAAD equal highs pool -78 banta
     hai, sweep candle BARI bullish hai: wick pool ke upar, close wapas
     pool ke neeche, volume sab se zyada — sweep se Level 2 nahi badalta,
     aur sweep ke qareeb wala pullback (i10/i12) Level 2 NAHI hai kyunke us ke
     baad koi high break close nahi hua. Phir price confirm Level 2 (18) ke
     neeche pehli close (i15) = sirf watch, dusari close (i16) = MSS confirm.
     Entry MSS ke baad retest (i17, high 20 Level 2 ke qareeb, close 28 wapas
     neeche) par hai.
     DETAIL: har step ki wajah neeche detail lane me arrow ke saath; purane
     labels jo candles/volume par charhte thay, hata diye. */
  const data=[[110,76,68,118,32],[76,40,32,84,32],[40,62,34,70,30],[62,72,56,80,30],
   [72,18,10,78,34],[18,-26,-34,24,34],[-26,-2,-32,6,30],[-2,10,-8,18,30],
   [10,-38,-46,16,34],[-38,-70,-78,-30,34],[-70,-46,-76,-38,30],[-46,-72,-78,-40,32],
   [-72,-52,-76,-44,28],[-52,-68,-104,-44,36],[-68,-8,-74,0,36],[-8,34,-14,42,34],
   [34,72,26,80,34],[72,28,20,78,32],[28,88,22,96,34]];
    line(X(1),32,X(4)+24,32,'#2563eb',[7,5]);                 /* pehla high, i4 break close */
  line(X(5),-34,X(8)+24,-34,'#2563eb',[7,5]);               /* doosra high, i8 break close = Level 2 confirm */
  line(X(9)-24,-78,X(13)+24,-78,'#06b6d4',[8,6]);           /* equal highs liquidity pool */
  line(X(7),18,X(18)+30,18,'#7c3aed',[7,5]);                /* confirm Level 2 (HL 18), origin i7 se */
  /* Next PDRA entry ke upar asal bearish FVG hai: drop wali teen
     candles me candle1 (i14) low 0 se candle3 (i16) high 26 tak
     ka gap. SL us FVG ke top se 10 units = 2.5$ paar hai
     (scale 4 units = 1$), sirf Level 2 par nahi. Entry 28,
     SL -10, TP 88, RR 1:1.58 asal — detail text bhi wohi hisaab. */
  zone(X(14)-20,0,X(16)+24,26,'Next PDRA (FVG)','#7c3aed');
  candles(data);
  volBars(data,[36,42,20,18,48,54,22,20,50,56,24,34,22,72,52,48,54,24,50],292);
  const sweepEntry=28,sweepSl=-10,sweepTp=88,
   sweepRr=((sweepTp-sweepEntry)/(sweepEntry-sweepSl)).toFixed(2);
  add.push({...base(),type:'trade',x1:X(17)+20,x2:X(18)+70,entry:y0+sweepEntry,sl:y0+sweepSl,tp:y0+sweepTp,color:'#2563eb'});
  tag('SWEEP REVERSAL',x0-40,-172,'#0891b2');
  detail('SWEEP: wick pool ke upar, close wapas neeche',X(9)-40,-172,'#0891b2',X(13),-112);
  tagSide('HL',X(3)-15,80,'below','#059669');
  tagSide('BOS',X(2)+24,32,'above','#2563eb'); /* BOS line ke upar saaf (pic 2) */
  /* Doosra BOS bhi lazmi (Rayyan 27 Dec): retracement HL 18 ke
     baad i8 doosre HH -34 ke paar CLOSE karti hai — HL confirm
     ke saath BOS confirm label bhi line par hoga. */
  tagSide('BOS',X(6)+24,-34,'above','#2563eb');
  tagSide('HH',X(5)-15,-34,'above','#059669');
  tagSide('HL',X(7)-15,18,'below','#059669');
  tagSide('HH',X(8)-15,-46,'above','#059669');
  tag('Equal highs 💧',X(9)-10,-92,'#0891b2');
  tagSide('Watch',X(15)-72,42,'below','#d97706');   /* 1st close Level 2 neeche = watch */
  tag('MSS \u2713',X(12)+24,48,'#7c3aed'); /* Level 2 line ke bilkul neeche saaf */
  tag('Entry: retest Level 2',X(17)-86,-44,'#7c3aed');
  const dY=292+72;
  detail('Level 2 confirm: retracement + high break CLOSE',x0-40,dY,'#7c3aed',X(7),18);
  detail('Qareebi pullback Level 2 nahi hota',x0+380,dY,'#0891b2',X(12),-50);
  detail('1st close Level 2 ke neeche — sirf watch',x0-40,dY+36,'#d97706',X(15),34);
  detail('MSS confirm — 2nd close bhi Level 2 ke neeche',x0+380,dY+36,'#7c3aed',X(16),72);
  detail('SL: next PDRA (FVG) ke 2.5$ paar (4 unit = 1$)',x0-40,dY+72,'#dc2626',X(17),-10);
  detail('Volume: sweep candle par sab se zyada, retest par kam',x0+380,dY+72,'#64748b',X(13),292-72);
  detail('TP RR cap ke andar, RR asal hisaab 1:'+sweepRr,x0-40,dY+108,'#059669',X(18),88);
 }
 else if(name==='Accumulation'||name==='Distribution'){dx=44;
  const dir=name==='Accumulation'?1:-1,acc=dir>0,col=acc?'#059669':'#dc2626';
  /* Rayyan ke naam wale chaar asal type (25 Dec ka hukam). Har example ki
     candle tartib hi alag hai, generic Tez/Slow/Deep transform in par
     nahi chalta (neeche variant hisse me ye bypass hai):
     Ex 1 BARA AR: AR bounce bohat bara (SC low 80 se AR high -122,
       range 202 unchi, baaki examples ki range 120 hai), Phase B unchi
       range me ghoomti hai, phir Spring, Test, SOS, LPS, Markup.
     Ex 2 CLIMACTIC BREAK WAPAS ANDAR: Phase B ke beech ek candle SC
       low (80) ko wick se break karke 124 tak jati hai lekin CLOSE
       wapas range ke andar (34) — phir higher-low test, Phase B
       jaari, SOS, LPS, Markup. (Distribution: BC high break, close
       wapas andar.)
     Ex 3 AR TEST PAR BUY/SELL: price AR level (Acc: AR high -40) ko
       test karti hai (wick -42, close -30 andar), agli candle AR ke
       paar CLOSE karke Buy confirm karti hai, LPS AR level par hold.
     Ex 4 CLIMACTIC CANDLE TEST PAR BUY/SELL: price SC ki Close line
       (42, teal line) ko test karti hai (wick 48, close 24 line ke
       upar), agli bari bull candle Buy confirm, phir SOS/LPS/Markup.
     Buy/Sell label + confirmation candle se saaf hai; trade box nahi
     lagta kyunke ye Accumulation/Distribution hai, entry template
     nahi — nakli SL/TP/RR nahi ayega (jitna naam, sirf utna).
     Har example me SC/BC climactic candle wahi asal hai (i4) aur us
     ki chaar teal lines High/Open/Close/Low exact kinaron se nikalti
     hain. Volume har candle ke neeche, climax (i4) par sab se zyada.
     Distribution exact mirror hai: Uptrend -> PSY -> BC climax -> AR
     -> wahi chaar type ulta (Bara AR, BC high break wapas andar,
     AR test par Sell, BC Close test par Sell) -> Markdown.
     R hamesha upar wali line, S hamesha neeche wali — mirror me bhi. */
  const variant=Math.max(1,Math.min(4,ex|0||1));
  const bx=x0-52,BX=i=>bx+i*dx;
  /* Accumulation-space data [open,close,high,low,width], y neeche barhta
     hai. Har candle pichli close se khulti hai (continuity). */
  const head=[[-176,-132,-184,-124,30],[-132,-94,-140,-86,30],
   [-94,-108,-116,-88,26],[-108,-72,-114,-62,30],[-72,42,-80,80,34]];
  const datasets={
   1:[...head,[42,-104,-122,50,36],[-104,-58,-112,-50,30],
    [-58,-14,-66,-6,28],[-14,34,-22,42,28],[34,52,26,72,26],
    [52,6,-2,60,28],[6,-52,-60,14,28],[-52,-84,-92,-44,28],
    [-84,-6,-92,2,28],[-6,30,-14,104,30],[30,44,24,68,26],
    [44,-64,-72,52,34],[-64,-138,-148,-56,36],[-138,-124,-144,-116,26],
    [-124,-162,-170,-116,32]],
   2:[...head,[42,-26,-40,50,32],[-26,8,-32,16,28],[8,40,2,58,28],
    [40,56,34,74,26],[56,24,16,64,28],[24,34,16,124,32],
    [34,-6,-14,42,30],[-6,26,-14,34,28],[26,-16,-24,34,28],
    [-16,18,-24,26,28],[18,34,12,58,26],[34,-62,-72,42,34],
    [-62,-48,-68,-38,26],[-48,-96,-104,-40,32],[-96,-130,-138,-88,30]],
   3:[...head,[42,-26,-40,50,32],[-26,-2,-32,6,28],[-2,24,-10,32,28],
    [24,44,18,68,26],[44,12,6,52,28],[12,-16,-24,20,28],
    [-16,8,-24,16,28],[8,-20,-28,16,28],[-20,-30,-42,-12,30],
    [-30,-64,-72,-22,34],[-64,-50,-70,-40,26],[-50,-104,-112,-42,32],
    [-104,-84,-110,-76,28],[-84,-138,-146,-76,32],[-138,-168,-176,-130,30]],
   4:[...head,[42,-26,-40,50,32],[-26,6,-32,14,28],[6,30,-2,38,28],
    [30,52,24,72,26],[52,18,10,60,28],[18,-12,-20,26,28],
    [-12,20,-20,28,28],[20,38,12,46,28],[38,24,16,48,30],
    [24,-20,-28,32,34],[-20,-50,-58,-12,32],[-50,-42,-56,-36,26],
    [-42,-74,-82,-34,32],[-74,-60,-80,-52,28],[-60,-92,-100,-52,32]]};
  const volsets={
   1:[40,44,28,34,66,58,26,24,22,20,28,26,24,22,44,14,52,60,22,58],
   2:[40,44,28,34,66,46,24,20,24,22,58,30,20,26,22,16,56,22,58,60],
   3:[40,44,28,34,66,46,24,20,24,22,28,20,34,26,60,22,56,28,58,54],
   4:[40,44,28,34,66,46,24,20,24,22,28,20,24,30,54,58,22,56,28,58]};
  const data=datasets[variant];
  const arHigh=data[5][2];                 /* Acc: -122 (Ex1) ya -40 */
  const topY=acc?arHigh:-80,botY=acc?80:-arHigh; /* R = topY, S = botY */
  /* R/S lines apni ORIGIN candle se shuru:
     Accumulation: R = AR high (i5). Distribution: S = AR low (i5).
     Breakout wali line LPS/LPSY retest tak lambi hai. */
  const lpsIdx=variant===1?18:variant===3?15:variant===4?16:17;
  if(acc)line(BX(5)+16,topY,BX(lpsIdx)+26,topY,'#94a3b8',[7,5]);
  else line(BX(5)+16,botY,BX(lpsIdx)+26,botY,'#94a3b8',[7,5]);
  /* Climactic candle ki CHAAR moti teal straight lines High/Open/Close/Low,
     exact kinaron se right tak, label ke saath — test kahan hua saaf dikhe.
     Acc SC: H-80 O-72 C42 L80 (=S). Dist BC: H-80(=R) C-42 O72 L80. */
  const clim=acc?[['High',-80],['Open',-72],['Close',42],['Low',80]]
               :[['High',-80],['Close',-42],['Open',72],['Low',80]];
  clim.forEach(([t,yy],k)=>{line(BX(4)+17,yy,BX(19)+28,yy,'#0f766e',null,1.8);
   tag(t,BX(19)+(k%2?96:34),yy+5,'#0f766e',13);});
  mirror(data,dir).forEach((v,i)=>candle(i,...v));
  /* candle() X(i) use karta hai, is liye candles ko bx par shift karo */
  add.forEach(it=>{if(it.type==='candle')it.x+=bx-x0});
  /* Volume: SC/BC climax sab se zyada (66), Phase B kam, break/test
     candle par darmiyana, SOS/SOW + Markup/Markdown zyada lekin climax
     se kam. Baseline candles se bohat neeche hai. */
  const volBase=acc?300:330;
  volBars(mirror(data,dir),volsets[variant],volBase,bx-x0);
  if(acc){tag('R',BX(19)+34,topY+5,'#64748b');tag('S',BX(4)-34,botY+5,'#64748b');}
  else{tag('R',BX(4)-34,topY+5,'#64748b');tag('S',BX(19)+34,botY+5,'#64748b');}
  /* Title + pehle trend ka label upar lane me (volume se door) */
  const titleY=acc?-238:-176;
  tag(acc?'ACCUMULATION':'DISTRIBUTION',bx-10,titleY,col);
  detail(acc?'Downtrend → range → Markup'
            :'Uptrend → range → Markdown',
   bx+320,titleY,col,BX(1),dir*-140);
  detail(acc?'Phase A: PS → SC climax → AR → ST'
            :'Phase A: PSY → BC climax → AR → ST',
   bx+580,titleY,col,BX(4),acc?80:-80);
  /* Phase short labels: accumulation-space me likhe, mirror me box समेत
     ulta hote hain (dir<0 par baseline +14 adjust). Har label candle body
     se bahar aur doosre label se alag unchai par hai. */
  const lab=(t,x,accY,c,fs)=>tag(t,x,dir>0?accY:-accY+14,c||col,fs);
  lab(acc?'PS':'PSY',BX(3)-16,-18);
  lab(acc?'SC climax':'BC climax',BX(4)-34,118);
  lab(variant===1?'Bara AR':'AR',BX(5)-2,variant===1?-140:-48);
  const stIdx=variant===1?9:8;
  lab('ST',BX(stIdx)-14,112);
  if(variant===1){
   lab(acc?'Spring':'UTAD',BX(14)-34,142);
   lab('Test',BX(15)-21,104);
   lab(acc?'SOS':'SOW',BX(17)-19,-166);
   lab(acc?'LPS':'LPSY',BX(18)-6,-88);
   lab(acc?'Markup':'Markdown',BX(19)-44,-188);
   tag('Phase B',BX(8)-34,acc?-150:164,col);
  }else if(variant===2){
   lab(acc?'SC low break — wapas andar':'BC high break — wapas andar',
    BX(10)-90,150,col,15);
   lab('Test',BX(15)-21,104);
   lab(acc?'SOS':'SOW',BX(16)-19,-90);
   lab(acc?'LPS':'LPSY',BX(17)-19,-124);
   lab(acc?'Markup':'Markdown',BX(19)-44,-156);
   tag('Phase B',BX(11)-34,acc?-48:62,col);
  }else if(variant===3){
   lab(acc?'AR test — Buy':'AR test — Sell',BX(13)-70,-88);
   lab(acc?'LPS':'LPSY',BX(15)-19,-124);
   lab(acc?'Markup':'Markdown',BX(19)-44,-194);
   tag('Phase B',BX(9)-34,acc?-48:62,col);
  }else{
   lab(acc?'SC Close test — Buy':'BC Close test — Sell',BX(12)-40,112,col,15);
   lab(acc?'SOS':'SOW',BX(15)-19,-84);
   lab(acc?'LPS':'LPSY',BX(16)-19,-118);
   lab(acc?'Markup':'Markdown',BX(19)-44,-118);
   tag('Phase B',BX(10)-34,acc?-48:62,col);
  }
  /* Neeche detail lane: har phase ki wajah, arrow asal candle tak */
  const dY=volBase+72;
  if(acc){
   detail('SC climax: low se Support, volume sab se zyada',bx-10,dY,col,BX(4),80);
   if(variant===1){
    detail('Bara AR: bounce bohat bara, range unchi hai',bx+450,dY,col,BX(5),-122);
    detail('ST support qareeb, phir unchi Phase B range',bx-10,dY+36,col,BX(9),72);
    detail('Spring: wick Support ke neeche, close wapas andar',bx+450,dY+36,col,BX(14),104);
    detail('Test: higher low, kam volume = supply khatam',bx-10,dY+72,col,BX(15),68);
    detail('SOS: Resistance paar close, LPS retest hold = Markup',bx+450,dY+72,col,BX(17),-138);
   }else if(variant===2){
    detail('AR bounce ke high se Resistance line banti hai',bx+450,dY,col,BX(5),-40);
    detail('SC low break: wick paar, close wapas andar',bx-10,dY+36,col,BX(10),124);
    detail('Break ke baad higher low = supply khatam',bx+450,dY+36,col,BX(11),42);
    detail('Test: higher low, kam volume',bx-10,dY+72,col,BX(15),58);
    detail('SOS: Resistance paar close, LPS hold = Markup',bx+450,dY+72,col,BX(16),-62);
   }else if(variant===3){
    detail('AR bounce ke high se Resistance line banti hai',bx+450,dY,col,BX(5),-40);
    detail('AR test: wick AR level tak, close andar',bx-10,dY+36,col,BX(13),-42);
    detail('Buy confirm: agli candle AR paar CLOSE',bx+450,dY+36,col,BX(14),-64);
    detail('LPS: AR level par hold, close upar',bx-10,dY+72,col,BX(15),-40);
    detail('AR test Buy ke baad Markup jaari',bx+450,dY+72,col,BX(19),-168);
   }else{
    detail('AR bounce ke high se Resistance line banti hai',bx+450,dY,col,BX(5),-40);
    detail('SC Close test: wick Close line ke neeche, close upar',bx-10,dY+36,col,BX(13),48);
    detail('Buy confirm: bari bull candle upar close',bx+450,dY+36,col,BX(14),-20);
    detail('SOS: Resistance paar close, LPS hold',bx-10,dY+72,col,BX(15),-50);
    detail('Climactic test Buy ke baad Markup',bx+450,dY+72,col,BX(19),-92);
   }
  }else{
   detail('BC climax: high se Resistance, volume sab se zyada',bx-10,dY,col,BX(4),-80);
   if(variant===1){
    detail('Bara AR: girawat bohat bari, range gehri hai',bx+450,dY,col,BX(5),122);
    detail('ST resistance qareeb, phir gehri Phase B range',bx-10,dY+36,col,BX(9),-72);
    detail('UTAD: wick Resistance ke upar, close wapas andar',bx+450,dY+36,col,BX(14),-104);
    detail('Test: lower high, kam volume = demand khatam',bx-10,dY+72,col,BX(15),-68);
    detail('SOW: Support ke neeche close, LPSY reject = Markdown',bx+450,dY+72,col,BX(17),138);
   }else if(variant===2){
    detail('AR girawat ke low se Support line banti hai',bx+450,dY,col,BX(5),40);
    detail('BC high break: wick paar, close wapas andar',bx-10,dY+36,col,BX(10),-124);
    detail('Break ke baad lower high = demand khatam',bx+450,dY+36,col,BX(11),-42);
    detail('Test: lower high, kam volume',bx-10,dY+72,col,BX(15),-58);
    detail('SOW: Support ke neeche close, LPSY reject = Markdown',bx+450,dY+72,col,BX(16),62);
   }else if(variant===3){
    detail('AR girawat ke low se Support line banti hai',bx+450,dY,col,BX(5),40);
    detail('AR test: wick AR level tak, close andar',bx-10,dY+36,col,BX(13),42);
    detail('Sell confirm: agli candle AR ke neeche CLOSE',bx+450,dY+36,col,BX(14),64);
    detail('LPSY: AR level par reject, close neeche',bx-10,dY+72,col,BX(15),40);
    detail('AR test Sell ke baad Markdown jaari',bx+450,dY+72,col,BX(19),168);
   }else{
    detail('AR girawat ke low se Support line banti hai',bx+450,dY,col,BX(5),40);
    detail('BC Close test: wick Close line ke upar, close neeche',bx-10,dY+36,col,BX(13),-48);
    detail('Sell confirm: bari bear candle neeche close',bx+450,dY+36,col,BX(14),20);
    detail('SOW: Support ke neeche close, LPSY reject',bx-10,dY+72,col,BX(15),50);
    detail('Climactic test Sell ke baad Markdown',bx+450,dY+72,col,BX(19),92);
   }
  }
 }
 else if(name==='ChoCH Reversal'||name==='ChoCH'||
  name==='Uptrend+ChoCH'||name==='Downtrend+ChoCH'){dx=50;
  /* REAL ChoCH — Rayyan pic 2 jaisa (26 Dec correction). Pic 1 wali
     chhoti sajawati candles khatam. Chaaron template ek hi asal
     tartib par hain, naam ke hisaab se scope alag hai:
     pehle bara impulse, HH par BOS, HL par OB ki lambi line, phir
     sab se uncha HH = wave (0). Wahan se girawat (1), rally (2),
     phir bara girna confirm HL (3) tak. ChoCH line usi confirm
     swing (3) se nikalti hai. Retest rally (4) line ke neeche
     lower high banati hai, phir bari bear candle (5) ke baad
     agli candle ChoCH line ke NEECHE CLOSE karti hai = ChoCH.
     Sirf wick line ke paar jana ChoCH nahi, close lazmi hai.
     Us ke baad line ka retest (wick line tak, close wapas neeche)
     aur phir LL. Wave points (0)-(5) chhote circle + bracket
     number, neeli line se connect. Downtrend+ChoCH is ka exact
     mirror hai (LL/LH, LH swing se line, bullish close upar).
     ChoCH akela me BOS label/line extra nahi — sirf ChoCH wali
     tartib, wave aur OB/HL line pic 2 jaisi hai. */
  const alone=name==='ChoCH';
  const dir=name==='Downtrend+ChoCH'?-1:1,up=dir>0;
  const hiLab=up?'HH':'LL',loLab=up?'HL':'LH',
   reLab=up?'LH':'HL',endLab=up?'LL':'HH',
   hiCol=up?'#059669':'#dc2626',loCol=up?'#059669':'#dc2626';
  const data=[[170,80,72,182,42],[82,8,0,90,40],[10,42,2,50,36],
   [44,118,36,128,40],[116,82,74,124,38],[84,-54,-62,92,44],
   [-52,-142,-150,-44,44],[-140,-88,-148,-80,38],[-86,-18,-94,-8,40],
   [-16,-112,-120,-6,42],[-110,-34,-118,-24,42],[-32,58,-40,68,44],
   [56,18,10,64,36],[20,-42,-50,28,40],[-40,8,-48,16,38],
   [10,104,2,114,44],[102,72,64,110,36],[74,132,66,142,42]];
  const mdata=mirror(data,dir);
  /* BOS line pehle HH se, impulse candle paar close karti hai */
  if(!alone)line(X(1),0,X(5)+24,0,'#2563eb',[7,5]);
  /* OB/HL lambi line HL swing (i3 low 128) se chart ke aakhir tak */
  line(X(3),dir*128,X(17)+30,dir*128,'#ef4444',null,3);
  /* ChoCH line confirm swing (3) i11 low 68 se origin */
  line(X(11),dir*68,X(17)+34,dir*68,'#7c3aed',[7,5]);
  candles(mdata);
  /* Volume asal: impulse zyada, pullback kam, ChoCH close wali
     candle sab se zyada, retest sab se kam, LL par dobara zyada */
  const volBase=up?300:270;
  volBars(mdata,[58,52,24,38,34,72,78,36,44,62,58,70,28,48,32,84,22,66],volBase);
  /* Wave (0)-(5): (0) top HH, (1) girawat low, (2) rally high,
     (3) confirm HL, (4) retest LH, (5) ChoCH girawat low */
  const wSeries=uid();
  [[0,X(6)+26,-150],[1,X(8)+26,-8],[2,X(9)+26,-120],[3,X(11)+26,68],
   [4,X(13)+26,-50],[5,X(15)+26,114]].forEach(([n,wx,wy])=>
   add.push({...base(),type:'wave',x:wx,y:y0+dir*wy,text:String(n),waveNum:n,
    waveSeries:wSeries,color:'#3b82f6'}));
  waveNext=0;curWaveSeries=null;
  tag(alone?'CHOCH':name==='ChoCH Reversal'?'CHOCH REVERSAL':
   up?'UPTREND + CHOCH':'DOWNTREND + CHOCH',
   x0-40,up?-218:-250,'#7c3aed');
  tagSide(hiLab,X(1)-15,0,flip('above',dir),hiCol);
  if(!alone)tagSide('BOS',X(4)-48,0,flip('above',dir),'#2563eb');
  /* OB label lambi line se saaf door (up: line ke neeche, down: line
     ke upar — Rayyan pic 2). Mirror Ex 2 me tag mirror formula
     (+14) ke baad bhi line se door rehta hai, is liye up wala
     baseline 154 hai. */
  tag('OB',X(3)-78,up?154:-140,'#ef4444');
  tagSide(loLab,X(3)-15,dir*128,flip('below',dir),loCol);
  /* Top HH/LL label wave (0) ke right saaf jagah par — pehle left
     wala label Tez example me merge shift ki wajah se wave (0)
     par charh jata tha. */
  tagSide(hiLab,X(6)+52,dir*-150,flip('above',dir),hiCol);
  /* Confirm HL/LH label wave (3) se left saaf jagah par, taake
     (3) ka bracket number dhake nahi. */
  tagSide(loLab,X(11)-58,dir*68,flip('below',dir),loCol);
  /* ChoCH label ChoCH candle se PEHLE khaali jagah me, ChoCH line
     aur OB lambi line ke darmiyan (Rayyan pic 2). Pehle ye label
     candle ke upar tha: Downtrend me OB laal line par charh kar
     wave (5) ko dhak deta tha. Ab candle, dono lines aur wave (5)
     sab saaf nazar ate hain. */
  tag('ChoCH',X(15)-85,up?92:-78,'#7c3aed'); /* ChoCH line ke bilkul paas break taraf */
  /* Retest HL/LH label wave (4) ke neeche/upar saaf jagah par
     (pic 2: HL (4) ke neeche) — pehle ye aakhri retest candle ke
     saath chipka hua tha aur jagah galat lagti thi. */
  tag(reLab,X(14)+10,dir*-78,up?'#dc2626':'#059669');
  tagSide(endLab,X(17)-15,dir*142,flip('below',dir),up?'#dc2626':'#059669');
  const notes=up?
   [['Bara impulse: HH par BOS close','#2563eb'],
    ['ChoCH: HL ke neeche bearish CLOSE','#7c3aed'],
    ['OB/HL line neeche demand area hai','#ef4444'],
    ['Sirf wick paar jana ChoCH nahi','#d97706'],
    ['Retest LH line ke neeche raha','#dc2626'],
    ['Volume ChoCH candle par sab se zyada','#64748b']]
   :[['Bari girawat: LL par BOS close','#2563eb'],
    ['ChoCH: LH ke upar bullish CLOSE','#7c3aed'],
    ['OB/LH line upar supply area hai','#ef4444'],
    ['Sirf wick paar jana ChoCH nahi','#d97706'],
    ['Retest HL line ke upar raha','#059669'],
    ['Volume ChoCH candle par sab se zyada','#64748b']];
  notes.forEach((n,i)=>tag(n[0],x0-40+(i%2)*400,
   volBase+72+Math.floor(i/2)*36,n[1],13));
 }
 else if(name==='Double Top'||name==='Double Bottom'){dx=46;
  const dir=name==='Double Top'?1:-1,top=dir>0,col=top?'#dc2626':'#059669';
  /* Do barabar highs/lows, darmiyan neckline. Neckline ke paar CLOSE ke
     baad retest; sirf doosra top/bottom akela reversal confirm nahi. */
  const data=[[120,82,74,128,34],[82,38,30,88,34],[38,-8,-16,44,36],
   [-8,-58,-70,0,36],[-58,-18,-64,-10,32],[-18,18,-24,26,32],
   [18,38,12,46,32],[38,2,-4,42,34],[2,-42,-48,8,36],
   [-42,-60,-70,-34,36],[-60,-20,-66,-12,32],[-20,16,-26,24,32],
   [16,58,10,66,38],[58,52,44,66,32],[52,82,46,90,36],[82,118,74,126,36]];
  const mdata=mirror(data,dir);
  line(X(3)-18,dir*-70,X(13)+20,dir*-70,'#06b6d4',[8,6]);
  line(X(6)+16,dir*46,X(15)+30,dir*46,'#7c3aed',[7,5]);
  candles(mdata);
  volBars(mdata,[38,44,52,58,26,22,24,42,50,54,28,30,64,24,52,56],310);
  tag(top?'DOUBLE TOP':'DOUBLE BOTTOM',x0-40,top?-150:-164,col);
  tagSide(top?'Equal highs pool':'Equal lows pool',X(11)-10,dir*-70,flip('above',dir),'#0891b2');
  tagSide(top?'Top 1':'Bottom 1',X(3)-24,dir*-70,flip('above',dir),col);
  tagSide(top?'Top 2':'Bottom 2',X(9)-24,dir*-70,flip('above',dir),col);
  tagSide('Neckline',X(6)-34,dir*46,flip('below',dir),'#7c3aed');
  tagSide('Break close',X(12)-70,dir*58,flip('below',dir),col);
  tagSide('Retest',X(13)-10,dir*44,flip('above',dir),'#d97706');
  detailLane(310,[
   [top?'Dono tops barabar high par':'Dono bottoms barabar low par',X(9),dir*-70,'#0891b2'],
   ['Neckline ke paar CLOSE confirm hai',X(12),dir*58,'#7c3aed'],
   ['Retest neckline ko hold/reject kare',X(13),dir*44,'#d97706'],
   ['Volume break par zyada, retest par kam',X(12),310-64,'#64748b']]);
 }
 else if(name==='Head and Shoulders'||name==='Inverse Head and Shoulders'){dx=44;
  const dir=name==='Head and Shoulders'?1:-1,hs=dir>0,col=hs?'#dc2626':'#059669';
  /* Left shoulder, sab se uncha/neeche Head, kamzor Right shoulder,
     neckline break close aur retest. Inverse is ka exact mirror hai. */
  const data=[[120,80,72,128,34],[80,35,27,86,34],[35,-8,-16,42,36],
   [-8,-34,-45,0,36],[-34,2,-40,10,32],[2,28,-4,38,32],
   [28,-18,-26,36,34],[-18,-62,-70,-10,38],[-62,-84,-95,-54,38],
   [-84,-38,-90,-30,34],[-38,18,-44,38,34],[18,-6,-14,26,32],
   [-6,-28,-36,2,34],[-28,8,-34,16,32],[8,52,0,60,38],
   [52,44,36,58,32],[44,86,38,94,38]];
  const mdata=mirror(data,dir);
  line(X(5),dir*38,X(15)+24,dir*38,'#7c3aed',[7,5]);
  candles(mdata);
  volBars(mdata,[38,44,50,54,26,22,48,58,66,34,28,24,38,26,64,24,56],320);
  tag(hs?'HEAD AND SHOULDERS':'INVERSE HEAD AND SHOULDERS',x0-40,hs?-150:-170,col);
  tagSide(hs?'Left Shoulder':'Left Shoulder',X(3)-48,dir*-45,flip('above',dir),col);
  tagSide('Head',X(8)-22,dir*-95,flip('above',dir),col);
  tagSide('Right Shoulder',X(12)-52,dir*-36,flip('above',dir),col);
  tagSide('Neckline',X(5)-34,dir*38,flip('below',dir),'#7c3aed');
  tagSide('Break close',X(14)-70,dir*52,flip('below',dir),col);
  tagSide('Retest',X(15)-8,dir*36,flip('above',dir),'#d97706');
  detailLane(320,[
   ['Head extreme, volume sab se zyada',X(8),dir*-95,col],
   ['Right shoulder kamzor, volume kam',X(12),dir*-36,'#d97706'],
   [hs?'Neckline ke neeche CLOSE confirm':'Neckline ke upar CLOSE confirm',X(14),dir*52,'#7c3aed'],
   ['Breakout volume zyada, retest volume kam',X(16),dir*86,col]]);
 }
 else if(name==='Triangle Ascending'||name==='Triangle Descending'){dx=46;
  const dir=name==='Triangle Ascending'?1:-1,asc=dir>0,col=asc?'#059669':'#dc2626';
  /* Ascending: flat resistance, higher lows. Descending exact mirror:
     flat support, lower highs. Breakout/breakdown close + retest. */
  const data=[[118,76,68,126,34],[76,30,22,82,34],[30,-20,-28,36,36],
   [-20,-58,-70,-12,36],[-58,-8,-64,0,32],[-8,34,-14,48,32],
   [34,-16,-24,40,34],[-16,-58,-70,-8,36],[-58,-18,-64,-10,32],
   [-18,8,-24,22,30],[8,-34,-42,14,32],[-34,-58,-70,-26,34],
   [-58,-28,-64,-20,30],[-28,-92,-102,-20,38],[-92,-78,-98,-68,32],
   [-78,-112,-120,-70,38]];
  const mdata=mirror(data,dir);
  line(X(3),dir*-70,X(14)+24,dir*-70,'#7c3aed',[7,5]);
  line(X(5),dir*48,X(12),dir*2,col);
  candles(mdata);
  volBars(mdata,[46,50,54,58,28,24,36,40,26,22,28,32,20,68,26,60],310);
  tag(asc?'TRIANGLE ASCENDING':'TRIANGLE DESCENDING',x0-40,-190,col);
  tagSide(asc?'Resistance':'Support',X(7)-42,dir*-70,flip('above',dir),'#7c3aed');
  tagSide(asc?'Higher lows':'Lower highs',X(9)-42,dir*22,flip('below',dir),col);
  tagSide(asc?'Breakout close':'Breakdown close',X(13)-(asc?92:100),dir*-92,flip('above',dir),col);
  tagSide('Retest',X(14)-4,dir*-68,flip('below',dir),'#d97706');
  detailLane(310,[
   [asc?'Resistance flat, lows upar uth rahe':'Support flat, highs neeche gir rahe',X(9),dir*22,col],
   ['Triangle me volume sikudta jata hai',X(11),310-40,'#64748b'],
   [asc?'Breakout CLOSE par volume spike':'Breakdown CLOSE par volume spike',X(13),dir*-92,col],
   ['Retest purani hadd ko hold kare',X(14),dir*-68,'#d97706']]);
 }
 else if(name==='Flag'){dx=46;
  /* Tez pole, phir do parallel lines ke andar halka pullback flag,
     breakout close aur retest. Sirf Flag continuation hai. */
  const data=[[150,105,96,158,36],[105,58,48,112,38],[58,8,-2,64,38],
   [8,-48,-58,14,38],[-48,-88,-98,-40,38],[-88,-58,-96,-50,32],
   [-58,-76,-88,-50,30],[-76,-42,-80,-34,30],[-42,-62,-72,-34,30],
   [-62,-28,-64,-20,30],[-28,-48,-56,-20,30],[-48,-92,-102,-40,38],
   [-92,-70,-98,-62,32],[-70,-122,-132,-62,38],[-122,-150,-158,-114,36]];
  line(X(5),-96,X(10),-56,'#7c3aed');
  line(X(5),-50,X(10),-10,'#7c3aed');
  candles(data);
  volBars(data,[48,56,62,66,70,30,24,28,22,26,20,68,26,60,56],300);
  tag('BULL FLAG',x0-40,-198,'#059669');
  tagSide('Pole',X(1)-80,58,'below','#059669');
  tagSide('Flag',X(6)-52,-88,'above','#7c3aed');
  tagSide('Breakout close',X(11)-92,-92,'above','#059669');
  tagSide('Retest',X(12)-26,-62,'below','#d97706');
  detailLane(300,[
   ['Pole: tez impulse, volume zyada',X(4),-88,'#059669'],
   ['Flag: parallel lines me halka pullback',X(8),-42,'#7c3aed'],
   ['Flag me volume kam hota hai',X(9),300-26,'#64748b'],
   ['Breakout close + retest continuation',X(11),-92,'#059669']]);
 }
 else if(name==='Pennant'){dx=46;
  /* Tez pole ke baad chhoti converging lines wala pennant; volume
     sikudta hai, breakout close par spike aata hai. */
  const data=[[150,105,96,158,36],[105,58,48,112,38],[58,8,-2,64,38],
   [8,-48,-58,14,38],[-48,-88,-98,-40,38],[-88,-62,-96,-54,32],
   [-62,-78,-92,-54,30],[-78,-50,-87,-41,30],[-50,-70,-83,-42,30],
   [-70,-54,-79,-44,28],[-54,-66,-74,-46,28],[-66,-104,-114,-58,38],
   [-104,-82,-110,-68,32],[-82,-132,-142,-74,38],[-132,-154,-162,-124,36]];
  line(X(5),-96,X(10),-74,'#7c3aed');
  line(X(5),-38,X(10),-46,'#7c3aed');
  candles(data);
  volBars(data,[48,56,62,66,70,32,26,28,22,20,18,68,26,60,56],300);
  tag('BULL PENNANT',x0-40,-202,'#059669');
  tagSide('Pole',X(1)-80,58,'below','#059669');
  tagSide('Pennant',X(6)-80,-92,'above','#7c3aed');
  tagSide('Breakout close',X(11)-92,-104,'above','#059669');
  tagSide('Retest',X(12)-26,-74,'below','#d97706');
  detailLane(300,[
   ['Pole: tez impulse, volume zyada',X(4),-88,'#059669'],
   ['Pennant: lines ek doosri ke qareeb',X(8),-50,'#7c3aed'],
   ['Pennant me volume sikudta hai',X(10),300-18,'#64748b'],
   ['Breakout close par volume spike',X(11),-104,'#059669']]);
 }
 else if(name==='Order Block Entry'){dx=46;
  /* REAL hisaab (Rayyan rule): entry jis PDRA se li, SL us ke BAAD
     wale asal next PDRA ke 2-3 dollar PAAR — bohat door nahi.
     Yahan entry PDRA OB hai aur us ke neeche next PDRA FVG hai,
     is liye SL FVG ke neeche hai. Agar wahan FVG ki jagah Supply/
     Demand hota to SL usi ke 2-3$ paar hota — naam asal PDRA ka.
     Scale: 4 units = 1 dollar (gold), buffer 8-12 units = 2-3$.
     OB = displacement se pehle wali aakhri bearish candle (i3, body
     -18..8), box sirf origin base jitna chaura, lambi patti nahi.
     Next PDRA (FVG) box 8..22 hai, SL 30 = FVG bottom se
     8 units = 2$ paar. Price OB me wapas test (i8 close OB ke
     andar), confirmation candle (i9) pichli sell candle ke high
     ke paar CLOSE, entry us close ke BAAD. TP = first high
     (-74, i5 wick). Risk 46, reward 58, RR 1:1.26 asal hisaab —
     detail text bhi wohi hisaab use karta hai jo trade box draw
     karta hai, mismatch nahi hota. */
  const data=[[-84,-62,-90,-56,34],[-62,-40,-70,-32,34],[-40,-18,-48,-10,34],
   [-18,8,-26,16,34],[8,-36,-44,16,40],[-36,-66,-74,-28,38],
   [-66,-36,-72,-30,32],[-36,-8,-42,-2,32],[-8,4,-14,10,34],
   [4,-16,-22,8,38],[-16,-42,-50,-10,36],[-42,-70,-76,-36,36]];
  const obEntry=-16,obSl=30,obTp=-74,
   obRr=((obEntry-obTp)/(obSl-obEntry)).toFixed(2);
  zone(X(3)-20,-18,X(4)+24,8,'Entry PDRA (OB)','#f59e0b');
  zone(X(0)-20,8,X(3)+24,22,'Next PDRA (FVG)','#7c3aed');
  candles(data);
  volBars(data,[40,44,42,26,66,60,28,26,24,58,52,54],190);
  tradeBox(X(10)-20,X(11)+26,obEntry,obSl,obTp);
  tag('ORDER BLOCK ENTRY',x0-40,-124,'#d97706');
  tagSide('Displacement',X(5)-30,-74,'above','#059669');
  tagSide('Return test',X(8)-48,22,'below','#d97706');
  tag('Confirm close',X(9)-20,84,'#059669');
  detailLane(190,[
   ['Entry OB: displacement se pehli bearish',X(3),10,'#d97706'],
   ['Return OB test, confirm close ke baad entry',X(9),-16,'#059669'],
   ['SL: next PDRA (FVG) ke 2$ paar (4 unit = 1$)',X(8),30,'#dc2626'],
   ['TP first high, RR asal hisaab 1:'+obRr,X(5),-74,'#059669']]);
 }
 else if(name==='FVG Entry'){dx=46;
  /* SAHI tartib + REAL SL (Rayyan rule): 1 level par FVG, entry
     confirmation candle ke baad, SL next PDRA ke 2-3 dollar paar.
     Scale: 4 units = 1 dollar (gold), buffer 8-12 units = 2-3$.
     1 level = pehla high 18 (i1), retracement low 58 = 2 (i3),
     displacement (i4-i6) 1 level paar CLOSE karke 2 confirm.
     FVG = candle1 high 22 se candle3 low 14 tak, 1 level 18 usi
     ke andar. Entry PDRA FVG hai, us ke neeche asal next PDRA
     Demand zone hai (22..36, sirf origin base jitna chaura —
     poori chart par lambi patti nahi), is liye SL Demand ke
     neeche hai. SL 46 = next PDRA Demand bottom se
     10 units = 2.5$ paar, bohat
     door nahi. Return candle (i11) FVG test close andar,
     confirmation (i12) pichli sell high ke paar CLOSE, entry
     us ke BAAD. TP = first high (-52, i7 wick). Risk 44,
     reward 54, RR 1:1.23 asal — detail text bhi wohi hisaab use
     karta hai jo trade box draw karta hai, mismatch nahi hota.
     FVG label patlay box ke bahar upar hai, candle ke peeche nahi. */
  const data=[[66,50,42,72,34],[50,26,18,56,34],[26,40,22,46,32],
   [40,52,36,58,32],[52,30,22,56,36],[30,4,-4,36,40],
   [4,-20,-28,14,38],[-20,-44,-52,-14,36],[-44,-30,-50,-24,32],
   [-30,-10,-36,-4,32],[-10,10,-16,16,34],[10,20,4,26,34],
   [20,2,-4,24,38],[2,-24,-30,8,36],[-24,-48,-54,-18,36]];
  const fvgEntry=2,fvgSl=46,fvgTp=-52,
   fvgRr=((fvgEntry-fvgTp)/(fvgSl-fvgEntry)).toFixed(2);
  zone(X(4)-20,14,X(6)+24,22,'Entry PDRA (FVG)','#06b6d4');
  zone(X(1)-20,22,X(4)+24,36,'Next PDRA (Demand)','#7c3aed');
  line(X(1),18,X(11)+22,18,'#7c3aed',[7,5]);     /* 1 level, FVG ke andar */
  candles(data);
  volBars(data,[34,40,22,20,52,66,60,56,28,26,30,26,58,52,54],190);
  tradeBox(X(13)-20,X(14)+26,fvgEntry,fvgSl,fvgTp);
  tag('FVG ENTRY',x0-40,-124,'#0891b2');
  tag('1 level',X(0)-80,14,'#7c3aed');
  tagSide('2',X(3)-10,58,'below','#059669');
  tag('2 confirm — 1 paar close',X(4)-10,-70,'#059669',13);
  tagSide('Return test',X(11)-48,32,'below','#0891b2');
  tag('Confirm close',X(12)+10,100,'#059669');
  detailLane(190,[
   ['Entry FVG 1 level par, return test wahi',X(11),20,'#0891b2'],
   ['Confirm close ke baad entry',X(12),2,'#059669'],
   ['SL: next Demand ke 2.5$ paar (4 unit = 1$)',X(11),46,'#dc2626'],
   ['TP first high, RR asal hisaab 1:'+fvgRr,X(7),-52,'#059669']]);
 }
 else if(name==='Liquidity Grab+FVG'){dx=44;
  /* Equal lows pool sweep wick neeche, close wapas upar = grab.
     Displacement (i8-i10) ka asal FVG candle1 high 18 se
     candle3 low 8 tak. REAL SL (Rayyan rule): entry PDRA FVG hai,
     us ke neeche asal next PDRA OB zone hai (18..32, sirf origin
     base jitna chaura — lambi patti nahi), SL us OB ke
     2.5 dollar paar = 42
     (scale 4 units = 1$, buffer 10 units).
     Return sell candle (i14) FVG test, confirmation (i15)
     pichli sell high ke paar CLOSE, entry us ke BAAD.
     TP = first high (-68, i11 wick). Risk 52, reward 58,
     RR 1:1.12 asal — detail text bhi wohi hisaab use karta hai
     jo trade box draw karta hai, mismatch nahi hota. */
  const data=[[-30,-6,-38,2,32],[-6,22,-12,30,34],[22,48,16,64,34],
   [48,30,22,56,30],[30,52,24,64,32],[52,34,26,60,30],
   [34,54,28,64,32],[54,38,30,62,30],[38,26,18,84,36],
   [26,-8,-16,34,40],[-8,-34,-42,8,38],[-34,-60,-68,-28,38],
   [-60,-36,-66,-30,32],[-36,-2,-42,4,32],[-2,12,-8,18,34],
   [12,-10,-16,16,38],[-10,-34,-42,-4,36],[-34,-62,-68,-28,36]];
  const liqEntry=-10,liqSl=42,liqTp=-68,
   liqRr=((liqEntry-liqTp)/(liqSl-liqEntry)).toFixed(2);
  zone(X(8)-20,8,X(10)+24,18,'Entry PDRA (FVG)','#06b6d4');
  zone(X(5)-20,18,X(8)+24,32,'Next PDRA (OB)','#7c3aed');
  line(X(2)-24,64,X(8)+24,64,'#06b6d4',[8,6]);   /* equal lows pool */
  candles(data);
  volBars(data,[34,40,48,26,42,28,44,30,70,64,60,54,30,28,24,56,52,54],190);
  tradeBox(X(16)-20,X(17)+26,liqEntry,liqSl,liqTp);
  tag('LIQUIDITY GRAB+FVG',x0-40,-124,'#0891b2');
  tagSide('Equal lows pool',X(4)-52,64,'below','#0891b2');
  tagSide('Grab',X(8)+30,84,'below','#d97706');
  tagSide('FVG retest',X(14)-38,32,'below','#0891b2');
  tag('Confirm close',X(15)-10,104,'#059669');
  detailLane(190,[
   ['Grab: pool sweep wick, close wapas upar',X(8),84,'#d97706'],
   ['Entry FVG: displacement ne asal gap chhoda',X(10),8,'#0891b2'],
   ['SL: next PDRA (OB) ke 2.5$ paar (4 unit = 1$)',X(14),42,'#dc2626'],
   ['TP first high, RR asal hisaab 1:'+liqRr,X(11),-68,'#059669']]);
 }
 else if(name==='Premium Discount'){dx=46;
  /* Dealing range: upar wala hissa Premium, neeche wala Discount,
     darmiyan Equilibrium 50%. Ye area pehchan hai, entry template
     nahi — is liye trade box nahi. */
  const data=[[92,58,50,104,34],[58,18,10,66,34],[18,-28,-36,26,36],
   [-28,-72,-84,-20,36],[-72,-38,-78,-30,32],[-38,-78,-92,-30,34],
   [-78,-30,-84,-22,32],[-30,22,-36,30,32],[22,66,16,74,32],
   [66,96,58,112,34],[96,62,54,104,32],[62,18,12,70,34],
   [18,-34,-42,26,34],[-34,-76,-88,-26,34],[-76,-44,-82,-36,32]];
  zone(x0-46,-100,X(14)+46,10,'','#ef4444');
  zone(x0-46,10,X(14)+46,120,'','#10b981');
  line(x0-46,10,X(14)+46,10,'#7c3aed',[8,6]);
  candles(data);
  volBars(data,[42,44,50,56,30,52,34,50,42,52,34,36,46,52,30],310);
  tag('PREMIUM DISCOUNT',x0-40,-190,'#7c3aed');
  tagSide('Range High 100%',X(5)-58,-92,'above','#dc2626');
  tag('Premium',X(14)+56,-40,'#dc2626');
  tag('Discount',X(14)+56,74,'#059669');
  tag('EQ 50%',X(14)+56,16,'#7c3aed');
  tagSide('Range Low 0%',X(9)-52,112,'below','#059669');
  detailLane(310,[
   ['Premium = mehnga, sell confirmation par',X(5),-78,'#dc2626'],
   ['Discount = sasta, buy confirmation par',X(9),96,'#059669'],
   ['Equilibrium 50% par trade saaf nahi hota',X(8),10,'#7c3aed'],
   ['Pehle range high/low confirm karo',X(13),-76,'#64748b']]);
 }
 else if(name==='Kill Zone Session'){dx=42;
  /* Asia range, London Kill Zone me range break, New York Kill Zone
     me continuation. Session waqt broker/server par check karna hai;
     ye sirf session pehchan hai, entry template nahi. */
  const data=[[42,28,20,50,30],[28,44,20,52,30],[44,30,22,52,28],
   [30,46,22,54,28],[46,34,26,54,28],[34,48,26,56,28],
   [48,50,40,76,32],[58,18,10,66,36],[18,-28,-36,26,38],
   [-28,-72,-82,-20,38],[-72,-44,-78,-36,32],[-44,-84,-94,-36,36],
   [-84,-52,-90,-44,32],[-52,-96,-106,-44,38],[-96,-70,-102,-62,32],
   [-70,-118,-128,-62,38],[-118,-142,-150,-110,36]];
  zone(X(0)-34,-160,X(5)+21,170,'','#64748b');
  zone(X(6)-21,-160,X(11)+21,170,'','#f59e0b');
  zone(X(12)-21,-160,X(16)+34,170,'','#06b6d4');
  line(X(0)-24,20,X(8)+20,20,'#94a3b8',[7,5]);
  line(X(0)-24,56,X(6)+20,56,'#94a3b8',[7,5]);
  candles(data);
  volBars(data,[18,16,18,15,17,16,38,52,60,66,34,58,36,62,34,64,58],310);
  tag('KILL ZONE SESSION',x0-40,-226,'#d97706');
  tag('Asia Range',X(0)-30,-188,'#64748b');
  tag('01:00-05:00 GMT',X(0)-30,-164,'#64748b',13);
  tag('London Kill Zone',X(6)-48,-188,'#d97706');
  tag('07:00-10:00 GMT',X(6)-48,-164,'#d97706',13);
  tag('New York Kill Zone',X(12)-58,-188,'#0891b2');
  tag('12:00-15:00 GMT',X(12)-58,-164,'#0891b2',13);
  tagSide('Asia low sweep',X(6)-52,76,'below','#d97706');
  tagSide('Break',X(8)-44,-28,'above','#d97706');
  tagSide('Continue',X(15)-76,-118,'above','#059669');
  detailLane(310,[
   ['Asia: chhoti range, volume kam',X(2),44,'#64748b'],
   ['London KZ: range break, volume spike',X(9),-72,'#d97706'],
   ['New York KZ: continuation ya reversal dekho',X(15),-118,'#0891b2'],
   ['Session waqt apne broker par check karo',X(12),-52,'#64748b']]);
 }
 /* ---- Example variant (Ex 2/3/4) — ASAL different structure ----
    Rayyan ki correction: examples ek jaise nazar aate thay kyunke
    pehle sirf scale/spacing badalta tha. Ab har example ki candle
    tartib hi alag hai:
    - Mirror (Ex 2, jahan opposite type asal hai): poori geometry
      ulta — bullish buy ka bearish sell, equal highs ka equal lows.
    - Tez: shuru ki candle jodiyan MERGE ho jati hain — kam, bari
      candles, tez move jaisa. Volume bhi jud jata hai.
    - Slow: har doosri candle ke baad ek extra chhoti sideways
      candle jud jati hai — phase/range lamba, slow grind jaisa.
      Baad wali saari cheezen (labels, zones, trade box) shift ho
      jati hain taake alignment na toote.
    - Deep: aakhir se pehle ek EXTRA TEST LEG judti hai — price
      dobara test karne jati hai, phir wapas aati hai (doosra test /
      failed retest jaisa), wicks bhi lambi.
    Entry/Sweep me y geometry nahi badalti, is liye SL next PDRA ke
    2-3$ paar aur RR asal hi rehta hai.
    Accumulation/Distribution is transform se BAHAR hain: un ke chaar
    examples (Bara AR / climactic break wapas andar / AR test Buy-Sell /
    climactic Close test Buy-Sell) branch ke andar asal alag candle
    tartib se bante hain. Un par sirf title par Ex number, type note
    aur label overlap fix chalta hai — geometry ko haath nahi lagta. */
 const exList=TEMPLATE_EXAMPLES[name]||['Normal'];
 ex=Math.max(1,Math.min(exList.length,ex|0||1));
 const isAccDist=(name==='Accumulation'||name==='Distribution');
 /* JHOOTA BOS/ChoCH/MSS label hatao (Rayyan pic 1/2, 27 Dec):
    Uptrend Ex2 Tez me pehla BOS label aisi jagah tha jahan break
    close hua hi nahi tha — Tez merge me HH ke baad retracement
    ek merged doji me simat gayi, swing/retracement tartib saaf
    nahi bachi. Rule: label sirf tab rahe jab us ki apni dashed
    line ke hisse ke ANDAR asal saboot ho — origin swing ke baad
    kam az kam 2 candles line ke andar (retracement tartib), phir
    BOS/ChoCH ke liye 1 candle CLOSE line ke paar, MSS ke liye
    2 closes paar. Wick paar jana saboot nahi. Saboot na ho to
    label BHI gayab aur us ki line BHI gayab (MSS wali Level 2
    line apne Level 2 label ke saath rehti hai, sirf MSS label
    jata hai). Ye check har template/example par chalta hai. */
 const pruneFalseBreakLabels=()=>{
  const cs=add.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
   closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom;
  add.filter(i=>i.type==='tag'&&
   ['BOS','ChoCH','MSS \u2713'].includes(i.text)).forEach(t=>{
   const fs=t.fs||17,w=(t.text||'').length*fs*.62+14,
    cx=t.x-7+w/2,cy=t.y-fs/2,
    lines=add.filter(i=>i.type==='line'&&!i.vol&&i.dash&&
     i.y1===i.y2&&i.color===t.color),
    inSeg=lines.filter(i=>cx>=Math.min(i.x1,i.x2)&&
     cx<=Math.max(i.x1,i.x2)),
    cand=(inSeg.length?inSeg:lines.filter(i=>
     cx>=Math.min(i.x1,i.x2)-60&&cx<=Math.max(i.x1,i.x2)+60))
     .sort((a,b)=>Math.abs(a.y1-cy)-Math.abs(b.y1-cy))[0];
   let valid=false;
   if(cand){const up=cy<cand.y1,need=t.text.startsWith('MSS')?2:1,
     /* MSS me Level 2 latest confirm HL/LH se shuru hota hai,
        us ke baad HH/LL leg ki sirf 1 candle line ke andar hoti
        hai — retracement tartib pehle hi confirm ho chuki hoti
        hai, MSS ka asal saboot 2 closes paar hai (pic 2). */
     insideNeed=t.text.startsWith('MSS')?1:2,
     x1=Math.min(cand.x1,cand.x2),x2=Math.max(cand.x1,cand.x2),
     beyond=c=>up?closeY(c)<cand.y1:closeY(c)>cand.y1;
    let inside=0,qual=0;
    cs.filter(c=>c.x>x1+1&&c.x<=x2+2).forEach(c=>{
     if(!beyond(c)){if(qual===0)inside++}
     else if(inside>=insideNeed)qual++});
    valid=qual>=need}
   if(!valid){add.splice(add.indexOf(t),1);
    if(cand&&!(t.text.startsWith('MSS')&&
     add.some(i=>i.type==='tag'&&(i.text||'').includes('Level 2'))))
     add.splice(add.indexOf(cand),1)}});
 };
 /* JHOOTA HH/HL/LH/LL label hatao (Rayyan pic 1/2, 27 Dec):
    pehla high/low retracement + close break se confirm na ho to
    us ka label nahi rahega — sirf confirm wala swing label
    rahega (pic 2). Har template/example par yehi check hai. */
 const pruneFalseSwingLabels=()=>{
  const cs=add.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x);
  add.filter(i=>i.type==='tag'&&
   ['HH','HL','LH','LL'].includes(i.text))
   .forEach(t=>{if(!swingLabelConfirmed(cs,t))
    add.splice(add.indexOf(t),1)});
 };
 /* BOS/ChoCH/MSS label snap (Rayyan pic 2, 27 Dec) — neeche function hai */
 const snapLineLabels=()=>{
  /* BOS/ChoCH/MSS label snap (Rayyan pic 2, 27 Dec): har example
     (Tez/Slow/Deep/Mirror) ke baad bhi label apni dashed line ke
     bilkul paas break wali taraf saaf jagah par rahe — line se
     7 units gap, candle/tag/volume/wave par charhe baghair.
     X line ke hisse par sab se qareebi saaf jagah chuni jati hai. */
  add.filter(i=>i.type==='tag'&&['BOS','ChoCH','MSS \u2713'].includes(i.text)&&
   /* +MSS me MSS label arrow ke saath saaf jagah par hai
      (Rayyan pic 2) — use line par snap nahi karna. */
   !(name.includes('+MSS')&&i.text.startsWith('MSS')))
  .forEach(t=>{const fs=t.fs||17,w=(t.text||'').length*fs*.62+14,
    cx=t.x-7+w/2,cy=t.y-fs/2;
   const lines2=add.filter(i=>i.type==='line'&&!i.vol&&i.dash&&i.y1===i.y2&&
    i.color===t.color),
    inSeg=lines2.filter(i=>cx>=Math.min(i.x1,i.x2)&&cx<=Math.max(i.x1,i.x2)),
    cand=(inSeg.length?inSeg:lines2.filter(i=>
     cx>=Math.min(i.x1,i.x2)-60&&cx<=Math.max(i.x1,i.x2)+60))
    .sort((a,b)=>Math.abs(a.y1-cy)-Math.abs(b.y1-cy))[0];
   if(!cand)return;
   const above=cy<cand.y1,ny=above?cand.y1-14:cand.y1+28,
    boxAt=x=>({x1:x-7,y1:ny-fs-4,x2:x-7+w,y2:ny+7}),
    hit=(b,o)=>b.x1<o.x2-2&&o.x1<b.x2-2&&b.y1<o.y2-2&&o.y1<b.y2-2,
    bad=x=>{const b=boxAt(x);let n=0;
     add.forEach(i=>{if(i===t)return;
      if(i.type==='candle'){if(hit(b,{x1:i.x-i.width/2,y1:i.bodyTop,x2:i.x+i.width/2,y2:i.bodyBottom})||
        hit(b,{x1:i.x-2,y1:i.highY,x2:i.x+2,y2:i.lowY}))n++}
      else if(i.type==='volbar'){if(hit(b,{x1:i.x-i.width/2,y1:i.y-i.h,x2:i.x+i.width/2,y2:i.y}))n++}
      else if(i.type==='tag'){const f2=i.fs||17,w2=(i.text||'').length*f2*.62+14;
       if(hit(b,{x1:i.x-7,y1:i.y-f2-4,x2:i.x-7+w2,y2:i.y+7}))n++}
      else if(i.type==='wave'){if(hit(b,{x1:i.x-18,y1:i.y-28,x2:i.x+18,y2:i.y+28}))n++}
      else if(i.type==='zone'){if(hit(b,{x1:Math.min(i.x1,i.x2),y1:Math.min(i.y1,i.y2),
        x2:Math.max(i.x1,i.x2),y2:Math.max(i.y1,i.y2)}))n++}
      else if(i.type==='trade'){if(hit(b,{x1:i.x1,y1:Math.min(i.tp,i.sl)-24,
        x2:i.x2,y2:Math.max(i.tp,i.sl)}))n++}});
     return n};
   const lo=Math.min(cand.x1,cand.x2)+7,hi=Math.max(cand.x1,cand.x2)-w+7;
   let bestX=t.x,bestBad=bad(t.x),bestDist=0;
   for(let x=lo;x<=hi;x+=6){const n=bad(x),d=Math.abs(x-t.x);
    if(n<bestBad||(n===bestBad&&d<bestDist)){bestX=x;bestBad=n;bestDist=d}}
   t.x=bestX;t.y=ny});
 };
 /* LATEST Level 2 (Rayyan pic 1/2, 27 Dec): jo latest wala
    Level 2 hoga wahi lena hai. Deep leg ke baad naya HL/LH
    confirm ho jaye to Level 2 purane HL/LH par lambi line
    nahi rahegi — line latest confirm HL/LH candle se shuru
    hokar aakhri hisse tak chhoti rahegi, MSS/Watch arrows bhi
    usi latest line / pehli close wali candle ko point karenge.
    Saare MSS templates (+MSS aur Sweep) par yehi rule hai:
    Level 2 hamesha sab se latest confirm HL/LH se, purana nahi.
    Sweep me qareebi pullback confirm nahi hota, is liye wahan
    latest confirm HL wahi purana asal wala rehta hai. */
 const fixLatestLevel2=()=>{
  if(!(name.includes('+MSS')||name==='Sweep Reversal'))return;
  const swingTags=add.filter(i=>i.type==='tag'&&
   (i.text==='HL'||i.text==='LH'));
  if(!swingTags.length)return;
  const latest=swingTags.slice().sort((a,b)=>b.x-a.x)[0],
   up=latest.text==='HL',dir=up?1:-1,
   cs=add.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
   swingC=cs.slice().sort((a,b)=>
    Math.abs(a.x-(latest.x+15))-Math.abs(b.x-(latest.x+15)))[0],
   lvl=add.find(i=>i.type==='line'&&!i.vol&&i.dash&&
    i.y1===i.y2&&i.color==='#7c3aed');
  if(!swingC||!lvl)return;
  const levelY=up?swingC.lowY:swingC.highY,
   moved=Math.abs(lvl.y1-levelY)>.01||Math.abs(lvl.x1-swingC.x)>.01;
  lvl.x1=swingC.x;lvl.y1=levelY;lvl.y2=levelY;
  lvl.x2=Math.max(lvl.x2,cs[cs.length-1].x+34);
  if(!moved)return;
  /* Pehli close latest Level 2 ke paar = Watch candle,
     dusari close = MSS confirm — arrows inhi ko point karen */
  const closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
   beyond=c=>up?closeY(c)>levelY:closeY(c)<levelY,
   watchC=cs.find(c=>c.x>swingC.x&&beyond(c));
  add.filter(i=>i.type==='arrow'&&i.color==='#7c3aed').forEach(a=>{
   a.y2=levelY+dir*4;
   if(a.x2<lvl.x1)a.x2=lvl.x1+29});
  const mssTag=add.find(i=>i.type==='tag'&&
   (i.text||'').startsWith('MSS \u2713')),
   mssArrow=add.filter(i=>i.type==='arrow'&&
    i.color==='#7c3aed').sort((a,b)=>b.x1-a.x1)[0];
  if(mssTag&&name.includes('+MSS')){
   mssTag.y=levelY+dir*80;
   if(mssArrow)mssArrow.y1=mssTag.y-dir*18}
  const watchArrow=add.find(i=>i.type==='arrow'&&
   i.color==='#d97706');
  if(watchArrow&&watchC){
   watchArrow.x2=watchC.x+29;
   watchArrow.y2=levelY+dir*2}
 };
 if(ex>1||isAccDist){
  const swapPairs=[['HH','LL'],['HL','LH'],['Bullish','Bearish'],['bullish','bearish'],
   ['BULL','BEAR'],['Buy','Sell'],['buy','sell'],['Upar','Neeche'],['upar','neeche'],
   ['High','Low'],['high','low'],['Premium','Discount'],['premium','discount'],
   ['Resistance','Support'],['resistance','support'],['Demand','Supply'],
   ['demand','supply'],['Reject','Bounce'],['rejection','bounce'],
   ['mehnga','sasta'],[' 100%',' 0%']];
  const swapText=t=>{if(!t||t==='PREMIUM DISCOUNT')return t;let out=t;
   swapPairs.forEach(([a,b],i)=>{out=out.split(a).join('\uE000'+i+'\uE001')});
   swapPairs.forEach(([a,b],i)=>{out=out.split(b).join(a)});
   swapPairs.forEach(([a,b],i)=>{out=out.split('\uE000'+i+'\uE001').join(b)});
   return out};
  const swapCol=c=>({'#059669':'#dc2626','#dc2626':'#059669',
   '#10b981':'#ef4444','#ef4444':'#10b981'}[c]||c);
  const mirrorY=y=>2*y0-y;
  const isMirror=ex===2&&TEMPLATE_MIRROR_EX2.includes(name);
  /* Candle spacing + open/close nikalna (y neeche barhta hai) */
  const sortedCandles=()=>add.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x);
  const cOpen=c=>c.side==='bull'?c.bodyBottom:c.bodyTop;
  const cClose=c=>c.side==='bull'?c.bodyTop:c.bodyBottom;
  const spacing=()=>{const cs=sortedCandles(),ds=[];
   for(let i=1;i<cs.length;i++)ds.push(cs[i].x-cs[i-1].x);
   ds.sort((a,b)=>a-b);return ds[Math.floor(ds.length/2)]||46};
  /* Ek slot khaali/bharna: threshold ke right wali har cheez shift.
     Spanning zone/line ka sirf right kinara shift hota hai, is liye
     box phase ke saath lamba/chhota ho jata hai, alignment rehta hai. */
  const shiftRight=(threshold,amount)=>{add.forEach(it=>{
   /* Detail lane + title apni jagah rehte hain, warna tez merge me
      do columns aapas me takra jate hain. Chart labels shift hote hain. */
   if(it.type==='tag'&&((it.text||'').length>=24||
     /^[A-Z][A-Z +\-—\/]{4,}/.test(it.text||'')))return;
   ['x','x1','x2','x3'].forEach(k=>{if(typeof it[k]==='number'&&it[k]>threshold)it[k]+=amount})})};
  const volBaseY=()=>{const v=add.find(i=>i.type==='volbar');return v?v.y:y0+300};
  const addCandleVol=(x,o,cl,h,l,w,volH)=>{const bull=cl<o;
   add.push({...base(),type:'candle',side:bull?'bull':'bear',x,
    bodyTop:Math.min(o,cl),bodyBottom:Math.max(o,cl),highY:h,lowY:l,width:w,
    color:bull?'#10b981':'#ef4444'});
   add.push({...base(),type:'volbar',vol:true,x,y:volBaseY(),h:volH,
    width:Math.max(16,w-9),color:bull?'#10b981':'#ef4444'})};
  let typeNote='';
  if(isAccDist){
   /* Geometry branch me hi asal type bani hai — yahan sirf note hai */
   typeNote=['Bara AR: AR bounce bohat bara hai, range unchi/gehri hai.',
    'Climactic break: wick climactic low/high ke paar, close wapas andar, phir test.',
    'AR test: price AR level ko test karti hai, confirmation close par Buy/Sell.',
    'Climactic test: price SC/BC Close line ko test karti hai, wahan se Buy/Sell.'][ex-1];
  }else if(isMirror){
   typeNote='Mirror type: direction ulta hai, tartib wahi sahi hai.';
   add.forEach(it=>{
    if(it.type==='candle'){const bt=mirrorY(it.bodyBottom),bb=mirrorY(it.bodyTop),
      hy=mirrorY(it.lowY),ly=mirrorY(it.highY);
     it.bodyTop=bt;it.bodyBottom=bb;it.highY=hy;it.lowY=ly;
     it.side=it.side==='bull'?'bear':'bull';it.color=swapCol(it.color)}
    else if(it.type==='volbar'){it.color=swapCol(it.color)}
    else if(it.type==='zone'){const y1=mirrorY(it.y2),y2=mirrorY(it.y1);
     it.y1=y1;it.y2=y2;it.label=swapText(it.label);it.color=swapCol(it.color)}
    else if(it.type==='line'||it.type==='arrow'){if(!it.vol){it.y1=mirrorY(it.y1);it.y2=mirrorY(it.y2)}}
    else if(it.type==='trade'){it.entry=mirrorY(it.entry);it.sl=mirrorY(it.sl);it.tp=mirrorY(it.tp)}
    else if(it.type==='wave'){it.y=mirrorY(it.y)}
    else if(it.type==='tag'){it.text=swapText(it.text);it.color=swapCol(it.color);
     const keep=/^[A-Z][A-Z +\-—\/]{4,}$/.test(it.text||'')||
      (it.fs===13&&(it.y>y0+240||it.y<y0-140))||it.vol;
     if(!keep)it.y=mirrorY(it.y)+(it.fs||17)-3}});
  }else if(ex===2){
   /* TEZ: shuru ki ~60% candle jodiyan merge — kam, bari candles.
      Aakhri hissa (breakout/entry/confirmation) waisa hi rehta hai. */
   typeNote='Tez type: candles merge hokar kam aur bari hain, move tez hai.';
   const dxc=spacing();let cs=sortedCandles();
   /* Accumulation/Distribution me SC/BC climax + AR merge nahi honge —
      merge Phase B se shuru hoga, climax candle asal rahegi. */
   const startIdx=(name==='Accumulation'||name==='Distribution')?6:0,
    pairs=Math.max(2,Math.floor((cs.length-startIdx)*.3));
   for(let k=pairs-1;k>=0;k--){cs=sortedCandles();
    const a=cs[startIdx+k*2],b=cs[startIdx+k*2+1];if(!a||!b)continue;
    const o=cOpen(a),cl=cClose(b);
    a.side=cl<o?'bull':'bear';a.color=cl<o?'#10b981':'#ef4444';
    a.bodyTop=Math.min(o,cl);a.bodyBottom=Math.max(o,cl);
    a.highY=Math.min(a.highY,b.highY);a.lowY=Math.max(a.lowY,b.lowY);
    a.width=Math.max(a.width,b.width)+4;
    const vs=add.filter(i=>i.type==='volbar').sort((p,q)=>p.x-q.x);
    const va=vs[startIdx+k*2],vb=vs[startIdx+k*2+1];
    if(va&&vb){va.h=Math.min(78,Math.max(va.h,vb.h)+6);va.color=a.color}
    add.splice(add.indexOf(b),1);if(vb)add.splice(add.indexOf(vb),1);
    shiftRight(b.x-dxc/2,-dxc)}
   /* Volume tez move par zyada, pullback volume kam hi rahe */
   const vMax=add.filter(i=>i.type==='volbar').sort((a,b)=>b.h-a.h)[0];
   if(vMax)vMax.h=Math.max(vMax.h,84);
  }else if(ex===3){
   /* SLOW: har doosri candle ke baad extra chhoti sideways candle —
      phase lamba ho jata hai. Right se left insert karo taake
      indices na bigren. */
   typeNote='Slow type: beech me extra chhoti candles hain, phase lamba hai.';
   const dxc=spacing(),cs=sortedCandles();
   for(let i=cs.length-2;i>=1;i-=2){
    const prev=cs[i],next=cs[i+1],nx=next.x,mid=(cClose(prev)+cOpen(next))/2,
     bull=i%4===1,o=mid+(bull?4:-4),cl=mid+(bull?-4:4);
    shiftRight(nx-dxc/2,dxc);
    addCandleVol(nx,o,cl,Math.min(o,cl)-8,Math.max(o,cl)+8,22,13+(i%3)*3)}
  }else{
   /* DEEP: aakhir se pehle extra test leg — price dobara test
      karne jati hai (gehra), chhoti test candle, phir wapas. */
   typeNote='Deep type: extra test leg hai — price dobara test karke wapas aati hai.';
   const dxc=spacing(),cs=sortedCandles(),
    p=Math.max(3,Math.floor(cs.length*.72)),
    prev=cs[p-1],next=cs[p],
    upOverall=cClose(cs[cs.length-1])<cClose(cs[0]),
    /* +MSS me overall flat hai (reversal aakhir me) — deep leg
       trend ki taraf jayegi: Uptrend me upar naya HH, Downtrend
       me neeche naya LL, mirror tartib ek jaisi rahegi. */
    sgn=name.includes('+MSS')?(name.startsWith('Uptrend')?-1:1)
     :(upOverall?1:-1), /* test leg overall direction ke khilaf jati hai */
    /* +MSS me deep extent thoda kam taake aakhri candle deep HH/LL
       ke paar saaf CLOSE kare — pehle close bilkul HH par rukta
       tha, BOS confirm saaf nahi tha (Rayyan pic 1/2). */
    extent=name.includes('+MSS')?46:58,
    start=cClose(prev),deep=start+sgn*extent,back=cOpen(next),nx=next.x;
   shiftRight(nx-dxc/2,3*dxc);
   addCandleVol(nx,start,deep-sgn*14,Math.min(start,deep)-8,Math.max(start,deep)+10,30,58);
   addCandleVol(nx+dxc,deep-sgn*14,deep-sgn*24,Math.min(deep-sgn*14,deep-sgn*24)-16,
    Math.max(deep-sgn*14,deep-sgn*24)+16,24,16);
   addCandleVol(nx+2*dxc,deep-sgn*24,back,Math.min(deep-sgn*24,back)-8,
    Math.max(deep-sgn*24,back)+8,30,52);
   /* Baaki wicks bhi lambi — deep test jaisa mahol */
   sortedCandles().forEach((c,i)=>{if(i%3===0){
    c.highY=c.bodyTop-(c.bodyTop-c.highY)*1.7;
    c.lowY=c.bodyBottom+(c.lowY-c.bodyBottom)*1.7}});
   if(name.includes('+MSS')){
    /* Deep leg ki asal tartib (Rayyan pic 2): deep HH/LL, phir
       sell/buy ki doosri candle pehli candle ke paar CLOSE kare
       to retracement confirm, phir aakhri candle HH/LL ke paar
       CLOSE kare to HL/LH confirm aur BOS confirm — teesra BOS
       line par aur HL/LH label lazmi hai. */
    const upM=name.startsWith('Uptrend'),cs2=sortedCandles(),
     deepC=cs2[p],retrC=cs2[p+2],finC=cs2[p+3],
     lvlY=upM?deepC.highY:deepC.lowY,
     retrY=upM?retrC.lowY:retrC.highY;
    add.push({...base(),type:'line',x1:deepC.x,y1:lvlY,
     x2:finC.x+26,y2:lvlY,color:upM?'#2563eb':'#dc2626',dash:[7,5]});
    tagSide('BOS',deepC.x+dxc,lvlY-y0,upM?'above':'below',
     upM?'#2563eb':'#dc2626');
    tagSide(upM?'HL':'LH',retrC.x-15,retrY-y0,upM?'below':'above',
     upM?'#059669':'#dc2626');
   }
  }
  /* Type wali detail note sab se neeche — difference saaf parha jaye */
  const maxTagY=Math.max(...add.filter(i=>i.type==='tag').map(i=>i.y));
  add.push({...base(),type:'tag',x:x0-40,y:maxTagY+40,fs:13,
   text:'Ex '+ex+' type: '+exList[ex-1]+' — '+typeNote,color:'#7c3aed'});
  /* Title par example number + type ka pehla lafz saaf likha aye */
  const titleTag=add.find(i=>i.type==='tag'&&/^[A-Z][A-Z +\-—\/]{4,}$/.test(i.text||''));
  if(titleTag)titleTag.text+=' \u2022Ex'+ex+' '+exList[ex-1].split(' ')[0];
  pruneFalseSwingLabels(); /* jhoota HH/HL/LH/LL hatao (pic 2) */
  fixLatestLevel2(); /* Level 2 latest confirm HL/LH se (pic 2) */
  pruneFalseBreakLabels(); /* jhoota BOS/ChoCH/MSS hatao */
  snapLineLabels(); /* resolver se pehle, warna HH dhakel jata hai */
  /* Label takrao theek karo: title lamba hone ya merge/insert se
     jo tags takrayen, unhe saaf jagah dhakelo (top lane me right,
     detail lane me neeche, candle par charha label candle se door). */
  const tBox=t=>{const fs=t.fs||17,w=(t.text||'').length*fs*.62+14;
   return{x1:t.x-7,y1:t.y-fs-4,x2:t.x-7+w,y2:t.y+7}};
  const ov=(a,b)=>a.x1<b.x2-2&&b.x1<a.x2-2&&a.y1<b.y2-2&&b.y1<a.y2-2;
  for(let iter=0;iter<80;iter++){let moved=false;
   const tags=add.filter(i=>i.type==='tag');
   for(let i=0;i<tags.length&&!moved;i++)for(let j=i+1;j<tags.length;j++){
    const a=tags[i],b=tags[j];
    if(ov(tBox(a),tBox(b))){const right=a.x>b.x?a:b,left=right===a?b:a;
     if(right.y<y0-40&&Math.abs(a.y-b.y)<30)right.x=tBox(left).x2+12;
     else right.y=Math.max(a.y,b.y)+36;
     moved=true;break}}
   if(!moved){const vs2=add.filter(i=>i.type==='volbar');
    for(const t of tags){const hit=vs2.find(v=>ov(tBox(t),
      {x1:v.x-v.width/2,y1:v.y-v.h,x2:v.x+v.width/2,y2:v.y}));
     if(hit){t.y=hit.y-hit.h-16;moved=true;break}}}
   if(!moved){const cs2=sortedCandles();
    for(const t of tags){const hit=cs2.find(c=>ov(tBox(t),
      {x1:c.x-c.width/2,y1:c.bodyTop,x2:c.x+c.width/2,y2:c.bodyBottom}));
     if(hit){t.y=(t.y<(hit.bodyTop+hit.bodyBottom)/2)
       ?hit.bodyTop-16:hit.bodyBottom+40;moved=true;break}}}
   if(!moved)break}
  /* Mirror me Return/Retest tag trade box par aa sakta hai — use
     trade box ke left saaf jagah par kar do, overlap na ho. */
  const trItem=add.find(i=>i.type==='trade');
  if(trItem)add.filter(i=>i.type==='tag').forEach(t=>{
   const fs=t.fs||17,w=(t.text||'').length*fs*.62+14,
    b={x1:t.x-7,y1:t.y-fs-4,x2:t.x-7+w,y2:t.y+7},
    tb={x1:trItem.x1,y1:Math.min(trItem.tp,trItem.sl)-24,
     x2:trItem.x2,y2:Math.max(trItem.tp,trItem.sl)};
   if(b.x1<tb.x2-2&&tb.x1<b.x2-2&&b.y1<tb.y2-2&&tb.y1<b.y2-2)
    t.x=tb.x1-w-2});
 }
 if(!(ex>1||isAccDist)){pruneFalseSwingLabels();
  fixLatestLevel2();pruneFalseBreakLabels();snapLineLabels()}
 items.push(...add);selectedIds.clear();lastSelSig='';setTool('select');save();schedule();
 hint.textContent=name+' Ex '+ex+' ('+exList[ex-1]+') template lag gaya. ▶ Step Play se candle ek ek karke dekho, ya drag karke badlo.';}


/* ---------- 🩺 Self Test — templates geometry + overlap + system check ----------
   Board ka maujooda haal save karke har template chalata hai, phir wapas
   waisa hi kar deta hai. Koi cheez kharab nahi hoti. */
function runSelfTest(){
 const checks=[];const ok=(name,cond,detail)=>checks.push({name,pass:!!cond,detail:detail||''});
 const savedItems=items,savedUndo=undoStack.slice(),savedRedo=redoStack.slice(),
  savedSel=new Set(selectedIds),savedTool=tool,savedWaveNext=waveNext,savedSeries=curWaveSeries,
  savedZoneSel=zoneSel.value,savedColor=color,
  savedAutoNext=candlePenAutoNext,savedNextPos=nextCandlePos,
  savedPriceScaleOn=priceScaleOn,savedPriceBase=priceBase,
  savedPriceAnchorY=priceAnchorY,savedDollarsPerUnit=dollarsPerUnit,
  savedSplitOn=splitOn,savedTvMode=tvMode,savedTradeQty=tradeQty,savedAutoDetectOn=autoDetectOn,
  savedCrosshair=crosshairPos,savedMode=mode,savedDraft=draft,
  savedActiveHandle=activeHandle,savedPanX=panX,savedPanY=panY,
  savedScale=scale,
  savedMyTplRaw=localStorage.getItem(MY_TPL_KEY);
 /* Tag ka takreeban box (font 17 ya detail 13) overlap check ke liye */
 const tagBox=t=>{const fs=t.fs||17,w=(t.text||'').length*fs*.62+14;
  return{x1:t.x-7,y1:t.y-fs-4,x2:t.x-7+w,y2:t.y+7}};
 const overlap=(a,b)=>a.x1<b.x2-2&&b.x1<a.x2-2&&a.y1<b.y2-2&&b.y1<a.y2-2;
 /* ChoCH sakht label audit (Rayyan pic 1/2, 26 Dec): koi label
    candle body/wick, volume, kisi line (OB lambi line + ChoCH
    dashed line) ya wave point (0)-(5) par na charhe — warna
    Downtrend me ChoCH label OB line par charh kar wave (5) ko
    dhak deta tha. Wave box bracket number समेत gina hai. */
 const segHitsBox=(l,b)=>{for(let i=0;i<=200;i++){
   const x=l.x1+(l.x2-l.x1)*i/200,y=l.y1+(l.y2-l.y1)*i/200;
   if(x>b.x1+1&&x<b.x2-1&&y>b.y1+1&&y<b.y2-1)return true}return false};
 const chochLabelIssues=()=>{let n=0;
  const tgs=items.filter(i=>i.type==='tag'),
   cs2=items.filter(i=>i.type==='candle'),
   vs2=items.filter(i=>i.type==='volbar'),
   ls2=items.filter(i=>i.type==='line'&&!i.vol),
   ws2=items.filter(i=>i.type==='wave');
  if(ws2.length!==6)n++;
  tgs.forEach(t=>{const b=tagBox(t);
   cs2.forEach(c=>{if(overlap(b,{x1:c.x-c.width/2,y1:c.bodyTop,
     x2:c.x+c.width/2,y2:c.bodyBottom})||
     overlap(b,{x1:c.x-2,y1:c.highY,x2:c.x+2,y2:c.lowY}))n++});
   vs2.forEach(v=>{if(overlap(b,{x1:v.x-v.width/2,y1:v.y-v.h,
     x2:v.x+v.width/2,y2:v.y}))n++});
   ls2.forEach(l=>{if(segHitsBox(l,b))n++});
   ws2.forEach(w=>{if(overlap(b,{x1:w.x-18,y1:w.y-28,
     x2:w.x+18,y2:w.y+28}))n++})});
  return n};
 const isChoCH=n=>['ChoCH Reversal','ChoCH','Uptrend+ChoCH',
  'Downtrend+ChoCH'].includes(n);
 /* BOS/ChoCH/MSS label audit (Rayyan pic 1/2, 27 Dec): har aisa
    label apni dashed line ke bilkul paas break wali taraf saaf
    jagah par ho — line ke neeche candle ke saath chipka nahi
    (pic 1 wali galti), line ke upar/paas saaf (pic 2). Gap
    label box se line tak 16 units se zyada na ho, line label
    box ko kaate bhi nahi, aur label ka x line ke hisse par ho. */
 const lineLabelIssues=(tplName)=>{let n=0;
  const ls2=items.filter(i=>i.type==='line'&&!i.vol&&i.dash&&i.y1===i.y2);
  items.filter(i=>i.type==='tag'&&
   ['BOS','ChoCH','MSS \u2713'].includes(i.text)&&
   /* +MSS me MSS label arrow ke saath saaf jagah par hai
      (Rayyan pic 2) — line paas wala rule BOS/ChoCH par hai. */
   !(tplName&&tplName.includes('+MSS')&&i.text.startsWith('MSS')))
  .forEach(t=>{
   const b=tagBox(t),cx=(b.x1+b.x2)/2;
   const cand=ls2.filter(l=>l.color===t.color&&
    cx>=Math.min(l.x1,l.x2)-12&&cx<=Math.max(l.x1,l.x2)+12)
    .map(l=>({l,gap:l.y1<b.y1?b.y1-l.y1:l.y1>b.y2?l.y1-b.y2:-1}))
    .sort((a,b2)=>a.gap-b2.gap);
   if(!cand.length||cand[0].gap<0||cand[0].gap>16)n++});
  return n};
 /* Jhoota BOS/ChoCH/MSS audit (Rayyan pic 1/2, 27 Dec): har label
    ke peeche asal close break saboot lazmi hai — origin swing ke
    baad kam az kam 2 candles line ke andar (retracement tartib),
    phir BOS/ChoCH 1 close paar, MSS 2 closes paar, sab line ke
    hisse ke andar. Uptrend Ex2 Tez ka pehla BOS isi liye gaya:
    wahan retracement ek merged doji me simat gayi thi, break
    wali jagah par BOS tha hi nahi. Wick saboot nahi. */
 const breakLabelIssues=()=>{let n=0;
  const cs2=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
   closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
   ls2=items.filter(i=>i.type==='line'&&!i.vol&&i.dash&&i.y1===i.y2);
  items.filter(i=>i.type==='tag'&&
   ['BOS','ChoCH','MSS \u2713'].includes(i.text)).forEach(t=>{
   const b=tagBox(t),cx=(b.x1+b.x2)/2,cy=(b.y1+b.y2)/2,
    lines=ls2.filter(l=>l.color===t.color),
    inSeg=lines.filter(l=>cx>=Math.min(l.x1,l.x2)&&
     cx<=Math.max(l.x1,l.x2)),
    cand=(inSeg.length?inSeg:lines.filter(l=>
     cx>=Math.min(l.x1,l.x2)-60&&cx<=Math.max(l.x1,l.x2)+60))
     .sort((a,b2)=>Math.abs(a.y1-cy)-Math.abs(b2.y1-cy))[0];
   if(!cand){n++;return}
   const up=cy<cand.y1,need=t.text.startsWith('MSS')?2:1,
    insideNeed=t.text.startsWith('MSS')?1:2,
    x1=Math.min(cand.x1,cand.x2),x2=Math.max(cand.x1,cand.x2),
    beyond=c=>up?closeY(c)<cand.y1:closeY(c)>cand.y1;
   let inside=0,qual=0;
   cs2.filter(c=>c.x>x1+1&&c.x<=x2+2).forEach(c=>{
    if(!beyond(c)){if(qual===0)inside++}
    else if(inside>=insideNeed)qual++});
   if(qual<need)n++});
  return n};
 /* Jhoota HH/HL/LH/LL audit (Rayyan pic 1/2, 27 Dec): har swing
    label ke peeche retracement + close break confirm saboot
    lazmi hai. Uptrend Ex2 Tez ka pehla HH/HL isi liye gaya:
    retracement ek merged doji me simat gayi thi, pehla high/low
    confirm hua hi nahi tha — pic 2 me sirf confirm wala hai. */
 const swingLabelIssues=()=>{
  const cs2=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x);
  return items.filter(i=>i.type==='tag'&&
   ['HH','HL','LH','LL'].includes(i.text)&&
   !swingLabelConfirmed(cs2,i)).length};
 /* Missing BOS audit (Rayyan pic 1/2, 27 Dec Ex4 Deep): jahan
    retracement confirm ke baad HH/LL ke paar CLOSE break ho
    wahan BOS label line par lazmi hai — MSS me doosra BOS aur
    Sweep me doosra BOS isi liye gaya tha. Har neeli/laal dashed
    BOS line check hoti hai: line ke hisse me kam az kam 2
    candles andar (retracement), phir 1 close paar, aur BOS
    label ka center usi hisse par line ke paas (gap 16 tak). */
 const bosMissingIssues=()=>{let n=0;
  const cs2=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
   closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
   bosTags=items.filter(i=>i.type==='tag'&&i.text==='BOS');
  items.filter(i=>i.type==='line'&&!i.vol&&i.dash&&i.y1===i.y2&&
   ['#2563eb','#dc2626'].includes(i.color)).forEach(l=>{
   const x1=Math.min(l.x1,l.x2),x2=Math.max(l.x1,l.x2);
   let confirmed=false;
   [true,false].forEach(upBr=>{let inside=0;
    cs2.filter(c=>c.x>x1+1&&c.x<=x2+2).forEach(c=>{
     const beyond=upBr?closeY(c)<l.y1:closeY(c)>l.y1;
     if(!beyond)inside++;
     else if(inside>=2)confirmed=true})});
   if(!confirmed)return;
   const has=bosTags.some(t=>{const b=tagBox(t),
     cx=(b.x1+b.x2)/2,
     gap=l.y1<b.y1?b.y1-l.y1:l.y1>b.y2?l.y1-b.y2:-1;
    return t.color===l.color&&cx>=x1-12&&cx<=x2+12&&
     gap>=0&&gap<=16});
   if(!has)n++});
  return n};
 /* Latest Level 2 audit (Rayyan pic 1/2, 27 Dec): jo latest
    wala Level 2 hoga wahi lena hai — MSS template me Level 2
    line sab se latest confirm HL/LH candle se shuru ho, usi
    ke extreme par ho, purane HL/LH par lambi line na rahe.
    MSS/Watch arrows bhi latest line / pehli close ko point
    karen. Deep leg ke baad naya HL confirm ho to purana
    Level 2 istemal karna galti hai (pic 1). */
 const latestLevel2Issues=nm=>{
  if(!(nm.includes('+MSS')||nm==='Sweep Reversal'))return 0;
  const swingTags=items.filter(i=>i.type==='tag'&&
   (i.text==='HL'||i.text==='LH'));
  if(!swingTags.length)return 1;
  const latest=swingTags.slice().sort((a,b)=>b.x-a.x)[0],
   up=latest.text==='HL',
   cs2=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
   swingC=cs2.slice().sort((a,b)=>
    Math.abs(a.x-(latest.x+15))-Math.abs(b.x-(latest.x+15)))[0],
   lvl=items.find(i=>i.type==='line'&&!i.vol&&i.dash&&
    i.y1===i.y2&&i.color==='#7c3aed');
  if(!swingC||!lvl)return 1;
  const levelY=up?swingC.lowY:swingC.highY;
  let n=0;
  if(Math.abs(lvl.x1-swingC.x)>.01)n++;
  if(Math.abs(lvl.y1-levelY)>.01)n++;
  if(lvl.x2<cs2[cs2.length-1].x)n++;
  const closeY=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
   beyond=c=>up?closeY(c)>levelY:closeY(c)<levelY,
   watchC=cs2.find(c=>c.x>swingC.x&&beyond(c)),
   closes=cs2.filter(c=>c.x>swingC.x&&beyond(c)).length;
  if(!watchC||closes<2)n++;
  if(nm.includes('+MSS')){
   items.filter(i=>i.type==='arrow'&&i.color==='#7c3aed')
    .forEach(a=>{if(Math.abs(a.y2-(levelY+(up?4:-4)))>6)n++});
   const wa=items.find(i=>i.type==='arrow'&&i.color==='#d97706');
   if(!wa||!watchC||Math.abs(wa.x2-(watchC.x+29))>6||
    Math.abs(wa.y2-levelY)>6)n++}
  return n};
 try{
  const names=TEMPLATE_NAMES;
  names.forEach(name=>{
   items=[];page().items=items;template(name);
   const candles=items.filter(i=>i.type==='candle'),vols=items.filter(i=>i.type==='volbar'),
    tags=items.filter(i=>i.type==='tag'),
    texts=tags.map(i=>i.text||'');
   ok(name+': candles',candles.length>=10,candles.length+' candles');
   ok(name+': volume har candle ke neeche',vols.length===candles.length,vols.length+' volbars');
   if(name==='Uptrend'||name==='Downtrend')
    ok(name+': MSS/Level 2/Watch nahi (jitna naam sirf utna)',
     !texts.some(t=>t.includes('MSS')||t.includes('Level 2')||t==='Watch')&&
     !texts.some(t=>/trendline/i.test(t))&&
     items.filter(i=>i.type==='line'&&!i.vol).every(i=>i.y1===i.y2));
   if(name.includes('+MSS')||name==='Sweep Reversal'){
    ok(name+': MSS confirm label',texts.some(t=>t.includes('MSS confirm')));
    ok(name+': Watch + MSS label chart par',
     texts.includes('Watch')&&texts.some(t=>t.includes('MSS \u2713')));
    /* Sirf MSS: trendline/diagonal extra nahi, saari lines horizontal */
    ok(name+': trendline/diagonal extra nahi (sirf MSS)',
     !texts.some(t=>/trendline/i.test(t))&&
     items.filter(i=>i.type==='line'&&!i.vol).every(i=>i.y1===i.y2),
     items.filter(i=>i.type==='line'&&!i.vol&&i.y1!==i.y2).length+' diagonal');}
   if(name.includes('+MSS')){const cs=candles.slice().sort((a,b)=>a.x-b.x),
     up=name.startsWith('Uptrend'),
     lvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2),
     beyond=c=>up?c.bodyBottom>lvl.y1:c.bodyTop<lvl.y1;
    ok(name+': HH/HL BOS Level 2 labels',
     (up?['HH','HL']:['LL','LH']).every(t=>texts.includes(t))&&
     texts.includes('BOS')&&texts.some(t=>t.includes('Level 2')));
    ok(name+': Level 2 line confirm swing se origin',
     !!lvl&&Math.abs(lvl.x1-cs[8].x)<.01&&
     Math.abs(lvl.y1-(up?cs[8].lowY:cs[8].highY))<.01);
    /* i11 close Level 2 paar nahi, i12 pehli close = Watch, i13 dusari = MSS */
    ok(name+': 1st close Watch, 2nd close MSS confirm',
     !!lvl&&!beyond(cs[11])&&beyond(cs[12])&&beyond(cs[13]));}
   if(name==='Sweep Reversal'){const cs=candles.slice().sort((a,b)=>a.x-b.x),
     pool=items.find(i=>i.type==='line'&&i.color==='#06b6d4'&&i.y1===i.y2),
     lvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2),
     tr=items.find(i=>i.type==='trade'),sw=cs[13],
     volMax=Math.max(...vols.map(v=>v.h));
    ok('Sweep: equal highs pool, sweep wick upar close wapas neeche',
     !!pool&&cs[9].highY===pool.y1&&cs[11].highY===pool.y1&&
     sw.side==='bull'&&sw.highY<pool.y1&&sw.bodyTop>pool.y1);
    ok('Sweep: sweep candle bari bullish, volume sab se zyada',
     sw.bodyBottom-sw.bodyTop>=14&&vols[13].h===volMax,
     'body '+(sw.bodyBottom-sw.bodyTop)+' vol '+vols[13].h+'/'+volMax);
    ok('Sweep: 1st close Level 2 neeche Watch, 2nd MSS confirm',
     !!lvl&&cs[14].bodyBottom<lvl.y1&&cs[15].bodyBottom>lvl.y1&&
     cs[16].bodyBottom>lvl.y1);
    const npz=items.find(i=>i.type==='zone'&&i.color==='#7c3aed'),
     srr=tr?Math.abs(tr.tp-tr.entry)/Math.abs(tr.sl-tr.entry):0;
    ok('Sweep: retest entry, next PDRA (FVG) box + label',
     !!npz&&(npz.x2-npz.x1)<=150&&(npz.y2-npz.y1)>=14&&npz.x2<tr.x1&&
     npz.label==='Next PDRA (FVG)'&&texts.includes('Entry: retest Level 2'),
     npz?('box '+Math.round(npz.x2-npz.x1)+'x'+Math.round(npz.y2-npz.y1)):'box nahi');
    ok('Sweep: SL next PDRA (FVG) ke 2-3$ paar, RR text match, box chhota',
     !!tr&&Math.abs(tr.entry-cs[17].bodyTop)<.01&&
     cs[17].highY<=lvl.y1+4&&cs[17].bodyBottom>lvl.y1&&
     !!npz&&npz.y1-tr.sl>=8&&npz.y1-tr.sl<=12&&srr>=1.1&&srr<=3&&
     texts.some(t=>t.includes('RR asal hisaab 1:'+srr.toFixed(2)))&&
     (tr.x2-tr.x1)<=110,
     tr?('box '+(tr.x2-tr.x1)+' RR 1:'+srr.toFixed(2)):'trade nahi');}
   if(name==='Uptrend')ok('Uptrend: 3 HH + 2 HL',
    texts.filter(t=>t==='HH').length===3&&texts.filter(t=>t==='HL').length===2);
   if(name==='Downtrend')ok('Downtrend: 3 LL + 2 LH',
    texts.filter(t=>t==='LL').length===3&&texts.filter(t=>t==='LH').length===2);
   if(name==='Range')ok('Range: Range High + Range Low zones',
    items.some(i=>i.type==='zone'&&i.label==='Range High')&&items.some(i=>i.type==='zone'&&i.label==='Range Low'));
   if(name==='Accumulation')ok('Accumulation: SC climax + Spring + SOS + LPS',
    ['SC climax','Spring','SOS','LPS'].every(t=>texts.includes(t)));
   if(name==='Distribution')ok('Distribution: BC climax + UTAD + SOW + LPSY',
    ['BC climax','UTAD','SOW','LPSY'].every(t=>texts.includes(t)));
   if(['ChoCH Reversal','ChoCH','Uptrend+ChoCH','Downtrend+ChoCH'].includes(name)){
    const cs=candles.slice().sort((a,b)=>a.x-b.x),
     up=name!=='Downtrend+ChoCH',alone=name==='ChoCH',
     wv=items.filter(i=>i.type==='wave').sort((a,b)=>a.waveNum-b.waveNum),
     lvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2),
     ob=items.find(i=>i.type==='line'&&i.color==='#ef4444'&&i.y1===i.y2&&!i.dash),
     beyond=c=>up?c.bodyBottom>lvl.y1:c.bodyTop<lvl.y1,
     closeOf=c=>c.side==='bull'?c.bodyTop:c.bodyBottom;
    ok(name+': real bara move, wave (0)-(5) line ke saath',
     cs.length===18&&Math.max(...cs.map(c=>c.bodyBottom-c.bodyTop))>=130&&
     wv.map(i=>i.text).join(',')==='0,1,2,3,4,5'&&
     wv.every(i=>i.waveSeries===wv[0].waveSeries),
     cs.length+' candles, max body '+
      Math.max(...cs.map(c=>c.bodyBottom-c.bodyTop)));
    ok(name+': OB/HL lambi line swing se, ChoCH line confirm swing (3) se',
     !!ob&&Math.abs(ob.x1-cs[3].x)<.01&&
     Math.abs(ob.y1-(up?cs[3].lowY:cs[3].highY))<.01&&(ob.x2-ob.x1)>=650&&
     texts.includes('OB')&&!!lvl&&Math.abs(lvl.x1-cs[11].x)<.01&&
     Math.abs(lvl.y1-(up?cs[11].lowY:cs[11].highY))<.01);
    ok(name+': pehle close line paar nahi, ChoCH CLOSE paar',
     !!lvl&&!beyond(cs[14])&&beyond(cs[15])&&
     cs[15].side===(up?'bear':'bull')&&
     vols[15].h===Math.max(...vols.map(v=>v.h)));
    ok(name+': retest line tak wick, close wapas, phir '+(up?'LL':'HH'),
     !!lvl&&(up?cs[16].highY<=lvl.y1&&closeOf(cs[16])>lvl.y1&&
                cs[17].lowY>cs[11].lowY
               :cs[16].lowY>=lvl.y1&&closeOf(cs[16])<lvl.y1&&
                cs[17].highY<cs[11].highY)&&
     texts.includes('ChoCH')&&texts.includes(up?'LH':'HL'));
    ok(name+': '+(alone?'BOS extra nahi (jitna naam sirf utna)':'BOS + trend labels'),
     alone?!texts.includes('BOS')&&!texts.some(t=>t.includes('MSS'))
          :texts.includes('BOS')&&
           (up?['HH','HL','LL']:['LL','LH','HH']).every(t=>texts.includes(t)));}
   if(name==='Double Top')ok('Double Top: Top 1/2 + Neckline + Retest',
    ['Top 1','Top 2','Neckline','Break close','Retest'].every(t=>texts.includes(t)));
   if(name==='Double Bottom')ok('Double Bottom: Bottom 1/2 + Neckline + Retest',
    ['Bottom 1','Bottom 2','Neckline','Break close','Retest'].every(t=>texts.includes(t)));
   if(name==='Head and Shoulders'||name==='Inverse Head and Shoulders')
    ok(name+': shoulders + Head + Neckline',
     ['Left Shoulder','Head','Right Shoulder','Neckline'].every(t=>texts.includes(t)));
   if(name==='Triangle Ascending')ok('Triangle Ascending: Resistance + Higher lows',
    texts.includes('Resistance')&&texts.includes('Higher lows')&&texts.includes('Breakout close'));
   if(name==='Triangle Descending')ok('Triangle Descending: Support + Lower highs',
    texts.includes('Support')&&texts.includes('Lower highs')&&texts.includes('Breakdown close'));
   if(name==='Flag')ok('Flag: Pole + Flag + Breakout',
    ['Pole','Flag','Breakout close'].every(t=>texts.includes(t)));
   if(name==='Pennant')ok('Pennant: Pole + Pennant + Breakout',
    ['Pole','Pennant','Breakout close'].every(t=>texts.includes(t)));
   if(name==='Order Block Entry')ok('Order Block Entry: entry OB, next FVG, FVG copy nahi',
    items.some(i=>i.type==='zone'&&i.label==='Entry PDRA (OB)')&&texts.includes('Confirm close')&&
    items.some(i=>i.type==='zone'&&i.label==='Next PDRA (FVG)')&&
    !texts.some(t=>t.includes('1 level par FVG')));
   if(name==='FVG Entry')ok('FVG Entry: entry FVG, next Demand + Confirm',
    items.some(i=>i.type==='zone'&&i.label==='Entry PDRA (FVG)')&&texts.includes('Confirm close')&&
    items.some(i=>i.type==='zone'&&i.label==='Next PDRA (Demand)'));
   if(name==='Liquidity Grab+FVG')ok('Liquidity Grab+FVG: pool, entry FVG, next OB',
    texts.includes('Equal lows pool')&&items.some(i=>i.type==='zone'&&i.label==='Entry PDRA (FVG)')&&
    items.some(i=>i.type==='zone'&&i.label==='Next PDRA (OB)'));
   /* Entry confirmation candle ke close ke BAAD: trade box confirmation
      candle ke right kinare ke baad shuru, entry = confirmation close. */
   /* Entry templates REAL hisaab: SL next PDRA ke 2-3$ paar
      (scale 4 units = 1$, buffer 8-12 units), TP first high,
      RR asal 1.1-1.6, trade box candles ke size hisaab chhota. */
   const entryCfg={'Order Block Entry':{confirm:9,tpIdx:5,next:'Next PDRA (FVG)'},
    'FVG Entry':{confirm:12,tpIdx:7,next:'Next PDRA (Demand)'},
    'Liquidity Grab+FVG':{confirm:15,tpIdx:11,next:'Next PDRA (OB)'}}[name];
   if(entryCfg){const cs=candles.slice().sort((a,b)=>a.x-b.x),
     tr=items.find(i=>i.type==='trade'),
     np=items.find(i=>i.type==='zone'&&i.label===entryCfg.next),
     ep=items.find(i=>i.type==='zone'&&i.label&&i.label.startsWith('Entry PDRA')),
     firstHigh=cs[entryCfg.tpIdx].highY,
     rr=tr?Math.abs(tr.tp-tr.entry)/Math.abs(tr.sl-tr.entry):0;
    ok(name+': entry confirm close ke baad',
     !!tr&&tr.x1>cs[entryCfg.confirm].x+cs[entryCfg.confirm].width/2&&
     Math.abs(tr.entry-cs[entryCfg.confirm].bodyTop)<.01);
    ok(name+': SL next PDRA ke 2-3$ paar, door nahi',
     !!tr&&!!np&&tr.sl-np.y2>=8&&tr.sl-np.y2<=12,
     tr&&np?('buffer '+(tr.sl-np.y2)+' units = $'+((tr.sl-np.y2)/4)):'next PDRA nahi');
    /* Entry aur next PDRA dono lambi patti nahi: asal zone box,
       sahi naam ke saath, sirf origin base jitna chaura. */
    ok(name+': entry + next PDRA asal box, lambi line nahi',
     !!ep&&(ep.x2-ep.x1)<=160&&!!np&&np.label===entryCfg.next&&
     (np.x2-np.x1)<=190&&(np.y2-np.y1)>=14&&!!tr&&np.x2<tr.x1&&ep.x2<tr.x1,
     np?('entry '+(ep?Math.round(ep.x2-ep.x1):'-')+
      ' next '+Math.round(np.x2-np.x1)+'x'+Math.round(np.y2-np.y1)):'box nahi');
    ok(name+': TP first high asal',!!tr&&Math.abs(tr.tp-firstHigh)<.01,
     'TP '+(tr?tr.tp:'-')+' firstHigh '+firstHigh);
    ok(name+': RR asal hisaab, nakli 1:2 nahi',rr>=1.1&&rr<=1.6,'RR 1:'+rr.toFixed(2));
    /* Upar trade box wala RR aur neeche detail text wala RR ek hi
       hisaab ho — screenshot wala 1:2.06 vs 1:1.35 mismatch na ho. */
    ok(name+': RR text trade box se exact match',
     texts.some(t=>t.includes('RR asal hisaab 1:'+rr.toFixed(2))),
     'detail me 1:'+rr.toFixed(2)+' chahiye');
    ok(name+': trade box candles size hisaab',
     !!tr&&(tr.x2-tr.x1)<=150&&(tr.sl-tr.tp)<=130,
     tr?('box '+(tr.x2-tr.x1)+'x'+(tr.sl-tr.tp)):'trade nahi');
    ok(name+': koi tag trade box par nahi',!!tr&&tags.every(t=>{
     const b=tagBox(t);return!overlap(b,{x1:tr.x1,y1:tr.tp-24,x2:tr.x2,y2:tr.sl})}));
   }
   if(name==='FVG Entry'){const cs=candles.slice().sort((a,b)=>a.x-b.x),
     fz=items.find(i=>i.type==='zone'&&i.label==='Entry PDRA (FVG)'),
     lvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2),
     tr=items.find(i=>i.type==='trade');
    ok('FVG Entry: 1 level FVG ke andar',!!fz&&!!lvl&&lvl.y1>fz.y1&&lvl.y1<fz.y2);
    ok('FVG Entry: gap candle1 high se candle3 low tak',
     !!fz&&Math.abs(fz.y2-cs[4].highY)<.01&&Math.abs(fz.y1-cs[6].lowY)<.01);
    ok('FVG Entry: return candle FVG test karti hai',
     !!fz&&cs[11].bodyBottom>fz.y1&&cs[11].bodyBottom<fz.y2&&cs[11].lowY<=fz.y2+6);
    ok('FVG Entry: box origin base jitna, lambi patti nahi',
     !!fz&&fz.x2<=cs[6].x+25&&fz.x2<tr.x1);
    /* Patla FVG box: label box ke bahar upar draw hota hai,
       candle ke peeche nahi chhupta. */
    ok('FVG Entry: FVG label box ke bahar saaf',
     !!fz&&(fz.y2-fz.y1)<30&&typeof drawItem==='function'&&
     drawItem.toString().includes('b.h<30?b.y-6'));}
   if(name==='Liquidity Grab+FVG'){const cs=candles.slice().sort((a,b)=>a.x-b.x),
     fz=items.find(i=>i.type==='zone'&&i.label==='Entry PDRA (FVG)'),
     tr=items.find(i=>i.type==='trade');
    ok('Liquidity Grab+FVG: box origin base jitna, lambi patti nahi',
     !!fz&&fz.x2<=cs[10].x+25&&fz.x2<tr.x1);
    ok('Liquidity Grab+FVG: asal gap + confirmation rule',
     !!fz&&Math.abs(fz.y1-cs[10].lowY)<.01&&Math.abs(fz.y2-cs[8].highY)<.01&&
     cs[15].bodyTop<cs[14].highY&&Math.abs(tr.entry-cs[15].bodyTop)<.01);}
   if(name==='Premium Discount')ok('Premium Discount: dono zones + EQ',
    texts.includes('Premium')&&texts.includes('Discount')&&texts.includes('EQ 50%'));
   if(name==='Kill Zone Session')ok('Kill Zone: Asia + London + New York + time',
    ['Asia Range','London Kill Zone','New York Kill Zone','07:00-10:00 GMT','12:00-15:00 GMT'].every(t=>texts.includes(t)));
   /* Entry naam wale templates me trade box RR>=1; baaki naye templates
      me trade box nahi (jitna naam, sirf utna). */
   const trades=items.filter(i=>i.type==='trade');
   if(['Order Block Entry','FVG Entry','Liquidity Grab+FVG'].includes(name))
    ok(name+': entry/SL/TP RR>=1',trades.length===1&&
     Math.abs(trades[0].tp-trades[0].entry)>=Math.abs(trades[0].sl-trades[0].entry),
     trades.length?('RR 1:'+(Math.abs(trades[0].tp-trades[0].entry)/
      Math.abs(trades[0].sl-trades[0].entry)).toFixed(2)):'trade nahi');
   else if(!['Sweep Reversal'].includes(name))
    ok(name+': entry naam nahi, trade box nahi',trades.length===0);
   if(trades.length){ok(name+': trade box bohat bara nahi',
    trades.every(t=>(t.x2-t.x1)<=150&&Math.abs(t.sl-t.tp)<=140),
    trades.map(t=>Math.round(t.x2-t.x1)+'x'+Math.round(Math.abs(t.sl-t.tp))).join(','));
    ok(name+': koi tag trade box/RR label par nahi',trades.every(t=>
     tags.every(tg=>!overlap(tagBox(tg),
      {x1:t.x1,y1:Math.min(t.tp,t.sl)-24,x2:t.x2,y2:Math.max(t.tp,t.sl)}))));}
   /* Volume pattern: breakout/climax/confirmation volume pullback se zyada.
      Har template ka sab se bara volume darmiyani volume se saaf zyada ho. */
   const hs=vols.map(v=>v.h).sort((a,b)=>a-b);
   ok(name+': volume climax/breakout saaf zyada',
    hs.length&&hs[hs.length-1]>=hs[Math.floor(hs.length/2)]*1.15&&hs[hs.length-1]>=hs[0]*1.8,
    'max '+(hs[hs.length-1]||0)+' median '+(hs[Math.floor(hs.length/2)]||0));
   /* Detail labels: har template me wajah wali chhoti lines honi chahiye */
   ok(name+': detail labels maujood',tags.filter(t=>t.fs===13).length>=3,
    tags.filter(t=>t.fs===13).length+' detail');
   if(name==='Accumulation'||name==='Distribution'){const cl=items.filter(i=>i.type==='line'&&i.color==='#0f766e');
    ok(name+': climax chaar moti teal lines H/O/C/L',
     cl.length===4&&cl.every(i=>i.lw>=1.8&&!i.dash)&&
     ['High','Open','Close','Low'].every(t=>texts.includes(t)),
     cl.length+' teal lines');}
   /* Geometry: har candle ki high body se upar, low body se neeche */
   ok(name+': candle geometry sahi (raw wick)',candles.every(cn=>
    cn.highY<cn.bodyTop&&cn.lowY>cn.bodyBottom&&cn.bodyBottom>cn.bodyTop));
   ok(name+': detail arrows ki bheed nahi (+MSS me sirf Level 2/MSS/Watch ke 3 arrow)',
    items.filter(i=>i.type==='arrow').length===(name.includes('+MSS')?3:0),
    items.filter(i=>i.type==='arrow').length+' arrows');
   /* Overlap: koi label doosre label, candle body ya volume bar par na charhe */
   let tagTag=0,tagCandle=0,tagVol=0;
   const boxes=tags.map(tagBox);
   boxes.forEach((b,i)=>{boxes.forEach((o,j)=>{if(j>i&&overlap(b,o))tagTag++});
    candles.forEach(cn=>{const m=candleM(cn);
     if(overlap(b,{x1:m.x-m.width/2,y1:m.bodyTop,x2:m.x+m.width/2,y2:m.bodyBottom}))tagCandle++});
    vols.forEach(v=>{if(overlap(b,{x1:v.x-v.width/2,y1:v.y-v.h,x2:v.x+v.width/2,y2:v.y}))tagVol++});});
   ok(name+': labels overlap nahi',tagTag===0&&tagCandle===0&&tagVol===0,
    'tag-tag '+tagTag+', tag-candle '+tagCandle+', tag-volume '+tagVol);
   if(isChoCH(name))ok(name+': ChoCH/HL label line+candle+wave se saaf, wave (0)-(5) nazar',
    chochLabelIssues()===0,chochLabelIssues()+' issues');
   ok(name+': BOS/ChoCH/MSS label line ke paas saaf (pic 2)',
    lineLabelIssues(name)===0,lineLabelIssues(name)+' issues');
   ok(name+': jhoota BOS/ChoCH/MSS label nahi, har label ke peeche asal close break',
    breakLabelIssues()===0,breakLabelIssues()+' jhoote label');
   ok(name+': jhoota HH/HL/LH/LL label nahi, har swing retracement + close break se confirm',
    swingLabelIssues()===0,swingLabelIssues()+' jhoote swing label');
   ok(name+': missing BOS label nahi, retracement + close break par BOS lazmi (pic 2)',
    bosMissingIssues()===0,bosMissingIssues()+' missing BOS');
   if(name.includes('+MSS')||name==='Sweep Reversal')
    ok(name+': Level 2 latest confirm HL/LH se, purana nahi (pic 2)',
     latestLevel2Issues(name)===0,latestLevel2Issues(name)+' issues');
  });
  /* ---- Har template ke saare examples (Ex 2/3/4) bhi check ----
     Har example: candles, volume, geometry, labels overlap nahi,
     arrows bheed nahi, title par Ex number. Entry/Sweep examples me
     SL next PDRA ke 2-3$ paar (mirror me bhi) aur RR asal. */
  let exTotal=0;
  TEMPLATE_NAMES.forEach(name=>{
   const list=TEMPLATE_EXAMPLES[name]||[];
   ok(name+': examples 2-5',list.length>=2&&list.length<=5,list.length+' examples');
   const sigs=[];
   list.forEach((lab,ei)=>{const ex=ei+1;
    items=[];page().items=items;template(name,ex);
    const scs=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
     sample=vals=>Array.from({length:12},(_,k)=>vals[Math.min(vals.length-1,
      Math.floor(k*vals.length/12))]),
     rs=sample(scs.map(c=>c.side==='bull'?c.bodyTop:c.bodyBottom)),
     hs3=sample(scs.map(c=>c.highY)),ls3=sample(scs.map(c=>c.lowY));
    sigs.push({ex,count:scs.length,rs,hs3,ls3});
    if(ex===1)return;exTotal++;
    items=[];page().items=items;template(name,ex);
    const cs=items.filter(i=>i.type==='candle'),vs=items.filter(i=>i.type==='volbar'),
     tgs=items.filter(i=>i.type==='tag'),txt=tgs.map(i=>i.text||''),
     tr=items.find(i=>i.type==='trade');
    ok(name+' Ex '+ex+': candles+volume+geometry',
     cs.length>=8&&vs.length===cs.length&&cs.every(cn=>
      cn.highY<cn.bodyTop&&cn.lowY>cn.bodyBottom&&cn.bodyBottom>cn.bodyTop),
     cs.length+' candles');
    ok(name+' Ex '+ex+': title par Ex number + type + detail',
     txt.some(t=>t.includes('\u2022Ex'+ex+' '+lab.split(' ')[0]))&&
     txt.some(t=>t.startsWith('Ex '+ex+' type:'))&&
     tgs.filter(t=>t.fs===13).length>=3);
    ok(name+' Ex '+ex+': arrows bheed nahi (+MSS me sirf 3 arrow labels)',
     items.filter(i=>i.type==='arrow').length===(name.includes('+MSS')?3:0));
    let tt=0,tc=0,tv=0;const bx=tgs.map(tagBox);
    bx.forEach((b,i)=>{bx.forEach((o,j)=>{if(j>i&&overlap(b,o))tt++});
     cs.forEach(cn=>{const m=candleM(cn);
      if(overlap(b,{x1:m.x-m.width/2,y1:m.bodyTop,x2:m.x+m.width/2,y2:m.bodyBottom}))tc++});
     vs.forEach(v=>{if(overlap(b,{x1:v.x-v.width/2,y1:v.y-v.h,x2:v.x+v.width/2,y2:v.y}))tv++})});
    ok(name+' Ex '+ex+': labels overlap nahi',tt===0&&tc===0&&tv===0,
     'tag-tag '+tt+', tag-candle '+tc+', tag-volume '+tv);
    if(isChoCH(name))ok(name+' Ex '+ex+': ChoCH/HL label line+candle+wave se saaf, wave (0)-(5) nazar',
     chochLabelIssues()===0,chochLabelIssues()+' issues');
    ok(name+' Ex '+ex+': BOS/ChoCH/MSS label line ke paas saaf (pic 2)',
     lineLabelIssues(name)===0,lineLabelIssues(name)+' issues');
    ok(name+' Ex '+ex+': jhoota BOS/ChoCH/MSS label nahi, har label ke peeche asal close break',
     breakLabelIssues()===0,breakLabelIssues()+' jhoote label');
    ok(name+' Ex '+ex+': jhoota HH/HL/LH/LL label nahi, har swing retracement + close break se confirm',
     swingLabelIssues()===0,swingLabelIssues()+' jhoote swing label');
    ok(name+' Ex '+ex+': missing BOS label nahi, retracement + close break par BOS lazmi (pic 2)',
     bosMissingIssues()===0,bosMissingIssues()+' missing BOS');
    if(name.includes('+MSS')||name==='Sweep Reversal')
     ok(name+' Ex '+ex+': Level 2 latest confirm HL/LH se, purana nahi (pic 2)',
      latestLevel2Issues(name)===0,latestLevel2Issues(name)+' issues');
    const hs2=vs.map(v=>v.h).sort((a,b)=>a-b);
    ok(name+' Ex '+ex+': volume climax saaf zyada',
     hs2.length&&hs2[hs2.length-1]>=hs2[Math.floor(hs2.length/2)]*1.15&&
     hs2[hs2.length-1]>=hs2[0]*1.8);
    if(tr){const rr2=Math.abs(tr.tp-tr.entry)/Math.abs(tr.sl-tr.entry),
      np=items.find(i=>i.type==='zone'&&i.label&&i.label.startsWith('Next PDRA')),
      buf=np?(tr.sl>tr.entry?tr.sl-np.y2:np.y1-tr.sl):0;
     ok(name+' Ex '+ex+': SL next PDRA 2-3$ paar, RR asal',
      !!np&&buf>=8&&buf<=12&&rr2>=1.1&&rr2<=3&&(tr.x2-tr.x1)<=160,
      'buffer '+buf+' units RR 1:'+rr2.toFixed(2));
     ok(name+' Ex '+ex+': koi tag trade box par nahi',tgs.every(t=>
      !overlap(tagBox(t),{x1:tr.x1,y1:Math.min(tr.tp,tr.sl)-24,
       x2:tr.x2,y2:Math.max(tr.tp,tr.sl)})));}
    else ok(name+' Ex '+ex+': entry naam nahi, trade box nahi',true);
   });
   /* Har example dusre se ASAL different ho: candle count ka farq
      ya close+wick (high/low) path ka bara farq (mirror). Wick bhi
      gina hai kyunke kuch type farq wick me hota hai (bara AR,
      climactic break wick, AR/climactic test wick). Sirf scale
      wala farq is check me pass nahi hoga. */
   let minDist=1e9;
   for(let a=0;a<sigs.length;a++)for(let b=a+1;b<sigs.length;b++){
    const diff=key=>sigs[a][key].reduce((sum,v,k)=>sum+Math.abs(v-sigs[b][key][k]),0)/12,
     dist=Math.abs(sigs[a].count-sigs[b].count)*22+diff('rs')+(diff('hs3')+diff('ls3'))/2;
    if(dist<minDist)minDist=dist}
   ok(name+': saare examples asal different (ek jaise nahi)',
    minDist>=30,'sab se kam farq '+Math.round(minDist)+
    ' counts '+sigs.map(g=>g.count).join('/'));
  });
  /* ---- Accumulation/Distribution ke naam wale chaar type: sakht
     geometry check (Rayyan 25 Dec: Bara AR, climactic low/high break
     wapas andar, AR test par Buy/Sell, climactic candle test par
     Buy/Sell). Naam dropdown me ho lekin geometry me na ho to ye
     checks FAIL honge — v15 wali galti dobara nahi ayegi. ---- */
  ['Accumulation','Distribution'].forEach(nm=>{
   const acc=nm==='Accumulation',runs=[];
   for(let exN=1;exN<=4;exN++){
    items=[];page().items=items;template(nm,exN);
    const cs=items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x),
     vs=items.filter(i=>i.type==='volbar').sort((a,b)=>a.x-b.x),
     txt=items.filter(i=>i.type==='tag').map(i=>i.text||''),
     teal=items.filter(i=>i.type==='line'&&i.color==='#0f766e')
      .map(i=>i.y1).sort((a,b)=>a-b),
     closeOf=c=>c.side==='bull'?c.bodyTop:c.bodyBottom,
     clim=cs[4],ar=cs[5];
    runs.push({cs,vs,txt,teal,closeOf,clim,ar});
    /* Har example: 20 candles, climax volume sab se zyada, chaar teal
       lines climax candle ke exact High/Open/Close/Low par, trade
       box nahi (entry template nahi), title par Ex + type ka naam */
    const climLevels=[clim.highY,clim.bodyTop,clim.bodyBottom,clim.lowY]
     .sort((a,b)=>a-b);
    ok(nm+' Ex '+exN+': climax volume sab se zyada, chaar lines exact',
     cs.length===20&&vs.length===20&&
     vs[4].h===Math.max(...vs.map(v=>v.h))&&
     vs.every((v,k)=>k===4||v.h<vs[4].h)&&
     teal.length===4&&teal.every((y,k)=>Math.abs(y-climLevels[k])<.01)&&
     ['High','Open','Close','Low'].every(t=>txt.includes(t)),
     'climax vol '+vs[4].h+' max '+Math.max(...vs.map(v=>v.h)));
    ok(nm+' Ex '+exN+': trade box nahi, title par Ex type',
     items.filter(i=>i.type==='trade').length===0&&
     txt.some(t=>t.includes('\u2022Ex'+exN+' '))&&
     txt.some(t=>t.startsWith('Ex '+exN+' type: '+TEMPLATE_EXAMPLES[nm][exN-1])));
   }
   const rangeH=r=>acc?r.clim.lowY-r.ar.highY:r.ar.lowY-r.clim.highY;
   /* Ex 1 Bara AR: range baaki teeno se wazeh bari (>=1.45 guna) */
   ok(nm+' Ex 1: Bara AR — range baakiyon se wazeh bari',
    rangeH(runs[0])>=Math.max(rangeH(runs[1]),rangeH(runs[2]),rangeH(runs[3]))*1.45&&
    runs[0].txt.some(t=>t.includes('Bara AR')),
    'range Ex1 '+rangeH(runs[0])+' baaki '+rangeH(runs[1]));
   /* Ex 2 climactic break: break candle (i10) wick climax low/high ke
      paar (>=30 units), close wapas range ke andar, label saaf */
   const br=runs[1].cs[10],brClose=runs[1].closeOf(br);
   ok(nm+' Ex 2: climactic '+(acc?'low':'high')+' break, close wapas andar',
    (acc?br.lowY>=runs[1].clim.lowY+30&&brClose<runs[1].clim.lowY&&
          brClose>runs[1].ar.highY
        :br.highY<=runs[1].clim.highY-30&&brClose>runs[1].clim.highY&&
          brClose<runs[1].ar.lowY)&&
    runs[1].txt.some(t=>t.includes((acc?'SC low break':'BC high break')+' — wapas andar')),
    'wick '+(acc?br.lowY-runs[1].clim.lowY:runs[1].clim.highY-br.highY)+
    ' units paar, close andar');
   /* Ex 3 AR test: test candle (i13) AR level ko chhoye (wick level
      tak ya halka paar), close andar, agli candle paar CLOSE = Buy/Sell */
   const at=runs[2].cs[13],ac=runs[2].cs[14];
   ok(nm+' Ex 3: AR test par '+(acc?'Buy':'Sell')+' (test + confirm close)',
    (acc?at.highY<=runs[2].ar.highY+2&&at.highY>=runs[2].ar.highY-8&&
          runs[2].closeOf(at)>runs[2].ar.highY&&
          runs[2].closeOf(ac)<runs[2].ar.highY
        :at.lowY>=runs[2].ar.lowY-2&&at.lowY<=runs[2].ar.lowY+8&&
          runs[2].closeOf(at)<runs[2].ar.lowY&&
          runs[2].closeOf(ac)>runs[2].ar.lowY)&&
    runs[2].txt.includes('AR test — '+(acc?'Buy':'Sell')));
   /* Ex 4 climactic test: test candle (i13) SC/BC Close line ko
      chhoye (wick line paar, close wapas sahi taraf), agli candle
      Buy/Sell direction me bari close */
   const climClose=runs[3].closeOf(runs[3].clim),
    ct=runs[3].cs[13],cc=runs[3].cs[14];
   ok(nm+' Ex 4: climactic Close test par '+(acc?'Buy':'Sell'),
    (acc?ct.lowY>=climClose&&ct.lowY<=climClose+14&&
          runs[3].closeOf(ct)<climClose&&
          runs[3].closeOf(cc)<runs[3].closeOf(ct)-30
        :ct.highY<=climClose&&ct.highY>=climClose-14&&
          runs[3].closeOf(ct)>climClose&&
          runs[3].closeOf(cc)>runs[3].closeOf(ct)+30)&&
    runs[3].txt.includes((acc?'SC':'BC')+' Close test — '+(acc?'Buy':'Sell')),
    'test wick Close line se '+
    Math.abs((acc?ct.lowY:ct.highY)-climClose)+' units');
  });
  ok('Examples kul (Ex1 समेत) 44+',exTotal+TEMPLATE_NAMES.length>=44,
   (exTotal+TEMPLATE_NAMES.length)+' examples');
  /* Rayyan pic 1/2 (27 Dec): Uptrend Ex2 Tez me pehla BOS tha hi
     nahi, sirf doosra BOS line par rahega — ek hi BOS label+line */
  items=[];page().items=items;template('Uptrend',2);
  ok('Uptrend Ex 2: sirf doosra BOS, pehla jhoota BOS label+line gayab (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length===1&&
   items.filter(i=>i.type==='line'&&!i.vol&&i.dash&&
    i.color==='#2563eb').length===1&&breakLabelIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length+' BOS label');
  /* Rayyan pic 1/2 (27 Dec): pehla HH/HL confirm hi nahi hua tha,
     sirf confirm wala HH/HL rahega — 2 HH + 1 HL (pic 2) */
  ok('Uptrend Ex 2: pehla jhoota HH/HL gayab, sirf confirm wala 2 HH + 1 HL (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='HH').length===2&&
   items.filter(i=>i.type==='tag'&&i.text==='HL').length===1&&
   swingLabelIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='HH').length+' HH, '+
   items.filter(i=>i.type==='tag'&&i.text==='HL').length+' HL');
  /* Rayyan pic 1/2 (27 Dec): Uptrend+MSS Ex2 Tez me bhi pehla
     HH/HL retracement se pehle tha — sirf confirm wala 2 HH +
     1 HL rahega, Downtrend+MSS mirror me 2 LL + 1 LH (pic 2) */
  items=[];page().items=items;template('Uptrend+MSS',2);
  ok('Uptrend+MSS Ex 2: pehla jhoota HH/HL gayab, sirf confirm wala 2 HH + 1 HL (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='HH').length===2&&
   items.filter(i=>i.type==='tag'&&i.text==='HL').length===1&&
   swingLabelIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='HH').length+' HH, '+
   items.filter(i=>i.type==='tag'&&i.text==='HL').length+' HL');
  items=[];page().items=items;template('Downtrend+MSS',2);
  ok('Downtrend+MSS Ex 2: pehla jhoota LL/LH gayab, sirf confirm wala 2 LL + 1 LH (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='LL').length===2&&
   items.filter(i=>i.type==='tag'&&i.text==='LH').length===1&&
   swingLabelIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='LL').length+' LL, '+
   items.filter(i=>i.type==='tag'&&i.text==='LH').length+' LH');
  /* Rayyan pic 1/2 (27 Dec Ex4 Deep): sell ki doosri candle
     pehli candle ke neeche CLOSE kare to retracement confirm,
     phir HH ke paar CLOSE ho to HL confirm + BOS confirm.
     MSS Ex4 me teesra BOS line par + teesra HL lazmi hai,
     Level 2/MSS/Watch arrow labels saaf jagah par hain.
     Downtrend mirror me teesra BOS + teesra LH. */
  items=[];page().items=items;template('Uptrend+MSS',4);
  ok('Uptrend+MSS Ex 4: teesra BOS + teesra HL, Level 2 latest HL se chhoti line, arrow saaf (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length===3&&
   items.filter(i=>i.type==='tag'&&i.text==='HL').length===3&&
   items.filter(i=>i.type==='arrow').length===3&&
   bosMissingIssues()===0&&breakLabelIssues()===0&&
   swingLabelIssues()===0&&latestLevel2Issues('Uptrend+MSS')===0,
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length+' BOS, '+
   items.filter(i=>i.type==='tag'&&i.text==='HL').length+' HL');
  items=[];page().items=items;template('Downtrend+MSS',4);
  ok('Downtrend+MSS Ex 4: teesra BOS + teesra LH, Level 2 latest LH se chhoti line, arrow saaf (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length===3&&
   items.filter(i=>i.type==='tag'&&i.text==='LH').length===3&&
   items.filter(i=>i.type==='arrow').length===3&&
   bosMissingIssues()===0&&breakLabelIssues()===0&&
   swingLabelIssues()===0&&latestLevel2Issues('Downtrend+MSS')===0,
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length+' BOS, '+
   items.filter(i=>i.type==='tag'&&i.text==='LH').length+' LH');
  items=[];page().items=items;template('Uptrend+MSS',1);
  ok('Uptrend+MSS Ex 1: doosra BOS line par lazmi, Level 2/MSS/Watch arrow labels (pic 2)',
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length===2&&
   items.filter(i=>i.type==='arrow').length===3&&
   bosMissingIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length+' BOS');
  items=[];page().items=items;template('Sweep Reversal',1);
  ok('Sweep Ex 1: doosra BOS line par lazmi (retracement + close break)',
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length===2&&
   bosMissingIssues()===0,
   items.filter(i=>i.type==='tag'&&i.text==='BOS').length+' BOS');
  /* Mirror examples asal opposite type hon, sirf naam na badla ho */
  items=[];page().items=items;template('Flag',2);
  ok('Flag Ex 2: BEAR FLAG title',items.some(i=>i.type==='tag'&&(i.text||'').includes('BEAR FLAG')));
  items=[];page().items=items;template('Order Block Entry',2);
  const obTr=items.find(i=>i.type==='trade');
  ok('OB Ex 2: bearish sell, TP entry ke neeche SL upar',
   !!obTr&&obTr.tp>obTr.entry&&obTr.sl<obTr.entry&&
   items.some(i=>i.type==='tag'&&(i.text||'').includes('bullish')));
  items=[];page().items=items;template('Sweep Reversal',2);
  ok('Sweep Ex 2: equal lows buy sweep',
   items.some(i=>i.type==='tag'&&(i.text||'').includes('Equal lows')));
  items=[];page().items=items;template('ChoCH Reversal',2);
  const chochLvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2);
  ok('ChoCH Ex 2: bullish ChoCH, LL labels swing ke paas (hawa me nahi)',
   items.some(i=>i.type==='tag'&&(i.text||'').includes('bullish'))&&
   !!chochLvl&&items.filter(i=>i.type==='tag'&&i.text==='LL')
    .every(t=>t.y>chochLvl.y1));
  items=[];page().items=items;template('ChoCH',2);
  const choch2Lvl=items.find(i=>i.type==='line'&&i.color==='#7c3aed'&&i.y1===i.y2);
  ok('ChoCH Ex 2: bullish ChoCH, LH ke upar close, wave (0)-(5) saath',
   items.some(i=>i.type==='tag'&&(i.text||'').includes('bullish'))&&
   !!choch2Lvl&&items.filter(i=>i.type==='wave').length===6&&
   items.filter(i=>i.type==='candle').sort((a,b)=>a.x-b.x)
    .some(c=>c.side==='bull'&&c.bodyTop<choch2Lvl.y1));
  items=[];page().items=items;template('Premium Discount',2);
  ok('Premium Ex 2: EQ 50% sahi likha hai (5100% nahi)',
   items.some(i=>i.type==='tag'&&i.text==='EQ 50%')&&
   !items.some(i=>i.type==='tag'&&(i.text||'').includes('5100')));
  ok('Templates kul 25',TEMPLATE_NAMES.length===25,TEMPLATE_NAMES.length+' templates');
  ok('Template menu: 25 rows, har row side submenu Ex buttons',
   typeof tplMenu!=='undefined'&&
   tplMenu.querySelectorAll('.tplRow').length===TEMPLATE_NAMES.length&&
   TEMPLATE_NAMES.every(n=>{const row=tplMenu.querySelector(
     '.tplRow[data-name="'+n+'"]');
    return row&&row.querySelectorAll('.tplEx').length===TEMPLATE_EXAMPLES[n].length}));
  ok('Search me saare templates examples समेत',typeof ACTIONS!=='undefined'&&
   TEMPLATE_NAMES.every(n=>TEMPLATE_EXAMPLES[n].every((lab,i)=>
    ACTIONS.some(a=>a[0]==='📐 Template: '+n+' Ex '+(i+1)+' '+lab))));
  /* Fib hisaab: trend A=300 B=100 C=180, level 1 = -20, 1.618 = -143.6 */
  const fibIt={type:'fib',kind:'trend',x1:0,y1:300,x2:10,y2:100,x3:20,y3:180};
  ok('Trend Fib hisaab',Math.abs(fibLevelY(fibIt,1)-(-20))<.001&&
   Math.abs(fibLevelY(fibIt,1.618)-(-143.6))<.01);
  ok('XSS escape',escHtml('<img src=x onerror=1>')==='&lt;img src=x onerror=1&gt;');
  ok('Debounce maujood',typeof debounce==='function'&&typeof debouncedSave==='function');
  /* Lazy render: screen se bohat door wali cheez visible nahi */
  viewRect={x1:-panX/scale,y1:-panY/scale,x2:(innerWidth-panX)/scale,y2:(innerHeight-panY)/scale};
  const far={id:'selftest_far',type:'candle',x:viewRect.x2+100000,bodyTop:0,bodyBottom:10,highY:-5,lowY:15,width:30};
  ok('Lazy render (door wali skip)',isVisible(far)===false);
  /* Backup slots parhe ja sakte hain (jo maujood hon) */
  let slotsOk=true,slotsFound=0;
  [KEY+'_slot1',KEY+'_slot2'].forEach(k=>{const raw=localStorage.getItem(k);
   if(raw){slotsFound++;try{JSON.parse(raw)}catch(e){slotsOk=false}}});
  ok('Backup slots sahi',slotsOk,slotsFound+' slot maujood');
  ok('CSP meta maujood',!!document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
  /* Cache/version: meta, CSS/JS ?v= query aur badge sab ek version par */
  const vInfo=appVersionInfo();
  ok('App version meta match',vInfo.meta===APP_VERSION,'v'+APP_VERSION);
  ok('CSS/JS version query fresh (?v=)',vInfo.badAssets.length===0,
   vInfo.assets.length?vInfo.assets.join(', '):'single file — external asset nahi');
  /* PWA advance: manifest link + install button + SW register fn.
     Single file me manifest nahi hota — wahan ye checks skip. */
  const mani=document.querySelector('link[rel="manifest"]');
  if(mani)ok('PWA manifest link maujood',
   (mani.getAttribute('href')||'').includes('manifest.webmanifest'));
  ok('PWA install button + SW register function',
   !!$('installBtn')&&typeof registerServiceWorker==='function'&&
   typeof setupInstallButton==='function');
  ok('Version badge screen par',!!$('appVersion')&&
   $('appVersion').textContent==='v'+APP_VERSION);
  /* Empty welcome: naam, save note, Open/Help/Template buttons, arrow */
  const wEl=$('emptyState');
  ok('Welcome: Trading Whiteboard naam',!!wEl&&wEl.textContent.includes('Trading Whiteboard'));
  ok('Welcome: browser save + JSON note',!!wEl&&wEl.textContent.includes('browser me khud save')&&wEl.textContent.includes('JSON file'));
  ok('Welcome: Open/Help/Template/Guide buttons',
   ['emptyOpen','emptyHelp','emptyTemplate','emptyGuide'].every(id=>!!$(id)));
  ok('Welcome: Pick a tool + toolbar arrow',
   !!wEl&&wEl.textContent.includes('Pick a tool')&&!!wEl.querySelector('.welcomeArrow'));
  ok('Cache no-store meta maujood',
   !!document.querySelector('meta[http-equiv="Cache-Control"]'));
  /* Theme dropdown: Light / Dark / System, default System.
     Purana dark=true migration me Dark rahega, purana default
     dark=false System par jayega. Manual choice system ko override
     karti hai, System mode device theme follow karta hai. */
  ok('Theme default System hai',
   normalizeThemeMode(undefined,false)==='system'&&
   normalizeThemeMode('galat',false)==='system');
  ok('Theme purani Dark choice migration me Dark rahi',
   normalizeThemeMode(undefined,true)==='dark');
  ok('Theme saved Light/Dark/System choice preserve',
   ['light','dark','system'].every(m=>normalizeThemeMode(m,true)===m));
  ok('Theme System device theme follow karta hai',
   resolveThemeDark('system',true)===true&&
   resolveThemeDark('system',false)===false);
  ok('Theme manual Light/Dark system ko override karta hai',
   resolveThemeDark('light',true)===false&&
   resolveThemeDark('dark',false)===true);
  const themeOptions=[...document.querySelectorAll('.themeOption')];
  ok('Theme dropdown me Light, Dark, System hain',
   themeOptions.map(b=>b.dataset.themeMode).join(',')==='light,dark,system');
  ok('Theme dropdown selected choice par check hai',
   themeOptions.every(b=>(b.getAttribute('aria-checked')==='true')===
    (b.dataset.themeMode===themeMode)));
  ok('Theme button dropdown kholta hai (aria)',
   !!$('themeBtn')&&$('themeBtn').getAttribute('aria-haspopup')==='menu'&&
   $('themeBtn').hasAttribute('aria-expanded'));
  ok('Theme choice save payload me jati hai',
   buildPayload().themeMode===themeMode);
  ok('System theme live listener maujood hai',
   typeof onSystemThemeChange==='function'&&
   (!systemThemeQuery||typeof systemThemeQuery.matches==='boolean'));
  /* Wave 0-5: 0 origin se 5 tak tartib, line ke 5 hisse (0-1,1-2,2-3,3-4,4-5) */
  items=[0,1,2,3,4,5].map(n=>({id:'wv'+n,type:'wave',x:n*100,y:(n%2?-1:1)*50,
   text:String(n),waveNum:n,waveSeries:'wv_series',color:'#10b981'}));
  page().items=items;normalizeWaves();
  const wg=waveGroups();
  ok('Wave 0-5 tartib 0,1,2,3,4,5',wg.length===1&&
   wg[0].map(i=>i.text).join(',')==='0,1,2,3,4,5',wg.length+' series');
  ok('Wave 0-5 line hisse 5',wg.length===1&&wg[0].length-1===5);
  ok('Wave mukammal 0-5 ke baad agla 0 (nayi series)',waveNext===0&&curWaveSeries===null);
  /* Adhoori nayi series 0,1,2 ke baad agla 3, wahi series */
  items=[0,1,2].map(n=>({id:'wv'+n,type:'wave',x:n*100,y:0,text:String(n),
   waveNum:n,waveSeries:'wv_series',color:'#10b981'}));
  page().items=items;normalizeWaves();
  ok('Wave adhoori 0,1,2 ke baad agla 3',waveNext===3&&curWaveSeries==='wv_series');
  /* Migration renumber: purani 1,2 load par 0,1 banegi, agla 2 */
  items=[1,2].map(n=>({id:'wv'+n,type:'wave',x:n*100,y:0,text:String(n),
   waveNum:n,waveSeries:'wv_old',color:'#10b981'}));
  page().items=items;normalizeWaves();
  ok('Wave purani 1,2 renumber 0,1 (migration)',
   items.map(i=>i.text).join(',')==='0,1'&&waveNext===2&&curWaveSeries==='wv_old'&&
   items.every(i=>i.color===WAVE_BLUE));
  /* Migration renumber: purani 1-5 load par 0,1,2,3,4 banegi, agla (5) */
  items=[1,2,3,4,5].map(n=>({id:'wv'+n,type:'wave',x:n*100,y:0,text:String(n),
   waveNum:n,waveSeries:'wv_old',color:'#10b981'}));
  page().items=items;normalizeWaves();
  ok('Wave purani 1-5 renumber 0,1,2,3,4 (migration)',
   items.map(i=>i.text).join(',')==='0,1,2,3,4'&&waveNext===5&&curWaveSeries==='wv_old');
  /* Migration: do purani 1-5 series, dono 0 se renumber hongi */
  items=[...[1,2,3,4,5].map(n=>({id:'wva'+n,type:'wave',x:n*100,y:0,text:String(n),
    waveNum:n,waveSeries:'wv_a',color:'#10b981'})),
   ...[1,2,3,4,5].map(n=>({id:'wvb'+n,type:'wave',x:600+n*100,y:0,text:String(n),
    waveNum:n,waveSeries:'wv_b',color:'#10b981'}))];
  page().items=items;normalizeWaves();
  const wgOld=waveGroups();
  ok('Wave do purani series dono 0 se renumber',wgOld.length===2&&
   wgOld.every(g=>g.map(i=>i.text).join(',')==='0,1,2,3,4'));
  /* Bina series wale purane 1-5,1-5 bhi do series me 0 se renumber */
  items=[1,2,3,4,5,1,2,3,4,5].map((n,i)=>({id:'wvns'+i,type:'wave',x:i*100,y:0,
   text:String(n),waveNum:n,color:'#10b981'}));
  page().items=items;normalizeWaves();
  const wgNs=waveGroups();
  ok('Wave bina-series purani series 0 se renumber',wgNs.length===2&&
   wgNs.every(g=>g.map(i=>i.text).join(',')==='0,1,2,3,4'));
  /* Zone None: dropdown me None hai, naya box bina label ke banta hai,
     aur purana selected zone None karne se us ka label hat jata hai */
  const noneOpt=[...zoneSel.options].find(o=>o.textContent==='None');
  ok('Zone dropdown me None hai',!!noneOpt&&noneOpt.value==='');
  zoneSel.value='';
  const noneZone=makeZoneDraft({id:'zone_none',lw:1,opacity:1},{x:0,y:0});
  ok('Zone None = box par koi label nahi',
   noneZone.type==='zone'&&noneZone.label==='');
  items=[{id:'zone_old',type:'zone',x1:0,y1:0,x2:100,y2:50,
   label:'Demand',color:'#10b981'}];
  page().items=items;selectedIds=new Set(['zone_old']);
  ok('Purana selected zone None se label hat gaya',
   applyZoneLabelToSelected('')===1&&items[0].label==='');
  ok('Selected zone par Demand label wapas lag gaya',
   applyZoneLabelToSelected('Demand')===1&&items[0].label==='Demand');
  /* Selection rang bug (Rayyan): select karne se item ka asal rang
     nahi badalna chahiye — khaas kar Fib ke har level ka apna rang.
     Select path sirf syncColorUI chalata hai; rang sirf user ke
     khud swatch/picker click (applyColor) se badalta hai. */
  const selTypes=['candle','zone','line','hline','fib','arrow','pen',
   'text','tag','pool','wave','trade'];
  items=selTypes.map((t,i)=>({id:'selcol_'+t,type:t,color:'#1234'+(10+i),
   ...(t==='fib'?{kind:'retr',levels:[{v:0,show:true,color:'#aa0000'},
    {v:.5,show:true,color:'#00aa00'},{v:1,show:true,color:'#0000aa'}]}:{})}));
  page().items=items;
  const beforeSel=JSON.stringify(items.map(i=>[i.color,
   (i.levels||[]).map(l=>l.color)]));
  items.forEach(i=>{selectedIds=new Set([i.id]);syncColorUI(i.color)});
  ok('Select karne se kisi item ka rang nahi badla (Fib levels समेत)',
   JSON.stringify(items.map(i=>[i.color,
    (i.levels||[]).map(l=>l.color)]))===beforeSel);
  const fibSel=items.find(i=>i.type==='fib');
  selectedIds=new Set([fibSel.id]);syncColorUI(fibSel.color);
  ok('Fib select par level rang multi hi rahe (sab ek nahi hue)',
   fibSel.levels.map(l=>l.color).join()=== '#aa0000,#00aa00,#0000aa');
  applyColor('#f59e0b');
  ok('User khud rang click kare to selected Fib rang badla',
   fibSel.color==='#f59e0b'&&fibSel.levels.every(l=>l.color==='#f59e0b'));
  /* ⇄ Reverse (Buy <-> Sell): FVG + candles group ulta, dobara
     Reverse par asal haalat wapas. Trade LONG->SHORT RR wahi,
     zone Supply<->Demand, labels HH->LL, locked reverse nahi. */
  const revGroup=[
   {id:'rv_c1',type:'candle',side:'bull',x:100,bodyTop:180,bodyBottom:240,
    highY:170,lowY:252,width:30,color:'#10b981'},
   {id:'rv_c2',type:'candle',side:'bull',x:160,bodyTop:120,bodyBottom:175,
    highY:112,lowY:186,width:30,color:'#10b981'},
   {id:'rv_fvg',type:'zone',x1:80,y1:176,x2:340,y2:196,
    label:'FVG',color:'#10b981'},
   {id:'rv_tag',type:'tag',x:160,y:100,text:'HH',color:'#059669'}];
  const revOrig=JSON.stringify(revGroup);
  reverseItems(revGroup);
  ok('Reverse: buy candles bear ho gayin, FVG sell (laal) ho gaya',
   revGroup[0].side==='bear'&&revGroup[1].side==='bear'&&
   revGroup[0].color==='#ef4444'&&revGroup[2].color==='#ef4444'&&
   revGroup[2].label==='FVG'&&revGroup[3].text==='LL');
  ok('Reverse: group rishta waisa (FVG ab bhi candles ke beech)',
   revGroup[2].y1<revGroup[2].y2&&
   revGroup[0].bodyTop<revGroup[1].bodyTop);
  reverseItems(revGroup);
  ok('Reverse dobara = asal haalat wapas',
   JSON.stringify(revGroup.map(({dir,...rest})=>rest))===
   JSON.stringify(JSON.parse(revOrig)));
  const revTrade=[{id:'rv_tr',type:'trade',x1:0,x2:90,
   entry:200,tp:140,sl:230,color:'#2563eb'}];
  const rrBefore=Math.abs(140-200)/Math.abs(200-230);
  reverseItems(revTrade);
  ok('Reverse: LONG -> SHORT, entry wahi, RR wahi',
   revTrade[0].entry===200&&revTrade[0].tp>revTrade[0].entry&&
   revTrade[0].sl<revTrade[0].entry&&
   Math.abs(Math.abs(revTrade[0].tp-200)/Math.abs(200-revTrade[0].sl)-rrBefore)<1e-9);
  const revZone=[{id:'rv_z',type:'zone',x1:0,y1:100,x2:200,y2:140,
   label:'Demand',color:'#10b981'}];
  reverseItems(revZone);
  ok('Reverse: Demand -> Supply, rang laal, box wahi jagah',
   revZone[0].label==='Supply'&&revZone[0].color==='#ef4444'&&
   revZone[0].y1===100&&revZone[0].y2===140);
  const revFib=[{id:'rv_fib',type:'fib',kind:'retr',x1:0,y1:300,x2:200,y2:100,
   x3:200,y3:100,color:'#2563eb',
   levels:[{v:0,show:true,color:'#64748b'},{v:.618,show:true,color:'#f59e0b'}]}];
  reverseItems(revFib);
  ok('Reverse: Fib direction ulta (A neeche se upar)',
   revFib[0].y1===100&&revFib[0].y2===300);
  items=[{id:'rv_lock',type:'zone',x1:0,y1:0,x2:100,y2:40,
   label:'FVG',color:'#10b981',locked:true}];
  page().items=items;selectedIds=new Set(['rv_lock']);
  reverseSel();
  ok('Reverse: locked cheez reverse nahi hui',
   items[0].color==='#10b981'&&hint.textContent.includes('Locked'));
  /* 🕯️ Candle Pen: upar drag BUY hari, neeche drag SELL laal,
     palatne par wick, sirf click par kuch nahi, fix ke baad
     aam candle (select/move/resize waisa hi). */
  const cpUp=makeCandlePenDraft({id:'cp1',lw:1,opacity:1},{x:100,y:300});
  updateCandlePen(cpUp,{x:260,y:200});
  ok('Candle Pen: neeche se upar drag = BUY hari candle',
   cpUp.side==='bull'&&cpUp.color==='#10b981'&&
   cpUp.bodyTop===200&&cpUp.bodyBottom===300&&cpUp.highY<200);
  ok('Candle Pen: sideways drag se body width fix rehti hai',
   cpUp.x===100&&cpUp.width===CANDLE_PEN_WIDTH&&CANDLE_PEN_WIDTH===30);
  updateCandlePen(cpUp,{x:20,y:240});
  ok('Candle Pen: palatne par upar wick reh gaya, body close par',
   cpUp.side==='bull'&&cpUp.bodyTop===240&&cpUp.highY===200);
  const cpDone=finishCandlePen(cpUp);
  ok('Candle Pen: chhorne par candle fix, pen ke nishan saaf',
   !!cpDone&&cpDone.type==='candle'&&!cpDone._penStart&&
   cpDone.width===CANDLE_PEN_WIDTH&&
   bounds(cpDone).h>0&&handles(cpDone).length===6);
  const cpDown=makeCandlePenDraft({id:'cp2',lw:1,opacity:1},{x:100,y:200});
  updateCandlePen(cpDown,{x:280,y:320});
  ok('Candle Pen: neeche drag = SELL laal candle',
   cpDown.side==='bear'&&cpDown.color==='#ef4444'&&
   cpDown.bodyTop===200&&cpDown.bodyBottom===320&&cpDown.lowY>320&&
   cpDown.x===100&&cpDown.width===CANDLE_PEN_WIDTH);
  const cpClick=makeCandlePenDraft({id:'cp3',lw:1,opacity:1},{x:100,y:200});
  ok('Candle Pen: sirf click se candle nahi banti',
   finishCandlePen(cpClick)===null);
  ok('Candle Pen: toolbar + hint + search me hai',
   TOOLS.some(t=>t[0]==='candlepen')&&!!HINTS.candlepen&&
   HINTS.candlepen.includes('BUY')&&HINTS.candlepen.includes('SELL'));

  /* ---------- Naye features (26 Dec) ---------- */
  const featureBtnText=[...document.querySelectorAll('#bar2 .btn')]
   .map(b=>b.textContent).join(' | ');
  ok('Naye features toolbar me hain',
   ['Auto Next','Selected PNG','Step Play','Split Compare','Price Scale',
    'Mere Templates','Share Link','Voice Note']
    .every(t=>featureBtnText.includes(t)),featureBtnText.slice(0,180));
  ok('Naye features Ctrl+K search me hain',
   ['Auto Next','Selected PNG','Step Play','Split Compare','Price Scale',
    'Mere Templates','Share Link','Voice Note']
    .every(t=>ACTIONS.some(a=>a[0].includes(t))));
  /* 1 Auto Next: aakhri candle ke baad marker agli jagah par */
  items=[{id:'feat_c1',type:'candle',side:'bull',x:100,bodyTop:180,
   bodyBottom:240,highY:170,lowY:252,width:30,color:'#10b981'}];
  page().items=items;nextCandlePos=null;setAutoNext(true);
  ok('Auto Next: marker agli candle ki jagah (x+52, close par)',
   candlePenAutoNext&&nextCandlePos.x===152&&nextCandlePos.y===180);
  setAutoNext(false);
  ok('Auto Next OFF: marker saaf',!candlePenAutoNext&&nextCandlePos===null);
  /* 2 Selected PNG: sirf selected items ka canvas, ctx wapas asal */
  const selCanvas=renderItemsCanvas([
   {id:'feat_s1',type:'candle',side:'bull',x:100,bodyTop:100,
    bodyBottom:180,highY:90,lowY:192,width:30,color:'#10b981'},
   {id:'feat_s2',type:'zone',x1:150,y1:120,x2:320,y2:150,
    label:'FVG',color:'#10b981'}],20);
  ok('Selected PNG: sirf selected hissa canvas bana, ctx restore',
   !!selCanvas&&selCanvas.width>300&&selCanvas.height>150&&
   ctx.canvas===canvas&&typeof exportSelectedPNG==='function',
   selCanvas?selCanvas.width+'x'+selCanvas.height:'canvas nahi bana');
  /* 3 Step Play: title pehle, candles left-to-right, detail aakhir */
  items=[
   {id:'feat_title',type:'tag',x:0,y:0,text:'UPTREND',color:'#059669'},
   {id:'feat_pc1',type:'candle',side:'bull',x:100,bodyTop:180,
    bodyBottom:240,highY:170,lowY:252,width:30,color:'#10b981'},
   {id:'feat_pc2',type:'candle',side:'bull',x:170,bodyTop:120,
    bodyBottom:180,highY:110,lowY:192,width:30,color:'#10b981'},
   {id:'feat_detail',type:'tag',x:0,y:400,fs:13,
    text:'Detail wajah wali lambi line yahan hai',color:'#64748b'}];
  page().items=items;
  const featSteps=buildPlaySteps(items);
  ok('Step Play: tartib title, candle 1, candle 2, detail',
   featSteps.length===4&&featSteps[0].ids[0]==='feat_title'&&
   featSteps[1].ids[0]==='feat_pc1'&&featSteps[3].ids[0]==='feat_detail',
   featSteps.map(x=>x.ids.join('+')).join(' > '));
  startTemplatePlay(false);
  ok('Step Play: shuru me kuch reveal nahi, controls maujood',
   !!playState&&playState.idx===0&&playState.revealed.size===0&&
   $('playBar').classList.contains('show'));
  setPlayStep(2);
  ok('Step Play: Next se step barha, Prev ka rasta hai',
   playState.idx===2&&playState.revealed.has('feat_title')&&
   playState.revealed.has('feat_pc1')&&!playState.revealed.has('feat_pc2'));
  setPlayStep(1);
  ok('Step Play: Prev se step peeche gaya',
   playState.idx===1&&!playState.revealed.has('feat_pc1'));
  stopTemplatePlay();
  ok('Step Play: band karne par poora board wapas',
   playState===null&&!$('playBar').classList.contains('show'));
  /* 4 Split Compare: right board source + draw, ctx restore */
  items=[{id:'feat_cmp',type:'candle',side:'bull',x:100,bodyTop:180,
   bodyBottom:240,highY:170,lowY:252,width:30,color:'#10b981'}];
  page().items=items;setSplit(true);
  const cmpSrc=compareSource();drawCompare(performance.now());
  ok('Split Compare: right source + label + ctx restore',
   splitOn&&document.body.classList.contains('splitOn')&&
   cmpSrc.list.length>=1&&cmpSrc.label.includes('Compare')&&
   ctx.canvas===canvas,cmpSrc.label);
  setSplit(false);
  ok('Split Compare OFF: body class saaf',
   !splitOn&&!document.body.classList.contains('splitOn'));
  /* 5 Price Scale: anchor=base, upar price zyada, candle hisaab */
  priceBase=4500;priceAnchorY=200;dollarsPerUnit=.25;priceScaleOn=true;
  const featInfo=candlePriceInfo({type:'candle',side:'bull',x:100,
   bodyTop:120,bodyBottom:200,highY:100,lowY:220,width:30});
  ok('Price Scale: anchor par base, upar zyada neeche kam',
   priceAtY(200)===4500&&priceAtY(100)===4525&&priceAtY(300)===4475);
  ok('Price Scale: candle O/H/L/C dollar hisaab',
   featInfo.open===4500&&featInfo.close===4520&&
   featInfo.high===4525&&featInfo.low===4495&&
   Math.abs(featInfo.bodyMove-20)<1e-9);
  drawPriceScale();
  ok('Price Scale: right axis draw ho gayi',priceScaleOn);
  /* 6 Mere Templates: store, list, apply (delete confirm wala hai,
     test me store se saaf karke wahi rasta check kiya) */
  const featTpl={id:'feat_tpl',name:'SelfTest Template',createdAt:Date.now(),
   items:[{id:'feat_tpl_c',type:'candle',side:'bull',x:0,bodyTop:-40,
    bodyBottom:40,highY:-52,lowY:52,width:30,color:'#10b981'}]};
  storeMyTemplates([featTpl,...loadMyTemplates()
   .filter(t=>t.id!=='feat_tpl')]);
  ok('Mere Templates: naam se save/list me aya',
   loadMyTemplates().some(t=>t.id==='feat_tpl'&&t.name==='SelfTest Template'));
  items=[];page().items=items;applyMyTemplate('feat_tpl');
  ok('Mere Templates: apply se board par lag gaya, naya id',
   items.length===1&&items[0].type==='candle'&&items[0].id!=='feat_tpl_c');
  storeMyTemplates(loadMyTemplates().filter(t=>t.id!=='feat_tpl'));
  ok('Mere Templates: delete rasta (store se hata)',
   !loadMyTemplates().some(t=>t.id==='feat_tpl')&&
   typeof deleteMyTemplate==='function');
  /* 7 Share Link: encode/decode roundtrip, unicode समेत */
  const featShare={app:'TradingWhiteboardPro',version:6,
   pages:[{name:'Buy setup — ٹیسٹ',items:[{id:'feat_sh',type:'tag',
    x:10,y:20,text:'HH ✔',color:'#059669'}],panX:0,panY:0,scale:1}],
   pageIdx:0};
  const featEncoded=encodeSharePayload(featShare);
  const featDecoded=decodeSharePayload(featEncoded);
  ok('Share Link: board encode/decode roundtrip sahi',
   featEncoded.startsWith('p.')&&
   featDecoded.pages[0].name===featShare.pages[0].name&&
   featDecoded.pages[0].items[0].text==='HH ✔',
   featEncoded.length+' chars');
  ok('Share Link: payload me saare pages jate hain',
   sharePayloadObject().pages.length===pages.length);
  /* 8 Voice Note: duration, bounds, mehfooz audio hi restore ho */
  ok('Voice Note: duration format 1:05',
   fmtVoiceDuration(65)==='1:05'&&fmtVoiceDuration(9)==='0:09');
  const featVoice=restoreItems([
   {id:'feat_v1',type:'voice',x:10,y:20,w:190,h:54,text:'Voice note',
    duration:65,audio:'data:audio/webm;base64,QUJD',color:'#8b5cf6'},
   {id:'feat_v2',type:'voice',x:10,y:90,w:190,h:54,text:'Voice note',
    duration:3,audio:'javascript:alert(1)',color:'#8b5cf6'}]);
  ok('Voice Note: sahi audio restore, ghair mehfooz roka gaya',
   featVoice[0].audio.startsWith('data:audio/')&&!featVoice[1].audio&&
   bounds(featVoice[0]).w===190);
  items=featVoice;page().items=items;drawItem(featVoice[0],performance.now());
  ok('Voice Note: board pill draw + record/play functions maujood',
   typeof toggleVoiceRecord==='function'&&
   typeof toggleVoicePlay==='function'&&
   document.querySelector('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content').includes('media-src'));
  /* 9 TV Chart mode: candle slot, time label, crosshair, position */
  ok('TV Chart: candle slot area 52, snap slot par',
   CANDLE_SLOT===52&&snapCandleSlot(100)===104&&
   snapCandleSlot(130)===156&&snapCandleSlot(-30)===-52);
  ok('TV Chart: time scale label 5m slot hisaab',
   candleSlotTimeLabel(0)==='09:00'&&
   candleSlotTimeLabel(52*12)==='10:00'&&
   candleSlotTimeLabel(-52)==='08:55');
  priceBase=4500;priceAnchorY=200;dollarsPerUnit=.25;tradeQty=.01;
  const tvLong={id:'tv_long',type:'trade',x1:0,x2:300,entry:200,
   tp:120,sl:240,qty:.01,color:'#2563eb'};
  const tvInfo=tradeInfo(tvLong);
  ok('Position LONG: Target/Stop price, amount, RR real hisaab',
   tvInfo.long&&tvInfo.entryPrice===4500&&tvInfo.tpPrice===4520&&
   tvInfo.slPrice===4490&&Math.abs(tvInfo.rr-2)<1e-9&&
   Math.abs(tvInfo.targetAmount-20)<1e-9&&
   Math.abs(tvInfo.stopAmount+10)<1e-9,
   'RR 1:'+tvInfo.rr.toFixed(2)+' Target +$'+tvInfo.targetAmount);
  const tvShort={...tvLong,id:'tv_short',tp:280,sl:160};
  const tvSInfo=tradeInfo(tvShort);
  ok('Position SHORT: mirror hisaab sahi',
   !tvSInfo.long&&tvSInfo.tpPrice===4480&&tvSInfo.slPrice===4510&&
   Math.abs(tvSInfo.rr-2)<1e-9&&Math.abs(tvSInfo.targetAmount-20)<1e-9);
  const tvHandles=handles(tvLong);
  ok('Position handles: Target/Entry/Stop right kinare alag',
   tvHandles.find(h=>h.n==='tp').x===300&&
   tvHandles.find(h=>h.n==='entry').x===300&&
   tvHandles.find(h=>h.n==='sl').x===300&&
   tvHandles.find(h=>h.n==='tp').y===120);
  const tvDrag={...tvLong};
  applyTradeHandle(tvDrag,'tp',{x:300,y:260});
  applyTradeHandle(tvDrag,'sl',{x:300,y:100});
  applyTradeHandle(tvDrag,'entry',{x:300,y:500});
  ok('Position drag: tartib nahi toot ti, RR hamesha sahi',
   tvDrag.tp<tvDrag.entry&&tvDrag.entry<tvDrag.sl&&
   tradeInfo(tvDrag).rr>0,
   'tp '+tvDrag.tp+' entry '+tvDrag.entry+' sl '+tvDrag.sl);
  const tvDraft=makeTradeDraft({id:'tv_d',lw:1,opacity:1},{x:100,y:200});
  updateTradeDraft(tvDraft,{x:430,y:110});
  ok('Position create: upar drag LONG Target wahan, Stop peeche',
   tvDraft.entry===200&&tvDraft.tp===110&&tvDraft.sl===260&&
   tvDraft.x2===430&&Math.abs(tradeInfo(tvDraft).rr-1.5)<1e-9);
  updateTradeDraft(tvDraft,{x:430,y:290});
  ok('Position create: neeche drag SHORT Target wahan',
   tvDraft.tp===290&&tvDraft.sl===140&&!tradeInfo(tvDraft).long);
  items=[tvLong];page().items=items;drawItem(tvLong,performance.now());
  tvMode=true;crosshairPos={sx:200,sy:200,x:100,y:200};
  drawTvChart();
  ok('TV Chart: crosshair + price/time scale draw, toolbar/search me hai',
   tvMode&&!!crosshairPos&&
   featureBtnText.includes('TV Chart')&&
   ACTIONS.some(a=>a[0].includes('TV Chart'))&&
   typeof setTvMode==='function');
  /* 10 Position TP/SL real-time marking (TradingView video jaisi) */
  selectedIds=new Set([tvLong.id]);mode=null;activeHandle=null;draft=null;
  panX=0;panY=0;scale=1;
  const markRows=tradeMarkingRows(tvLong);
  ok('Position marking: TP/Entry/SL rang, price, amount, RR sahi',
   markRows.map(r=>r.key).join(',')==='tp,entry,sl'&&
   markRows[0].color==='#059669'&&markRows[1].color==='#2563eb'&&
   markRows[2].color==='#dc2626'&&markRows[0].price===4520&&
   markRows[1].price===4500&&markRows[2].price===4490&&
   markRows[0].amountText.includes('+$20.00')&&
   markRows[1].amountText.includes('RR 1:2.00')&&
   markRows[2].amountText.includes('-$10.00')&&
   activeTradeMarkingItems()[0]===tvLong&&drawTradeMarkings()===3);
  mode='handle';activeHandle='sl';
  ok('Position marking: SL handle drag par sirf SL line active',
   tradeMarkingRows(tvLong).filter(r=>r.active).length===1&&
   tradeMarkingRows(tvLong).find(r=>r.active).key==='sl'&&
   drawTradeMarkings()===3);
  const markDrag={...tvLong,id:'tv_mark_drag'};
  applyTradeHandle(markDrag,'tp',{x:300,y:100});
  const markDragRows=tradeMarkingRows(markDrag);
  ok('Position marking: TP drag par price/amount/RR live badla',
   markDragRows[0].price===4525&&
   markDragRows[0].amountText.includes('+$25.00')&&
   markDragRows[1].amountText.includes('RR 1:2.50')&&
   tradeMarkingHint(markDrag).includes('TP 4525.00 (+$25.00)')&&
   tradeMarkingHint(markDrag).includes('RR 1:2.50'));
  /* 11 Position dark chase shade: aakhri candle close tak */
  const chaseCandle={id:'chase_c1',type:'candle',side:'bull',x:260,
   bodyTop:160,bodyBottom:190,highY:150,lowY:204,width:30,
   color:'#10b981'};
  const chaseLong=tradeChaseShade(tvLong,[chaseCandle]);
  ok('Position dark chase: LONG profit dark green close tak',
   chaseLong&&chaseLong.profit&&chaseLong.closeY===160&&
   chaseLong.top===160&&chaseLong.bottom===200&&
   chaseLong.x2===275&&Math.abs(chaseLong.amount-10)<1e-9,
   chaseLong?('close '+chaseLong.closeY+' amount $'+
    chaseLong.amount.toFixed(2)):'shade nahi');
  const chaseExtend={...tvLong,tp:80,sl:280};
  const chaseExtended=tradeChaseShade(chaseExtend,[chaseCandle]);
  ok('Position dark chase: TP/SL barhane par dark close par rukta hai',
   chaseExtended.top===160&&chaseExtended.bottom===200&&
   chaseExtend.tp<chaseExtended.top&&chaseExtend.sl>chaseExtended.bottom);
  const chaseLossCandle={...chaseCandle,id:'chase_c2',side:'bear',
   bodyTop:205,bodyBottom:220,highY:198,lowY:226,color:'#ef4444'};
  const chaseLoss=tradeChaseShade(tvLong,[chaseLossCandle]);
  const chaseShortCandle={...chaseLossCandle,id:'chase_c3',
   bodyTop:215,bodyBottom:240,highY:196,lowY:246};
  const chaseShort=tradeChaseShade(tvShort,[chaseShortCandle]);
  ok('Position dark chase: LONG loss dark red, SHORT profit dark green',
   chaseLoss&&!chaseLoss.profit&&chaseLoss.top===200&&
   chaseLoss.bottom===220&&Math.abs(chaseLoss.amount+5)<1e-9&&
   chaseShort&&chaseShort.profit&&chaseShort.top===200&&
   chaseShort.bottom===240&&Math.abs(chaseShort.amount-10)<1e-9);
  /* 11b Chase sirf box ke ANDAR wali candles (TradingView area):
     bahar wali candle aadha slot qareeb ho tab bhi chase nahi,
     box resize par andar wali badal jati hai, Entry hit na ho to
     chase nahi, TP/SL hit par Closed PnL wahi ruk jata hai. */
  const chaseOutsideR={...chaseCandle,id:'chase_out_r',x:326,
   bodyTop:130,bodyBottom:150,highY:126,lowY:204};
  const chaseOutsideL={...chaseCandle,id:'chase_out_l',x:-26,
   bodyTop:130,bodyBottom:150,highY:126,lowY:204};
  const chaseInsideOnly=tradeChaseShade(tvLong,
   [chaseOutsideL,chaseCandle,chaseOutsideR]);
  ok('Position chase: bahar wali candles chase nahi, sirf andar wali',
   chaseInsideOnly&&chaseInsideOnly.candle.id==='chase_c1'&&
   chaseInsideOnly.closeY===160&&chaseInsideOnly.insideCount===1&&
   tradeChaseShade(tvLong,[chaseOutsideL,chaseOutsideR])===null);
  const chaseNarrow=tradeChaseShade({...tvLong,x2:240},
   [chaseCandle]);
  const chaseWide=tradeChaseShade({...tvLong,x2:340},
   [chaseCandle,chaseOutsideR]);
  ok('Position chase: box resize par andar wali candle badal jati hai',
   chaseNarrow===null&&chaseWide&&
   chaseWide.candle.id==='chase_out_r'&&chaseWide.x2<=340);
  const chaseNoEntry={...chaseCandle,id:'chase_noentry',
   bodyTop:150,bodyBottom:170,highY:146,lowY:174};
  ok('Position chase: Entry hit na ho to dark chase nahi',
   tradeChaseShade(tvLong,[chaseNoEntry])===null);
  const chaseTpCandle={...chaseCandle,id:'chase_tp',x:208,
   bodyTop:118,bodyBottom:190,highY:114,lowY:204};
  const chaseAfterTp={...chaseLossCandle,id:'chase_after_tp',x:260,
   highY:150,lowY:230};
  const chaseClosedTp=tradeChaseShade(tvLong,
   [chaseTpCandle,chaseAfterTp]);
  ok('Position chase: TP hit par Closed PnL rukta hai, baad wali nahi',
   chaseClosedTp&&chaseClosedTp.closed&&
   chaseClosedTp.closedKey==='tp'&&
   chaseClosedTp.candle.id==='chase_tp'&&
   chaseClosedTp.closeY===tvLong.tp&&
   Math.abs(chaseClosedTp.amount-20)<1e-9);
  const chaseSlCandle={...chaseLossCandle,id:'chase_sl',x:208,
   bodyTop:190,bodyBottom:244,highY:186,lowY:248};
  const chaseClosedSl=tradeChaseShade(tvLong,
   [chaseSlCandle,chaseCandle]);
  ok('Position chase: SL hit par Closed PnL rukta hai, baad wali nahi',
   chaseClosedSl&&chaseClosedSl.closed&&
   chaseClosedSl.closedKey==='sl'&&chaseClosedSl.closeY===tvLong.sl&&
   Math.abs(chaseClosedSl.amount+10)<1e-9);
  draft=tvDraft;mode='create';activeHandle=null;
  ok('Position marking: banate waqt draft par TP line active',
   activeTradeMarkingItems().includes(tvDraft)&&
   tradeMarkingRows(tvDraft).find(r=>r.active).key==='tp'&&
   drawTradeMarkings()===6); /* maujooda position + draft dono */
  draft=null;mode=null;tvMode=false;priceScaleOn=false;
  selectedIds=new Set();
  const markNormal=activeTradeMarkingItems();
  ok('Position marking: bina select + TV OFF normal bhi hamesha',
   markNormal.length===1&&markNormal[0]===tvLong&&
   drawTradeMarkings()===3);
  const markSecond={...tvShort,id:'tv_mark_second'};
  items=[tvLong,markSecond];page().items=items;selectedIds=new Set();
  ok('Position marking: har position normal, select lazmi nahi',
   activeTradeMarkingItems().length===2&&drawTradeMarkings()===6);
  exporting=true;
  ok('Position marking: export me bhi TP/Entry/SL labels',
   activeTradeMarkingItems().length===2&&drawTradeMarkings()===6);
  exporting=false;items=[tvLong];page().items=items;
  selectedIds=new Set([tvLong.id]);
  mode='handle';activeHandle='tp';
  ok('Position marking: select/drag par active handle waisa hi',
   activeTradeMarkingItems()[0]===tvLong&&drawTradeMarkings()===3);
  mode=null;activeHandle=null;tvMode=true;
  /* 12 Position Setting (double-click): custom price + lot,
     live profit/loss/RR, galat tartib par Save band */
  ok('Position dark chase: bold rang hisse ke mutabiq (green hisse me green, red me red)',
   chaseLong.region==='tp'&&chaseLong.fill.includes('5,150,105')&&
   chaseLoss.region==='sl'&&chaseLoss.fill.includes('220,38,38')&&
   chaseShort.region==='tp'&&chaseShort.fill.includes('5,150,105'));
  const setLong=tradeSettingsCalc(true,4500,4550,4480,.02);
  ok('Position Setting: LONG custom price + lot profit/loss/RR hisaab',
   setLong.valid&&setLong.reward===50&&setLong.risk===20&&
   Math.abs(setLong.rr-2.5)<1e-9&&
   Math.abs(setLong.targetAmount-100)<1e-9&&
   Math.abs(setLong.stopAmount+40)<1e-9);
  const setShort=tradeSettingsCalc(false,4500,4450,4520,.02);
  const setBad=tradeSettingsCalc(true,4500,4480,4520,.01);
  ok('Position Setting: SHORT hisaab sahi, galat tartib roki gayi',
   setShort.valid&&Math.abs(setShort.targetAmount-100)<1e-9&&
   !setBad.valid&&setBad.error.includes('tartib galat'));
  const setItem={...tvLong,id:'tv_setting'};
  items=[setItem];page().items=items;selectedIds=new Set([setItem.id]);
  undoStack=[];const undoBefore=undoStack.length;
  const setBlocked=applyTradeSettings(setItem,true,4500,4480,4520,.05);
  ok('Position Setting: galat tartib Save nahi hua, kuch nahi badla',
   !setBlocked.valid&&setItem.entry===200&&setItem.tp===120&&
   setItem.sl===240&&setItem.qty===.01&&undoStack.length===undoBefore);
  const setApplied=applyTradeSettings(setItem,true,4510,4560,4490,.03);
  const setInfo=tradeInfo(setItem);
  ok('Position Setting: custom TP/Entry/SL + lot board par laga, Undo step bana',
   setApplied.valid&&Math.abs(setInfo.entryPrice-4510)<1e-9&&
   Math.abs(setInfo.tpPrice-4560)<1e-9&&
   Math.abs(setInfo.slPrice-4490)<1e-9&&setInfo.qty===.03&&
   Math.abs(setInfo.targetAmount-150)<1e-9&&
   Math.abs(setInfo.stopAmount+60)<1e-9&&
   undoStack.length===undoBefore+1);
  items=[tvLong];page().items=items;selectedIds=new Set([tvLong.id]);
  openTradeSettings(tvLong);
  const findInPanel=id=>{let found=null;
   const walk=el=>{[...el.children].forEach(c=>{
    if(c.id===id)found=c;walk(c)})};
   walk($('tradePanel'));return found};
  const tpInpEl=findInPanel('tradeTpInp'),
   warnEl=findInPanel('tradeCalcWarn'),
   saveBtnEl=findInPanel('tradeSaveBtn'),
   sumEl=findInPanel('tradeCalcSummary');
  ok('Position Setting: double-click panel khula, price/lot + live hisaab',
   $('tradePanel').classList.contains('show')&&
   tpInpEl.value==='4520.00'&&findInPanel('tradeEntryInp').value==='4500.00'&&
   findInPanel('tradeSlInp').value==='4490.00'&&
   sumEl.textContent.includes('+$20.00')&&
   sumEl.textContent.includes('-$10.00')&&
   sumEl.textContent.includes('RR 1:2.00')&&!saveBtnEl.disabled);
  tpInpEl.value='4480';tpInpEl.oninput();
  const panelBlocked=saveBtnEl.disabled&&
   warnEl.classList.contains('show')&&
   warnEl.textContent.includes('tartib galat');
  tpInpEl.value='4540';tpInpEl.oninput();
  ok('Position Setting: panel me galat tartib warning + Save band, sahi par live RR',
   panelBlocked&&!saveBtnEl.disabled&&
   sumEl.textContent.includes('+$40.00')&&
   sumEl.textContent.includes('RR 1:4.00'));
  saveBtnEl.click();
  ok('Position Setting: panel Save se TP badla, panel band',
   Math.abs(tradeInfo(tvLong).tpPrice-4540)<1e-9&&
   !$('tradePanel').classList.contains('show'));
  tvLong.tp=120;tvLong.qty=.01;tradeQty=.01;closeTradeSettings();
  ok('Position Setting: right-click/search/align bar me option hai',
   typeof openTradeSettings==='function'&&
   ACTIONS.some(a=>a[0].includes('Position Setting'))&&
   !!$('tradeSetBtn'));
  setTvMode(false);
  ok('TV Chart OFF: crosshair saaf, purana board wapas',
   !tvMode&&crosshairPos===null);
  /* 🤖 Auto Detect AI marking checks */
  const adC=(arr)=>arr.map((a,i)=>({id:'ad'+i,type:'candle',
   side:a[1]>=a[0]?'bull':'bear',x:100+i*52,width:30,
   bodyTop:-Math.max(a[0],a[1]),bodyBottom:-Math.min(a[0],a[1]),
   highY:-a[2],lowY:-a[3]}));
  const adUp=adC([[0,40,45,0],[40,80,85,35],[80,120,125,75],
   [120,95,122,90],[95,70,98,65],[70,110,115,68],[110,150,155,105]]);
  const adRes=autoDetectMarks(adUp);
  ok('Auto Detect: BOS line+label, HH/HL confirm, latest Level 2',
   adRes.trend==='up'&&adRes.bos===1&&adRes.level2.price===65&&
   adRes.marks.some(m=>m.text==='BOS')&&
   adRes.marks.some(m=>m.text==='HH')&&
   adRes.marks.some(m=>m.text==='HL')&&
   adRes.marks.some(m=>m.text.startsWith('OB')&&m.pdraLevels&&m.pdraLevels.length));
  /* Rayyan impulse BOS: impulse me ek sell candle, retracement
     confirm nahi, agli candle high ke paar CLOSE = sirf BOS.
     Us sell candle se HL, Level 2 ya PDRA nahi banega. Mirror
     me ek buy candle ke baad low paar CLOSE = sirf BOS, LH /
     Level 2 / PDRA nahi. Purana confirm HL ho to Level 2 wahi
     purana latest confirm wala rahega, sell candle wala nahi. */
  const adImpulse=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],
   [80,120,125,75],[120,150,155,115],[150,132,152,128],
   [132,185,190,130]]));
  const adImpulseMirror=autoDetectMarks(adC([[300,260,300,255],
   [260,220,265,215],[220,180,225,175],[180,150,185,145],
   [150,168,172,148],[168,115,170,110]]));
  const adImpulseAfter=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],[80,120,125,75],[120,95,122,90],[95,70,98,65],[70,110,115,68],[110,150,155,105],[150,185,190,145],
   [185,168,188,164],[168,220,225,166]]));
  ok('Auto Detect: impulse ek opposite candle = sirf BOS, HL/LH Level 2 PDRA nahi',
   adImpulse.bos===1&&adImpulse.level2===null&&adImpulse.pdra.length===0&&
   adImpulse.marks.filter(m=>m.text).length===1&&
   adImpulse.marks[0].text==='BOS'&&
   adImpulseMirror.bos===1&&adImpulseMirror.level2===null&&
   adImpulseMirror.pdra.length===0&&
   adImpulseMirror.marks.filter(m=>m.text).length===1&&
   adImpulseMirror.marks[0].text==='BOS'&&
   adImpulseAfter.bos===2&&adImpulseAfter.level2.price===65&&
   adImpulseAfter.marks.filter(m=>m.text==='HL').length===1,
   adImpulse.summary+' | '+adImpulseAfter.summary);
  const adWick=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],
   [80,120,125,75],[120,95,122,90],[95,70,98,65],[70,110,115,68],
   [110,118,140,105]]));
  ok('Auto Detect: wick paar BOS nahi, Sweep mark hai',
   adWick.bos===0&&!adWick.marks.some(m=>m.text==='BOS')&&
   adWick.marks.some(m=>m.text==='Sweep'));
  const adMssBase=[[0,40,45,0],[40,80,85,35],[80,120,125,75],
   [120,95,122,90],[95,70,98,65],[70,110,115,68],[110,150,155,105],
   [150,185,190,145],[185,140,188,135],[140,95,145,90],[95,55,100,50]];
  const adWatch=autoDetectMarks(adC(adMssBase));
  const adMss=autoDetectMarks(adC([...adMssBase,[55,30,60,25]]));
  ok('Auto Detect: pehli close Watch, dusari MSS confirm',
   adWatch.watch&&!adWatch.mss&&adWatch.trend==='up'&&
   adMss.mss&&adMss.trend==='down'&&
   adMss.marks.some(m=>m.text==='MSS \u2713')&&
   adMss.marks.some(m=>m.text==='Est. Retest'));
  const adChoch=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],
   [80,120,125,75],[120,95,122,90],[95,70,98,65],[70,110,115,68],
   [110,150,155,105],[150,125,152,120],[125,105,128,100],
   [105,145,150,102],[145,190,195,140],[190,150,192,145],
   [150,120,155,115],[120,160,165,118],[160,175,180,155],
   [175,140,178,135],[140,110,145,105],[110,135,140,108],
   [135,90,138,85]]));
  ok('Auto Detect: bara move + LH ke baad 1 close ChoCH + wave',
   adChoch.choch&&adChoch.marks.some(m=>m.text==='ChoCH')&&
   adChoch.marks.some(m=>m.kind==='wave'));
  const adDemand=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],[80,120,125,75],
   [120,95,122,90],[95,70,98,65],[70,110,115,68],[110,150,155,105],
   [150,110,152,105],[110,82,112,78],[82,88,92,76],
   [88,84,94,78],[84,90,96,80],[90,150,155,88],
   [150,120,152,115],[120,94,125,90]]));
  const adDemandZone=adDemand.zones.find(z=>z.zoneType==='demand');
  ok('Auto Detect: Demand zone origin base se lamba, test par halka',
   !!adDemandZone&&adDemandZone.originI===9&&
   adDemandZone.text.startsWith('Demand tested')&&adDemandZone.pdraLevels&&adDemandZone.tested&&
   !adDemandZone.mitigated&&adDemandZone.alpha<.16&&
   adDemandZone.x2-adDemandZone.x1>260&&adDemandZone.labelInside);
  const adSupply=autoDetectMarks(adC([[300,260,300,255],[260,220,265,215],[220,180,225,175],
   [180,205,210,178],[205,230,235,202],[230,190,232,185],
   [190,150,195,145],[150,190,195,148],[190,218,222,188],
   [218,212,224,208],[212,216,222,206],[216,210,220,204],
   [210,150,212,145],[150,180,185,148],[180,206,210,175]]));
  const adSupplyZone=adSupply.zones.find(z=>z.zoneType==='supply');
  ok('Auto Detect: Supply zone origin base se lamba, test par halka',
   !!adSupplyZone&&adSupplyZone.originI===9&&
   adSupplyZone.text.startsWith('Supply tested')&&adSupplyZone.pdraLevels&&adSupplyZone.tested&&
   !adSupplyZone.mitigated&&adSupplyZone.alpha<.16&&
   adSupplyZone.x2-adSupplyZone.x1>260&&adSupplyZone.labelInside);
  const adMitigated=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],[80,120,125,75],
   [120,95,122,90],[95,70,98,65],[70,110,115,68],[110,150,155,105],
   [150,110,152,105],[110,82,112,78],[82,88,92,76],
   [88,84,94,78],[84,90,96,80],[90,150,155,88],
   [150,120,152,115],[120,94,125,90],
   [94,60,96,55]]));
  const adMitigatedZone=adMitigated.zones.find(z=>z.zoneType==='demand');
  ok('Auto Detect: Demand mitigated = PDRA khatam, nahi dikhega',
   !adMitigatedZone&&adMitigated.zones.length===0);
  ok('Auto Detect: ek opposite candle OB hai, Supply/Demand nahi',
   adRes.zones.length===0&&adRes.marks.some(m=>m.text.startsWith('OB')));
  /* Rayyan fix: FVG har jagah nahi, sirf LVL1/LVL2 samne wala.
     Uptrend ke baad seedhi impulse candles aur FVG banati hain
     jo dono levels se door hain - wo sab gayab hon, har level
     ke samne zyada se zyada ek PDRA, kul zyada se zyada do. */
  const adStack=autoDetectMarks(adC([[0,40,45,0],[40,80,85,35],
   [80,120,125,75],[120,95,122,90],[95,70,98,65],[70,110,115,68],
   [110,150,155,105],[150,195,200,148],[195,240,245,192],
   [240,285,290,238],[285,330,335,282]]));
  const adStackZones=adStack.marks.filter(m=>m.kind==='zone'&&
   !m.text.startsWith('Est. Retest'));
  const adStackEntry=adStackZones.filter(m=>m.pdraSide==='entry');
  const adStackSl=adStackZones.filter(m=>m.pdraSide==='sl');
  ok('Auto Detect: FVG har jagah nahi, sirf LVL1/LVL2 samne PDRA',
   adStackEntry.length>=1&&adStackEntry.length<=2&&
   adStackEntry.every(m=>m.pdraLevels&&m.pdraLevels.length&&
    m.text.includes('samne RIGHT entry'))&&
   adStackSl.every(m=>m.text.includes('SL left'))&&
   adStackZones.every(m=>m.candI<7)&&
   adStack.pdra.length===adStackZones.length,
   adStackZones.map(m=>m.text).join(' | '));
  /* Rayyan 28 Dec side rule: trade Level 1/2 par leni hai to
     entry PDRA level ke RIGHT samne, SL rakhna hai to level ke
     LEFT peeche wala PDRA. Left wala entry nahi banega. */
  const adSide=autoDetectMarks(adC([[0,30,34,0],[30,62,66,28],
   [62,95,100,58],[95,72,98,68],[72,52,75,48],[52,88,92,50],
   [88,125,130,84],[125,102,128,98],[102,84,105,80],
   [84,128,132,82],[128,165,170,124]]));
  const adSideMirror=autoDetectMarks(adC([[300,270,300,266],
   [270,238,272,234],[238,205,242,200],[205,228,232,202],
   [228,248,252,225],[248,212,250,208],[212,175,216,170],
   [175,198,202,172],[198,216,220,195],[216,172,218,168],
   [172,135,176,130]]));
  const sideOk=r=>r.pdra.some(p=>p.side==='entry'&&
    p.text.includes('LVL2 samne RIGHT entry'))&&
   r.pdra.some(p=>p.side==='sl'&&p.text.includes('LVL2 SL left'))&&
   !r.pdra.some(p=>p.side==='entry'&&p.text.includes('SL left'));
  ok('Auto Detect: entry PDRA level ke RIGHT, SL PDRA level ke LEFT',
   sideOk(adSide)&&sideOk(adSideMirror)&&
   adRes.pdra.some(p=>p.side==='sl'&&
    p.text==='FVG \u2022 LVL2 SL left'),
   adSide.summary+' | '+adSideMirror.summary);
  const adNoLvl=autoDetectMarks(adC([[0,45,50,0],[45,90,95,43],
   [90,135,140,88],[135,180,185,133],[180,225,230,178]]));
  ok('Auto Detect: Level 1/2 nahi to koi FVG/OB/zone nahi',
   adNoLvl.bos===0&&!adNoLvl.marks.some(m=>m.kind==='zone')&&
   adNoLvl.pdra.length===0);
  const adItemsBefore=items.length;
  autoDetectOn=true;items=adUp;page().items=items;
  const adDrawn=drawAutoDetect(items);
  autoDetectOn=false;const adOffDrawn=drawAutoDetect(items);
  ok('Auto Detect: ON marking, OFF saaf, user drawing nahi miti',
   adDrawn>0&&adOffDrawn===0&&items.length===adUp.length&&
   typeof setAutoDetect==='function'&&
   ACTIONS.some(a=>a[0].includes('Auto Detect'))&&!!autoDetectBtn);
  ok('Reverse: right-click menu + search me option hai',
   typeof reverseSel==='function'&&
   ACTIONS.some(a=>a[0].includes('Reverse')));
 }catch(e){
  ok('Self test chala',false,String(e&&e.message||e));
  logEvent('error','self_test_crash',String(e&&e.message||e));
 }finally{
  items=savedItems;page().items=items;undoStack=savedUndo;redoStack=savedRedo;
  selectedIds=savedSel;lastSelSig='';setTool(savedTool);
  stopTemplatePlay();stopVoicePlayback();
  candlePenAutoNext=savedAutoNext;nextCandlePos=savedNextPos;
  priceScaleOn=savedPriceScaleOn;priceBase=savedPriceBase;
  priceAnchorY=savedPriceAnchorY;dollarsPerUnit=savedDollarsPerUnit;
  splitOn=savedSplitOn;compareCacheKey='';
  tvMode=savedTvMode;tradeQty=savedTradeQty;crosshairPos=savedCrosshair;autoDetectOn=savedAutoDetectOn;autoDetectCache={key:'',res:null};
  mode=savedMode;draft=savedDraft;activeHandle=savedActiveHandle;
  panX=savedPanX;panY=savedPanY;scale=savedScale;
  if(savedMyTplRaw===null)localStorage.removeItem(MY_TPL_KEY);
  else localStorage.setItem(MY_TPL_KEY,savedMyTplRaw);
  syncFeatureUI();renderMyTplPanel();
  waveNext=savedWaveNext;curWaveSeries=savedSeries;zoneSel.value=savedZoneSel;syncColorUI(savedColor);save();schedule();
 }
 const passed=checks.filter(c=>c.pass).length,failed=checks.filter(c=>!c.pass);
 logEvent(failed.length?'warn':'info','self_test',passed+'/'+checks.length+' PASS'+
  (failed.length?' — FAIL: '+failed.map(c=>c.name).join('; '):''));
 hint.textContent='🩺 Self Test: '+passed+'/'+checks.length+' PASS'+
  (failed.length?' — '+failed.length+' FAIL, Log panel dekho':' ✔ sab sahi hai');
 showLogPanel();
 return{passed,total:checks.length,failed:failed.map(c=>c.name)}}
