// 照片牆：賓客傳到婚禮 LINE 的照片（3/10 起），新的在最上面；點開看大圖、左右滑
// 照片由 Apps Script 轉成縮圖給這裡（雲端資料夾維持私人）
// 預覽假資料：index.html?demo=3#/photo
(function () {
  var T = APP.T, MY = APP.MY;
  var LINE_URL = "https://line.me/R/ti/p/@144mwyvr";
  var add = {
    "傳到婚禮 LINE 的照片，都會在這裡 ♡": "မင်္ဂလာ LINE သို့ ပို့လိုက်သော ဓာတ်ပုံများ ဤနေရာတွင် ပေါ်ပါမည် ♡",
    "📤 傳照片到婚禮 LINE": "📤 မင်္ဂလာ LINE သို့ ဓာတ်ပုံပို့ရန်",
    "還沒有照片": "ဓာတ်ပုံ မရှိသေးပါ",
    "拍了照片，傳到婚禮 LINE，就會出現在這裡喔 ♡": "ဓာတ်ပုံရိုက်ပြီး မင်္ဂလာ LINE သို့ ပို့ပါ၊ ဤနေရာတွင် ပေါ်ပါမည် ♡",
    "有新照片": "ဓာတ်ပုံအသစ်", "張": "ပုံ", "共": "စုစုပေါင်း",
    "長按照片可以存到手機": "ဓာတ်ပုံကို ဖိထားပြီး ဖုန်းထဲ သိမ်းနိုင်ပါသည်",
    "照片讀取中…": "ဓာတ်ပုံ ဖွင့်နေသည်…", "連不上，等一下會自動再試": "ချိတ်ဆက်မရပါ၊ ခဏနေ ပြန်ကြိုးစားပါမည်"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  var qs = location.search, DEMO = /[?&]demo=\d/.test(qs);
  var list = [], shown = {}, pending = [], imgCache = {}, timer = null, busy = false, loadedOnce = false;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // 預覽用假照片（新人卡通圖）
  var DEMO_LIST = ["n_drunk", "c30", "n_dress", "c12b", "n_kiss", "n_steth", "n_shoes", "c13a", "n_tired", "n_vow", "c10d", "n_pager"].map(function (k, i) {
    return { id: k, t: Date.now() - i * 240000, by: ["雅新", "魏子堂老師", "Yuan", "陳良誠", "駱錫隆叔公", "Kayla", "宋垣毅"][i % 7] };
  });

  // 縮圖：同時最多抓 3 張，抓過的記在記憶體
  var q = [], running = 0;
  function testerPw() {
    try { return localStorage.getItem("appAdminPw") || (APP.tester() && localStorage.getItem("appTester") === "1" ? "0313" : ""); } catch (e) { return ""; }
  }
  function getImg(id, big) {
    var key = (big ? "b_" : "s_") + id;
    if (imgCache[key]) return Promise.resolve(imgCache[key]);
    if (DEMO) return Promise.resolve(imgCache[key] = "img/gacha/" + id + ".webp");
    return new Promise(function (ok, no) { q.push({ id: id, big: big, key: key, ok: ok, no: no }); pump(); });
  }
  function pump() {
    while (running < 3 && q.length) {
      var it = q.shift(); running++;
      (function (it) {
        var ps = { action: "photo", id: it.id, s: it.big ? 1200 : 400 }, tp = testerPw(); if (tp) ps.pw = tp;
        APP.call(ps, 3).then(function (j) {
          if (j && j.ok && j.d) { imgCache[it.key] = "data:image/jpeg;base64," + j.d; it.ok(imgCache[it.key]); } else it.no();
        }).catch(it.no).then(function () { running--; pump(); });
      })(it);
    }
  }

  // 牆：兩欄，新的在上；圖滑到畫面附近才抓
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } });
  }, { rootMargin: "400px" }) : null;
  function fill(el) {
    var id = el.getAttribute("data-id"), im = el.querySelector("img");
    getImg(id, false).then(function (src) { im.src = src; el.classList.add("ok"); }).catch(function () { el.classList.add("err"); });
  }
  function card(p) {
    var d = document.createElement("button");
    d.type = "button"; d.className = "ph"; d.setAttribute("data-id", p.id);
    d.innerHTML = '<span class="phi"><img alt=""></span>' + (p.by ? '<span class="phb">📷 ' + esc(p.by) + "</span>" : "");
    if (io) io.observe(d); else fill(d);
    return d;
  }
  function draw() {
    var g = $("pGrid");
    $("pEmpty").hidden = list.length > 0 || !loadedOnce;
    $("pCount").textContent = list.length ? T("共") + " " + APP.MYNUM(list.length) + " " + T("張") : "";
    var have = {}; g.querySelectorAll(".ph").forEach(function (el) { have[el.getAttribute("data-id")] = el; });
    var keep = {}; list.forEach(function (p) { keep[p.id] = 1; });
    Object.keys(have).forEach(function (id) { if (!keep[id]) have[id].remove(); });   // 被隱藏的拿掉
    // 照時間順序重排：新照片插在最前面
    var frag = document.createDocumentFragment();
    list.forEach(function (p) { frag.appendChild(have[p.id] || card(p)); });
    g.appendChild(frag);
  }
  function load() {
    if (busy) return; busy = true;
    // 新人自己（登入過管理頁或 ?test=0313）：看資料夾裡全部照片（含 3/10 以前的），方便現在試玩；其他人照舊只看 3/10 以後
    var tpw = testerPw();
    var pr = DEMO ? Promise.resolve({ ok: true, list: DEMO_LIST })
      : tpw ? APP.call({ action: "adminPhotos", pw: tpw }, 3).then(function (j) { if (j && j.ok) j.list = (j.list || []).filter(function (p) { return !p.h; }); return j; })
      : APP.call({ action: "photos" }, 3);
    pr.then(function (j) {
      if (!j || !j.ok) return;
      var nl = j.list || [], fresh = nl.filter(function (p) { return !shown[p.id]; });
      var scrolled = window.scrollY > 260;
      if (loadedOnce && fresh.length && scrolled) {   // 正在往下看：先不插，跳提示
        pending = nl;
        $("pNew").hidden = false; $("pNewN").textContent = APP.MYNUM(fresh.length);
      } else {
        list = nl; nl.forEach(function (p) { shown[p.id] = 1; }); draw();
      }
      loadedOnce = true; $("pMsg").textContent = ""; draw();
    }).catch(function () { if (!loadedOnce) $("pMsg").textContent = T("連不上，等一下會自動再試"); })
      .then(function () { busy = false; schedule(); });
  }
  function schedule() {
    clearTimeout(timer);
    if (APP.view !== "photo" || document.hidden) return;
    timer = setTimeout(load, 30000 + Math.random() * 5000);   // 照片牆 30 秒更新一次就好
  }
  $("pNew").onclick = function () {
    list = pending; list.forEach(function (p) { shown[p.id] = 1; }); pending = [];
    this.hidden = true; draw(); window.scrollTo({ top: $("pGrid").offsetTop - 80, behavior: "smooth" });
  };
  APP.viewHooks.push(function (v) { if (v === "photo" && !APP.gated()) { load(); } else clearTimeout(timer); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && APP.view === "photo") { clearTimeout(timer); load(); } });
  $("pLine").href = LINE_URL;

  // 大圖：左右滑、長按存
  var cur = 0;
  function openBox(i) {
    cur = i; $("pBox").hidden = false; document.body.style.overflow = "hidden"; boxDraw();
  }
  function boxDraw() {
    var p = list[cur]; if (!p) return;
    var im = $("pBig");
    im.classList.remove("in"); im.removeAttribute("src");
    $("pBigMsg").textContent = T("照片讀取中…");
    getImg(p.id, false).then(function (s) { if (list[cur] === p && !im.src) { im.src = s; } });
    getImg(p.id, true).then(function (s) { if (list[cur] === p) { im.src = s; $("pBigMsg").textContent = ""; im.classList.add("in"); } })
      .catch(function () { $("pBigMsg").textContent = ""; });
    $("pBigBy").textContent = p.by ? "📷 " + p.by : "";
    $("pBigNo").textContent = APP.MYNUM(cur + 1) + " / " + APP.MYNUM(list.length);
    $("pPrev").style.visibility = cur > 0 ? "" : "hidden";
    $("pNext").style.visibility = cur < list.length - 1 ? "" : "hidden";
  }
  function closeBox() { $("pBox").hidden = true; document.body.style.overflow = ""; }
  $("pGrid").addEventListener("click", function (e) {
    var b = e.target.closest(".ph"); if (!b) return;
    var id = b.getAttribute("data-id"), i = list.findIndex(function (p) { return p.id === id; });
    if (i >= 0) openBox(i);
  });
  $("pPrev").onclick = function () { if (cur > 0) { cur--; boxDraw(); } };
  $("pNext").onclick = function () { if (cur < list.length - 1) { cur++; boxDraw(); } };
  $("pX").onclick = closeBox;
  (function () {
    var x0 = null, el = $("pBox");
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (dx < -50) $("pNext").click(); else if (dx > 50) $("pPrev").click();
    });
  })();
  if (/[?&]pbox=1/.test(qs)) APP.viewHooks.push(function (v) { if (v === "photo") setTimeout(function () { openBox(1); }, 900); });
})();
