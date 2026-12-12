// 卡通合照框：拍照或選照片 → 疊上新人卡通、logo、名字日期 → 儲存／分享（再傳到婚禮 LINE 就會上照片牆）
// 預覽：index.html?demo=1#/frame
(function () {
  var T = APP.T, MY = APP.MY;
  var add = {
    "把你的照片，做成跟俊皓良柔的紀念照 ♡": "သင့်ဓာတ်ပုံကို သတို့သား သတို့သမီးနှင့် အမှတ်တရ ဓာတ်ပုံ လုပ်ပါ ♡",
    "選上面一個卡通": "အပေါ်က ကာတွန်းတစ်ခု ရွေးပါ", "按下面的按鈕，拍照或選照片": "အောက်က ခလုတ်ကိုနှိပ်ပြီး ဓာတ်ပုံရိုက် (သို့) ရွေးပါ",
    "存下來，傳到婚禮 LINE": "သိမ်းပြီး မင်္ဂလာ LINE သို့ ပို့ပါ", "範例：做出來會像這樣": "နမူနာ — ဒီလို ထွက်လာပါမယ်", "（您的照片）": "（သင့်ဓာတ်ပုံ）",
    "Photo Booth 說明": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "選一個框，拍一張跟俊皓良柔的合照 ♡": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "揮手": "လက်ပြ", "偷看": "ချောင်းကြည့်", "愛心": "နှလုံး",
    "📷 拍照或選照片": "📷 ဓာတ်ပုံရိုက် / ရွေး",
    "儲存／分享": "သိမ်းမည် / မျှဝေမည်",
    "換一張照片": "ဓာတ်ပုံ ပြောင်းမည်",
    "存好後傳到婚禮 LINE，就會出現在照片牆 ♡": "သိမ်းပြီးလျှင် မင်္ဂလာ LINE သို့ ပို့ပါက ဓာတ်ပုံနံရံတွင် ပေါ်ပါမည် ♡",
    "長按上面的照片就可以儲存 ♡": "ဓာတ်ပုံကို ဖိထားပြီး သိမ်းနိုင်ပါသည် ♡",
    "製作中…": "ပြုလုပ်နေသည်…"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var FRAMES = [
    { k: "hello", img: "img/pose/f_hello.webp", h: 0.30, w: 0.44, pos: "br" },
    { k: "peek",  img: "img/pose/f_peek.webp",  h: 0.40, w: 0.30, pos: "r"  },
    { k: "heart", img: "img/pose/f_heart.webp", h: 0.30, w: 0.44, pos: "br" }
  ];
  var NAMES = { hello: "揮手", peek: "偷看", heart: "愛心" };
  var $ = function (id) { return document.getElementById(id); };
  var cur = 0, photo = null, imgs = {};

  // 選框
  var pick = $("fPick");
  FRAMES.forEach(function (f, i) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-i2", i);
    b.innerHTML = '<span class="fp"><img src="' + f.img + '" alt=""></span><small data-i="' + NAMES[f.k] + '">' + T(NAMES[f.k]) + "</small>";
    b.onclick = function () { if (b.classList.contains("locked")) { APP.toast(T("開場影片播完就解鎖 ♡")); return; } cur = i; drawPick(); if (photo) compose(); else compose(true); };
    if (f.k === "peek") b.insertAdjacentHTML("beforeend", '<span class="lockq">?</span>');
    pick.appendChild(b);
  });
  function drawPick() { pick.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", i === cur); }); }
  drawPick();
  // 門後偷看是開場影片的結尾：影片播完才能選
  function lockFrame(u) {
    pick.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("locked", !u && FRAMES[i].k === "peek"); });
    if (!u && FRAMES[cur].k === "peek") { cur = 0; drawPick(); if (photo) compose(); else compose(true); }
  }
  APP.unlockHooks.push(lockFrame); lockFrame(APP.unlocked());

  function load(src) {
    if (imgs[src]) return imgs[src];
    imgs[src] = new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
    return imgs[src];
  }

  $("fFile").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    $("fMsg").textContent = T("製作中…");
    var url = URL.createObjectURL(f);
    load(url).then(function (im) { photo = im; compose(); });
    this.value = "";
  });
  $("fAgain").onclick = function () { $("fFile").click(); };

  // 合成：1080 × 1440（3:4）
  // 範例用的假照片
  var sample = null;
  (function () {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var x = cv.getContext("2d");
    var gg = x.createLinearGradient(0, 0, 900, 1200); gg.addColorStop(0, "#c9d7e8"); gg.addColorStop(1, "#e8cdbf"); x.fillStyle = gg; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(450, 470, 150, 0, 7); x.fill();
    x.beginPath(); x.ellipse(450, 860, 280, 250, 0, Math.PI, 0); x.fill();
    x.fillStyle = "#6b5550"; x.font = "56px sans-serif"; x.textAlign = "center"; x.fillText(T("（您的照片）"), 450, 1080);
    var im = new Image(); im.onload = function () { sample = im; if (!photo) compose(true); }; im.src = cv.toDataURL();
  })();
  function compose(ex) {
    var W = 1080, H = 1440, f = FRAMES[cur], photo0 = ex ? sample : photo;
    if (!photo0) return;
    var c = document.createElement("canvas"); c.width = W; c.height = H; var g = c.getContext("2d");
    var fonts = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load("80px 'Great Vibes'"), document.fonts.load("44px Iansui"), document.fonts.load("34px Cinzel")
    ]).catch(function () {}) : Promise.resolve();
    Promise.all([load(f.img), load("img/logo.webp"), fonts]).then(function (r) {
      var art = r[0], logo = r[1];
      // 照片鋪滿
      var s = Math.max(W / photo0.width, H / photo0.height), pw = photo0.width * s, ph = photo0.height * s;
      g.drawImage(photo0, (W - pw) / 2, (H - ph) / 2, pw, ph);
      // 下方淡粉漸層，讓字看得清楚
      var gr = g.createLinearGradient(0, H * 0.62, 0, H);
      gr.addColorStop(0, "rgba(253,247,245,0)"); gr.addColorStop(0.55, "rgba(253,247,245,.78)"); gr.addColorStop(1, "rgba(253,247,245,.95)");
      g.fillStyle = gr; g.fillRect(0, H * 0.62, W, H * 0.38);
      // 上方 logo（白色光暈底）
      var lw = 210, lh = logo.height * lw / logo.width;
      var rg = g.createRadialGradient(40 + lw / 2, 40 + lh / 2, 10, 40 + lw / 2, 40 + lh / 2, lw * 0.75);
      rg.addColorStop(0, "rgba(255,255,255,.85)"); rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(0, 0, lw + 120, lh + 120);
      g.drawImage(logo, 40, 40, lw, lh);
      // 卡通
      var ah = H * f.h, aw = art.width * ah / art.height;
      if (aw > W * f.w) { aw = W * f.w; ah = art.height * aw / art.width; }
      var ax = f.pos === "r" ? W - aw - 34 : W - aw - 48, ay = H - ah - 34 - (f.pos === "r" ? 0 : 14);
      g.save(); g.shadowColor = "rgba(90,53,48,.25)"; g.shadowBlur = 18; g.shadowOffsetY = 6;
      g.drawImage(art, ax, ay, aw, ah); g.restore();
      // 字
      g.textBaseline = "alphabetic"; g.fillStyle = "#A9484E";
      g.font = "72px 'Great Vibes', cursive"; g.fillText("Our Wedding Day", 66, H - 156);
      g.font = "46px Iansui, 'LXGW WenKai TC', serif";
      var t1 = "俊皓 ", t2 = "♥", t3 = " 良柔", x1 = 70;
      g.fillStyle = "#5A3530"; g.fillText(t1, x1, H - 92); x1 += g.measureText(t1).width;
      g.fillStyle = "#C9727A"; g.font = "34px sans-serif"; g.fillText(t2, x1, H - 96); x1 += g.measureText(t2).width;
      g.fillStyle = "#5A3530"; g.font = "46px Iansui, 'LXGW WenKai TC', serif"; g.fillText(t3, x1, H - 92);
      g.fillStyle = "#C08A4A"; g.font = "32px Cinzel, serif"; g.fillText("2027 · 03 · 13", 72, H - 40);
      // 外框：白邊＋金色細線
      g.lineWidth = 22; g.strokeStyle = "#FFFFFF"; g.strokeRect(11, 11, W - 22, H - 22);
      g.lineWidth = 3; g.strokeStyle = "#D9B06C"; g.strokeRect(34, 34, W - 68, H - 68);
      if (ex) { $("fEx").src = c.toDataURL("image/jpeg", 0.8); return; }
      out(c);
    }).catch(function () { $("fMsg").textContent = ""; });
  }

  var blob = null;
  function out(c) {
    var url = c.toDataURL("image/jpeg", 0.9);
    $("fOut").src = url; $("fRes").hidden = false; $("fStart").hidden = true; $("fMsg").textContent = "";
    c.toBlob(function (b) { blob = b; }, "image/jpeg", 0.9);
    $("fRes").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("fSave").onclick = function () {
    if (!blob) return;
    var file = new File([blob], "皓柔婚禮合照.jpg", { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "皓柔婚禮合照" }).catch(function () {});
    } else {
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
