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
    "想保留原始畫質，請用婚禮 LINE 傳照片，選「原始照片」": "မူရင်းအရည်အသွေးဖြင့် ပို့လိုပါက မင်္ဂလာ LINE မှ ပို့ပြီး「Original」ကို ရွေးပါ",
    "回到聊天室後，按左下角＋選照片（畫質最好）": "chat ထဲ ပြန်ရောက်လျှင် ဘယ်ဘက်အောက်ထောင့်ရှိ ＋ ကိုနှိပ်ပြီး ဓာတ်ပုံရွေးပါ (အရည်အသွေး အကောင်းဆုံး)",
    "照片會自動出現在照片牆和大螢幕 ♡": "ဓာတ်ပုံများသည် ဓာတ်ပုံနံရံနှင့် ဖန်သားပြင်ကြီးပေါ်တွင် အလိုအလျောက် ပေါ်ပါမည် ♡",
    "用 LINE 傳": "LINE ဖြင့် ပို့ရန်",
    "全部": "အားလုံး", "我拍的": "ကျွန်ုပ်ရိုက်သည်",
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
  function testerPw() { return APP.testerPw(); }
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
  // 「我拍的」：這支手機從小站上傳的，或上傳者名字跟小站填的名字一樣（LINE 名字一樣的也算）（新人 12-16）
  var mineOnly = false;
  function myName() { try { return (localStorage.getItem("wishName") || (JSON.parse(localStorage.getItem("mySeat") || "{}").name) || "").trim(); } catch (e) { return ""; } }
  function isMine(p, ids, nm) { return !!ids[p.id] || (nm.length >= 2 && p.by && String(p.by).indexOf(nm) === 0); }
  function draw() {
    var g = $("pGrid"), ids = APP.myPhotos(), nm = myName();
    var mine = list.filter(function (p) { return isMine(p, ids, nm); });
    if (!mine.length) mineOnly = false;
    var ls = mineOnly ? mine : list;
    var tb = $("pTabs");
    tb.hidden = !mine.length;
    if (mine.length) {
      tb.innerHTML = '<button type="button" data-m="0" class="' + (mineOnly ? "" : "on") + '">' + T("全部") + " " + APP.MYNUM(list.length) + '</button><button type="button" data-m="1" class="' + (mineOnly ? "on" : "") + '">' + T("我拍的") + " " + APP.MYNUM(mine.length) + "</button>";
    }
    $("pEmpty").hidden = list.length > 0 || !loadedOnce;
    $("pCount").textContent = mine.length ? "" : list.length ? T("共") + " " + APP.MYNUM(list.length) + " " + T("張") : "";
    var have = {}; g.querySelectorAll(".ph").forEach(function (el) { have[el.getAttribute("data-id")] = el; });
    var keep = {}; ls.forEach(function (p) { keep[p.id] = 1; });
    Object.keys(have).forEach(function (id) { if (!keep[id]) have[id].remove(); });   // 被隱藏的（或切到「我拍的」時別人的）拿掉
    // 照時間順序重排：新照片插在最前面
    var frag = document.createDocumentFragment();
    ls.forEach(function (p) { frag.appendChild(have[p.id] || card(p)); });
    g.appendChild(frag);
  }
  $("pTabs").onclick = function (e) {
    var b = e.target.closest("button[data-m]"); if (!b) return;
    mineOnly = b.getAttribute("data-m") === "1"; draw();
  };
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
    timer = setTimeout(load, 60000 + Math.random() * 10000);   // 照片牆 60 秒更新一次就好（12-25 減量，原 30 秒；自己上傳的照片會馬上出現）
  }
  $("pNew").onclick = function () {
    list = pending; list.forEach(function (p) { shown[p.id] = 1; }); pending = [];
    this.hidden = true; draw(); window.scrollTo({ top: $("pGrid").offsetTop - 80, behavior: "smooth" });
  };
  APP.viewHooks.push(function (v) { if (v === "photo" && !APP.gated()) { load(); } else clearTimeout(timer); });

  // ---------- 從手機直接上傳（新人 2026-12-15：不用開 LINE 也能傳；跟合照框共用 upPhoto）----------
  function upBox(kind, html) { var el = $("pUp"); el.className = "fup " + kind; el.hidden = !kind; el.innerHTML = html || ""; }
  function shrink(file) {   // 長邊最多 2400、JPEG 0.88，約 1–1.5 MB（原始畫質請用 LINE「原始照片」）
    var MAXB64 = 3800000;   // app.gs 上限 4,000,000 字（約 3 MB），留一點空間
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        URL.revokeObjectURL(url);
        var tries = [[2400, 0.88], [2400, 0.8], [2000, 0.8], [1600, 0.8]];
        for (var i = 0; i < tries.length; i++) {
          var k = Math.min(1, tries[i][0] / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
          c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
          var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, c.width, c.height);
          var b = c.toDataURL("image/jpeg", tries[i][1]).split(",")[1];
          c.width = c.height = 0;   // 馬上釋放記憶體（iPhone 大圖）
          if (b.length <= MAXB64 || i === tries.length - 1) return ok(b);
        }
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("img")); };
      im.src = url;
    });
  }
  function send(b64) {
    if (DEMO) return new Promise(function (ok) { setTimeout(function () { ok({ ok: true }); }, 500); });
    var name = ""; try { name = localStorage.getItem("wishName") || (JSON.parse(localStorage.getItem("mySeat") || "{}").name) || ""; } catch (e) {}
    return fetch(APP.API + "?action=upPhoto&d=1&n=" + encodeURIComponent(name) + "&_=" + Date.now(), { method: "POST", body: b64, headers: { "Content-Type": "text/plain;charset=utf-8" } })
      .then(function (r) { return r.text(); }).then(function (t) { var j = JSON.parse(t); if (j && j.ok) APP.addMyPhoto(j.id); return j; });
  }
  var failed = [];
  function tryOne(f) {   // 失敗自動再試一次
    function once() { return shrink(f).then(send).then(function (j) { if (!j || !j.ok) throw new Error("x"); return true; }); }
    return once().catch(function () { return new Promise(function (ok) { setTimeout(ok, 2000); }).then(once); }).catch(function () { return false; });
  }
  function upAll(files) {
    files = files.slice(0, 10);
    var n = files.length, bad = [], i = 0;
    if (!n) return;
    $("pUpBtn").classList.add("busy");
    (function next() {
      if (i >= n) {
        $("pUpBtn").classList.remove("busy"); failed = bad;
        if (!bad.length) upBox("ok", "✓ " + T("已放上照片牆") + " " + n + " " + T("張") + " ♡");
        else {
          upBox("err", '<p class="fupt">⚠️ ' + T("有") + " " + bad.length + " " + T("張沒有傳上去") + '</p><p class="fups">' + T("網路不穩，可以再試一次。") + '</p><button type="button" class="fupb">' + T("再傳一次") + "</button>");
          $("pUp").querySelector(".fupb").onclick = function () { upAll(failed); };
        }
        if (bad.length < n) setTimeout(load, 1500);
        return;
      }
      upBox("ing", T("上傳中…") + " " + (i + 1) + " / " + n);
      tryOne(files[i]).then(function (ok) { if (!ok) bad.push(files[i]); i++; next(); });
    })();
  }
  $("pFile").addEventListener("change", function () {
    var fs = Array.prototype.slice.call(this.files || []); this.value = "";
    if (fs.length > 10) APP.toast(T("一次最多 10 張，先傳前 10 張"));
    upAll(fs);
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && APP.view === "photo") { clearTimeout(timer); load(); } });
  $("pLine").href = LINE_URL;
  // Safari／Chrome 打開（?openExternalBrowser=1）：同一頁點連結才會直接跳 LINE App（開新分頁 iPhone 有時只會開網頁）；在 LINE 裡維持原本
  if (!/\bLine\//i.test(navigator.userAgent)) $("pLine").removeAttribute("target");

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
