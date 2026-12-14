// 卡通合照框：拍照或選照片 → 疊上新人卡通、logo、名字日期 → 儲存／分享（再傳到婚禮 LINE 就會上照片牆）
// 預覽：index.html?demo=1#/frame
(function () {
  var T = APP.T, MY = APP.MY;
  var add = {
    "把你的照片，做成跟俊皓良柔的紀念照 ♡": "သင့်ဓာတ်ပုံကို သတို့သား သတို့သမီးနှင့် အမှတ်တရ ဓာတ်ပုံ လုပ်ပါ ♡",
    "選上面一個卡通": "အပေါ်က ကာတွန်းတစ်ခု ရွေးပါ", "選上面一個相框": "အပေါ်က ဘောင်တစ်ခု ရွေးပါ", "按下面的按鈕，拍照或選照片": "အောက်က ခလုတ်ကိုနှိပ်ပြီး ဓာတ်ပုံရိုက် (သို့) ရွေးပါ",
    "存下來，傳到婚禮 LINE": "သိမ်းပြီး မင်္ဂလာ LINE သို့ ပို့ပါ", "範例：做出來會像這樣": "နမူနာ — ဒီလို ထွက်လာပါမယ်", "（您的照片）": "（သင့်ဓာတ်ပုံ）",
    "Photo Booth 說明": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "選一個框，拍一張跟俊皓良柔的合照 ♡": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "揮手": "လက်ပြ", "偷看": "ချောင်းကြည့်", "愛心": "နှလုံး",
    "直式・揮手": "ဒေါင်လိုက်・လက်ပြ", "直式・愛心": "ဒေါင်လိုက်・နှလုံး", "直式・簡約": "ဒေါင်လိုက်・ရိုးရိုး", "橫式・側欄": "အလျားလိုက်・ဘေး", "橫式・簡約": "အလျားလိုက်・ရိုးရိုး",
    "📷 拍照或選照片": "📷 ဓာတ်ပုံရိုက် / ရွေး",
    "儲存／分享": "သိမ်းမည် / မျှဝေမည်",
    "換一張照片": "ဓာတ်ပုံ ပြောင်းမည်",
    "存好後傳到婚禮 LINE，就會出現在照片牆 ♡": "သိမ်းပြီးလျှင် မင်္ဂလာ LINE သို့ ပို့ပါက ဓာတ်ပုံနံရံတွင် ပေါ်ပါမည် ♡",
    "長按上面的照片就可以儲存 ♡": "ဓာတ်ပုံကို ဖိထားပြီး သိမ်းနိုင်ပါသည် ♡",
    "製作中…": "ပြုလုပ်နေသည်…",
    "用手指拖動照片、兩指放大縮小": "ဓာတ်ပုံကို လက်ဖြင့် ရွှေ့ပါ၊ လက်နှစ်ချောင်းဖြင့် ချဲ့/ချုံ့ပါ",
    "重新置中": "အလယ်ပြန်ထား", "卡通換邊 ⇄": "ကာတွန်း ဘက်ပြောင်း ⇄",
    "同時放到照片牆（大家都看得到）": "ဓာတ်ပုံနံရံတွင်လည်း တင်မည် (အားလုံး မြင်နိုင်)",
    "已放上照片牆 ♡": "ဓာတ်ပုံနံရံတွင် တင်ပြီးပါပြီ ♡", "上傳中…": "တင်နေသည်…",
    "照片牆沒傳成功，可以再按一次儲存": "မတင်နိုင်ပါ၊ ထပ်နှိပ်ကြည့်ပါ",
    "存好後也可以傳到婚禮 LINE ♡": "သိမ်းပြီးလျှင် မင်္ဂလာ LINE သို့လည်း ပို့နိုင်ပါသည် ♡"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  // 版型（新人 2026-12-15 參考拍拍印類的白邊相框）：照片放在「窗」裡，旁邊是白邊、名字、日期、logo、卡通
  // win＝照片窗 [x, y, w, h]；art＝卡通 {img, x, y(底邊), h}
  var FRAMES = [
    { k: "p1", name: "直式・揮手", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_hello.webp", x: 30, y: 1416, h: 400 }, logo: [14, 6, 230], txt: { x: 770, y: 1300, big: 54 } },
    { k: "p2", name: "直式・愛心", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_heart.webp", x: -30, y: 1416, h: 400, right: true }, logo: [836, 6, 230], txt: { x: 320, y: 1300, big: 54 } },
    { k: "p3", name: "直式・簡約", W: 1080, H: 1440, win: [64, 110, 952, 1110], date: [1016, 80], logo: [62, 14, 120], txt: { x: 540, y: 1310, below: true } },
    { k: "l1", name: "橫式・側欄", W: 1440, H: 1080, win: [448, 48, 944, 984], art: { img: "img/pose/f_peek.webp", x: 70, y: 860, h: 400 }, side: true },
    { k: "l2", name: "橫式・簡約", W: 1440, H: 1080, win: [48, 48, 1344, 860], logo: [60, 930, 120], txt: { x: 720, y: 1000, row: true } }
  ];
  var NAMES = {}; FRAMES.forEach(function (f) { NAMES[f.k] = f.name; });
  var $ = function (id) { return document.getElementById(id); };
  var cur = 0, photo = null, imgs = {};

  // 選框：每一款都用範例照片畫一張小預覽
  var pick = $("fPick");
  FRAMES.forEach(function (f, i) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-i2", i);
    b.innerHTML = '<span class="fp"><canvas width="' + f.W / 6 + '" height="' + f.H / 6 + '"></canvas></span><small data-i="' + f.name + '">' + T(f.name) + "</small>";
    b.onclick = function () { cur = i; drawPick(); zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; if (photo) compose(); else compose(true); };
    pick.appendChild(b);
  });
  function drawPick() { pick.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", i === cur); }); }
  drawPick();
  function thumbs() {
    if (!sample) return;
    pick.querySelectorAll("canvas").forEach(function (cv, i) {
      var f = FRAMES[i]; assets(f).then(function (a) { var g = cv.getContext("2d"); g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0); paint(g, sample, a, f, true); });
    });
  }
  APP.unlockHooks.push(function () {});
  function load(src) {
    if (!imgs[src]) imgs[src] = new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
    return imgs[src];
  }
  var fontsReady = document.fonts && document.fonts.load ? Promise.all([
    document.fonts.load("80px 'Great Vibes'"), document.fonts.load("44px Iansui"), document.fonts.load("34px Cinzel")
  ]).catch(function () {}) : Promise.resolve();
  function assets(f) {
    return Promise.all([f.art ? load(f.art.img) : null, load("img/logo.webp"), fontsReady]).then(function (r) { return { art: r[0], logo: r[1] }; });
  }

  $("fFile").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    $("fMsg").textContent = T("製作中…");
    var url = URL.createObjectURL(f);
    load(url).then(function (im) { photo = im; zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; compose(); });
    this.value = "";
  });
  $("fAgain").onclick = function () { $("fFile").click(); };

  // 範例用的假照片
  var sample = null;
  (function () {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var x = cv.getContext("2d");
    var gg = x.createLinearGradient(0, 0, 900, 1200); gg.addColorStop(0, "#c9d7e8"); gg.addColorStop(1, "#e8cdbf"); x.fillStyle = gg; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(450, 470, 150, 0, 7); x.fill();
    x.beginPath(); x.ellipse(450, 860, 280, 250, 0, Math.PI, 0); x.fill();
    x.fillStyle = "#6b5550"; x.font = "56px sans-serif"; x.textAlign = "center"; x.fillText(T("（您的照片）"), 450, 1080);
    var im = new Image(); im.onload = function () { sample = im; thumbs(); if (!photo) compose(true); }; im.src = cv.toDataURL();
  })();

  // 照片可以拖動、縮放（新人 2026-12-15）
  var zoom = 1, ox = 0, oy = 0, ready = null, uploaded = false;
  function compose(ex) {
    var f = FRAMES[cur], photo0 = ex ? sample : photo;
    if (!photo0) return;
    var c = ex ? document.createElement("canvas") : $("fCv"); c.width = f.W; c.height = f.H; var g = c.getContext("2d");
    assets(f).then(function (a) {
      if (!ex) { ready = { a: a, f: f }; paint(g, photo0, a, f); uploaded = false; out(c); return; }
      paint(g, photo0, a, f, true);
      $("fEx").src = c.toDataURL("image/jpeg", 0.8);
    }).catch(function () { $("fMsg").textContent = ""; });
  }
  function nameBlock(g, f, cx, y, opt) {
    opt = opt || {};
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillStyle = "#A9484E"; g.font = (opt.big || 78) + "px 'Great Vibes', cursive";
    g.fillText("Chun-Hao & Liang-Jou", cx, y);
    // 中文名字＋日期一行
    var parts = [["俊皓 ", "40px Iansui, 'LXGW WenKai TC', serif", "#5A3530", 0], ["♥", "30px sans-serif", "#C9727A", -3], [" 良柔", "40px Iansui, 'LXGW WenKai TC', serif", "#5A3530", 0], ["  ·  2027.03.13", "30px Cinzel, serif", "#C08A4A", -2]];
    if (opt.noDate) parts.pop();
    g.textAlign = "left"; var w = 0; parts.forEach(function (q) { g.font = q[1]; q.push(g.measureText(q[0]).width); w += q[4]; });
    var x = cx - w / 2, yy = y + (opt.gap || 66);
    parts.forEach(function (q) { g.font = q[1]; g.fillStyle = q[2]; g.fillText(q[0], x, yy + q[3]); x += q[4]; });
  }
  function paint(g, photo0, a, f, ex) {
    var W = f.W, H = f.H, wx = f.win[0], wy = f.win[1], ww = f.win[2], wh = f.win[3];
    g.save();
    g.fillStyle = "#FFFDFB"; g.fillRect(0, 0, W, H);
    // 照片放進窗裡（可以放大、移動；不會露出空白）
    var z = ex ? 1 : zoom, s = Math.max(ww / photo0.width, wh / photo0.height) * z, pw = photo0.width * s, ph = photo0.height * s;
    if (!ex) { var mx = Math.max(0, (pw - ww) / 2), my = Math.max(0, (ph - wh) / 2); ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy)); }
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    g.drawImage(photo0, wx + (ww - pw) / 2 + (ex ? 0 : ox), wy + (wh - ph) / 2 + (ex ? 0 : oy), pw, ph);
    g.restore();
    g.lineWidth = 2; g.strokeStyle = "rgba(192,138,74,.55)"; g.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
    // logo（壓在角落）
    if (f.logo) { var lw = f.logo[2], lh = a.logo.height * lw / a.logo.width; g.drawImage(a.logo, f.logo[0], f.logo[1], lw, lh); }
    // 日期（右上小字）
    if (f.date) { g.fillStyle = "#C08A4A"; g.font = "30px Cinzel, serif"; g.textAlign = "right"; g.fillText("2027 · 03 · 13", f.date[0], f.date[1]); }
    // 卡通（壓在照片和白邊之間）
    if (f.art && a.art) {
      var ah = f.art.h, aw = a.art.width * ah / a.art.height, ax = f.art.right ? W - aw + f.art.x : f.art.x, ay = f.art.y - ah;
      g.save(); g.shadowColor = "rgba(90,53,48,.22)"; g.shadowBlur = 16; g.shadowOffsetY = 5; g.drawImage(a.art, ax, ay, aw, ah); g.restore();
    }
    // 文字
    if (f.side) {
      // 橫式側欄：名字分兩行、卡通、日期、logo
      g.textAlign = "center"; g.fillStyle = "#A9484E"; g.font = "82px 'Great Vibes', cursive";
      g.fillText("Chun-Hao", 224, 150); g.fillText("& Liang-Jou", 224, 250);
      g.font = "40px Iansui, 'LXGW WenKai TC', serif"; g.fillStyle = "#5A3530"; g.fillText("俊皓 ♥ 良柔", 224, 920);
      g.fillStyle = "#C08A4A"; g.font = "30px Cinzel, serif"; g.fillText("2027 · 03 · 13", 224, 975);
    } else if (f.txt.row) {
      nameBlock(g, f, f.txt.x, f.txt.y - 10, { big: 70, gap: 58 });
    } else {
      nameBlock(g, f, f.txt.x, f.txt.y, { noDate: !!f.date, big: f.txt.big || 74, gap: f.txt.big ? 58 : 66 });
    }
    g.restore();
  }

  // 重畫（拖動、縮放時用，不用重新載入圖）
  var raf = 0;
  function repaint() {
    if (raf || !ready || !photo) return;
    raf = requestAnimationFrame(function () { raf = 0; paint($("fCv").getContext("2d"), photo, ready.a, ready.f); uploaded = false; });
  }
  // 手勢：一指拖、兩指捏
  (function () {
    var cv = $("fCv"), pts = {}, last = null, pinch = null;
    function k() { return cv.width / cv.clientWidth; }
    cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; last = null; pinch = null; });
    cv.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return; e.preventDefault();
      pts[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pts);
      if (ids.length >= 2) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) { zoom = Math.max(1, Math.min(3, pinch.z * d / pinch.d)); $("fZoom").value = Math.round(zoom * 100); }
        else pinch = { d: d, z: zoom };
      } else {
        if (last) { ox += (e.clientX - last[0]) * k(); oy += (e.clientY - last[1]) * k(); }
        last = [e.clientX, e.clientY];
      }
      repaint();
    });
    function up(e) { delete pts[e.pointerId]; last = null; if (Object.keys(pts).length < 2) pinch = null; }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.style.touchAction = "none";
  })();
  $("fZoom").oninput = function () { zoom = this.value / 100; repaint(); };
  $("fReset").onclick = function () { zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; repaint(); };


  function out(c) {
    var first = $("fRes").hidden;
    $("fRes").hidden = false; $("fStart").hidden = true; $("fMsg").textContent = ""; $("fHint").textContent = "";
    if (first) $("fRes").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // 放上照片牆：縮到 1080 寬以內、JPEG 0.82，用 POST 送（action=upPhoto&d=1）
  function upload(c) {
    if (DEMO_UP()) return Promise.resolve({ ok: true });
    var name = ""; try { name = localStorage.getItem("wishName") || (JSON.parse(localStorage.getItem("mySeat") || "{}").name) || ""; } catch (e) {}
    var data = c.toDataURL("image/jpeg", 0.82).split(",")[1];
    var url = APP.API + "?action=upPhoto&d=1&n=" + encodeURIComponent(name) + "&_=" + Date.now();
    return fetch(url, { method: "POST", body: data, headers: { "Content-Type": "text/plain;charset=utf-8" } }).then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t); });
  }
  function DEMO_UP() { return /[?&]demo=/.test(location.search); }
  $("fSave").onclick = function () {
    var c = $("fCv"), btn = this;
    if (!ready || !photo) return;
    if ($("fWall").checked && !uploaded) {
      $("fHint").textContent = T("上傳中…");
      upload(c).then(function (j) {
        if (!j || !j.ok) throw new Error("x");
        uploaded = true; $("fHint").textContent = T("已放上照片牆 ♡");
      }).catch(function () { $("fHint").textContent = T("照片牆沒傳成功，可以再按一次儲存"); });
    } else if (!$("fWall").checked) $("fHint").textContent = T("存好後也可以傳到婚禮 LINE ♡");
    // 同步做出檔案再分享（iPhone 的分享一定要在按下去的當下叫）
    var du = c.toDataURL("image/jpeg", 0.9), bin = atob(du.split(",")[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    saveBlob(new Blob([arr], { type: "image/jpeg" }), c);
  };
  function saveBlob(blob, c) {
    if (!blob) return;
    var file = new File([blob], "皓柔婚禮合照.jpg", { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "皓柔婚禮合照" }).catch(function () {});
    } else {
      $("fOut").src = c.toDataURL("image/jpeg", 0.9);
      var a = document.createElement("a"); a.href = $("fOut").src; a.download = "皓柔婚禮合照.jpg";
      document.body.appendChild(a); a.click(); a.remove();
      APP.toast(T("長按上面的照片就可以儲存 ♡"));
    }
  };

  document.querySelectorAll("#frameView [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  APP.langHooks.push(function () { pick.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); }); });

  // 預覽用：?demo=1&fdemo=1 用一張範例照片
  if (/[?&]fdemo=1/.test(location.search)) {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var x = cv.getContext("2d");
    var gg = x.createLinearGradient(0, 0, 900, 1200); gg.addColorStop(0, "#c9d7e8"); gg.addColorStop(1, "#e8cdbf"); x.fillStyle = gg; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(450, 520, 230, 0, 7); x.fill(); x.fillStyle = "#6b5550"; x.font = "60px sans-serif"; x.textAlign = "center"; x.fillText("（您的照片）", 450, 540);
    var im = new Image(); im.onload = function () { photo = im; cur = +((location.search.match(/[?&]fk=(\d)/) || [0, 0])[1]); drawPick(); setTimeout(compose, 300); }; im.src = cv.toDataURL();
  }
})();
