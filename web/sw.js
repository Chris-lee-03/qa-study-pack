/* 离线缓存：装到主屏幕后断网也能打开 */
const CACHE = 'study-pack-v10';

/* 注意：这里绝对不放 './index.html'。
 * Cloudflare Pages 会把 /index.html 用 308 跳到 /，存下来就是"带跳转的响应"，
 * Safari 不允许这种响应用于页面导航，会直接报：
 *   Response served by service worker has redirections
 * 所以预缓存的入口只留 '/'（它才是 200 的那个）。 */
const FILES = [
  './',
  './styles.css',
  './data.js',
  './app.js',
  './kp.js',
  './bank.js',
  './curriculum.js',
  './curriculum-a.js',
  './curriculum-b.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

/** 把"带跳转的响应"洗成普通响应：导航请求拿到它，Safari 才肯用 */
function stripRedirect(res) {
  if (!res || !res.redirected) return res;
  try {
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers });
  } catch (e) {
    return res;
  }
}

async function precache(cache) {
  for (const f of FILES) {
    try {
      if (await cache.match(f)) continue;
      const res = await fetch(new Request(f, { cache: 'reload' }));
      if (res && res.ok) await cache.put(f, stripRedirect(res));
    } catch (e) { /* 单个文件失败不影响其他 */ }
  }
  return (await cache.keys()).length;
}

self.addEventListener('install', (ev) => {
  ev.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await precache(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 页面可以主动要求"把离线包下全"（设置页那个按钮） */
self.addEventListener('message', (ev) => {
  const data = ev.data || {};
  if (data.type !== 'precache') return;
  ev.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const n = await precache(cache);
    if (ev.source && ev.source.postMessage) ev.source.postMessage({ type: 'precached', count: n });
  })());
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;     // 第三方请求不掺和
  if (url.pathname.endsWith('/sw.js')) return;         // 自己这个脚本交给浏览器更新检查

  const isNav = req.mode === 'navigate';

  ev.respondWith((async () => {
    // 导航请求忽略查询串（我们自己的 ?tab= 会让缓存匹配不上）
    const hit = await caches.match(req, { ignoreSearch: isNav });
    if (hit) return stripRedirect(hit);
    try {
      const res = await fetch(req);
      if (res && res.ok && (res.type === 'basic' || res.type === 'default')) {
        const copy = stripRedirect(res.clone());
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      // 导航时网络可能经过跳转（例如 /index.html → /），洗掉跳转再交给浏览器
      return isNav ? stripRedirect(res) : res;
    } catch (err) {
      // 离线：只有"打开页面"才回退到首页；JS/CSS/图片没缓存就明确报错，
      // 绝不能拿 HTML 冒充 JS（那会把整个 App 变成白屏，而且很难查）
      if (isNav) {
        const shell = await caches.match('./');
        if (shell) return stripRedirect(shell);
      }
      return new Response('离线，而且这个文件还没缓存：' + url.pathname, {
        status: 504,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  })());
});
