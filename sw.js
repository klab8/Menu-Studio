'use strict';
// Scope-specific cache; never cache user menu data, requests to third parties, or other KLAB8 apps.
const SCOPE=new URL(self.registration.scope);
const PREFIX='klab8-menu-studio:'+SCOPE.href+':';
const CACHE=PREFIX+'2026-12-26-v3';
const paths=['index.html','manifest.webmanifest','manifest-menu-studio.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
const URLS=new Set(paths.map(p=>new URL(p,SCOPE).href));
const INDEX=new URL('index.html',SCOPE).href;
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([...URLS].map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 const clean=new URL(url);clean.search='';clean.hash='';
 if(req.mode==='navigate'&&(clean.href===SCOPE.href||clean.href===INDEX)){
   event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok&&res.type==='basic'){try{await cache.put(INDEX,res.clone())}catch{ }return res}return res}catch{const offline=await cache.match(INDEX);return offline||new Response('オフライン準備が完了していません。再接続してMenu Studioを開いてください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return;
 }
 if(!URLS.has(clean.href))return;
 if(clean.pathname.endsWith('.webmanifest')){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req,{cache:'reload'});if(res.ok){try{await cache.put(clean.href,res.clone())}catch{};return res}}catch{}return await cache.match(clean.href)||new Response('Manifest unavailable',{status:503})})());return;}
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(clean.href)||fetch(req)})());
});
