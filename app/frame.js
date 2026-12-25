// 新人合照框（原卡通合照框）：拍照或選照片 → 疊上新人卡通、logo、名字日期 → 儲存／分享（再傳到婚禮 LINE 就會上照片牆）
// 預覽：index.html?demo=1#/frame
(function () {
  var T = APP.T, MY = APP.MY;
  var add = {
    "把你的照片，做成跟俊皓良柔的紀念照 ♡": "သင့်ဓာတ်ပုံကို သတို့သား သတို့သမီးနှင့် အမှတ်တရ ဓာတ်ပုံ လုပ်ပါ ♡",
    "選上面一個卡通": "အပေါ်က ကာတွန်းတစ်ခု ရွေးပါ", "選上面一個相框": "အပေါ်က ဘောင်တစ်ခု ရွေးပါ", "相框顏色": "ဘောင်အရောင်", "花紋": "ပုံစံ", "名字": "အမည်", "中文": "တရုတ်", "加貼圖（點一下加上去，可以拖動、兩指縮放）": "စတစ်ကာ ထည့်ရန် နှိပ်ပါ (ဆွဲရွှေ့ / ချဲ့ချုံ့ နိုင်သည်)", "清除貼圖": "စတစ်ကာ ဖျက်ရန်", "無": "မရှိ", "點點": "အစက်", "櫻花": "ချယ်ရီ", "斜紋": "အစင်း", "花邊": "ဇာနား", "👆 可以拖動照片、兩指放大縮小": "👆 ဓာတ်ပုံကို ဆွဲရွှေ့ / လက်နှစ်ချောင်းဖြင့် ချဲ့ချုံ့နိုင်သည်", "選好相框 → 拍照或選照片 → 存下來傳到婚禮 LINE": "ဘောင်ရွေး → ဓာတ်ပုံရိုက်/ရွေး → သိမ်းပြီး LINE သို့ ပို့ပါ", "按下面的按鈕，拍照或選照片": "အောက်က ခလုတ်ကိုနှိပ်ပြီး ဓာတ်ပုံရိုက် (သို့) ရွေးပါ",
    "存下來，傳到婚禮 LINE": "သိမ်းပြီး မင်္ဂလာ LINE သို့ ပို့ပါ", "範例：做出來會像這樣": "နမူနာ — ဒီလို ထွက်လာပါမယ်", "（您的照片）": "（သင့်ဓာတ်ပုံ）",
    "Photo Booth 說明": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "選一個框，拍一張跟俊皓良柔的合照 ♡": "ဘောင်ရွေးပြီး သတို့သားသတို့သမီး ကာတွန်းနှင့် ဓာတ်ပုံရိုက်ပါ ♡",
    "揮手": "လက်ပြ", "偷看": "ချောင်းကြည့်", "愛心": "နှလုံး",
    "直式・揮手": "ဒေါင်လိုက်・လက်ပြ", "直式・愛心": "ဒေါင်လိုက်・နှလုံး", "直式・簡約": "ဒေါင်လိုက်・ရိုးရိုး", "橫式・側欄": "အလျားလိုက်・ဘေး", "橫式・簡約": "အလျားလိုက်・ရိုးရိုး", "橫式・嫁娶": "အလျားလိုက်・လက်ထပ်", "直式・嫁娶": "ဒေါင်လိုက်・လက်ထပ်", "直式・指指": "ဒေါင်လိုက်・လက်ညှိုး", "直式・嘟嘴": "ဒေါင်လိုက်・နှုတ်ခမ်းစူ", "橫式・指指": "အလျားလိုက်・လက်ညှိုး", "直式・跳舞": "ဒေါင်လိုက်・ကခုန်", "直式・牽手": "ဒေါင်လိုက်・လက်တွဲ", "橫式・牽手": "အလျားလိုက်・လက်တွဲ", "直式・綠禮服": "ဒေါင်လိုက်・အစိမ်းရောင်ဝတ်စုံ", "直式・並肩": "ဒေါင်လိုက်・ဘေးချင်း", "橫式・跳舞": "အလျားလိုက်・ကခုန်", "直式・墨鏡": "ဒေါင်လိုက်・နေကာမျက်မှန်", "橫式・愛心串": "အလျားလိုက်・နှလုံးကြိုး", "直式・搭肩": "ဒေါင်လိုက်・ပခုံးဖက်", "橫式・比一": "အလျားလိုက်・တစ်", "直式・捧花": "ဒေါင်လိုက်・ပန်းစည်း", "橫式・抱抱": "အလျားလိုက်・ဖက်", "橫式・草地": "အလျားလိုက်・မြက်ခင်း", "直式・靠頭": "ဒေါင်လိုက်・ခေါင်းမှီ", "直式・飛吻": "ဒေါင်လိုက်・နမ်း", "直式・跳舞": "ဒေါင်လိုက်・ကခုန်", "直式・牽手": "ဒေါင်လိုက်・လက်တွဲ", "橫式・牽手": "အလျားလိုက်・လက်တွဲ", "直式・綠禮服": "ဒေါင်လိုက်・အစိမ်းရောင်ဝတ်စုံ", "直式・並肩": "ဒေါင်လိုက်・ဘေးချင်း", "橫式・頭紗": "အလျားလိုက်・ခေါင်းဆောင်းပဝါ", "橫式・倒立愛心": "အလျားလိုက်・နှလုံး",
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
    "照片牆沒傳成功，可以再按一次儲存": "မတင်နိုင်ပါ၊ ထပ်နှိပ်ကြည့်ပါ", "沒有放上照片牆": "ဓာတ်ပုံနံရံသို့ မတင်ရသေးပါ", "網路不穩，照片還沒傳上去。存好的照片不受影響。": "အင်တာနက် မတည်ငြိမ်ပါ။ သိမ်းထားသော ဓာတ်ပုံ မပျက်ပါ။", "再傳一次": "ထပ်တင်ရန်", "長按照片，選「儲存」或「加入照片」": "ဓာတ်ပုံကို ဖိထားပြီး「Save」ကို ရွေးပါ", "還沒存喔！": "မသိမ်းရသေးပါ!", "用手指按住照片不放 → 選「儲存影像」或「加入照片」": "ဓာတ်ပုံကို လက်ဖြင့် ဖိထားပြီး →「Save」ကို ရွေးပါ", "我已經存好了": "သိမ်းပြီးပါပြီ", "好了": "ပြီးပါပြီ", "在 LINE 裡：按「存到手機」後長按照片儲存": "LINE တွင်: ဖိထားပြီး သိမ်းပါ", "👆 點一下換照片・拖動調整位置": "👆 နှိပ်၍ ဓာတ်ပုံပြောင်း・ဆွဲ၍ နေရာချိန်", "點這裡選照片 📷": "ဓာတ်ပုံရွေးရန် နှိပ်ပါ 📷", "點這裡選照片": "ဓာတ်ပုံရွေးရန် နှိပ်ပါ", "存到手機": "ဖုန်းထဲ သိမ်းရန်", "iPhone 按「存到手機」後，請點「儲存影像」": "iPhone တွင် 「Save Image」 ကို နှိပ်ပါ", "已存到手機 ♡（在相簿或下載資料夾）": "ဖုန်းထဲ သိမ်းပြီးပါပြီ ♡", "正在放上照片牆…": "ဓာတ်ပုံနံရံသို့ တင်နေသည်…", "✓ 已放上照片牆，大家都看得到 ♡": "✓ ဓာတ်ပုံနံရံသို့ တင်ပြီးပါပြီ ♡",
    "存好後也可以傳到婚禮 LINE ♡": "သိမ်းပြီးလျှင် မင်္ဂလာ LINE သို့လည်း ပို့နိုင်ပါသည် ♡"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  // 版型（新人 2026-12-15 參考拍拍印類的白邊相框）：照片放在「窗」裡，旁邊是白邊、名字、日期、logo、卡通
  // win＝照片窗 [x, y, w, h]；art＝卡通 {img, x, y(底邊), h}
  var FRAMES = [
    { k: "p1", name: "直式・揮手", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_hello.webp", x: 26, y: 1420, h: 350, flip: true }, logo: [14, 6, 230], txt: { x: 768, y: 1305, big: 56 } },
    { k: "p2", name: "直式・愛心", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_heart.webp", x: -26, y: 1420, h: 350, right: true }, logo: [836, 6, 230], txt: { x: 330, y: 1310, zh: true } },
    { k: "p4", name: "直式・嫁娶", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_real_red2.webp", x: 0, y: 1440, h: 470 }, logo: [836, 6, 230], txt: { x: 790, y: 1310, big: 54 } },
    { k: "p12", name: "直式・嘟嘴", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_real_red.webp", x: -6, y: 1440, h: 520, right: true }, logo: [14, 6, 230], txt: { x: 300, y: 1310, zh: true, big: 56 } },
    { k: "p6", name: "直式・墨鏡", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_real_cool.webp", x: 0, y: 1440, h: 540 }, logo: [836, 6, 230], txt: { x: 770, y: 1305, big: 52 } },
    { k: "p18", name: "直式・綠禮服", W: 1080, H: 1440, win: [64, 64, 952, 1130], art: { img: "img/pose/f_real_green.webp", x: -6, y: 1440, h: 580, right: true }, txt: { x: 290, y: 1310, zh: true, big: 56 } },
    { k: "l1", name: "橫式・側欄", W: 1440, H: 1080, win: [448, 48, 944, 984], art: { img: "img/pose/f_peek.webp", x: 70, y: 930, h: 420 }, side: true },
    { k: "l9", name: "橫式・指指", W: 1440, H: 1080, win: [48, 48, 1344, 860], arts: [{ img: "img/pose/f_real_bride.webp", x: -10, y: 1080, h: 470 }, { img: "img/pose/f_real_groom.webp", x: 10, y: 1080, h: 470, right: true }], logo: [660, 0, 120], txt: { x: 720, y: 1005, row: true, zh: true } },
    { k: "l11", name: "橫式・牽手", W: 1440, H: 1080, win: [48, 48, 1344, 860], art: { img: "img/pose/f_real_sit.webp", x: 40, y: 1080, h: 440, right: true }, txt: { x: 560, y: 1005, row: true, zh: true } },
    { k: "l7", name: "橫式・頭紗", W: 1440, H: 1080, win: [48, 48, 1344, 860], art: { img: "img/pose/f_real_veil.webp", x: 0, y: 1080, h: 420 }, logo: [1262, 930, 120], txt: { x: 900, y: 1005, row: true } }
  ];
  var NAMES = {}; FRAMES.forEach(function (f) { NAMES[f.k] = f.name; });
  var $ = function (id) { return document.getElementById(id); };
  var cur = 0, photo = null, imgs = {};

  // 選框：每一款都用範例照片畫一張小預覽
  var pick = $("fPick");
  FRAMES.forEach(function (f, i) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-i2", i);
    b.innerHTML = '<span class="fp"><canvas width="' + f.W / 6 + '" height="' + f.H / 6 + '"></canvas></span><small data-i="' + f.name + '">' + T(f.name) + "</small>";
    b.onclick = function () { cur = i; drawPick(); if (typeof nameMark === "function") { NAMEL = nameDef(FRAMES[i]); nameMark(); } if (typeof colorMark === "function") { TH = thDef(FRAMES[i]); colorMark(); } zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; if (photo) compose(); else compose(true); };
    pick.appendChild(b);
  });
  // 相框顏色（新人 2026-12-15：可以自由選）
  var THEMES = [
    { k: "白", c: "#FFFDFB", bg: "#FFFDFB", name: "#A9484E", zh: "#5A3530", date: "#C08A4A", heart: "#C9727A", line: "rgba(192,138,74,.55)" },
    { k: "粉", c: "#F6DEDC", bg: "#F6DEDC", name: "#A33F48", zh: "#5A3530", date: "#B07A3C", heart: "#C9727A", line: "rgba(169,72,78,.35)" },
    { k: "奶茶", c: "#EADCC8", bg: "#EADCC8", name: "#8A4A3E", zh: "#4E3530", date: "#9C6B3A", heart: "#B5655F", line: "rgba(138,74,62,.35)" },
    { k: "灰藍", c: "#DCE3EA", bg: "#DCE3EA", name: "#3F5873", zh: "#2E3C4C", date: "#7A8EA3", heart: "#C9727A", line: "rgba(63,88,115,.35)" },
    { k: "咖啡", c: "#7A5646", bg: "#7A5646", name: "#FBE3D6", zh: "#FFF6EE", date: "#EBC892", heart: "#F4AEB2", line: "rgba(235,200,146,.6)" }
  ];
  // 每款預設顏色（新人 2026-12-15：每色兩款，依照片配色）0白 1粉 2奶茶 3灰藍 4咖啡
  var DEFC = { p1: 0, p6: 0, p2: 1, l1: 1, p12: 2, p18: 2, l9: 3, l7: 3, p4: 4, l11: 4 };
  function thDef(f) { return THEMES[DEFC[f.k] || 0]; }
  var TH = thDef(FRAMES[0]);
  // 名字：依相框／中文／英文（新人 2026-12-15：讓賓客自己選）
  // 每款有預設（點相框時先跳到那款的預設），賓客可以再自己切換（新人 2026-12-15：不要「依相框」）
  function nameDef(f) { return f.txt && f.txt.zh ? 1 : 2; }
  var NAMEL = nameDef(FRAMES[0]), nameRow = document.createElement("div"); nameRow.className = "fpat fname";
  nameRow.innerHTML = '<span class="fck" data-i="名字">' + T("名字") + "</span>" + [["中文", 1], ["English", 2]].map(function (k) {
    return '<button type="button" data-n="' + k[1] + '" data-i="' + k[0] + '">' + T(k[0]) + "</button>";
  }).join("");
  function nameMark() { nameRow.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", +x.getAttribute("data-n") === NAMEL); }); }
  nameRow.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    NAMEL = +b.getAttribute("data-n"); nameMark();
    thumbs(); if (photo) compose(); else compose(true);
  });
  var colorRow = document.createElement("div"); colorRow.className = "fcolor";
  colorRow.innerHTML = '<span class="fck" data-i="相框顏色">' + T("相框顏色") + "</span>" + THEMES.map(function (t, i) {
    return '<button type="button" data-t="' + i + '" style="background:' + t.c + '" aria-label="' + t.k + '"></button>';
  }).join("");
  colorRow.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    TH = THEMES[+b.getAttribute("data-t")]; colorMark();
    thumbs(); if (photo) compose(); else compose(true);
  });
  function colorMark() { colorRow.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", THEMES[+x.getAttribute("data-t")] === TH); }); }
  colorMark();
  pick.parentNode.insertBefore(colorRow, pick.nextSibling);
  pick.parentNode.insertBefore(nameRow, colorRow.nextSibling); nameMark();
  function drawPick() { pick.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", i === cur); }); }
  drawPick();
  function thumbs() {
    if (!sample) return;
    // 12-25 新人：網路慢時很久都空白 → 先畫大圖那款，縮圖照順序一張一張載（不同時搶網路）
    var cvs = pick.querySelectorAll("canvas"), order = [];
    for (var k = 0; k < cvs.length; k++) order.push((cur + k) % cvs.length);
    var chain = Promise.resolve();
    order.forEach(function (i) {
      var cv = cvs[i], f = FRAMES[i];
      chain = chain.then(function () { return assets(f, true).then(function (a) { var g = cv.getContext("2d"); g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0); var keep = NAMEL, keepT = TH; NAMEL = nameDef(f); TH = thDef(f); paint(g, sample, a, f, true); NAMEL = keep; TH = keepT; cv.closest("button").classList.add("ld"); }).catch(function () {}); });   // 縮圖顯示各款預設的名字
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
  fontsReady = Promise.race([fontsReady, new Promise(function (ok) { setTimeout(ok, 2500); })]);   // 字型慢就先用系統字畫，不等
  function tn(p) { return p.replace(/^img\/(?:pose\/)?/, "img/pose/t/"); }   // 縮圖用小張圖（img/pose/t/，約 90 KB 全部），大圖、存檔才用原圖
  function assets(f, small) {
    var L = f.arts || (f.art ? [f.art] : []);
    return Promise.all([Promise.all(L.map(function (x) { return load(small ? tn(x.img) : x.img); })), load(small ? tn("img/logo.webp") : "img/logo.webp"), fontsReady]).then(function (r) { return { arts: r[0], art: r[0][0], logo: r[1] }; });
  }

  $("fFile").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    $("fMsg").textContent = T("製作中…");
    var url = URL.createObjectURL(f);
    load(url).then(function (im) { photo = im; zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; compose(); });
    this.value = "";
  });
  $("fAgain").onclick = function () { $("fFile").click(); };
  // 點範例大圖也能直接選照片（新人 2026-12-15）
  $("fEx").addEventListener("click", function () { $("fFile").click(); });

  // 範例用的假照片
  var sample = null, started = false;
  // 第一次打開合照框才載入相框圖（約 1.4 MB）：首頁不載，90 人同時開小站時省網路（2026-12-15）
  APP.viewHooks.push(function (v) { if (v === "frame" && !started) { started = true; initSample(); } });
  if (location.hash === "#/frame") { started = true; setTimeout(initSample, 0); }
  function initSample() {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var x = cv.getContext("2d");
    var gg = x.createLinearGradient(0, 0, 900, 1200); gg.addColorStop(0, "#c9d7e8"); gg.addColorStop(1, "#e8cdbf"); x.fillStyle = gg; x.fillRect(0, 0, 900, 1200);
    // 中間放「點這裡選照片」（新人 2026-12-15：放下面會被卡通／新人擋住；橫式也看得到中間）
    x.fillStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.arc(450, 470, 110, 0, 7); x.fill();
    x.font = "110px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("📷", 450, 478);
    x.font = "bold 58px sans-serif"; var tw = x.measureText(T("點這裡選照片")).width + 70;
    x.fillStyle = "rgba(169,72,78,.9)"; x.beginPath(); x.roundRect ? x.roundRect(450 - tw / 2, 615, tw, 96, 48) : x.rect(450 - tw / 2, 615, tw, 96); x.fill();
    x.fillStyle = "#fff"; x.fillText(T("點這裡選照片"), 450, 665);
    var im = new Image(); im.onload = function () { sample = im; if (!photo) compose(true); assets(FRAMES[cur]).then(thumbs, thumbs); }; im.src = cv.toDataURL();
  }

  // 照片可以拖動、縮放（新人 2026-12-15）
  var zoom = 1, ox = 0, oy = 0, ready = null, uploaded = false;
  function compose(ex) {
    var f = FRAMES[cur], photo0 = ex ? sample : photo;
    if (!photo0) return;
    var c = ex ? document.createElement("canvas") : $("fCv"); c.width = f.W; c.height = f.H; var g = c.getContext("2d");
    assets(f).then(function (a) {
      if (!ex) { ready = { a: a, f: f }; paint(g, photo0, a, f); uploaded = false; out(c); return; }
      paint(g, photo0, a, f, true);
      $("fEx").src = c.toDataURL("image/jpeg", 0.8); $("fEx").parentNode.classList.add("ld");
    }).catch(function () { $("fMsg").textContent = ""; });
  }
  // 名字：有的相框用英文草寫、有的用中文（新人 2026-12-15：不要中英重複），下面一行小小的日期
  function nameBlock(g, f, cx, y, opt) {
    opt = opt || {};
    if (!!opt.zh !== (NAMEL === 1)) { opt.zh = NAMEL === 1; opt.big = opt.zh ? 58 : 56; }
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    if (opt.zh) {
      var parts = [["俊皓 ", (opt.big || 62) + "px Iansui, 'LXGW WenKai TC', serif", TH.zh, 0], ["♥", Math.round((opt.big || 62) * 0.7) + "px sans-serif", TH.heart, -5], [" 良柔", (opt.big || 62) + "px Iansui, 'LXGW WenKai TC', serif", TH.zh, 0]];
      g.textAlign = "left"; var w = 0; parts.forEach(function (q) { g.font = q[1]; q.push(g.measureText(q[0]).width); w += q[4]; });
      var x = cx - w / 2; parts.forEach(function (q) { g.font = q[1]; g.fillStyle = q[2]; g.fillText(q[0], x, y + q[3]); x += q[4]; });
      g.textAlign = "center";
    } else {
      g.fillStyle = TH.name; g.font = (opt.big || 78) + "px 'Great Vibes', cursive";
      g.fillText("Chun-Hao & Liang-Jou", cx, y);
    }
    if (!opt.noDate) { g.fillStyle = TH.date; g.font = "30px Cinzel, serif"; g.fillText("2027 · 03 · 13", cx, y + (opt.gap || 58)); }
  }
  function paint(g, photo0, a, f, ex) {
    var W = f.W, H = f.H, wx = f.win[0], wy = f.win[1], ww = f.win[2], wh = f.win[3];
    g.save();
    g.fillStyle = TH.bg; g.fillRect(0, 0, W, H);
    // 照片放進窗裡（可以放大、移動；不會露出空白）
    var z = ex ? 1 : zoom, s = Math.max(ww / photo0.width, wh / photo0.height) * z, pw = photo0.width * s, ph = photo0.height * s;
    if (!ex) { var mx = Math.max(0, (pw - ww) / 2), my = Math.max(0, (ph - wh) / 2); ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy)); }
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    g.drawImage(photo0, wx + (ww - pw) / 2 + (ex ? 0 : ox), wy + (wh - ph) / 2 + (ex ? 0 : oy), pw, ph);
    g.restore();
    g.lineWidth = 2; g.strokeStyle = TH.line; g.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
    // logo（壓在角落）
    if (false && f.logo) {   // 新人 2026-12-15：logo 不加分，相框不放 logo
      var lw = f.logo[2], lh = a.logo.height * lw / a.logo.width; g.drawImage(a.logo, f.logo[0], f.logo[1], lw, lh); }
    // 日期（右上小字）
    if (f.date) { g.fillStyle = TH.date; g.font = "30px Cinzel, serif"; g.textAlign = "right"; g.fillText("2027 · 03 · 13", f.date[0], f.date[1]); }
    // 卡通（壓在照片和白邊之間）
    (f.arts || (f.art ? [f.art] : [])).forEach(function (fa, n) {
      var im = a.arts[n]; if (!im) return;
      var ah = fa.h, aw = im.width * ah / im.height, ax = fa.right ? W - aw + fa.x : fa.x, ay = fa.top ? fa.y : fa.y - ah;
      g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.shadowColor = "rgba(90,53,48,.22)"; g.shadowBlur = 16; g.shadowOffsetY = 5;
      if (fa.flip) { g.translate(ax + aw, ay); g.scale(-1, 1); g.drawImage(im, 0, 0, aw, ah); }   // 卡通在左邊：鏡像，讓新人看向右邊
      else g.drawImage(im, ax, ay, aw, ah);
      g.restore();
    });
    // 文字
    if (f.side) {
      // 橫式側欄：名字分兩行、卡通、日期、logo
      g.textAlign = "center";
      if (NAMEL === 1) {
        g.fillStyle = TH.zh; g.font = "80px Iansui, 'LXGW WenKai TC', serif"; g.fillText("俊皓", 224, 230);
        g.fillStyle = TH.heart; g.font = "48px sans-serif"; g.fillText("♥", 224, 310);
        g.fillStyle = TH.zh; g.font = "80px Iansui, 'LXGW WenKai TC', serif"; g.fillText("良柔", 224, 405);
      } else {
        g.fillStyle = TH.name; g.font = "82px 'Great Vibes', cursive"; g.fillText("Chun-Hao", 224, 225);
        g.font = "58px 'Great Vibes', cursive"; g.fillStyle = TH.date; g.fillText("&", 224, 310);
        g.font = "82px 'Great Vibes', cursive"; g.fillStyle = TH.name; g.fillText("Liang-Jou", 224, 405);
      }
      g.fillStyle = TH.date; g.font = "32px Cinzel, serif"; g.fillText("2027 · 03 · 13", 224, 1010);
    } else if (f.txt.row) {
      nameBlock(g, f, f.txt.x, f.txt.y - 10, { zh: f.txt.zh, big: f.txt.zh ? 60 : 70, gap: 58 });
    } else {
      nameBlock(g, f, f.txt.x, f.txt.y, { zh: f.txt.zh, noDate: !!f.date, big: f.txt.zh ? 62 : (f.txt.big || 74), gap: 60 });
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
    var tap = null;   // 點一下（沒拖動）＝換照片（新人 2026-12-15）
    cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; last = null; pinch = null; tap = Object.keys(pts).length === 1 ? { x: e.clientX, y: e.clientY, t: Date.now() } : null; });
    cv.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return; e.preventDefault();
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) >= 8) tap = null;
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
    function up(e) {
      if (tap && e.type === "pointerup" && Date.now() - tap.t < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8) $("fFile").click();
      tap = null; delete pts[e.pointerId]; last = null; if (Object.keys(pts).length < 2) pinch = null;
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.style.touchAction = "none";
  })();
  $("fZoom").oninput = function () { zoom = this.value / 100; repaint(); };
  $("fReset").onclick = function () { zoom = 1; ox = 0; oy = 0; $("fZoom").value = 100; repaint(); };


  function out(c) {
    var first = $("fRes").hidden;
    if (pick.parentNode !== $("fPickSlot")) { $("fPickSlot").appendChild(pick); $("fPickSlot").appendChild(colorRow); $("fPickSlot").appendChild(nameRow); }   /* 已經搬過就不要再搬（再搬會讓相框列跳回第一個） */ $("fTip").classList.remove("gone"); clearTimeout(window.__fTipT); window.__fTipT = setTimeout(function () { $("fTip").classList.add("gone"); }, 3000);   // 有照片後：相框列移到大圖正下方
    $("fRes").hidden = false; $("fStart").hidden = true; $("fMsg").textContent = ""; $("fHint").textContent = INLINE ? T("在 LINE 裡：按「存到手機」後長按照片儲存") : IOS ? T("iPhone 按「存到手機」後，請點「儲存影像」") : ""; if (upEl) upBox("");
    if (first) $("fRes").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // 放上照片牆：縮到 1080 寬以內、JPEG 0.82，用 POST 送（action=upPhoto&d=1）
  function upload(c) {
    if (DEMO_UP()) return Promise.resolve({ ok: true });
    var name = ""; try { name = localStorage.getItem("wishName") || (JSON.parse(localStorage.getItem("mySeat") || "{}").name) || ""; } catch (e) {}
    var data = c.toDataURL("image/jpeg", 0.82).split(",")[1];
    var url = APP.API + "?action=upPhoto&d=1&n=" + encodeURIComponent(name) + "&_=" + Date.now();
    return fetch(url, { method: "POST", body: data, headers: { "Content-Type": "text/plain;charset=utf-8" } }).then(function (r) { return r.text(); }).then(function (t) { var j = JSON.parse(t); if (j && j.ok) APP.addMyPhoto(j.id); return j; });
  }
  // 上傳照片牆：明顯的狀態框；失敗先自動重試一次，再失敗顯示「再傳一次」（新人 2026-12-15：失敗要明顯）
  var upEl = null;
  function upBox(kind, txt) {
    if (!upEl) { upEl = document.createElement("div"); upEl.id = "fUp"; $("fHint").parentNode.insertBefore(upEl, $("fHint")); }
    upEl.className = "fup " + kind; upEl.hidden = !kind;
    if (kind === "err") {
      upEl.innerHTML = '<p class="fupt">⚠️ ' + T("沒有放上照片牆") + '</p><p class="fups">' + T("網路不穩，照片還沒傳上去。存好的照片不受影響。") + '</p><button type="button" class="fupb">' + T("再傳一次") + "</button>";
      upEl.querySelector(".fupb").onclick = function () { wallUp($("fCv")); };
    } else upEl.textContent = txt || "";
  }
  function wallUp(c) {
    upBox("ing", T("正在放上照片牆…")); $("fHint").textContent = "";
    var tries = 0;
    (function go() {
      upload(c).then(function (j) {
        if (!j || !j.ok) throw new Error("x");
        uploaded = true; upBox("ok", T("✓ 已放上照片牆，大家都看得到 ♡"));
      }).catch(function () {
        if (++tries < 2) return setTimeout(go, 2500);
        upBox("err");
        try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) {}
      });
    })();
  }
  function DEMO_UP() { return /[?&]demo=/.test(location.search); }
  $("fSave").onclick = function () {
    var c = $("fCv"), btn = this;
    if (!ready || !photo) return;
    if ($("fWall").checked && !uploaded) wallUp(c);
    else if (!$("fWall").checked) upBox("");
    // 同步做出檔案再分享（iPhone 的分享一定要在按下去的當下叫）
    var du = c.toDataURL("image/jpeg", 0.9), bin = atob(du.split(",")[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    saveBlob(new Blob([arr], { type: "image/jpeg" }), c);
  };
  // 存到手機（新人 2026-12-15）：iPhone 只能用分享選單 →「儲存影像」；Android／電腦直接下載
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // LINE 內建瀏覽器（賓客多半從 LINE 點進來）：下載、分享常常沒反應，改成「長按照片存」（2026-12-15）
  var INLINE = /\bLine\//i.test(navigator.userAgent);
  function longPress(blob) {
    var box = $("fLong");
    if (!box) {
      box = document.createElement("div"); box.id = "fLong"; box.className = "flong";
      // 新人 2026-12-15：提示要醒目；「好了」會讓人以為已經存了 → 改成小字「我已經存好了」
      box.innerHTML = '<div class="flongc"><div class="flt"><b>' + T("還沒存喔！") + '</b><span>' + T("用手指按住照片不放 → 選「儲存影像」或「加入照片」") + '</span></div>' +
        '<div class="flimg"><img alt=""><i class="flhand">👆</i></div><button type="button" class="fldone">' + T("我已經存好了") + "</button></div>";
      document.body.appendChild(box);
      box.querySelector("button").onclick = function () { box.hidden = true; };
    }
    var img = box.querySelector("img"); if (img.src) URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(blob); box.hidden = false;
  }
  function saveBlob(blob, c) {
    if (!blob) return;
    var file = new File([blob], "皓柔婚禮合照.jpg", { type: "image/jpeg" });
    if (INLINE || (IOS && !(navigator.canShare && navigator.canShare({ files: [file] })))) {
      longPress(blob);   // LINE 裡的瀏覽器常常不能下載／分享 → 顯示大圖，長按存
    } else if (IOS) {
      navigator.share({ files: [file], title: "皓柔婚禮合照" }).catch(function () {});
    } else {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a"); a.href = url; a.download = "皓柔婚禮合照.jpg";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      APP.toast(T("已存到手機 ♡（在相簿或下載資料夾）"));
    }
  }

  document.querySelectorAll("#frameView [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  APP.langHooks.push(function () { pick.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); }); });

  // 預覽用：?demo=1&fdemo=1 用一張範例照片
  if (/[?&]fdemo=1/.test(location.search)) {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var x = cv.getContext("2d");
    var gg = x.createLinearGradient(0, 0, 900, 1200); gg.addColorStop(0, "#c9d7e8"); gg.addColorStop(1, "#e8cdbf"); x.fillStyle = gg; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(450, 520, 230, 0, 7); x.fill(); x.fillStyle = "#6b5550"; x.font = "60px sans-serif"; x.textAlign = "center"; x.fillText("（您的照片）", 450, 540);
    var im = new Image(); im.onload = function () { photo = im; cur = +((location.search.match(/[?&]fk=(\d)/) || [0, 0])[1]); drawPick(); setTimeout(compose, 300); }; im.src = cv.toDataURL();
  }
  // 提示泡泡：碰一下照片就消失（新人 2026-12-15：滑桿、重新置中拿掉，大家會直覺用手指調）
  $("fCv").addEventListener("pointerdown", function () { $("fTip").classList.add("gone"); });
})();
