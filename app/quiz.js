// 皓柔知多少：賓客手機作答頁（#/quiz）
// 主持人在管理頁按「出題／公布答案／排行榜」，這裡每 3 秒讀一次狀態自動換畫面。
// 分數：答對越快越高（由 Apps Script 算），答錯 0 分；最後一題分數加倍。
// 預覽假資料：index.html?qdemo=join|wait|q|sent|ok|no|board|end&qn=題號(1–13)#/quiz
(function () {
  var T = APP.T, MY = APP.MY, Q = window.QUIZ, OPT = window.QUIZ_OPT;
  var add = {
    "請輸入您的大名，加入遊戲": "ဂိမ်းထဲ ဝင်ရန် အမည် ရိုက်ထည့်ပါ",
    "排行榜會顯示這個名字": "အဆင့်စာရင်းတွင် ဤအမည် ပေါ်ပါမည်",
    "例如：王小明": "ဥပမာ - မောင်မောင်",
    "加入遊戲 ♡": "ဂိမ်းထဲ ဝင်မည် ♡",
    "請先寫名字喔": "အမည် အရင် ရေးပေးပါ",
    "連不上，請再按一次": "ချိတ်ဆက်မရပါ၊ ထပ်နှိပ်ပေးပါ",
    "等主持人開始…": "အစီအစဉ်မှူး စတင်ရန် စောင့်နေသည်…",
    "題目出來時，會自動出現在這裡 ♡": "မေးခွန်းပေါ်လာရင် ဒီမှာ အလိုအလျောက် ပေါ်ပါမည် ♡",
    "人已加入": "ယောက် ဝင်ပြီး",
    "改名字": "အမည် ပြင်ရန်",
    "第": "မေးခွန်း", "題": "",
    "分數加倍！": "အမှတ် နှစ်ဆ!",
    "秒": "စက္ကန့်",
    "已送出 ✓": "ပို့ပြီးပါပြီ ✓",
    "等主持人公布答案…": "အဖြေ ကြေညာရန် စောင့်နေသည်…",
    "時間到！": "အချိန်ပြည့်ပါပြီ!",
    "🎤 柔柔現場表演中！": "🎤 တိုက်ရိုက်ဖျော်ဖြေနေပါပြီ!",
    "⏸ 主持人暫停中，等一下喔": "⏸ ခဏစောင့်ပါ",
    "下一題開始就能作答 ♡": "နောက်မေးခွန်းကစပြီး ဖြေလို့ရပါပြီ ♡",
    "這題來不及了，請看大螢幕，準備下一題": "ဒီမေးခွန်း မမီတော့ပါ၊ နောက်မေးခွန်းအတွက် အဆင်သင့်နေပါ",
    "沒作答": "မဖြေခဲ့",
    "答對": "မှန်",
    "準備作答": "ဖြေဖို့ အဆင်သင့်",
    "選項馬上出現 ♡": "အဖြေများ ခဏနေ ပေါ်ပါမည် ♡",
    "這題沒有作答": "ဤမေးခွန်းကို မဖြေခဲ့ပါ",
    "答對了！": "မှန်ပါတယ်!",
    "可惜～答錯了": "နှမြောစရာ～ မှားသွားပါတယ်",
    "答案是": "အဖြေမှာ",
    "分": "မှတ်",
    "目前第": "လက်ရှိ အဆင့်", "名": "",
    "總分": "စုစုပေါင်း",
    "排行榜": "အဆင့်စာရင်း",
    "最終排名": "နောက်ဆုံး အဆင့်",
    "謝謝大家一起玩 ♡": "အတူတူ ကစားပေးလို့ ကျေးဇူးတင်ပါတယ် ♡",
    "送出中…": "ပို့နေသည်…",
    "答案太晚送到 😢": "အဖြေ နောက်ကျသွားသည် 😢",
    "這題不算分，下一題加油！": "ဤမေးခွန်း အမှတ်မရပါ။ နောက်တစ်ခု ကြိုးစားပါ!",
    "網路有點慢，自動重送中…": "အင်တာနက် နှေးနေသည်၊ ပြန်ပို့နေသည်…",
    "請稍等，不用再按": "ခဏစောင့်ပါ၊ ထပ်မနှိပ်ပါနှင့်",
    "沒送出去，請再按一次": "မပို့ရသေးပါ၊ ထပ်နှိပ်ပေးပါ",
    "請看大螢幕 👀": "စခရင်ကြီးကို ကြည့်ပါ 👀",
    "下一題馬上來": "နောက်မေးခွန်း မကြာမီ",
    "題目回顧": "မေးခွန်းများ ပြန်ကြည့်ရန်",
    "您是第": "သင့်အဆင့်",
    "‹ 上一題": "‹ ယခင်မေးခွန်း",
    "下一題 ›": "နောက်မေးခွန်း ›"
  };
  Object.keys(add).forEach(function (k) { MY[k] = add[k]; });

  var $ = function (id) { return document.getElementById(id); };
  var box = $("qBox");
  var qs = location.search, DEMO = (qs.match(/[?&]qdemo=(\w+)/) || [])[1], DQN = +((qs.match(/[?&]qn=(\d+)/) || [])[1] || 1) - 1;
  var my = function () { return document.documentElement.classList.contains("my"); };
  function L(o) { return my() && o.my ? o.my : o.zh; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function N(n) { return APP.MYNUM(n); }
  function fmt(n) { return N(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")); }

  // 自己的代號＋名字（存在手機）
  var pid = "", name = "";
  try { pid = localStorage.getItem("quizPid") || ""; name = localStorage.getItem("quizName") || ""; } catch (e) {}
  if (!pid) { pid = "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); try { localStorage.setItem("quizPid", pid); } catch (e) {} }
  var joined = false; try { joined = localStorage.getItem("quizJoined") === pid + "|" + name && !!name; } catch (e) {}

  // 伺服器狀態＋時鐘誤差（手機時間 − 伺服器時間）
  // 手機和伺服器的時間差：只相信「來回最快」的那幾次（新人 12-15：大螢幕還在倒數，手機已經顯示時間到）。
  // Apps Script 有時候回得很慢，用慢的那次去算時間差會差好幾秒；所以只在這次比之前快（或上次已經超過 2 分鐘）時才更新
  var bestRtt = 1e9, offAt = 0;
  function syncOff(t1, t2, sv) { var rtt = t2 - t1, stale = Date.now() - offAt > 120000; if (rtt <= bestRtt + 150 || stale) { off = (t1 + t2) / 2 - sv; offAt = Date.now(); bestRtt = stale ? rtt : Math.min(bestRtt, rtt); } }
  var rejoining = false;
  var st = null, off = 0, mine = {}, timer = null, tick = null, busy = false, editing = false;
  try { mine = JSON.parse(localStorage.getItem("quizMine") || "{}"); } catch (e) {}
  // 這一次出題（t0）的作答才算：測試完重玩、同一題重出時，不會沿用上一次的「已送出」（新人 12-15：還沒回答就顯示已送出）
  // 晚加入（這題出了才加入、又沒答到）：不給看這題答案，改顯示「下一題開始就能作答」（新人 12-15）
  function lateJoin() { var t = 0; try { t = +localStorage.getItem("quizJoinAt") || 0; } catch (e) {} return !!(st && st.t0 && t > st.t0); }
  function lateCard(q) { return head(q) + '<div class="qcard qwait"><img class="qpose" src="img/pose/hello2.webp" alt=""><p class="qbig">' + T("下一題開始就能作答 ♡") + '</p><p class="qsub">' + T("這題來不及了，請看大螢幕，準備下一題") + "</p></div>"; }
  function myAns(q) { var m = mine[q]; return m && st && m.t0 === st.t0 ? m : null; }
  function saveMine() { try { localStorage.setItem("quizMine", JSON.stringify(mine)); } catch (e) {} }
  function srvNow() { return Date.now() - off; }

  // ---------- 畫面 ----------
  function head(q) {
    return '<p class="qhd"><span>' + (my() ? T("第") + " " + N(q + 1) + " / " + N(Q.length) : "第 " + (q + 1) + " / " + Q.length + " 題") + "</span>" +
      (q === Q.length - 1 ? '<b class="qdbl">' + T("分數加倍！") + "</b>" : "") + "</p>";
  }
  function optBtn(qd, k, extra) {
    var o = OPT[k], im = qd.img && qd.img[k];
    return '<button type="button" class="qo' + (im ? " qimg" : "") + (extra || "") + (qd.tease === k && !extra ? " tease" : "") + '" data-k="' + k + '" style="--c:' + o.c + '">' +
      (im ? '<img src="' + im + '" alt="" onerror="this.style.visibility=\'hidden\'">' : qd.img ? '<span class="qq">?</span>' : "") +
      '<span class="ql"><i>' + o.s + "</i>" + esc(my() ? qd.o[k][1] : qd.o[k][0]).replace(/（(.+)）/, "<small>（$1）</small>") + "</span></button>";
  }
  function render() {
    if (APP.view !== "quiz") return;
    clearInterval(tick); tick = null;
    if (st && st.review && !editing) return renderReview();
    if (!joined || editing) return renderJoin();
    if (!st) { box.innerHTML = '<div class="qcard qwait"><p class="qbig">' + T("等主持人開始…") + "</p></div>"; return; }
    var q = st.q, qd = Q[q], a = myAns(q);
    if (st.ph === "wait" || q < 0 || !qd) {
      box.innerHTML = '<div class="qcard qwait"><img class="qpose" src="img/pose/hello2.webp" alt="">' +
        '<p class="qbig">' + T("等主持人開始…") + "</p><p class=\"qsub\">" + T("題目出來時，會自動出現在這裡 ♡") + "</p>" +
        '<p class="qme">👤 ' + esc(name) + ' <button type="button" class="qedit" id="qEdit">' + T("改名字") + "</button></p>" +
        (st.np ? '<p class="qnp">' + (my() ? N(st.np) + " " + T("人已加入") : "已有 " + st.np + " 人加入") + "</p>" : "") + "</div>";
      $("qEdit").onclick = function () { editing = true; render(); };
      return;
    }
    if (st.ph === "q" && !a && srvNow() < st.t0) {
      // 出題前倒數（新人 12-15：手機比大螢幕慢 5～10 秒）：先看題目，倒數完大家同時出現選項、同時開始算 20 秒
      box.innerHTML = head(q) + '<div class="qtime qprep"><b id="qPrep">' + N(Math.ceil((st.t0 - srvNow()) / 1000)) + '</b><small>' + T("準備作答") + "</small></div>" +
        '<h3 class="qtext">' + esc(L(qd)) + '</h3><p class="qsub qprepsub">' + T("選項馬上出現 ♡") + "</p>";
      var updP = function () {
        var ms = st.t0 - srvNow();
        if (ms <= 0) { clearInterval(tick); tick = null; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} return render(); }
        var el = $("qPrep"); if (el) el.textContent = N(Math.ceil(ms / 1000));
      };
      tick = setInterval(updP, 100);
      return;
    }
    if (st.ph === "q") {
      var left = Math.ceil((st.t0 + st.lim - srvNow()) / 1000);
      if (a) {
        box.innerHTML = head(q) + (left > 0 ? '<div class="qtime"><b id="qLeft">' + N(left) + '</b><small>' + T("秒") + '</small><i><span id="qBar"></span></i></div>' : '<div class="qtime"><b>' + T("時間到！") + "</b></div>") + '<div class="qcard qsent"><p class="qbig">' + (a.late ? T("答案太晚送到 😢") : a.retry && !a.ok ? T("送出中…") : T("已送出 ✓")) + "</p>" +
          '<div class="qpick">' + optBtn(qd, a.c, " on") + "</div>" +
          (a.late ? "" : '<p class="qsub">' + (a.retry && !a.ok ? T("網路有點慢，自動重送中…") : T("等主持人公布答案…")) + "</p>") + (a.code ? '<p class="qsub" style="font-size:12px;opacity:.6">(' + esc(a.code) + ")</p>" : "") + "</div>";
        if (left > 0) {
          var upd2 = function () {
            var ms = st.t0 + st.lim - srvNow(), sec = Math.ceil(ms / 1000), el = $("qLeft"), br = $("qBar");
            if (sec <= 0) { clearInterval(tick); tick = null; if (el) el.parentNode.innerHTML = "<b>" + T("時間到！") + "</b>"; return; }
            if (el) { el.textContent = N(sec); el.parentNode.classList.toggle("hurry", sec <= 5); }
            if (br) br.style.width = Math.max(0, ms / st.lim * 100) + "%";
          };
          upd2(); tick = setInterval(upd2, 250);
        }
        return;
      }
      if (left <= 0 && lateJoin()) { box.innerHTML = lateCard(q); return; }
      if (left <= 0) { box.innerHTML = head(q) + '<div class="qcard"><p class="qbig">' + T("時間到！") + '</p><p class="qsub">' + T("這題沒有作答") + "</p></div>"; return; }
      box.innerHTML = head(q) + '<div class="qtime"><b id="qLeft">' + N(left) + '</b><small>' + T("秒") + '</small><i><span id="qBar"></span></i></div>' +
        '<h3 class="qtext">' + esc(L(qd)) + "</h3>" +
        '<div class="qopts' + (qd.img ? " grid" : "") + '">' + [0, 1, 2, 3].map(function (k) { return optBtn(qd, k); }).join("") + "</div>";
      box.querySelectorAll(".qo").forEach(function (b) {
        b.onclick = function () {
          var k = +b.getAttribute("data-k"), ms = Math.max(0, Math.round(srvNow() - st.t0));
          try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
          send(q, k, ms);
        };
      });
      var upd = function () {
        var ms = st.t0 + st.lim - srvNow(), s = Math.ceil(ms / 1000);
        if (s <= 0) return render();
        var el = $("qLeft"); if (el) el.textContent = N(s);
        var br = $("qBar"); if (br) br.style.width = Math.max(0, ms / st.lim * 100) + "%";
        if (el) el.parentNode.classList.toggle("hurry", s <= 5);
      };
      upd(); tick = setInterval(upd, 250);
      return;
    }
    // 公布答案／排行榜／結束：自己的成績
    var me = st.me || [0, 0, 0, -1];
    // 名次變化（新人 12-16 精修）：跟上一題比，前進顯示 ↑N、退後 ↓N
    var prevR = 0; try { var pr = JSON.parse(localStorage.getItem("quizRank") || "null"); if (pr && pr.q === q - 1) prevR = pr.r; } catch (e) {}
    var mv = me[1] && prevR ? prevR - me[1] : 0, mvTxt = mv > 0 ? ' <span class="qup">↑' + N(mv) + "</span>" : mv < 0 ? ' <span class="qdn">↓' + N(-mv) + "</span>" : "";
    if (me[1] && (st.ph === "board" || st.ph === "end")) try { localStorage.setItem("quizRank", JSON.stringify({ q: q, r: me[1] })); } catch (e) {}
    var rankLine = me[1] ? '<p class="qrank">' + (my() ? T("目前第") + " " + N(me[1]) : "目前第 <b>" + me[1] + "</b> 名") + mvTxt + '<small>' + T("總分") + " " + fmt(me[0]) + "</small></p>" : "";
    // 自動進行時告訴大家接下來多久：表演中／暫停中／幾秒後下一題
    var live = qd && qd.rev && qd.rev.live;
    var nextLine = st.ph === "rev" && live && st.auto ? '<p class="qnext">' + T("🎤 柔柔現場表演中！") + "</p>" :
      st.hold ? '<p class="qnext">' + T("⏸ 主持人暫停中，等一下喔") + "</p>" :
      st.auto && st.ph === "board" && q < Q.length - 1 ? '<p class="qnext" id="qNextIn"></p>' : "";
    if (st.ph === "rev" && !a && lateJoin()) { box.innerHTML = lateCard(q); return; }
    if (st.ph === "rev") {
      var ok = me[3] === 1, late = a && !a.ok && me[3] === -1, none = me[3] === -1 || !a;
      if (ok && okBuzz !== st.t0) { okBuzz = st.t0; try { navigator.vibrate && navigator.vibrate([50, 50, 120]); } catch (e) {} }   // 答對輕震一下（Android；新人 12-16）
      box.innerHTML = head(q) + '<div class="qcard qres ' + (ok ? "good" : "bad") + '">' +
        '<p class="qmark">' + (ok ? "⭕" : none ? "⏰" : "❌") + "</p>" +
        '<p class="qbig">' + (ok ? T("答對了！") : late ? T("答案太晚送到 😢") : none ? T("這題沒有作答") : T("可惜～答錯了")) + "</p>" +
        (late ? '<p class="qsub">' + T("這題不算分，下一題加油！") + "</p>" : "") +
        (ok ? '<p class="qpts">+' + fmt(me[2]) + " " + T("分") + "</p>" : "") +
        revCard(qd) +
        '<p class="qsub">' + T("答案是") + "</p><div class=\"qpick" + (qd.img ? " sm" : "") + "\">" + optBtn(qd, st.ans, " on") + "</div>" + rankLine +
        (revCard(qd) ? "" : '<p class="qsub">' + T("請看大螢幕 👀") + "</p>") + nextLine + "</div>";
      return;
    }
    var top = (st.top || []).slice(0, 5).map(function (t) {
      return '<li><b>' + N(t[2]) + "</b><span>" + esc(t[0]) + "</span><em>" + fmt(t[1]) + "</em></li>";
    }).join("");
    box.innerHTML = '<div class="qcard qboard"><p class="qbig">' + (st.ph === "end" ? T("最終排名") : T("排行榜")) + "</p>" + rankLine +
      '<ol class="qtop">' + top + "</ol>" +
      (nextLine || '<p class="qsub">' + (st.ph === "end" ? T("謝謝大家一起玩 ♡") : T("下一題馬上來")) + "</p>") + "</div>";
    if ($("qNextIn")) {
      var upd = function () { var el = $("qNextIn"); if (!el) { clearInterval(tick); return; } var sec = Math.max(0, Math.ceil((st.pt + 6000 - srvNow()) / 1000)); el.textContent = sec > 0 ? (my() ? "နောက်မေးခွန်း " + N(sec) + " စက္ကန့်" : "第 " + (q + 2) + " 題，" + sec + " 秒後出題") : T("下一題馬上來"); };   // 算到題目出現（新人 12-16：排行榜沒數完就跳）
      upd(); tick = setInterval(upd, 250);
    }
  }
  var APP_QUIZ_LEAD_C = 5000;   // 下一題出題後還有 5 秒倒數才出選項

  var okBuzz = 0;
  // 公布答案時，手機也放大螢幕的揭曉照片＋那句話（坐後面看不到大螢幕的人也看得到）
  function revCard(qd, review) {
    var r = qd.rev || {}, txt = my() ? (review ? r.rmy || r.my : r.my) : (review ? r.rzh || r.zh : r.zh);
    if (!r.img && !r.trio && !txt) return "";
    if (r.trio) return '<div class="qrvrev"><div class="qtrio">' + r.trio.map(function (x) { return '<figure><img src="' + x[0] + '" alt="" onerror="this.parentNode.remove()"><figcaption>' + esc(my() ? x[2] : x[1]) + "</figcaption></figure>"; }).join("") + "</div>" +
      (txt ? "<p>" + esc(txt).replace(/ (😂)/g, "&nbsp;$1") + "</p>" : "") + "</div>";
    return '<div class="qrvrev">' + (r.img ? '<img src="' + r.img + '" alt="" onerror="this.remove()">' : "") +
      (txt ? "<p>" + esc(txt).replace(/\n/g, "<br>").replace(/，/g, "，<br>").replace(/ (♡|😂|🥣|💍|🚄|🎵)/g, "&nbsp;$1") + "</p>" : "") + "</div>";
  }

  // ---------- 題目回顧（遊戲結束、或婚禮當天 18:00 後）：不用名字、不計分，一題一題看答案和揭曉 ----------
  var rvI = 0;
  function renderReview() {   // 題目回顧：13 題一頁往下滑（新人 12-15）
    var key = st.key || [], me = st.me, top = (st.top || []).slice(0, 5);
    var board = top.length ? '<div class="qcard qboard qrvtop"><p class="qbig">' + T("最終排名") + "</p>" +
      (me && me[1] ? '<p class="qrank">' + (my() ? T("您是第") + " " + N(me[1]) : "您是第 <b>" + me[1] + "</b> 名") + "<small>" + T("總分") + " " + fmt(me[0]) + "</small></p>" : "") +
      '<ol class="qtop">' + top.map(function (t) { return "<li><b>" + N(t[2]) + "</b><span>" + esc(t[0]) + "</span><em>" + fmt(t[1]) + "</em></li>"; }).join("") + "</ol></div>" : "";
    // 像改考卷（新人 12-15）：自己答對打紅圈、答錯打叉，標出自己選的；最上面寫答對幾題（作答紀錄存在這支手機）
    var nOk = 0, nAns = 0;
    Q.forEach(function (qd, i) { var m = mine[i]; if (m && key[i] != null && (m.ok || !m.late)) { nAns++; if (m.c === key[i]) nOk++; } });
    var also = APP.alsoHtml ? APP.alsoHtml("quiz") : "";
    box.innerHTML = board + also + '<p class="qrvh">' + T("題目回顧") + "</p>" + (nAns ? '<p class="qrvsum">' + (my() ? T("答對") + " " + N(nOk) + " / " + N(Q.length) : "答對 <b>" + nOk + "</b> / " + Q.length + " 題") + "</p>" : "") + Q.map(function (qd, i) {
      var a = key[i], m = mine[i], mc = m && (m.ok || !m.late) ? m.c : null;
      var opts = '<div class="qopts' + (qd.img ? " grid" : "") + ' qrvopts">' + [0, 1, 2, 3].map(function (k) { return optBtn(qd, k, k === a ? " ok" + (k === mc ? " mine" : "") : k === mc ? " wrong" : " dim"); }).join("") + "</div>";
      var grade = mc == null ? '<span class="qgrade none">' + T("沒作答") + "</span>" : "";   // 有作答：紅圈／叉直接打在自己選的那個選項上
      return '<div class="qcard qrv">' + grade + head(i) + '<h3 class="qtext">' + esc(L(qd)) + "</h3>" + opts +
        (a != null && qd.o[a] ? '<p class="qsub qans">' + T("答案是") + " " + OPT[a].s + " " + esc(my() ? qd.o[a][1] : qd.o[a][0]) + "</p>" : "") + revCard(qd, true) + "</div>";
    }).join("") + also;
  }

  function scrollRv() { var h = document.querySelector(".qrvh"); if (h && h.getBoundingClientRect().top < 0) h.scrollIntoView({ behavior: "smooth" }); }

  function renderJoin() {
    box.innerHTML = '<form class="card sform qjoin" id="qJoin" novalidate><label class="fl1" for="qName">' + T("請輸入您的大名，加入遊戲") + "</label>" +
      '<input id="qName" maxlength="14" autocomplete="name" placeholder="' + T("例如：王小明") + '">' +
      '<p class="hint">' + T("排行榜會顯示這個名字") + "</p>" +
      '<button class="bigbtn" type="submit">' + T("加入遊戲 ♡") + '</button><p class="msg" id="qMsg"></p></form>';
    var inp = $("qName");
    var pre = name; if (!pre) try { pre = localStorage.getItem("wishName") || (JSON.parse(localStorage.getItem("mySeat") || "{}").name) || ""; } catch (e) {}
    if (!pre) pre = APP.lineName || "";
    inp.value = pre;
    $("qJoin").onsubmit = function (e) {
      e.preventDefault();
      var n = inp.value.trim();
      if (!n) { $("qMsg").textContent = T("請先寫名字喔"); return; }
      if (APP.hasMy(n)) { $("qMsg").textContent = T("名字請用中文或英文輸入"); return; }
      var btn = this.querySelector("button"); btn.disabled = true;
      var done = function () { name = n; joined = true; editing = false; try { localStorage.setItem("quizJoinAt", String(Math.round(srvNow())));  localStorage.setItem("quizName", n); localStorage.setItem("quizJoined", pid + "|" + n); } catch (x) {} render(); load(); };
      if (DEMO) return done();
      APP.call({ action: "qjoin", pid: pid, n: n }, 4).then(function (j) {
        if (j && j.ok) done(); else throw 0;
      }).catch(function () { btn.disabled = false; $("qMsg").textContent = T("連不上，請再按一次"); });
    };
  }

  // ---------- 作答 ----------
  function send(q, c, ms) {
    var tag = Date.now(); mine[q] = { c: c, ms: ms, tag: tag, t0: st && st.t0 }; saveMine(); render();
    if (DEMO) { mine[q].ok = 1; saveMine(); return render(); }
    // 作答要快：每次最多等 5 秒，失敗 0.8 秒後馬上重送，一直送到截止（伺服器會擋重複）
    var t0 = st && st.t0, end = (t0 || srvNow()) + (st && st.lim || 20000) + 1000;   // 伺服器時間到後多收 1 秒（APP_QUIZ_GRACE）
    var url = APP.API + "?action=qans&pid=" + encodeURIComponent(pid) + "&q=" + q + "&k=" + c + "&ms=" + Math.round(ms);
    function fin() { saveMine(); render(); }
    (function go() {
      var ctl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
      fetch(url + "&_=" + Date.now(), ctl ? { signal: ctl.signal, cache: "no-store" } : { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(to);
          if (j && j.ok) { mine[q].ok = 1; delete mine[q].err; delete mine[q].late; return fin(); }
          if (j && (j.err === "closed" || j.err === "late")) { mine[q].late = 1; delete mine[q].err; return fin(); }
          throw (j && j.err) ? String(j.err).slice(0, 40) : 0;
        })
        .catch(function (e) {
          clearTimeout(to);
          if (!mine[q] || mine[q].tag !== tag || mine[q].ok || mine[q].late) return;
          if (typeof e === "string") mine[q].code = e;   // 伺服器回的錯誤（方便查）
          if (srvNow() < end) { mine[q].retry = 1; render(); setTimeout(go, 800); }
          else { mine[q].late = 1; fin(); }
        });
    })();
  }

  // 切到別的 App 再回來：還沒送到的答案馬上補送（iPhone 會把背景網頁暫停）
  document.addEventListener("visibilitychange", function () {
    if (document.hidden || DEMO || !st || st.ph !== "q") return;
    var a = myAns(st.q);
    if (a && !a.ok && !a.late) send(st.q, a.c, a.ms);
  });

  // ---------- 讀狀態：在這頁才讀，平常每 3–4 秒；快換畫面時問勤一點（見 pollGap） ----------
  function load() {
    if (APP.view !== "quiz" || DEMO || busy) return;
    busy = true;
    var t1 = Date.now();
    APP.call(joined ? { action: "qstate", pid: pid, j: 1 } : { action: "qstate", pid: pid }, 2).then(function (j) {
      if (!j || !j.ok) return;
      var t2 = Date.now(); syncOff(t1, t2, j.now);
      // 名單裡沒有這支手機（主持人清空名單、或加入沒成功）：用原本的名字自動重新加入（新人 12-15：顯示已加入，大螢幕排名卻沒有我）
      if (j.nj && joined && name && !rejoining) { rejoining = true; APP.call({ action: "qjoin", pid: pid, n: name }, 3).then(function () {}, function () {}).then(function () { rejoining = false; }); }
      var changed = !st || st.seq !== j.seq || st.ph !== j.ph || st.np !== j.np || st.review !== j.review || JSON.stringify(st.me) !== JSON.stringify(j.me);
      if (!joined && !j.review && st && !changed) { st = j; return; }
      if (st && st.q !== j.q && j.ph === "q") try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) {}
      st = j;
      if (changed) render();
    }).catch(function () {}).then(function () { busy = false; schedule(); });
  }
  function schedule() {
    clearTimeout(timer);
    if (APP.view !== "quiz" || document.hidden) return;
    timer = setTimeout(load, pollGap());
  }
  // 什麼時候問勤一點：快到時間／時間到了（隨時會公布）→ 1.8–2.4 秒；公布答案、排行榜（隨時會換下一題）→ 2.2–3 秒；其他 3–4 秒
  function pollGap() {
    if (st && st.ph === "q" && st.t0 && st.t0 + (st.lim || 20000) - srvNow() < 2500) return 1800 + Math.random() * 600;
    if (st && (st.ph === "rev" || st.ph === "board")) return 2200 + Math.random() * 800;
    return 3000 + Math.random() * 1000;
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && APP.view === "quiz") { clearTimeout(timer); load(); } });
  APP.viewHooks.push(function (v) {
    if (v === "quiz") { render(); load(); } else { clearTimeout(timer); clearInterval(tick); }
  });
  APP.langHooks.push(render);

  // ---------- 預覽 ----------
  if (DEMO) {
    var qn = Math.min(Math.max(DQN, 0), Q.length - 1);
    var top = [["林小美", 4850, 1], ["陳良誠", 4620, 2], ["Kayla", 4410, 3], ["駱叔叔", 4100, 4], ["王小明", 3990, 5]];
    if (DEMO === "review") { joined = false; st = { review: 1, ph: "end", q: 12, seq: 1, key: [2, 2, 1, 1, 2, 3, 0, 1, 2, 1, 0, 2, 3], top: [["林小美", 9850, 1], ["陳良誠", 9620, 2], ["Kayla", 9410, 3], ["駱叔叔", 8100, 4], ["王小明", 7990, 5]], me: /[?&]me=1/.test(qs) ? [6420, 12, 0, 1] : null }; rvI = qn; }
    else if (DEMO === "join") { joined = false; name = ""; }
    else {
      joined = true; name = name || "王小明";
      var base = { seq: 1, q: qn, lim: 20000, np: 86, nq: 13, dbl: qn === 12 ? 1 : 0 };
      var t0 = Date.now() - 6400;
      var M = {
        wait: { ph: "wait", q: -1 }, q: { ph: "q", t0: t0 }, sent: { ph: "q", t0: t0 },
        ok: { ph: "rev", ans: 0, me: [3990, 5, 870, 1] }, no: { ph: "rev", ans: 0, me: [2100, 31, 0, 0] },
        board: { ph: "board", top: top, me: [3990, 5, 870, 1] }, end: { ph: "end", top: top, me: [3990, 5, 0, 1] }
      };
      st = Object.assign(base, M[DEMO] || M.wait);
      if (DEMO === "ok" || DEMO === "no") st.ans = [2, 2, 1, 1, 2, 3, 0, 1, 2, 1, 0, 2, 3][qn];
      if (DEMO === "sent") mine[qn] = { c: 1, ok: 1 }; else delete mine[qn];
      if (DEMO === "ok") mine[qn] = { c: st.ans, ok: 1 };
      if (DEMO === "no") mine[qn] = { c: (st.ans + 1) % 4, ok: 1 };
      if (mine[qn]) mine[qn].t0 = st.t0;
    }
  }
  if (APP.view === "quiz") { render(); load(); }
})();
