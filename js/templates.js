/* ============================================================
   js/templates.js — 8 templates + Self Test
   Templates: Uptrend, Downtrend, Uptrend+MSS, Downtrend+MSS,
   Range, Sweep Reversal, Accumulation, Distribution.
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
/* ---------- Templates (real chart jaisi structure) ----------
   Candle data = [open, close, high, low, width?]  (y neeche ki taraf barhta hai,
   is liye bullish candle me close < open). Impulse candles bari, pullback chhoti,
   wicks har candle ki apni — barabar size wali nakli candles nahi. */
function template(name){pushUndo();const c=s2w(innerWidth/2,innerHeight/2),y0=c.y,x0=c.x-365;let dx=52;const add=[];
 const X=i=>x0+i*dx;
 const base=()=>({id:uid(),lw:thickness,opacity:opacityVal});
 const candle=(i,o,cl,h,l,w=33)=>add.push({...base(),type:'candle',side:cl<o?'bull':'bear',x:X(i),
  bodyTop:y0+Math.min(o,cl),bodyBottom:y0+Math.max(o,cl),highY:y0+h,lowY:y0+l,width:w,
  color:cl<o?'#10b981':'#ef4444'});
 const candles=arr=>arr.forEach((v,i)=>candle(i,...v));
 const mirror=(arr,dir)=>arr.map(([o,cl,h,l,w])=>dir>0?[o,cl,h,l,w]:[-o,-cl,-l,-h,w]);
 const line=(x1,y1,x2,y2,col,dash)=>add.push({...base(),type:'line',x1,y1:y0+y1,x2,y2:y0+y2,color:col,...(dash?{dash}:{})});
 const arrow=(x1,y1,x2,y2,col)=>add.push({...base(),type:'arrow',x1,y1:y0+y1,x2,y2:y0+y2,color:col});
 const zone=(x1,y1,x2,y2,label,col)=>add.push({...base(),type:'zone',x1,y1:y0+Math.min(y1,y2),x2,y2:y0+Math.max(y1,y2),label,color:col});
 const tag=(t,x,y,col,fs)=>add.push({...base(),type:'tag',x,y:y0+y,text:t,color:col||'#2563eb',...(fs?{fs}:{})});
 /* side='above' matlab label point ke upar, 'below' matlab point ke neeche (box ki height समेत) */
 const tagSide=(t,x,pointY,side,col)=>tag(t,x,side==='above'?pointY-14:pointY+34,col);
 const flip=(side,dir)=>dir>0?side:(side==='above'?'below':'above');
 /* Detail label: chhota font (13) + arrow asal candle/level tak.
    Arrow label ke qareebi kinare se nikalta hai taake text na kate. */
 const detail=(t,x,y,col,ax,ay)=>{tag(t,x,y,col,13);
  arrow(x+14,y+(ay>y?10:-26),ax,ay,col);};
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

 if(['Uptrend','Downtrend','Uptrend+MSS','Downtrend+MSS'].includes(name)){dx=58;
  const mss=name.includes('+MSS');
  const dir=name.startsWith('Uptrend')?1:-1,up=dir>0,col=up?'#2563eb':'#dc2626',good=up?'#059669':'#dc2626';
  /* Real market jaisa (Rayyan pic 2): bari impulse candles, pullback me do chhoti
     bearish candles HL banati hain, phir impulse BOS karke naya HH. Teen mukammal
     legs, har swing par label — HH, HL, HH, HL, HH. Downtrend is ka exact mirror
     hai: LL, LH, LL, LH, LL. Wicks chhoti, spacing saaf (dx 58, width 40-46).
     Sirf Uptrend/Downtrend = bas trend (HH/HL, BOS, trendline), MSS bilkul nahi.
     Uptrend+MSS/Downtrend+MSS me aakhir me REAL MSS reversal example bhi hai
     (Rayyan ka rule): level 2 = aakhri CONFIRM HL (i8 low 88 — retracement ke
     baad i9/i10 ne HH -8 break close kiya, tab ye HL confirm hua). Pehli bari
     candle (i11) level 2 ke NEECHE close kare to sirf WATCH — MSS nahi hua.
     Dusari candle (i12) bhi level 2 ke neeche close kare tab MSS confirm.
     Downtrend mirror: do close level 2 (aakhri LH) ke UPAR.
     DETAIL: upar title + HH/HL ki wajah, neeche volume ke baad BOS aur
     trendline ki wajah, arrow asal candle tak. Labels volume se door hain. */
  const full=[[205,135,126,214,45],[135,82,72,143,45],[82,38,28,90,45],
   [38,74,32,82,40],[74,104,68,112,40],
   [104,52,44,112,46],[52,2,-8,60,46],
   [2,44,-4,52,40],[44,80,38,88,40],
   [80,22,14,88,46],[22,-44,-54,30,46],
   [-44,98,-52,106,46],
   [98,148,90,156,42]];
  const data=mss?full:full.slice(0,11);
  /* Volume: impulse zyada, pullback kam; MSS wali do close par zyada */
  const vols=[42,48,54,22,18,50,58,24,20,56,64,60,52].slice(0,data.length);
  /* BOS dashed levels = pehla HH (28) aur doosra HH (-8); break candles paar close.
     Line origin candle (HH wali) se shuru hoti hai. */
  line(X(2),dir*28,X(6)+26,dir*28,col,[7,5]);
  line(X(6),dir*-8,X(10)+26,dir*-8,col,[7,5]);
  /* Level 2 dashed = aakhri HL low 88 (mirror: aakhri LH) — sirf +MSS template
     me, origin HL candle (i8) se shuru. MSS isi ke paar do close se confirm. */
  if(mss)line(X(8),dir*88,X(12)+34,dir*88,'#7c3aed',[7,5]);
  /* Trendline dono HL swing lows (i4 low 112, i8 low 88) ko touch karti hai,
     projection HH tak — slope -6 units/candle, impulse bodies ke neeche rehti hai */
  line(X(2)-10,dir*125,X(10)+40,dir*72,col);
  candles(mirror(data,dir));
  const volBase=up?330:170;
  volBars(mirror(data,dir),vols,volBase);
  /* Title + upar wali detail lane (candles se upar, volume se bohat door) */
  const titleY=up?-132:-252,topDetailY=up?-100:-216;
  tag(mss?(up?'UPTREND + MSS':'DOWNTREND + MSS'):(up?'UPTREND — HH + HL':'DOWNTREND — LH + LL'),
   x0-34,titleY,good);
  detail(up?'HH = pehle high se upar naya high':'LL = pehle low se neeche naya low',
   x0-34,topDetailY,good,X(2),dir*28);
  detail(up?'HL = pullback low pehle low se upar':'LH = pullback high pehle high se neeche',
   x0+330,topDetailY,good,X(8),dir*88);
  /* Har swing label: HH teeno impulse highs par, HL dono pullback lows par */
  [[2,28],[6,-8],[10,-54]].forEach(([i,y])=>tagSide(up?'HH':'LL',X(i)-15,dir*y,flip('above',dir),good));
  [[4,112],[8,88]].forEach(([i,y])=>tagSide(up?'HL':'LH',X(i)-15,dir*y,flip('below',dir),good));
  tagSide('BOS',X(5)-30,dir*28,flip('above',dir),col);
  tagSide('BOS',X(9)-30,dir*-8,flip('above',dir),col);
  /* Neeche detail lane: volume label ke baad, do wajahen arrow ke saath */
  const dY=volBase+72;
  detail(up?'BOS: high ke paar CLOSE, sirf wick nahi'
           :'BOS: low ke paar CLOSE, sirf wick nahi',
   x0-34,dY,col,X(6),dir*-8);
  detail(up?'Trendline dono HL lows ko touch karti hai'
           :'Trendline dono LH highs ko touch karti hai',
   x0+360,dY,col,X(4),dir*112);
  detail('Volume: impulse par zyada, pullback par kam',
   x0-34,dY+36,'#64748b',X(6),volBase-58);
  /* --- Real MSS hissa: sirf Uptrend+MSS / Downtrend+MSS me --- */
  if(mss){
   tag('Level 2 \u2713',X(12)+44,dir*88-12,'#7c3aed'); /* confirm HL/LH */
   detail(up?'1st close Level 2 ke neeche — sirf watch, MSS nahi'
            :'1st close Level 2 ke upar — sirf watch, MSS nahi',
    x0+360,dY+36,'#d97706',X(11),dir*98);
   detail(up?'2nd close bhi Level 2 ke neeche = MSS confirm'
            :'2nd close bhi Level 2 ke upar = MSS confirm',
    x0+360,dY+72,'#7c3aed',X(12),dir*148);
   detail('Level 2 confirm: retracement + high break',
    x0-34,dY+72,'#7c3aed',X(8),dir*88);
  }
 }
 else if(name==='Range'){
  /* Supply se rejection, demand se bounce, equal highs/lows par liquidity dono
     taraf. DETAIL: title upar, pool/reject/bounce/midline ki wajah arrow ke
     saath, labels zones aur volume se alag lanes me. */
  const data=[[62,18,8,70,34],[18,-38,-48,24,36],[-38,-72,-94,-30,34],[-72,-28,-94,-20,36],
   [-28,24,-34,32,32],[24,68,16,94,34],[68,22,14,94,36],[22,-30,-38,28,32],
   [-30,-70,-94,-22,34],[-70,-24,-88,-16,36],[-24,30,-30,38,32],[30,66,22,94,34],
   [66,18,10,94,36],[18,-34,-44,26,34]];
  zone(x0-68,-118,X(13)+44,-88,'Supply','#ef4444');
  zone(x0-68,88,X(13)+44,118,'Demand','#10b981');
  line(x0-68,0,X(13)+44,0,'#94a3b8',[4,6]);                 /* midline */
  line(X(2)-30,-94,X(8)+30,-94,'#06b6d4',[8,6]);            /* equal highs pool */
  line(X(5)-30,94,X(12)+30,94,'#06b6d4',[8,6]);             /* equal lows pool */
  candles(data);
  volBars(data,[38,44,52,36,24,50,42,26,52,38,24,50,44,34],282);
  tag('RANGE',x0-68,-172,'#d97706');
  detail('Kinare se trade, beech (midline) me nahi',x0+60,-172,'#d97706',X(7),0);
  detail('Equal highs = upar liquidity pool',x0+430,-172,'#0891b2',X(8),-94);
  tag('Equal highs 💧',x0-68,-134,'#0891b2');
  tagSide('Reject',X(3)-24,-94,'above','#dc2626');
  tagSide('Bounce',X(6)-34,94,'below','#059669');
  tag('Equal lows 💧',x0-68,152,'#0891b2');
  tag('Mid',X(13)+52,6,'#64748b');
  const dY=282+72;
  detail('Supply: wick zone me, close bahar = rejection',x0-68,dY,'#dc2626',X(3),-94);
  detail('Demand: wick zone me, close bahar = bounce',x0+360,dY,'#059669',X(6),94);
  detail('Equal lows = neeche liquidity pool',x0-68,dY+36,'#0891b2',X(12),94);
  detail('Volume kinaron par zyada, beech me kam',x0+360,dY+36,'#64748b',X(8),282-52);
 }
 else if(name==='Sweep Reversal'){dx=42;
  /* SAHI tartib (Rayyan ki correction): pehle 1-2-3 CONFIRM banta hai —
     impulse, retracement (HL 80), phir high 32 break close (i4) tab HL confirm.
     Phir doosri leg: HH -34, retracement HL 18 (i7), high -34 break close (i8)
     tab Level 2 = 18 CONFIRM hota hai. Us ke BAAD equal highs pool -78 banta
     hai, sweep wick upar close wapas neeche — sweep se Level 2 nahi badalta,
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
   [-72,-50,-76,-42,28],[-50,-64,-112,-42,34],[-64,-6,-70,2,34],[-6,34,-12,42,34],
   [34,72,26,80,34],[72,28,20,78,32],[28,88,22,96,34]];
  zone(X(17)-12,14,X(18)+24,44,'','#8b5cf6');               /* MSS ke baad retest area */
  line(X(1),32,X(4)+24,32,'#2563eb',[7,5]);                 /* pehla high, i4 break close */
  line(X(5),-34,X(8)+24,-34,'#2563eb',[7,5]);               /* doosra high, i8 break close = Level 2 confirm */
  line(X(9)-24,-78,X(13)+24,-78,'#06b6d4',[8,6]);           /* equal highs liquidity pool */
  line(X(7),18,X(18)+30,18,'#7c3aed',[7,5]);                /* confirm Level 2 (HL 18), origin i7 se */
  candles(data);
  volBars(data,[36,42,20,18,48,54,22,20,50,56,24,48,22,64,46,48,54,24,50],292);
  add.push({...base(),type:'trade',x1:X(17)-16,x2:X(18)+70,entry:y0+30,sl:y0+0,tp:y0+112,color:'#2563eb'});
  tag('SWEEP REVERSAL',x0-40,-172,'#0891b2');
  detail('SWEEP: wick pool ke upar, close wapas neeche',X(9)-40,-172,'#0891b2',X(13),-112);
  tagSide('HL',X(3)-15,80,'below','#059669');
  tagSide('BOS',X(3)-34,32,'above','#2563eb');
  tagSide('BOS',X(8)-64,-34,'above','#2563eb');
  tag('Equal highs — liquidity pool',x0-40,-128,'#0891b2');
  tag('Level 2 \u2713',X(18)+38,6,'#7c3aed');
  tag('Retest — entry',X(17)-30,-24,'#7c3aed');
  const dY=292+72;
  detail('Level 2 confirm: retracement + high break close',x0-40,dY,'#7c3aed',X(7),18);
  detail('Qareebi pullback Level 2 nahi hota',x0+380,dY,'#0891b2',X(12),-50);
  detail('1st close Level 2 ke neeche — sirf watch',x0-40,dY+36,'#d97706',X(15),34);
  detail('MSS confirm — 2nd close bhi Level 2 ke neeche',x0+380,dY+36,'#7c3aed',X(16),72);
  detail('Entry MSS ke baad retest, SL sweep high upar',x0-40,dY+72,'#7c3aed',X(17),28);
  detail('Volume: sweep candle par sab se zyada, retest par kam',x0+380,dY+72,'#64748b',X(13),292-64);
 }
 else if(name==='Accumulation'||name==='Distribution'){dx=44;
  const dir=name==='Accumulation'?1:-1,acc=dir>0,col=acc?'#059669':'#dc2626';
  /* Wyckoff sahi tartib (Accumulation, y neeche barhta hai):
     Downtrend (i0-i2) -> PS (i3, girawat sust, lambi neeche wick = pehli buying)
     -> SC climactic action candle (i4, sab se bari bear climax candle, low =
        support 80, close andar). CLIMAX LINES: SC ke low se Support line aur
        SC ke high se dashed line nikalti hai — range ki haddain yahi candle
        deti hai.
     -> AR (i5, bari bull bounce, high = resistance -40; R line yahi se)
     -> Phase B range (i6-i13 chhoti candles R/S ke andar; ST i8 support ke
        qareeb retest, chhoti body = kam volume, support tootta nahi)
     -> Spring (i14, wick support ke neeche 104, close wapas andar 30)
     -> Test (i15, higher low 68, chhoti body = kam volume par supply khatam)
     -> SOS (i16, bari bull, close resistance ke paar -62)
     -> LPS (i17, pullback ka low -42 resistance ke qareeb upar hold, close -48)
     -> Markup (i18-i19 uptrend).
     Distribution exact mirror hai: Uptrend -> PSY -> BC climactic candle
     (high = resistance, climax lines wahi se) -> AR (low = support)
     -> Phase B (ST resistance ke qareeb) -> UTAD (wick resistance ke upar,
     close andar) -> Test (lower high) -> SOW (close support ke neeche)
     -> LPSY (high support ke qareeb neeche reject) -> Markdown.
     R hamesha upar wali line, S hamesha neeche wali — mirror me bhi.
     DETAIL (Rayyan screenshot fix): title aur pehle-trend label volume se
     door upar lane me; UTAD/Test, SOW/LPSY labels alag unchai par stagger,
     takrate nahi; har phase ki wajah neeche detail lane me arrow ke saath. */
  const bx=x0-52,BX=i=>bx+i*dx;
  const data=[[-176,-132,-184,-124,30],[-132,-94,-140,-86,30],[-94,-108,-116,-88,26],
   [-108,-72,-114,-40,30],[-72,42,-80,80,34],[42,-26,-40,50,32],[-26,8,-32,16,28],
   [8,40,2,58,28],[40,56,34,74,26],[56,28,20,64,28],[28,-2,-30,36,28],
   [-2,30,-10,40,28],[30,10,2,38,26],[10,42,4,54,28],[42,30,24,104,30],
   [30,44,24,68,26],[44,-62,-72,52,34],[-62,-48,-68,-42,26],[-48,-96,-104,-40,32],
   [-96,-130,-138,-88,30]];
  const topY=acc?-40:-80,botY=acc?80:40;    /* R = topY, S = botY, dono templates me */
  const zx1=BX(4)-28,zx2=BX(15)+24;
  zone(zx1,topY,zx2,botY,'',acc?'#06b6d4':'#f59e0b');
  /* R/S lines apni ORIGIN candle se shuru:
     Accumulation: R = AR high (i5), S = SC climax low (i4).
     Distribution: R = BC climax high (i4), S = AR low (i5).
     Breakout wali line LPS/LPSY retest tak lambi, doosri box ke aakhir tak. */
  if(acc){line(BX(5),topY,BX(17)+26,topY,'#94a3b8',[7,5]);
          line(BX(4),botY,zx2,botY,'#94a3b8',[7,5]);}
  else{line(BX(4),topY,zx2,topY,'#94a3b8',[7,5]);
       line(BX(5),botY,BX(17)+26,botY,'#94a3b8',[7,5]);}
  /* Climactic action candle ki doosri line: SC high / BC low se dashed,
     taake climax candle ki poori range aur us se bani haddain saaf dikhen. */
  line(BX(4),acc?-80:80,BX(9),acc?-80:80,col,[3,5]);
  mirror(data,dir).forEach((v,i)=>candle(i,...v));
  /* candle() X(i) use karta hai, is liye candles ko bx par shift karo */
  add.forEach(it=>{if(it.type==='candle')it.x+=bx-x0});
  /* Volume: SC/BC climax sab se zyada, Phase B kam, Spring/UTAD + Test kam,
     SOS/SOW barhta hua, LPS/LPSY kam, Markup/Markdown zyada.
     Baseline candles se bohat neeche hai taake labels volume par na charhen. */
  const volBase=acc?300:330;
  volBars(mirror(data,dir),[40,44,28,34,66,52,24,20,24,22,26,20,18,22,28,14,56,22,48,54],volBase,bx-x0);
  tag('R',zx1-72,topY+2,'#64748b');
  tag('S',zx1-72,botY+2,'#64748b');
  /* Title + pehle trend ka label upar lane me (volume se door).
     Accumulation candles top -184, Distribution top -104 (UTAD wick). */
  const titleY=acc?-238:-176;
  tag(acc?'ACCUMULATION':'DISTRIBUTION',bx-10,titleY,col);
  detail(acc?'Downtrend → range → Markup'
            :'Uptrend → range → Markdown',
   bx+230,titleY,col,BX(1),dir*-140);
  detail(acc?'Phase A: PS → SC climax → AR → ST'
            :'Phase A: PSY → BC climax → AR → ST',
   bx+500,titleY,col,BX(4),acc?80:-80);
  /* Phase short labels: accumulation-space me likhe, mirror me box समेत
     ulta hote hain (dir<0 par baseline +14 adjust). Har label candle body
     se bahar aur doosre label se alag unchai par hai. */
  const lab=(t,x,accY,c)=>tag(t,x,dir>0?accY:-accY+14,c||col);
  lab(acc?'PS':'PSY',BX(3)-16,-18);
  lab(acc?'SC climax':'BC climax',BX(4)-34,118);
  lab('AR',BX(5)-2,-58);
  lab('ST',BX(8)-14,112);
  lab(acc?'Spring':'UTAD',BX(14)-34,142);
  lab('Test',BX(15)-21,104);
  lab(acc?'SOS':'SOW',BX(16)-19,-90);
  lab(acc?'LPS':'LPSY',BX(17)-19,-124);
  lab(acc?'Markup':'Markdown',BX(19)-44,-156);
  /* Phase B title range ke bahar wali taraf (Acc upar, Dist neeche) */
  tag((acc?'Accumulation':'Distribution')+' (Phase B)',BX(9)-86,acc?-66:88,col);
  arrow(BX(9)+22,acc?-58:80,BX(9)+22,acc?-42:56,col);
  /* Neeche detail lane: har phase ki wajah, arrow asal candle tak */
  const dY=volBase+72;
  if(acc){
   detail('SC climax: low se Support, volume sab se zyada',bx-10,dY,col,BX(4),80);
   detail('AR bounce ke high se Resistance line banti hai',bx+450,dY,col,BX(5),-40);
   detail('Phase B: ST support qareeb, supply absorb hoti hai',bx-10,dY+36,col,BX(8),74);
   detail('Spring: wick Support ke neeche, close wapas andar',bx+450,dY+36,col,BX(14),104);
   detail('Test: higher low, kam volume = supply khatam',bx-10,dY+72,col,BX(15),68);
   detail('SOS: Resistance paar close, LPS retest hold = Markup',bx+450,dY+72,col,BX(16),-62);
  }else{
   detail('BC climax: high se Resistance, volume sab se zyada',bx-10,dY,col,BX(4),-80);
   detail('AR girawat ke low se Support line banti hai',bx+450,dY,col,BX(5),40);
   detail('Phase B: ST resistance qareeb, demand absorb hoti hai',bx-10,dY+36,col,BX(8),-74);
   detail('UTAD: wick Resistance ke upar, close wapas andar',bx+450,dY+36,col,BX(14),-104);
   detail('Test: lower high, kam volume = demand khatam',bx-10,dY+72,col,BX(15),-68);
   detail('SOW: Support ke neeche close, LPSY retest reject = Markdown',bx+450,dY+72,col,BX(16),62);
  }
 }
 items.push(...add);selectedIds.clear();lastSelSig='';setTool('select');save();schedule();
 hint.textContent=name+' template lag gaya. Ab apne hisaab se drag karke badlo.';}


/* ---------- 🩺 Self Test — templates geometry + overlap + system check ----------
   Board ka maujooda haal save karke har template chalata hai, phir wapas
   waisa hi kar deta hai. Koi cheez kharab nahi hoti. */
function runSelfTest(){
 const checks=[];const ok=(name,cond,detail)=>checks.push({name,pass:!!cond,detail:detail||''});
 const savedItems=items,savedUndo=undoStack.slice(),savedRedo=redoStack.slice(),
  savedSel=new Set(selectedIds),savedTool=tool,savedWaveNext=waveNext,savedSeries=curWaveSeries,
  savedZoneSel=zoneSel.value;
 /* Tag ka takreeban box (font 17 ya detail 13) overlap check ke liye */
 const tagBox=t=>{const fs=t.fs||17,w=(t.text||'').length*fs*.62+14;
  return{x1:t.x-7,y1:t.y-fs-4,x2:t.x-7+w,y2:t.y+7}};
 const overlap=(a,b)=>a.x1<b.x2-2&&b.x1<a.x2-2&&a.y1<b.y2-2&&b.y1<a.y2-2;
 try{
  const names=['Uptrend','Downtrend','Uptrend+MSS','Downtrend+MSS','Range','Sweep Reversal','Accumulation','Distribution'];
  names.forEach(name=>{
   items=[];page().items=items;template(name);
   const candles=items.filter(i=>i.type==='candle'),vols=items.filter(i=>i.type==='volbar'),
    tags=items.filter(i=>i.type==='tag'),
    texts=tags.map(i=>i.text||'');
   ok(name+': candles',candles.length>=10,candles.length+' candles');
   ok(name+': volume har candle ke neeche',vols.length===candles.length,vols.length+' volbars');
   if(name==='Uptrend'||name==='Downtrend')
    ok(name+': MSS nahi (jitna naam sirf utna)',!texts.some(t=>t.includes('MSS')));
   if(name.includes('+MSS')||name==='Sweep Reversal')
    ok(name+': MSS confirm label',texts.some(t=>t.includes('MSS confirm')));
   if(name==='Uptrend')ok('Uptrend: 3 HH + 2 HL',
    texts.filter(t=>t==='HH').length===3&&texts.filter(t=>t==='HL').length===2);
   if(name==='Downtrend')ok('Downtrend: 3 LL + 2 LH',
    texts.filter(t=>t==='LL').length===3&&texts.filter(t=>t==='LH').length===2);
   if(name==='Range')ok('Range: Supply + Demand zones',
    items.some(i=>i.type==='zone'&&i.label==='Supply')&&items.some(i=>i.type==='zone'&&i.label==='Demand'));
   if(name==='Accumulation')ok('Accumulation: SC climax + Spring + SOS + LPS',
    ['SC climax','Spring','SOS','LPS'].every(t=>texts.includes(t)));
   if(name==='Distribution')ok('Distribution: BC climax + UTAD + SOW + LPSY',
    ['BC climax','UTAD','SOW','LPSY'].every(t=>texts.includes(t)));
   /* Detail labels: har template me wajah wali chhoti lines honi chahiye */
   ok(name+': detail labels maujood',tags.filter(t=>t.fs===13).length>=4,
    tags.filter(t=>t.fs===13).length+' detail');
   if(name==='Accumulation'||name==='Distribution')
    ok(name+': climax candle ki line + detail',
     texts.some(t=>t.includes('climax:'))&&
     items.filter(i=>i.type==='line').length>=3);
   /* Geometry: har candle ki high body se upar, low body se neeche */
   ok(name+': candle geometry sahi',candles.every(cn=>{const m=candleM(cn);
    return m.highY<=m.bodyTop&&m.lowY>=m.bodyBottom&&m.bodyBottom>m.bodyTop}));
   /* Overlap: koi label doosre label, candle body ya volume bar par na charhe */
   let tagTag=0,tagCandle=0,tagVol=0;
   const boxes=tags.map(tagBox);
   boxes.forEach((b,i)=>{boxes.forEach((o,j)=>{if(j>i&&overlap(b,o))tagTag++});
    candles.forEach(cn=>{const m=candleM(cn);
     if(overlap(b,{x1:m.x-m.width/2,y1:m.bodyTop,x2:m.x+m.width/2,y2:m.bodyBottom}))tagCandle++});
    vols.forEach(v=>{if(overlap(b,{x1:v.x-v.width/2,y1:v.y-v.h,x2:v.x+v.width/2,y2:v.y}))tagVol++});});
   ok(name+': labels overlap nahi',tagTag===0&&tagCandle===0&&tagVol===0,
    'tag-tag '+tagTag+', tag-candle '+tagCandle+', tag-volume '+tagVol);
  });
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
  ok('Version badge screen par',!!$('appVersion')&&
   $('appVersion').textContent==='v'+APP_VERSION);
  ok('Cache no-store meta maujood',
   !!document.querySelector('meta[http-equiv="Cache-Control"]'));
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
 }catch(e){
  ok('Self test chala',false,String(e&&e.message||e));
  logEvent('error','self_test_crash',String(e&&e.message||e));
 }finally{
  items=savedItems;page().items=items;undoStack=savedUndo;redoStack=savedRedo;
  selectedIds=savedSel;lastSelSig='';setTool(savedTool);
  waveNext=savedWaveNext;curWaveSeries=savedSeries;zoneSel.value=savedZoneSel;save();schedule();
 }
 const passed=checks.filter(c=>c.pass).length,failed=checks.filter(c=>!c.pass);
 logEvent(failed.length?'warn':'info','self_test',passed+'/'+checks.length+' PASS'+
  (failed.length?' — FAIL: '+failed.map(c=>c.name).join('; '):''));
 hint.textContent='🩺 Self Test: '+passed+'/'+checks.length+' PASS'+
  (failed.length?' — '+failed.length+' FAIL, Log panel dekho':' ✔ sab sahi hai');
 showLogPanel();
 return{passed,total:checks.length,failed:failed.map(c=>c.name)}}
