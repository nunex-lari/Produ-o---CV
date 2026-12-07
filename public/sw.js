// Service worker do Painel de Produção (aplicativo instalável).
// Guarda só os arquivos do site, nunca os dados: eventos, itens e gastos continuam no Firestore,
// que já tem o próprio armazenamento offline. Arquivos do site: sempre busca a versão nova na rede
// e só usa a cópia guardada quando estiver sem internet, para as atualizações aparecerem na hora.
const CACHE='uset-app-v1';
const SHELL=['/','/index.html','/app.js','/firebase-config.js','/favicon.svg','/manifest.webmanifest','/icon-192.png','/icon-512.png','/icon-maskable-512.png','/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // Mesmo site: rede primeiro, cópia guardada se estiver offline. Páginas caem no index.html.
 if(u.origin===location.origin){
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>put('/index.html',res)).catch(()=>caches.match('/index.html')));return}
  e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r,{ignoreSearch:true})));return}
 // SDK do Firebase (versão fixa) e fontes: cópia guardada primeiro, rede se não tiver.
 if((u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))))}
 // Todo o resto (Firestore, login) passa direto, sem o service worker.
});
