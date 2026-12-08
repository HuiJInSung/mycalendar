export type ThemeName = "cream" | "forest" | "cloud";

export const baseTheme = {
  background: "#eef7fc",
  card: "#ffffff",
  primary: "#2d7dc1",
  secondary: "#bfe4fb",
  accent: "#f0b83e",
  text: "#173750",
  muted: "#647886",
};

export const themes: Record<ThemeName, typeof baseTheme> = {
  cream: { background: "#FFF8ED", card: "#FBE8CF", primary: "#D99B6C", secondary: "#EFC7A4", accent: "#B9794F", text: "#5C4636", muted: "#8C7462" },
  forest: { background: "#F4F7F0", card: "#DDE8D6", primary: "#7FA487", secondary: "#B8CFB4", accent: "#5F7E66", text: "#3F5143", muted: "#718074" },
  cloud: { background: "#FFF9FB", card: "#F7E3EB", primary: "#D8A8B8", secondary: "#DCE8F4", accent: "#B9859A", text: "#594A52", muted: "#85747C" },
};

export const themeOptions: { name: ThemeName; icon: string; title: string; desc: string; className: string }[] = [
  { name: "cream", icon: "☁️", title: "奶油慢慢", desc: "溫柔、放慢一點", className: "bg-[#fbe8cf] text-[#5c4636] border-[#efc7a4]" },
  { name: "forest", icon: "🌿", title: "森林呼吸", desc: "安靜、深呼吸", className: "bg-[#dde8d6] text-[#3f5143] border-[#b8cfb4]" },
  { name: "cloud", icon: "🍬", title: "雲朵微甜", desc: "輕柔、甜一點", className: "bg-[#f7e3eb] text-[#594a52] border-[#dce8f4]" },
];

export const noteIcons = [
  { id: "medical", emoji: "🏥", label: "醫療／回診" },
  { id: "dining", emoji: "🍽️", label: "聚餐／約會" },
  { id: "birthday", emoji: "🎂", label: "生日／紀念日" },
  { id: "billing", emoji: "💳", label: "繳費／帳單" },
  { id: "work", emoji: "💼", label: "工作／會議" },
  { id: "learning", emoji: "📚", label: "學習／考試" },
  { id: "travel", emoji: "🧳", label: "旅行／出遊" },
  { id: "shopping", emoji: "🛒", label: "採買／辦事" },
  { id: "home", emoji: "🏠", label: "家庭／家務" },
  { id: "important", emoji: "⭐", label: "重要事項" },
  { id: "entertainment", emoji: "🎬", label: "活動／娛樂" },
  { id: "selfcare", emoji: "🛁", label: "自我照顧／休息" },
];

export const monthStories = [
  { title: "一月｜新的一年，從一小步開始", text: "新年第一天，小安在日曆的第一格畫了一顆小星星。她沒有寫下長長的目標清單，只決定每天睡前讀兩頁書。一個月後回頭看，日曆上已經排滿了星星。她發現，改變不一定要很大聲，只要每天都有出現就好。" },
  { title: "二月｜年夜飯桌上的大挑戰", text: "除夕夜，阿哲被奶奶指派負責包水餃。他包的第一顆像小船，第二顆像月亮，第三顆直接在鍋裡散開。表妹笑他是「水餃藝術家」。奶奶卻把他那顆最醜的夾進自己碗裡：「這顆最有誠意。」那年的年夜飯，阿哲吃得特別香。" },
  { title: "三月｜春天的雨，也會帶來驚喜", text: "連續下了一週的雨，小晴每天出門都要和雨傘奮鬥。某天放晴，她經過公園，發現原本光禿禿的樹枝冒出了一整片嫩綠。原來那些讓人煩惱的雨天，其實都在偷偷幫春天準備驚喜。" },
  { title: "四月｜兒童節的大人們", text: "兒童節那天，爸爸提議全家去公園放風箏。結果風箏還沒飛起來，爸爸就先被線纏住，媽媽笑到蹲在地上。最後是小宇教大家怎麼順著風跑。回家路上爸爸說：「今天誰是大人，誰是小孩，好像搞不清楚了。」" },
  { title: "五月｜給媽媽的一頓早餐", text: "母親節早上，兄妹倆決定為媽媽做早餐。吐司烤得有點焦，煎蛋破成了好幾塊，牛奶還灑了一桌。媽媽走進廚房，看見兩張滿是麵粉的臉，忍不住笑出來。她說這是她吃過最豐盛的早餐，因為裡面加了滿滿的心意。" },
  { title: "六月｜龍舟鼓聲裡的勇氣", text: "端午節，小凱第一次參加社區的龍舟體驗。槳比他想像的重，水花一直濺到臉上。但當鼓聲響起，大家一起喊著口號往前划，他忘了害怕，只記得要跟上節奏。上岸時他全身濕透，卻笑得最開心。" },
  { title: "七月｜暑假的第一張清單", text: "放暑假第一天，小玲寫下暑假願望：學會游泳、讀完五本書、去看一次海。清單貼在冰箱上，每完成一項就畫一個勾。暑假結束前，她看著三個勾勾，覺得這個夏天比任何一年都閃亮。" },
  { title: "八月｜停電的颱風夜", text: "颱風夜突然停電，全家人圍坐在客廳，點起小小的露營燈。沒有電視和網路，爸爸開始講他小時候的颱風故事，媽媽泡了熱可可。那一晚窗外風雨很大，屋子裡卻比平常更溫暖、更熱鬧。" },
  { title: "九月｜月亮下的烤肉香", text: "中秋節晚上，社區中庭擺滿烤肉架。小傑負責翻香腸，翻著翻著就偷吃了兩根。鄰居阿姨分給大家柚子帽，整個中庭像是戴著綠帽子的派對。大家抬頭看月亮時，小傑許願：希望明年還能這樣熱熱鬧鬧。" },
  { title: "十月｜秋天的散步路線", text: "十月的風開始變涼，小芸和外公每天傍晚都會去河堤散步。外公認得每一種野花，也記得每一隻常出現的小狗。小芸把這些都記在筆記本裡，她說要畫成一本「外公的秋天地圖」。" },
  { title: "十一月｜冷冷的天，熱熱的湯", text: "十一月的第一道寒流來了，小志放學回家，看見桌上擺著一鍋熱騰騰的薑母鴨。他一邊吹氣一邊喝湯，冷冰冰的手腳慢慢暖起來。他想，冬天也許沒那麼可怕，只要回家有人等。" },
  { title: "十二月｜冬至的湯圓", text: "冬至晚上，全家一起搓湯圓。弟弟堅持要做彩色湯圓，把紅色和白色揉在一起，變成粉紅色的小球。煮好後，每個人碗裡都有幾顆奇形怪狀的湯圓。吃完這碗湯圓，大家又長大了一歲，也一起走完了這一年。" },
];

export const dailyPhrases = [
  "慢慢來也沒關係，你正在往前走。",
  "今天的你，已經比昨天多懂了一點點。",
  "累了就休息一下，休息也是前進的一部分。",
  "把注意力放在能做的事情上，其餘的交給時間。",
  "小小的進步，累積起來就是很大的改變。",
  "喝杯水、伸個懶腰，給身體一點溫柔。",
  "你不需要完美，只需要真實。",
  "今天也試著對自己說一句好話吧。",
  "有些花開得晚，但一樣美麗。",
  "做不到的事，先拆成做得到的小步驟。",
  "記得抬頭看看天空，它今天也在陪著你。",
  "好好吃一頓飯，是照顧自己最簡單的方式。",
  "你的努力，總有一天會被看見。",
  "允許自己今天只完成一件事。",
  "笑一笑，運氣會跟著好起來。",
  "把煩惱寫下來，它就沒那麼重了。",
  "今天適合對身邊的人說聲謝謝。",
  "每一個平凡的日子，都值得被好好記住。",
  "不用和別人比，跟昨天的自己比就好。",
  "遇到困難時，記得你曾經撐過更難的時候。",
  "給自己一點時間，答案會慢慢浮現。",
  "今天的天氣如何，都不影響你發光。",
  "早點睡，是給明天的自己最好的禮物。",
  "好奇心是讓日子變有趣的魔法。",
  "做喜歡的事，時間會過得特別快樂。",
  "偶爾放空，也是一種充電。",
  "願你今天遇見一件讓你微笑的小事。",
  "一步一步走，終點自然會出現。",
  "你比自己想像的還要勇敢。",
  "把今天過好，就是對未來最好的準備。",
  "晚安之前，想想今天值得感謝的三件事。",
];

export function phraseForDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dayOfYear = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000);
  return dailyPhrases[(dayOfYear + y) % dailyPhrases.length];
}
