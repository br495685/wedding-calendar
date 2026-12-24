// 收禮台：網頁外殼存在手機，沒網路也打得開；名單和紀錄由網頁自己存
var V = "desk-v1";
var SHELL = ["./", "manifest.webmanifest", "img/logo.webp", "img/arrive.webp", "img/gifts.webp", "img/icon-192.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k.indexOf("desk-") === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open("font-v1").then(function (c) { return c.match(e.request).then(function (r) { return r || fetch(e.request).then(function (s) { if (s.ok || s.type === "opaque") c.put(e.request, s.clone()); return s; }); }); }));
    return;
  }
  if (u.origin !== location.origin) return;
  var key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(key, cp); }); } return r; }).catch(function () { return caches.match(key); }));
});
