// 婚禮當天 App — 前台
// 預覽用網址參數：?demo=0~7（假裝進度到第幾段，不連 Apps Script）、?day=1（假裝今天是婚禮當天）
(function () {
  var S = APP.STEPS, N = S.length;
  var qs = location.search;
  // LINE 連過來會帶 ?n=LINE名字：記下來給簽名簿、找座位、皓柔知多少帶入，然後從網址拿掉（避免轉傳時帶著自己的名字）
  (function () {
    var m = qs.match(/[?&]n=([^&#]*)/); if (!m) return;
    var n = ""; try { n = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { n = m[1]; }
    n = n.replace(/\s+/g, " ").trim().slice(0, 30);
    if (!/[\u1000-\u109F\uAA60-\uAA7F\uA9E0-\uA9FF]/.test(n)) APP.lineName = n;   // 緬文字的 LINE 名字不帶入（名單裡沒有緬文字，帶了也查不到）
    var rest = qs.replace(/([?&])n=[^&#]*&?/, "$1").replace(/[?&]$/, "");
    try { history.replaceState(null, "", location.pathname + rest + location.hash); } catch (e) {}
  })();
  var DEMO = (qs.match(/[?&]demo=(\d)/) || [])[1];
  var FORCE_DAY = /[?&]day=1/.test(qs);

  // ---------- 中緬文 ----------
  // 緬文為 Claude 翻譯，待懂緬文的家人確認
  var MY = {
    "往下滑": "အောက်သို့", "往下滑：留言・照片牆・找座位・扭蛋": "အောက်ကို ဆွဲပါ — ဆုတောင်း・ဓာတ်ပုံ・ထိုင်ခုံ・Gacha",
    "看大家的照片": "ဓာတ်ပုံများ ကြည့်ရန်",
    "婚禮當天現場玩": "မင်္ဂလာနေ့တွင် အတူကစားမည်",
    "進行中！點我加入": "စတင်နေပါပြီ! နှိပ်ပြီး ဝင်ပါ",
    "會場 Wi-Fi": "ခန်းမ Wi-Fi", "名稱": "အမည်", "密碼": "စကားဝှက်", "複製密碼": "ကူးယူရန်", "已複製 ✓": "ကူးပြီးပါပြီ ✓",
    "謝謝您來參加我們的婚禮 ♡": "ကျွန်ုပ်တို့၏ မင်္ဂလာပွဲသို့ လာရောက်ပေးသည့်အတွက် ကျေးဇူးတင်ပါသည် ♡",
    "題目回顧": "မေးခွန်းများ ပြန်ကြည့်ရန်", "皓柔故事": "ကျွန်ုပ်တို့ ဇာတ်လမ်း",
    "婚宴菜單": "မင်္ဂလာ မီနူး", "再撕一次": "ထပ်ဆုတ်ရန်", "還有這些 ♡": "အခြား ကစားစရာများ ♡", "拍合照": "ရိုက်ရန်", "看菜單": "ကြည့်ရန်", "寫一封": "ရေးရန်", "抽一張": "ဆွဲရန်", "今天吃什麼": "ယနေ့ ဟင်းလျာများ",
    "名字請用中文或英文輸入": "အမည်ကို တရုတ် သို့မဟုတ် အင်္ဂလိပ်လို ရိုက်ပေးပါ",
    "祝福請用中文或英文寫": "ဆုတောင်းစကားကို တရုတ် သို့မဟုတ် အင်္ဂလိပ်လို ရေးပေးပါ",
    "3/13 當天開放": "၃/၁၃ မင်္ဂလာနေ့တွင် ဖွင့်မည်",
    "3/13 婚禮當天開放": "၃/၁၃ မင်္ဂလာနေ့တွင် ဖွင့်မည်",
    "轉一下抽一張小卡": "လှည့်ပြီး ကတ်တစ်ကတ် ရယူပါ",
    "婚禮當天在會場開放 ♡": "မင်္ဂလာနေ့ ခန်းမတွင် ဖွင့်ပါမည် ♡",
    "3/13（六）上午 10:00 開放": "၃/၁၃ (စနေ) နံနက် ၁၀:၀၀ တွင် ဖွင့်ပါမည်",
    "到會場再一起玩～": "ခန်းမရောက်မှ အတူကစားကြရအောင်～",
    "當天傳到婚禮 LINE 的照片會出現在這 ♡": "ထိုနေ့ ရိုက်သော ဓာတ်ပုံများကို မင်္ဂလာ LINE သို့ ပို့လျှင် ဤနေရာတွင် ပေါ်ပါမည်～",
    "開場影片播完了！有些小卡變身囉 🎰": "ဖွင့်ပွဲဗီဒီယို ပြီးပါပြီ! ကတ်အချို့ ပြောင်းသွားပါပြီ 🎰",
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
    "卡通合照框": "ကာတွန်း ဓာတ်ပုံဘောင်", "新人合照框": "သတို့သားသတို့သမီး ဓာတ်ပုံဘောင်", "拍一張跟新人的合照": "သတို့သားသတို့သမီးနှင့် ဓာတ်ပုံရိုက်ပါ", "新人合照": "ဓာတ်ပုံဘောင်", "合照相框": "ဓာတ်ပုံဘောင်", "當天怎麼去 🚇": "မင်္ဂလာနေ့ သွားနည်း 🚇", "💡 截圖存起來，當天不用再查": "💡 screenshot ရိုက်ထားပါ", "也可以：寫一句祝福 ✍️": "ဆုတောင်းစာ ရေးနိုင်ပါသည် ✍️", "📷 從手機直接上傳": "📷 ဖုန်းမှ တိုက်ရိုက်တင်ရန်", "成為第一個上傳的人吧 📷": "ပထမဆုံး တင်သူ ဖြစ်လိုက်ပါ 📷", "大家拍的照片，都會在這裡 ♡": "အားလုံးရိုက်သော ဓာတ်ပုံများ ဒီမှာ ♡", "已放上照片牆": "ဓာတ်ပုံနံရံသို့ တင်ပြီး", "有": "", "張沒有傳上去": "ပုံ မတင်ရသေးပါ", "網路不穩，可以再試一次。": "အင်တာနက် မတည်ငြိမ်ပါ၊ ထပ်ကြိုးစားပါ။", "一次最多 10 張，先傳前 10 張": "တစ်ကြိမ်လျှင် ၁၀ ပုံအထိ", "再傳一次": "ထပ်တင်ရန်", "上傳中…": "တင်နေသည်…", "拍張新人合照 📸": "ဓာတ်ပုံဘောင်ဖြင့် ရိုက်ပါ 📸", "新人來敬酒時，跟新人一起拍": "သတို့သားသတို့သမီး လာရောက်ချိန် ဓာတ်ပုံဘောင်ဖြင့် ရိုက်ပါ",
    "拍一張跟新人卡通的合照": "သတို့သားသတို့သမီး ကာတွန်းနှင့် အတူ ဓာတ်ပုံရိုက်ရန်",
    "點一下關閉": "ပိတ်ရန် နှိပ်ပါ",
    "新人進場囉！請抬頭看 ♡": "သတို့သားသတို့သမီး ဝင်လာပါပြီ! ကြည့်ပေးပါ ♡",
    "新人二次進場囉！請抬頭看 ♡": "ဒုတိယအကြိမ် ဝင်လာပါပြီ! ကြည့်ပေးပါ ♡",
    "找座位 3/10 開放，到時候輸入名字就能找到您的桌號 ♡": "၃/၁၀ မှစ၍ အမည်ရိုက်ထည့်ပြီး စားပွဲနံပါတ် ရှာနိုင်ပါမည် ♡",
    "現在推薦": "ယခု လုပ်ရန်",
    "換階段了": "အစီအစဉ် ပြောင်းသွားပါပြီ", "婚禮影片": "မင်္ဂလာ ဗီဒီယို", "皓柔已成功綁定 ♡": "Hao နဲ့ Jou ချိတ်ဆက်မှု အောင်မြင်ပါပြီ ♡", "知道了": "သိပါပြီ",
    "還可以玩 ♡": "အခြား ကစားစရာများ ♡", "加入婚禮 LINE": "မင်္ဂလာ LINE သို့ ဝင်ပါ", "婚後第一時間收到婚禮影片 ♡": "မင်္ဂလာပွဲပြီးလျှင် ဗီဒီယိုကို အရင်ဆုံး လက်ခံရရှိပါမည် ♡", "加好友": "Add friend", "時光膠囊": "Time Capsule", "寫一封信給一年後的皓柔": "တစ်နှစ်ကြာမှ ဖတ်မည့် စာ ရေးပါ", "寫祝福": "ဆုတောင်းစာ", "抽扭蛋": "Gacha", "卡通合照": "ကာတွန်းဓာတ်ပုံ",
    "找您的座位 🎬": "သင့်စားပွဲ ရှာပါ 🎬",
    "輸入名字，馬上知道坐哪一桌": "အမည်ရိုက်ထည့်ပါက စားပွဲနံပါတ် ချက်ချင်း သိရပါမည်",
    "找座位 ▶": "စားပွဲ ရှာရန် ▶",
    "我已經找到座位了": "စားပွဲ တွေ့ပြီးပါပြီ",
    "我已經找到座位了（玩小遊戲）": "စားပွဲ တွေ့ပြီးပါပြီ (ဂိမ်းကစားရန်)",
    "來抽皓柔扭蛋 🎰": "Gacha ကတ် ဆွဲကြည့်ပါ 🎰",
    "開席前抽一張，有些卡之後會變身": "စားပွဲစရန် စောင့်နေစဉ် ဆွဲကြည့်ပါ၊ ကတ်အချို့ နောက်မှ ပြောင်းသွားပါမည်",
    "抽扭蛋 ▶": "Gacha ▶",
    "還沒找到座位？點這裡查": "စားပွဲ မတွေ့သေးပါက ဤနေရာကို နှိပ်ပါ",
    "再看一次我的座位": "ကျွန်ုပ်၏ စားပွဲကို ထပ်ကြည့်ရန်",
    "還沒到？看怎麼去 🚇": "မရောက်သေးဘူးလား? လမ်းကြောင်း ကြည့်ရန် 🚇",
    "放大": "ချဲ့ရန်", "還原": "မူလ",
    "幫忙的親友停超過 5 小時，請找穿西裝的飯店人員": "လာရောက်ကူညီသူများ ကားရပ်ချိန် ၅ နာရီထက် ကျော်ပါက ဟိုတယ်ဝန်ထမ်းနှင့် ဆက်သွယ်ပါ",
    "🅿️ 開車的貴賓：掃桌上 QR Code 折抵 5 小時": "🅿️ ကားဖြင့်လာသူများ: စားပွဲပေါ်ရှိ QR Code ကို စကင်ဖတ်ပါက ကားပါကင် ၅ နာရီ အခမဲ့ ရယူနိုင်ပါသည်",
    "寫一句祝福給新人 ✍️": "သတို့သားသတို့သမီးကို ဆုတောင်းစာ ရေးပေးပါ ✍️",
    "會出現在祝福牆上": "ဆုတောင်းစာ နံရံတွင် ပေါ်ပါမည်",
    "寫祝福 ▶": "ဆုတောင်းစာ ရေးရန် ▶",
    "也可以：繼續抽皓柔扭蛋": "Gacha ကတ်လည်း ဆက်ဆွဲနိုင်ပါသည်",
    "小卡變身了！↻": "ကတ်များ ပြောင်းသွားပါပြီ! ↻",
    "回扭蛋看看，哪幾張換了新樣子": "Gacha ကတ်များကို ပြန်ကြည့်ပါ၊ ပုံစံသစ် ဖြစ်သွားပါပြီ",
    "看小卡 ▶": "ကတ်များ ကြည့်ရန် ▶",
    "也可以：拍照傳到婚禮 LINE": "ဓာတ်ပုံရိုက်ပြီး မင်္ဂလာ LINE သို့ ပို့နိုင်ပါသည်",
    "拍張卡通合照 📸": "ကာတွန်း ဓာတ်ပုံ ရိုက်ပါ 📸", "新人來敬酒時，跟新人卡通一起拍": "သတို့သားသတို့သမီး လာရောက်ချိန် ကာတွန်းဘောင်ဖြင့် ရိုက်ပါ",
    "拍合照 ▶": "ဓာတ်ပုံရိုက်ရန် ▶",
    "也可以：看照片牆": "ဓာတ်ပုံများလည်း ကြည့်နိုင်ပါသည်",
    "請大家看入口 ✨": "ဝင်ပေါက်ကို ကြည့်ပေးပါ ✨",
    "新人要二次進場囉！手機先放一邊 ♡": "သတို့သားသတို့သမီး ဒုတိယအကြိမ် ဝင်လာပါတော့မည်! ဖုန်းကို ခဏထားပါ ♡",
    "新人進場囉！手機先放一邊 ♡": "သတို့သားသတို့သမီး ဝင်လာပါပြီ! ဖုန်းကို ခဏထားပါ ♡",
    "捧花傳承 💐": "ပန်းစည်း လက်ဆင့်ကမ်းခြင်း 💐", "請看台上，看看誰接到幸福 ♡": "စင်ပေါ်ကို ကြည့်ပါ၊ ပျော်ရွှင်မှုကို ဘယ်သူ ဖမ်းမိမလဲ ♡",
    "皓柔知多少要開始了！": "ပဟေဠိ ဂိမ်း စတော့မည်!",
    "看看你有多了解新人": "သတို့သားသတို့သမီးကို ဘယ်လောက် သိလဲ ကစားကြည့်ပါ",
    "點這裡加入 ▶": "ဝင်ရန် နှိပ်ပါ ▶",
    "皓柔知多少進行中！": "ပဟေဠိ ဂိမ်း စတင်နေပါပြီ!",
    "快來作答": "အမြန် ဖြေဆိုပါ",
    "作答 ▶": "ဖြေဆိုရန် ▶",
    "寫信給一年後的新人 💌": "တစ်နှစ်ကြာမှ ဖတ်မည့် စာ ရေးပါ 💌",
    "時光膠囊，2028/3/13 結婚週年才寄出": "၂၀၂၈/၃/၁၃ မင်္ဂလာနှစ်ပတ်လည်နေ့တွင် ပို့ပါမည်",
    "寫時光膠囊 ▶": "စာရေးရန် ▶"
  };
  APP.MY = MY;
  function T(zh) { return LANG === "my" && MY[zh] ? MY[zh] : zh; }
  APP.T = T;
  APP.langHooks = [];
  // 開場影片播完（新人進場＝第 3 步）之前，梗卡用平常版本；求婚貼圖、門後合照框先藏起來
  APP.UNLOCK_STEP = APP.stepOf("進場");   // 開場影片播完、新人進場起小卡變身
  APP.unlockHooks = [];
  APP.unlocked = function () { return !!APP._u; };
  APP.MYNUM = function (s) { return MYNUM(s); };
  function MYNUM(s) { return LANG === "my" ? String(s).replace(/[0-9]/g, function (d) { return "၀၁၂၃၄၅၆၇၈၉"[d]; }) : String(s); }

  try { localStorage.setItem("appLang", LANG); } catch (e) {}
  var langBtn = document.getElementById("langBtn");
  function applyLang() {
    document.documentElement.classList.toggle("my", LANG === "my");
    document.documentElement.lang = LANG === "my" ? "my" : "zh-Hant";
    langBtn.textContent = LANG === "my" ? "中文" : "မြန်မာ"; langBtn.setAttribute("data-label", langBtn.textContent);
    document.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i")); });
    document.querySelectorAll("[data-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-ph")); });
    APP.langHooks.forEach(function (f) { f(); });
    document.getElementById("inviteLink").href = LANG === "my" ? "../#my-invite" : "../#invite";
    gateTiles();
    render();
  }
  // 字放大（新人 12-16：iPhone 不會跟系統字體放大，長輩看不清楚）；記在手機裡，每頁都放大（合照框、扭蛋不放大，避免拖拉位置跑掉）
  var bigT = document.getElementById("bigT");
  function setBig(on) {
    document.documentElement.classList.toggle("bigtxt", on);
    bigT.setAttribute("aria-pressed", on ? "true" : "false");
    bigT.querySelector("span").textContent = T(on ? "還原" : "放大");
    try { localStorage.setItem("bigTxt", on ? "1" : "0"); } catch (e) {}
  }
  bigT.onclick = function () { setBig(!document.documentElement.classList.contains("bigtxt")); };
  try { setBig(localStorage.getItem("bigTxt") === "1"); } catch (e) {}
  APP.langHooks.push(function () { setBig(document.documentElement.classList.contains("bigtxt")); });
  langBtn.addEventListener("click", function () {
    LANG = LANG === "my" ? "zh" : "my";
    try { localStorage.setItem("appLang", LANG); } catch (e) {}
    applyLang();
  });

  // 3/10 09:00–3/13 10:00：照片牆、扭蛋入口標「當天開放」
  function gateTiles() {
    var g = APP.gated();
    var ps = document.querySelector('.tile[data-f="photo"] .s'), gs = document.querySelector(".gbooth small");
    ps.textContent = T(g ? "3/13 當天開放" : "看大家的照片"); ps.classList.toggle("on", !g);
    gs.textContent = T(g ? "3/13 婚禮當天開放" : "轉一下抽一張小卡");
    document.querySelector(".gbooth").classList.toggle("soon", g);
  }
  APP.gateTiles = gateTiles;
  setInterval(function () { gateTiles(); if (APP.view === "gacha" || APP.view === "photo") document.getElementById(APP.view === "gacha" ? "gachaView" : "photoView").classList.toggle("locked", APP.gated()); }, 60000);

  // ---------- 婚禮當天 Wi-Fi 卡、婚禮後的紀念卡、菜單入口 ----------
  var memoFetched = false;
  function homeExtras(step) {
    var W = APP.WIFI || {}, t = APP.now(), after = step > N || t >= Date.parse(APP.REVIEW_AT);
    var wifi = document.getElementById("wifi");
    wifi.hidden = !(W.name && isDay() && !after);
    if (!wifi.hidden) { document.getElementById("wifiName").textContent = W.name; document.getElementById("wifiPw").textContent = W.pw || "—"; }
    document.getElementById("memo").hidden = !after;
    var mv = document.getElementById("memoVid"), vu = APP.VIDEO_URL || "";   // 「我們的影片」頁做好後，在 config.js 填 APP.VIDEO_URL 就出現
    mv.hidden = !vu; if (vu) mv.href = vu;
    var mb = document.querySelector("#memo .mbtns"); mb.classList.toggle("four", !vu); mb.classList.toggle("five", !!vu);   // 照片牆／題目回顧／皓柔故事／婚紗照（＋婚禮影片）
    document.getElementById("memoAlb").href = LANG === "my" ? "../?l=my#album" : "../#album";   // 婚紗照在喜帖網站（新人 12-16）
    APP._after = after;
    var qt = document.querySelector('.tile[data-f="quiz"]');
    if (!qt.classList.contains("live")) qt.querySelector(".s").textContent = T(after ? "題目回顧" : "婚禮當天現場玩");
    if (after && !memoFetched) { memoFetched = true; memoCount(); }
    var la = document.getElementById("lineAdd"); if (la) la.hidden = /\bLine\//i.test(navigator.userAgent);   // 在 LINE 裡打開的，多半已經是好友
    document.querySelector(".mbooth").hidden = !(APP.MENU && (new Date(APP.now() + 288e5).toISOString().slice(0, 10) >= (APP.MENU_FROM || APP.WEDDING_DAY) || APP.tester()));   // 12-21 新人：3 月起就出現
  }
  function memoCount() {
    var el = document.getElementById("memoCnt"), w = null, p = null;
    function show() {
      el.innerHTML = LANG === "my" ? "ဆုတောင်းစာ <b>" + MYNUM(w || 0) + "</b>・ဓာတ်ပုံ <b>" + MYNUM(p || 0) + "</b>"
        : "大家一共留下 <b>" + (w || 0) + "</b> 則祝福、<b>" + (p || 0) + "</b> 張照片";
    }
    if (DEMO != null) { w = 86; p = 342; return show(); }
    APP.call({ action: "wishes" }, 2).then(function (j) { if (j && j.ok) { w = (j.list || []).length; show(); } }).catch(function () {});
    APP.call({ action: "photos" }, 2).then(function (j) { if (j && j.ok) { p = (j.list || []).length; show(); } }).catch(function () {});
  }
  document.getElementById("wifiCopy").onclick = function () {
    var b = this, pw = (APP.WIFI || {}).pw || "";
    var done = function () { b.textContent = T("已複製 ✓"); setTimeout(function () { b.textContent = T("複製密碼"); }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(pw).then(done, function () {});
    else { var ta = document.createElement("textarea"); ta.value = pw; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }
  };
  // 預覽：?wifi=1 假 Wi-Fi、?menu=A／B 假裝菜單已決定
  if (/[?&]wifi=1/.test(qs)) APP.WIFI = { name: "MO_Wedding_Guest", pw: "wedding0313" };
  if (/[?&]menu=[AB]/.test(qs)) APP.MENU = qs.match(/[?&]menu=([AB])/)[1];

  // 皓柔知多少進行中：首頁那格閃一下、標「進行中！點我加入」
  function quizLive(on) {
    var t = document.querySelector('.tile[data-f="quiz"]'), s = t.querySelector(".s");
    t.classList.toggle("live", on);
    s.textContent = T(on ? "進行中！點我加入" : APP._after ? "題目回顧" : "婚禮當天現場玩");
    if (recQuiz !== on) { recQuiz = on; if (on) recPop = true; renderRec(); }
  }
  APP.quizLive = quizLive;
  if (/[?&]qlive=1/.test(qs)) setTimeout(function () { quizLive(true); }, 300);

  // ---------- 現在推薦：每個階段只推一件事（大卡片），最多一行小字 ----------
  var recQuiz = false, recPop = false, recKey = "";
  var SEAT_SWITCH = "2027-03-13T11:50:00+08:00";   // 迎賓時沒找座位的人，這時間後改推扭蛋
  function haveSeat() { try { return !!localStorage.getItem("mySeat") || !!localStorage.getItem("recSeatDone"); } catch (e) { return false; } }
  // 婚禮當天迎賓：要 3/13 10:00 以後（出門、到會場前後）看過座位，或按過「我已經找到座位了」才換推扭蛋
  // （前一天、當天半夜看過的人，到了會場多半會再看一次；新人 12-19）
  var SEAT_FRESH = "2027-03-13T10:00:00+08:00";
  function seatToday() {
    try {
      var from = Date.parse(SEAT_FRESH), a = Number(localStorage.getItem("mySeatAt") || 0), d = localStorage.getItem("recSeatDone");
      return a >= from || (!!d && d !== "1" && Number(d) >= from);
    } catch (e) { return false; }
  }
  function recFor(step) {
    var t = APP.now();
    if (recQuiz) return { k: "quizlive", t: "皓柔知多少進行中！", s: "快來作答", go: "quiz", b: "作答 ▶" };
    if (step > N) return null;                                   // 婚禮結束：看紀念卡
    if (step < 1) {
      if (t < Date.parse(APP.GATE_CLOSE) || haveSeat()) return { k: "wish0", t: "寫一句祝福給新人 ✍️", s: "會出現在祝福牆上", go: "wish", b: "寫祝福 ▶" };
      return { k: "seat0", t: "找您的座位 🎬", s: "輸入名字，馬上知道坐哪一桌", go: "seat", b: "找座位 ▶" };
    }
    var z = S[step - 1].zh;
    if (z === "迎賓") {
      if (!seatToday() && t < Date.parse(SEAT_SWITCH)) return { k: "seat", t: "找您的座位 🎬", s: "輸入名字，馬上知道坐哪一桌", go: "seat", b: "找座位 ▶", done: "我已經找到座位了（玩小遊戲）" };
      return { k: "gacha", t: "來抽皓柔扭蛋 🎰", s: "開席前抽一張，有些卡之後會變身", go: "gacha", b: "抽扭蛋 ▶", alt: seatToday() && localStorage.getItem("mySeat") ? "再看一次我的座位" : "還沒找到座位？點這裡查", altGo: "seat" };   // 推扭蛋時下面一律留一行找座位（新人 12-19）
    }
    if (z === "開場") return { k: "wish", t: "寫一句祝福給新人 ✍️", s: "會出現在祝福牆上", go: "wish", b: "寫祝福 ▶", alt: "也可以：繼續抽皓柔扭蛋", altGo: "gacha" };
    if (z === "進場") return { k: "enter", t: "請大家看入口 ✨", s: "新人進場囉！手機先放一邊 ♡" };
    if (z === "開席") return { k: "flip", t: "小卡變身了！↻", s: "回扭蛋看看，哪幾張換了新樣子", go: "gacha", b: "看小卡 ▶", alt: APP.MENU ? "也可以：看今天的菜單 🍽️" : "也可以：拍照傳到婚禮 LINE", altGo: APP.MENU ? "menu" : "line" };   // 12-21 新人：開席順便提示菜單
    if (z === "敬酒") return { k: "frame", t: "拍張新人合照 📸", s: "新人來敬酒時，跟新人一起拍", go: "frame", b: "拍合照 ▶", alt: "也可以：看照片牆", altGo: "photo" };
    if (z === "二進") return { k: "dance", t: "請大家看入口 ✨", s: "新人要二次進場囉！手機先放一邊 ♡" };
    if (z === "捧花") return { k: "bouquet", t: "捧花傳承 💐", s: "請看台上，看看誰接到幸福 ♡" };
    if (z === "問答") return { k: "quiz", t: "皓柔知多少要開始了！", s: "看看你有多了解新人", go: "quiz", b: "點這裡加入 ▶" };
    if (z === "送客") return { k: "cap", t: "寫信給一年後的新人 💌", s: "時光膠囊，2028/3/13 結婚週年才寄出", go: "capsule", b: "寫時光膠囊 ▶", alt: "也可以：看照片牆", altGo: "photo", n: "🅿️ 開車的貴賓：掃桌上 QR Code 折抵 5 小時", n2: "幫忙的親友停超過 5 小時，請找穿西裝的飯店人員" };
    return null;
  }
  var recEl = document.getElementById("rec");
  function renderRec() {
    var r = recFor(state.step);
    recEl.hidden = !r;
    document.body.classList.toggle("hasrec", !!r);
    document.body.classList.toggle("rec0", !!r && state.step < 1);   // 還沒開始：照樣提示往下滑（新人 12-19）
    document.getElementById("recMore").hidden = !(r && state.step < 1);
    if (APP.scrollHintUpd) setTimeout(APP.scrollHintUpd, 50);
    if (!r) { recKey = ""; return; }
    // 3/13 開席前：還沒到的人看交通（新人 12-16：長輩當天常要找路）
    var rw = document.getElementById("recWay"); rw.href = LANG === "my" ? "../#my-invite" : "../#details";
    rw.hidden = !(typeof isDay === "function" && isDay() && APP.now() < Date.parse(APP.WEDDING_DAY + "T12:00:00+08:00") && state.step <= 1);
    var key = r.k + LANG;
    if (key !== recKey) {
      recKey = key;
      document.getElementById("recK").textContent = T("現在推薦");
      document.getElementById("recT").textContent = T(r.t);
      var rs = document.getElementById("recS"); rs.textContent = r.s ? T(r.s) : ""; rs.hidden = !r.s;
      var g = document.getElementById("recGo"); g.hidden = !r.go; g.textContent = r.b ? T(r.b) : ""; g.setAttribute("data-g", r.go || "");
      var d = document.getElementById("recDone"); d.hidden = !r.done; d.textContent = r.done ? T(r.done) : "";
      var rn = document.getElementById("recN"); rn.hidden = !r.n; rn.textContent = r.n ? T(r.n) : "";   // 送客：提醒折抵停車（新人 12-16）
      if (r.n2) { var sm = document.createElement("small"); sm.textContent = T(r.n2); rn.appendChild(sm); }   // 工作人員停超過 5 小時：小字
      var a = document.getElementById("recAlt"); a.hidden = !r.alt; a.textContent = r.alt ? T(r.alt) : ""; a.setAttribute("data-g", r.altGo || "");
      recEl.className = "rec rec-" + r.k;
    }
    if (recPop) {
      recPop = false;
      recEl.classList.remove("pop"); void recEl.offsetWidth; recEl.classList.add("pop");
      try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}   // Android 輕震一下；iPhone 不支援
    }
  }
  function recGo(g) {
    if (!g) return;
    if (g === "line") { var pl = document.getElementById("pLine"); if (pl && pl.href && !/#$/.test(pl.href)) { location.href = pl.href; return; } g = "photo"; }
    APP.cameFromHome = true; location.hash = "#/" + g;
  }
  document.getElementById("recGo").onclick = function () { recGo(this.getAttribute("data-g")); };
  document.getElementById("recAlt").onclick = function (e) { e.preventDefault(); recGo(this.getAttribute("data-g")); };
  document.getElementById("recDone").onclick = function () { try { localStorage.setItem("recSeatDone", String(APP.now())); } catch (e) {} recPop = true; renderRec(); };   // 找到座位 → 推薦卡換成「來抽皓柔扭蛋」（新人 12-16）
  setInterval(function () { if (!APP.view) renderRec(); }, 30000);   // 11:50 自動換卡
  APP.renderRec = function () { renderRec(); };
  APP.recNow = function () { return recFor(state.step); };   // 其他頁（例如找到座位後）也能顯示「接下來可以…」
  APP.recGo = recGo;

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

  function daysLeft() {
    var t = Date.parse(APP.WEDDING_DAY + "T00:00:00+08:00"), today = Date.parse(APP.todayTW() + "T00:00:00+08:00");
    return Math.max(0, Math.round((t - today) / 864e5));
  }
  function hhmm(ms) { var d = new Date(ms + 8 * 3600 * 1000); return d.toISOString().slice(11, 16); }

  function render() {
    var step = state.step, my = LANG === "my";
    var sts = bar.querySelectorAll(".st");
    sts.forEach(function (el, k) {
      var s = S[k];
      el.className = "st" + (k + 1 < step || step > N ? " done" : k + 1 === step ? " cur" : "");
      el.querySelector(".dot").innerHTML = (k + 1 < step || step > N) ? "<svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.5 8.5l3 3 6-7\"/></svg>" : (k + 1 === step ? "♡" : "");   // 不寫數字（跟大螢幕影片按鍵 1～4 混淆）
      el.querySelector(".lb").textContent = my ? s.my : s.zh;
      el.querySelector(".tm").textContent = s.t ? MYNUM(s.t) : "";
    });
    var pct = step <= 1 ? 0 : Math.min(step, N) - 1;
    fill.style.width = (pct / (N - 1) * (100 - 200 / N)) + "%";

    var u = step >= APP.UNLOCK_STEP;
    if (APP._u !== u) {
      var was = APP._u; APP._u = u;
      APP.unlockHooks.forEach(function (f) { f(u); });
      if (was === false && u && state.fetched) setTimeout(function () { APP.toast(T("開場影片播完了！有些小卡變身囉 🎰")); }, 1500);
    }
    var now = document.getElementById("now"), next = document.getElementById("next"), upd = document.getElementById("upd");
    // 卡通跟著進度換姿勢
    var POSE = ["hello2", "hello2", "cinema", "hand", "feast", "dance", "heart", "bouquet", "toast", "bye", "sleep2"];   // 0 未開始、1–9 各段（照 STEPS 順序）、10 結束
    var pk = (step < 1 && !isDay()) ? "peek" : POSE[Math.min(step, N + 1)];
    var pimg = document.getElementById("pose");
    if (pimg.getAttribute("data-k") !== pk) { pimg.setAttribute("data-k", pk); pimg.src = "img/pose/" + pk + ".webp"; pimg.className = "pose p-" + pk; void pimg.offsetWidth; pimg.classList.add("in"); }
    if (step >= 1 && step <= N) {
      var cur = S[step - 1], nx = S[step];
      now.innerHTML = '<small>' + (my ? "ယခု" : "現在") + '</small>' + (my ? cur.myLong : cur.zhLong) + (my ? "" : " ♡");
      next.innerHTML = nx ? (my ? "နောက်တစ်ခု：<b>" + nx.myLong + "</b>" : "下一段：<b>" + nx.zhLong + "</b>" + (nx.t ? "（約 " + nx.t + "）" : "")) : "";
    } else if (step > N) {
      now.innerHTML = my ? "Hao နဲ့ Jou ချိတ်ဆက်မှု အောင်မြင်ပါပြီ ♡" : "皓柔已成功綁定 ♡";
      // 3/13 當晚：回家路上小心；3/14 起：我們結婚第 N 天（3/13 算第 1 天）
      var wd = Math.floor((APP.now() - Date.parse("2027-03-13T00:00:00+08:00")) / 86400000) + 1;
      if (wd <= 1) next.textContent = my ? "အိမ်ပြန်ခရီး ဘေးကင်းပါစေ" : "回家路上小心，平安到家";
      else next.innerHTML = my ? "ကျွန်ုပ်တို့ လက်ထပ်ပြီး <b>" + MYNUM(wd) + "</b> ရက်မြောက် ♡" : "我們結婚第 <b>" + wd + "</b> 天 ♡";
    } else if (isDay()) {
      now.innerHTML = '<small>' + (my ? "ယနေ့" : "今天") + '</small>' + (my ? "၁၁:၃၀ မှ ဧည့်ကြို စတင်ပါမည်" : "11:30 開始迎賓");
      next.textContent = my ? "စောစော ရောက်ရှိ ထိုင်ခုံယူနိုင်ပါသည်" : "歡迎提早入座 ♡";
    } else {
      var days = daysLeft();
      now.innerHTML = '<small>' + (my ? "မင်္ဂလာနေ့အထိ" : "距離 3/13 婚禮還有") + '</small><span class="cd"><b>' + MYNUM(days) + "</b>" + (my ? " ရက်" : " 天") + "</span>";
      next.textContent = my ? "မင်္ဂလာနေ့တွင် ယခုအစီအစဉ်ကို ဤနေရာ၌ ကြည့်နိုင်ပါသည်" : "當天打開這裡，就知道現在進行到哪裡";
    }
    homeExtras(step);
    renderRec();
    upd.textContent = (state.ok && state.fetched && (step >= 1)) ? (my ? "နောက်ဆုံး ပြင်ဆင်ချိန် " + MYNUM(hhmm(state.fetched)) : "更新時間 " + hhmm(state.fetched)) : "";
  }

  // 讀進度：在首頁每 3–4 秒一次、在別頁 30 秒（隨機錯開 90 人）；畫面在背景時暫停，回來馬上更新
  var timer = null, busy = false, fails = 0;
  function load() {
    if (DEMO != null || busy) return;
    busy = true;
    var tpw = APP.testerPw(), pq = { action: "progress" }; if (tpw) pq.pw = tpw;   // 新人測試手機看真的進度
    APP.call(pq, 3).then(function (j) {
      if (j && j.ok && typeof j.step === "number") {
        if (!tpw && APP.beforeDay()) { j.step = 0; j.at = 0; }   // 婚禮以前一般賓客一律「還沒開始」（伺服器也會擋，這裡再保險）
        var prev = state.fetched ? state.step : null;
        if (prev !== null && prev !== j.step) recPop = true;   // 換階段：推薦卡閃一下＋輕震（只在畫面開著時）
        if ((j.step === APP.stepOf("進場") || j.step === APP.stepOf("二進")) && (prev !== null ? prev !== j.step : Date.now() - (j.at || 0) < 180000)) celebrate(j.step);
        state = { step: j.step, at: j.at || 0, ok: true, fetched: Date.now() };
        quizLive(!!j.qz && (j.step === APP.stepOf("二進") || j.step === APP.stepOf("問答")));   // 只在二進、問答兩段才喊「進行中」（新人 12-15：開席放愛情MV時首頁卻推皓柔知多少）
        if (prev !== null && prev !== j.step && APP.view) stageBar(j.step);   // 正在別頁（例如拍合照）：上方跳一條提醒
        try { localStorage.setItem("appProgress", JSON.stringify(state)); } catch (e) {}
        render(); fails = 0;
      } else fails++;   // 伺服器忙碌（回 busy／沒有 step）也算失敗，下一輪拉長
    }).catch(function () { fails++; /* 失敗就保留上一次的畫面，下一輪拉長再試，不要一直擠伺服器 */ })
      .then(function () { busy = false; schedule(); });
  }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden) return;
    // 12-25 減量：首頁 12–15 秒；二進、問答（要馬上看到「點這裡加入」）5–6 秒；婚禮前一般賓客進度一定是「還沒開始」→ 60 秒；
    // 別頁（作答、照片牆…）30 秒，省下伺服器給皓柔知多少用；連續失敗就 ×2 拉長，最多 60 秒
    var st = state.step, quick = st === APP.stepOf("二進") || st === APP.stepOf("問答");
    var base = APP.view ? 30000 : (!APP.testerPw() && APP.beforeDay()) ? 60000 : quick ? 5000 : APP.POLL_MS;
    var wait = Math.min(60000, base * Math.pow(2, Math.min(fails, 4)));
    timer = setTimeout(load, wait + Math.random() * Math.max(1000, base * 0.25));
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { clearTimeout(timer); load(); } });
  APP.progressNow = function () { clearTimeout(timer); load(); };

  // ---------- 換頁：#/wish …（#my 是語言，不是頁面） ----------
  var VIEWS = { wish: "wishView", capsule: "wishView", seat: "seatView", frame: "frameView", gacha: "gachaView", photo: "photoView", quiz: "quizView", menu: "menuView" };
  APP.viewHooks = [];
  // 首頁還沒滑到下面的功能時：跟喜帖網站一樣的手指往上滑動畫（新人 12-20）
  (function () {
    // 新人 12-20：只是提醒「下面還有東西」，跟喜帖一樣：停在最上面才出現，滑過一次就不再出現
    // 半小時最多提醒一次（新人 12-20）：滑過一次就記下時間，30 分鐘內重開首頁不再出現
    var hint = document.getElementById("scrollHint"), tiles = document.getElementById("tiles"), done = false;
    try { done = Date.now() - Number(localStorage.getItem("scrollHintAt") || 0) < 30 * 60 * 1000; } catch (e) {}
    function upd() {
      if (!done && window.scrollY > 40) { done = true; try { localStorage.setItem("scrollHintAt", String(Date.now())); } catch (e) {} }
      if (done) { hint.hidden = true; return; }
      if (/rec-quiz/.test(document.getElementById("rec").className)) { hint.hidden = true; return; }   // 皓柔知多少時改成「點按鈕」的手指
      var r = tiles.getBoundingClientRect(), mo = document.getElementById("recMore"), mb = mo && !mo.hidden ? mo.getBoundingClientRect() : null;
      hint.hidden = !!APP.view || r.top < window.innerHeight - 60 || (!!mb && mb.top > 0 && mb.bottom < window.innerHeight - 10);   // 卡片裡那行「往下滑」看得到就不用
    }
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    APP.viewHooks.push(function () { setTimeout(upd, 50); });
    APP.scrollHintUpd = upd;
    hint.onclick = function () { window.scrollTo({ top: tiles.getBoundingClientRect().top + window.scrollY - 20, behavior: "smooth" }); };
    document.getElementById("recMore").onclick = function () { hint.onclick(); };
    setTimeout(upd, 300);
  })();
  function route() {
    var m = location.hash.match(/^#\/(\w+)/), v = m && VIEWS[m[1]] ? m[1] : "";
    document.getElementById("home").hidden = !!v;
    Object.keys(VIEWS).forEach(function (k) { document.getElementById(VIEWS[k]).hidden = !v || VIEWS[k] !== VIEWS[v]; });   // 時光膠囊和祝福簽名簿共用同一頁
    document.documentElement.classList.toggle("insub", !!v);
    document.documentElement.classList.toggle("nofoot", v === "quiz" || v === "gacha");   // 作答頁、扭蛋頁不放底部櫻花
    ["gacha", "photo"].forEach(function (k) { document.getElementById(VIEWS[k]).classList.toggle("locked", APP.gated()); });
    window.scrollTo(0, 0);
    var wasView = APP.view; APP.view = v;
    if (!v && wasView && typeof APP.progressNow === "function") APP.progressNow();   // 回到首頁馬上更新進度
    if (!v && wasView && APP.renderRec) APP.renderRec();   // 剛看完座位回首頁：推薦卡馬上換（不用等進度回來）
    APP.viewHooks.forEach(function (f) { f(v); });
  }
  // 每個功能頁都放一排「還可以玩」，玩完一個不會以為小站只有這個（問答、菜單不放；找座位有自己的「接下來」卡）
  var ALSO = [["wish", "✍️", "寫祝福"], ["capsule", "💌", "時光膠囊"], ["photo", "🖼️", "照片牆"], ["gacha", "🎰", "抽扭蛋"], ["frame", "📸", "合照相框"], ["seat", "🎬", "找座位"]];
  function alsoBar(v) {
    if (!v || v === "quiz" || v === "menu" || v === "seat") return;
    var sec = document.getElementById(VIEWS[v]), bar = sec.querySelector(".also");
    if (!bar) {
      bar = document.createElement("div"); bar.className = "also";
      var anchor = document.getElementById({ gacha: "gLeft", wish: "wDone", capsule: "wDone", photo: "pUp" }[v] || "-");   // 放在主要按鈕下面，不用滑到最底
      if (anchor) anchor.parentNode.insertBefore(bar, anchor.nextSibling); else sec.appendChild(bar);
    }
    var items = ALSO.filter(function (x) {
      if (x[0] === v) return false;
      if ((x[0] === "gacha" || x[0] === "photo") && APP.gated()) return false;
      return true;
    });
    bar.innerHTML = '<p class="alsot">' + T("還可以玩 ♡") + "</p><div class=\"alsor\">" +
      items.map(function (x) { return '<button type="button" data-go="' + x[0] + '"><span>' + x[1] + "</span>" + T(x[2]) + "</button>"; }).join("") + "</div>";
  }
  APP.alsoHtml = function (v) {   // 題目回顧也放（新人 12-15）
    var items = ALSO.filter(function (x) { return x[0] !== v && !((x[0] === "gacha" || x[0] === "photo") && APP.gated()); });
    return '<div class="also"><p class="alsot">' + T("還可以玩 ♡") + '</p><div class="alsor">' + items.map(function (x) { return '<button type="button" data-go="' + x[0] + '"><span>' + x[1] + "</span>" + T(x[2]) + "</button>"; }).join("") + "</div></div>";
  };
  APP.viewHooks.push(alsoBar);
  APP.route = route;
  window.addEventListener("hashchange", route);
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"); if (!g) return;
    var to = g.getAttribute("data-go");
    if (!to && APP.cameFromHome) { APP.cameFromHome = false; history.back(); } else location.hash = to ? "#/" + to : "#";
  });

  applyLang();
  // 等其他功能的 js 都載入完再跑第一次（直接打開 #/capsule、#/photo 這類網址時，各頁的 hook 才收得到）
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", route); else route();
  // 第一次開：0–2 秒隨機延遲再讀，避免大家同一秒打開
  setTimeout(load, Math.random() * 2000);

  // ---------- 換階段提醒條（在別頁時）：現在到哪＋這階段推薦什麼，不打斷正在做的事 ----------
  var sbT = null;
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stageBar(step) {
    var el = document.getElementById("stageBar");
    if (!el) { el = document.createElement("div"); el.id = "stageBar"; el.className = "stagebar"; document.body.appendChild(el); }
    clearTimeout(sbT);
    if (step == null) { el.classList.remove("on"); return; }
    var name = step >= 1 && step <= N ? (LANG === "my" ? S[step - 1].myLong : S[step - 1].zhLong) : (step > N ? T("皓柔已成功綁定 ♡") : "");
    if (!name) return;
    var r = recFor(step), go = r && r.go && r.go !== APP.view ? r.go : "";
    el.innerHTML = '<p class="sbk">🔔 ' + esc(T("換階段了")) + '</p><p class="sbn">' + esc(name) + "</p>" +
      (r ? '<p class="sbr">' + esc(T(r.t)) + "</p>" : "") +
      '<div class="sbb">' + (go ? '<button type="button" class="sbgo">' + esc(T(r.b)) + "</button>" : "") +
      '<button type="button" class="sbx">' + esc(T("知道了")) + "</button></div>";
    if (go) el.querySelector(".sbgo").onclick = function () { stageBar(null); recGo(go); };
    el.querySelector(".sbx").onclick = function () { stageBar(null); };
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) {}
    sbT = setTimeout(function () { stageBar(null); }, 25000);
  }
  APP.stageBar = stageBar;
  if (/[?&]sbar=(\d)/.test(qs)) setTimeout(function () { stageBar(+qs.match(/[?&]sbar=(\d)/)[1]); }, 900);

  // ---------- 進場撒花（櫻花瓣）＋震動 ----------
  function celebrate(step) {
    var box = document.getElementById("petals"); box.innerHTML = "";
    for (var i = 0; i < 46; i++) {
      var p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "%";
      p.style.animationDelay = (Math.random() * 2.2) + "s";
      p.style.animationDuration = (4 + Math.random() * 3) + "s";
      p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.setProperty("--s", (0.6 + Math.random() * 0.8).toFixed(2));
      box.appendChild(p);
    }
    box.classList.add("on");
    try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {}
    toast(T(step === APP.stepOf("二進") ? "新人二次進場囉！請抬頭看 ♡" : "新人進場囉！請抬頭看 ♡"));
    setTimeout(function () { box.classList.remove("on"); box.innerHTML = ""; }, 9000);
  }
  APP.celebrate = celebrate;
  if (/[?&]petals=1/.test(qs)) setTimeout(function () { celebrate(3); }, 600);

  // ---------- 彩蛋：連點 logo 5 下 ----------
  var EGG = [
    ["e_sleepy", "噓～新娘在偷睡 💤", "သတို့သမီး အိပ်ပျော်နေပါသည် 💤"],
    ["e_messy", "是誰把我吵醒的！", "ဘယ်သူ နှိုးလိုက်တာလဲ!"],
    ["e_eat", "新郎的真面目：大胃王 🍔", "သတို့သားက စားကြီးပါ 🍔"],
    ["e_pop", "吃太飽…釦子飛出去了！", "ဗိုက်ပြည့်လွန်းလို့ ကြယ်သီးပြုတ်သွားပြီ!"],
    ["e_bed", "婚前日常：滑手機滑到睡著 😴", "ဖုန်းကြည့်ရင်း အိပ်ပျော်သွားတယ် 😴"]
  ];
  var taps = 0, tapT = null, lastEgg = -1;
  document.getElementById("logo").addEventListener("click", function () {
    taps++; clearTimeout(tapT); tapT = setTimeout(function () { taps = 0; }, 1500);
    if (taps >= 5) { taps = 0; showEgg(); }
  });
  function showEgg(n) {
    var L = EGG;
    var k = n != null ? n : Math.floor(Math.random() * L.length);
    if (n == null && k === lastEgg) k = (k + 1) % L.length; lastEgg = k;
    var e = L[k], box = document.getElementById("egg");
    document.getElementById("eggImg").src = "img/pose/" + e[0] + ".webp";
    document.getElementById("eggTxt").textContent = LANG === "my" ? e[2] : e[1];
    box.hidden = false; box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
    try { navigator.vibrate && navigator.vibrate(60); } catch (x) {}
  }
  document.getElementById("egg").addEventListener("click", function () { this.hidden = true; });
  var em = qs.match(/[?&]egg=(\d)/); if (em) setTimeout(function () { showEgg(+em[1]); }, 600);

  // ---------- 加到主畫面（離線也能開外殼） ----------
  // 首頁才讀進度；子頁不用
  // 首頁：馬上讀一次；別頁（合照、扭蛋…）也繼續慢慢讀（30 秒），才知道換階段了
  APP.viewHooks.push(function (v) { clearTimeout(timer); if (!v) load(); else schedule(); if (!v) stageBar(null); });

  if ("serviceWorker" in navigator && DEMO == null) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
