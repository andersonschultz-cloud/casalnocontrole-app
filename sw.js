// Service Worker — cacheia apenas a casca estática do app (HTML/CSS/JS/ícones).
// Os dados financeiros vêm sempre do Supabase pela rede, nunca do cache,
// para garantir que o casal sempre veja a informação mais atual.
const CACHE = 'casal-controle-v5-pessoal';
const SHELL = ['./', './index.html', './config.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './logoburn.png', './visual.css','./t501.css','./t501.js','./pessoal.css','./pessoal.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('casal-controle-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  // Nunca interceptar chamadas ao Supabase — sempre rede, sempre dado fresco.
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;
  // Shell estático: cache-first com fallback de rede.
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
