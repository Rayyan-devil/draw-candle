# Architecture — konsi language kahan, aur kyun

Maujooda version: v20261226.16

## Faisla (research ke baad)
- **Canvas engine: vanilla JS (jaisa hai).** Board ka asal kaam
  canvas par har frame drawing hai. React DOM/UI ke liye hai;
  canvas ko React state me dalna ulta slow karega. React tab
  sochenge jab bohat saari screens/forms/panels ban jayen —
  tab bhi sirf bahar ka UI, canvas engine waisa hi.
- **Rust/WASM: abhi nahi.** WASM tab faida deta hai jab ek hi
  call me bohat bhari hisaab ho (image filter, bara data).
  Yahan hisaab chhota hai (geometry, RR, Fib) aur har frame
  JS se baar baar call hogi — boundary cost faide se zyada.
  Agar kabhi bara backtest/indicator engine board me aya to
  wo hissa Rust/WASM ya Web Worker me jayega.
- **TypeScript: bina build ke.** `js/types.d.ts` me item/page
  ki shaklen likhi hain, editor galti pehle pakadta hai.
  Poora TS rewrite + bundler file:// single-file tor dega,
  is liye abhi nahi.
- **PWA (v20261226.16):** `manifest.webmanifest` + `sw.js`
  (network-first) + icons. GitHub Pages (HTTPS) par install
  + offline. Single HTML file me PWA nahi hota.
- **Performance:** dirty-flag render loop (sirf zaroorat par
  draw), screen se bahar items skip, DOM sirf badle tab likho,
  tab chhupa ho to draw band.

## Aage ka rasta (jab need bane)
1. Bara hisaab (backtest) -> Web Worker, phir zaroorat par WASM.
2. Bohat screens/accounts -> React sirf UI shell ke liye.
3. Server/sync -> pehle security (auth, rate limit), phir API.
