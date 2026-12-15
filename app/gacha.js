// 皓柔扭蛋：轉一下 → 掉出扭蛋 → 打開是一張小卡（新人卡通＋一句搞笑字幕）＋「我的收藏」
// 目前小卡用開場影片的卡通；之後新人挑好照片，改 CARDS 的 img、t 就好（純前端，不需要 Apps Script）
// 預覽：index.html?demo=1#/gacha（&gopen=c30 直接打開某張；&gown=12 假裝已收集 12 張）
(function () {
  var T = APP.T, MY = APP.MY;
  // [圖, 字幕, 稀有度, 開場影片前的字幕, 開場影片前的圖, 影片前的小字（沒寫就是「開場影片見」）]　一般 N（12 張）＋影片前後會變身的梗卡 SR（8 張）＝20
  // 照故事排：第一章 兩個內科醫師（1–4）／第二章 交往日常（5–12，最後是求婚）／第三章 婚禮當天（13–20）
  var CARDS = [
    ["n_chart", "主訴：想娶我（已四年）", "N"],
    ["n_temp", "新郎發燒了（愛的）", "N"],
    ["n_steth", "心跳 180，建議立即結婚", "N"],
    ["n_pager", "今天誰值班？？", "N"],
    ["c12b", "跨腿腿，一跨就是四年", "SR", "一起追劇，坐得很端正", "c12a"],
    ["c14b", "追劇追到哭成兩人份 🧻", "SR", "邊吃飯邊追劇，很平靜", "c14a"],
    ["c13a", "抓抓攻擊！抓好抓滿", "SR", "抱好抱滿 ♡", "c13b"],
    ["c15b", "燕麥粥太好吃，減肥失敗", "SR", "兩個人的減肥計畫", "c15a"],
    ["n_steal", "你的就是我的", "N", "紳士的新郎，優雅的晚餐", "n_dine", "這張等一下會變身喔 👀"],
    ["c10d", "品貌非凡、玉樹臨風……但其實是大胃王 🍔", "SR", "斯文的新郎，優雅吃雞腿", "c10b"],
    ["c11d", "一笑傾城、再笑傾國……但其實是瞌睡蟲 💤", "SR", "優雅的新娘，小憩一下 ☁️", "c11b"],
    ["c30", "她以為只是來看電影……", "SR", "約會：一起看電影 🍿", "c29"],
    ["n_flow", "新郎：流程是什麼？｜新娘：早背好了 😌", "N"],
    ["n_kiss", "新郎的妝，是新娘化的 💋", "N"],
    ["n_dress", "今天的主角，一目了然", "N"],
    ["n_vow", "誓詞字數，各自努力", "N"],
    ["n_drunk", "才敬到第三桌……", "N"],
    ["n_smile", "笑了三小時，臉已經僵了", "N"],
    ["n_shoes", "新娘的腳，終於自由了", "N"],
    ["n_tired", "婚禮結束後的我們", "N"]
  ];


  // 開場影片前：梗卡用平常版本的圖和字幕
  function pic(c) { return !APP.unlocked() && c[4] ? c[4] : c[0]; }
  function cap(c) { return !APP.unlocked() && c[3] ? c[3] + "\n" + T(c[5] || "這張背後有故事，開場影片見 👀") : c[1]; }
  var add = {
    "皓柔扭蛋": "ကံစမ်း ဆေးတောင့်", "轉一下抽一張小卡": "လှည့်ပြီး ကတ်ယူပါ",
    "轉一下 ♡": "လှည့်မည် ♡", "這小時還可以轉": "ဤနာရီ လှည့်နိုင်သေး", "次": "ကြိမ်",
    "我的收藏": "ကျွန်ုပ်၏ စုဆောင်းမှု", "點一下打開扭蛋": "ဆေးတောင့်ကို နှိပ်ပြီး ဖွင့်ပါ",
    "收進收藏 ♡": "သိမ်းမည် ♡", "收進收藏了": "သိမ်းပြီးပါပြီ",
    "點圖片可以再看一次": "ပုံကို နှိပ်ပြီး ပြန်ကြည့်နိုင်ပါသည်",
    "再收集": "နောက်ထပ်", "張，就能打開皓柔故事": "ကတ် စုရင် ဇာတ်လမ်းကို ဖွင့်နိုင်ပါမယ်",
    "🎉 集滿 20 張了！": "🎉 ကတ် ၂၀ ခု စုပြီးပါပြီ!", "20 張小卡，其實是一個故事 ♡": "ကတ် ၂၀ ခုက ဇာတ်လမ်းတစ်ပုဒ်ပါ ♡",
    "新人進場後，就能打開皓柔故事 📖": "သတို့သား သတို့သမီး ဝင်ရောက်ပြီးနောက် ဇာတ်လမ်းကို ဖွင့်နိုင်ပါမယ် 📖",
    "📖 打開皓柔故事": "📖 ဇာတ်လမ်းကို ဖွင့်မည်", "等一下再看": "နောက်မှ ကြည့်မည်",
    "集滿啦！打開皓柔故事": "အကုန်စုပြီးပါပြီ! ကျွန်ုပ်တို့၏ ဇာတ်လမ်းကို ဖွင့်ကြည့်ပါ", "20 張小卡，串成一個故事 ♡": "ကတ် ၂၀ ခုဖြင့် ဇာတ်လမ်းတစ်ပုဒ် ♡",
    "開場影片播完後，可以打開皓柔故事 📖": "ဖွင့်ပွဲဗီဒီယို ပြီးရင် ဇာတ်လမ်းကို ဖွင့်ကြည့်နိုင်ပါမယ် 📖",
    "▶ 自動播放": "▶ အလိုအလျောက် ဖွင့်ရန်", "❚❚ 暫停": "❚❚ ခဏရပ်ရန်",
    "‹ 上一頁": "‹ နောက်သို့", "下一頁 ›": "ရှေ့သို့ ›", "回到收藏 ♡": "စုဆောင်းမှုသို့ ပြန်သွားမည် ♡",
    "謝謝你，陪我們走完這個故事 ♡": "ဒီဇာတ်လမ်းကို အတူလျှောက်ပေးလို့ ကျေးဇူးတင်ပါတယ် ♡",
    "這張背後有故事，開場影片見 👀": "ဒီကတ်နောက်မှာ ဇာတ်လမ်းရှိတယ်၊ ဖွင့်ပွဲဗီဒီယိုမှာ တွေ့ရမယ် 👀", "這張等一下會變身喔 👀": "ဒီကတ် ခဏနေရင် ပြောင်းသွားမယ် 👀",
    "第一章　兩個內科醫師": "အခန်း ၁ — ဆရာဝန်နှစ်ဦး", "第二章　交往日常": "အခန်း ၂ — ချစ်သူဘဝ", "第三章　婚禮當天": "အခန်း ၃ — မင်္ဂလာနေ့",
    "影片前": "ဗီဒီယို မတိုင်မီ", "影片後": "ဗီဒီယို ပြီးနောက်",
    "點卡片翻面，看影片前的樣子": "ကတ်ကို နှိပ်ပြီး လှန်ကြည့်ပါ", "點卡片翻回影片後": "ကတ်ကို နှိပ်ပြီး ပြန်လှန်ပါ", "集滿啦！謝謝你這麼愛我們 ♡": "အကုန်စုပြီးပါပြီ! ချစ်ပေးလို့ ကျေးဇူးပါ ♡",
    "轉轉看，收集所有俊皓和良柔的小卡！": "လှည့်ပြီး ကတ်အားလုံး စုဆောင်းပါ!",
    "開場影片播完後，卡片會更新喔 👀": "ဖွင့်ပွဲဗီဒီယို ပြီးရင် ကတ်တွေ ပြောင်းလဲပါမယ် 👀",
    "有些卡會變身喔！": "ကတ်အချို့ ပြောင်းသွားပါမယ်!"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  var qs = location.search;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function own() { try { return JSON.parse(localStorage.getItem("gachaOwn") || "{}"); } catch (e) { return {}; } }
  function saveOwn(o) { try { localStorage.setItem("gachaOwn", JSON.stringify(o)); } catch (e) {} }
  var gown = (qs.match(/[?&]gown=(\d+)/) || [])[1];
  if (gown) { var o = {}; CARDS.slice(0, +gown).forEach(function (c) { o[c[0]] = 1; }); saveOwn(o); }

  // 扭蛋機（SVG）
  var COLORS = [["#F3A9B3", "#fff"], ["#E8CFA3", "#fff"], ["#C9727A", "#FCE9EC"], ["#FBEDEA", "#E8CFA3"], ["#D9B06C", "#FFF6E6"], ["#F8C6CD", "#fff"]];
  function machine() {
    var balls = "", pos = [[96, 96], [128, 84], [162, 92], [80, 126], [114, 120], [148, 124], [180, 122], [98, 152], [132, 150], [166, 152], [118, 176], [150, 178], [190, 150], [72, 156]];
    pos.forEach(function (p, i) {
      var c = COLORS[i % COLORS.length];
      balls += '<g class="ball" style="animation-delay:' + (i * 0.05) + 's"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + c[1] + '"/><path d="M' + (p[0] - 15) + " " + p[1] + " A15 15 0 0 1 " + (p[0] + 15) + " " + p[1] + ' Z" fill="' + c[0] + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="none" stroke="rgba(90,53,48,.18)"/><ellipse cx="' + (p[0] - 6) + '" cy="' + (p[1] - 7) + '" rx="4" ry="2.5" fill="rgba(255,255,255,.75)"/></g>';
    });
    return '<svg viewBox="0 0 260 330" class="mach" aria-hidden="true">' +
      '<defs><radialGradient id="gl" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#EBC9C4" stop-opacity=".35"/></radialGradient>' +
      '<linearGradient id="bd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#B9474F"/><stop offset="1" stop-color="#7E2530"/></linearGradient>' +
      '<linearGradient id="gd" x1="0" x2="1"><stop offset="0" stop-color="#E8CFA3"/><stop offset=".5" stop-color="#C08A4A"/><stop offset="1" stop-color="#E8CFA3"/></linearGradient>' +
      '<clipPath id="gc"><circle cx="130" cy="128" r="96"/></clipPath></defs>' +
      '<rect x="112" y="14" width="36" height="14" rx="5" fill="url(#gd)"/>' +
      '<circle cx="130" cy="128" r="100" fill="url(#gd)"/><circle cx="130" cy="128" r="96" fill="#FFF8F6"/>' +
      '<g clip-path="url(#gc)" class="balls">' + balls + '</g>' +
      '<circle cx="130" cy="128" r="96" fill="url(#gl)"/><path d="M68 78 A80 80 0 0 1 120 42" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>' +
      '<path d="M44 214 Q44 226 56 226 L204 226 Q216 226 216 214 L224 312 Q224 322 214 322 L46 322 Q36 322 36 312 Z" fill="url(#bd)"/>' +
      '<rect x="40" y="222" width="180" height="10" rx="5" fill="url(#gd)"/>' +
      '<text x="130" y="254" text-anchor="middle" class="mtitle">皓柔扭蛋</text>' +
      '<g class="knob"><circle cx="96" cy="286" r="22" fill="url(#gd)"/><circle cx="96" cy="286" r="16" fill="#FFF6E6"/><rect x="80" y="282" width="32" height="8" rx="4" fill="#C08A4A"/></g>' +
      '<rect x="146" y="268" width="56" height="38" rx="10" fill="#5E1A22"/><rect x="150" y="272" width="48" height="12" rx="6" fill="#4A121A" opacity=".7"/>' +
      '<text x="174" y="300" text-anchor="middle" class="mout">▼</text>' +
      '</svg>';
  }
  $("gMach").innerHTML = machine();

  function render() {
    var o = own(), n = CARDS.filter(function (c) { return o[c[0]]; }).length;
    $("gSpin").disabled = busy;
    // 集滿後：按鈕變成「打開皓柔故事」（影片前先不顯示）
    var full = CARDS.every(function (c) { return o[c[0]]; }), sp = $("gSpin").querySelector("span");
    sp.setAttribute("data-i", full ? "📖 打開皓柔故事" : "轉一下 ♡"); sp.textContent = T(sp.getAttribute("data-i"));
    $("gSpin").hidden = full && !APP.unlocked();
    $("gLeft").innerHTML = APP.unlocked() ? "" : '<span class="gnote"><b>' + esc(T("開場影片播完後，卡片會更新喔 👀")) + "</b>" + esc(T("有些卡會變身喔！")) + "</span>";
    $("gCount").innerHTML = "<b>" + APP.MYNUM(n) + "</b> / " + APP.MYNUM(CARDS.length);
    $("gBar").style.width = (n / CARDS.length * 100) + "%";
    var full = n === CARDS.length;
    $("gGoal").innerHTML = full ? "" : "📖 " + esc(T("再收集")) + " <b>" + APP.MYNUM(CARDS.length - n) + "</b> " + esc(T("張，就能打開皓柔故事"));
    $("gGrid").innerHTML = (full ? (APP.unlocked()
        ? '<button type="button" class="gfull gopen" id="gOpenStory"><img src="img/logo.webp" alt=""><span><b>' + esc(T("集滿啦！打開皓柔故事")) + "</b><small>" + esc(T("20 張小卡，串成一個故事 ♡")) + '</small></span><i>›</i></button>'
        : '<div class="gfull"><img src="img/logo.webp" alt=""><span><b>' + esc(T("集滿啦！謝謝你這麼愛我們 ♡")) + "</b><small>" + esc(T("開場影片播完後，可以打開皓柔故事 📖")) + "</small></span></div>") : "") +
      CARDS.map(function (c, i) {
        var head = i === 0 ? "第一章　兩個內科醫師" : i === 4 ? "第二章　交往日常" : i === 12 ? "第三章　婚禮當天" : "";
        var has = o[c[0]];
        return (head ? '<p class="gch">' + esc(T(head)) + "</p>" : "") + '<button type="button" class="gc ' + c[2] + (c[4] ? " flip" : "") + (has ? " has" : "") + '" data-k="' + c[0] + '">' +
          (has ? '<img loading="lazy" src="img/gacha/' + pic(c) + '.webp" alt="">' : '<span class="q">' + "?" + "</span>") +
          '<small>' + APP.MYNUM(i + 1) + "</small>" + "" + (has && c[4] ? (APP.unlocked() ? '<i class="fl' + (seenFlip()[c[0]] ? "" : " pulse") + '">↻</i>' : '<i class="fl lk">🔒</i>') : "") + "</button>";
      }).join("");
  }
  $("gGrid").addEventListener("click", function (e) {
    var b = e.target.closest(".gc.has"); if (!b) return; showCard(b.getAttribute("data-k"), false);
  });

  // 不會抽到重複：只從還沒有的卡裡抽；稀有卡權重低，通常留到後面才出現
  var W = { N: 1, SR: 0.5 };
  function drawable() {
    var o = own();
    return CARDS.filter(function (c) { return !o[c[0]]; });
  }
  function draw() {
    var pool = drawable(); if (!pool.length) return null;
    var tot = pool.reduce(function (s, c) { return s + W[c[2]]; }, 0), r = Math.random() * tot;
    for (var i = 0; i < pool.length; i++) { r -= W[pool[i][2]]; if (r <= 0) return pool[i][0]; }
    return pool[pool.length - 1][0];
  }
  var busy = false;
  $("gSpin").onclick = function () {
    if (busy) return;
    var o = own(), done = CARDS.every(function (c) { return o[c[0]]; });
    if (done) { if (APP.unlocked()) openStory(); return; }
    var k = draw();
    if (!k) return;
    busy = true; render();
    var box = $("gMachBox");
    box.classList.remove("spin", "drop"); void box.offsetWidth; box.classList.add("spin");
    try { navigator.vibrate && navigator.vibrate([30, 40, 30, 40, 30]); } catch (e) {}
    var cap = $("gCap"), col = COLORS[Math.floor(Math.random() * COLORS.length)];
    cap.style.setProperty("--c1", col[0]); cap.style.setProperty("--c2", col[1]);
    // 扭蛋掉出來後自動打開（不用再點一次）
    setTimeout(function () { box.classList.add("drop"); cap.hidden = false; cap.setAttribute("data-k", k); }, 1300);
    setTimeout(function () { $("gCap").click(); }, 2100);
  };
  $("gCap").onclick = function () {
    var k = this.getAttribute("data-k"); if (!k) return;
    this.classList.add("open");
    var self = this;
    setTimeout(function () { self.hidden = true; self.classList.remove("open"); $("gTap").hidden = true; $("gMachBox").classList.remove("spin", "drop"); showCard(k, true); }, 520);
  };

  // 新人進場後，有影片前後兩種版本的卡可以點一下翻面
  var flipK = null, flipBefore = false;
  function face(c, i, isNew, before) {
    var img = before ? c[4] : pic(c), t = before ? c[3] : cap(c), canFlip = c[4] && APP.unlocked();
    return (isNew ? '<span class="new">NEW!</span>' : "") +
      '<div class="gimg"><img src="img/gacha/' + img + '.webp" alt=""></div><p class="gtxt">' + esc(t).replace("｜", "<br>").replace("\n", "<br><small>") + (t.indexOf("\n") > 0 ? "</small>" : "") + "</p>" +
      '<p class="gno">No.' + APP.MYNUM(i + 1) + " / " + APP.MYNUM(CARDS.length) + (canFlip ? "・" + esc(T(before ? "影片前" : "影片後")) : "") + "</p>" +
      (canFlip ? '<p class="gflip">↻ ' + esc(T(before ? "點卡片翻回影片後" : "點卡片翻面，看影片前的樣子")) + "</p>" : "");
  }
  // 影片後還沒點開看過的變身卡，↻ 會閃
  function seenFlip() { try { return JSON.parse(localStorage.getItem("gachaSeenFlip") || "{}"); } catch (e) { return {}; } }
  function markSeen(k) { var s = seenFlip(); if (!s[k]) { s[k] = 1; try { localStorage.setItem("gachaSeenFlip", JSON.stringify(s)); } catch (e) {} } }
  var lastNew = "";
  function showCard(k, fresh) {
    var o = own(), isNew = fresh && !o[k];
    if (fresh) { o[k] = (o[k] || 0) + 1; saveOwn(o); }
    lastNew = fresh ? k : "";
    var i = CARDS.findIndex(function (c) { return c[0] === k; }), c = CARDS[i];
    var m = $("gModal"), card = $("gCard");
    flipK = k; flipBefore = false;
    card.className = "gcard " + c[2] + (c[4] ? " flip" : "") + (c[4] && APP.unlocked() ? " canflip" : "");
    card.innerHTML = face(c, i, isNew, false);
    if (c[4] && APP.unlocked()) markSeen(k);
    m.hidden = false; m.classList.remove("pop"); void m.offsetWidth; m.classList.add("pop");
    busy = false; render();
  }
  $("gCard").addEventListener("click", function () {
    var card = this; if (!card.classList.contains("canflip") || card.classList.contains("flipping")) return;
    var i = CARDS.findIndex(function (c) { return c[0] === flipK; }), c = CARDS[i];
    $("gModal").classList.remove("pop");
    card.classList.add("flipping");
    setTimeout(function () { flipBefore = !flipBefore; card.innerHTML = face(c, i, false, flipBefore); card.classList.toggle("isback", flipBefore); card.classList.remove("flipping"); card.classList.add("flipin"); }, 230);
    setTimeout(function () { card.classList.remove("flipin"); }, 480);
  });
  // ---------- 皓柔故事 ----------
  // 每頁：[卡片, 前面的文字, 後面補一句（可省略）]；卡片的字幕放中間、用粉紅色
  var STORY_INTRO = "在一個訊息總是隔很久才回的世界，經過家人介紹，俊皓認識了良柔。先告白的是他，接著是台北到高雄、兩年的遠距離。後來良柔考上台大內科、搬到台北，兩個人終於在同一間醫院、同一條走廊上了。";
  var STORY = {
    n_chart: ["某天門診，病人坐得端正、臉紅紅地說出他的主訴。醫師面不改色地打進病歷——"],
    n_temp: ["這位病人最常出現的症狀，是一看到醫師就臉紅。額溫槍一量，診斷很明確——"],
    n_steth: ["換醫師戴上聽診器，兩顆心跳得一樣快——"],
    n_pager: ["只是同一間醫院的戀愛，最大的敵人是 call 機。好不容易等到一個吻，口袋裡的公務機偏偏響了——"],
    c12b: ["下班後的時光，從沙發開始。一起追劇，一開始還坐得很端正，後來腳就自然地跨上去了——"],
    c14b: ["劇情一到感人的地方，兩個人同時淚崩，客廳那盒衛生紙辛苦了——"],
    c13a: ["哭完抱一下。良柔的手在背後抓呀抓，抓住、滑掉、再抓住——"],
    c15b: ["為了穿上婚紗，兩個人決定一起減肥，每天煮燕麥粥。結果——"],
    n_steal: ["減肥失敗的另一個原因：俊皓吃完自己的，就來吃良柔的——"],
    c10d: ["難怪他的真面目是——"],
    c11d: ["而另一位主角，吃飽了就想睡——"],
    c30: ["直到那天，俊皓約良柔去看一場動畫電影。燈光暗下——", "沒想到，那天的主角是她自己。"],
    n_flow: ["2027 年 3 月 13 日，婚禮當天早上——"],
    n_dress: ["新娘一登場，裙擺就把新郎擠到旁邊——"],
    n_vow: ["交換誓詞的時候，新娘的誓詞長到拖地，新郎手上只有一張便利貼——"],
    n_kiss: ["化妝的時候，新娘順手也幫新郎「化」了一下——"],
    n_drunk: ["接著開始敬酒，新郎很快就開始轉圈圈——"],
    n_smile: ["拍了一整天的照，新郎嘴角抽筋，新娘幫他揉一揉——"],
    n_shoes: ["送完最後一位客人，新娘脫下高跟鞋，新郎默默捧著——"],
    n_tired: ["回到家，兩個人一起癱在沙發上——", "也是一輩子的開始。"]
  };
  var CHAP = { 0: "第一章　兩個內科醫師", 4: "第二章　交往日常", 12: "第三章　婚禮當天" };
  var sp = 0, SPN = CARDS.length + 2;   // 封面＋20 張＋結尾
  function storyPage() {
    var h;
    if (sp === 0) {
      h = '<div class="gscover"><img src="img/logo.webp" alt=""><p class="script">Our Story</p><h3>皓柔的故事</h3><p class="gst">' + esc(STORY_INTRO) + "</p></div>";
    } else if (sp === SPN - 1) {
      h = '<div class="gscover end"><img src="img/gacha/n_tired.webp" alt="" class="gsend"><h3>' + esc(T("謝謝你，陪我們走完這個故事 ♡")).replace("，", "，<br>").replace(" ♡", "&nbsp;♡") + '</h3><p class="gsname">俊皓 ♥ 良柔</p><p class="gsdate">2027 · 03 · 13</p></div>';
    } else {
      var i = sp - 1, c = CARDS[i], s = STORY[c[0]] || [""];
      var chap = CHAP[i] || (i < 4 ? CHAP[0] : i < 12 ? CHAP[4] : CHAP[12]);
      var fl = !!c[4];   // 有影片前後兩種的卡：先出現影片前，1.5 秒後自動翻成影片後
      h = '<p class="gschap">' + esc(chap) + '</p><div class="gsimg' + (fl ? " gsflip" : "") + '" id="gsImg"><img id="gsPic" src="img/gacha/' + (fl ? c[4] : c[0]) + '.webp" alt=""></div>' +
        '<p class="gst">' + esc(s[0]) + '</p><p class="gscap' + (fl ? " wait" : "") + '" id="gsCap">' + esc(c[1]).replace("｜", "<br>").replace(/……(?=.)/, "……<br>").replace(" ♡", "&nbsp;♡") + "</p>" +
        (s[1] ? '<p class="gst after' + (fl ? " wait" : "") + '" id="gsAfter">' + esc(s[1]) + "</p>" : "") +
        (fl ? '<p class="gstap" id="gsTap" hidden>↻ ' + esc(T("點圖片可以再看一次")) + "</p>" : "");
    }
    clearTimeout(gsTimer);
    var pg = $("gStoryPage"); pg.innerHTML = h; pg.classList.remove("in"); void pg.offsetWidth; pg.classList.add("in");
    $("gStoryNo").textContent = (sp + 1) + " / " + SPN;
    $("gStoryPrev").style.visibility = sp === 0 ? "hidden" : "";
    var nx = $("gStoryNext").querySelector("span"); nx.setAttribute("data-i", sp === SPN - 1 ? "回到收藏 ♡" : "下一頁 ›"); nx.textContent = T(nx.getAttribute("data-i"));
    if ($("gsImg") && $("gsImg").classList.contains("gsflip")) {
      var cc = CARDS[sp - 1], pre = new Image(); pre.src = "img/gacha/" + cc[0] + ".webp";
      gsTimer = setTimeout(function () { gsFlip(cc, true); }, 1000);
      $("gsImg").onclick = function () { clearTimeout(gsTimer); gsFlip(cc, !$("gsImg").classList.contains("after")); };
    }
    autoSched();
  }
  // 自動播放：每頁停的時間跟字數有關（至少 6 秒），變身卡多等翻面；最後一頁停下來
  var auto = false, autoT = null;
  function autoSched() {
    clearTimeout(autoT);
    var bar = $("gsProg"), sp1 = bar.querySelector("span");
    sp1.style.transition = "none"; sp1.style.width = "0";
    bar.hidden = !auto;
    if (!auto) return;
    if (sp === SPN - 1) { setAuto(false); return; }
    var len = $("gStoryPage").textContent.replace(/\s/g, "").length;
    var d = Math.max(6000, 2500 + len * 140) + ($("gsImg") && $("gsImg").classList.contains("gsflip") ? 1500 : 0);
    void sp1.offsetWidth; sp1.style.transition = "width " + d + "ms linear"; sp1.style.width = "100%";
    autoT = setTimeout(function () { if (sp < SPN - 1) { sp++; storyPage(); } }, d);
  }
  function setAuto(on) {
    auto = on;
    var b = $("gStoryAuto"), t = b.querySelector("span");
    b.classList.toggle("on", on);
    t.setAttribute("data-i", on ? "❚❚ 暫停" : "▶ 自動播放"); t.textContent = T(t.getAttribute("data-i"));
    if (on && sp === SPN - 1) { sp = 0; storyPage(); return; }
    autoSched();
  }
  $("gStoryAuto").onclick = function () { setAuto(!auto); };
  var gsTimer = null;
  function gsFlip(c, toAfter) {
    var box = $("gsImg"); if (!box) return;
    box.classList.add("turning");
    setTimeout(function () {
      $("gsPic").src = "img/gacha/" + (toAfter ? c[0] : c[4]) + ".webp";
      box.classList.toggle("after", toAfter); box.classList.remove("turning"); box.classList.add("turnin");
      $("gsCap").classList.toggle("wait", !toAfter); if (toAfter) { $("gsCap").classList.remove("pop"); void $("gsCap").offsetWidth; $("gsCap").classList.add("pop"); }
      if ($("gsAfter")) $("gsAfter").classList.toggle("wait", !toAfter);
      if (toAfter && $("gsTap")) $("gsTap").hidden = false;
      setTimeout(function () { box.classList.remove("turnin"); }, 320);
    }, 260);
  }
  function openStory() { sp = 0; $("gStory").hidden = false; document.body.style.overflow = "hidden"; storyPage(); }
  function closeStory() { clearTimeout(gsTimer); auto = false; clearTimeout(autoT); setAuto(false); $("gStory").hidden = true; document.body.style.overflow = ""; }
  $("gGrid").addEventListener("click", function (e) { if (e.target.closest("#gOpenStory")) openStory(); });
  $("gStoryPrev").onclick = function () { if (sp > 0) { sp--; storyPage(); } };
  $("gStoryNext").onclick = function () {
    // 變身卡還沒翻面就按下一頁：先翻面看答案，再按一次才換頁
    var box = $("gsImg");
    if (box && box.classList.contains("gsflip") && !box.classList.contains("after")) { clearTimeout(gsTimer); gsFlip(CARDS[sp - 1], true); return; }
    if (sp < SPN - 1) { sp++; storyPage(); } else closeStory();
  };
  $("gStoryX").onclick = closeStory;
  (function () {   // 左右滑也可以翻頁
    var x0 = null, el = $("gStory");
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (dx < -50) $("gStoryNext").click(); else if (dx > 50 && sp > 0) $("gStoryPrev").click();
    });
  })();
  var gs = (qs.match(/[?&]gstory=(\d+)/) || [])[1]; if (gs) setTimeout(function () { openStory(); sp = +gs; storyPage(); }, 600);

  // 集滿那一刻（或影片播完後第一次回來）自動跳出「打開皓柔故事」
  function fullNow() { var o = own(); return CARDS.every(function (c) { return o[c[0]]; }); }
  function storyPrompt() {
    if (APP.gated()) return;
    if (!fullNow()) return;
    var key = APP.unlocked() ? "gachaStoryAsked2" : "gachaStoryAsked1";
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (e) {}
    var u = APP.unlocked();
    $("gDoneT").textContent = T("🎉 集滿 20 張了！");
    $("gDoneS").textContent = T(u ? "20 張小卡，其實是一個故事 ♡" : "新人進場後，就能打開皓柔故事 📖").replace(/ (\S+)$/, "\u00a0$1").replace("，", "，\n");
    $("gDoneGo").hidden = !u; $("gDone").hidden = false;
  }
  $("gDoneGo").onclick = function () { $("gDone").hidden = true; openStory(); };
  $("gDoneX").onclick = function () { $("gDone").hidden = true; };
  APP.viewHooks.push(function (v) { if (v === "gacha" && !APP.gated()) setTimeout(storyPrompt, 400); });
  APP.unlockHooks.push(function () { if (APP.view === "gacha") setTimeout(storyPrompt, 400); });
  if (APP.view === "gacha") setTimeout(storyPrompt, 600);   // 直接打開扭蛋頁的情況
  // 收進收藏：捲到下面的收藏區、剛抽到那張閃一下，大家才知道下面有收藏
  function showInGrid() {
    var k = lastNew; lastNew = ""; if (!k) return;
    var el = $("gGrid").querySelector('[data-k="' + k + '"]'); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("justgot"); void el.offsetWidth; el.classList.add("justgot");
    var o = own(), n = CARDS.filter(function (c) { return o[c[0]]; }).length;
    if (APP.toast) APP.toast(LANG_MY() ? T("收進收藏了") + " " + APP.MYNUM(n) + "/" + APP.MYNUM(CARDS.length) : "收進收藏了 ♡ 目前 " + n + " / " + CARDS.length + " 張");
  }
  function LANG_MY() { return document.documentElement.classList.contains("my"); }
  $("gClose").onclick = function () { $("gModal").hidden = true; setTimeout(showInGrid, 150); setTimeout(storyPrompt, 1600); };
  $("gModal").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  // 點卡片本身＝收進收藏；點扭蛋機＝轉一下（跟下面的大按鈕一樣）
  $("gCard").addEventListener("click", function () { if (this.classList.contains("canflip")) return; $("gClose").click(); });   // 可翻面的變身卡：點卡片是翻面（新人 12-15），收藏請按下面的按鈕
  $("gMachBox").addEventListener("click", function () {
    var b = $("gSpin"); if (APP.gated() || busy || b.disabled || b.hidden || !$("gCap").hidden) return;
    b.click();
  });

  APP.viewHooks.push(function (v) { if (v === "gacha") render(); });
  APP.unlockHooks.push(function () { render(); });
  APP.langHooks.push(render);
  document.querySelectorAll("#gachaView [data-i],#gModal [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  setInterval(function () { if (APP.view === "gacha" && !busy) render(); }, 30000);
  render();
  var go = (qs.match(/[?&]gopen=(\w+)/) || [])[1]; if (go) setTimeout(function () { showCard(go, true); }, 500);
  if (/[?&]gdrop=1/.test(qs)) setTimeout(function () { $("gSpin").click(); }, 400);
})();
