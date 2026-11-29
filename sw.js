// Network-first: دايماً أحدث نسخة، ولو مفيش نت يفتح آخر نسخة محفوظة
const C='riders-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));
});
// لما المندوب يدوس على التنبيه: افتح التطبيق
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>'focus' in c);const u=(e.notification.data&&e.notification.data.url)||'/';if(u!=='/'&&w&&'navigate' in w)return w.navigate(u).then(c=>c&&c.focus());return w?w.focus():self.clients.openWindow(u);}));});
// Push (للمرحلة الجاية: التنبيه والتطبيق مقفول)
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch{d={title:'صيدليات خالد البدراوي',body:e.data&&e.data.text()};}const n=d.notification||d;e.waitUntil(self.registration.showNotification(n.title||'🚨 تنبيه',{body:n.body||'',icon:'icon-192.png',badge:'icon-192.png',vibrate:[600,200,600,200,600],requireInteraction:true,tag:n.tag||'late',renotify:true,data:{url:n.url||d.url||'/'}}));});
