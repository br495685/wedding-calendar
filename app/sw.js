// 婚禮 App service worker：外殼（網頁、圖示、字型）存在手機，會場網路差也能開；
// 進度、照片、祝福等資料一律走網路（不存），由 app.js 自己快取上一次的結果。
var V = "app-v227";
var IMG_CACHE = "img-v2";   // 換同名圖檔時改號碼
var SHELL = ["./", "index.html", "style.css?v=67", "config.js?v=42", "app.js?v=61", "wish.js?v=39", "seat.js?v=39", "frame.js?v=41", "gacha.js?v=39", "photo.js?v=40", "quiz-data.js?v=45", "quiz.js?v=42", "menu.js?v=42", "img/logo.webp", "img/icon-192.png", "img/favicon.png", "img/bl.jpg", "img/br.jpg", "img/stk/deal.webp", "img/stk/cheek.webp", "img/stk/shy.webp", "img/stk/cool.webp", "img/stk/ring.webp", "img/stk/selfie.webp", "img/stk/sleepy.webp", "img/stk/eat.webp"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return (k !== V && k.indexOf("app-") === 0) || (k !== IMG_CACHE && k.indexOf("img-") === 0); }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (/script\.google(usercontent)?\.com$/.test(u.hostname) || /googleusercontent\.com$/.test(u.hostname)) return; // 資料不存
  if (u.pathname.indexOf("/admin") >= 0) return; // 管理頁不存
  // 字型：先用手機裡的
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open("font-v1").then(function (c) {
      return c.match(e.request).then(function (r) {
        return r || fetch(e.request).then(function (res) { if (res.ok || res.type === "opaque") c.put(e.request, res.clone()); return res; });
      });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  // 12-25 新人：合照框很慢 → 圖片（img/、圖檔副檔名）先用手機裡存的，不再每次重抓。
  // 換了同名圖檔時，要把 IMG_CACHE 改一個號碼（img-v2 → img-v3），手機才會重抓。
  if (/\/img\//.test(u.pathname) && /\.(webp|png|jpe?g|gif|svg)$/i.test(u.pathname)) {
    e.respondWith(caches.open(IMG_CACHE).then(function (c) {
      return c.match(e.request).then(function (r) {
        return r || fetch(e.request).then(function (res) { if (res.ok) c.put(e.request, res.clone()); return res; });
      });
    }));
    return;
  }
  // 外殼：有網路就拿最新版（同時更新手機裡的），沒網路才用手機裡的
  e.respondWith(fetch(e.request).then(function (res) {
    if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(e.request, cp); }); }
    return res;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: false }).then(function (r) { return r || caches.match("index.html"); }); }));
});
