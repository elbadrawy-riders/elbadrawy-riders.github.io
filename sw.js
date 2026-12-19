// خدمة التنبيهات بس
// 17 Dec 2026 (بموافقة د. خالد): رجوع للتحميل العادي من النت — مفيش حفظ نسخ على الموبايل، وبنمسح أي نسخ قديمة اتحفظت
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==LIB).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// 19 Dec 2026 (بموافقة د. خالد): مكتبات فايربيز والخريطة بس بتتحفظ على الموبايل (نسخها ثابتة ومابتتغيرش) — البرنامج نفسه بيفضل يتحمّل من النت بآخر تحديث
const LIB='riders-lib-v1';
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!/^https:\/\/(www\.gstatic\.com\/firebasejs\/10\.12\.2\/|unpkg\.com\/leaflet@1\.9\.4\/)/.test(e.request.url))return;
  e.respondWith(caches.open(LIB).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r;}))));
});
// لما المندوب يدوس على التنبيه: افتح التطبيق
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>'focus' in c);const u=(e.notification.data&&e.notification.data.url)||'/';if(u!=='/'&&w&&'navigate' in w)return w.navigate(u).then(c=>c&&c.focus());return w?w.focus():self.clients.openWindow(u);}));});
// Push (للمرحلة الجاية: التنبيه والتطبيق مقفول)
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch{d={title:'صيدليات خالد البدراوي',body:e.data&&e.data.text()};}const n=d.notification||d;e.waitUntil(self.registration.showNotification(n.title||'🚨 تنبيه',{body:n.body||'',icon:'icon-192.png',badge:'icon-192.png',vibrate:[600,200,600,200,600],requireInteraction:true,tag:n.tag||'late',renotify:true,data:{url:n.url||d.url||'/'}}));});
