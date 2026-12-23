// 找座位：輸入名字 → 大字桌號＋文華閣桌位圖（那一桌發光、從入口畫路線）＋方向文字
// 一直開放（網址 3/10 才發給賓客）。預覽假資料：index.html?demo=1&seat=5#/seat
(function () {
  var T = APP.T, MY = APP.MY;
  var DEMO = /[?&]demo=\d/.test(location.search);
  var DEMO_T = (location.search.match(/[?&]seat=([^&]+)/) || [])[1]; if (DEMO_T) DEMO_T = decodeURIComponent(DEMO_T);
  var OPEN_DAY = "2027-03-10";

  // 桌位（照飯店平面圖：入口在下、窗邊主桌在上；左右＝走進門時的左右）
  // x, y 是圖上座標（寬 300 × 高 660）
  // 照飯店平面圖等比例（2026-12-12 新配置）：平面圖像素 (x, y) → 直式 (345 − y, x − 50)
  var TABLES = {
    "1": { x: 215, y: 198, main: true, zh: "直走到最裡面，舞台的右邊", my: "အထဲဆုံး၊ စင်မြင့်၏ ညာဘက်" },
    "2": { x: 113, y: 194, zh: "直走到最裡面，舞台的左邊", my: "အထဲဆုံး၊ စင်မြင့်၏ ဘယ်ဘက်" },
    "3": { x: 215, y: 304, zh: "往前走到中間，右手邊（螢幕旁）", my: "အလယ်၊ ညာဘက် (ဖန်သားပြင်ဘေး)" },
    "4": { x: 111, y: 304, zh: "往前走到中間，左手邊（螢幕旁）", my: "အလယ်၊ ဘယ်ဘက် (ဖန်သားပြင်ဘေး)" },
    "5": { x: 113, y: 398, zh: "進門往前走一點，左手邊", my: "ဝင်ပေါက်မှ အနည်းငယ်ရှေ့၊ ဘယ်ဘက်" },
    "6": { x: 201, y: 452, zh: "進門往前走一點，右手邊", my: "ဝင်ပေါက်မှ အနည်းငယ်ရှေ့၊ ညာဘက်" },
    "7": { x: 121, y: 518, zh: "一進門，左手邊第一桌", my: "ဝင်ပေါက်အနီး ဘယ်ဘက် ပထမစားပွဲ" }
  };
  // 舊寫法「主桌」也對到 1 號
  function tkey(t) { t = String(t || ""); return /主/.test(t) ? "1" : t; }
  APP.TABLES = TABLES;

  var add = {
    "找您的座位": "သင့်ထိုင်ခုံ ရှာရန်",
    "找到座位了！接下來可以 ♡": "စားပွဲ တွေ့ပါပြီ! ဆက်လုပ်နိုင်သည်များ ♡",
    "回首頁看看還能玩什麼": "ပင်မစာမျက်နှာသို့ ပြန်ပြီး အခြားအရာများ ကြည့်ပါ",
    "輸入您的姓名，就會告訴您坐哪一桌 ♡": "အမည်ရိုက်ထည့်ပါက စားပွဲနံပါတ် ပြပါမည် ♡",
    "您的姓名": "အမည်",
    "(中文或英文)": "(တရုတ် သို့မဟုတ် အင်္ဂလိပ်)",
    "請輸入完整姓名": "အမည်အပြည့်အစုံ",
    "找座位 ♡": "ရှာမည် ♡",
    "您的座位": "သင့်ထိုင်ခုံ",
    "皓柔影城": "ဟောင်ရိုး ရုပ်ရှင်ရုံ",
    "日期": "ရက်စွဲ", "開演": "စတင်ချိန်", "影廳": "ရုံ", "貴賓": "ဧည့်သည်တော်", "(六)": "(စနေ)",
    "撕票處": "ဖြတ်ရန်", "撕票入場": "လက်မှတ်ဖြတ်ပြီး ဝင်မည်",
    "入口": "ဝင်ပေါက်",
    "投影幕": "ပိတ်ကား",
    "舞台": "စင်မြင့်",
    "螢幕": "ဖန်သားပြင်",
    "換一個名字找": "အခြားအမည်ဖြင့် ရှာမည်",
    "請輸入完整姓名再試一次 ♡": "အမည်အပြည့်အစုံ ရိုက်ထည့်ပြီး ထပ်ရှာပေးပါ ♡",
    "還是找不到的話，請到入口的收禮桌詢問，我們幫您找": "မတွေ့သေးပါက ဝင်ပေါက်ရှိ ဧည့်ကြိုစားပွဲတွင် မေးမြန်းပေးပါ",
    "跟家人朋友一起來的，也可以輸入他的名字": "မိသားစု၊ မိတ်ဆွေနှင့် အတူလာပါက ၎င်း၏အမည်ဖြင့်လည်း ရှာနိုင်ပါသည်",
    "您好": "မင်္ဂလာပါ",
    "請輸入您的姓名": "အမည် ရိုက်ထည့်ပေးပါ",
    "查詢中…": "ရှာနေသည်…",
    "網路不穩，請再按一次": "အင်တာနက် မကောင်းပါ၊ ထပ်နှိပ်ပေးပါ",
    "3/10 開放查詢 ♡": "၃/၁၀ မှ ရှာနိုင်ပါမည် ♡",
    "同行的家人也在這一桌": "မိသားစုဝင်များလည်း ဤစားပွဲတွင် ထိုင်ပါသည်"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function label(t) { t = tkey(t); return t === "1" ? (LANG === "my" ? "အဓိကစားပွဲ" : "主桌") : (LANG === "my" ? "စားပွဲ " + APP.MYNUM(t) : "第 " + t + " 桌"); }

  // ---------- 桌位圖 ----------
  function mapSvg(target) {
    target = tkey(target); var t = TABLES[target];
    var s = '<svg class="hall" viewBox="-14 4 324 626" role="img" aria-label="' + esc(label(target)) + '">';
    // 外框：上方是小舞台那頭、下方圓弧是入口
    s += '<path class="wall" d="M267 97 L240 97 L240 130 L267 130 L267 215 L295 215 L295 350 L240 350 L240 505 A 85 77 0 0 1 70 505 L70 358 L0 358 L0 215 L43 215 L43 130 L70 130 L70 97 L43 97 L49 68 L65 32 L109 32 L109 13 L204 13 L204 32 L242 32 L265 68 Z"/>';
    // 小舞台
    s += '<circle class="stage" cx="155" cy="110" r="56"/><text class="lbl stg" x="155" y="110">' + esc(T("舞台")) + '</text>';
    // 兩側 150 吋螢幕
    s += '<rect class="scr" x="265" y="272" width="7" height="68" rx="3"/><rect class="scr" x="42" y="230" width="7" height="67" rx="3"/>';
    s += '<text class="lbl scrl" x="282" y="306" transform="rotate(90 282 306)">' + esc(T("螢幕")) + '</text>';
    s += '<text class="lbl scrl" x="31" y="263" transform="rotate(-90 31 263)">' + esc(T("螢幕")) + '</text>';
    // 路線：從入口沿中間走道到那一桌
    if (t) {
      var path = "M152 596 L163 560 L163 " + t.y + " L" + (t.x + (t.x < 163 ? 34 : -34)) + " " + t.y;
      s += '<path class="route" d="' + path + '"/>';
    }
    // 桌子
    Object.keys(TABLES).forEach(function (k) {
      var b = TABLES[k], r = 22, on = k === target;
      s += '<g class="tb' + (on ? " on" : "") + (b.main ? " main" : "") + '">';
      if (on) s += '<circle class="halo" cx="' + b.x + '" cy="' + b.y + '" r="' + (r + 15) + '"/>';
      // 椅子
      var n = b.main ? 12 : 10;   // 平面圖：每桌 10 張椅子，主桌 12
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2;
        s += '<circle class="ch" cx="' + (b.x + Math.cos(a) * (r + 7)).toFixed(1) + '" cy="' + (b.y + Math.sin(a) * (r + 7)).toFixed(1) + '" r="3.6"/>';
      }
      s += '<circle class="top" cx="' + b.x + '" cy="' + b.y + '" r="' + r + '"/>';
      s += '<text class="no" x="' + b.x + '" y="' + (b.y + (b.main ? 1 : 7)) + '">' + APP.MYNUM(k) + "</text>";
      if (b.main) s += '<text class="sub" x="' + b.x + '" y="' + (b.y + 13) + '">' + (LANG === "my" ? "အဓိက" : "主桌") + "</text>";
      s += "</g>";
    });
    // 入口
    s += '<g class="door"><path d="M152 622 L152 592 M143 603 L152 591 L161 603"/></g>';
    s += '<text class="lbl ent" x="168" y="612">' + esc(T("入口")) + "</text>";
    return s + "</svg>";
  }

  // ---------- 畫面 ----------
  var form = $("sForm"), nameEl = $("sName"), out = $("sMsg"), res = $("sRes"), btn = $("sBtn");
  function say(t, cls) { out.textContent = t; out.className = "msg " + (cls || ""); }

  // 結果：先出一張電影票，按「撕票入場」後才顯示那一桌（呼應電影院求婚、開場影片電影預告）
  function show(r, torn) {
    try { localStorage.setItem("mySeatAt", String(APP.now())); } catch (e) {}   // 哪一天看過座位（婚禮當天迎賓時，前幾天看過的還是推找座位；新人 12-19）
    var k = tkey(r.table), t = TABLES[k], my = LANG === "my";
    var hall = my ? "ရုံ " + APP.MYNUM(k) : "第 " + k + " 廳";
    var eq = k === "1" ? (my ? "＝ အဓိကစားပွဲ" : "＝ 主桌") : (my ? "＝ စားပွဲ " + APP.MYNUM(k) : "＝ 第 " + k + " 桌");
    res.innerHTML =
      '<div class="ticket' + (torn ? " torn" : "") + '" id="tk">' +
        '<div class="tk-head">' +
          '<p class="tk-now">★ NOW SHOWING ★</p>' +
          '<p class="tk-brand">' + esc(T("皓柔影城")) + '</p>' +
          '<p class="tk-film">Our Love Story</p>' +
        '</div>' +
        '<div class="tk-body">' +
          '<img class="tk-art" src="img/pose/cinema.webp" alt="">' +
          '<div class="tk-info">' +
            '<div><small>' + esc(T("日期")) + '</small><b>2027.03.13 ' + esc(T("(六)")) + '</b></div>' +
            '<div><small>' + esc(T("開演")) + '</small><b>12:00</b></div>' +
          '</div>' +
          (r.name ? '<div class="tk-guest"><small>' + esc(T("貴賓")) + '</small><b>' + esc(r.name) + '</b></div>' : "") +
        '</div>' +
        '<div class="tk-perf"><i></i></div>' +
        '<div class="tk-stub">' +
          '<span class="tk-ring"><b>' + APP.MYNUM(k) + '</b></span>' +
          '<span class="tk-hall"><small>' + esc(T("影廳")) + ' · HALL</small><b>' + esc(hall) + '</b><em>' + esc(eq) + '</em></span>' +
        '</div>' +
      '</div>' +
      '<button class="bigbtn tearbtn" type="button" id="sTear"' + (torn ? " hidden" : "") + '>✂ ' + esc(T("撕票入場")) + '</button>' +
      '<button class="retear" type="button" id="sRetear"' + (torn ? "" : " hidden") + '>✂ ' + esc(T("再撕一次")) + '</button>' +   // 12-23 新人：剪票只能玩一次好可惜
      '<div class="afterTear" id="sAfter"' + (torn ? "" : " hidden") + '>' +
        (t ? '<p class="dir">' + esc(my ? t.my : t.zh) + "</p>" : "") +
        (r.family ? '<p class="fam">♡ ' + esc(T("同行的家人也在這一桌")) + "</p>" : "") +
        mapSvg(r.table) +
        nextCard() +
        '<button class="bigbtn ghost" type="button" id="sAgain">' + esc(T("換一個名字找")) + "</button>" +
      "</div>";
    res.hidden = false; form.hidden = true;
    var ng = $("sNextGo"), nh = $("sNextHome");
    if (ng) ng.onclick = function () { APP.recGo(this.getAttribute("data-g")); };
    if (nh) nh.onclick = function () { location.hash = "#/"; };
    var nw = $("sNextWish"); if (nw) nw.onclick = function () { APP.recGo("wish"); };
    $("sAgain").onclick = function () { res.hidden = true; form.hidden = false; nameEl.focus(); };
    function tear(first) {
      var tk = $("tk"); tk.classList.add("tearing");
      try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
      $("sTear").hidden = true; $("sRetear").hidden = true;
      setTimeout(function () {
        tk.classList.add("torn"); $("sRetear").hidden = false;
        if (!first) return;
        var af = $("sAfter"); af.hidden = false; af.classList.add("show");
        try { var m = JSON.parse(localStorage.getItem("mySeat") || "null"); if (m) { m.torn = 1; localStorage.setItem("mySeat", JSON.stringify(m)); } } catch (e) {}
        setTimeout(function () { af.scrollIntoView({ behavior: "smooth", block: "start" }); }, 250);
      }, 900);
    }
    $("sTear").onclick = function () { tear(true); };
    $("sRetear").onclick = function () {   // 票根接回去 → 再撕一次（座位說明不收起來）
      var tk = $("tk"); tk.classList.remove("torn", "tearing"); tk.classList.add("mend"); this.hidden = true;
      setTimeout(function () { tk.classList.remove("mend"); tear(false); }, 700);
    };
  }

  // 找到座位以後：告訴大家「接下來可以做什麼」，不會以為網頁只能找座位
  function nextCard() {
    // 婚禮前（3/13 之前）：主推當天交通（截圖存起來），次推寫祝福（新人 2026-12-15）；3/13 當天照各階段推薦
    if (APP.beforeDay && APP.beforeDay()) {
      var href = (document.documentElement.classList.contains("my") ? "../#my-invite" : "../#details");
      return '<div class="nextcard"><p class="nk">' + esc(T("找到座位了！接下來可以 ♡")) + "</p>" +
        '<a class="bigbtn" id="sNextWay" href="' + href + '">' + esc(T("當天怎麼去 🚇")) + "</a>" +
        "<small>" + esc(T("💡 截圖存起來，當天不用再查")) + "</small>" +
        '<button class="nkalso" type="button" id="sNextWish">' + esc(T("也可以：寫一句祝福 ✍️")) + "</button>" +
        '<button class="bigbtn ghost" type="button" id="sNextHome">' + esc(T("回首頁看看還能玩什麼")) + "</button></div>";
    }
    var r = APP.recNow ? APP.recNow() : null, go = r && r.go && r.go !== "seat" ? r : null;
    return '<div class="nextcard"><p class="nk">' + esc(T("找到座位了！接下來可以 ♡")) + "</p>" +
      (go ? "<b>" + esc(T(go.t)) + "</b>" + (go.s ? "<small>" + esc(T(go.s)) + "</small>" : "") +
        '<button class="bigbtn" type="button" id="sNextGo" data-g="' + go.go + '">' + esc(T(go.b)) + "</button>" : "") +
      '<button class="bigbtn ghost" type="button" id="sNextHome">' + esc(T("回首頁看看還能玩什麼")) + "</button></div>";
  }

  // ---------- 專屬小卡：沒辦法出席、但打名字來找座位的親友（新人 2026-12-13 確認文字） ----------
  // 不顯示「找不到」，改成一張溫柔、低調的小卡；不存進「我的座位」，也不出現在其他地方
  var NOTE = {
    keys: ["鄒依縈", "依縈"],
    lines: ["依縈，謝謝妳的祝福 🤍", "這次雖然沒辦法一起，\n但妳一直在我們心裡的位子。", "等妳方便的時候，\n再約妳吃飯，聽妳說說近況。"],
    sign: "— 良柔＆俊皓"
  };
  function noteFor(n) {
    n = String(n || "").replace(/[\s·．.]/g, "").replace(/邹/g, "鄒").replace(/萦/g, "縈").replace(/(同學|小姐|醫師)$/, "");
    return NOTE.keys.indexOf(n) >= 0 ? NOTE : null;
  }
  function showNote(nt) {
    res.innerHTML =
      '<div class="ncard">' +
        nt.lines.map(function (l, i) { return '<p class="' + (i ? "n-line" : "n-first") + '">' + esc(l) + "</p>"; }).join("") +
        '<p class="n-sign">' + esc(nt.sign) + "</p>" +
      "</div>" +
      '<button class="bigbtn ghost" type="button" id="sAgain">' + esc(T("換一個名字找")) + "</button>";
    res.hidden = false; form.hidden = true; say("");
    $("sAgain").onclick = function () { res.hidden = true; form.hidden = false; nameEl.value = ""; nameEl.focus(); };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = nameEl.value.replace(/\s+/g, "").trim();
    if (!n) { say(T("請輸入您的姓名"), "err"); return; }
    if (APP.hasMy(n)) { say(T("名字請用中文或英文輸入"), "err"); return; }
    var nt = noteFor(n); if (nt) { showNote(nt); return; }
    btn.disabled = true; say(T("查詢中…"));
    var p = DEMO ? new Promise(function (ok) { setTimeout(function () { ok(/^找不到/.test(n) ? { ok: true, found: false } : { ok: true, found: true, table: DEMO_T || "5", name: n, family: true }); }, 400); })
                 : APP.call({ action: "seat", name: n }, 4);
    p.then(function (j) {
      if (j && j.ok && j.found) {
        var r = { table: String(j.table), name: j.name || "", family: !!j.family };
        try { localStorage.setItem("mySeat", JSON.stringify(r)); } catch (e2) {}
        say(""); show(r); APP.seatTile && APP.seatTile();
      } else if (j && j.err === "notopen") say(T("3/10 開放查詢 ♡"));
      else { out.innerHTML = "<b>" + esc(T("請輸入完整姓名再試一次 ♡")) + "</b><br><small>" + esc(T("還是找不到的話，請到入口的收禮桌詢問，我們幫您找")) + "</small>"; out.className = "msg err"; }
    }).catch(function () { say(T("網路不穩，請再按一次"), "err"); })
      .then(function () { btn.disabled = false; });
  });

  // 首頁那一格：查過就直接顯示桌號；3/10 前顯示「3/10 開放」
  function open() { return true; }   // 網址 3/10 才發給賓客，所以不另外鎖日期
  APP.seatTile = function () {
    var tile = document.querySelector('.tile[data-f="seat"]'), st = tile.querySelector(".s"), mine = null;
    try { mine = JSON.parse(localStorage.getItem("mySeat") || "null"); } catch (e) {}
    tile.classList.toggle("off", !open());
    if (mine && TABLES[tkey(mine.table)]) { st.textContent = label(mine.table); st.classList.add("on"); }
    else { st.textContent = open() ? T("找您的座位") : T("3/10 開放"); st.classList.toggle("on", open()); }
  };

  APP.viewHooks.push(function (v) {
    if (v !== "seat") return;
    var mine = null; try { mine = JSON.parse(localStorage.getItem("mySeat") || "null"); } catch (e) {}
    if (mine && TABLES[tkey(mine.table)]) show(mine, mine.torn); else { res.hidden = true; form.hidden = false; autoFind(); }
  });
  // LINE 連過來帶了名字：自動幫他查一次；查不到就安靜停在輸入畫面（不跳錯誤）
  var autoDone = false;
  function autoFind() {
    if (autoDone || !APP.lineName) return; autoDone = true;
    nameEl.value = APP.lineName;
    var n = APP.lineName.replace(/\s+/g, "");
    var nt = noteFor(n); if (nt) { showNote(nt); return; }
    btn.disabled = true; say(T("查詢中…"));
    var p = DEMO ? Promise.resolve(/^找不到/.test(n) ? { ok: true, found: false } : { ok: true, found: true, table: DEMO_T || "5", name: n, family: false })
                 : APP.call({ action: "seat", name: n }, 3);
    p.then(function (j) {
      say("");
      if (j && j.ok && j.found) {
        var r = { table: String(j.table), name: j.name || "", family: !!j.family };
        try { localStorage.setItem("mySeat", JSON.stringify(r)); } catch (e2) {}
        show(r); APP.seatTile && APP.seatTile();
      }
    }).catch(function () { say(""); }).then(function () { btn.disabled = false; });
  }
  APP.langHooks.push(function () { APP.seatTile(); if (!res.hidden) { var m = null; try { m = JSON.parse(localStorage.getItem("mySeat") || "null"); } catch (e) {} if (m) show(m, m.torn); } });
  document.querySelectorAll("#seatView [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  document.querySelectorAll("#seatView [data-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-ph")); });
  APP.seatTile();
  if (APP.view === "seat") APP.viewHooks[APP.viewHooks.length - 1]("seat");
})();
