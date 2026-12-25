// 祝福簽名簿：留名字＋一句話＋貼圖 → 存進試算表「祝福」分頁；下面列出大家的祝福
// 預覽：index.html?demo=1#/wish（用範例資料，不連 Apps Script）
(function () {
  var T = APP.T, MY = APP.MY;
  var DEMO = /[?&]demo=\d/.test(location.search);
  // 貼圖：新人的卡通（開場影片那批），存的是代號；舊的 emoji 也照樣顯示
  var STK = ["shy", "cool", "sleepy", "eat", "deal", "cheek", "selfie", "ring"];   // 求婚放最後（右下角）
  var STK_ALT = { deal: "跨腿腿", cheek: "滑手機", sleepy: "瞌睡蟲", eat: "大胃王", shy: "害羞", cool: "照鏡子", ring: "求婚", selfie: "自拍" };
  function stkHtml(s, cls) {
    if (STK_ALT[s]) return '<img class="' + cls + '" src="img/stk/' + s + '.webp" alt="' + STK_ALT[s] + '">';
    return s ? '<span class="' + cls + ' emo">' + esc(s) + "</span>" : "";
  }
  var MAXN = 20, MAXM = 100;

  // 緬文為 Claude 翻譯，待懂緬文的家人確認
  var add = {
    "開場影片播完就解鎖 ♡": "ဖွင့်ပွဲဗီဒီယို ပြီးရင် ဖွင့်ပေးပါမယ် ♡",
    "留一句話給俊皓和良柔 ♡": "ကျွန်ုပ်တို့ နှစ်ယောက်အတွက် ဆုတောင်းစကား တစ်ခွန်း ရေးပေးပါ ♡",
    "您的大名": "သင့်အမည်",
    "例如：王小明": "ဥပမာ — Daw Than Than Aye",
    "想對新人說的話": "ဆုတောင်းစကား",
    "恭喜你們！祝…": "မင်္ဂလာပါ…",
    "選一個貼圖": "စတစ်ကာ ရွေးရန်",
    "（必選）": "(မဖြစ်မနေ ရွေးပါ)", "寫一封信給一年後的皓柔 💌": "တစ်နှစ်ကြာမှ ဖတ်မည့် စာ ရေးပါ 💌", "寫一封信給一年後的皓柔，結婚一週年才會打開": "တစ်နှစ်ပြည့် မင်္ဂလာနှစ်ပတ်လည်နေ့မှ ဖွင့်မည့် စာ ရေးပါ", "請選一個貼圖 ♡": "စတစ်ကာ တစ်ခု ရွေးပေးပါ ♡",
    "送出祝福": "ပို့မည်",
    "收到您的祝福了！": "ဆုတောင်းစာ ရောက်ရှိပါပြီ!",
    "謝謝您，俊皓和良柔都會看到 ♡": "ကျေးဇူးတင်ပါသည် ♡",
    "再寫一則": "နောက်ထပ် ရေးမည်",
    "請寫上您的大名": "အမည် ရေးပေးပါ",
    "請寫一句祝福": "ဆုတောင်းစကား ရေးပေးပါ",
    "送出中…": "ပို့နေသည်…",
    "網路不穩，還沒送出，請再按一次「送出祝福」": "အင်တာနက် မကောင်းပါ၊ ထပ်နှိပ်ပေးပါ",
    "還沒有人留言，來當第一個吧 ♡": "ပထမဆုံး ဆုတောင်းစာ ရေးပေးပါ ♡",
    "則祝福": "စောင်",
    "回覆喜帖時寫的": "ဖိတ်စာပြန်ကြားစဉ် ရေးခဲ့သည်",
    "大家最愛的貼圖": "လူကြိုက်အများဆုံး စတစ်ကာ",
    "給今天的祝福": "ယနေ့အတွက် ဆုတောင်းစာ",
    "寫給一年後的皓柔": "တစ်နှစ်အကြာ ဖတ်ရန်စာ",
    "這封信會封存起來，2028.03.13 結婚一週年那天，俊皓和良柔才會打開。其他人都看不到。": "ဤစာကို သိမ်းထားပြီး ၂၀၂၈.၀၃.၁၃ မင်္ဂလာ နှစ်ပတ်လည်နေ့တွင်မှ ဖွင့်ပါမည်။ အခြားသူများ မမြင်ရပါ။",
    "寫給一年後的俊皓和良柔": "တစ်နှစ်အကြာ သတို့သားသတို့သမီးထံ စာ",
    "一年後的你們，現在過得好嗎？…": "တစ်နှစ်အကြာ နေကောင်းကြလား…",
    "留下聯絡方式": "ဆက်သွယ်ရန်",
    "（選填）": "(မဖြည့်လည်း ရပါသည်)",
    "一年後，俊皓和良柔可能會回信給您 ♡": "တစ်နှစ်အကြာ ပြန်စာ ရေးပေးနိုင်ပါသည် ♡",
    "封存這封信": "စာကို သိမ်းမည်",
    "已封存！": "သိမ်းပြီးပါပြီ!",
    "2028.03.13 結婚一週年那天，俊皓和良柔會打開這封信 💌": "၂၀၂၈.၀၃.၁၃ နှစ်ပတ်လည်နေ့တွင် ဖွင့်ဖတ်ပါမည် 💌",
    "再寫一封": "နောက်ထပ် ရေးမည်",
    "時光膠囊": "Time Capsule",
    "封已封存": "စောင် သိမ်းထားသည်",
    "2028.03.13 開啟": "၂၀၂၈.၀၃.၁၃ တွင် ဖွင့်မည်",
    "寫一封給一年後的皓柔 ›": "တစ်နှစ်အကြာ ဖတ်ရန်စာ ရေးမည် ›"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  var form = $("wForm"), nameEl = $("wName"), msgEl = $("wMsg"), cnt = $("wCnt"), stkBox = $("wStk"),
      sendBtn = $("wSend"), out = $("wMsgOut"), done = $("wDone"), list = $("wList"), countEl = $("wCount");
  var picked = "", mode = "now", capN = 0;
  var MAXC = 300;
  function setMode(m) {
    mode = m;
    document.querySelectorAll("#wMode button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-m") === m); });
    var cap = m === "cap";
    $("capNote").hidden = !cap; $("wStkBox").hidden = cap;
    $("wCap").classList.toggle("incap", cap);   // 正在寫時光膠囊時，下面那張說明卡不重複出現
    var lbl = $("wMsgLbl"); lbl.setAttribute("data-i", cap ? "寫給一年後的俊皓和良柔" : "想對新人說的話"); lbl.textContent = T(lbl.getAttribute("data-i"));
    msgEl.setAttribute("data-ph", cap ? "一年後的你們，現在過得好嗎？…" : "恭喜你們！祝…"); msgEl.placeholder = T(msgEl.getAttribute("data-ph"));
    msgEl.maxLength = cap ? MAXC : MAXM; msgEl.rows = cap ? 6 : 4; $("wMax").textContent = cap ? MAXC : MAXM;
    var st = $("wSendTxt"); st.setAttribute("data-i", cap ? "封存這封信" : "送出祝福"); st.textContent = T(st.getAttribute("data-i"));
    $("wForm").classList.toggle("capmode", cap);
  }
  document.querySelectorAll("#wMode button").forEach(function (b) { b.onclick = function () { setMode(b.getAttribute("data-m")); pendingId = null; }; });

  // 貼圖
  // 求婚是開場影片的反轉：影片播完才出現，之前先放「？」（其他梗圖先看到反而有前後呼應）
  var SPOIL = {};   // 新人 2026-12-15：電影院求婚貼圖直接開放，不上鎖
  STK.forEach(function (e) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-s", e); b.setAttribute("aria-label", STK_ALT[e]);
    b.innerHTML = '<img src="img/stk/' + e + '.webp" alt="">' + (SPOIL[e] ? '<span class="lockq">?</span>' : "");
    b.onclick = function () { if (b.classList.contains("locked")) { APP.toast(T("開場影片播完就解鎖 ♡")); return; } picked = picked === e ? "" : e; draw(); };
    stkBox.appendChild(b);
  });
  function lockStk(u) {
    stkBox.querySelectorAll("button").forEach(function (b) { var s = b.getAttribute("data-s"); b.classList.toggle("locked", !u && !!SPOIL[s]); });
    if (!u && SPOIL[picked]) { picked = ""; draw(); }
  }
  APP.unlockHooks.push(lockStk); lockStk(APP.unlocked());
  function draw() { stkBox.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-s") === picked); }); }

  try { nameEl.value = localStorage.getItem("wishName") || APP.lineName || ""; } catch (e) { nameEl.value = APP.lineName || ""; }   // 名字欄空的才帶 LINE 名字
  msgEl.addEventListener("input", function () { cnt.textContent = msgEl.value.length; });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  // 自己送出的祝福：先放在手機裡，伺服器清單更新前也看得到
  function mine() { try { return JSON.parse(localStorage.getItem("myWishes") || "[]"); } catch (e) { return []; } }
  function saveMine(a) { try { localStorage.setItem("myWishes", JSON.stringify(a.slice(-20))); } catch (e) {} }

  var pendingId = null; // 同一則重送用同一個 ID，伺服器不會重複記
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var cap = mode === "cap";
    var n = nameEl.value.trim().slice(0, MAXN), m = msgEl.value.trim().slice(0, cap ? MAXC : MAXM);
    if (!n) { say(T("請寫上您的大名"), "err"); nameEl.focus(); return; }
    if (APP.hasMy(n)) { say(T("名字請用中文或英文輸入"), "err"); nameEl.focus(); return; }
    if (!m) { say(T("請寫一句祝福"), "err"); msgEl.focus(); return; }
    if (APP.hasMy(m)) { say(T("祝福請用中文或英文寫"), "err"); msgEl.focus(); return; }   // 新人 2026-12-13：名字和祝福都不收緬文字
    if (!cap && !picked) {   // 新人 2026-12-15：貼圖一定要選一張
      say(T("請選一個貼圖 ♡"), "err");
      var sb = $("wStkBox"); sb.scrollIntoView({ behavior: "smooth", block: "center" });
      sb.classList.remove("need"); void sb.offsetWidth; sb.classList.add("need");
      return;
    }
    try { localStorage.setItem("wishName", n); } catch (e2) {}
    if (!pendingId) pendingId = newId();
    var w = { id: pendingId, n: n, m: m, s: cap ? "" : picked, t: Date.now() };
    sendBtn.disabled = true; say(T("送出中…"), "");
    var p = DEMO ? new Promise(function (r) { setTimeout(function () { r({ ok: true }); }, 500); })
                 : APP.call(cap ? { action: "addWish", id: w.id, n: n, m: m, s: "", l: LANG, k: "cap" }
                              : { action: "addWish", id: w.id, n: n, m: m, s: picked, l: LANG }, 5);
    p.then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.err) || "fail");
      if (cap) { capN++; } else { var a = mine(); a.push(w); saveMine(a); }
      doneText(cap);
      pendingId = null; msgEl.value = ""; cnt.textContent = "0"; picked = ""; draw(); say("", "");
      form.hidden = true; done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      render();
      setTimeout(load, 3000);
    }).catch(function () {
      say(T("網路不穩，還沒送出，請再按一次「送出祝福」"), "err");
    }).then(function () { sendBtn.disabled = false; });
  });
  function doneText(cap) {
    var pairs = [["wDoneIcon", cap ? "💌" : "♡"]];
    $("wDoneIcon").textContent = cap ? "💌" : "♡";
    [["wDoneT1", cap ? "已封存！" : "收到您的祝福了！"], ["wDoneT2", cap ? "2028.03.13 結婚一週年那天，俊皓和良柔會打開這封信 💌" : "謝謝您，俊皓和良柔都會看到 ♡"], ["wAgain", cap ? "再寫一封" : "再寫一則"]].forEach(function (p) {
      var el = $(p[0]); el.setAttribute("data-i", p[1]); el.textContent = T(p[1]);
    });
  }
  $("wAgain").onclick = function () { done.hidden = true; form.hidden = false; msgEl.focus(); };
  APP.langHooks.push(function () { setMode(mode); });
  if (/[?&]cap=1/.test(location.search)) setTimeout(function () { setMode("cap"); }, 0);
  function say(t, cls) { out.textContent = t; out.className = "msg " + cls; }

  // 清單
  var server = null; // [{id,n,m,s,t}]
  try { server = JSON.parse(localStorage.getItem("wishCache") || "null"); } catch (e) {}
  if (DEMO) capN = 7;
  if (DEMO) server = [
    { id: "d1", n: "（範例）小明阿姨", m: "恭喜恭喜！看你們從小長大到今天，真的好感動，要一直這麼幸福喔！", s: "deal", t: Date.now() - 60000 },
    { id: "d2", n: "（範例）大學同學", m: "新婚快樂🎉 早生貴子！", s: "", t: Date.now() - 300000, r: 1 },
    { id: "d3", n: "（範例）王伯伯", m: "百年好合，永浴愛河。", s: "eat", t: Date.now() - 900000 },
    { id: "d4", n: "（範例）同事", m: "終於等到這天了！祝你們天天跨腿腿 XD", s: "deal", t: Date.now() - 1800000 },
    { id: "d5", n: "（範例）表姊", m: "新郎要負責吃完所有菜喔！", s: "eat", t: Date.now() - 2400000 },
    { id: "d6", n: "（範例）學長", m: "恭喜！", s: "eat", t: Date.now() - 3000000 }
  ];

  function render() {
    var all = (server || []).slice(), ids = {};
    all.forEach(function (w) { ids[w.id] = 1; });
    mine().forEach(function (w) { if (!ids[w.id]) all.push(w); });
    all.sort(function (a, b) { return b.t - a.t; });
    // 貼圖排行榜：選過貼圖的祝福 3 則以上才顯示
    var cnt = {}, tot = 0;
    all.forEach(function (w) { if (STK_ALT[w.s]) { cnt[w.s] = (cnt[w.s] || 0) + 1; tot++; } });
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3);
    var rk = document.getElementById("wRank");
    if (tot >= 3) {
      var order = top.length === 3 ? [top[1], top[0], top[2]] : top;   // 第一名放中間
      rk.innerHTML = '<p class="rtitle">' + esc(T("大家最愛的貼圖")) + '</p><div class="rank">' + order.map(function (k) {
        return '<div class="rk' + (k === top[0] ? " r1" : "") + '"><img src="img/stk/' + k + '.webp" alt="' + esc(STK_ALT[k]) + '"><b>' + APP.MYNUM(cnt[k]) + "</b><small>" + esc(LANG === "my" ? "" : STK_ALT[k]) + "</small></div>";
      }).join("") + "</div>";
    } else rk.innerHTML = "";
    var cb = $("wCap");
    cb.hidden = false;
    // 新人 2026-12-15：時光膠囊要明顯一點 → 大卡片＋說明＋整排大按鈕
    cb.innerHTML = '<span class="env">💌</span><div><b>' + esc(T("時光膠囊")) + '</b><span>' + esc(T("寫一封信給一年後的皓柔，結婚一週年才會打開")) + '</span></div>' +
      '<p class="capmeta">' + (capN ? (LANG === "my" ? APP.MYNUM(capN) + " " + esc(T("封已封存")) : "已封存 <em>" + capN + "</em> 封") + "・" : "") + esc(T("2028.03.13 開啟")) + "</p>" +
      '<button type="button" id="wCapGo">✉️ ' + esc(T("寫一封給一年後的皓柔 ›")) + "</button>";
    $("wCapGo").onclick = function () { done.hidden = true; form.hidden = false; setMode("cap"); form.scrollIntoView({ behavior: "smooth", block: "start" }); };
    countEl.innerHTML = all.length ? (LANG === "my" ? "ဆုတောင်းစာ " + APP.MYNUM(all.length) + " စောင်" : "已經有 <b>" + all.length + "</b> 則祝福") : "";
    if (!all.length) { list.innerHTML = '<p class="wempty">' + esc(T("還沒有人留言，來當第一個吧 ♡")) + "</p>"; return; }
    list.innerHTML = all.map(function (w, i) {
      return '<article class="note n' + (i % 3) + '"><i class="tape"></i>' +
        stkHtml(w.s, "nst") +
        '<p class="nm">' + esc(w.m) + "</p>" +
        '<p class="nn">— ' + esc(w.n) + "</p></article>";
    }).join("");
  }

  // 在這一頁時每 30 秒更新（+隨機），離開就停
  var timer = null, busy = false;
  function load() {
    if (DEMO || busy || APP.view !== "wish") return;
    busy = true;
    APP.call({ action: "wishes" }, 3).then(function (j) {
      if (j && j.ok && j.list) {
        server = j.list; if (typeof j.cap === "number") capN = j.cap;
        try { localStorage.setItem("wishCache", JSON.stringify(server)); } catch (e) {}
        // 伺服器已經有的自己那則，就不用再留在手機裡
        var have = {}; server.forEach(function (w) { have[w.id] = 1; });
        saveMine(mine().filter(function (w) { return !have[w.id] && Date.now() - w.t < 6 * 3600 * 1000; }));
        render();
      }
    }).catch(function () {}).then(function () { busy = false; sched(); });
  }
  function sched() { clearTimeout(timer); if (APP.view === "wish" && !document.hidden) timer = setTimeout(load, 15000 + Math.random() * 5000); }   // 祝福牆在這頁時每 15–20 秒更新（12-25 減量，原 8–10 秒）（有人新寫會馬上清快取）
  document.addEventListener("visibilitychange", function () { if (!document.hidden && APP.view === "wish") { clearTimeout(timer); load(); } });

  // 時光膠囊獨立一頁（新人 2026-12-15）：同一個表單，但只寫信、不放祝福牆
  function head(cap) {
    $("wScript").textContent = cap ? "Time Capsule" : "Guestbook";
    [["wH2", cap ? "時光膠囊" : "祝福簽名簿"], ["wLead", cap ? "寫一封信給一年後的皓柔 💌" : "留一句話給俊皓和良柔 ♡"]].forEach(function (p) {
      var el = $(p[0]); el.setAttribute("data-i", p[1]); el.textContent = T(p[1]);
    });
  }
  APP.viewHooks.push(function (v) {
    var sec = $("wishView");
    if (v === "wish" || v === "capsule") {
      var cap = v === "capsule";
      sec.classList.toggle("capview", cap); head(cap);
      if (mode !== (cap ? "cap" : "now")) { setMode(cap ? "cap" : "now"); pendingId = null; done.hidden = true; form.hidden = false; }
    }
    if (v === "wish") { render(); clearTimeout(timer); setTimeout(load, Math.random() * 800); } else clearTimeout(timer);
  });
  APP.langHooks.push(function () { render(); });
  // 重新套一次語言（這支檔案加了新字）
  document.querySelectorAll("#wishView [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  document.querySelectorAll("#wishView [data-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-ph")); });
  render();
  if (APP.view === "wish") load();
})();
