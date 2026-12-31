const C='spesa-5';
const CORE=["./", "index.html", "icon-chat.png", "manifest.json", "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-compat.js", "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&display=swap"];
const HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>{const p=c.add(new Request(u,{cache:'reload'}));return u.includes('fonts.')?p.catch(()=>{}):p}))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('spesa-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET'||(!own&&!HOSTS.includes(u.host)))return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:own,ignoreVary:true});
    const net=()=>fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!hit)return net();
    if(own)e.waitUntil(net().catch(()=>{}));
    return hit;
  }));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Liste della spesa',{body:d.body||'',icon:'icon-chat.png',data:d.go||null}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const go=e.notification.data;
    if(go){const c=await caches.open('nav-spesa');await c.put('target',new Response(JSON.stringify(Object.assign({t:Date.now()},go))))}
    const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    /* solo le finestre di questa app, non quelle di altre app sullo stesso sito */
    const w=all.find(x=>x.url.startsWith(self.registration.scope));
    if(w){w.postMessage('nav');return w.focus()}
    return self.clients.openWindow('./');
  })());
});
