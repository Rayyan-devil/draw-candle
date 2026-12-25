# 📈 Trading Whiteboard Pro — Project Folder

Ye wahi Trading Whiteboard Pro hai, lekin ab **poora folder** hai:
HTML ka code HTML file me, CSS ka code CSS file me, JS ka code JS files me.
Koi feature nahi toota — 8 templates, volume bars, Fib settings, Self Test,
autosave backup, sab waisa hi hai.

## Folder structure

```
project/
├── index.html          ← sirf HTML structure (koi <style> / inline script nahi)
├── css/
│   └── style.css       ← saari styling (dark/light, toolbar, panels, responsive)
├── js/
│   ├── storage.js      ← save/load, autosave do backup slots, error log, undo/redo
│   ├── templates.js    ← 8 templates + 🩺 Self Test (geometry check)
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
- **8 templates:** Uptrend, Downtrend, Uptrend+MSS, Downtrend+MSS, Range,
  Sweep Reversal, Accumulation, Distribution — har ek **detail ke saath**
  (har phase ka label apni candle par, neeche wajah wali lines arrow ke
  saath, SC/BC climax candle ki origin lines se Resistance/Support,
  labels overlap nahi karte) aur neeche **volume bars**
  (📊 Volume ON/OFF button)
- Entry/SL/TP RR calculator, 📏 Measure pips/%, ✂ Crop screenshot
- Undo/redo, multi-select, align, layer, lock, copy/paste, right-click menu
- Pages/slides tabs, ▶ Presentation mode, Ctrl+K tool search, dark/light,
  grid, 🧲 snap magnet, Compact toolbar, mobile touch + pinch zoom
- Export: PNG, 🖼 WebP, JSON save/load, image import (compress hokar lagti hai)
- **Autosave do backup slots me** — ek kharab ho to doosra load ho jata hai
- **🩺 Self Test** button templates ki geometry + label overlap check chalata hai (70 checks),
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
