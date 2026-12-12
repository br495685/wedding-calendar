// 婚禮當天 App — 前台
// 預覽用網址參數：?demo=0~7（假裝進度到第幾段，不連 Apps Script）、?day=1（假裝今天是婚禮當天）
(function () {
  var S = APP.STEPS, N = S.length;
  var qs = location.search;
  var DEMO = (qs.match(/[?&]demo=(\d)/) || [])[1];
  var FORCE_DAY = /[?&]day=1/.test(qs);

  // ---------- 中緬文 ----------
  // 緬文為 Claude 翻譯，待懂緬文的家人確認
  var MY = {
    "婚禮進度": "မင်္ဂလာပွဲ အစီအစဉ်",
    "祝福簽名簿": "ဆုတောင်းစာ ရေးရန်",
    "照片牆": "ဓာတ်ပုံများ",
    "皓柔知多少": "ပဟေဠိ ဂိမ်း",
    "找座位": "စားပွဲနံပါတ် ရှာရန်",
    "即將開放": "မကြာမီ ဖွင့်ပါမည်",
    "婚禮當天開放": "မင်္ဂလာနေ့တွင် ဖွင့်ပါမည်",
    "3/10 開放": "၃/၁၀ တွင် ဖွင့်ပါမည်",
    "看喜帖・交通": "ဖိတ်စာ・လမ်းညွှန်",
    "這個功能婚禮當天才開放，敬請期待 ♡": "ဤအပိုင်းကို မင်္ဂလာနေ့တွင် ဖွင့်ပါမည် ♡",
    "這個功能很快就會開放 ♡": "ဤအပိုင်းကို မကြာမီ ဖွင့်ပါမည် ♡",
    "歡迎留言": "ဆုတောင်းစာ ရေးနိုင်ပါပြီ",
    "回首頁": "ပင်မစာမျက်နှာ",
    "找座位 3/10 開放，到時候輸入名字就能找到您的桌號 ♡": "၃/၁၀ မှစ၍ အမည်ရိုက်ထည့်ပြီး စားပွဲနံပါတ် ရှာနိုင်ပါမည် ♡"
  };
  APP.MY = MY;
  function T(zh) { return LANG === "my" && MY[zh] ? MY[zh] : zh; }
  APP.T = T;
  APP.langHooks = [];
  APP.MYNUM = function (s) { return MYNUM(s); };
  function MYNUM(s) { return LANG === "my" ? String(s).replace(/[0-9]/g, function (d) { return "၀၁၂၃၄၅၆၇၈၉"[d]; }) : String(s); }

  try { localStorage.setItem("appLang", LANG); } catch (e) {}
  var langBtn = document.getElementById("langBtn");
  function applyLang() {
    document.documentElement.classList.toggle("my", LANG === "my");
    document.documentElement.lang = LANG === "my" ? "my" : "zh-Hant";
    langBtn.textContent = LANG === "my" ? "中文" : "မြန်မာ";
    document.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
    document.querySelectorAll("[data-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-ph")); });
    APP.langHooks.forEach(function (f) { f(); });
    document.getElementById("inviteLink").href = LANG === "my" ? "../#my-invite" : "../#invite";
    render();
  }
  langBtn.addEventListener("click", function () {
    LANG = LANG === "my" ? "zh" : "my";
    try { localStorage.setItem("appLang", LANG); } catch (e) {}
    applyLang();
  });

  // ---------- 提示 ----------
  var toastEl = document.getElementById("toast"), toastT;
  APP.toast = function (m) { toast(m); };
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 3200);
  }
  document.getElementById("tiles").addEventListener("click", function (e) {
    var b = e.target.closest(".tile"); if (!b) return;
    var f = b.getAttribute("data-f");
    if (!b.classList.contains("off")) { APP.cameFromHome = true; location.hash = "#/" + f; return; }
    toast(T(f === "seat" ? "找座位 3/10 開放，到時候輸入名字就能找到您的桌號 ♡"
      : f === "wish" ? "這個功能很快就會開放 ♡" : "這個功能婚禮當天才開放，敬請期待 ♡"));
  });

  // ---------- 當天進度 ----------
  var state = { step: 0, at: 0, ok: false };
  try { var c = JSON.parse(localStorage.getItem("appProgress") || "null"); if (c && typeof c.step === "number") state = c; } catch (e) {}
  if (DEMO != null) state = { step: +DEMO, at: Date.now(), ok: true };

  var bar = document.getElementById("bar"), fill = document.getElementById("fill");
  for (var i = 0; i < N; i++) {
    var d = document.createElement("div"); d.className = "st";
    d.innerHTML = '<div class="dot"></div><div class="lb"></div><div class="tm"></div>';
    bar.appendChild(d);
  }
  var isDay = function () { return FORCE_DAY || APP.todayTW() >= APP.WEDDING_DAY; };

  function hhmm(ms) { var d = new Date(ms + 8 * 3600 * 1000); return d.toISOString().slice(11, 16); }

  function render() {
    var step = state.step, my = LANG === "my";
    var sts = bar.querySelectorAll(".st");
    sts.forEach(function (el, k) {
      var s = S[k];
      el.className = "st" + (k + 1 < step || step > N ? " done" : k + 1 === step ? " cur" : "");
      el.querySelector(".dot").innerHTML = (k + 1 < step || step > N) ? "<svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.5 8.5l3 3 6-7\"/></svg>" : MYNUM(k + 1);
      el.querySelector(".lb").textContent = my ? s.my : s.zh;
      el.querySelector(".tm").textContent = s.t ? MYNUM(s.t) : "";
    });
    var pct = step <= 1 ? 0 : Math.min(step, N) - 1;
    fill.style.width = (pct / (N - 1) * 83.34) + "%";

    var now = document.getElementById("now"), next = document.getElementById("next"), upd = document.getElementById("upd");
    if (step >= 1 && step <= N) {
      var cur = S[step - 1], nx = S[step];
      now.innerHTML = '<small>' + (my ? "ယခု" : "現在") + '</small>' + (my ? cur.myLong : cur.zhLong) + (my ? "" : " ♡");
      next.innerHTML = nx ? (my ? "နောက်တစ်ခု：<b>" + nx.myLong + "</b>" : "下一段：<b>" + nx.zhLong + "</b>" + (nx.t ? "（約 " + nx.t + "）" : "")) : "";
    } else if (step > N) {
      now.innerHTML = my ? "ကြွရောက်ပေးသည့်အတွက် ကျေးဇူးတင်ပါသည် ♡" : "謝謝您的光臨 ♡";
      next.textContent = my ? "အိမ်ပြန်ခရီး ဘေးကင်းပါစေ" : "回家路上小心，平安到家";
    } else if (isDay()) {
      now.innerHTML = '<small>' + (my ? "ယနေ့" : "今天") + '</small>' + (my ? "၁၁:၃၀ မှ ဧည့်ကြို စတင်ပါမည်" : "11:30 開始迎賓");
      next.textContent = my ? "စောစော ရောက်ရှိ ထိုင်ခုံယူနိုင်ပါသည်" : "歡迎提早入座 ♡";
    } else {
      now.innerHTML = '<small>' + (my ? "၂၀၂၇ ခုနှစ်၊ မတ်လ ၁၃ ရက် (စနေနေ့)" : "2027 年 3 月 13 日 (六)") + '</small>' + (my ? "မင်္ဂလာနေ့တွင် ဤနေရာ၌ ပြပါမည်" : "婚禮當天即時顯示");
      next.textContent = my ? "ယခုအချိန်ဖြစ်နေသော အစီအစဉ်ကို ဤနေရာတွင် ကြည့်နိုင်ပါသည်" : "當天打開這裡，就知道現在進行到哪裡";
    }
    upd.textContent = (state.ok && state.fetched && (step >= 1)) ? (my ? "နောက်ဆုံး ပြင်ဆင်ချိန် " + MYNUM(hhmm(state.fetched)) : "更新時間 " + hhmm(state.fetched)) : "";
  }

  // 讀進度：每 30 秒一次（+0–5 秒隨機，錯開 90 人）；畫面在背景時暫停，回來馬上更新
  var timer = null, busy = false;
  function load() {
    if (DEMO != null || busy) return;
    busy = true;
    APP.call({ action: "progress" }, 3).then(function (j) {
      if (j && j.ok && typeof j.step === "number") {
        state = { step: j.step, at: j.at || 0, ok: true, fetched: Date.now() };
        try { localStorage.setItem("appProgress", JSON.stringify(state)); } catch (e) {}
        render();
      }
    }).catch(function () { /* 失敗就保留上一次的畫面，下一輪再試 */ })
      .then(function () { busy = false; schedule(); });
  }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden) return;
    timer = setTimeout(load, APP.POLL_MS + Math.random() * 5000);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { clearTimeout(timer); load(); } });

  // ---------- 換頁：#/wish …（#my 是語言，不是頁面） ----------
  var VIEWS = { wish: "wishView" };
  APP.viewHooks = [];
  function route() {
    var m = location.hash.match(/^#\/(\w+)/), v = m && VIEWS[m[1]] ? m[1] : "";
    document.getElementById("home").hidden = !!v;
    Object.keys(VIEWS).forEach(function (k) { document.getElementById(VIEWS[k]).hidden = k !== v; });
    document.documentElement.classList.toggle("insub", !!v);
    window.scrollTo(0, 0);
    APP.view = v;
    APP.viewHooks.forEach(function (f) { f(v); });
  }
  APP.route = route;
  window.addEventListener("hashchange", route);
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"); if (!g) return;
    var to = g.getAttribute("data-go");
    if (!to && APP.cameFromHome) { APP.cameFromHome = false; history.back(); } else location.hash = to ? "#/" + to : "#";
  });

  applyLang();
  route();
  // 第一次開：0–2 秒隨機延遲再讀，避免大家同一秒打開
  setTimeout(load, Math.random() * 2000);

  // ---------- 加到主畫面（離線也能開外殼） ----------
  // 首頁才讀進度；子頁不用
  APP.viewHooks.push(function (v) { if (!v) { clearTimeout(timer); load(); } else clearTimeout(timer); });

  if ("serviceWorker" in navigator && DEMO == null) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
