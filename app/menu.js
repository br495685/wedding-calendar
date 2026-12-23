// 婚宴菜單頁（#/menu）：config.js 的 APP.MENU 填 "A" 或 "B" 才顯示；沒填之前顯示「確定後放這裡」
// 12-21 新人：只放文字（長輩看圖不好放大；新人 03:59 決定不放菜單圖）。M.X.img 留著，要放圖再填。
// 分段：預告片／正片／甜蜜片尾（不要編號，新郎不喜歡數字 4）。
// 緬文版（#my）只放文字、不放中文菜單圖；中文版不出現緬文。緬文為 Claude 翻譯，用短句；下面小字附中文菜名，好對桌上的菜單。
// 菜單定案（2/15）後：換 img/menu_X.webp 和下面的文字，config.js APP.MENU 改成定案那一案。
// 預覽：index.html?menu=B&test=0313#/menu、?menu=B&l=my#/menu
(function () {
  var T = APP.T, MY = APP.MY;
  MY["菜單確定後，會放在這裡 ♡"] = "မီနူး အတည်ပြုပြီးလျှင် ဤနေရာတွင် ပြပါမည် ♡";
  MY["也可以：看今天的菜單 🍽️"] = "ဒီနေ့ မီနူးလည်း ကြည့်နိုင်ပါသည် 🍽️";
  // 段落：[中文, 緬文]
  var SEC = { pre: ["預告片", "အမြည်း"], main: ["正片", "ဟင်းလျာများ"], end: ["甜蜜片尾", "အချိုပွဲ"] };
  // 每道菜：[段落, 中文菜名, 中文小字, 緬文, 緬文小字]
  // 12-23 新人：緬文版用英文菜名（跟緬文桌 1、2、4 廳桌上三角柱的英文面一樣，新人 12/21 給的英文照抄），下面一行緬文說明
  var SEC_EN = { pre: "Prologue", main: "Feature Presentation", end: "Sweet Ending" };
  var EN_B = [
    ["Welcome Appetizers", "Truffle-marinated Snow Fungus & Winged Beans\nCandied Sesame Walnuts\nCrispy Whitebait with Barbecue Sauce"],
    ["Mandarin Oriental Platter", "Honey-glazed Char Siu (Pork: Denmark)\nFruitwood-roasted Cherry Duck\nPoached Free-range Chicken with Sand Ginger & Scallion Sauce"],
    ["Double-boiled Chicken Consommé with Abalone, Morel, Yam & Conpoy", ""],
    ["Deep-fried Glutinous Rice Balls with Peanut Powder", ""],
    ["Steamed Rock Lobster with Golden Garlic Sauce", ""],
    ["Steamed Dragon Tiger Grouper with Hainan Yellow Chili Sauce", ""],
    ["Grilled New Zealand Veal Rack with Black Pepper Jus & Radish Cake", "Beef: New Zealand"],
    ["Taiwanese Sticky Rice with Crab Meat, Sakura Shrimp & Mushrooms", "Pork: Taiwan"],
    ["Jasmine Cream with Lychee Confit & Raspberry Sablé", ""],
    ["Petits Fours", ""]
  ];
  var M = {
    B: { img: "", note: ["事先填寫飲食禁忌的賓客，若個人餐點含有忌口食材，將為您更換為素食餐點；桌上轉盤的共享菜色則恕無法個別更換，敬請見諒♡", "ကြိုတင် ပြောထားသူများ၏ တစ်ယောက်တစ်ပွဲ ဟင်းတွင် မစားနိုင်သော ပစ္စည်း ပါလျှင် သက်သတ်လွတ်ဖြင့် ပြောင်းပေးပါမည်။ စားပွဲလယ် မျှဝေဟင်းများကို သီးသန့် မပြောင်းနိုင်ပါ၍ ခွင့်လွှတ်ပါ ♡"], dishes: [   // 12-23 新人：飯店飲食禁忌規則
      ["pre", "迎賓風味小碟", "松露雪耳鴛鴦豆・糖漬芝麻核桃・燒烤醬銀魚", "အမြည်း သုံးမျိုး", "ပဲ・နှမ်းနှင့် သစ်ကြားသီး・ငါးလေး"],
      ["pre", "文華東方拼盤", "蜜汁叉燒皇（豬：丹麥）\n果木燒櫻桃鴨・沙薑蔥茸醬鹿野雞", "အအေး ပေါင်းစပ်ပွဲ", "ဝက်သားကင်・ဘဲကင်・ကြက်သား"],
      ["main", "羊肚菌鮑魚山藥瑤柱燉雞湯", "", "ကြက်စွပ်ပြုတ်", ""],
      ["main", "花好月又圓", "", "ကောက်ညှင်းလုံး ကြော်", "မြေပဲမှုန့် ဆမ်း (အချို)"],
      ["main", "金蒜醬蒸海岩龍蝦", "", "ပုစွန်ထုပ် ပေါင်း", "ကြက်သွန်ဖြူ"],
      ["main", "海南黃椒醬蒸龍虎斑", "", "ငါးပေါင်း", ""],
      ["main", "黑胡椒爐烤紐西蘭小牛肋排", "牛：紐西蘭\n不吃牛的賓客：陳皮宮廷醬烤骨（豬肉）", "အမဲနံရိုး ကင်", "အမဲသား မစားသူ：ဝက်နံရိုးကင် ဖြင့် ပြောင်းပေးပါမည်"],
      ["main", "蟹肉櫻花蝦台式糯米飯", "豬：台灣", "ဂဏန်းသား ကောက်ညှင်းထမင်း", ""],
      ["end", "茉莉花奶霜", "荔枝果醬・覆盆子餅乾", "စံပယ်ပန်း ခရင်မ် အချို", "လိုင်ချီး ယို・ဘီစကွတ်"],
      ["end", "精緻小點", "", "မုန့်လေးများ", ""]
    ] },
    // A 案（舊資料，還沒有設計稿圖；定案是 A 的話，現場印刷物對話會出新圖）
    A: { img: "", dishes: [
      ["pre", "迎賓風味小碟", "紅油牛肚捲・椒鹽杏仁吻魚・琥珀芝麻核桃・椒麻口水雞", "အမြည်း လေးမျိုး", ""],
      ["pre", "文華東方拼盤", "百香果富貴蝦球・果木掛爐燒櫻桃鴨・冰釀梅汁番茄・青蘋果野生烏魚子脆筒", "အအေး ပေါင်းစပ်ပွဲ", ""],
      ["main", "雲腿松茸鮑魚山藥元貝燉雞湯", "", "ကြက်စွပ်ပြုတ်", ""],
      ["main", "花好月團圓", "", "ကောက်ညှင်းလုံး အချို", ""],
      ["main", "黑金蒜蒸海岩龍蝦佐薯泥", "", "ပုစွန်ထုပ် ပေါင်း", ""],
      ["main", "十年陳皮古法蒸青石斑", "", "ငါးပေါင်း", ""],
      ["main", "黑啤酒慢燉澳洲和牛頰", "牛：澳洲", "အမဲသား နှပ်", ""],
      ["main", "金蟲香辣蟹佐饅頭", "", "ဂဏန်း အစပ်", ""],
      ["end", "焙茶奶霜", "紅心芭樂醬・焙茶費南雪", "အချိုပွဲ", ""],
      ["end", "精緻小點", "", "မုန့်လေးများ", ""]
    ] }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // 12-23 新人：配色比照喜帖菜單頁 —— 產地金棕色粗體、不吃牛替代＝粉紅膠囊
  function sm(t) {
    return esc(t).split("\n").map(function (l) {
      if (/^(不吃牛|အမဲသား မစားသူ)/.test(l)) return '<span class="malt">' + l + "</span>";
      if (/^(牛|豬|雞|鴨|羊)：/.test(l)) return '<em class="morig">' + l + "</em>";
      return l.replace(/（((?:牛|豬|雞|鴨|羊)：[^）]+)）/g, '<em class="morig">（$1）</em>');
    }).join("<br>").replace(/<br>(<span class="malt">)/g, "$1");
  }
  function render() {
    var box = document.getElementById("menuBox"), m = M[APP.MENU], my = LANG === "my";
    if (!m) { box.innerHTML = '<p class="mwait">' + T("菜單確定後，會放在這裡 ♡") + "</p>"; return; }
    var h = "", last = "";
    if (!my && m.img) h += '<a class="mimg" href="' + m.img + '" target="_blank" rel="noopener"><img src="' + m.img + '" alt="婚宴菜單" loading="lazy"></a>' +
      '<p class="mtxt">↓ 下面是文字版，字比較大</p>';
    var en = null;   // 12-23 新人最後定：緬文版只放緬文＋中文（英文在現場三角柱）；EN_B 留著備用
    m.dishes.forEach(function (d, i) {
      if (d[0] !== last) { h += '<p class="msec"><i></i><span>' + (en ? '<b class="en">' + SEC_EN[d[0]] + "</b> " : "") + esc(SEC[d[0]][my ? 1 : 0]) + "</span><i></i></p>"; last = d[0]; }
      h += en
        ? '<p class="dish"><span class="en">' + esc(en[i][0]) + "</span>" + (en[i][1] ? '<small class="en">' + esc(en[i][1]).replace(/\n/g, "<br>") + "</small>" : "") +
          '<small>' + esc(d[3]) + (d[4] ? "<br>" + esc(d[4]).replace(/\n/g, "<br>") : "") + "</small>" + '<small class="zh">' + esc(d[1]) + "</small></p>"   // 12-23 新人：要留中文
        : my
        ? '<p class="dish">' + esc(d[3]) + (d[4] ? '<small>' + sm(d[4]) + "</small>" : "") + '<small class="zh">' + esc(d[1]) + "</small></p>"
        : '<p class="dish">' + esc(d[1]) + (d[2] ? "<small>" + sm(d[2]) + "</small>" : "") + "</p>";
    });
    if (m.note) h += '<p class="mnote">' + esc(m.note[my ? 1 : 0]) + "</p>";
    box.innerHTML = h;
  }
  APP.viewHooks.push(function (v) { if (v === "menu") render(); });
  APP.langHooks.push(function () { if (APP.view === "menu") render(); });
  if (APP.view === "menu") render();
})();
