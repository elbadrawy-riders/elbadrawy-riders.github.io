// يضيف الصلاحيات والأيقونة والتوقيع لمشروع الأندرويد بعد "cap add android"
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, 'android');
const man = path.join(A, 'app/src/main/AndroidManifest.xml');
let m = fs.readFileSync(man, 'utf8');
const perms = ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'CAMERA', 'POST_NOTIFICATIONS', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_LOCATION', 'WAKE_LOCK', 'VIBRATE']
  .filter(p => !m.includes(`android.permission.${p}"`)).map(p => `    <uses-permission android:name="android.permission.${p}" />`).join('\n');
m = m.replace('</manifest>', `${perms}\n    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>`);
fs.writeFileSync(man, m);
// الأيقونة
const res = path.join(A, 'app/src/main/res'), icon = path.join(__dirname, '..', 'icon-512.png');
for (const d of fs.readdirSync(res).filter(d => d.startsWith('mipmap-'))) {
  if (d.includes('anydpi')) { fs.rmSync(path.join(res, d), { recursive: true, force: true }); continue; }
  for (const f of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) if (fs.existsSync(path.join(res, d, f))) fs.copyFileSync(icon, path.join(res, d, f));
}
// التوقيع: مفتاح بيتعمل وقت البناء (مش محفوظ في المستودع)
const g = path.join(A, 'app/build.gradle'), ks = path.join(__dirname, 'release.jks'), pw = process.env.KS_PASS || require('crypto').randomBytes(12).toString('hex');
if (!fs.existsSync(ks)) require('child_process').execSync(`keytool -genkeypair -keystore "${ks}" -alias riders -keyalg RSA -keysize 2048 -validity 10000 -storepass ${pw} -keypass ${pw} -dname "CN=Elbadrawy Pharmacies, C=EG"`, { stdio: 'inherit' });
let b = fs.readFileSync(g, 'utf8');
b = b.replace(/android\s*\{/, `android {
    signingConfigs {
        release {
            storeFile file("${path.join(__dirname, 'release.jks').replace(/\\/g, '/')}")
            storePassword "${pw}"
            keyAlias "riders"
            keyPassword "${pw}"
        }
    }`);
b = b.replace(/buildTypes\s*\{\s*release\s*\{/, m0 => m0 + '\n            signingConfig signingConfigs.release');
fs.writeFileSync(g, b);
console.log('patched');
