// 婚禮當天 App 共用設定（前台 index.html 與管理頁 admin.html 都會載入）
window.APP = {
  // Apps Script「皓柔婚禮專案」網址（跟喜帖 RSVP 同一個）
  API: "https://script.google.com/macros/s/AKfycbw8Vm_HiGTr0-to_ZtRnF9HeL2NyMyL7-cOj51HBR3vedAf--_QFgjETo32u8gAPwjC/exec",
  WEDDING_DAY: "2027-03-13",          // 台北時間
  POLL_MS: 12000,                      // 12-25 新人同意減量：首頁 12–15 秒更新一次進度（原 3–4 秒）；二進／問答 5–6 秒；婚禮前一般賓客 60 秒；別頁 30 秒；連不上時自動拉長（最多 60 秒）
  // 當天進度：0 = 還沒開始；1–9 = 各段；10 = 婚禮結束（2026-12-19 照主持人流程表：開場影片後一進、一進後開席用餐、二進→問答→捧花→敬酒→送客）
  STEPS: [
    { zh: "迎賓", zhLong: "迎賓中", t: "11:30", my: "ဧည့်ကြို", myLong: "ဧည့်သည်များကို ကြိုဆိုနေပါသည်" },
    { zh: "開場", zhLong: "婚禮開場", t: "12:00", my: "စတင်", myLong: "မင်္ဂလာပွဲ စတင်ပါပြီ" },
    { zh: "進場", zhLong: "新人進場", t: "",      my: "ဝင်ရောက်", myLong: "သတို့သား သတို့သမီး ဝင်ရောက်လာပါပြီ" },
    { zh: "開席", zhLong: "午宴開席", t: "",      my: "စားပွဲစ", myLong: "နေ့လယ်စာ စတင်ပါပြီ" },
    { zh: "二進", zhLong: "新人二次進場", t: "",  my: "ဒုတိယ", myLong: "သတို့သား သတို့သမီး ဒုတိယအကြိမ် ဝင်ရောက်လာပါပြီ" },
    { zh: "問答", zhLong: "皓柔知多少", t: "",    my: "ပဟေဠိ", myLong: "ပဟေဠိ ဂိမ်း ကစားနေပါသည်" },
    { zh: "捧花", zhLong: "捧花傳承", t: "",      my: "ပန်းစည်း", myLong: "ပန်းစည်း လက်ဆင့်ကမ်းနေပါသည်" },
    { zh: "敬酒", zhLong: "新人敬酒", t: "",      my: "ခွက်မြှောက်", myLong: "သတို့သား သတို့သမီး ဧည့်သည်များကို ခွက်မြှောက် ဂုဏ်ပြုနေပါသည်" },
    { zh: "送客", zhLong: "送客", t: "14:40",     my: "နှုတ်ဆက်", myLong: "ဧည့်သည်များကို နှုတ်ဆက် ပို့ဆောင်နေပါသည်" }
  ]
};
// 段落名稱 → 進度編號（1 起算）；程式裡一律用名稱找，不寫死數字（12-19 順序改過一次）
APP.stepOf = function (zh) { for (var i = 0; i < APP.STEPS.length; i++) if (APP.STEPS[i].zh === zh) return i + 1; return 99; };

// 打 Apps Script：失敗自動重試（2、4、8 秒…，最多 maxTry 次），每次都加一點隨機延遲，避免 90 人同時打
APP.call = function (params, maxTry) {
  maxTry = maxTry || 4;
  var qs = Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
  var url = APP.API + "?" + qs + "&_=" + Date.now();
  var n = 0;
  return new Promise(function (resolve, reject) {
    (function go() {
      n++;
      var ctl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
      fetch(url, ctl ? { signal: ctl.signal, cache: "no-store" } : { cache: "no-store" })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          clearTimeout(to);
          var j; try { j = JSON.parse(t); } catch (e) { throw new Error("not json"); }
          resolve(j);
        })
        .catch(function (err) {
          clearTimeout(to);
          if (n >= maxTry) return reject(err);
          var wait = Math.pow(2, n) * 1000 + Math.random() * 1500;
          setTimeout(go, wait);
        });
    })();
  });
};

// 台北時間的今天 (YYYY-MM-DD)
APP.todayTW = function () {
  var d = new Date(Date.now() + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
};

// ---------- 扭蛋、照片牆的開放時間（台北時間） ----------
// 3/10 09:00 給賓客婚禮小站網址的同時關閉，3/13 10:00 在會場開放，之後一直開著。
// 新人自己隨時可以測：這支手機登入過管理頁，或網址加 ?test=0313（之後這支手機都記得）。
APP.GATE_CLOSE = "2027-03-10T09:00:00+08:00";
APP.GATE_OPEN = "2027-03-13T10:00:00+08:00";
APP.REVIEW_AT = "2027-03-13T18:00:00+08:00";   // 皓柔知多少：這之後改成「題目回顧」
// 預覽：?now=2027-03-11T12:00 假裝現在是台北時間那一刻（只影響開放時間的判斷）
APP.now = function () {
  var m = location.search.match(/[?&]now=([0-9T:-]+)/);
  if (m) { var t = Date.parse(m[1] + (m[1].length <= 10 ? "T00:00" : "") + ":00+08:00"); if (!isNaN(t)) return t; }
  return Date.now();
};
// 新人測試手機帶的密碼（登入過管理頁，或用過 ?test=0313）；一般賓客是空的
APP.testerPw = function () {
  try { return localStorage.getItem("appAdminPw") || (APP.tester() && localStorage.getItem("appTester") === "1" ? "0313" : ""); } catch (e) { return ""; }
};
// 婚禮當天（台北）以前？
APP.beforeDay = function () { return new Date(APP.now() + 8 * 3600e3).toISOString().slice(0, 10) < APP.WEDDING_DAY; };
APP.tester = function () {
  var s = location.search;
  try {
    if (/[?&]test=0313\b/.test(s)) localStorage.setItem("appTester", "1");
    if (localStorage.getItem("appTester") === "1" || localStorage.getItem("appAdminPw")) return true;
  } catch (e) {}
  return /[?&](demo|gown)=/.test(s) && !/[?&]now=/.test(s);
};
APP.gated = function () {
  var t = APP.now();
  return t >= Date.parse(APP.GATE_CLOSE) && t < Date.parse(APP.GATE_OPEN) && !APP.tester();
};

// 名字欄不收緬文字（名單只有中文／英文，排行榜大螢幕也只有中文）；祝福內容可以寫緬文
APP.hasMy = function (s) { return /[\u1000-\u109F\uAA60-\uAA7F\uA9E0-\uA9FF]/.test(String(s || "")); };

// ---------- 會場 Wi-Fi（問飯店後填；有填才會在婚禮當天首頁出現） ----------
APP.WIFI = { name: "", pw: "" };
// ---------- 婚宴菜單：決定 A 或 B 案後填 "A" 或 "B"（menu.js 有兩案內容；沒填之前菜單頁顯示「確定後放這裡」） ----------
APP.MENU = "B";   // 12-21：先放 B 案（2/15 定案後再換 menu.js 文字）
APP.MENU_FROM = "2027-03-01";   // 首頁「婚宴菜單」按鈕從這天起出現（新人 12-21：3 月就出現）
APP.VIDEO_URL = "videos.html";   // 婚後「我們的影片」頁做好後填網址（例："#/videos" 或 "videos.html"）→ 紀念卡多一顆「婚禮影片」

// 照片牆「我拍的」：這支手機從小站上傳的照片 id 記在手機裡（新人 12-16）
APP.addMyPhoto = function (id) {
  if (!id) return;
  try { var m = JSON.parse(localStorage.getItem("myPhotos") || "{}"); m[id] = 1; localStorage.setItem("myPhotos", JSON.stringify(m)); } catch (e) {}
};
APP.myPhotos = function () { try { return JSON.parse(localStorage.getItem("myPhotos") || "{}"); } catch (e) { return {}; } };
