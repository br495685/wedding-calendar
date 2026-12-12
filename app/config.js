// 婚禮當天 App 共用設定（前台 index.html 與管理頁 admin.html 都會載入）
window.APP = {
  // Apps Script「皓柔婚禮專案」網址（跟喜帖 RSVP 同一個）
  API: "https://script.google.com/macros/s/AKfycbw8Vm_HiGTr0-to_ZtRnF9HeL2NyMyL7-cOj51HBR3vedAf--_QFgjETo32u8gAPwjC/exec",
  WEDDING_DAY: "2027-03-13",          // 台北時間
  POLL_MS: 30000,                      // 前台每 30 秒更新一次進度
  // 當天進度：0 = 還沒開始；1–6 = 各段；7 = 婚禮結束
  STEPS: [
    { zh: "迎賓", zhLong: "迎賓中", t: "11:30", my: "ဧည့်ကြို", myLong: "ဧည့်သည်များကို ကြိုဆိုနေပါသည်" },
    { zh: "開席", zhLong: "午宴開席", t: "12:00", my: "စားပွဲစ", myLong: "နေ့လယ်စာ စတင်ပါပြီ" },
    { zh: "進場", zhLong: "新人進場", t: "12:20", my: "ဝင်ရောက်", myLong: "သတို့သား သတို့သမီး ဝင်ရောက်လာပါပြီ" },
    { zh: "敬酒", zhLong: "新人敬酒", t: "",      my: "ခွက်မြှောက်", myLong: "သတို့သား သတို့သမီး ဧည့်သည်များကို ခွက်မြှောက် ဂုဏ်ပြုနေပါသည်" },
    { zh: "二進", zhLong: "新人二次進場", t: "",  my: "ဒုတိယ", myLong: "သတို့သား သတို့သမီး ဒုတိယအကြိမ် ဝင်ရောက်လာပါပြီ" },
    { zh: "送客", zhLong: "送客", t: "15:00",     my: "နှုတ်ဆက်", myLong: "ဧည့်သည်များကို နှုတ်ဆက် ပို့ဆောင်နေပါသည်" }
  ]
};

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
