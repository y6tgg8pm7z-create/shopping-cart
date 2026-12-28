const C='spesa-1';
const CORE=["./", "index.html", "icon.png", "manifest.json", "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-compat.js", "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&display=swap"];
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
  e.waitUntil(self.registration.showNotification(d.title||'Liste della spesa',{body:d.body||'',icon:'icon.png'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')));
});
