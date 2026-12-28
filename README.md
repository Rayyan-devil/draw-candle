# 📈 Trading Whiteboard Pro — Project Folder

Ye wahi Trading Whiteboard Pro hai, lekin ab **poora folder** hai:
HTML ka code HTML file me, CSS ka code CSS file me, JS ka code JS files me.
Koi feature nahi toota — 25 templates, volume bars, Fib settings, Self Test,
autosave backup, sab waisa hi hai.

- **🎯 Entry PDRA RIGHT, SL PDRA LEFT (v20261228.1):** Rayyan
  rule — trade Level 1/2 par leni hai to un levels ke RIGHT
  side par dekho, SL waghera rakhna hai to level ke LEFT side
  par. Auto Detect me entry PDRA sirf level origin candle ke
  baad bana (right samne test area) dikhega, label
  `LVL1/LVL2 samne RIGHT entry`; SL PDRA sirf level se pehle
  bana peeche wala (buy me level ke neeche, sell me upar),
  label `LVL1/LVL2 SL left`, halka dashed. Left wala entry
  nahi banega, right wala SL nahi. MT5 bot v3.49 me bhi yahi
  marking rule hai, entry gate waisa hi.
- **🏷️ Impulse BOS sirf BOS (v20261227.10):** impulse chal rahi
  ho, ek sell/buy candle bane lekin retracement confirm na ho
  aur agli candle high/low ke paar CLOSE kar de to Auto Detect
  sirf **BOS** lagayega — us ek opposite candle se **HL/LH,
  naya Level 2 ya naya PDRA nahi** banega. Purana confirm
  Level 2 ho to wahi latest confirm wala rahega. Retracement
  confirm (engulfing / doosari opposite candle pehli ke
  extreme paar close) ho tab hi HL/LH + Level 2 + PDRA.
  MT5 bot v3.48 me bhi yahi rule hai.
- **🎯 PDRA sirf Level 1/2 ke saamne (v20261227.9):** Auto Detect
  me FVG har jagah nahi dikhega. Jo PDRA (FVG/OB/Supply/Demand)
  Level 1 ya Level 2 ke saamne hai sirf wahi dikhega, har level
  ke liye ek sab se qareebi, label me LVL1/LVL2 samne likha
  ayega. Baaki FVG/zone gayab, mitigated PDRA bhi gayab, Level
  1/2 na ho to koi PDRA nahi. MT5 bot v3.47 me bhi yahi rule.
- **🤖 Auto Detect AI marking (v20261227.8, default OFF):**
  upar 🤖 Auto Detect button ON karo to candle draw karte hi
  har candle par khud marking lagegi jaisa MT5 bot dekhta hai:
  BOS line+label, HH/HL/LH/LL sirf confirm par (retracement +
  CLOSE break, wick saboot nahi), latest Level 2, pehli close
  paar = Watch, dusari close = MSS ✓, bara move + LH ke baad
  1 close = ChoCH + wave 0-5, Sweep, Liquidity Pool, FVG, OB,
  Supply/Demand zone, trendline, MSS ke baad Est. Retest.
  Supply/Demand 2-4 chhoti base candles + displacement se
  banta hai (ek opposite candle OB hi rahegi), box origin
  base se lamba right tak, label box ke andar saaf right par.
  Price zone test kare to halka, far side ke paar CLOSE ho
  jaye to mitigated bohat halka dashed. Marks alag layer hain —
  items/save me nahi jate, user drawing kabhi nahi mit ti,
  OFF par saaf. Candle badlo/drag karo to marking real time
  update hoti hai.
- **🏷️ Level 2 latest wala (v20261227.6):** jo latest wala
  Level 2 hoga wahi lena hai (Rayyan pic 1/2) — Deep leg ke
  baad naya HL/LH confirm ho jaye to Level 2 line purane
  HL/LH par lambi nahi rahegi, latest confirm HL/LH candle
  se shuru hokar aakhri hisse tak chhoti rahegi. MSS/Watch
  arrows bhi latest line / pehli close wali candle ko point
  karte hain. Rule saare MSS templates (+MSS aur Sweep) par
  hai: Level 2 hamesha sab se latest confirm HL/LH se.
  Self Test me latest Level 2 audit bhi hai.
- **🏷️ Doosra/teesra BOS + HL confirm lazmi (v20261227.5):**
  Uptrend+MSS Ex4 Deep me sell ki doosri candle pehli candle ke
  neeche CLOSE kare to retracement confirm, phir HH ke paar
  CLOSE ho to HL confirm aur BOS confirm (Rayyan pic 1/2) — ab
  MSS me doosra BOS bhi line par hai, Deep Ex4 me teesra BOS +
  teesra HL bhi (Downtrend mirror me teesra LH), Sweep me bhi
  doosra BOS. Level 2 / MSS / Watch labels arrow ke saath saaf
  jagah par hain. Rule saare templates/examples par hai: jahan
  retracement + close break ho wahan BOS lazmi, jahan na ho
  wahan label nahi. Self Test me missing BOS audit bhi hai.
- **🚫 MSS Ex2 ka jhoota pehla HH/HL bhi gayab (v20261227.4):**
  Uptrend+MSS Ex2 Tez me pehla HH/HL retracement se pehle tha
  (Rayyan pic 1/2) — retracement mukammal honay se pehle naya
  extreme ban gaya, impulse pehle high ke paar CLOSE na kar saki
  aur doosra pullback aa gaya, is liye baad wala break pehle
  swing ko confirm nahi karta. Ab Uptrend+MSS Ex2 me sirf
  confirm wala 2 HH + 1 HL hai, Downtrend+MSS mirror me 2 LL +
  1 LH. Saare MSS/ChoCH examples dobara audit kiye — ChoCH
  walay pehle se sahi thay, Slow/Deep ke asal labels nahi gaye.
  Self Test me MSS Ex2 ke sakht checks bhi hain.
- **🚫 Jhoota HH/HL/LH/LL label gayab (v20261227.3):** Uptrend
  Ex2 Tez ka pehla HH/HL confirm hi nahi hua tha (Rayyan pic 1/2)
  — ab sirf confirm wala HH/HL hai. Rule har template/example
  par hai: swing label sirf tab jab retracement ke baad CLOSE
  break se confirm ho, warna label gayab. Saare 25 templates ke
  saare examples audit kiye — 8 jhoote swing labels hataye
  (Uptrend/Downtrend Ex2 aur Uptrend/Downtrend+ChoCH Ex2 ke
  pehle pair). Self Test me is ka sakht audit check bhi hai.
- **🚫 Jhoota BOS/ChoCH/MSS label gayab (v20261227.2):** Uptrend
  Ex2 Tez ka pehla BOS tha hi nahi (Rayyan pic 1/2) — ab sirf
  doosra BOS line par hai. Rule har template/example par hai:
  label sirf tab jab us ki line ke hisse ke andar asal saboot
  ho — origin swing ke baad kam az kam 2 candles line ke andar
  (retracement tartib), phir BOS/ChoCH 1 candle CLOSE paar,
  MSS 2 closes paar. Saboot na ho to label aur line dono gayab.
  Self Test me is ka sakht audit check bhi hai.
- **🏷️ BOS/ChoCH/MSS marking line par (v20261227.1):** BOS label
  dashed line ke upar saaf line par hai (Rayyan pic 2), pehle line
  ke neeche candle ke saath chipka tha. ChoCH aur MSS labels bhi
  apni line ke bilkul paas break wali taraf saaf jagah par hain —
  saare templates aur saare examples (Tez/Slow/Deep/Mirror) me
  snap hokar candle/tag par charhe baghair. Self Test me is ka
  sakht audit check bhi hai.
- **📱 PWA / Offline (v20261226.16):** GitHub Pages wala version app ki
  tarah install hota hai (manifest + icons + service worker,
  network-first: online naya code, offline aakhri cache).
  Architecture ka faisla `docs/ARCHITECTURE.md` me hai — React
  canvas ke liye nahi, Rust/WASM bhari hisaab ke liye jab need
  bane, TypeScript types `js/types.d.ts` me bina build ke.

## Folder structure

```
project/
├── index.html          ← sirf HTML structure (koi <style> / inline script nahi)
├── css/
│   └── style.css       ← saari styling (dark/light, toolbar, panels, responsive)
├── js/
│   ├── storage.js      ← save/load, autosave do backup slots, error log, undo/redo
│   ├── templates.js    ← 25 templates + 🩺 Self Test (geometry check)
│   ├── tools.js        ← tools ki list/hints, Fib setting panel, align/layer/lock,
│   │                     copy/paste, wave 0-5 line connect
│   └── app.js          ← asal app: state, toolbar banana, canvas draw,
│                         pointer/touch, pages, search, export, keyboard, start
└── README.md           ← ye file
```

JS files **classic scripts** hain (ES module nahi) aur `index.html` me
isi order me load hoti hain: `storage.js → templates.js → tools.js → app.js`.
Module hota to `file://` par CORS ki wajah se browser band kar deta —
classic script ki wajah se double-click par bhi chal jata hai.

## Chalane ka tareeqa

### Tareeqa 1 — Double-click (sab se asaan)
`index.html` par double-click karo. Browser me board khul jayega.
**Poora folder saath rakho** — sirf `index.html` akela copy karoge to
CSS/JS nahi milega aur board khaali ayega.

### Tareeqa 2 — Local server (behtar, asal website jaisa)
Folder ke andar terminal / command prompt kholo aur chalao:

```
python -m http.server 8000
```

Phir browser me kholo: `http://localhost:8000`
Band karne ke liye terminal me `Ctrl+C`.

VS Code use karte ho to **Live Server** extension se bhi `index.html`
par right-click → "Open with Live Server" chal jayega.

> **Note:** Autosave browser ke localStorage me hota hai aur har
> address ka save alag hota hai — `file://` par banaya board
> `localhost` par nahi dikhega aur ulta bhi. Ek hi tareeqa pakad lo.
> Board doosri jagah le jana ho to **⬇ JSON** se save karke
> **⬆ Load** se wahan khol lo.

## Features (sab barqarar)

- Candles (bull/bear, wick/body handles), trendline, level, zone OB/FVG/Supply/Demand/Zone/None (None = box par koi label nahi; purana selected zone None karne se label hat jata hai),
  arrow, pen, text, BOS/ChoCH/MSS labels, liquidity pool, wave 0→1→2→3→4→5 line (0 origin se shuru)
- **Fib + Trend Fib (A-B-C)** — ⚙ Fib Setting panel: har level checkbox
  show/hide, number apna likho (1.618 ki jagah 1.620), rang, add/delete
- **25 templates:** Uptrend, Downtrend, Uptrend+MSS, Downtrend+MSS, Range,
  Sweep Reversal, Accumulation, Distribution, ChoCH Reversal, ChoCH,
  Uptrend+ChoCH, Downtrend+ChoCH, Double Top,
  Double Bottom, Head and Shoulders, Inverse Head and Shoulders,
  Triangle Ascending, Triangle Descending, Flag, Pennant,
  Order Block Entry, FVG Entry, Liquidity Grab+FVG, Premium Discount,
  Kill Zone Session — har ek **detail ke saath** (entry naam wale
  templates me Entry/SL/TP RR ke saath)
  (har phase ka label apni candle par, neeche wajah wali lines arrow ke
  saath, SC/BC climax candle ki origin lines se Resistance/Support,
  labels overlap nahi karte) aur neeche **volume bars**.
  Har template ke **2-4 examples** hain (minimum 2, max 5): Template menu
  me template par hover (mobile par click/tap) karne se side submenu
  khulta hai — **Ex 1, Ex 2, Ex 3 (har example asal different structure: mirror / tez merge / slow extra candles / deep extra test leg)…** naam ke saath (maslan Bull Flag /
  Bear Flag, bullish OB buy / bearish OB sell, equal highs sweep /
  equal lows sweep, tez impulse / slow grind / deep wick).
  **Accumulation/Distribution** ke chaar examples naam wale asal type
  hain: **Ex 1 Bara AR, Ex 2 climactic low/high break karke wapas
  andar, Ex 3 AR ke test par Buy/Sell, Ex 4 climactic candle (SC/BC
  Close line) ke test par Buy/Sell** — har ek ki candle tartib alag,
  climax candle ki chaar teal lines High/Open/Close/Low har example me,
  volume climax par sab se zyada. Buy/Sell label + confirmation candle
  se dikhta hai, trade box nahi lagta (ye entry template nahi hai)
  (📊 Volume ON/OFF button)
- Entry/SL/TP RR calculator, 📏 Measure pips/%, ✂ Crop screenshot
- Undo/redo, multi-select, align, layer, lock, copy/paste, right-click menu
- **ChoCH templates real bara move:** ChoCH, Uptrend+ChoCH, Downtrend+ChoCH aur
  ChoCH Reversal me bari impulse candles, wave (0)-(5) bracket points neeli
  line ke saath, OB/HL lambi line, ChoCH line confirm swing (3) se, line ke
  paar CLOSE par ChoCH (wick nahi), phir retest aur LL/HH. Examples asal
  different type hain (mirror / tez / slow / deep test leg).
  ChoCH/HL labels candle, OB/ChoCH lines aur wave (0)-(5) se saaf
  jagah par hain — koi label wave (5) ko nahi dhakta
- **⇄ Reverse (Buy ↔ Sell)** — select karke right-click → Reverse (ya neeche
  Align panel ka Reverse button): buy setup sell me convert, sell setup buy
  me. Candles bull↔bear, zone rang/label ulta (Supply↔Demand), trendline/
  arrow/level/Fib direction ulta, trade LONG↔SHORT RR wahi, labels
  HH↔LL jaisay ultay. Poora group ek saath ulta hota hai, volume bars
  neeche hi rehte hain sirf rang ulta. Dobara Reverse = wapas asal.
  Locked cheez reverse nahi hoti, pehle unlock karo
- Pages/slides tabs, ▶ Presentation mode, Ctrl+K tool search, theme dropdown (Light/Dark/System, default System — device theme auto + live change),
  grid, 🧲 snap magnet, Compact toolbar, mobile touch + pinch zoom
- Export: PNG, 🖼 WebP, JSON save/load, image import (compress hokar lagti hai)
- **Khaali board par welcome** (Excalidraw jaisi) — beech me Trading
  Whiteboard naam, browser-save/JSON note, 📂 Open (`Ctrl+O`), ❓ Help
  aur 📐 Template chuno (toolbar ki taraf arrow ishara). Kuch draw
  karte hi ghayab, board khaali karne par wapas, dark/light dono me.
- **Autosave do backup slots me** — ek kharab ho to doosra load ho jata hai
- **📈 TV Chart mode (v20261226.10, default ON):** TradingView jaisa
  chart — crosshair dashed horizontal/vertical lines mouse ke saath,
  right price scale par crosshair price label, neeche time scale
  (har candle slot = 5m, slot 0 = 09:00), har candle ka apna slot
  area (52 units = body 30 + gap 22, agli candle ek slot baad, nayi
  candle slot par snap). Wheel = cursor par smooth zoom,
  Shift+wheel = left/right scroll. **🎯 Position tool advance:**
  entry se upar drag = LONG Target, neeche drag = SHORT Target;
  Target/Entry/Stop right handles alag drag; box me Stop/Target
  price + amount, Qty (lot, gold 1 lot = 100 oz) aur RR real time.
  Tartib drag se nahi toot ti (LONG me Target upar, Stop neeche).
  TV Chart OFF karne par purana saaf whiteboard wapas
- **🎯 Position TP/SL real-time marking (v20261226.11):** position
  select ho, ban rahi ho ya Target/Entry/Stop handle drag ho raha
  ho to TP (hari), Entry (neeli) aur SL (laal) dashed marking line
  poori chart width par ati hai. Right price scale par usi rang ka
  price label aur scale se pehle amount/RR label hota hai; drag ke
  har frame me price, amount aur RR live badalta hai. Jo handle
  drag ho raha ho us ki line moti/active hoti hai, crosshair halki
  grey rehti hai taake dono alag pehchane jayen. TV Chart aur Price
  Scale dono OFF hon to idle board saaf rehta hai, lekin drag ke
  doran marking phir bhi ati hai
- **🎯 Position dark chase shade (v20261226.12):** position select
  ya drag ho to box ke andar **aakhri candle ke close tak dark
  shade** bharta hai — profit par **dark green**, loss par **dark
  red**, saath Close chase amount label. TP/SL jitna barhao, dark
  hissa close ko chase karke wahi rukta hai aur aage halka rang
  rehta hai; box chaura karne par agli candle ka close chase hota hai
- **🎯 Position marking normal bhi (v20261226.13):** har position
  par bina select kiye bhi dark chase shade, TP/Entry/SL dashed
  lines, right price labels aur amount/RR labels hamesha dikhte
  hain. Select karne par sirf handles/outline extra ate hain.
  PNG/WebP/Crop/Selected PNG export me bhi position labels aur
  dark chase ate hain
- **🎯 Position Setting (v20261226.14):** position par
  **double-click** karo (ya right-click / Align panel / Ctrl+K se
  **🎯 Position Setting**) to setting khulti hai — **TP, Entry aur
  SL ki custom price aur lot size** apne hisaab se rakho, LONG/SHORT
  bhi badlo (TP/SL mirror ho jayenge). **Profit, loss aur RR likhte
  hi live** hisaab ata hai (gold 1 lot = 100 oz). Galat tartib ho
  (LONG me TP > Entry > SL nahi, SHORT me TP < Entry < SL nahi) to
  **warning ati hai aur Save band** rehta hai — galat position save
  nahi hoti. Save par ek Undo step banta hai, Cancel par kuch nahi
  badalta, locked position ki setting nahi khulti. Andar wala
  **bold dark rang hisse ke mutabiq** hai — green (TP) hisse me
  bold green, red (SL) hisse me bold red
- **🎯 Position chase sirf box ke andar (v20261226.15):** TradingView
  long/short position research ke mutabiq dark chase/Open-Closed PnL
  sirf box area ke **andar wali candles** se banta hai — bahar wali
  candle qareeb ho tab bhi chase nahi hoti, box resize karne par
  andar wali candles badal jati hain. Pehle Entry hit hona lazmi hai;
  TP ya SL hit ho jaye to **Closed PnL** wahi ruk jata hai, warna
  aakhri andar wali candle ke close par **Open PnL** dikhta hai
- **Naye features (v20261226.9):** ⏭ **Auto Next** (Candle Pen ki agli
  candle dashed Next nishan wali jagah se khud shuru), 📸 **Selected PNG**
  (sirf select ki hui cheezon ki tasveer), ▶ **Step Play** (template/board
  candle ek ek karke — Play/Pause, Prev, Next, Esc band), ◧ **Split
  Compare** (right side doosra page, warna Reverse mirror — buy/sell side
  by side, editing left board par), 💲 **Price Scale** (right dollar
  scale; Base $ + $/unit set karo, ⚓ Anchor center ko base banata hai,
  candle select karne par O/H/L/C dollar hisaab), ⭐ **Mere Templates**
  (poora board ya sirf selected naam se save, apply, delete — browser me
  save rehte hain), 🔗 **Share Link** (poora board URL ke `#board=` hisse
  me encode hokar copy; **hadd:** bara board/image/voice ho to link bohat
  lamba ho sakta hai aur kuch apps kaat sakti hain — wahan JSON behtar
  hai), 🎙 **Voice Note** (mic permission se record, board par pill,
  double-click/right-click play-pause, Delete se hatao; max 2 minute)
- **🩺 Self Test** button templates ki geometry + label overlap check chalata hai (903 checks — saare templates ke saare examples समेत, Accumulation/Distribution ke chaar type ki geometry समेत),
  **📜 Log** me structured error log dikhta hai

## Security (CSP)

`index.html` me Content-Security-Policy lagi hai: script/style sirf isi
folder se (`'self'` local server ke liye, `file:` double-click ke liye),
`connect-src 'none'` — koi network call nahi, koi external link/library
nahi, koi API key nahi. Internet ke baghair chalti hai.

## Ek file wali version

Purani ek-file version `TradingWhiteboardPro.html` is folder se bahar
waisi hi rakhi hai — kisi ko ek hi file bhejni ho to wo bhej do,
kaam karna ho to ye folder wala project behtar hai (code saaf, alag alag).

## Cache / naya version (hard refresh nahi chahiye)

**Maujooda version: v20261228.1** — ye number board par neeche left
zoom bar me bhi dikhta hai.

User ko hard refresh (Ctrl+F5) karne ki zaroorat nahi. Sirf refresh
karo ya site band karke dobara kholo, naya code khud load hoga:

- `index.html` me saare CSS/JS links par version query hai
  (`css/style.css?v=20261226.15`, `js/app.js?v=20261226.15` waghera) —
  version badalte hi browser purana cached CSS/JS nahi uthata.
- `index.html` me `Cache-Control: no-cache, no-store` meta lines aur
  `app-version` meta hai.
- Purana service worker ho to code khud use unregister kar deta hai
  aur apni (whiteboard wali) cache saaf kar deta hai. Back/forward
  cache se purana code wapas aye to page khud fresh load ho jata hai.
- Agar kabhi purana/naya code mix load ho jaye to page ek dafa
  `?v=<version>` ke saath khud fresh load ho jata hai (loop nahi banta).

**Saaf hadd:** agar browser ne purana `index.html` hi cache kar rakha
hai to naya code pehli dafa khud nahi aa sakta — us ek dafa ke liye
hard refresh ya naya link (`?v=...` wala) chahiye hoga. Ek dafa naya
index mil jaye to us ke baad ke saare updates bina hard refresh ke
fresh ayenge. GitHub Pages ke server headers hamare control me nahi,
is liye asal bharosa version query par hai, meta lines sirf madad hain.

### Har update par lazmi checklist (version badlo)

Naya code push karne se pehle version number badlo, warna browser
purana CSS/JS cache se utha sakta hai. Ek hi naya number in sab
jagah rakho:

1. `index.html` — `app-version` meta, neeche wala version badge,
   aur saare CSS/JS `?v=` links
2. `js/storage.js` — `APP_VERSION`
3. Ek-file wali `TradingWhiteboardPro.html` — wahi meta, badge aur
   `APP_VERSION`
4. Is README me upar wala version number

🩺 Self Test ye check bhi chalata hai ke meta, badge aur saare
`?v=` links ek hi version par hain.
