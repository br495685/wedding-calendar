// 祝福簽名簿：留名字＋一句話＋貼圖 → 存進試算表「祝福」分頁；下面列出大家的祝福
// 預覽：index.html?demo=1#/wish（用範例資料，不連 Apps Script）
(function () {
  var T = APP.T, MY = APP.MY;
  var DEMO = /[?&]demo=\d/.test(location.search);
  var STK = ["💐", "🥂", "💕", "🎉", "🥰", "🙏"];
  var MAXN = 20, MAXM = 100;

  // 緬文為 Claude 翻譯，待懂緬文的家人確認
  var add = {
    "留一句話給俊皓和良柔 ♡": "ကျွန်ုပ်တို့ နှစ်ယောက်အတွက် ဆုတောင်းစကား တစ်ခွန်း ရေးပေးပါ ♡",
    "您的名字": "အမည်",
    "例如：王小明、小明阿姨": "ဥပမာ - ဒေါ်ခင်ခင်",
    "想對新人說的話": "ဆုတောင်းစကား",
    "恭喜你們！祝…": "မင်္ဂလာပါ…",
    "選一個貼圖": "စတစ်ကာ ရွေးရန်",
    "（可以不選）": "(မရွေးလည်း ရပါသည်)",
    "送出祝福": "ပို့မည်",
    "收到您的祝福了！": "ဆုတောင်းစာ ရောက်ရှိပါပြီ!",
    "謝謝您，俊皓和良柔都會看到 ♡": "ကျေးဇူးတင်ပါသည် ♡",
    "再寫一則": "နောက်ထပ် ရေးမည်",
    "請寫上您的名字": "အမည် ရေးပေးပါ",
    "請寫一句祝福": "ဆုတောင်းစကား ရေးပေးပါ",
    "送出中…": "ပို့နေသည်…",
    "網路不穩，還沒送出，請再按一次「送出祝福」": "အင်တာနက် မကောင်းပါ၊ ထပ်နှိပ်ပေးပါ",
    "還沒有人留言，來當第一個吧 ♡": "ပထမဆုံး ဆုတောင်းစာ ရေးပေးပါ ♡",
    "則祝福": "စောင်"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  var form = $("wForm"), nameEl = $("wName"), msgEl = $("wMsg"), cnt = $("wCnt"), stkBox = $("wStk"),
      sendBtn = $("wSend"), out = $("wMsgOut"), done = $("wDone"), list = $("wList"), countEl = $("wCount");
  var picked = "";

  // 貼圖
  STK.forEach(function (e) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = e; b.setAttribute("aria-label", e);
    b.onclick = function () { picked = picked === e ? "" : e; draw(); };
    stkBox.appendChild(b);
  });
  function draw() { stkBox.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.textContent === picked); }); }

  try { nameEl.value = localStorage.getItem("wishName") || ""; } catch (e) {}
  msgEl.addEventListener("input", function () { cnt.textContent = msgEl.value.length; });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  // 自己送出的祝福：先放在手機裡，伺服器清單更新前也看得到
  function mine() { try { return JSON.parse(localStorage.getItem("myWishes") || "[]"); } catch (e) { return []; } }
  function saveMine(a) { try { localStorage.setItem("myWishes", JSON.stringify(a.slice(-20))); } catch (e) {} }

  var pendingId = null; // 同一則重送用同一個 ID，伺服器不會重複記
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = nameEl.value.trim().slice(0, MAXN), m = msgEl.value.trim().slice(0, MAXM);
    if (!n) { say(T("請寫上您的名字"), "err"); nameEl.focus(); return; }
    if (!m) { say(T("請寫一句祝福"), "err"); msgEl.focus(); return; }
    try { localStorage.setItem("wishName", n); } catch (e2) {}
    if (!pendingId) pendingId = newId();
    var w = { id: pendingId, n: n, m: m, s: picked, t: Date.now() };
    sendBtn.disabled = true; say(T("送出中…"), "");
    var p = DEMO ? new Promise(function (r) { setTimeout(function () { r({ ok: true }); }, 500); })
                 : APP.call({ action: "addWish", id: w.id, n: n, m: m, s: picked, l: LANG }, 5);
    p.then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.err) || "fail");
      var a = mine(); a.push(w); saveMine(a);
      pendingId = null; msgEl.value = ""; cnt.textContent = "0"; picked = ""; draw(); say("", "");
      form.hidden = true; done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      render();
      setTimeout(load, 3000);
    }).catch(function () {
      say(T("網路不穩，還沒送出，請再按一次「送出祝福」"), "err");
    }).then(function () { sendBtn.disabled = false; });
  });
  $("wAgain").onclick = function () { done.hidden = true; form.hidden = false; msgEl.focus(); };
  function say(t, cls) { out.textContent = t; out.className = "msg " + cls; }

  // 清單
  var server = null; // [{id,n,m,s,t}]
  try { server = JSON.parse(localStorage.getItem("wishCache") || "null"); } catch (e) {}
  if (DEMO) server = [
    { id: "d1", n: "（範例）小明阿姨", m: "恭喜恭喜！看你們從小長大到今天，真的好感動，要一直這麼幸福喔！", s: "💐", t: Date.now() - 60000 },
    { id: "d2", n: "（範例）大學同學", m: "新婚快樂🎉 早生貴子！", s: "🥂", t: Date.now() - 300000 },
    { id: "d3", n: "（範例）王伯伯", m: "百年好合，永浴愛河。", s: "🙏", t: Date.now() - 900000 },
    { id: "d4", n: "（範例）同事", m: "終於等到這天了！祝你們天天跨腿腿 XD", s: "", t: Date.now() - 1800000 }
  ];

  function render() {
    var all = (server || []).slice(), ids = {};
    all.forEach(function (w) { ids[w.id] = 1; });
    mine().forEach(function (w) { if (!ids[w.id]) all.push(w); });
    all.sort(function (a, b) { return b.t - a.t; });
    countEl.innerHTML = all.length ? (LANG === "my" ? "ဆုတောင်းစာ " + APP.MYNUM(all.length) + " စောင်" : "已經有 <b>" + all.length + "</b> 則祝福") : "";
    if (!all.length) { list.innerHTML = '<p class="wempty">' + esc(T("還沒有人留言，來當第一個吧 ♡")) + "</p>"; return; }
    list.innerHTML = all.map(function (w, i) {
      return '<article class="note n' + (i % 3) + '"><i class="tape"></i>' +
        (w.s ? '<span class="nst">' + esc(w.s) + "</span>" : "") +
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
        server = j.list;
        try { localStorage.setItem("wishCache", JSON.stringify(server)); } catch (e) {}
        // 伺服器已經有的自己那則，就不用再留在手機裡
        var have = {}; server.forEach(function (w) { have[w.id] = 1; });
        saveMine(mine().filter(function (w) { return !have[w.id] && Date.now() - w.t < 6 * 3600 * 1000; }));
        render();
      }
    }).catch(function () {}).then(function () { busy = false; sched(); });
  }
  function sched() { clearTimeout(timer); if (APP.view === "wish" && !document.hidden) timer = setTimeout(load, APP.POLL_MS + Math.random() * 5000); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && APP.view === "wish") { clearTimeout(timer); load(); } });

  APP.viewHooks.push(function (v) { if (v === "wish") { render(); clearTimeout(timer); setTimeout(load, Math.random() * 800); } else clearTimeout(timer); });
  APP.langHooks.push(function () { render(); });
  // 重新套一次語言（這支檔案加了新字）
  document.querySelectorAll("#wishView [data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
  document.querySelectorAll("#wishView [data-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-ph")); });
  render();
  if (APP.view === "wish") load();
})();
