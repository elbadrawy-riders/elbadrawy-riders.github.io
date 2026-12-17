// Network-first بحد أقصى 3 ثواني: لو النت بطيء أو مقطوع يفتح آخر نسخة محفوظة
const C='riders-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // 17 Dec 2026: مكتبات فايربيز/الخريطة/سوبابيز نسخها ثابتة — تتحفظ على الموبايل وتفتح فوراً من غير ما تتحمّل كل مرة
  if(e.request.method==='GET'&&/^https:\/\/(www\.gstatic\.com\/firebasejs\/|unpkg\.com\/leaflet@|cdn\.jsdelivr\.net\/npm\/@supabase\/)/.test(e.request.url)){
    e.respondWith(caches.open('riders-lib-v1').then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r;}))));return;}
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // 17 Dec 2026: لو النت بطيء ماستناش أكتر من 3 ثواني — افتح النسخة المحفوظة وحدّث في الخلفية
  e.respondWith((async()=>{const c=await caches.open(C);const old=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>null);
    if(!old){const r=await net;return r||Response.error();}
    const r=await Promise.race([net,new Promise(res=>setTimeout(()=>res(null),3000))]);
    return r||old;})());
});
// لما المندوب يدوس على التنبيه: افتح التطبيق
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>'focus' in c);const u=(e.notification.data&&e.notification.data.url)||'/';if(u!=='/'&&w&&'navigate' in w)return w.navigate(u).then(c=>c&&c.focus());return w?w.focus():self.clients.openWindow(u);}));});
// Push (للمرحلة الجاية: التنبيه والتطبيق مقفول)
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch{d={title:'صيدليات خالد البدراوي',body:e.data&&e.data.text()};}const n=d.notification||d;e.waitUntil(self.registration.showNotification(n.title||'🚨 تنبيه',{body:n.body||'',icon:'icon-192.png',badge:'icon-192.png',vibrate:[600,200,600,200,600],requireInteraction:true,tag:n.tag||'late',renotify:true,data:{url:n.url||d.url||'/'}}));});
