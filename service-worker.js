const CACHE_NAME = 'gourmet-app-v3'; // 如果有改程式碼，記得改這個版號 (v3 -> v4)

// 這是您所有需要離線使用的檔案清單
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './login.html',
  './signup.html',
  './forgot-password.html',
  './otp_verify.html',
  './reset_password.html',
  './onboarding.html',
  './home.html',
  './social.html',
  './memories.html',  // 雖然這次沒傳，但 index.html 有引用，所以要加
  './search.html',
  './edit.html',
  './profile.html',
  './payment.html',
  './message.html',
  './comments.html',
  './manifest.json',
  'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css', // 外部圖標庫
  'https://unpkg.com/lucide@latest' // 外部圖標庫
];

// 1. 安裝 (Install) - 快取所有檔案
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching app shell');
        return cache.addAll(ASSETS_TO_CACHE);
      })
  );
  self.skipWaiting(); // 強制立即啟用新版 SW
});

// 2. 啟用 (Activate) - 清除舊快取
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          console.log('[Service Worker] Removing old cache', key);
          return caches.delete(key);
        }
      }));
    })
  );
  return self.clients.claim();
});

// 3. 攔截請求 (Fetch) - 優先用快取，沒有才上網
self.addEventListener('fetch', (event) => {
  // 排除 chrome-extension 等非 http 請求
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // 如果快取有，直接回傳快取
        if (response) {
          return response;
        }
        // 如果快取沒有，去網路抓
        return fetch(event.request).then((networkResponse) => {
            // (選擇性) 可以在這裡把新抓到的圖片也存入快取
            return networkResponse;
        });
      })
  );
});