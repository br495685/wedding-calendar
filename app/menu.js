// 婚宴菜單頁（#/menu）：config.js 的 APP.MENU 填 "A" 或 "B" 才顯示；沒填之前顯示「確定後放這裡」
// 內容照專案文件「婚宴菜單候選」（文華東方 2027 Wedding Package）。緬文為 Claude 翻譯，刻意用簡單說法。
// 預覽：index.html?menu=A#/menu、?menu=B&l=my#/menu
(function () {
  var T = APP.T, MY = APP.MY;
  MY["菜單確定後，會放在這裡 ♡"] = "မီနူး အတည်ပြုပြီးလျှင် ဤနေရာတွင် ပြပါမည် ♡";
  var SEC = { cold: ["Appetizers", "前菜", "အစာစား"], soup: ["Soup", "湯品", "စွပ်ပြုတ်"], main: ["Main Courses", "主菜", "ဟင်းလျာ"], sweet: ["Dessert", "甜點", "အချိုပွဲ"] };
  var M = {
    A: { note: "牛肉產地：美國、澳洲｜豬肉產地：台灣", dishes: [
      ["cold", "迎賓風味小碟", "紅油牛肚捲・椒鹽杏仁吻魚・琥珀芝麻核桃・椒麻口水雞", "အမြည်း လေးမျိုး"],
      ["cold", "文華東方拼盤", "百香果富貴蝦球・果木掛爐燒櫻桃鴨・冰釀梅汁番茄・青蘋果野生烏魚子脆筒", "အအေး ပေါင်းစပ်ပွဲ"],
      ["soup", "雲腿松茸鮑魚山藥元貝燉雞湯", "", "ကြက်စွပ်ပြုတ်"],
      ["sweet", "花好月團圓", "流沙湯圓", "ကောက်ညှင်းလုံး အချို"],
      ["main", "黑金蒜蒸海岩龍蝦佐薯泥", "", "ပုစွန်ထုပ် ပေါင်း"],
      ["main", "十年陳皮古法蒸青石斑", "", "ငါးပေါင်း"],
      ["main", "黑啤酒慢燉澳洲和牛頰", "", "အမဲသား နှပ်"],
      ["main", "金蟲香辣蟹佐饅頭", "", "ဂဏန်း အစပ်"],
      ["sweet", "焙茶奶霜・紅心芭樂醬・焙茶費南雪", "", "အချိုပွဲ"],
      ["sweet", "精緻小點", "", "မုန့်လေးများ"]
    ] },
    B: { note: "牛肉產地：紐西蘭｜豬肉產地：丹麥、台灣", dishes: [
      ["cold", "迎賓風味小碟", "松露雪耳鴛鴦豆・糖漬芝麻核桃・燒烤醬銀魚", "အမြည်း သုံးမျိုး"],
      ["cold", "文華東方拼盤", "蜜汁叉燒皇・果木燒櫻桃鴨・沙薑蔥茸醬鹿野雞", "အအေး ပေါင်းစပ်ပွဲ"],
      ["soup", "羊肚菌鮑魚山藥瑤柱燉雞湯", "", "ကြက်စွပ်ပြုတ်"],
      ["sweet", "花好月又圓", "炸湯圓", "ကောက်ညှင်းလုံး ကြော်"],
      ["main", "金蒜醬蒸海岩龍蝦", "", "ပုစွန်ထုပ် ပေါင်း"],
      ["main", "海南黃椒醬蒸龍虎斑", "", "ငါးပေါင်း"],
      ["main", "黑胡椒爐烤紐西蘭小牛肋排", "", "အမဲနံရိုး ကင်"],
      ["main", "蟹肉櫻花蝦台式糯米飯", "", "ဂဏန်းသား ကောက်ညှင်းထမင်း"],
      ["sweet", "茉莉花奶霜・荔枝果醬・覆盆子餅乾", "", "အချိုပွဲ"],
      ["sweet", "精緻小點", "", "မုန့်လေးများ"]
    ] }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function render() {
    var box = document.getElementById("menuBox"), m = M[APP.MENU], my = LANG === "my";
    if (!m) { box.innerHTML = '<p class="mwait">' + T("菜單確定後，會放在這裡 ♡") + "</p>"; return; }
    var h = "", last = "";
    // 依上菜順序列；同一段落只放一次小標題（湯圓在湯後、主菜前，照飯店順序歸在甜點樣式但不另開段）
    m.dishes.forEach(function (d) {
      var sec = d[0] === "sweet" && last === "soup" ? "soup" : d[0];
      if (sec !== last) { h += '<p class="msec">' + esc(SEC[sec][0]) + "</p>"; last = sec; }
      h += '<p class="dish">' + esc(my ? d[3] : d[1]) + (!my && d[2] ? "<small>" + esc(d[2]) + "</small>" : "") + "</p>";
    });
    box.innerHTML = h + '<p class="mnote">' + esc(m.note) + "</p>";
  }
  APP.viewHooks.push(function (v) { if (v === "menu") render(); });
  APP.langHooks.push(function () { if (APP.view === "menu") render(); });
  if (APP.view === "menu") render();
})();
