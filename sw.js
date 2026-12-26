/* Trading Whiteboard Pro — PWA service worker (v20261226.16)
   Strategy: NETWORK-FIRST har cheez ke liye.
   - Online: hamesha naya code (Rayyan ko hard refresh na karna pare)
   - Offline: aakhri cache se board khul jata hai
   Cache ka naam version ke saath hai; naya version activate hote
   hi purani twb caches saaf ho jati hain. Sirf apni origin ki
   GET requests cache hoti hain, bahar ki koi cheez nahi. */
'use strict';
const VERSION='20261226.16';
const CACHE='twb-'+VERSION;
const CORE=['./','index.html','manifest.webmanifest',
 'css/style.css?v='+VERSION,
 'js/storage.js?v='+VERSION,'js/templates.js?v='+VERSION,
 'js/tools.js?v='+VERSION,'js/app.js?v='+VERSION,
 'icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE)
  .then(c=>Promise.allSettled(CORE.map(u=>c.add(u))))
  .then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys
   .filter(k=>k.startsWith('twb-')&&k!==CACHE)
   .map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 e.respondWith(fetch(req).then(res=>{
   if(res&&res.ok){const copy=res.clone();
    caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}
   return res;
  }).catch(async()=>{
   const hit=await caches.match(req,{ignoreSearch:false});
   if(hit)return hit;
   const loose=await caches.match(req,{ignoreSearch:true});
   if(loose)return loose;
   if(req.mode==='navigate'){
    const home=await caches.match('index.html')||
     await caches.match('./');
    if(home)return home}
   return new Response('Offline — board pehli dafa online kholo.',
    {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }))});
