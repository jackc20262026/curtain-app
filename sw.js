// ── 窗帘业务工作台 Service Worker v2.4 ──
// 策略：Cache First（离线优先）
// 核心文件缓存到本地，断网也能正常使用

const CACHE_NAME = 'curtain-app-v2.4';

// 需要缓存的核心资源（CDN 资源也列入，首次联网后即可离线使用）
const CORE_ASSETS = [
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  // Alpine.js CDN
  'https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js',
  // Tailwind CSS CDN
  'https://cdn.tailwindcss.com',
  // html2canvas CDN
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'
];

// ── 安装阶段：预缓存核心资源 ──
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] 预缓存核心资源');
      // 逐个缓存，单个失败不影响整体
      return Promise.allSettled(
        CORE_ASSETS.map(url =>
          cache.add(url).catch(err =>
            console.warn('[SW] 缓存失败，跳过：', url, err)
          )
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// ── 激活阶段：清理旧版本缓存 ──
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => {
            console.log('[SW] 清理旧缓存：', key);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ── 拦截请求：Cache First 策略 ──
self.addEventListener('fetch', event => {
  // 只处理 GET 请求
  if (event.request.method !== 'GET') return;

  // 非 http/https 请求跳过（如 chrome-extension://）
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // 命中缓存：直接返回，后台静默更新
        fetchAndUpdate(event.request);
        return cached;
      }
      // 未命中缓存：从网络获取并缓存
      return fetchAndCache(event.request);
    })
  );
});

// 后台静默更新缓存（不影响当前请求响应速度）
function fetchAndUpdate(request) {
  fetch(request).then(response => {
    if (response && response.status === 200) {
      caches.open(CACHE_NAME).then(cache => cache.put(request, response));
    }
  }).catch(() => {});
}

// 从网络获取并写入缓存
function fetchAndCache(request) {
  return fetch(request).then(response => {
    if (!response || response.status !== 200 || response.type === 'opaque') {
      return response;
    }
    const responseClone = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(request, responseClone));
    return response;
  }).catch(() => {
    // 网络失败且无缓存：返回离线提示页（仅对导航请求）
    if (request.mode === 'navigate') {
      return caches.match('/index.html');
    }
  });
}
