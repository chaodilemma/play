/* 走進溪邊：〈詩篇第一篇〉國小課程的走路遊戲。
   走路引擎取自〈咻咚〉文言小寶盒（mulin/xd/walk.js），改成 Play經典用；〈咻咚〉那邊不動，兩邊的紀錄分開存。
   第一回：說悄悄話的營火（惡者之謀兮弗從）。 */
(() => {
/* ---------- 小工具 ---------- */
const $ = (q, r) => (r || document).querySelector(q);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, FAST ? Math.min(ms, 30) : ms));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const NUM = '一二三四五六七八', ABCD = 'ＡＢＣＤ', GAN = '甲乙丙丁戊己';
const DBG = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), FAST = DBG && /fast/.test(location.hash);
const now = () => performance.now();
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const COINSVG = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f6c843" stroke="#b7791f" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="#f9d96a" stroke="#c98b1c" stroke-width="1.2"/></svg>';
const IMG = 'img/xb/', AUD = 'audio/xb/', FX = 'audio/xb/fx/';

/* ---------- 紀錄：每個帳號各存各的；孩子的另外存到雲端（stream-net.js） ---------- */
const NET = window.XNET || null, KEY = NET ? NET.key : 'pxb-ps001', KID = !!NET && NET.w === 's';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
const fill = () => { for (const k of ['locks', 'done', 'seen', 'wjob', 'wskin', 'coin', 'read']) S[k] = S[k] || {}; };
fill();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- 注音：每個字右邊直排 ---------- */
const READ = {'為': 'ㄨㄟˊ', '善': 'ㄕㄢˋ', '者': 'ㄓㄜˇ', '昌': 'ㄔㄤ', '惡': 'ㄜˋ', '之': 'ㄓ', '謀': 'ㄇㄡˊ', '兮': 'ㄒㄧ', '弗': 'ㄈㄨˊ', '從': 'ㄘㄨㄥˊ',
  '罪': 'ㄗㄨㄟˋ', '人': 'ㄖㄣˊ', '途': 'ㄊㄨˊ', '蹤': 'ㄗㄨㄥ', '侮': 'ㄨˇ', '慢': 'ㄇㄢˋ', '位': 'ㄨㄟˋ', '不': 'ㄅㄨˋ', '居': 'ㄐㄩ', '福': 'ㄈㄨˊ', '祉': 'ㄓˇ', '來': 'ㄌㄞˊ', '降': 'ㄐㄧㄤˋ'};
function zc(c, o) {
  o = o || {}; const r = READ[c]; if (!r) return esc(c);
  const t = (r.match(/[ˊˇˋ˙]/) || [''])[0], b = r.replace(/[ˊˇˋ˙]/, '');
  return '<span class="zc' + (o.now ? ' now' : '') + (o.hide ? ' hid' : '') + '"><b>' + esc(c) + '</b><i><u>' + b.split('').join('</u><u>') + '</u>' + (t ? '<em>' + t + '</em>' : '') + '</i></span>';
}
const zh = (t, f) => '<span class="zs">' + [...t].map((c, i) => zc(c, f ? f(c, i) : null)).join('') + '</span>';

/* ---------- 第一回的內容 ---------- */
const WY = '惡者之謀兮弗從';
const CH = [{
  n: 1, name: '說悄悄話的營火', place: '說悄悄話的營火', title: ['深夜悄悄來耳語', '搖頭不肯回埃及'],
  say: '做壞事的人偷偷商量好的主意，不聽從。', wy: WY, wa: 'v1a', lname: ['聽悄悄話', '配字柴', '踩踏石', '喊「弗」', '圍著火聊天'], more: '其他三句，等第二回讀完就會亮。',
  /* ① 帳棚裡的話：m＝是不是「謀」 */
  tent: [
    {id: 'T01', m: 1, t: '選一個人帶頭，大家一起回埃及，先別讓約書亞知道。', why: '他們商量好了，還要瞞著約書亞。'},
    {id: 'U01', m: 0, t: '明天輪到你提水，記得早一點起床。', why: '提水是大家輪流做的事，誰聽見都沒關係。', no: 'U03'},
    {id: 'T02', m: 1, t: '等天亮就撿石頭，誰敢說往前走，就丟誰。', why: '他們約好了，要拿石頭傷人。'},
    {id: 'U02', m: 0, t: '外面風大，你過來，我們一起把帳棚綁緊。', why: '她在請人幫忙，沒有要害人。', no: 'U04'},
    {id: 'T03', m: 1, t: '去跟大家說，那裡會把人吃掉，他們就不敢走了。', why: '他們編好一套話，要讓大家害怕。'}
  ],
  /* ② 字和意思 */
  verbs: [['謀', '偷偷商量好的主意'], ['者', '……的人'], ['弗', '不'], ['之', '的'], ['從', '聽從'], ['兮', '啊']],
  /* ③ 注音 */
  zy: [{c: '惡', z: 'ㄜˋ', opts: ['ㄜˋ', 'ㄨˋ', 'ㄜˇ']}, {c: '者', z: 'ㄓㄜˇ', opts: ['ㄓㄜˇ', 'ㄓㄜˋ', 'ㄉㄨ']}, {c: '之', z: 'ㄓ', opts: ['ㄓ', 'ㄓˋ', 'ㄙ']}, {c: '謀', z: 'ㄇㄡˊ', opts: ['ㄇㄡˊ', 'ㄇㄟˊ', 'ㄇㄡˇ']}, {c: '兮', z: 'ㄒㄧ', opts: ['ㄒㄧ', 'ㄒㄧˊ', 'ㄈㄣ']}, {c: '弗', z: 'ㄈㄨˊ', opts: ['ㄈㄨˊ', 'ㄈㄛˊ', 'ㄈㄨˋ']}, {c: '從', z: 'ㄘㄨㄥˊ', opts: ['ㄘㄨㄥˊ', 'ㄘㄨㄥ', 'ㄗㄨㄥˋ']}],
  /* ④ 喊「弗」的五題 */
  quiz: [
    {q: '「謀」在這一句裡是什麼意思？', opts: ['偷偷商量好的主意', '大聲喊出來的命令', '睡覺以前講的故事'], ans: 0, expo: ['他們先在帳棚裡小聲商量好，才來找約書亞，這就是「謀」。', '「謀」要偷偷商量，大聲喊出來，大家就都聽見了。', '睡覺以前講的故事，沒有要別人照著做。']},
    {q: '「弗從」用今天的話怎麼說？', opts: ['不知道', '不聽從', '不跑步'], ans: 1, expo: ['「從」是「聽從」，和「知道」沒有關係。', '「弗」是「不」，「從」是「聽從」，合起來就是「不聽從」。', '「從」在這裡是「聽從」，沒有跑步的意思。']},
    {q: '「惡者」是哪一種人？', opts: ['生了病的人', '長得醜的人', '做壞事的人'], ans: 2, expo: ['生病的人需要照顧，他沒有做壞事。', '長得好不好看，和做不做壞事沒有關係。', '「惡」是壞，「者」是「……的人」，「惡者」就是做壞事的人。']},
    {q: '那個人為什麼湊在約書亞耳邊，小聲說話？', opts: ['他喉嚨痛了說不大聲', '他怕吵醒睡著的孩子', '他怕別人聽見來阻止', '他想讓約書亞睡得好'], ans: 2, expo: ['故事裡沒有寫他喉嚨痛。', '那天晚上整個營地的人都在哭，孩子也醒著。', '他要大家回埃及，迦勒主張往前走，聽見了會攔住他，所以他把聲音壓得很低。', '他要約書亞點頭答應，沒有要他去睡覺。']},
    {q: '哪一個詞裡的「從」，和「弗從」的「從」意思一樣？', opts: ['從前', '聽從', '從此', '從來'], ans: 1, expo: ['「從前」是「以前」，說的是時間。', '「聽從」是照別人的話去做，「弗從」就是不照他的話去做。', '「從此」是「從這個時候開始」，說的是時間。', '「從來」是「一直到現在」，說的是時間。']}
  ],
  /* ⑤ 圍著火聊天 */
  qa: {q: '小禾問：「我要是按了『＋1』，約書亞要是點了頭，兩件事哪裡一樣？」', opts: ['都是自己先想出來的主意。', '都想讓傷心的人開心一點。', '都聽別人的主意跟著做了。', '都因為太晚睡才會想錯了。'], ans: 2,
    expo: ['「不要找阿哲」是群組裡的人先說的，「回埃及」是那個人先說的。', '大家都不找阿哲，阿哲會更難過。', '', '小禾收到訊息的時候，才晚上八點。'],
    why: '小禾按下「＋1」，是跟著群組裡的人；約書亞點了頭，是跟著來說悄悄話的人。主意都是別人先想好的。',
    say: '翻開講義，用自己的話把答案寫一遍，寫完唸給家人聽。'}
}];

/* 故事（講義〈差一公分〉和〈營地的晚上〉前半；~ ~ 之間是經文） */
const TALES = {}, TFILMS = {};
TALES[1] = [
  {h: '差一公分', img: 'r1.webp', p: ['星期四晚上八點，小禾正在整理書包，書桌上的手機響個不停。她拿起來看，班級群組裡有人寫：「明天戶外教學要分組，大家都不要找阿哲。」底下已經有二十幾個人回「＋1」。', '小禾和阿哲同班兩年，跟他借過橡皮擦，從來沒有吵過架。她還在想要不要回，新的訊息又跳出來：「小禾，全班就剩你沒按。」她的臉熱了起來，食指慢慢伸向螢幕，心想按一下就沒事了。']},
  {h: '差一公分', img: 'r2.webp', p: ['手指離螢幕只差一公分的時候，鉛筆盒「喀」一聲打開，一粒種子跳到手機上，舉起兩隻小手，把她的手指頂住。「欸欸欸，你的手指很重耶！」種子漲紅了臉說，「先別按，聽我講一個故事，聽完你再決定。」', '種子說他叫小沐，是一粒葡萄籽，已經三千多歲了。小禾把手機放到旁邊，小沐坐到橡皮擦上，從住在葡萄裡的那一年講起。']},
  {h: '營地的晚上', img: 'r4.webp', p: ['那一年，約書亞和十一個同伴到一片新的土地去察看，回來的時候，用木槓抬著一大串葡萄，小沐就住在其中一顆裡面。約書亞和好朋友迦勒告訴大家，那片土地很好，可以放心前進。另外十個人卻說，那裡的人又高又壯，去了一定沒命。']},
  {h: '營地的晚上', img: 'r3.webp', p: ['大家聽了很害怕，整個營地的人哭了一夜。哭到後來，有人想出一個主意，跑去找約書亞，小沐也從葡萄裡跳出來偷聽。那個人湊在約書亞耳邊，小聲說：「我們商量好了，選一個人帶頭，大家一起回埃及，就等你點頭。」~惡者之謀兮弗從~，約書亞搖搖頭，沒有答應。']}
];

/* 故事影片和旁邊的文字：[標題, [段落 [[秒, 句子]…]…]]；影片唸到哪一句，那一句就亮 */
TFILMS[1] = {v: 'video/t1.mp4', sub: 'video/t1.vtt', poster: 'r1.webp', len: '兩分半鐘', mv: 't1', song: [[135.4, '~惡者之謀兮弗從~']], t: [["差一公分",[[[7.96,"星期四晚上八點，"],[9.82,"小禾正在整理書包，"],[12.14,"書桌上的手機響個不停。"],[15.08,"她拿起來看，"],[16.28,"班級群組裡有人寫："],[18.11,"「明天戶外教學要分組，"],[19.75,"大家都不要找阿哲。」"],[22.44,"底下已經有二十幾個人回「＋1」。"]],[[26.86,"小禾和阿哲同班兩年，"],[28.82,"跟他借過橡皮擦，"],[30.34,"從來沒有吵過架。"],[32.59,"她還在想要不要回，"],[34.47,"新的訊息又跳出來："],[36.77,"「小禾，全班就剩你沒按。」"],[39.83,"她的臉熱了起來，"],[41.52,"食指慢慢伸向螢幕，"],[43.88,"心想按一下就沒事了。"]],[[46.84,"手指離螢幕只差一公分的時候，"],[49.46,"鉛筆盒「喀」一聲打開，"],[51.58,"一粒種子跳到手機上，"],[53.38,"舉起兩隻小手，"],[54.54,"把她的手指頂住。"],[56.3,"「欸欸欸，你的手指很重耶！」"],[61.08,"種子漲紅了臉說，"],[63.7,"「先別按，聽我講一個故事，"],[65.9,"聽完你再決定。」"]],[[68.67,"種子說他叫小沐，"],[70.39,"是一粒葡萄籽，"],[71.79,"已經三千多歲了。"],[74.33,"小禾把手機放到旁邊，"],[76.2,"小沐坐到橡皮擦上，"],[77.95,"從住在葡萄裡的那一年講起。"]]]],["營地的晚上",[[[82.49,"那一年，"],[83.45,"約書亞和十一個同伴到一片新的土地去察看，"],[87.51,"回來的時候，"],[88.43,"用木槓抬著一大串葡萄，"],[91.09,"小沐就住在其中一顆裡面。"],[94.66,"約書亞和好朋友迦勒告訴大家，"],[97.36,"那片土地很好，"],[98.6,"可以放心前進。"],[100.72,"另外十個人卻說，"],[102.31,"那裡的人又高又壯，"],[104.11,"去了一定沒命。"]],[[106.58,"大家聽了很害怕，"],[108.1,"整個營地的人哭了一夜。"],[111.6,"哭到後來，有人想出一個主意，"],[113.84,"跑去找約書亞，"],[115.14,"小沐也從葡萄裡跳出來偷聽。"],[118.53,"那個人湊在約書亞耳邊，小聲說："],[121.7,"「我們商量好了，"],[123.38,"選一個人帶頭，"],[124.7,"大家一起回埃及，"],[126.86,"就等你點頭。」"],[128.88,"~惡者之謀兮弗從~，"],[132.22,"約書亞搖搖頭，"],[133.72,"沒有答應。"]]]]]};

/* 金幣：每一項只發一次 */
const COINS = {
  1: [['film', '看第一節短片', 10], ['tale', '讀完故事', 20], ['k0', '第一道鎖：聽悄悄話', 10], ['k1', '第二道鎖：配字柴', 10], ['k2', '第三道鎖：踩踏石', 10], ['k3', '第四道鎖：喊「弗」', 10], ['k4', '第五道鎖：圍著火聊天', 10], ['ear', '喊「弗」五題，都沒讓他湊到耳邊', 10], ['rd', '朗讀交給老師', 40], ['wr', '寫一寫交給老師', 20]],
  2: [['film', '再看一次第一節短片', 10], ['tale', '讀完故事', 20], ['k0', '第一道鎖：看腳印', 10], ['k1', '第二道鎖：字的行李', 10], ['k2', '第三道鎖：踩踏石', 10], ['k3', '第四道鎖：放門簾', 10], ['k4', '第五道鎖：三個動作', 10], ['ear', '放門簾五題，門簾都沒有捲上去', 10], ['rd', '朗讀交給老師', 40], ['wr', '寫一寫交給老師', 20]]
};
/* 每一回的金幣分開記：第一回照舊的名字，第二回以後在後面加回數 */
const ck = (k, n) => (n = n || W.n) === 1 ? k : k + '@' + n, sc = (k, n) => S.coin[ck(k, n)];
const coinsOf = n => COINS[n || W.n].reduce((a, c) => { const v = sc(c[0], n); return a + (v ? (v === true ? c[2] : +v || 0) : 0); }, 0);
/* 發金幣：這裡先記，雲端那一邊每一項也只發一次。t 是給老師看的說明 */
const item = (k, n) => k === 'film' ? 'f' + n : k === 'tale' ? 's' + n : k === 'ear' ? 'e' + n : 'k' + n + '-' + (+k[1] + 1);
const AUTO = ['film', 'tale', 'k0', 'k1', 'k2', 'k3', 'k4', 'ear'];
const award = (k, t) => { if (sc(k)) return 0; S.coin[ck(k)] = true; save(); if (KID) NET.put(item(k, W.n), {t: t || '做完了'}); return (COINS[W.n].find(c => c[0] === k) || [0, 0, 0])[2]; };

/* ---------- 溪邊地圖上的八個地方（座標 0～100） ---------- */
/* 八回（2026-12-31 改）：第一節兩回讀完，第八回回到會幕前收成 */
const STOPS = [
  {n: 1, x: 16.5, y: 19, t: '說悄悄話的營火'}, {n: 2, x: 46, y: 21, t: '招手的路口'}, {n: 3, x: 90, y: 52, t: '月光下的河邊'}, {n: 4, x: 50, y: 42, t: '溪旁的大樹'},
  {n: 5, x: 15.5, y: 51, t: '起風的打穀場'}, {n: 6, x: 23, y: 76, t: '問話的城門口'}, {n: 7, x: 77, y: 78, t: '兩條路的路口'}, {n: 8, x: 80, y: 17, t: '會幕前的收成'}];
/* 第一節四句：讀到第幾回，亮幾句 */
const V1 = ['惡者之謀兮弗從，', '罪人之途兮弗蹤，', '侮慢之位不居兮，', '福祉來降。'];

/* ---------- 台詞文字 ---------- */
const LT = {"P02":"羊都睡了，換我來幫忙。","P03":"要是我的羊在這裡，早就跑過去了。","P04":"咩——咩——有人聽得懂嗎？","P05":"準！跟甩機弦一樣準！","P06":"找到了，跟找迷路的小羊一樣。","P07":"哎呀，走錯路了，再找一次。","P08":"沒關係，羊也常常走錯路。","P09":"看我的機弦——咻！","P10":"你再過來一步試試看！","P12":"放羊要有耐心，答題也一樣。",
"M01":"報——！傳令兵到！哪裡需要我，我就跑去哪裡！","M02":"軍令來了，我得快一點！","M03":"站著不動，我的腳會癢。","M04":"快走啦，消息不等人的！","M05":"報告，任務完成！","M06":"又快又準，這就是傳令兵！","M07":"跑太快，跑錯地方了……","M08":"喘一口氣，重新來過！","M09":"快腿出發！","M11":"消息送到，下一站！","M12":"我的腿快跑斷了，可是還能再跑一圈！",
"S01":"書記官報到。每一個字，我都要看清楚。","S02":"先把題目讀兩遍，再出發。","S03":"等一下，我還在抄……","S04":"這句文言，越唸越有味道。","S05":"和我抄本上記的一模一樣！","S06":"字讀清楚，就不會選錯。","S07":"咦，我抄錯了嗎？再對一次。","S08":"別急，回去把句子再讀一遍。","S09":"翻開抄本——這一個，劃掉！","S11":"記下來：又開了一道鎖。","S12":"墨水快用完了，可是要抄的字還好多。",
"B01":"小兵報到！盾牌拿好，誰也別想過去！","B02":"我守在這裡，你們放心。","B03":"站崗站到腿都直了。","B04":"盾牌好重，可是我拿得動！","B05":"守住了！","B06":"這一下，打得漂亮！","B07":"哎呀，盾牌舉歪了。","B08":"沒事，站穩，再來！","B09":"盾牌舉起來——擋！","B11":"這一關守住了，前進！","B12":"我的膝蓋沒有抖，是地在抖。",
"X01":"先選一個身分吧。每個人都有一招，到了要緊的時候就用得上。","X02":"點一下地面，就會走過去。走近一點，就看得到上面寫什麼。","X03":"走到選項旁邊，按「就選這個」，就算選好了。","X04":"走到東西旁邊，按下面的大按鈕，就能拿起來或交出去。","X05":"別灰心，我們一起慢慢看。","X06":"錯兩次沒關係，第三次會看得更清楚。","X07":"連對三題！咻、咻、咻！","X08":"太厲害了，停都停不下來！","X09":"在想嗎？走過去，看看每一個選項吧。","X10":"要不要再看一次題目？點上面那一條就打開了。","X11":"記得，你還有一招沒用喔。","X13":"別怕，我陪你。","X16":"哈哈，這張好可愛！"};
Object.assign(LT, {"Z01": "星期四晚上八點，小禾的手機響個不停，她的手指離螢幕只差一公分。", "Z02": "小沐頂住她的手指，也拉住你的手，一起回到三千多年前的營地。", "X31": "今天晚上，整個營地都在哭。我們去看看約書亞。", "X32": "帳棚裡的人在說悄悄話。提著燈走過去聽一聽，哪幾句是「謀」？", "X33": "「謀」就是偷偷商量好的主意。說得很小聲，力氣可不小。", "X34": "拿起字柴，放進意思對的火堆。火亮了，你就認得那個字了。", "X35": "七塊踏石，七個字。一塊一塊踩過去，唸給我聽。", "X36": "有人要跟約書亞咬耳朵了！答對一題，就喊一聲「弗」！", "X37": "他走得越近，要喊越多聲。早一點喊，比較省力！", "X38": "弗！", "X39": "四個人圍著火在聊天。誰說得對，就走到他旁邊。", "X40": "五片葉子長滿了！快看，結出一顆葡萄！", "X41": "你的手指還好嗎？小禾的手指，現在還停在半空中呢。", "X42": "約書亞只搖了搖頭，一句罵人的話也沒說。", "X43": "聽，外面叮叮噹噹的，他們在收拾東西了。", "X44": "換新衣服啦！小禾一定認不出你。", "H01": "你也是來叫我回埃及的嗎？", "H02": "那片土地我去看過，真的很好。", "H03": "不，我不回去。", "H04": "你說得很好，我也是這樣想的。", "H05": "你再想一想，不用急。", "H06": "謝謝你，陪我站在這裡。", "H07": "天還沒亮，先別怕。", "H08": "我是約書亞，請跟我來。", "H09": "往前走，不要怕。", "H10": "沒關係，我的腿也會發抖。", "H11": "我在等天亮。", "H12": "他又來咬耳朵了。", "H13": "記住神的話，腳就站得穩。", "W01": "過來一點，我小聲跟你說。", "W02": "我們商量好了，大家一起回埃及，就等你點頭。", "W03": "你不說話，就是答應了喔。", "W04": "大家都說好，只差你一個了。", "W05": "點一下頭，很簡單的。", "W06": "你喊那麼大聲做什麼！", "W07": "好啦好啦，我退後就是了。", "W08": "你快要點頭了吧？再來一次。", "W09": "怪了，你怎麼叫不動？", "T01": "選一個人帶頭，大家一起回埃及，先別讓約書亞知道。", "T02": "等天亮就撿石頭，誰敢說往前走，就丟誰。", "T03": "去跟大家說，那裡會把人吃掉，他們就不敢走了。", "T04": "你聽見了？我們只是說說而已。", "T05": "糟糕，被你聽出來了。", "T06": "咦，好像說不通。", "U01": "明天輪到你提水，記得早一點起床。", "U02": "外面風大，你過來，我們一起把帳棚綁緊。", "U03": "提水要早起，這哪裡是壞主意呀！", "U04": "我們在綁帳棚，你要不要一起來？", "U05": "對，就是這樣！", "K01": "小沐，他們說就差我一個人了。", "K02": "我要是按了「＋1」，約書亞要是點了頭，兩件事哪裡一樣？", "K03": "我先不按，你再講下去。"});

const SCN = {};
/* ---------- 聲音 ---------- */
const voice = new Audio();
let muted = false, token = 0, vEnd = null, cur = '';
try { muted = localStorage.getItem('pxb-mute') === '1'; } catch (e) {}
function stopVoice() { token++; if (vEnd) vEnd(false); voice.pause(); }
function playFile(src, onStart) {
  if (vEnd) { token++; vEnd(false); }
  return new Promise(res => {
    if (muted || !src || FAST) { res(false); return; }
    let done = false;
    const fin = v => { if (done) return; done = true; if (vEnd === fin) { vEnd = null; voice.onended = voice.onerror = voice.onloadedmetadata = null; } res(v); };
    vEnd = fin;
    voice.onended = () => fin(true); voice.onerror = () => fin(false);
    voice.onloadedmetadata = () => { if (onStart) onStart(voice.duration); };
    const K = window.PACK && window.PACK[src];   // 預覽把聲音包成一個檔
    voice.src = K ? (K.u ??= URL.createObjectURL(new Blob([K.b], {type: 'audio/mpeg'}))) : src;
    const p = voice.play(); if (p && p.catch) p.catch(() => fin(false));
  });
}
function sndIcons() {
  document.querySelectorAll('.snd').forEach(b => { b.setAttribute('aria-pressed', String(!muted)); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/>' + (muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>') + '</svg>'; });
}
document.addEventListener('click', e => { if (!e.target.closest('.snd')) return; muted = !muted; try { localStorage.setItem('pxb-mute', muted ? '1' : '0'); } catch (er) {} if (muted) voice.pause(); sndIcons(); });
function show(id) { stopVoice(); document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); cur = id; scrollTo(0, 0); sndIcons(); }
const ovOn = () => $('#ov').classList.contains('on');
function ov(html, wide) { const c = $('#ovc'); c.innerHTML = html; c.classList.toggle('wide', !!wide); c.classList.remove('film'); c.scrollTop = 0; $('#ov').classList.add('on'); return c; }
function ovOff() { $('#ov').classList.remove('on'); $('#ovc').querySelectorAll('video').forEach(v => v.pause()); }
const lockOn = (n, i) => i < (S.locks[n] || 0);
const nextLi = n => Math.min(5, S.locks[n] || 0);
/* 引擎向外要東西的地方 */
const X = {stopVoice, playFile, save, show, ov, ovOff, ovOn, lockOn, nextLi, got: n => !!S.done[n],
  get token() { return token; }, get muted() { return muted; }, get cur() { return cur; }, rec() {}};

/* ---------- 職業 ---------- */
const JOBS = {
  shepherd: {L: 'P', m: '小牧童', f: '牧羊女', sk: '機弦', ic: '🪨', how: '每道鎖一次：站在原地甩出石頭，不用走過去，就能選遠處的答案。', snd: 'w_shepherd', say: 'P02'},
  runner: {L: 'M', m: '傳令兵', f: '傳令兵', sk: '快腿', ic: '💨', how: '一直有效：走路比別人快，跑起來腳下揚塵。', snd: 'w_runner', say: 'M01'},
  scribe: {L: 'S', m: '書記官', f: '書記官', sk: '抄本', ic: '📜', how: '每道鎖一次：翻開抄本，劃掉一個錯的選項。', snd: 'w_scribe', say: 'S01'},
  guard: {L: 'B', m: '小兵', f: '小兵', sk: '盾牌', ic: '🛡️', how: '每道鎖一次：舉起盾牌，擋下一次答錯的後果。', snd: 'w_guard', say: 'B01'}
};
const JK = ['shepherd', 'runner', 'scribe', 'guard'];
const RL = {enter: ['02'], idle: ['03', '04', '12'], ok: ['05', '06'], bad: ['07', '08'], skill: ['09'], near: ['10'], unlock: ['11']};
/* 三個職業的「他走近了」那句提到別的故事，改用另一句 */
const NEAR = {P: 'P10', M: 'M04', S: 'S03', B: 'B09'};

/* ---------- 場景（座標 0～1000） ---------- */
SCN[1] = {
  map: IMG + 'map1.webp', alt: '約書亞住的營地，夜裡點著營火', vo: AUD, amb: 'w_night',
  poly: [[372, 322], [480, 318], [560, 342], [660, 368], [760, 395], [820, 420], [815, 500], [905, 560], [990, 640], [990, 735], [900, 738], [775, 740], [745, 790], [690, 800], [700, 860], [650, 950], [560, 988], [230, 988], [212, 895], [325, 838], [322, 800], [278, 745], [262, 680], [236, 600], [240, 500], [252, 435], [345, 398], [372, 372]],
  spawn: {x: 430, y: 372},
  st: {
    story: {x: 612, y: 364, r: 42, name: '故事屋'},
    dress: {x: 772, y: 424, r: 40, name: '換裝帳棚'},
    chest: {x: 606, y: 606, r: 40, name: '寶盒'},
    L0: {x: 312, y: 618, r: 38, li: 0},
    L1: {x: 330, y: 512, r: 34, li: 1},
    L2: {x: 452, y: 424, r: 32, li: 2},
    L3: {x: 742, y: 706, r: 38, li: 3},
    L4: {x: 512, y: 848, r: 38, li: 4}
  },
  /* 0 約書亞、1 悄悄話的人、2～5 圍火的四個人、6 小禾 */
  npcs: [
    {x: 806, y: 668, img: 'jos_stand', h: 118, say: ['H01', 'H02'], who: 'jo'},
    {x: 895, y: 694, img: 'wh_whisper', h: 112, say: ['W01'], who: 'wh', gone: 3},
    {x: 272, y: 905, img: 'f_man1', h: 84}, {x: 300, y: 966, img: 'f_man2', h: 84}, {x: 482, y: 905, img: 'f_woman1', h: 84}, {x: 458, y: 968, img: 'f_woman2', h: 84},
    {x: 588, y: 944, img: 'he_phone', h: 100, who: 'xh'}
  ],
  /* 前情提要 → 選身分 → 走進營地 */
  intro: [{id: 'Z01', who: 'nar', pic: IMG + 'r1.webp'}, {id: 'Z02', who: 'nar', pic: IMG + 'r2.webp'}, {id: 'K01', who: 'xh', pic: IMG + 'r2.webp'}, 'job', 'X31', 'enter', 'X02'],
  /* 造型：n 是第幾回打開寶盒解鎖 */
  skins: {joshua: {name: '約書亞', walk: 'jos_stand', ok: 'jos_thanks', bad: 'jos_no', near: 'jos_no', v: {pick: 'H08', ok: 'H09', bad: 'H10', idle: 'H11', near: 'H12', unlock: 'H13'}}},
  /* 貼圖：圖、名字、說的話、誰說的 */
  stk: [['jos_no', '約書亞搖搖頭', 'H03', 'jo'], ['jos_thanks', '約書亞謝謝你', 'H06', 'jo'], ['wh_whisper', '咬耳朵', 'W01', 'wh'], ['wh_back', '退後啦', 'W07', 'wh'], ['he_phone', '小禾看手機', 'K01', 'xh'], ['mu_shout', '小沐喊弗', 'X38', 'xm'], ['mu_yay', '小沐歡呼', null], ['sp6', '一顆葡萄', null]],
  L0: {
    pos: [[384, 402], [268, 452], [254, 572], [286, 708], [348, 806]], lamp: [[367, 377], [246, 430], [225, 553], [254, 690], [318, 788]], r: 40, labDy: -40,
    tag: '帳棚', verb: '把燈留在這裡', intro: 'X32', focus: {x: 300, y: 600}, ok: ['T04', 'T05'], done: 'X33'
  },
  L1: {
    ring: {x: 345, y: 496}, pos: [[285, 432], [396, 427], [448, 490], [402, 560], [294, 562], [250, 498]],
    pit: IMG + 'o_pit.webp', pitH: 46, lit: IMG + 'o_pit_lit.webp', litH: 68, wood: IMG + 'o_wood.webp', woodH: 34, intro: 'X34'
  },
  L2: {p0: {x: 380, y: 452}, dx: 1, dy: 0, gap: 50, stone: IMG + 'o_stone.webp', intro: 'X35', focus: {x: 560, y: 450}},
  L3: {
    foe: {h: 116, p1: [956, 716], p5: [848, 676]}, focus: {x: 770, y: 715}, me: {x: 700, y: 700},
    s3: [[560, 752], [645, 770], [728, 750]], s4: [[510, 745], [588, 768], [664, 768], [736, 748]], opt: {src: IMG + 'o_stone.webp', h: 34}
  },
  L4: {
    asker: 6, pos: [[272, 905], [300, 966], [482, 905], [458, 968]], imgs: ['f_man1', 'f_man2', 'f_woman1', 'f_woman2'], ap: [[240, 922], [260, 974], [516, 912], [498, 975]], h: 84,
    voice: ['T06', 'T06', 'U05', null], intro: 'X39', focus: {x: 420, y: 905}, jos: [655, 905],
    hint: '下面是四個人說的話。誰說得對，點他，走到他旁邊，再按「就選這個」。', badSay: '咦，好像說不通。'
  }
};
/* ========================================================================
   第二回：招手的路口、笑聲的帳棚（罪人之途兮弗蹤，侮慢之位不居兮，福祉來降）
   ======================================================================== */
CH.push({
  n: 2, name: '招手的路口、笑聲的帳棚', place: '招手的路口', title: ['涼鞋抬起又放下', '石頭舉高忽見光'],
  wy: '罪人之途兮弗蹤，侮慢之位不居兮，福祉來降。', wa: 'v2',
  lines: [['罪人之途兮弗蹤，', '做錯事、還不肯回頭的人走的路，不跟著走。', 'v2a'], ['侮慢之位不居兮，', '愛取笑別人的人坐在那裡，不跟他們坐在一起。', 'v2b'], ['福祉來降。', '幸福就從上面賜下來。', 'v2c']],
  say: '做錯事、還不肯回頭的人走的路，不跟著走；愛取笑別人的人坐在那裡，不跟他們坐在一起。幸福就從上面賜下來。',
  lname: ['看腳印', '字的行李', '踩踏石', '放門簾', '三個動作'], more: '〈詩篇第一篇〉第一節讀完了。',
  /* ① 招手的人：m＝要不要跟（1 跟著走，0 弗蹤） */
  call: [
    {id: 'T11', m: 0, img: 'w_pot', h: 112, at: [322, 372], t: '大家都走了，你留下來做什麼？往埃及的路在這邊！', why: '他們要離開神帶大家走的路。', ok: 'T14', no: 'T15'},
    {id: 'U11', m: 1, img: 'w_granny', h: 108, at: [585, 520], t: '老奶奶走不動了，我們過去扶她。', why: '她要去幫忙。', ok: 'U13', no: 'U14'},
    {id: 'T12', m: 0, img: 'w_stone', h: 112, at: [322, 372], t: '把石頭裝進袋子，天亮用得到，跟我來。', why: '他們準備拿石頭傷人。', ok: null, no: 'T15'},
    {id: 'U12', m: 1, img: 'w_water', h: 108, at: [570, 640], t: '孩子們口渴了，一起去提水。', why: '她要去照顧人。', ok: 'U13', no: 'U14'},
    {id: 'T13', m: 0, img: 'w_sly', h: 112, at: [322, 372], t: '迦勒的鍋子沒有人看，跟我去拿，他不會知道。', why: '沒有問過就拿走，是偷東西。', ok: null, no: 'T15', end: 1}
  ],
  /* ② 字和意思 */
  verbs: [['途', '道路'], ['蹤', '跟著腳印走'], ['侮慢', '看不起人，取笑人'], ['位', '座位'], ['居', '坐下'], ['福祉', '幸福'], ['降', '從上面賜下來']],
  /* ③ 注音：s＝第幾句，p＝那一句的第幾個字 */
  zy: [{c: '罪', s: 0, p: 0, z: 'ㄗㄨㄟˋ', opts: ['ㄗㄨㄟˋ', 'ㄗㄨㄟˇ', 'ㄘㄨㄟˋ']}, {c: '途', s: 0, p: 3, z: 'ㄊㄨˊ', opts: ['ㄊㄨˊ', 'ㄊㄨˋ', 'ㄩˊ']}, {c: '蹤', s: 0, p: 6, z: 'ㄗㄨㄥ', opts: ['ㄗㄨㄥ', 'ㄗㄨㄥˋ', 'ㄘㄨㄥˊ']},
    {c: '侮', s: 1, p: 0, z: 'ㄨˇ', opts: ['ㄨˇ', 'ㄇㄟˇ', 'ㄨˋ']}, {c: '慢', s: 1, p: 1, z: 'ㄇㄢˋ', opts: ['ㄇㄢˋ', 'ㄇㄢˊ', 'ㄇㄛˋ']}, {c: '位', s: 1, p: 3, z: 'ㄨㄟˋ', opts: ['ㄨㄟˋ', 'ㄌㄧˋ', 'ㄨㄟˊ']}, {c: '居', s: 1, p: 5, z: 'ㄐㄩ', opts: ['ㄐㄩ', 'ㄐㄩˊ', 'ㄍㄨ']},
    {c: '祉', s: 2, p: 1, z: 'ㄓˇ', opts: ['ㄓˇ', 'ㄓˋ', 'ㄕˋ']}, {c: '降', s: 2, p: 3, z: 'ㄐㄧㄤˋ', opts: ['ㄐㄧㄤˋ', 'ㄒㄧㄤˊ', 'ㄐㄧㄤˇ']}],
  /* ④ 放門簾的五題 */
  quiz: [
    {q: '「途」是什麼意思？', opts: ['道路', '圖畫', '身體'], ans: 0, expo: ['「途」是道路，「罪人之途」就是他們走的那條路。', '「圖」才是圖畫，「途」的部首是「辶」，和走路有關。', '「途」和走路有關，沒有身體的意思。']},
    {q: '「弗蹤」用今天的話怎麼說？', opts: ['不大聲笑', '不回頭看', '不跟著走'], ans: 2, expo: ['「蹤」是跟著腳印走，和笑沒有關係。', '「蹤」是跟著走，沒有回頭看的意思。', '「弗」是「不」，「蹤」是跟著腳印走，合起來就是「不跟著走」。']},
    {q: '哪一個動作是「侮慢」？', opts: ['打噴嚏時用手遮嘴巴', '學別人打噴嚏來取笑', '幫打噴嚏的人拿面紙'], ans: 1, expo: ['遮嘴巴是有禮貌，沒有取笑人。', '「侮慢」是看不起人、取笑人，學別人的樣子來逗大家笑，就是「侮慢」。', '拿面紙是關心別人。']},
    {q: '帳棚裡的人笑著請約書亞坐，他為什麼不坐？', opts: ['裡面的毯子又溼又冷', '他想快點回家吃晚餐', '他從來沒見過那些人', '裡面的人正在取笑他'], ans: 3, expo: ['故事裡的毯子鋪得好好的。', '他要回去睡覺，故事沒有提到吃晚餐。', '他們住在同一個營地，還會學他說話。', '他們正在學約書亞說話，笑得東倒西歪。坐進去，就是跟他們一起取笑人。']},
    {q: '哪一個詞的「降」，和「福祉來降」的「降」讀音一樣？', opts: ['投降', '降落', '降服', '招降'], ans: 1, expo: ['「投降」的「降」唸ㄒㄧㄤˊ，是認輸。', '「降落」的「降」唸ㄐㄧㄤˋ，從上面落下來，「福祉來降」也是從上面賜下來。', '「降服」的「降」唸ㄒㄧㄤˊ，是使人聽從。', '「招降」的「降」唸ㄒㄧㄤˊ，是勸人認輸。']}
  ],
  /* ⑤ 三個動作 */
  qa: {q: '詩裡先說「從」，再說「蹤」，最後說「居」。這三個動作是怎麼排的？', opts: ['聲音從小聲變成大聲', '越來越靠近最後留下', '從早上一直排到晚上', '動作越來越快又用力'], ans: 1,
    expo: ['「從、蹤、居」說的都是動作，沒有提到聲音大小。', '', '詩裡沒有說早上和晚上。', '最後的「居」是坐下來，已經不動了。'],
    why: '聽進別人的壞主意，腳就跟著走；走著走著坐了下來，就不想離開了。約書亞從第一步就停住。',
    say: '翻開講義，想一想：你最容易停在哪一步？'},
  team: {lab: {tent: '看腳印', verb: '字的行李', read: '踩踏石', zy: '踩踏石', quiz: '放門簾'}, foe: '招手的人', imgs: ['w_pot', 'w_pot', 'w_sly'], far: '離孩子的腳印還有 ', near: '把人拉走了', win: '他自己走了', shout: '他把人拉走了', cry: '弗蹤', all: '別被人潮推走'}
});
SCN[2] = {
  map: IMG + 'map2.webp', mapD: IMG + 'map2d.webp', alt: '約書亞住的營地，許多人排隊要從木門離開', vo: AUD, amb: 'w_crowd', ambD: 'w_dawn',
  poly: [[236, 335], [285, 352], [335, 385], [420, 374], [500, 358], [556, 336], [640, 350], [668, 372], [640, 398], [606, 412], [593, 440], [594, 480], [616, 498], [690, 512], [825, 540], [905, 590], [780, 600], [740, 700], [705, 760], [600, 800], [545, 790], [505, 765], [350, 765], [300, 750], [226, 700], [208, 610], [240, 560], [236, 500], [258, 440], [212, 395]],
  spawn: {x: 470, y: 470}, sprout: {x: 508, y: 588},
  st: {
    story: {x: 214, y: 660, r: 42, name: '故事屋'}, dress: {x: 432, y: 762, r: 38, name: '換裝的地方'}, chest: {x: 606, y: 606, r: 38, name: '寶盒'},
    L0: {x: 372, y: 440, r: 38, li: 0}, L1: {x: 300, y: 560, r: 34, li: 1}, L2: {x: 262, y: 712, r: 30, li: 2}, L3: {x: 745, y: 560, r: 38, li: 3}, L4: {x: 580, y: 392, r: 34, li: 4}
  },
  /* 0 約書亞、1 迦勒 */
  npcs: [{x: 446, y: 428, img: 'jos_stand', h: 118, say: ['H21'], sayD: ['H29', 'H28'], who: 'jo'}, {x: 664, y: 690, img: 'cal_stand', h: 120, say: ['C01', 'C03'], sayD: ['C04'], who: 'ca'}],
  intro: [{id: 'Z11', who: 'nar', pic: IMG + 'q1.webp'}, {id: 'K11', who: 'xh', pic: IMG + 'q1.webp'}, {id: 'F01', who: 'xm', pic: IMG + 'q2.webp'}, 'job', 'X51', 'enter'],
  skins: {caleb: {name: '迦勒', walk: 'cal_stand', ok: 'cal_yes', bad: 'cal_hand', v: {pick: 'C03', bad: 'C04', idle: 'C01', unlock: 'C02'}}},
  stk: [['jos_step', '腳抬起來了', 'H22', 'jo'], ['jos_sit', '我不坐', 'H24', 'jo'], ['cal_stand', '迦勒', 'C03', 'ca'], ['cal_pot', '我的鍋子', 'C05', 'ca'], ['w_pot', '往這邊走', 'T11', 'npc'], ['w_water', '一起去提水', 'U12', 'npc'], ['jos_light', '光照在身上', 'H29', 'jo'], ['mu_shout', '小沐喊不居', 'X58', 'xm']],
  lk: ['foot', 'verb', 'zy', 'curtain', 'order'],
  L0: {foot: [452, 548], mid: [420, 470], gate: [268, 356], focus: {x: 420, y: 450}},
  L1: {
    ring: {x: 372, y: 606}, pos: [[372, 502], [458, 540], [486, 622], [436, 700], [322, 706], [262, 640], [282, 548]],
    pit: IMG + 'o_bag.webp', pitH: 44, lit: IMG + 'o_bagt.webp', litH: 46, wood: IMG + 'o_card.webp', woodH: 40, intro: 'X55', fxOk: 'w_paper', fxNo: 'w_stone_wobble',
    tx: {lab: '字的行李', wood: '字卡', get: '拿起字卡', put: '放進行李', bag: '行李', q: '拿起字卡，放進寫著對的意思的行李。', no: '繩子綁不起來，「@」不是這個意思。', back: '字卡掉回中間了，再拿一次。'}
  },
  L2: {p0: {x: 282, y: 706}, dx: 1, dy: 0, gap: 45, stone: IMG + 'o_stone.webp', intro: 'X56', focus: {x: 500, y: 700}},
  L3: {
    tent: [778, 668, 400], focus: {x: 745, y: 590}, me: {x: 590, y: 640},
    s3: [[560, 716], [636, 740], [706, 716]], s4: [[530, 700], [592, 740], [660, 748], [718, 712]], opt: {src: IMG + 'o_stone.webp', h: 34}
  },
  L4: {jos: [648, 360], me: [560, 410], pos: [[430, 410], [478, 456], [536, 470], [584, 432]], focus: {x: 580, y: 380}, h: 34, hint: '點一個說法，走到那塊石頭，再按「就選這個」。'}
};
/* 故事：〈手機又亮了〉、〈營地的晚上〉後半、〈天亮以後〉 */
TALES[2] = [
  {h: '手機又亮了', img: 'q1.webp', p: ['小禾聽到這裡，書桌上的手機又亮了一下。她把手機翻過去，蓋在桌上，問小沐：「約書亞搖了頭，他們就算了嗎？」小沐說：「才沒有。悄悄話沒有用，他們就穿上涼鞋，準備出發了。」']},
  {h: '營地的晚上', img: 'q3.webp', p: ['那個人走了以後，外面叮叮噹噹響起來，許多人捲好帳棚，背起鍋子，排成一長列，等天亮就要出發。隊伍裡有約書亞的鄰居，也有他的朋友，每個人都向他招手。約書亞的腳抬了起來，小沐趕緊衝過去，頂住他的涼鞋。~罪人之途兮弗蹤~，約書亞把腳放回原地，一步也沒有跟上去。']},
  {h: '營地的晚上', img: 'q4.webp', p: ['他轉身要回去睡覺，經過一頂帳棚，裡面的人正在學他說話，笑得東倒西歪。他們看見約書亞，就拍拍身邊的毯子說：「別生氣，進來坐嘛！」~侮慢之位不居兮~，約書亞放下門簾，繼續往前走。']},
  {h: '天亮以後', img: 'q7.webp', p: ['天亮了，約書亞和迦勒站到大家面前，請大家不要害怕，也不要回頭。大家越聽越生氣，有人彎下腰撿起石頭，旁邊的人也跟著撿，要拿石頭丟他們。約書亞的腿一直發抖，但是他沒有逃走。']},
  {h: '天亮以後', img: 'q8.webp', p: ['就在這個時候，會幕亮了起來。會幕是大家敬拜神的大帳棚，光從那裡照出來，照得每個人都睜不開眼睛，舉著石頭的手全停在半空中。~福祉來降~，約書亞抬起頭，看見光也照在自己身上。']},
  {h: '天亮以後', img: 'q10.webp', p: ['小禾聽到這裡，才發現自己一直握著拳頭。她問小沐：「後來呢？他們有沒有走到那片土地？」小沐說：「走到了，不過多等了四十年。」']}
];
TFILMS[2] = {v: 'video/t2.mp4', sub: 'video/t2.vtt', poster: 'q3.webp', len: '兩分二十秒', mv: 't2', song: [[123.74, '~罪人之途兮弗蹤~'], [127.84, '~侮慢之位不居兮~'], [132.04, '~福祉來降~']], t: [["手機又亮了",[[[7.94,"小禾聽到這裡，"],[9.08,"書桌上的手機又亮了一下。"],[11.47,"她把手機翻過去，"],[12.79,"蓋在桌上，問小沐："],[14.57,"「約書亞搖了頭，"],[16.33,"他們就算了嗎？」"],[18.29,"小沐說："],[19.26,"「才沒有。悄悄話沒有用，"],[21.36,"他們就穿上涼鞋，"],[22.5,"準備出發了。」"]]]],["營地的晚上",[[[24.73,"那個人走了以後，"],[25.89,"外面叮叮噹噹響起來，"],[28.31,"許多人捲好帳棚，"],[30.01,"背起鍋子，排成一長列，"],[32.63,"等天亮就要出發。"],[34.8,"隊伍裡有約書亞的鄰居，"],[36.66,"也有他的朋友，"],[38.14,"每個人都向他招手。"],[40.56,"約書亞的腳抬了起來，"],[42.54,"小沐趕緊衝過去，"],[44.06,"頂住他的涼鞋。"],[46.02,"~罪人之途兮弗蹤~，"],[48.26,"約書亞把腳放回原地，"],[50.26,"一步也沒有跟上去。"]],[[52.89,"他轉身要回去睡覺，"],[54.57,"經過一頂帳棚，"],[55.75,"裡面的人正在學他說話，"],[57.81,"笑得東倒西歪。"],[60.18,"他們看見約書亞，"],[61.2,"就拍拍身邊的毯子說："],[63.78,"「別生氣，進來坐嘛！」"],[66.82,"~侮慢之位不居兮~，"],[69.2,"約書亞放下門簾，"],[70.84,"繼續往前走。"]]]],["天亮以後",[[[73.73,"天亮了，約書亞和迦勒站到大家面前，"],[77.03,"請大家不要害怕，"],[78.57,"也不要回頭。"],[80.25,"大家越聽越生氣，"],[81.61,"有人彎下腰撿起石頭，"],[83.81,"旁邊的人也跟著撿，"],[85.31,"要拿石頭丟他們。"],[87.22,"約書亞的腿一直發抖，"],[89.06,"但是他沒有逃走。"]],[[91.14,"就在這個時候，"],[92.02,"會幕亮了起來。"],[94.31,"會幕是大家敬拜神的大帳棚，"],[96.87,"光從那裡照出來，"],[98.41,"照得每個人都睜不開眼睛，"],[100.21,"舉著石頭的手全停在半空中。"],[103.78,"~福祉來降~，"],[104.86,"約書亞抬起頭，"],[106.16,"看見光也照在自己身上。"]],[[109.95,"小禾聽到這裡，"],[110.95,"才發現自己一直握著拳頭。"],[113.83,"她問小沐："],[114.66,"「後來呢？他們有沒有走到那片土地？」"],[119.28,"小沐說："],[120.02,"「走到了，不過多等了四十年。」"]]]]]};
Object.assign(LT, {"Z11": "小禾把手機翻過去，蓋在桌上，請小沐繼續講下去。", "X51": "他們收拾好了，要回埃及去。我們去路口看看。", "X52": "地上有你的腳印。站好，別讓人潮把你推走。", "X53": "先聽他要去哪裡，再決定跟不跟。", "X54": "「蹤」就是跟著腳印走。壞主意走在前面，我們就停下來。", "X55": "地上有七個行李。把字放進意思對的那一個，繩子就會綁緊。", "X56": "九塊踏石，三句經文。你踩到哪個字，句子裡的那個字就會亮。", "X57": "裡面的人在取笑約書亞。答對一題，門簾就放下來一截。", "X58": "不居！", "X59": "再大聲一點，他們的笑聲就變小了。", "X60": "門簾全部放下來了。你聽，外面好安靜。", "X61": "天快亮了，約書亞有一個問題想問你。", "X62": "會幕亮了！快看，他們舉著石頭的手都停住了。", "X63": "第一節的四句，全部亮起來了！", "F01": "才沒有。悄悄話沒有用，他們就穿上涼鞋，準備出發了。", "F02": "走到了，不過多等了四十年。", "H21": "那邊有我的鄰居，也有我的朋友。", "H22": "我的腳剛才抬起來了，還好沒有跟上去。", "H23": "他們在學我說話，我都聽見了。", "H24": "我不坐，我要回去睡覺了。", "H25": "「從」、「蹤」、「居」，這三個動作是怎麼排的？", "H26": "你想想看，哪一個動作最難離開？", "H27": "對，先聽進去，再跟著走，最後就坐下來了。", "H28": "我的腿還在發抖，可是我不走。", "H29": "你看，光也照在我身上。", "T11": "大家都走了，你留下來做什麼？往埃及的路在這邊！", "T12": "把石頭裝進袋子，天亮用得到，跟我來。", "T13": "迦勒的鍋子沒有人看，跟我去拿，他不會知道。", "T14": "不走就算了，你自己留下來吧。", "T15": "對嘛，跟著大家走就好了。", "T21": "「那邊土地很好，可以放心前進。」哈哈哈，我學得像不像？", "T22": "別生氣，進來坐嘛！", "T23": "坐一下又不會怎麼樣。", "T24": "喂，我們還沒笑完呢！", "U11": "老奶奶走不動了，我們過去扶她。", "U12": "孩子們口渴了，一起去提水。", "U13": "謝謝你，有你幫忙真好。", "U14": "欸，你怎麼站著不動？老奶奶還在等呢。", "U21": "哈哈，他連走路的樣子都好好笑！", "U22": "毯子鋪好了，就差你一個。", "U23": "欸，門簾怎麼放下來了？", "K11": "約書亞搖了頭，他們就算了嗎？", "K12": "後來呢？他們有沒有走到那片土地？", "K13": "我們班也有人學阿哲打噴嚏，大家都在笑。", "C01": "約書亞，你也睡不著嗎？", "C02": "天一亮，我就跟你去勸大家。", "C03": "那片土地真的很好，我親眼看過。", "C04": "別怕，我站在你旁邊。", "C05": "謝謝你，我的鍋子還在。"});
const SKINS = {};
for (const n in SCN) for (const k in SCN[n].skins || {}) SKINS[k] = Object.assign({n: +n}, SCN[n].skins[k]);
let SC = SCN[1];
const inPoly = (x, y) => { const P = SC.poly; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const lname = li => CH[W.n - 1].lname[li];

/* ---------- 畫面 ---------- */


const SEC = document.createElement('section');
SEC.id = 'walk'; SEC.className = 'screen';
SEC.innerHTML =
  '<div class="wv" id="wv"><div class="ww" id="ww"><img class="wmap" id="wmap" src="" alt=""><div class="wwarm" id="wwarm"></div><div id="wobjs"></div></div><div class="wsl" id="wsl"></div><div class="wxm" id="wxm"><img src="img/xb/mu_hi.webp" alt=""><div></div></div></div>' +
  '<div class="wtop" id="wtop"><div class="bar"><button class="ib" id="wBack" aria-label="回地圖"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1 id="wTitle"></h1><button class="ib" id="wPocket" aria-label="我的金幣">' + COINSVG + '</button><button class="ib snd" aria-label="聲音開關"></button></div>' +
  '<div class="wchips" id="wchips"></div></div>' +
  '<div class="wqbox" id="wqbox"><div class="wq" id="wq" hidden></div><button class="wmatb" id="wmatb" hidden></button><div class="wmat" id="wmat" hidden></div></div>' +
  '<div class="wpanel" id="wpanel"></div>' +
  '<div class="wbot" id="wbot"><div class="wopt" id="wopt" hidden></div><div class="wbtns"><button class="wb" id="wStk" aria-label="貼圖"><i>😊</i>貼圖</button><button class="wb sk" id="wSk" aria-label="職業能力"><i></i><span></span></button><span class="wsp"></span><button class="wb grab" id="wGrab" aria-label="就選這個">就選這個</button></div></div>';
document.body.insertBefore(SEC, document.querySelector('#ov'));
const wv = $('#wv'), ww = $('#ww'), objs = $('#wobjs'), sl = $('#wsl'), wq = $('#wq'), wopt = $('#wopt'), wxm = $('#wxm'), wmat = $('#wmat'), wmatb = $('#wmatb');

/* ---------- 狀態 ---------- */
const W = {n: 1, me: {x: 400, y: 268, face: 1}, target: null, tapObj: null, keys: new Set(), lock: null, moving: false, lastMove: 0, lastAct: now(), focus: null, ring: 0, cam: {x: 400, y: 268}, s: 1, run: false, raf: 0, last: 0, said: new Set(), lastTalk: 0, stkAt: 0, idleN: 0, armed: {}, busy: false, carry: null, pose: '', poseT: 0, dust: 0, stepT: 0, tut: {}, nearNpc: {}, ambient: ''};
const job = () => { const j = S.wjob || {}; let k = '', t = -1; for (const x in j) if (j[x] > t) { t = j[x]; k = x; } return k; };
const skin = () => { const j = S.wskin || {}; let k = '', t = -1; for (const x in j) if (j[x] > t) { t = j[x]; k = x; } return k === '-' || !SKINS[k] || !skinOpen(k) ? '' : k; };
const skinOpen = k => X.got(SKINS[k].n);
const jobK = () => (job() || 'shepherd_m').split('_')[0];
const jobG = () => (job() || 'shepherd_m').split('_')[1] || 'm';
const jobName = (k, g) => JOBS[k][g];
const setJob = v => { S.wjob = {}; S.wjob[v] = Date.now(); X.save(); putJob(); };
const setSkin = v => { S.wskin = {}; S.wskin[v || '-'] = Date.now(); X.save(); putJob(); };
const putJob = () => { if (!KID) return; const j = Object.keys(S.wjob)[0]; if (j) NET.put('job', {t: jobName(j.split('_')[0], j.split('_')[1]), j, k: Object.keys(S.wskin)[0] || '-'}); };

/* ---------- 物件 ---------- */
let OB = [];   // 世界裡的東西：{el, x, y, h, ...}
let LB = [];   // 跟著世界移動的字牌、對話泡泡：{el, x, y, dy, obj}
function obj(o) {
  const d = document.createElement('div'); d.className = 'wo ' + (o.cls || '');
  if (o.img) { const im = document.createElement('img'); im.src = o.img; im.alt = ''; im.style.height = o.h + 'px'; if (o.op) im.style.opacity = o.op; d.appendChild(im); }
  if (o.html) d.insertAdjacentHTML('beforeend', o.html);
  objs.appendChild(d); o.el = d; place(o); OB.push(o); return o;
}
function place(o) { o.el.style.transform = 'translate(' + o.x + 'px,' + o.y + 'px)'; o.el.style.zIndex = Math.round(o.z != null ? o.z : o.y); }
function label(o) {
  const d = document.createElement('div'); d.className = 'wl ' + (o.cls || ''); d.innerHTML = o.html || '';
  sl.appendChild(d); o.el = d; LB.push(o); return o;
}
function unlabel(o) { if (!o) return; o.el.remove(); LB = LB.filter(x => x !== o); }
function unobj(o) { if (!o) return; o.el.remove(); OB = OB.filter(x => x !== o); }
const simg = k => IMG + k + '.webp';
/* 我的角色 */
let ME = null, RNG = null;
function buildMe() {
  if (ME) ME.el.remove();
  ME = {x: W.me.x, y: W.me.y, cls: 'me wobj', html: '<div class="wsh"></div><svg class="wring" viewBox="-32 -15 64 30"><ellipse class="bg" rx="28" ry="12"/><ellipse class="fg" rx="28" ry="12" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><div class="wbd" style="height:100px"><img alt=""></div><img class="wcar" alt="" hidden>'};
  obj(ME); OB = OB.filter(o => o !== ME);
  RNG = ME.el.querySelector(".wring");
  ME.bub = label({x: 0, y: 0, dy: -108, obj: ME, cls: 'bub'});
  pose('');
}
function meImg(p) {
  const sk = skin();
  if (sk) { const k = SKINS[sk]; return simg((p && k[p]) || k.walk); }
  return IMG + 'j_' + (job() || 'shepherd_m') + (p === 'ok' ? '_cheer' : '') + '.webp';
}
function pose(p, ms) {
  W.pose = p; W.poseT = p && ms ? now() + ms : 0;
  const im = ME.el.querySelector('.wbd img'), src = meImg(p);
  if (im.getAttribute('src') !== src) im.src = src;
}
function carry(k) { W.carry = k; const c = ME.el.querySelector('.wcar'); c.hidden = !k; if (k) c.src = k; }

/* ---------- 聲音：環境聲、短音效用 Web Audio（循環沒有縫），台詞用 app 的語音 ---------- */
let AC = null, GAIN = null;
const BUF = new Map();
function ac() {
  if (AC) return AC;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); GAIN = AC.createGain(); GAIN.connect(AC.destination); } catch (e) { AC = null; }
  return AC;
}
async function buf(path) {
  if (!ac()) return null;
  if (BUF.has(path)) return BUF.get(path);
  const p = (async () => {
    try { const K = window.PACK && window.PACK[path]; let a; if (K) a = K.b.buffer.slice(0); else { const r = await fetch(path); if (!r.ok) return null; a = await r.arrayBuffer(); } return await new Promise((res, rej) => AC.decodeAudioData(a, res, rej)); } catch (e) { return null; }
  })();
  BUF.set(path, p); return p;
}
async function fx(n, vol, rate) {
  if (X.muted || !ac()) return;
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  const b = await buf(FX + n + '.mp3'); if (!b || X.muted) return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; if (rate) s.playbackRate.value = rate; g.gain.value = vol == null ? .8 : vol;
  s.connect(g); g.connect(GAIN); s.start();
}
const LOOP = {src: null, g: null, name: ''};
/* 環境聲循環：mp3 頭尾會補一點靜音，找出真正有聲音的地方再循環，才不會有縫 */
function edges(b) {
  const d = b.getChannelData(0), n = d.length; let a = 0, z = n - 1;
  while (a < n && Math.abs(d[a]) < 1e-4) a++;
  while (z > a && Math.abs(d[z]) < 1e-4) z--;
  return [a / b.sampleRate, (z + 1) / b.sampleRate];
}
/* 第二層環境聲：SC.amb2 有設定時，和 SC.amb 一起循環，依孩子站的位置交叉淡入（from 那頭全是 amb，to 那頭全是 amb2） */
const LOOP2 = {src: null, g: null, name: '', vol: 0};
let AMIX = 0, ADUCK = false;
async function startLoop(L, name, vol) {
  const b = await buf(FX + name + '.mp3');
  if (!b || L.name !== name || L.src || X.muted || X.cur !== 'walk') return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true;
  const [a, z] = edges(b); s.loopStart = a; s.loopEnd = z;
  g.gain.value = 0; s.connect(g); g.connect(GAIN); s.start(0, a);
  L.src = s; L.g = g; L.vol = vol;
  ampApply(1.2);
}
function ampApply(slow) {
  if (!AC) return;
  const k = ADUCK ? .35 : 1, two = !!LOOP2.name, tc = slow ? .4 : ADUCK ? .15 : .3;
  try {
    if (LOOP.g) LOOP.g.gain.setTargetAtTime(LOOP.vol * k * (two ? Math.cos(AMIX * Math.PI / 2) : 1), AC.currentTime, tc);
    if (LOOP2.g) LOOP2.g.gain.setTargetAtTime(LOOP2.vol * k * Math.sin(AMIX * Math.PI / 2), AC.currentTime, tc);
  } catch (e) {}
}
function mixTick() {
  const M = SC.amb2; if (!M || !LOOP2.name || W.ambient !== SC.amb) return;
  const A = M.from, B = M.to, dx = B.x - A.x, dy = B.y - A.y;
  const t = Math.max(0, Math.min(1, ((W.me.x - A.x) * dx + (W.me.y - A.y) * dy) / (dx * dx + dy * dy)));
  if (Math.abs(t - AMIX) > .02) { AMIX = t; ampApply(); }
}
async function ambient(name, vol) {
  W.ambient = name;
  const two = SC.amb2 && name === SC.amb ? SC.amb2.name : '';
  if (LOOP.name === name && LOOP.src && LOOP2.name === two) return;
  stopAmbient(true);
  LOOP.name = name; LOOP2.name = two; AMIX = -1; mixTick();
  if (!name || X.muted || !ac()) return;
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  startLoop(LOOP, name, vol || .35);
  if (two) startLoop(LOOP2, two, vol || .35);
}
function stopAmbient(keepName) {
  [LOOP, LOOP2].forEach(L => {
    if (L.src) { const s = L.src, g = L.g; try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + .4); s.stop(AC.currentTime + .45); } catch (e) {} }
    L.src = null; L.g = null;
  });
  if (!keepName) { LOOP.name = ''; LOOP2.name = ''; }
}
const duckAmb = on => { ADUCK = on; ampApply(); };
const loopRate = r => { if (LOOP.src) try { LOOP.src.playbackRate.setTargetAtTime(r, AC.currentTime, .3); } catch (e) {} };
document.addEventListener('click', e => { if (e.target.closest('.snd') && X.cur === 'walk') setTimeout(() => { if (X.muted) stopAmbient(); else if (W.ambient) { const a = W.ambient; LOOP.name = ''; ambient(a, a === 'w_tension' ? .4 : .32); } }, 0); });
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.visibilityState === 'hidden') AC.suspend().catch(() => {}); else if (X.cur === 'walk') AC.resume().catch(() => {}); });

/* ---------- 說話 ---------- */
const PRIO = {xm: 4, nar: 4, jo: 3, ca: 3, wh: 3, xh: 3, me: 2, npc: 1};
const lineSrc = id => AUD + id + '.mp3';
const lt = id => LT[id] || LT[String(id).split('_')[0]] || '';
function bubbleFor(who, actor, text, on) {
  /* 小沐、旁白，還有不在場景裡的小禾：對話框放在畫面上方 */
  if (who === 'xm' || who === 'nar' || !actor) {
    wxm.classList.toggle('nar', who === 'nar');
    const f = simg(who === 'xh' ? 'he_phone' : 'mu_hi'), im = wxm.querySelector('img'); if (im.getAttribute('src') !== f) im.src = f;
    wxm.querySelector('div').textContent = text || '';
    wxm.classList.toggle('on', !!on && !!text);
    return;
  }
  const b = actor && actor.bub; if (!b) return;
  b.el.textContent = text || ''; b.el.classList.toggle('go', who === 'go'); b.el.classList.toggle('on', !!on && !!text);
}
let SPK = null;
/* 說一句：src 可以是 null（只顯示文字）；prio 高的不會被低的打斷 */
async function talk(who, src, text, actor, o) {
  o = o || {};
  const p = PRIO[who] || 1;
  if (talking() && SPK.p > p && !o.force) return false;
  if (SPK) bubbleFor(SPK.who, SPK.actor, '', false);
  X.stopVoice();
  const tk = X.token;
  SPK = {who, actor, p, t0: now()};
  W.lastTalk = now();
  bubbleFor(who, actor, text, true);
  duckAmb(true);
  const t0 = Date.now();
  const ok = await X.playFile(src, o.onStart);
  if (X.token !== tk) { if (SPK && SPK.actor === actor && SPK.who === who) { bubbleFor(who, actor, '', false); SPK = null; } duckAmb(false); W.talkEnd = now(); return false; }
  if (!ok && text) { const need = FAST ? 30 : Math.min(6500, 900 + text.length * 170) - (Date.now() - t0); if (need > 0) await sleep(need); } else await sleep(150);
  if (X.token !== tk) return false;
  bubbleFor(who, actor, '', false); SPK = null; duckAmb(false); W.talkEnd = now();
  return true;
}
const talking = () => !!(SPK && now() - SPK.t0 < 12000);
const hush = () => { X.stopVoice(); if (SPK) bubbleFor(SPK.who, SPK.actor, '', false); SPK = null; };
const xline = (id, o) => talk('xm', lineSrc(id), lt(id), null, o);
/* 同一句一回最多一次；自己冒出來的話（停太久、走過身邊）兩句要隔 15 秒 */
function once(id) { if (W.said.has(id)) return false; W.said.add(id); return true; }
const quietNow = () => !!(W.lock && W.n === 1 && W.lock.k === 3 && W.lock.left != null && W.lock.left < 5);
const cyc = ids => { let a = ids.filter(x => !W.said.has(x)); if (!a.length) { ids.forEach(x => W.said.delete(x)); a = ids.slice(); } return pick(a); };
function spont(id, fn) {
  if (W.said.has(id) || now() - (W.lastSpont || 0) < 10000 || talking() || quietNow()) return false;
  W.said.add(id); W.lastSpont = now(); fn(); return true;
}
/* 自己的角色：穿造型時說造型人物的話，用能力時照樣說職業的話 */
function meLineId(kind) {
  const sk = skin();
  if (sk && kind !== 'skill' && kind !== 'enter') return SKINS[sk].v[kind] || null;
  const L = JOBS[jobK()].L, g = jobG();
  const ids = (kind === 'near' ? [NEAR[L] + '_' + g] : RL[kind].map(nn => L + nn + '_' + g)).filter(id => !W.said.has(id) && lt(id));
  return ids.length ? pick(ids) : null;
}
function meSay(kind, o) {
  o = o || {};
  if (quietNow() && !o.force) return Promise.resolve(false);
  const id = meLineId(kind); if (!id) return Promise.resolve(false);
  if (!o.again && !once(id)) return Promise.resolve(false);
  return talk('me', lineSrc(id), lt(id), ME, o);
}

/* ---------- 鏡頭 ---------- */
let VW = 0, VH = 0;
const SIDEQ = matchMedia('(min-width:640px) and (min-aspect-ratio:5/4)');
function layout() {
  VW = innerWidth; VH = innerHeight;
  /* 電腦上沒有題目的時候，場景鋪滿整個寬度 */
  if (SIDEQ.matches && SEC.classList.contains('free')) { W.s = Math.max((VH - 60) / 600, Math.min(1.9, VW / 1000)); HUD.at = -1e9; return; }
  W.s = Math.max(.55, Math.min(2.2, SIDEQ.matches ? (VH - 60) / 600 : VW / 520));
  HUD.at = -1e9;
}
addEventListener('resize', () => { if (X.cur === 'walk') layout(); });
let HUD = {at: -1e9, w: 0, h: 0, x: 0, y: 0};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function camTick(dt, snap) {
  if (snap || now() - HUD.at > 250) { HUD.at = now(); const r = wv.getBoundingClientRect(); HUD.w = r.width; HUD.h = r.height; HUD.x = r.left; HUD.y = r.top; }
  const s = W.s, sx0 = HUD.w / 2, sy0 = HUD.h / 2, hw = sx0 / s, hh = sy0 / s;
  let fx_ = W.me.x, fy = W.me.y - 30;
  if (W.lock && W.lock.focus) {
    fx_ = (fx_ + W.lock.focus.x) / 2; fy = (fy + W.lock.focus.y) / 2;
    /* 角色一定要留在畫面裡 */
    fx_ = clamp(fx_, W.me.x - hw * .7, W.me.x + hw * .7); fy = clamp(fy, W.me.y - 30 - hh * .45, W.me.y - 30 + hh * .45);
  }
  if (W.look) { fx_ = W.look.x; fy = W.look.y; }
  fx_ = hw * 2 >= 1000 ? 500 : clamp(fx_, hw, 1000 - hw);
  fy = hh * 2 >= 1000 ? 500 : clamp(fy, hh, 1000 - hh);
  const k = snap ? 1 : 1 - Math.pow(.002, dt);
  W.cam.x += (fx_ - W.cam.x) * k; W.cam.y += (fy - W.cam.y) * k;
  W.sx0 = sx0; W.sy0 = sy0;
  ww.style.transform = 'translate(' + (sx0 - W.cam.x * s) + 'px,' + (sy0 - W.cam.y * s) + 'px) scale(' + s + ')';
}
const toScreen = (x, y) => [W.sx0 + (x - W.cam.x) * W.s, W.sy0 + (y - W.cam.y) * W.s];
const toWorld = (cx, cy) => [W.cam.x + (cx - HUD.x - W.sx0) / W.s, W.cam.y + (cy - HUD.y - W.sy0) / W.s];
function labelsTick() {
  for (const l of LB) {
    if (l.hide) continue;
    const ax = l.obj ? l.obj.x + (l.dx || 0) : l.x, ay = l.obj ? l.obj.y : l.y;
    let [sx, sy] = toScreen(ax, ay + (l.dyw || 0));
    const h = (l.dy || 0) * W.s;
    /* 說話的泡泡碰到畫面左右邊，就往內收，整句都看得到 */
    if (l.el.classList.contains('bub') && l.el.classList.contains('on') && HUD.w) { const hw = l.el.offsetWidth / 2 + 6; if (hw * 2 < HUD.w) sx = clamp(sx, hw, HUD.w - hw); }
    l.el.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy + h) + 'px) translate(-50%,-100%)';
  }
}

/* ---------- 移動 ---------- */
const SPEED = 230;
function moveTick(dt) {
  let vx = 0, vy = 0;
  const k = W.keys;
  if (k.size) {
    vx = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0); vy = (k.has('d') ? 1 : 0) - (k.has('u') ? 1 : 0);
    const l = Math.hypot(vx, vy); if (l) { vx /= l; vy /= l; }
    W.target = null; W.tapObj = null;
  } else if (W.target) {
    const dx = W.target.x - W.me.x, dy = W.target.y - W.me.y, l = Math.hypot(dx, dy);
    if (l < 4) { W.target = null; const t = W.tapObj; W.tapObj = null; if (t) arrived(t); }
    else { vx = dx / l; vy = dy / l; }
  }
  const sp = SPEED * (jobK() === 'runner' && !skin() ? 1.4 : jobK() === 'runner' ? 1.4 : 1) * (W.busy ? 0 : 1);
  let moved = false;
  if ((vx || vy) && sp) {
    let step = sp * dt;
    if (W.target) step = Math.min(step, Math.hypot(W.target.x - W.me.x, W.target.y - W.me.y));
    const nx = W.me.x + vx * step, ny = W.me.y + vy * step;
    if (inPoly(nx, ny)) { W.me.x = nx; W.me.y = ny; moved = true; }
    else if (vx && inPoly(nx, W.me.y)) { W.me.x = nx; moved = true; }
    else if (vy && inPoly(W.me.x, ny)) { W.me.y = ny; moved = true; }
    else { W.target = null; const t = W.tapObj; W.tapObj = null; if (t && dist(W.me, t) < (t.r || 40) + 30) arrived(t); }
    if (Math.abs(vx) > .15) W.me.face = vx > 0 ? 1 : -1;
  }
  if (moved) {
    W.lastMove = now(); W.lastAct = now();
    if (!W.tut.move) { W.tut.move = 1; }
    W.stepT -= dt; if (W.stepT <= 0) { W.stepT = jobK() === 'runner' ? .22 : .3; fx('w_step', .25, .9 + Math.random() * .2); }
    if (jobK() === 'runner') { W.dust -= dt; if (W.dust <= 0) { W.dust = .12; puff(W.me.x - vx * 16, W.me.y); } if (!W.said.has('runsay')) { W.said.add('runsay'); setTimeout(() => meSay('skill'), 300); } }
  }
  W.moving = moved;
  ME.x = W.me.x; ME.y = W.me.y; place(ME);
  ME.el.classList.toggle('walk', moved);
  ME.el.classList.toggle('flip', W.me.face < 0);
  if (W.poseT && now() > W.poseT) pose('');
}
function puff(x, y) {
  const d = document.createElement('div'); d.className = 'wfx';
  d.style.cssText = 'width:18px;height:10px;border-radius:50%;background:rgba(230,210,170,.7);transform:translate(' + (x - 9) + 'px,' + (y - 6) + 'px);z-index:' + Math.round(y - 1);
  objs.appendChild(d);
  d.animate([{opacity: .8, transform: d.style.transform + ' scale(1)'}, {opacity: 0, transform: d.style.transform + ' translateY(-12px) scale(2.2)'}], {duration: 600, easing: 'ease-out'}).onfinish = () => d.remove();
}
function walkTo(x, y, o) {
  if (W.busy) return;
  if (!inPoly(x, y)) { const p = nearestIn(x, y); x = p[0]; y = p[1]; }
  W.target = {x, y}; W.tapObj = o || null; W.lastAct = now();
}
function nearestIn(x, y) {
  let best = [W.me.x, W.me.y], bd = 1e9;
  for (let t = 0; t <= 1; t += .02) { const px = W.me.x + (x - W.me.x) * t, py = W.me.y + (y - W.me.y) * t; if (inPoly(px, py)) { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; } } }
  return best;
}

/* ---------- 操作 ---------- */
wv.addEventListener('pointerdown', e => {
  if (e.button > 0 || e.target.closest('.wrecap')) return;
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  if (W.panel) closePanel();
  const t = e.target.closest('[data-oid]');
  const o = t ? findOpt(t.dataset.oid) : null;
  if (o && o.station) { const st = o.station; walkTo(st.x, st.y + 6, {station: st, x: st.x, y: st.y, r: st.r}); return; }
  if (o) { tapOpt(o); return; }
  const [x, y] = toWorld(e.clientX, e.clientY);
  /* 點到選項附近也算點選項 */
  const near = (W.lock && W.lock.opts || []).filter(p => !p.gone && Math.hypot(p.x - x, p.y - y) < (p.r || 40) + 10).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (near) { tapOpt(near); return; }
  walkTo(x, y);
});
const KEYS = {ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r'};
addEventListener('keydown', e => {
  if (X.cur !== 'walk' || X.ovOn() || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  if (KEYS[e.key]) { W.keys.add(KEYS[e.key]); e.preventDefault(); return; }
  if (e.key === ' ' || e.key === 'Enter') { if (e.target && e.target.tagName === 'BUTTON' && e.target.closest('#wopt,.wbtns,.wtop')) return; e.preventDefault(); grab(); }
});
addEventListener('keyup', e => { if (KEYS[e.key]) W.keys.delete(KEYS[e.key]); });
addEventListener('blur', () => W.keys.clear());
$('#wGrab').onclick = () => grab();
$('#wSk').onclick = () => skill();
$('#wStk').onclick = () => W.panel ? closePanel() : openStickers();
$('#wBack').onclick = () => { if (W.lock) { leaveLock(); return; } stop(); openWorld(); };
$('#wPocket').onclick = () => openCoins();
/* 題目太長時先收起來；點一下打開，再點一下收回去 */
$('#wq').addEventListener('click', e => {
  if (e.target.closest('button')) return;
  if (wq.classList.contains('fold')) { wq.classList.remove('fold'); wq.classList.add('unfold'); }
  else if (wq.classList.contains('unfold')) { wq.classList.remove('unfold'); wq.classList.add('fold'); wq.scrollTop = 0; }
});
wmatb.onclick = () => setMat(wmat.hidden);
function setMat(on) { wmat.hidden = !on; wmatb.textContent = on ? '📜 收起文章' : '📜 打開文章'; if (on) fx('w_scroll_open', .5); fitMat(); }
/* 手機上文章很長時：文章框縮短一點，讓場景至少留 120px，不會蓋到下面的選項 */
function fitMat() {
  wmat.style.maxHeight = '';
  if (wmat.hidden || SIDEQ.matches) return;
  requestAnimationFrame(() => {
    const room = $('#wbot').getBoundingClientRect().top - $('#wqbox').getBoundingClientRect().bottom, need = 120 - room;
    if (need > 0) wmat.style.maxHeight = Math.max(90, wmat.getBoundingClientRect().height - need) + 'px';
  });
}
addEventListener('resize', fitMat);

/* ---------- 每一格 ---------- */
function tick(t) {
  if (X.cur !== 'walk') { W.raf = 0; stop(true); return; }
  const dt = Math.min(.05, (t - (W.last || t)) / 1000); W.last = t;
  moveTick(dt); crowdTick(dt); camTick(dt); labelsTick(); senseTick(dt); mixTick();
  if (W.lock && W.lock.tick) W.lock.tick(dt);
  idleTick();
  W.raf = requestAnimationFrame(tick);
}

/* ---------- 走近：站點、選項 ---------- */
function stationList() { return Object.keys(SC.st).map(k => Object.assign({key: k}, SC.st[k])); }
function senseTick(dt) {
  if (X.ovOn() || W.busy || W.cine) { setRing(0); return; }
  if (!W.lock) {
    for (const st of STN) {
      const d = dist(W.me, st);
      if (d > st.r + 25) st.armed = true;
      if (d < st.r && st.armed && !W.moving && autoSt(st)) { st.armed = false; W.target = null; W.tapObj = null; atStation(st); return; }
    }
    npcTick(); setFocus(null); return;
  }
  const L = W.lock, opts = (L.opts || []).filter(o => !o.gone);
  let f = null, fd = 1e9;
  for (const o of opts) { const d = dist(W.me, o); if (d < (o.r || 40) && d < fd) { fd = d; f = o; } }
  setFocus(f);
  /* 走到選項旁邊只會亮起來，要按大按鈕才算作答 */
  setRing(f && !f.dim && !f.cut && !f.wood && !L.after && !L.wait ? 1 : 0);
}
function setRing(v) {
  if (!RNG) return;
  RNG.classList.toggle('on', v > 0);
  RNG.querySelector(".fg").setAttribute('stroke-dashoffset', String(100 - Math.min(1, v) * 100));
}
function setFocus(f) {
  const L = W.lock;
  if (W.focus === f) { grabState(); return; }
  if (W.focus && W.focus.lab) W.focus.lab.el.classList.remove('foc');
  if (W.focus && W.focus.el) W.focus.el.classList.remove('foc');
  W.focus = f;
  if (f && f.lab) f.lab.el.classList.add('foc');
  if (f && f.el) f.el.classList.add('foc');
  if (L && !L.after) listFocus();
  grabState();
  if (f && L && !L.after) {
    if (f.kind === 'step' && !W.tut.step) { W.tut.step = 1; if (!S.seen.wstep) { S.seen.wstep = 1; X.save(); xline('X03'); } }
    if (f.kind === 'grab' && !W.tut.grab) { W.tut.grab = 1; if (!S.seen.wgrab) { S.seen.wgrab = 1; X.save(); xline('X04'); } }
  }
}
function grabState() {
  const g = $('#wGrab'), L = W.lock, f = W.focus;
  let ok = !!(L && !L.after && !L.wait && f && !f.dim && !f.cut);
  if (ok && f.needCarry && !W.carry) ok = false;
  g.classList.toggle('ready', ok);
  const t = (f && f.verb) || (L && L.verb) || '就選這個';
  if (g.textContent !== t) g.textContent = t;
  g.classList.toggle('long', t.length > 3);
  tapMe(ok && !f.wood ? f : null);
}
/* 角色走到選項旁邊：那個東西上方冒出「✓ 點我」，再點一下就作答（一次只會有一個） */
let TAPME = null;
function tapMe(o) {
  if (TAPME && TAPME.obj === o) return;
  if (TAPME) { unlabel(TAPME); TAPME = null; }
  if (!o) return;
  TAPME = label({obj: o, dy: (o.labDy || -10) - 32, cls: 'tapme', html: '<span>✓ 點我</span>'});
  TAPME.el.dataset.oid = o.id;
}
function pulseGrab() { const g = $('#wGrab'); g.animate([{transform: 'scale(1)'}, {transform: 'scale(1.12)'}, {transform: 'scale(1)'}], {duration: 360}); }
/* 選項清單：放在情境圖外面，題目一出來就看得到全部選項 */
function listHtml(L) {
  /* 聽悄悄話：聽過的才列出來 */
  const os = (L.opts || []).filter(o => !o.wood && !o.gone && o.key != null && (L.k !== 0 || L.n !== 1 || o.heard));
  if (!os.length) return '';
  const g = os.every(o => o.key === ''), t = !g && os.length > 4 && os.every(o => o.text.length < 10);
  return '<div class="wlist' + (g ? ' g' : t ? ' tw' : '') + '">' + os.map(o => '<button class="wit' + (o === W.focus ? ' foc' : '') + (o.dim ? ' dim' : '') + (o.cut ? ' cut' : '') + (o.ok ? ' good' : '') + '" data-lid="' + o.id + '">' + (o.key ? '<b>' + esc(o.key) + '</b>' : '') + '<span>' + esc(o.text) + (o.ok ? '<small>' + esc(o.why || '') + '</small>' : o.dim ? '<small>' + esc(o.why || '這個試過了，不對。') + '</small>' : o.cut ? '<small>抄本劃掉了：這個不對。</small>' : '') + '</span></button>').join('') + '</div>';
}
function hintText(L) {
  const f = W.focus;
  if (f && !f.dim && !f.cut && !f.wood) return f.needCarry && !W.carry ? '先走到中間，' + vt().get + '。' : '要選這一個嗎？再點一下它，或按「' + (f.verb || L.verb || '就選這個') + '」。';
  return L.hint || '點下面的選項，或點地圖上的東西，角色就會走過去。';
}
function listFocus() {
  const L = W.lock; if (!L || L.after) return;
  wopt.querySelectorAll('[data-lid]').forEach(b => b.classList.toggle('foc', !!W.focus && b.dataset.lid === W.focus.id));
  const h = wopt.querySelector('.hint'); if (h) h.textContent = hintText(L);
  const fb = W.focus && wopt.querySelector('[data-lid="' + W.focus.id + '"]');
  if (fb && fb.scrollIntoView) { const r = fb.getBoundingClientRect(), pr = wopt.getBoundingClientRect(); if (r.top < pr.top || r.bottom > pr.bottom) fb.scrollIntoView({block: 'nearest'}); }
}
function optBox(html) {
  const L = W.lock;
  if (html != null) { wopt.innerHTML = html; wopt.hidden = !html; return; }
  if (!L) { wopt.hidden = true; return; }
  const st = wopt.scrollTop;
  const li = listHtml(L), hi = '<div class="hint">' + esc(hintText(L)) + '</div>';
  wopt.innerHTML = (L.k === 0 ? hi + li : li + hi) + (L.msg ? '<div class="bad">' + L.msg + '</div>' : '');
  wopt.hidden = false; wopt.scrollTop = st; wopt.classList.toggle('tall', L.k === 4);
  wopt.querySelectorAll('[data-lid]').forEach(b => b.onclick = () => { const o = (L.opts || []).find(x => x.id === b.dataset.lid); if (!o || W.lock !== L || L.after) return; tapOpt(o); });
}
function findOpt(id) {
  if (W.lock) { const o = (W.lock.opts || []).find(x => x.id === id); if (o) return o; }
  const st = STN.find(s => 'st_' + s.key === id); if (st) return {station: st};
  return null;
}
function tapOpt(o) {
  W.lastAct = now();
  if (W.armed.sling && W.lock && !W.lock.after && !W.lock.wait && !o.dim && !o.cut && !o.wood) { sling(o); return; }
  if (dist(W.me, o) < (o.r || 40) - 4 && !W.moving && !W.target) {
    if (o.wood) { W.lock.pick(o, false); return; }
    if (W.focus === o) { grab(); return; }
    pulseGrab(); return;
  }
  const a = o.ap || o;
  walkTo(a.x, a.y + (o.ap ? 0 : 6), o);
}
/* 開過的鎖、玩過的閱讀挑戰：走過去不會自己開始，要點牌子 */
function autoSt(st) {
  if (st.li == null) return true;
  return !X.lockOn(W.n, st.li) && !(S.done || {})[W.n];
}
function arrived(t) {
  if (t.station) { t.station.armed = false; atStation(t.station); return; }
  /* 字柴走到旁邊就自己拿起來（拿字柴不算作答） */
  const L = W.lock;
  if (t.wood && L && !L.wait && !L.after && !t.gone && dist(W.me, t) < (t.r || 40)) L.pick(t, false);
}
function grab() {
  const L = W.lock, f = W.focus;
  W.lastAct = now();
  if (!L || L.after || L.wait) return;
  if (!f) { fx('w_grab', .3, .8); return; }
  if (f.dim || f.cut) { fx('w_stone_wobble', .4); return; }
  if (f.kind === 'grab') { fx('w_grab', .55); L.pick(f, false); }
  else if (f.kind === 'step') { fx('w_ring_done', .6); L.pick(f, false); }
}

/* ---------- 停太久、走過士兵身邊 ---------- */
function idleTick() {
  if (W.moving || W.busy || X.ovOn() || talking()) return;
  /* 停 5 秒就開口：從最後一次操作、最後一句話說完開始算 */
  if (now() - Math.max(W.lastAct, W.talkEnd || 0) < 5000) return;
  if (now() - (W.lastSpont || 0) < 10000) return;
  if (W.lock && !W.lock.after && Math.random() < .5) { const id = cyc(wq.classList.contains('fold') ? ['X09', 'X10'] : ['X09']); spont(id, () => xline(id)); return; }
  if (W.n === 1 && !W.lock && !W.said.has('X41') && Math.random() < .5) { spont('X41', () => xline('X41')); return; }
  const sk = skin();
  const id = sk ? SKINS[sk].v.idle : cyc(RL.idle.map(nn => JOBS[jobK()].L + nn + '_' + jobG()));
  if (sk) W.said.delete(id);
  spont(id, () => { if (sk && SKINS[sk].idle) pose('idle', 4000); talk('me', lineSrc(id), lt(id), ME); });
}
function npcTick() {
  for (const n of NPCO) {
    const d = dist(W.me, n);
    if (d > 90) { n.near = false; continue; }
    if (n.near) continue;
    n.near = true;
    if (!n.say || !n.say.length || n.off) continue;
    const id = cyc(n.say); spont(id, () => talk(n.home.who || 'npc', lineSrc(id), lt(id), n));
  }
}

/* ---------- 造營地 ---------- */
let STN = [], NPCO = [], LAMPS = [], FIRE = null, CHEST = null, SPROUT = null;
const locks = () => S.locks[W.n] || 0;
const pits = () => SC.L1.pos;
/* 帳棚前的小油燈：聽出「謀」就亮 */
function lampOn(i, on) { const l = LAMPS[i]; if (l) l.el.classList.toggle('on', !!on); }
function sprout(k) { SPROUT.el.querySelector('img').src = simg('sp' + k); }
function build() {
  objs.innerHTML = ''; sl.innerHTML = ''; OB = []; LB = [];
  buildMe();
  LAMPS = (SC.L0.lamp || []).map(p => obj({x: p[0], y: p[1] + 8, cls: 'wlamp', html: '<div class="wglow"></div><img src="' + simg('o_lamp_lit') + '" alt="">'}));
  FIRE = SC.L0.lamp ? obj({x: 325, y: 506, img: SC.L1.lit, h: 78, cls: 'wobj', html: '<div class="wglow"></div>'}) : null;
  SPROUT = obj({x: (SC.sprout || {x: 508}).x, y: (SC.sprout || {y: 586}).y, img: simg('sp0'), h: 104, cls: 'wobj sprout'});
  CHEST = obj({x: SC.st.chest.x, y: SC.st.chest.y, img: simg('o_chest'), h: 52, cls: 'wobj'});
  NPCO = SC.npcs.map(n => { const o = obj({x: n.x, y: n.y, img: simg(n.img), h: n.h, cls: 'wobj'}); o.say = n.say; o.home = n; o.bub = label({obj: o, dy: -(n.h + 8), cls: 'bub'}); return o; });
  STN = stationList();
  STN.forEach(st => {
    st.armed = dist(W.me, st) > st.r + 25;
    st.mark = obj({x: st.x, y: st.y, z: 1, html: '<div class="wmark"></div>'});
    st.lab = label({x: st.x, y: st.y, dy: st.ldy != null ? st.ldy : -10, cls: 'st', html: ''});
    st.lab.el.dataset.oid = 'st_' + st.key;
    st.lab.el.onclick = () => walkTo(st.x, st.y + 6, {station: st, x: st.x, y: st.y, r: st.r});
  });
  refresh();
}
/* 營地的樣子跟著進度變：燈亮、火堆亮、踏石亮、葉子變綠 */
function refresh() {
  const k = locks(), done = !!S.done[W.n], read = !!sc('tale'), film = !!sc('film');
  STN.forEach(st => {
    let cls = 'st', txt = '';
    if (st.key === 'story') { txt = (read ? '✓ ' : '📖 ') + st.name; cls += read && film ? ' done' : !read && !k ? ' now' : ''; }
    else if (st.key === 'dress') { txt = '👕 ' + st.name; cls += ' mini'; }
    else if (st.key === 'chest') { txt = done ? '寶盒打開了' : k >= 5 ? '✨ 打開寶盒' : '寶盒'; cls += done ? ' done mini' : k >= 5 ? ' now' : ' mini lock'; }
    else { const li = st.li, on = X.lockOn(W.n, li), nx = X.nextLi(W.n); txt = (on ? '✓ ' : li === nx ? '' : '🔒 ') + '①②③④⑤'[li] + ' ' + lname(li); cls += on ? ' done' : li === nx ? ' now' : ' lock'; }
    st.lab.el.className = 'wl ' + cls; st.lab.el.textContent = txt;
    st.mark.el.firstChild.classList.toggle('now', cls.includes('now'));
  });
  LAMPS.forEach((l, i) => lampOn(i, k >= 1 && CH[W.n - 1].tent[i].m));
  if (FIRE) FIRE.el.style.display = k >= 2 ? '' : 'none';
  if (SC.mapD) { const src = done ? SC.mapD : SC.map, mp = $('#wmap'); if (mp.getAttribute('src') !== src) mp.src = src; NPCO.forEach(o => { o.say = done ? o.home.sayD : o.home.say; }); if (!W.lock) josImg(done ? 'jos_light' : 'jos_stand'); crowdOn(!done && k < 1); }
  NPCO.forEach(o => { o.off = o.home.gone != null && k > o.home.gone; o.el.style.display = o.off ? 'none' : ''; });
  sprout(done ? 6 : Math.min(5, k));
  CHEST.el.querySelector('img').src = simg(done ? 'o_chest_open' : 'o_chest');
  CHEST.el.classList.toggle('lit', k >= 5 && !done);
  pathStones(k >= 3 ? 99 : 0);
  chips();
  skillBtn();
}
let PSTONES = [];
const pdir = () => { const c = SC.L2, l = Math.hypot(c.dx, c.dy); return {x: c.dx / l, y: c.dy / l}; };
const pathPt = i => { const c = SC.L2, d = pdir(); return {x: c.p0.x + d.x * c.gap * i, y: c.p0.y + d.y * c.gap * i}; };
/* 七塊踏石一直都在；踩對的才亮 */
function pathStones(n) {
  PSTONES.forEach(unobj); PSTONES = [];
  const Z = CH[W.n - 1].zy;
  for (let i = 0; i < Z.length; i++) { const p = pathPt(i + 1); PSTONES.push(obj({x: p.x, y: p.y, z: 2, html: '<img class="wstone' + (i < n ? ' lit' : '') + '" src="' + SC.L2.stone + '" alt="" style="width:46px">' + (i < n ? '<span class="wsc">' + Z[i].c + '</span>' : '')})); }
}
function chips() {
  const c = $('#wchips');
  if (W.lock) { c.innerHTML = ''; SEC.classList.remove('free'); layout(); return; }
  const k = Math.min(5, locks());
  SEC.classList.add('free'); layout();
  c.innerHTML = '<span class="wchip">葉子<span class="lf">' + [0, 1, 2, 3, 4].map(i => '<svg viewBox="0 0 20 24" class="' + (i < k ? 'on' : '') + '"><path d="M10 1l2.6 4.4 4.8-.6-1.2 4.600 2.800 3.600-4.800 1.600L12 19 10 23 8 19l-2.200-4.400L1 13l2.800-3.600L2.600 4.800l4.800.6z"/></svg>').join('') + '</span></span>' +
    (job() ? '<span class="wchip">' + JOBS[jobK()].ic + ' ' + esc(skin() ? SKINS[skin()].name : jobName(jobK(), jobG())) + '</span>' : '') +
    '<button class="wchip wcoin" type="button">' + COINSVG + ' ' + coinsOf() + '／150</button>';
  c.querySelector('.wcoin').onclick = openCoins;
}

/* ---------- 走到站點 ---------- */
function atStation(st) {
  const n = W.n, k = locks(), done = !!S.done[n];
  if (st.key === 'story') { openStory(); return; }
  if (st.key === 'dress') { if (job()) openDress(); else pickJob(); return; }
  if (st.key === 'chest') {
    if (done) { openCoins(); return; }
    if (k >= 5) { openChest(); return; }
    xsay('五道鎖都打開，五片葉子長滿，寶盒才會打開。現在長了 ' + k + ' 片。'); return;
  }
  const li = st.li;
  if (li > k) { xsay('一道一道來，先打開第' + NUM[k] + '道鎖「' + lname(k).replace(/「|」/g, '') + '」。'); return; }
  startLock(li);
}
const xsay = t => talk('xm', null, t, null);

/* ---------- 進營地 ---------- */
function enter(n, after) {
  if (W.lock) endLock(true);
  W.n = n; SC = SCN[n]; W.look = null; sl.style.visibility = ''; document.querySelectorAll('.dawnw').forEach(x => x.remove()); W.lock = null; W.busy = false; W.said = new Set(); W.lastTalk = 0; W.armed = {}; W.carry = null;
  layout();
  X.show('walk');
  $('#wTitle').textContent = '第' + NUM[n - 1] + '回　' + CH[n - 1].place;
  wq.hidden = true; wopt.hidden = true; wmat.hidden = true; wmatb.hidden = true;
  closePanel(); recap(null);
  const mp = $('#wmap'), ms = S.done[n] && SC.mapD || SC.map; if (mp.getAttribute('src') !== ms) { mp.src = ms; mp.alt = SC.alt; }
  if (W.placed !== n) { W.me.x = SC.spawn.x; W.me.y = SC.spawn.y; W.placed = n; }
  build();
  camTick(0, true); labelsTick();
  if (!W.raf) { W.last = 0; W.raf = requestAnimationFrame(tick); }
  ambient(S.done[n] && SC.ambD || SC.amb, .32);
  if (after) { after(); return; }
  if (locks() >= 5 && !S.done[n] && job()) { setTimeout(openChest, 400); return; }
  intro(n);
}
async function intro(n) {
  if (S.seen['w' + n] && job()) { await sleep(500); meSay('enter'); return; }
  W.cine = true;
  try {
    await sleep(300);
    const I = SC.intro;
    for (let i = 0; i < I.length; i++) {
      const st = I[i];
      if (X.cur !== 'walk') return;
      if (st === 'enter') { await meSay('enter'); continue; }
      if (st === 'job') { if (!job()) await new Promise(res => pickJob(res)); recap(null); S.seen['w' + n] = 1; save(); await sleep(350); continue; }
      if (st.pic) {
        recap(st.pic);
        const ok = await talk(st.who, lineSrc(st.id), lt(st.id), null);
        if (W.recapSkip) { while (I[i + 1] && I[i + 1].pic) i++; }
        else if (!ok && X.cur !== 'walk') return;
        continue;
      }
      if (!await xline(st)) break;
    }
    /* 還沒讀過故事：請孩子先走到葡萄架 */
    if (!sc('tale') && !W.lock && !X.ovOn()) xsay('先走到葡萄架那邊的故事屋，看短片、讀故事，再來開第一道鎖。');
  } finally { W.cine = false; if (X.cur === 'walk') chips(); }
}
/* 場景裡的人慢慢走到另一個地方 */
function glide(o, x, y, ms) {
  const x0 = o.x, y0 = o.y, t0 = now();
  const im = o.el.querySelector('img'); if (im && Math.abs(x - x0) > 4) im.style.transform = 'translateX(-50%)' + (x < x0 ? ' scaleX(-1)' : '');
  return new Promise(res => { const go = () => { const t = Math.min(1, (now() - t0) / ms), e = t * (2 - t); o.x = x0 + (x - x0) * e; o.y = y0 + (y - y0) * e; place(o); if (t < 1) requestAnimationFrame(go); else { if (im) im.style.transform = ''; res(); } }; go(); });
}
/* 前情提要的圖：蓋在場景上，旁白和小沐的對話框在它上面 */
function recap(src, tag) {
  let r = $('#wrecap');
  if (!src) { W.recapSkip = false; if (r) { r.classList.remove('on'); setTimeout(() => r.remove(), 300); } return; }
  if (!r) {
    W.recapSkip = false;
    r = document.createElement('div'); r.id = 'wrecap'; r.className = 'wrecap';
    r.innerHTML = '<span class="tag">' + (tag || '前情提要') + '</span><img alt=""><button class="btn ghost" type="button">跳過 ›</button>';
    r.querySelector('img').onerror = function () { this.style.visibility = 'hidden'; };
    r.querySelector('button').onclick = () => { W.recapSkip = true; hush(); };
    wv.appendChild(r); requestAnimationFrame(() => r.classList.add('on'));
  }
  const im = r.querySelector('img'); if (im.getAttribute('src') !== src) im.src = src;
}
function stop(soft) {
  if (!soft && W.lock) endLock(true);
  stopAmbient(); W.keys.clear(); W.target = null; closePanel(); recap(null);
  if (!soft) hush();
}

/* ---------- 一道鎖的共用部分 ---------- */
function qbar(html, fold) {
  wq.innerHTML = html; wq.hidden = !html; wq.scrollTop = 0;
  wq.classList.remove('fold', 'unfold');
  if (fold !== false && !SIDEQ.matches) requestAnimationFrame(() => { if (wq.scrollHeight > VH * .26) wq.classList.add('fold'); });
}
const pipsHtml = (n, i) => '<div class="pips">' + Array.from({length: n}, (_, k) => '<span class="' + (k < i ? 'on' : k === i ? 'cur' : '') + '"></span>').join('') + '</div>';
function startLock(li) {
  if (W.lock) endLock(true);
  hush(); closePanel();
  const L = W.lock = {k: li, n: W.n, i: 0, opts: [], streak: 0, bad: 0, used: false, after: null, wait: true, first: [], reminded: false};
  W.armed = {};
  $('#wTitle').textContent = '①②③④⑤'[li] + ' ' + lname(li);
  chips(); skillBtn();
  STN.forEach(st => { st.lab.hide = true; st.lab.el.style.display = 'none'; });
  crowdOn(W.n === 2 && li === 0);
  ({hear: lockHear, verb: lockVerb, zy: lockZy, shout: lockShout, open: lockOpen, foot: lockFoot, curtain: lockCurtain, order: lockOrder})[(SC.lk || ['hear', 'verb', 'zy', 'shout', 'open'])[li]](L);
}
function clearOpts(L) { tapMe(null); (L.opts || []).forEach(o => { if (o.lab) unlabel(o.lab); if (o.bubL) unlabel(o.bubL); if (o.own) unobj(o); }); L.opts = []; W.focus = null; }
function endLock(abort) {
  const L = W.lock; if (!L) return;
  if (L.end) L.end(abort);
  clearOpts(L);
  (L.extra || []).forEach(o => o.lab ? unlabel(o) : unobj(o));
  (L.hid || []).forEach(d => { d.el.style.display = ''; });
  ME.el.classList.remove('up');
  W.lock = null; W.armed = {}; carry(null); W.busy = false;
  wq.hidden = true; wopt.hidden = true; wmat.hidden = true; wmatb.hidden = true; 
  STN.forEach(st => { st.lab.hide = false; st.lab.el.style.display = ''; st.armed = false; });
  $('#wTitle').textContent = '第' + NUM[W.n - 1] + '回　' + CH[W.n - 1].place;
  ambient(S.done[W.n] && SC.ambD || SC.amb, .32); loopRate(1);
  refresh();
}
function leaveLock() { hush(); endLock(true); }
function addOpt(L, o) {
  o.id = 'o' + Math.random().toString(36).slice(2, 8);
  if (o.img || o.html) { obj(o); o.own = true; o.el.dataset.oid = o.id; o.el.classList.add('wobj', 'opt'); }
  if (o.labHtml != null) { o.lab = label({obj: o, dy: o.labDy || -10, cls: 'sign ' + (o.labCls || ''), html: o.labHtml}); o.lab.el.dataset.oid = o.id; }
  L.opts.push(o); return o;
}
function dimOpt(o, why) { o.dim = true; o.why = why || ''; if (o.el) o.el.classList.add('dim'); if (o.lab) o.lab.el.classList.add('dim'); if (W.lock && !W.lock.after) optBox(); grabState(); }
async function afterBox(html, btn, fn, auto) {
  const L = W.lock; if (!L) return;
  L.after = true; setFocus(null); tapMe(null); W.ring = 0; setRing(0);
  optBox(html + (btn ? '<div class="row">' + (L.again ? '<button class="btn ghost" id="wagain">再唸一次</button>' : '') + '<button class="btn" id="wnext">' + esc(btn) + '</button></div>' : ''));
  grabState();
  const b = $('#wnext');
  if (b) b.onclick = () => { hush(); fn(); };
  if (b && matchMedia('(hover:hover)').matches) setTimeout(() => { try { b.focus({preventScroll: true}); } catch (e) {} }, 50);
  if (auto) setTimeout(() => { if (W.lock === L && L.after && $('#wnext') === b && b.isConnected) b.click(); }, auto);
}
function nextItem(L, fn) { L.after = false; L.i++; L.msg = ''; fn(); }
/* 答對、答錯的共用反應 */
function okFx(L) {
  L.streak++; L.bad = 0; W.lastAct = now();
  pose('ok', 1400);
  if (L.k === 4 || L.n === 2 && L.k === 0) return; // 旁邊的人會回話
  if (L.streak === 3 || L.streak === 6) {
    if (L.k === 3) fx('w_drums', .7);
    const id = ['X07', 'X08'].find(x => !W.said.has(x)); if (id) { W.said.add(id); xline(id); return; }
  }
  if (Math.random() < .6) meSay('ok');
}
function badFx(L, blocked) {
  L.streak = 0; L.bad++; L.miss = (L.miss || 0) + 1; W.lastAct = now();
  if (skin() && SKINS[skin()].bad) pose('bad', 1600);
  if (L.bad === 2) { const id = ['X05', 'X06'].find(x => !W.said.has(x)); if (id) { W.said.add(id); xline(id); return; } }
  if (!blocked && Math.random() < .6) meSay('bad');
}
/* 盾牌：擋一次答錯的後果 */
function shieldUp() { if (!W.armed.shield) return false; W.armed.shield = false; skillBtn(); fx('w_shield_clang', .8); return true; }
async function lockOk(L) {
  hush();
  L.wait = true; W.busy = true;
  fx('w_unlock', .75);
  if (skin() && SKINS[skin()].unlock) pose('unlock', 2600);
  await sleep(400);
  const id = meLineId('unlock');
  if (id && !W.said.has(id)) { W.said.add(id); await talk('me', lineSrc(id), lt(id), ME, {force: true}); }
  else await sleep(1600);
  const n = L.n, li = L.k, ms = L.miss || 0;
  endLock(false);
  lockDone(n, li, ms);
}
function remind(L) {
  if (L.reminded || L.used || jobK() === 'runner') return;
  const total = L.total || 1;
  if (L.i >= Math.ceil(total / 2) || L.bad >= 2) { L.reminded = true; if (!W.said.has('X11')) { W.said.add('X11'); setTimeout(() => xline('X11'), 900); } }
}

/* ---------- 職業能力 ---------- */
function skillBtn() {
  const b = $('#wSk'), j = JOBS[jobK()], L = W.lock;
  b.querySelector('i').textContent = j.ic; b.querySelector('span').textContent = j.sk;
  const passive = jobK() === 'runner';
  b.hidden = !L || passive;
  b.classList.toggle('used', !!(L && L.used));
  b.classList.toggle('fresh', !!(L && !L.used && !L.after));
  b.classList.toggle('armed', !!(W.armed.sling || W.armed.shield));
  $('#wGrab').hidden = !L;
  $('#wStk').hidden = false;
}
function skill() {
  const L = W.lock; if (!L) return;
  if (L.used) { xsay('這一招，這道鎖已經用過了。下一道鎖會補滿。'); return; }
  if (L.after || L.wait) return;
  const k = jobK();
  if (k === 'shepherd') {
    if (W.armed.sling) { W.armed.sling = false; skillBtn(); return; }
    W.armed.sling = true; skillBtn(); xsay('點一個選項，石頭就會甩過去。');
  } else if (k === 'scribe') {
    const cand = L.strike ? L.strike() : null;
    if (!cand) { xsay('這一題沒有可以劃掉的了。'); return; }
    L.used = true; skillBtn(); meSay('skill', {again: true}); fx('w_scribble', .8);
    cand.cut = true; if (cand.lab) cand.lab.el.classList.add('cut'); if (cand.el) cand.el.classList.add('dim');
    optBox(); grabState();
  } else if (k === 'guard') {
    if (W.armed.shield) return;
    L.used = true; W.armed.shield = true; skillBtn(); meSay('skill', {again: true}); fx('w_shield_clang', .6);
  }
}
/* 機弦：石頭飛過去，等於走過去選它 */
async function sling(o) {
  const L = W.lock;
  W.armed.sling = false; L.used = true; skillBtn();
  meSay('skill', {again: true});
  fx('w_throw', .7);
  await flyStone(W.me.x, W.me.y - 60, o.x, o.y - 10, 520);
  if (W.lock !== L || L.after || L.wait) return;
  L.pick(o, true);
}
function flyStone(x0, y0, x1, y1, ms, big, img) {
  const d = document.createElement('div'); d.className = 'wfx';
  const r = img ? 18 : big ? 9 : 7;
  d.style.cssText = 'width:' + r * 2 + 'px;height:' + r * 2 + 'px;border-radius:50%;z-index:2000;' + (img ? 'background:url(' + img + ') center/contain no-repeat;' : 'background:radial-gradient(circle at 35% 30%,#f5f5f5,#8f8f8f 70%);');
  objs.appendChild(d);
  const kf = []; for (let i = 0; i <= 14; i++) { const t = i / 14; kf.push({transform: 'translate(' + (x0 + (x1 - x0) * t - r) + 'px,' + (y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 120 - r) + 'px)'}); }
  return new Promise(res => { const a = d.animate(kf, {duration: ms || 520, easing: 'ease-in'}); a.onfinish = () => { d.remove(); res(); }; });
}

/* 帳篷裡的士兵探頭 */
function peek(o, img, ti) {
  if (o.peekEl) o.peekEl.remove();
  if (Array.isArray(img)) img = img[(ti || 0) % img.length];
  const d = obj({x: o.x + 18, y: o.y - 4, img: /\//.test(img) ? img : simg(img), h: 66, cls: 'wobj'});
  OB = OB.filter(x => x !== d);
  o.peekEl = d.el; o.bub = o.bub || label({obj: o, dy: -80, cls: 'bub'});
  if (W.lock && W.lock.extra) W.lock.extra.push(o.bub);
  d.el.animate([{opacity: 0, transform: d.el.style.transform + ' translateY(12px)'}, {opacity: 1, transform: d.el.style.transform}], {duration: 250});
  setTimeout(() => { if (d.el.isConnected) d.el.animate([{opacity: 1}, {opacity: 0}], {duration: 300}).onfinish = () => d.el.remove(); }, 2200);
}
function bubbleText(o, t) {
  o.bub = o.bub || label({obj: o, dy: -80, cls: 'bub'});
  o.bub.el.textContent = t; o.bub.el.classList.add('on');
  clearTimeout(o.bubT); o.bubT = setTimeout(() => o.bub.el.classList.remove('on'), 2400);
}

/* ========== 第一道鎖：聽悄悄話（提著燈走近帳棚，聽出三句「謀」） ========== */
function lockHear(L) {
  const c = CH[L.n - 1], C = SC.L0;
  L.total = 3; L.found = 0; L.focus = null; L.verb = C.verb;
  L.hint = '走近一頂帳棚，聽一聽裡面的人說什麼。';
  LAMPS.forEach((l, i) => lampOn(i, false));
  C.pos.forEach((p, i) => addOpt(L, {x: p[0], y: p[1], r: C.r, kind: 'grab', verb: C.verb, ix: i, key: GAN[i] || '戊', tag: C.tag + GAN[i], text: '還沒聽', labHtml: C.tag + GAN[i], labDy: C.labDy}));
  L.opts.forEach(o => { o.bub = label({obj: o, dy: C.labDy - 34, cls: 'bub say'}); L.extra = (L.extra || []).concat(o.bub); });
  L.pick = o => hearPick(L, o);
  L.strike = () => { const w = L.opts.filter(o => !o.dim && !o.cut && !o.ok && !c.tent[o.ix].m); if (!w.length) return null; const o = pick(w); o.text = c.tent[o.ix].t; o.heard = 1; return o; };
  L.end = () => carry(null);
  L.tick = () => hearTick(L);
  carry(simg('o_lamp_lit')); walkTo(SC.st.L0.x, SC.st.L0.y);
  hearBar(L);
  L.wait = true; optBox(); skillBtn();
  (async () => { if (once(C.intro)) await xline(C.intro); if (W.lock !== L) return; L.wait = false; L.open = true; W.lastAct = now(); optBox(); })();
}
function hearBar(L) {
  qbar('<span class="lab">聽悄悄話　找到 ' + L.found + '／3</span><p class="wy">' + zh(WY, c => ({now: c === '謀'})) + '</p><p class="q">「謀」是偷偷商量好的主意。哪三頂帳棚裡的人，正在商量「謀」？</p>' + pipsHtml(3, L.found), false);
}
/* 走近帳棚，裡面的話就自己播出來；走開再回來可以再聽一次 */
function hearTick(L) {
  if (!L.open || L.after || L.wait || X.ovOn()) return;
  const c = CH[L.n - 1];
  for (const o of L.opts) {
    const d = dist(W.me, o);
    if (d > o.r + 34) { o.near = false; continue; }
    if (o.near || d > o.r + 6 || o.ok) continue;
    o.near = true; hearPlay(L, o, c.tent[o.ix]);
  }
}
function hearPlay(L, o, t) {
  if (L.on && L.on !== o) L.on.bub.el.classList.remove('on');
  L.on = o;
  if (!o.heard) { o.heard = 1; o.text = t.t; optBox(); }
  L.hint = '聽完想一想：這是「謀」嗎？是，就按「把燈留在這裡」；不是，就走去下一頂。';
  listFocus(); grabState();
  return talk('npc', lineSrc(t.id), t.t, o, {force: true});
}
async function hearPick(L, o) {
  if (L.after || L.wait || o.dim || o.ok) return;
  const c = CH[L.n - 1], t = c.tent[o.ix];
  if (!o.heard) { hearPlay(L, o, t); return; }
  if (!t.m) {
    const blocked = shieldUp();
    fx('w_stone_wobble', .4);
    dimOpt(o, '不是「謀」：' + t.why);
    badFx2(L);
    talk('npc', lineSrc(t.no), lt(t.no), o, {force: true});
    if (blocked) bubbleText(ME, '擋住了！');
    return;
  }
  hush(); L.wait = true;
  o.ok = true; o.why = t.why; L.found++;
  if (o.lab) { o.lab.el.classList.add('ok'); o.lab.el.textContent = '✓ 是「謀」'; }
  carry(null); fx('w_fire_up', .6); lampOn(o.ix, true);
  hearBar(L); optBox();
  pose('ok', 1400);
  const say = SC.L0.ok.find(x => !W.said.has(x));
  if (say) { W.said.add(say); await talk('npc', lineSrc(say), lt(say), o, {force: true}); } else await meSay('ok', {force: true});
  if (W.lock !== L) return;
  L.wait = false;
  if (L.found < 3) { carry(simg('o_lamp_lit')); L.hint = '這盞燈留在這裡了。再去找下一頂。'; skillBtn(); remind(L); optBox(); return; }
  const row = m => c.tent.map((x, i) => x.m === m ? '<p><b>' + SC.L0.tag + GAN[i] + '</b>　' + esc(x.why) + '</p>' : '').join('');
  afterBox('<div class="exp"><b>這三句是「謀」</b>' + row(1) + '</div><div class="exp"><b>這兩句是平常的話</b>' + row(0) + '</div>', '打開這道鎖', () => lockOk(L));
  if (once('X33')) xline('X33');
}
/* 答錯時，旁邊的人已經會說話，角色就不再插嘴，只換表情 */
function badFx2(L) { L.streak = 0; L.bad++; L.miss = (L.miss || 0) + 1; W.lastAct = now(); if (skin() && SKINS[skin()].bad) pose('bad', 1600); }

/* ========== 第二道鎖：配字柴 ========== */
const VTAG = '甲乙丙丁戊己庚', VT1 = {lab: '配字柴', wood: '字柴', get: '拿起字柴', put: '放進火堆', bag: '火堆', q: '拿起字柴，放進對的火堆。', no: '冒黑煙了，「@」不是這個意思。', back: '字柴彈回中間了，再拿一次。'}, vt = () => SC.L1.tx || VT1;
function lockVerb(L) {
  const c = CH[L.n - 1], C = SC.L1, R = C.ring, t = vt();
  L.total = c.verbs.length; L.list = shuf(c.verbs.map((v, i) => i)); L.vorder = shuf(c.verbs.map((v, i) => i));
  L.focus = {x: R.x, y: R.y - 12}; walkTo(R.x - 6, R.y + 40);
  if (FIRE) FIRE.el.style.display = 'none'; if (W.n === 2) SPROUT.el.style.opacity = .25; PSTONES.forEach(p => { p.el.style.display = 'none'; });
  L.pits = pits().map((p, pi) => {
    const j = L.vorder[pi];
    return addOpt(L, {x: p[0], y: p[1], r: 38, kind: 'grab', verb: t.put, needCarry: true, j, pi, key: VTAG[pi], tag: t.bag + VTAG[pi], text: c.verbs[j][1], img: C.pit, h: C.pitH, labHtml: VTAG[pi], labDy: -(C.pitH + 2)});
  });
  L.wood = addOpt(L, {x: R.x, y: R.y, r: 32, kind: 'grab', verb: t.get, tag: t.wood, text: '', img: C.wood, h: C.woodH, wood: true, labHtml: '', labDy: -(C.woodH + 2), labCls: 'zy'});
  L.verb = t.put;
  L.pick = (o, slung) => verbPick(L, o, slung);
  L.strike = () => { const v = L.list[L.i]; const w = L.pits.filter(o => !o.dim && !o.cut && !o.lit && o.j !== v); return w.length ? pick(w) : null; };
  L.end = () => { SPROUT.el.style.opacity = ''; PSTONES.forEach(p => { p.el.style.display = ''; }); carry(null); };
  (async () => { if (once(C.intro)) await xline(C.intro); if (W.lock === L) verbItem(L); })();
}
function woodShow(L, on) { const w = L.wood; w.gone = !on; w.el.style.display = on ? '' : 'none'; w.lab.hide = !on; w.lab.el.style.display = on ? '' : 'none'; }
function verbItem(L) {
  const c = CH[L.n - 1], ch = c.verbs[L.list[L.i]][0];
  L.pits.forEach(o => { if (!o.lit) { o.dim = false; o.cut = false; o.why = ''; o.el.classList.remove('dim'); o.lab.el.classList.remove('dim', 'cut'); } });
  woodShow(L, true); L.wood.lab.el.textContent = ch;
  carry(null);
  const t = vt(), ln = c.lines ? c.lines.find(x => x[0].includes(ch))[0] : WY;
  qbar('<span class="lab">' + t.lab + ' ' + (L.i + 1) + '／' + L.total + '</span><div class="bigrow"><div class="big' + (ch.length > 1 ? ' w2' : '') + '">' + [...ch].map(x => zc(x)).join('') + '</div><div><p class="wy sm">' + zh(ln, x => ({now: ch.includes(x)})) + '</p><p class="q">「' + esc(ch) + '」在這一句裡是什麼意思？' + t.q + '</p></div></div>' + pipsHtml(L.total, L.i), false);
  L.hint = '先走到中間，' + t.get + '「' + ch + '」。';
  L.wait = false; optBox(); skillBtn(); remind(L);
}
async function verbPick(L, o, slung) {
  if (L.after || L.wait) return;
  const c = CH[L.n - 1], vi = L.list[L.i], ch = c.verbs[vi][0];
  if (o.wood) {
    woodShow(L, false); carry(SC.L1.wood); fx('w_grab', .6);
    L.hint = '拿著' + vt().wood + '「' + ch + '」，走到意思對的' + vt().bag + '旁，按「' + vt().put + '」。'; optBox(); grabState(); return;
  }
  if (o.dim || o.lit || o.cut) return;
  if (!W.carry && !slung) { bubbleText(ME, '先拿起中間的' + vt().wood + '！'); fx('w_grab', .3, .7); return; }
  if (slung) woodShow(L, false);
  carry(null); fx('w_throw', .6);
  W.busy = true;
  await flyStone(W.me.x, W.me.y - 60, o.x, o.y - 10, 420, true, SC.L1.wood);
  W.busy = false;
  if (W.lock !== L) return;
  if (o.j !== vi) {
    const blocked = shieldUp();
    if (blocked) bubbleText(ME, '擋住了！'); else if (SC.L1.fxNo) { fx(SC.L1.fxNo, .6); bounce(o); } else { fx('w_smoke', .7); smoke(o); }
    dimOpt(o, vt().no.replace('@', ch));
    woodShow(L, true);
    L.hint = vt().back; optBox();
    badFx(L, blocked);
    return;
  }
  o.lit = true; const im = o.el.querySelector('img'); im.src = SC.L1.lit; im.style.height = SC.L1.litH + 'px'; if (!SC.L1.fxOk) o.el.insertAdjacentHTML('afterbegin', '<div class="wglow"></div>');
  o.el.classList.add('lit'); o.lab.el.classList.add('ok', 'zy'); o.lab.el.textContent = ch; o.lab.dy = -(SC.L1.litH + 2);
  o.key = '✓'; o.ok = true; o.why = '「' + ch + '」';
  fx(SC.L1.fxOk || 'w_fire_up', .8);
  okFx(L);
  const last = L.i >= L.total - 1;
  if (last && c.lines) afterBox(c.lines.map(x => '<p class="wy">' + zh(x[0]) + '</p><div class="exp"><p>' + esc(x[1]) + '</p></div>').join(''), '打開這道鎖', () => lockOk(L));
  else if (last) afterBox('<p class="wy">' + zh(WY) + '</p><div class="exp"><b>換成我們的話</b><p>' + esc(c.say) + '</p></div><div class="chips">' + ['惡者', '之', '謀', '兮', '弗', '從'].map((w, i) => '<span><b>' + w + '</b>　' + ['做壞事的人', '的', '偷偷商量好的主意', '啊（唸起來像嘆一口氣）', '不', '聽從'][i] + '</span>').join('') + '</div>', '打開這道鎖', () => lockOk(L));
  else afterBox('<div class="chips"><span><b>' + esc(ch) + '</b>　' + esc(c.verbs[vi][1]) + '</span></div>', '下一個', () => nextItem(L, () => verbItem(L)), 2200);
}
/* 東西從籃子邊彈回來 */
function bounce(o) {
  const im = o.el.querySelector('img'); if (!im) return;
  im.animate([{transform: 'translateX(-50%)'}, {transform: 'translateX(-50%) translateY(-10px) rotate(-6deg)'}, {transform: 'translateX(-50%) rotate(5deg)'}, {transform: 'translateX(-50%)'}], {duration: 450});
}
function smoke(o) {
  for (let i = 0; i < 4; i++) {
    const d = document.createElement('div'); d.className = 'wfx';
    d.style.cssText = 'width:36px;height:36px;border-radius:50%;background:rgba(40,40,40,.65);transform:translate(' + (o.x - 18 + (i - 1.5) * 8) + 'px,' + (o.y - 40) + 'px);z-index:1500';
    objs.appendChild(d);
    d.animate([{opacity: .8, transform: d.style.transform + ' scale(.6)'}, {opacity: 0, transform: d.style.transform + ' translateY(-60px) scale(1.8)'}], {duration: 900 + i * 120, easing: 'ease-out'}).onfinish = () => d.remove();
  }
}

/* ========== 第三道鎖：踩踏石（七塊踏石，七個字） ========== */
function lockZy(L) {
  const c = CH[L.n - 1];
  L.total = c.zy.length; L.stones = []; L.focus = SC.L2.focus;
  L.pick = (o, slung) => zyPick(L, o, slung);
  L.strike = () => { const z = c.zy[L.i]; const w = L.opts.filter(o => !o.dim && !o.cut && o.text !== z.z && !o.gone); return w.length ? pick(w) : null; };
  L.end = () => { L.stones.forEach(unobj); recStop(true); };
  PSTONES.forEach(unobj); PSTONES = [];
  walkTo(SC.L2.p0.x, SC.L2.p0.y);
  (async () => { if (once(SC.L2.intro)) await xline(SC.L2.intro); if (W.lock === L) zyItem(L); })();
}
function zyItem(L) {
  const c = CH[L.n - 1], z = c.zy[L.i];
  clearOpts(L);
  const base = pathPt(L.i + 1);
  shuf(z.opts).forEach((t, k) => addOpt(L, {x: base.x, y: base.y + (k - 1) * 58, r: 27, kind: 'step', verb: '踩上去', key: '', text: t, tag: '踏石', html: '<img class="wstone" src="' + SC.L2.stone + '" alt="" style="width:54px">', labHtml: esc(t), labCls: 'zy', labDy: 12}));
  L.opts.forEach(o => o.el.animate([{opacity: 0, transform: o.el.style.transform + ' scale(.4)'}, {opacity: 1, transform: o.el.style.transform}], {duration: 300}));
  qbar('<span class="lab">踩踏石 ' + (L.i + 1) + '／' + L.total + '</span><div class="bigrow"><div class="big">' + esc(z.c) + '</div><div><p class="wy sm">' + zyLine(L) + '</p><p class="q">「' + esc(z.c) + '」怎麼唸？踩上寫著對的注音的那一塊。</p></div></div>' + pipsHtml(L.total, L.i), false);
  L.verb = '踩上去';
  L.hint = '點一個注音，角色就會走到那塊踏石，再按「踩上去」。';
  L.wait = false; optBox(); skillBtn(); remind(L);
}
async function zyPick(L, o, slung) {
  if (L.after || L.wait || o.dim) return;
  const c = CH[L.n - 1], z = c.zy[L.i];
  if (o.text !== z.z) {
    const blocked = shieldUp();
    fx('w_stone_wobble', .7);
    o.el.animate([{transform: o.el.style.transform + ' rotate(0)'}, {transform: o.el.style.transform + ' rotate(-8deg)'}, {transform: o.el.style.transform + ' rotate(8deg)'}, {transform: o.el.style.transform + ' rotate(0)'}], {duration: 450});
    const tone = o.text.replace(/[ˊˇˋ˙]/g, '') === z.z.replace(/[ˊˇˋ˙]/g, '');
    dimOpt(o, tone ? '注音對了，聲調不對。' : '石頭搖起來了，不是這個音。');
    bubbleText(ME, blocked ? '擋住了！' : tone ? '聲調不對喔！' : '哇，搖起來了！');
    if (!blocked && !slung) { const p = L.i ? pathPt(L.i) : SC.L2.p0; W.busy = true; ME.el.classList.add('hop'); await sleep(250); W.me.x = p.x; W.me.y = p.y + 2; await sleep(260); ME.el.classList.remove('hop'); W.busy = false; }
    badFx(L, blocked);
    return;
  }
  hush(); L.wait = true;
  fx('w_stone_step', .8);
  o.lab.el.classList.add('ok');
  if (slung) walkTo(o.x, o.y);
  const p = pathPt(L.i + 1);
  L.stones.push(obj({x: p.x, y: p.y, z: 2, html: '<img class="wstone lit" src="' + SC.L2.stone + '" alt="" style="width:46px"><span class="wsc">' + z.c + '</span>'}));
  L.opts.forEach(x => { x.gone = true; x.el.style.display = 'none'; x.lab.el.style.display = 'none'; x.lab.hide = true; });
  walkTo(p.x, p.y);
  okFx(L);
  L.wait = false;
  const last = L.i >= L.total - 1, end = c.lines && (last || c.zy[L.i + 1].s !== z.s);
  if (end) { wq.querySelector('.wy').innerHTML = zyLine(L, 1); }
  afterBox('<p class="zyok">' + zc(z.c) + '</p>', end ? '唸一遍這一句' : last ? '跟小沐一起唸' : '下一塊', () => end ? zySent(L, z.s, last) : last ? zyRead(L) : nextItem(L, () => zyItem(L)), end || last ? 0 : 1800);
}
/* 踩踏石的時候，整句經文一直看得到：要踩的字發亮，踩對了才出現注音 */
function zyLine(L, all) {
  const c = CH[L.n - 1], z = c.zy[L.i]; if (!c.lines) return zh(WY, (x, i) => ({now: i === L.i, hide: i >= L.i}));
  const wait = c.zy.filter((q, i) => q.s === z.s && i >= L.i && !all).map(q => q.p);
  return zh(c.lines[z.s][0], (x, i) => ({now: !all && i === z.p, hide: wait.includes(i)}));
}
/* 一句踩完，先唸一遍，再換下一句 */
function zySent(L, k, last) {
  const c = CH[L.n - 1], ln = c.lines[k]; L.after = false; clearOpts(L); L.wait = false; L.runs = 0; fx('w_ring_done', .5);
  qbar('<span class="lab">唸一遍</span><p class="q">這一句的字都站穩了。先聽，再跟著唸出聲音。</p>' + pipsHtml(L.total, L.i + 1), false);
  afterBox('<div class="read"><p><span class="sw">' + zh(ln[0]) + '</span></p></div><p class="hint" style="text-align:center">' + esc(ln[1]) + '</p><div class="row"><button class="btn ghost" id="rdp">再聽一次</button></div>', last ? '三句連起來唸' : '下一句', () => last ? zyRead(L) : nextItem(L, () => zyItem(L)));
  const go = () => sweep(L, wopt.querySelector('.sw'), ln[2]); $('#rdp').onclick = go; go();
}
async function sweep(L, w, f) {
  recStop(true); hush(); const n = ++L.runs; w.style.transition = 'none'; w.style.backgroundSize = '0% 40%';
  await talk('nar', AUD + f + '.mp3', '', null, {onStart: d => { if (n !== L.runs) return; w.style.transition = 'background-size ' + (d || 3) + 's linear'; requestAnimationFrame(() => { w.style.backgroundSize = '100% 40%'; }); }});
}
/* 全部的字踩完：整句唸一遍，再錄自己的聲音 */
function zyRead(L) {
  L.after = false; clearOpts(L); L.wait = false; L.runs = 0; RN = L.n;
  const c = CH[L.n - 1], N = c.zy.length;
  walkTo(pathPt(N).x + 26, pathPt(N).y + 4); fx('w_ring_done', .5);
  qbar('<span class="lab">一起唸</span><p class="q">' + (c.lines ? '三句' : '七個字') + '都站穩了！先聽一遍，再大聲唸給營地的人聽。</p>', false);
  afterBox('<div class="read' + (c.lines ? ' r3' : '') + '">' + rdHtml(L.n) + '</div><p class="hint" style="text-align:center">' + esc(CH[L.n - 1].say) + '</p><div class="row"><button class="btn ghost" id="rdp">再聽一次</button><button class="btn ghost" id="rdr">錄我的聲音</button></div><div id="rdo"></div>', '打開這道鎖', () => { recStop(true); lockOk(L); });
  const w = [...wopt.querySelectorAll('.sw')], run = async () => { if (!c.lines) return sweep(L, w[0], c.wa); w.forEach(x => { x.style.transition = 'none'; x.style.backgroundSize = '0% 40%'; }); for (let i = 0; i < 3; i++) { const k = L.runs + 1; await sweep(L, w[i], c.lines[i][2]); if (L.runs !== k || !w[0].isConnected) return; } };
  $('#rdp').onclick = run; $('#rdr').onclick = () => recGo($('#rdr'), $('#rdo'));
  run();
}
/* 要唸的句子：第一回一句，第二回三句 */
const rdHtml = n => { const c = CH[n - 1]; return c.lines ? c.lines.map(x => '<p><span class="sw">' + zh(x[0]) + '</span></p>').join('') : '<p><span class="sw">' + zh(WY) + '</span></p>'; };
let RN = 1;   // 正在唸的是第幾回
/* ---------- 錄自己的聲音（只留在這一頁，按了才交出去） ---------- */
let REC = null;
function recStop(drop) { if (!REC) return; REC.drop = drop; clearTimeout(REC.t); try { REC.m.stop(); } catch (e) {} REC.st.getTracks().forEach(t => t.stop()); REC = null; }
/* 交給老師：老師聽過、選等級，金幣才會進來 */
async function sendRead(b, out, blob, sec, done) {
  if (KID) {
    b.disabled = true; b.textContent = '傳送中…'; const r = await NET.read(RN, blob, sec);
    if (!r.ok) { b.disabled = false; b.textContent = '再交一次'; let p = out.querySelector('.hint'); if (!p) { p = document.createElement('p'); p.className = 'hint'; out.append(p); } p.textContent = NET.err(r); return; }
    takeRead(); save();
  } else if (!NET) { const k = ck('rd', RN); S.coin[k] = S.coin[k] || 'sent'; save(); }
  b.disabled = true; b.textContent = NET && NET.w === 't' ? '老師的帳號不用交' : '交出去了，等老師聽'; if (done) done();
}
/* 朗讀現在的樣子：'sent'＝等老師聽，數字＝拿到幾枚 */
function takeRead() { for (const c of CH) { const x = NET.rd && NET.rd[c.n], g = NET.rgot ? +NET.rgot[c.n] || 0 : 0; S.coin[ck('rd', c.n)] = g || (x ? x.lv == null ? 'sent' : 0 : 0); } }
async function recGo(btn, out, done) {
  if (REC) { recStop(false); return; }
  if (window.PVIEW) { out.innerHTML = '<p class="hint">預覽的視窗不能錄音。按「交給老師」，看看交出去以後的樣子。</p><div class="row"><button class="btn green" id="rds">交給老師</button></div>'; $('#rds', out).onclick = e => sendRead(e.target, out, new Blob([new Uint8Array(3000)], {type: 'audio/mp4'}), 6, done); return; }
  hush(); duckAmb(true);
  let st; try { st = await navigator.mediaDevices.getUserMedia({audio: true}); } catch (e) { duckAmb(false); out.innerHTML = '<p class="hint">這台裝置現在不能用麥克風，請大人幫忙打開，或換一台再錄。</p>'; return; }
  const ty = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)), t0 = Date.now();
  const m = new MediaRecorder(st, Object.assign({audioBitsPerSecond: 48000}, ty ? {mimeType: ty} : {})), b = [], me = REC = {m, st, drop: false};
  m.ondataavailable = e => { if (e.data.size) b.push(e.data); };
  m.onstop = () => {
    duckAmb(false); if (btn.isConnected) btn.textContent = '重錄一次';
    if (me.drop || !out.isConnected) return;
    const bl = new Blob(b, {type: m.mimeType}), u = URL.createObjectURL(bl), sec = Math.round((Date.now() - t0) / 1000);
    out.innerHTML = '<audio controls src="' + u + '" style="width:100%"></audio><div class="row"><button class="btn green" id="rds">交給老師</button></div>';
    $('#rds', out).onclick = e => sendRead(e.target, out, bl, sec, done);
  };
  m.start(); btn.textContent = '唸完了，停'; out.innerHTML = '<p class="hint" style="text-align:center">正在錄，大聲唸：' + CH[RN - 1].wy + '</p>';
  me.t = setTimeout(() => { if (REC === me) recStop(false); }, RN > 1 ? 40000 : 20000);
}
/* ========== 第四道鎖：喊「弗」（悄悄話的人一步一步靠近約書亞的耳朵） ==========
   時間到了，他走近一步；答錯了，他走近兩步；答對了，按「弗！」把他喊退，他站得越近，要喊越多聲。湊到耳邊，這一題重來。 */
const foePos = s => { const F = SC.L3.foe, t = (s - 1) / 4; return [F.p1[0] + (F.p5[0] - F.p1[0]) * t, F.p1[1] + (F.p5[1] - F.p1[1]) * t]; };
const foeImg = k => { const im = W.giant && W.giant.el.querySelector('img'), src = simg(k); if (im && im.getAttribute('src') !== src) im.src = src; };
const josImg = k => { const im = NPCO[0].el.querySelector('img'), src = simg(k); if (im.getAttribute('src') !== src) im.src = src; };
const foeSay = (id, o) => talk('wh', lineSrc(id), lt(id), W.giant, o);
function lockShout(L) {
  const c = CH[L.n - 1], F = SC.L3.foe;
  L.total = c.quiz.length; L.step = 1; L.focus = SC.L3.focus; L.ear = 0;
  NPCO[1].el.style.display = 'none'; NPCO[1].off = true;
  const p = foePos(1);
  W.giant = obj({x: p[0], y: p[1], img: simg('wh_tip'), h: F.h, cls: 'wobj foe'});
  W.giant.bub = label({obj: W.giant, dy: -(F.h + 10), cls: 'bub'});
  L.extra = [W.giant, W.giant.bub];
  L.pick = (o, slung) => shoutPick(L, o, slung);
  L.strike = () => { const q = c.quiz[L.i]; const w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== q.ans); return w.length ? pick(w) : null; };
  L.end = () => { W.giant = null; loopRate(1); josImg('jos_stand'); clearInterval(L.rep); };
  ambient('w_tension', .34);
  walkTo(SC.L3.me.x, SC.L3.me.y);
  (async () => {
    if (once('X36')) await xline('X36');
    if (W.lock !== L) return;
    if (once('W01')) await foeSay('W01'); if (W.lock !== L) return;
    if (once('W02')) await foeSay('W02'); if (W.lock === L) shoutItem(L);
  })();
}
function foeTo(s, ms) {
  const L = W.lock, g = W.giant; if (!g) return; L.step = s;
  const x0 = g.x, y0 = g.y, [x1, y1] = foePos(s), t0 = now(), id = g.mv = (g.mv || 0) + 1;
  g.el.classList.add('step'); fx('w_step', .5, .7);
  const go = () => { if (g.mv !== id) return; const t = Math.min(1, (now() - t0) / (ms || 700)), e = t * (2 - t); g.x = x0 + (x1 - x0) * e; g.y = y0 + (y1 - y0) * e; place(g); if (t < 1) requestAnimationFrame(go); else g.el.classList.remove('step'); };
  go();
}
const stepsHtml = s => '<div class="wear" id="wear" aria-label="他離耳朵還有 ' + (5 - s) + ' 步"><span>他</span>' + [2, 3, 4, 5].map(i => '<i class="' + (i <= s ? 'on' : '') + '"></i>').join('') + '<span>耳朵</span></div>';
const stepsUp = L => { const e = $('#wear'); if (e) e.outerHTML = stepsHtml(L.step); };
function shoutItem(L) {
  const c = CH[L.n - 1], q = c.quiz[L.i], C = SC.L3;
  clearOpts(L); L.shout = 0; foeImg('wh_tip'); josImg('jos_stand');
  const pos = q.opts.length === 3 ? C.s3 : C.s4;
  q.opts.forEach((t, ix) => addOpt(L, {x: pos[ix][0], y: pos[ix][1], r: 36, kind: 'step', ix, key: GAN[ix], text: t, tag: '石頭' + GAN[ix], img: C.opt.src, h: C.opt.h, labHtml: GAN[ix], labDy: -(C.opt.h + 4)}));
  L.secs = q.opts.length === 3 ? 30 : 40; L.left = L.secs; L.hb = 0;
  qbar('<span class="lab">喊「弗」 ' + (L.i + 1) + '／5</span><p class="wy">' + zh(WY) + '</p><p class="q">' + esc(q.q) + '</p><div class="wtime" id="wtime"><b></b></div>' + stepsHtml(L.step) + pipsHtml(5, L.i), false);
  L.verb = '就選這個';
  L.hint = '點一個選項，角色就會跑到那顆石頭，再按「就選這個」。時間到了，他會走近一步；答錯了，他會走近兩步。';
  L.wait = false; optBox(); skillBtn(); remind(L);
  L.running = true; L.tick = dt => shoutTick(L, dt);
}
function shoutTick(L, dt) {
  if (!L.running || L.after || L.wait || X.ovOn() || document.hidden) return;
  L.left -= dt;
  const t = $('#wtime');
  if (t) { t.firstChild.style.transform = 'scaleX(' + Math.max(0, L.left / L.secs) + ')'; t.classList.toggle('hurry', L.left < 5); }
  if (L.left < 5) { L.hb -= dt; if (L.hb <= 0) { L.hb = .5 + Math.max(0, L.left) * .1; fx('w_heartbeat', .5); } }
  if (L.left <= 0) { L.left = 0; shoutBad(L, null); }
}
async function shoutBad(L, o) {
  const q = CH[L.n - 1].quiz[L.i];
  L.running = false;
  if (o) dimOpt(o, q.expo[o.ix]);
  if (shieldUp()) { bubbleText(ME, '擋住了！'); badFx2(L); L.left = L.secs; L.running = true; return; }
  badFx2(L);
  const s = Math.min(5, L.step + (o ? 2 : 1)); foeTo(s);   // 答錯走兩步，時間到走一步
  stepsUp(L); foeImg(s >= 4 ? 'wh_whisper' : 'wh_tip');
  if (s >= 5) {
    /* 湊到耳邊：約書亞快要點頭，這一題重來 */
    L.wait = true; L.ear++;
    await sleep(700); fx('w_fail', .6);
    await foeSay('W08', {force: true}); if (W.lock !== L) return;
    await sleep(200); foeTo(2, 900);
    L.opts.forEach(x => { x.dim = x.cut = false; x.why = ''; x.el.classList.remove('dim'); x.lab.el.classList.remove('dim', 'cut'); });
    L.msg = ''; stepsUp(L); foeImg('wh_tip'); L.wait = false; optBox();
  } else {
    const id = ['W03', 'W04', 'W05'].find(x => !W.said.has(x));
    if (id) { W.said.add(id); foeSay(id, {force: true}); } else if (Math.random() < .6) meSay('near', {force: true});
  }
  L.left = L.secs; L.running = true; optBox();
}
async function shoutPick(L, o, slung) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const q = CH[L.n - 1].quiz[L.i];
  if (o.ix !== q.ans) { fx('w_stone_wobble', .5); shoutBad(L, o); return; }
  L.running = false; hush(); L.wait = true;
  fx('w_stone_step', .8); o.lab.el.classList.add('ok'); o.el.classList.add('lit');
  L.streak++; L.bad = 0; pose('ok', 1200);
  L.need = L.step; L.shout = 0; setFocus(null); tapMe(null); L.after = true;
  /* 喊退 */
  walkTo(SC.L3.me.x + 20, SC.L3.me.y);
  optBox('<div class="shout"><p class="q">答對了！他離耳朵' + (L.step === 1 ? '還很遠，喊一聲就好。' : '越來越近，要喊 ' + L.need + ' 聲。') + '</p><button class="fu" id="fu" type="button"><b>弗！</b><small>' + (L.need > 1 ? '按 ' + L.need + ' 下，或按住不放' : '按一下') + '</small></button>' + '<div class="fuc" id="fuc">' + '<i></i>'.repeat(L.need) + '</div></div>');
  grabState();
  const b = $('#fu');
  const down = e => { e.preventDefault(); clearInterval(L.rep); shoutOne(L); L.rep = setInterval(() => shoutOne(L), 620); };
  b.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, () => clearInterval(L.rep)));
  b.addEventListener('click', e => { if (e.detail === 0) shoutOne(L); });   // 鍵盤
  if (matchMedia('(hover:hover)').matches) try { b.focus({preventScroll: true}); } catch (e) {}
  if (L.i === 1 && once('X37')) xline('X37');
}
function shoutOne(L) {
  if (W.lock !== L || L.shout >= L.need || L.shoutT && now() - L.shoutT < (FAST ? 5 : 260)) return;
  L.shoutT = now(); L.shout++; W.lastAct = now();
  hush(); buf(AUD + 'X38.mp3').then(() => fxAt(AUD + 'X38.mp3', 1, .96 + L.shout * .04));
  const p = label({obj: ME, dy: -112, cls: 'fuo', html: '<b style="font-size:' + (34 + L.shout * 9) + 'px">弗！</b>'}); setTimeout(() => unlabel(p), 900);
  pose('ok', 700); josImg('jos_no');
  wv.classList.remove('shake'); void wv.offsetWidth; wv.classList.add('shake');
  const d = $('#fuc'); if (d) d.children[L.shout - 1].className = 'on';
  foeImg('wh_back'); foeTo(Math.max(1, L.step - 1), 420); stepsUp(L);
  if (L.shout >= L.need) { clearInterval(L.rep); shoutDone(L); }
}
async function shoutDone(L) {
  const q = CH[L.n - 1].quiz[L.i], last = L.i >= 4;
  const b = $('#fu'); if (b) b.disabled = true;
  await sleep(750); if (W.lock !== L) return;
  const id = ['W06', 'W07'].find(x => !W.said.has(x));
  afterBox('<div class="exp"><b>為什麼？</b><p>' + esc(q.expo[q.ans]) + '</p></div>', last ? '送他離開' : '下一題', () => last ? shoutEnd(L) : nextItem(L, () => shoutItem(L)));
  if (id) { W.said.add(id); await foeSay(id, {force: true}); }
  if (W.lock === L && L.after && L.i >= 1 && once('H03')) await talk('jo', lineSrc('H03'), lt('H03'), NPCO[0]);
}
async function shoutEnd(L) {
  L.after = false; L.wait = true; clearOpts(L); qbar(''); optBox('');
  const g = W.giant;
  foeImg('wh_back'); await foeSay('W09', {force: true}); if (W.lock !== L) return;
  const im = g.el.querySelector('img'); im.style.transform = 'translateX(-50%) scaleX(-1)';
  g.el.classList.add('step'); glide2(g, g.x + 170, g.y + 40, 1800); g.el.animate([{opacity: 1}, {opacity: 0}], {duration: FAST ? 30 : 1800, fill: 'forwards'});
  await sleep(900); if (W.lock !== L) return;
  if (once('X42')) await xline('X42'); if (W.lock !== L) return;
  josImg('jos_thanks');
  if (once('H06')) await talk('jo', lineSrc('H06'), lt('H06'), NPCO[0], {force: true});
  if (W.lock !== L) return;
  if (!L.ear) L.bonus = award('ear');
  lockOk(L);
}
function glide2(o, x, y, ms) { const x0 = o.x, y0 = o.y, t0 = now(); const go = () => { const t = Math.min(1, (now() - t0) / ms); o.x = x0 + (x - x0) * t; o.y = y0 + (y - y0) * t; place(o); if (t < 1 && o.el.isConnected) requestAnimationFrame(go); }; go(); }
async function fxAt(path, vol, rate) {
  if (muted || !ac()) return; const b = await buf(path); if (!b || muted) return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(GAIN); s.start();
}

/* ========== 第五道鎖：圍著火聊天（走到說對的人旁邊） ========== */
function lockOpen(L) {
  const qa = CH[L.n - 1].qa, C = SC.L4;
  L.total = 1; L.focus = C.focus; L.extra = [];
  L.hid = [2, 3, 4, 5].map(i => NPCO[i]); L.hid.forEach(d => { d.el.style.display = 'none'; });
  /* 約書亞也走過來坐在火邊 */
  const J = NPCO[0], jx = J.x, jy = J.y; J.x = C.jos[0]; J.y = C.jos[1]; place(J);
  L.end = () => { J.x = jx; J.y = jy; place(J); };
  const he = NPCO[C.asker];
  C.pos.forEach((g, i) => {
    const o = addOpt(L, {x: g[0], y: g[1], r: 50, kind: 'step', ix: i, key: GAN[i], tag: '第' + NUM[i] + '個人', text: qa.opts[i], img: simg(C.imgs[i]), h: C.h, labHtml: GAN[i], labDy: -(C.h + 6)});
    o.ap = {x: C.ap[i][0], y: C.ap[i][1]};
    o.bub = label({obj: o, dy: -(C.h + 12), cls: 'bub say'}); L.extra.push(o.bub);
  });
  L.pick = o => openPick(L, o);
  L.strike = () => { const w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== qa.ans); return w.length ? pick(w) : null; };
  qbar('<span class="lab">圍著火聊天</span><p class="q">' + esc(qa.q) + '</p>', false);
  L.verb = '就選這個'; L.hint = C.hint;
  L.wait = false; optBox(); skillBtn();
  walkTo(SC.st.L4.x - 20, SC.st.L4.y);
  (async () => {
    if (once(C.intro)) await xline(C.intro);
    if (W.lock !== L || L.wait || L.after) return;
    if (once('K02')) await talk('xh', lineSrc('K02'), lt('K02'), he);
  })();
}
async function openPick(L, o) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const qa = CH[L.n - 1].qa, C = SC.L4;
  if (o.ix !== qa.ans) {
    const blocked = shieldUp(); if (blocked) bubbleText(ME, '擋住了！');
    fx('w_stone_wobble', .4); badFx2(L);
    dimOpt(o, qa.expo[o.ix]);
    const v = C.voice[o.ix];
    if (v && once(v)) await talk('npc', lineSrc(v), lt(v), o, {force: true}); else bubbleText(o, C.badSay);
    if (W.lock === L && !L.after && once('H05')) talk('jo', lineSrc('H05'), lt('H05'), NPCO[0]);
    return;
  }
  hush(); L.wait = true;
  fx('w_ring_done', .6); o.lab.el.classList.add('ok'); o.el.classList.add('lit'); pose('ok', 1600);
  await talk('npc', lineSrc('U05'), lt('U05'), o, {force: true}); if (W.lock !== L) return;
  NPCO[C.asker].el.querySelector('img').src = simg('he_think');
  L.wait = false;
  afterBox('<div class="exp"><b>為什麼（丙）說得對？</b><p>' + esc(qa.why) + '</p>' + [0, 1, 2, 3].filter(i => i !== qa.ans).map(i => '<p>（' + GAN[i] + '）' + esc(qa.expo[i]) + '</p>').join('') + '</div><p class="hint">' + esc(qa.say) + '</p>', '打開這道鎖', () => lockOk(L));
  if (once('H04')) await talk('jo', lineSrc('H04'), lt('H04'), NPCO[0]);
}


/* ========== 第二回第一道鎖：看腳印（人潮一直往埃及走，有人招手，跟不跟？） ========== */
/* 排隊離開的人：從帳棚那邊走向木門，一個接一個 */
let CROWD = [];
function crowdOn(on) {
  CROWD.forEach(c => unobj(c.o)); CROWD = []; if (!on) return;
  const K = ['w_pot', 'w_stone', 'w_water', 'w_pot', 'w_sly', 'w_stone', 'w_granny'];
  K.forEach((k, i) => { const o = obj({x: 0, y: 0, img: simg(k), h: 74, cls: 'wobj crowd'}); CROWD.push({o, t: i / K.length}); });
}
function crowdTick(dt) {
  if (!CROWD.length) return;
  const P = [[640, 372], [520, 378], [400, 392], [300, 372], [246, 322], [150, 262]];
  for (const c of CROWD) {
    c.t = (c.t + dt * .034) % 1; const u = c.t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i;
    c.o.x = P[i][0] + (P[i + 1][0] - P[i][0]) * f; c.o.y = P[i][1] + (P[i + 1][1] - P[i][1]) * f + Math.sin(c.t * 160) * 1.6; place(c.o);
    c.o.el.style.opacity = c.t < .06 ? c.t / .06 : c.t > .82 ? Math.max(0, (1 - c.t) / .18) : 1;
    c.o.el.querySelector('img').style.height = 78 - c.t * 26 + 'px';
  }
}
function lockFoot(L) {
  const c = CH[L.n - 1], C = SC.L0;
  L.total = c.call.length; L.verb = '就選這個'; L.focus = C.focus; L.calm = 0;
  const f = obj({x: C.foot[0], y: C.foot[1] + 10, z: 2, img: simg('o_foot'), h: 42, cls: 'wobj'}); L.extra = [f];
  const J = NPCO[0], jx = J.x, jy = J.y; J.x = 545; J.y = 470; place(J);
  L.end = () => { J.x = jx; J.y = jy; place(J); josImg('jos_stand'); };
  L.pick = o => footPick(L, o); L.strike = () => { const p = c.call[L.i], w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== (p.m ? 0 : 1)); return w[0] || null; };
  L.tick = dt => footTick(L, dt);
  walkTo(C.mid[0], C.mid[1]); qbar('<span class="lab">看腳印</span><p class="wy">' + zh(c.lines[0][0].slice(0, 7), x => ({now: x === '蹤'})) + '</p><p class="q">人潮一直往埃及走，會把你推過去。</p>', false); optBox(''); 
  (async () => { if (once('X52')) await xline('X52'); if (W.lock === L) footItem(L); })();
}
function footItem(L) {
  const c = CH[L.n - 1], p = c.call[L.i], C = SC.L0;
  clearOpts(L); L.wait = false; L.push = false;
  const who = addOpt(L, {x: p.at[0], y: p.at[1], r: 46, kind: 'step', ix: 0, key: '甲', text: '跟著他走', verb: '跟著走', tag: '招手的人', img: simg(p.img), h: p.h, labHtml: '甲', labDy: -(p.h + 6)});
  if (p.id[0] === 'U') who.text = '跟著她走';
  who.bub = label({obj: who, dy: -(p.h + 14), cls: 'bub say'}); L.extra.push(who.bub);
  if (!p.m) who.el.querySelector('img').style.transform = 'translateX(-50%)';
  addOpt(L, {x: C.foot[0], y: C.foot[1], r: 34, kind: 'step', ix: 1, key: '乙', text: '站回自己的腳印：弗蹤', verb: '站穩，弗蹤', tag: '腳印', html: '<div class="wfoot"></div>', labHtml: '乙', labDy: -34});
  qbar('<span class="lab">看腳印 ' + (L.i + 1) + '／' + L.total + '</span><p class="wy sm">' + zh(c.lines[0][0].slice(0, 7), x => ({now: x === '蹤'})) + '</p><p class="q">有人招手說：「' + esc(p.t) + '」</p><p class="q">要跟著走，還是站回自己的腳印？</p>' + pipsHtml(L.total, L.i), false);
  L.hint = '先聽他要去哪裡。站著不動，人潮會把你往木門推。';
  optBox(); skillBtn(); remind(L);
  (async () => {
    if (W.lock !== L) return; const i = L.i;
    if (once('X53')) await xline('X53'); if (W.lock !== L || L.i !== i || L.after || L.wait) return;
    await talk('npc', lineSrc(p.id), p.t, who, {force: true}); if (W.lock === L && L.i === i) L.push = true;
  })();
}
/* 人潮把孩子往木門推；站在腳印上就推不動 */
function footTick(L, dt) {
  if (!L.push || L.after || L.wait || W.busy || X.ovOn()) return;
  const C = SC.L0, f = W.focus; if (f && dist(W.me, f) < f.r - 8) return;
  const dx = C.gate[0] - W.me.x, dy = C.gate[1] - W.me.y, l = Math.hypot(dx, dy), v = 30 * dt;
  if (l > 30) { const nx = W.me.x + dx / l * v, ny = W.me.y + dy / l * v; if (inPoly(nx, ny)) { W.me.x = nx; W.me.y = ny; } else if (inPoly(nx, W.me.y)) W.me.x = nx; else if (inPoly(W.me.x, ny)) W.me.y = ny; }
  if (l < 52) footSwept(L);
}
async function footSwept(L) {
  L.wait = true; L.push = false; W.target = null; fx('w_fail', .5); bubbleText(ME, '被人潮推走了！'); L.miss = (L.miss || 0) + 1;
  await sleep(900); if (W.lock !== L) return; footBack(L); L.wait = false; L.push = true;
}
function footBack() { const M = SC.L0.mid; ME.el.classList.add('hop'); W.me.x = M[0]; W.me.y = M[1]; setTimeout(() => ME.el.classList.remove('hop'), 500); }
async function footPick(L, o) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const c = CH[L.n - 1], p = c.call[L.i], who = L.opts[0], good = p.m ? o.ix === 0 : o.ix === 1; L.push = false;
  if (!good) {
    const blocked = shieldUp(); L.wait = true; fx('w_stone_wobble', .5); badFx2(L);
    dimOpt(o, (p.m ? '這一次該過去：' : '不能跟：') + p.why);
    if (blocked) bubbleText(ME, '擋住了！');
    await talk('npc', lineSrc(p.no), lt(p.no), who, {force: true}); if (W.lock !== L) return;
    if (!blocked) footBack(L); L.wait = false; L.push = true; optBox(); return;
  }
  hush(); L.wait = true; o.ok = true; o.why = p.why; fx(p.m ? 'w_ring_done' : 'w_stone_step', .8); if (o.lab) o.lab.el.classList.add('ok'); okFx(L); optBox();
  if (!p.m) { walkTo(SC.L0.foot[0], SC.L0.foot[1]); if (L.i === 0) josImg('jos_step'); }
  if (p.ok) await talk('npc', lineSrc(p.ok), lt(p.ok), who, {force: true}); else await sleep(500);
  if (W.lock !== L) return;
  if (p.end) { NPCO[1].el.querySelector('img').src = simg('cal_pot'); await talk('ca', lineSrc('C05'), lt('C05'), NPCO[1], {force: true}); if (W.lock !== L) return; }
  if (!p.m) glide(who, SC.L0.gate[0] - 20, SC.L0.gate[1] - 10, 1400);
  L.wait = false; const last = L.i >= L.total - 1;
  if (!last) { afterBox('<div class="exp"><b>' + (p.m ? '跟著走' : '弗蹤') + '</b><p>' + esc(p.why) + '</p></div>', '下一個', () => nextItem(L, () => footItem(L)), 2600); return; }
  const row = m => c.call.filter(x => x.m === m).map(x => '<p>「' + esc(x.t) + '」　' + esc(x.why) + '</p>').join('');
  afterBox('<div class="exp"><b>這三個人，弗蹤</b>' + row(0) + '</div><div class="exp"><b>這兩個人，跟著走</b>' + row(1) + '</div>', '打開這道鎖', () => lockOk(L));
  josImg('jos_no');
  if (once('X54')) await xline('X54'); if (W.lock === L && once('H22')) await talk('jo', lineSrc('H22'), lt('H22'), NPCO[0]);
}

/* ========== 第二回第四道鎖：放門簾（答對，門簾放下一截，笑聲變小） ========== */
function curTo(L, k) {
  L.cl = k; const t = L.tent.el.firstChild, y = 33 + k * 11.4;
  t.style.setProperty('--y', (k ? 100 - y : 78) + '%'); t.style.setProperty('--t', y + '%'); t.classList.toggle('part', k > 0 && k < 5); t.classList.toggle('all', k >= 5);
  L.vol = [.55, .42, .3, .2, .11, 0][k]; const g = LOOP.g; if (g && LOOP.name === 'w_laugh') { LOOP.vol = L.vol; ampApply(); } else if (L.vol) ambient('w_laugh', L.vol);
  if (!L.vol) stopAmbient();
}
function lockCurtain(L) {
  const c = CH[L.n - 1], C = SC.L3;
  L.total = c.quiz.length; L.focus = C.focus; L.up = 0; L.cl = 0;
  const [tx, ty, tw] = C.tent;
  L.tent = obj({x: tx, y: ty, cls: 'tent2', html: '<div style="width:' + tw + 'px"><img src="' + simg('tent_open') + '" alt="笑聲的帳棚，裡面三個人正在笑"><img class="sh" src="' + simg('tent_shut') + '" alt=""><i></i></div>'});
  L.tent.bub = label({obj: L.tent, dy: -(tw * .5), cls: 'bub say'}); L.extra = [L.tent, L.tent.bub];
  L.pick = o => curPick(L, o); L.strike = () => { const q = c.quiz[L.i], w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== q.ans); return w.length ? pick(w) : null; };
  const J = NPCO[0], jx = J.x, jy = J.y; J.x = 540; J.y = 590; place(J); STN.forEach(s => { s.mark.el.style.display = 'none'; }); CHEST.el.style.display = 'none'; NPCO[1].el.style.display = 'none'; PSTONES.forEach(p => { p.el.style.display = 'none'; });
  L.end = () => { J.x = jx; J.y = jy; place(J); josImg('jos_stand'); STN.forEach(s => { s.mark.el.style.display = ''; }); CHEST.el.style.display = ''; NPCO[1].el.style.display = ''; PSTONES.forEach(p => { p.el.style.display = ''; }); clearInterval(L.rep); };
  walkTo(C.me.x, C.me.y); curTo(L, 0); qbar('<span class="lab">放門簾</span><p class="wy">' + zh(c.lines[1][0].slice(0, 7), x => ({now: x === '居'})) + '</p>', false); optBox('');
  const say = (id) => talk('npc', lineSrc(id), lt(id), L.tent, {force: true});
  (async () => {
    if (once('X57')) await xline('X57'); if (W.lock !== L) return;
    if (once('T21')) await say('T21'); if (W.lock !== L) return;
    if (once('U21')) await say('U21'); if (W.lock === L) curItem(L);
  })();
}
function curItem(L) {
  const c = CH[L.n - 1], q = c.quiz[L.i], C = SC.L3;
  clearOpts(L); L.tries = 0; josImg('jos_stand');
  const pos = q.opts.length === 3 ? C.s3 : C.s4;
  q.opts.forEach((t, ix) => addOpt(L, {x: pos[ix][0], y: pos[ix][1], r: 34, kind: 'step', ix, key: GAN[ix], text: t, tag: '石頭' + GAN[ix], img: C.opt.src, h: C.opt.h, labHtml: GAN[ix], labDy: -(C.opt.h + 4)}));
  qbar('<span class="lab">放門簾 ' + (L.i + 1) + '／5</span><p class="wy sm">' + zh(c.lines[1][0].slice(0, 7), x => ({now: x === '居'})) + '</p><p class="q">' + esc(q.q) + '</p>' + pipsHtml(5, L.i), false);
  L.verb = '就選這個'; L.hint = '點一個選項，走到那塊石頭，再按「就選這個」。答對了，門簾放下一截；答錯了，門簾會捲上去。';
  L.wait = false; optBox(); skillBtn(); remind(L);
}
async function curPick(L, o) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const q = CH[L.n - 1].quiz[L.i];
  if (o.ix !== q.ans) {
    fx('w_stone_wobble', .5); dimOpt(o, q.expo[o.ix]); const blocked = shieldUp(); badFx2(L); if (blocked) { bubbleText(ME, '擋住了！'); return; }
    L.up++; L.tries++; if (L.cl > 0) { fx('w_paper', .6); curTo(L, L.cl - 1); } else { LOOP.vol = .75; ampApply(); }
    const id = ['T23', 'U22', 'T22'].find(x => !W.said.has(x)); if (id) { W.said.add(id); talk('npc', lineSrc(id), lt(id), L.tent, {force: true}); }
    return;
  }
  hush(); L.wait = true; fx('w_stone_step', .8); o.lab.el.classList.add('ok'); o.el.classList.add('lit'); L.streak++; L.bad = 0; pose('ok', 1200);
  L.need = 1 + Math.min(2, L.tries); L.shout = 0; setFocus(null); tapMe(null); L.after = true; walkTo(SC.L3.me.x, SC.L3.me.y);
  optBox('<div class="shout"><p class="q">答對了！' + (L.need > 1 ? '門簾捲得比較高，要喊 ' + L.need + ' 聲。' : '喊一聲，把門簾放下來。') + '</p><button class="fu" id="fu" type="button"><b class="two">不居！</b><small>按' + (L.need > 1 ? ' ' + L.need + ' 下' : '一下') + '，跟著喊</small></button><div class="fuc" id="fuc">' + '<i></i>'.repeat(L.need) + '</div></div>');
  grabState(); const b = $('#fu'); b.onclick = () => curShout(L); if (matchMedia('(hover:hover)').matches) try { b.focus({preventScroll: true}); } catch (e) {}
}
function curShout(L) {
  if (W.lock !== L || L.shout >= L.need || L.shoutT && now() - L.shoutT < (FAST ? 5 : 420)) return;
  L.shoutT = now(); L.shout++; W.lastAct = now(); hush(); fxAt(AUD + 'X58.mp3', 1, .97 + L.shout * .03);
  const p = label({obj: ME, dy: -112, cls: 'fuo', html: '<b style="font-size:' + (34 + L.shout * 8) + 'px">不居！</b>'}); setTimeout(() => unlabel(p), 900);
  pose('ok', 700); josImg('jos_sit'); wv.classList.remove('shake'); void wv.offsetWidth; wv.classList.add('shake');
  const d = $('#fuc'); if (d) d.children[L.shout - 1].className = 'on';
  if (L.shout >= L.need) curDown(L);
}
async function curDown(L) {
  const q = CH[L.n - 1].quiz[L.i], last = L.i >= 4, b = $('#fu'); if (b) b.disabled = true;
  await sleep(350); if (W.lock !== L) return; fx('w_curtain', .9); curTo(L, L.i + 1);
  await sleep(750); if (W.lock !== L) return;
  afterBox('<div class="exp"><b>為什麼？</b><p>' + esc(q.expo[q.ans]) + '</p></div>', last ? '聽聽看' : '下一題', () => last ? curEnd(L) : nextItem(L, () => curItem(L)));
  const say = id => talk('npc', lineSrc(id), lt(id), L.tent, {force: true});
  if (L.i === 0 && once('X59')) await xline('X59');
  else if (L.i === 1 && once('H23')) await talk('jo', lineSrc('H23'), lt('H23'), NPCO[0]);
  else if (L.i === 2 && once('U23')) await say('U23');
  else if (L.i === 3 && once('T24')) await say('T24');
}
async function curEnd(L) {
  L.after = false; L.wait = true; clearOpts(L); qbar(''); optBox('');
  await sleep(500); if (once('X60')) await xline('X60'); if (W.lock !== L) return;
  josImg('jos_go'); if (once('H24')) await talk('jo', lineSrc('H24'), lt('H24'), NPCO[0], {force: true}); if (W.lock !== L) return;
  if (once('K13')) await talk('xh', lineSrc('K13'), lt('K13'), null, {force: true}); if (W.lock !== L) return;
  if (!L.up) L.bonus = award('ear'); lockOk(L);
}

/* ========== 第二回第五道鎖：三個動作（從、蹤、居） ========== */
function lockOrder(L) {
  const qa = CH[L.n - 1].qa, C = SC.L4; L.total = 1; L.focus = C.focus; L.extra = [];
  const J = NPCO[0], jx = J.x, jy = J.y; J.x = C.jos[0]; J.y = C.jos[1]; place(J); L.end = () => { J.x = jx; J.y = jy; place(J); josImg('jos_stand'); };
  C.pos.forEach((g, i) => addOpt(L, {x: g[0], y: g[1], r: 32, kind: 'step', ix: i, key: GAN[i], tag: '石頭' + GAN[i], text: qa.opts[i], img: simg('o_stone'), h: C.h, labHtml: GAN[i], labDy: -(C.h + 4)}));
  L.pick = o => orderPick(L, o); L.strike = () => { const w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== qa.ans); return w.length ? pick(w) : null; };
  qbar('<span class="lab">三個動作</span><p class="wy tri3"><b>從</b><b>蹤</b><b>居</b></p><p class="q">' + esc(qa.q) + '</p>', false);
  L.verb = '就選這個'; L.hint = C.hint; L.wait = false; optBox(); skillBtn(); walkTo(C.me[0], C.me[1]);
  (async () => { if (once('X61')) await xline('X61'); if (W.lock !== L || L.wait || L.after) return; if (once('H25')) await talk('jo', lineSrc('H25'), lt('H25'), J); })();
}
async function orderPick(L, o) {
  if (L.after || L.wait || o.dim || o.cut) return; const qa = CH[L.n - 1].qa;
  if (o.ix !== qa.ans) { const blocked = shieldUp(); if (blocked) bubbleText(ME, '擋住了！'); fx('w_stone_wobble', .4); badFx2(L); dimOpt(o, qa.expo[o.ix]); if (once('H26')) talk('jo', lineSrc('H26'), lt('H26'), NPCO[0], {force: true}); return; }
  hush(); L.wait = true; fx('w_ring_done', .6); o.lab.el.classList.add('ok'); o.el.classList.add('lit'); pose('ok', 1600); L.wait = false;
  const f = (c, k, t) => '<figure><img src="' + simg(k) + '" alt=""><figcaption><b>' + c + '</b>' + t + '</figcaption></figure>';
  afterBox('<div class="tri">' + f('從', 'wh_whisper', '聽進去') + f('蹤', 'jos_step', '跟著走') + f('居', 'f_man1', '坐下來') + '</div><div class="exp"><b>為什麼（' + GAN[qa.ans] + '）說得對？</b><p>' + esc(qa.why) + '</p></div><p class="hint">' + esc(qa.say) + '</p>', '打開這道鎖', () => lockOk(L));
  if (once('H27')) await talk('jo', lineSrc('H27'), lt('H27'), NPCO[0]);
}
/* 會幕亮起來：天亮的地圖慢慢蓋上去，「福祉來降」從上面落下來 */
async function dawn() {
  recap(null); W.look = {x: 640, y: 330}; sl.style.visibility = 'hidden'; const mp = $('#wmap'), d = mp.cloneNode(); d.removeAttribute('id'); d.src = SC.mapD; d.style.opacity = 0; mp.after(d);
  await new Promise(r => { if (d.complete) r(); else { d.onload = d.onerror = r; setTimeout(r, 4000); } });
  fx('w_light', .9); d.animate([{opacity: 0}, {opacity: 1}], {duration: FAST ? 20 : 2200, fill: 'forwards'}); await sleep(1500);
const w = document.createElement('div'); w.className = 'dawnw'; w.innerHTML = [...'福祉來降'].map((c, i) => '<b style="animation-delay:' + (FAST ? 0 : i * .42) + 's">' + zc(c) + '</b>').join(''); wv.append(w);
  await sleep(1500); mp.src = SC.mapD; ambient(SC.ambD, .4); await sleep(500); d.remove(); await sleep(2600); w.remove(); W.look = null; sl.style.visibility = '';
}

/* ---------- 選職業 ---------- */
function jobCards(sel) {
  return '<div class="wpick">' + JK.map(k => ['m', 'f'].map(g => '<button data-j="' + k + '_' + g + '" class="' + (sel === k + '_' + g ? 'on' : '') + '"><img src="img/xb/j_' + k + '_' + g + '.webp" alt=""><b>' + esc(JOBS[k][g]) + '</b><small>' + JOBS[k].ic + JOBS[k].sk + '</small></button>').join('')).join('') + '</div>';
}
let JT = 0;
function jobTry(id) {
  const [k, g] = id.split('_');
  hush(); clearTimeout(JT); fx(JOBS[k].snd, .7);
  const lid = JOBS[k].say + '_' + g;
  JT = setTimeout(() => X.playFile(lineSrc(lid)), 1300);
}
function pickJob(then) {
  let sel = '';
  const d = X.ov('<h2>先選一個身分</h2><p class="mn" style="margin:0">點一下，聽聽他說什麼。每個身分都有一招，到了要緊的時候就用得上。</p>' + jobCards('') + '<div class="wsk" id="wjd">還沒選。</div><div class="row"><button class="btn" id="wjok" disabled>就是他！</button></div>');
  xline('X01', {force: true});
  d.querySelectorAll('.wpick button').forEach(b => b.onclick = () => {
    sel = b.dataset.j; const [k, g] = sel.split('_');
    d.querySelectorAll('.wpick button').forEach(x => x.classList.toggle('on', x === b));
    d.querySelector('#wjd').innerHTML = '<b>' + esc(JOBS[k][g]) + '・' + JOBS[k].ic + esc(JOBS[k].sk) + '</b>：' + esc(JOBS[k].how);
    const ok = d.querySelector('#wjok'); ok.disabled = false; ok.textContent = g === 'f' ? '就是她！' : '就是他！';
    jobTry(sel);
  });
  d.querySelector('#wjok').onclick = () => {
    if (!sel) return;
    setJob(sel); X.ovOff(); hush(); X.rec('job', W.n, {j: sel});
    pose(''); chips(); skillBtn();
    if (then) then();
  };
}
/* ---------- 換裝帳篷 ---------- */
function openDress() {
  hush();
  const sk = skin(), cur = job();
  const skins = '<div class="wpick"><button data-s="" class="' + (sk ? '' : 'on') + '"><img src="img/xb/j_' + cur + '.webp" alt=""><b>不換造型</b><small>穿職業的衣服</small></button>' +
    Object.keys(SKINS).map(k => { const s = SKINS[k], open = skinOpen(k); return '<button data-s="' + k + '" class="' + (open ? '' : 'lock') + (sk === k ? ' on' : '') + '"><img src="' + simg(s.walk) + '" alt=""><b>' + esc(s.name) + '</b><small>' + (open ? '第' + NUM[s.n - 1] + '回造型' : '打開第' + NUM[s.n - 1] + '回寶盒解鎖') + '</small></button>'; }).join('') + '</div>';
  const d = X.ov('<h2>' + esc(SC.st.dress.name) + '</h2><h3 class="ptitle">職業（能力看職業）</h3>' + jobCards(cur) + '<div class="wsk" id="wjd"><b>' + esc(jobName(jobK(), jobG())) + '・' + JOBS[jobK()].ic + esc(JOBS[jobK()].sk) + '</b>：' + esc(JOBS[jobK()].how) + '</div><h3 class="ptitle">造型（只換外表）</h3>' + skins +
    '<div class="row"><button class="btn" id="wdok">好了</button></div>');
  fx('w_paper', .4);
  d.querySelectorAll('.wpick button[data-j]').forEach(b => b.onclick = () => {
    const id = b.dataset.j, [k, g] = id.split('_');
    d.querySelectorAll('.wpick button[data-j]').forEach(x => x.classList.toggle('on', x === b));
    d.querySelector('#wjd').innerHTML = '<b>' + esc(JOBS[k][g]) + '・' + JOBS[k].ic + esc(JOBS[k].sk) + '</b>：' + esc(JOBS[k].how);
    setJob(id); X.rec('job', W.n, {j: id}); pose(''); chips(); jobTry(id);
  });
  d.querySelectorAll('.wpick button[data-s]').forEach(b => b.onclick = () => {
    const k = b.dataset.s;
    if (k && !skinOpen(k)) { b.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-6px)'}, {transform: 'translateX(6px)'}, {transform: 'translateX(0)'}], {duration: 300}); return; }
    d.querySelectorAll('.wpick button[data-s]').forEach(x => x.classList.toggle('on', x === b));
    setSkin(k); pose(''); chips();
    if (k) { hush(); const id = SKINS[k].v.pick; if (SKINS[k].pick) setTimeout(() => pose('pick', 3200), 50); X.playFile(lineSrc('X44')).then(ok => ok && X.playFile(lineSrc(id))); }
  });
  d.querySelector('#wdok').onclick = () => {
    X.ovOff();
    const st = STN.find(s => s.key === 'dress'); if (st) st.armed = false;
  };
}

/* ---------- 貼圖 ---------- */
let PTAB = 'p';
function openStickers() {
  const p = $('#wpanel'); W.panel = true; p.classList.add('on');
  const open = !!S.done[W.n];
  const render = () => {
    p.innerHTML = open ? '<div class="tabs"><button data-t="p" class="' + (PTAB === 'p' ? 'on' : '') + '">人物</button><button data-t="w" class="' + (PTAB === 'w' ? 'on' : '') + '">字卡</button></div><div class="grid">' +
      (PTAB === 'p' ? SC.stk.map((k, i) => '<button data-k="' + i + '"><img src="' + simg(k[0]) + '" alt=""><span>' + esc(k[1]) + '</span></button>') : CH[W.n - 1].verbs.map((w, i) => '<button data-w="' + i + '"><b>' + esc(w[0]) + '</b><span>' + esc(w[1]) + '</span></button>')).join('') + '</div>' : '<p class="empty">打開第' + NUM[W.n - 1] + '回的寶盒，就能用這一回的貼圖。</p>';
    p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { PTAB = b.dataset.t; render(); });
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => sendStk(SC.stk[+b.dataset.k]));
    p.querySelectorAll('[data-w]').forEach(b => b.onclick = () => sendStk(null, CH[W.n - 1].verbs[+b.dataset.w]));
  };
  render();
}
async function sendStk(k, w) {
  if (now() - W.stkAt < 2500) return;
  W.stkAt = now(); closePanel(); W.lastAct = now(); fx('w_sticker_pop', .7);
  const lb = label({obj: ME, dy: -104, cls: 'pop', html: k ? '<img src="' + simg(k[0]) + '" alt="">' : '<span class="wc">' + esc(w[0]) + '<small>' + esc(w[1]) + '</small></span>'});
  setTimeout(() => unlabel(lb), 2000);
  if (k && k[2] && !quietNow()) await talk(k[3], lineSrc(k[2]), lt(k[2]), null);
  if (Math.random() < .3 && once('X16')) xline('X16');
}
function closePanel() { W.panel = false; $('#wpanel').classList.remove('on'); }
/* ---------- 開了一道鎖 ---------- */
async function lockDone(n, li, ms) {
  const first = (S.locks[n] || 0) === li;
  if (first) S.locks[n] = li + 1;
  const got = award('k' + li, ms ? '答錯 ' + ms + ' 次以後打開' : '全部答對'), k = S.locks[n]; save(); refresh();
  if (first) { sprout(k); SPROUT.el.classList.add('grow'); setTimeout(() => SPROUT.el.classList.remove('grow'), 1600); fx('w_mile_glow', .6); }
  const full = k >= 5 && !S.done[n];
  const d = ov('<div class="leaf"><img src="' + simg('sp' + (first ? k - 1 : S.done[n] ? 6 : k)) + '" alt=""><img class="new" src="' + simg('sp' + (S.done[n] ? 6 : k)) + '" alt="幼苗長了 ' + k + ' 片葉子"></div><h2>' + (first ? '第' + NUM[k - 1] + '片葉子變綠了！' : '這道鎖又開了一次！') + '</h2>' + (got ? '<p class="gotc">' + COINSVG + ' 得到 ' + got + ' 枚金幣' + (li === 3 && sc('ear') && first ? n === 1 ? '，沒讓他湊到耳邊，再加 10 枚' : '，門簾都沒有捲上去，再加 10 枚' : '') + '</p>' : '') + '<div class="row"><button class="btn" id="ovb">' + (full ? '看看小苗' : '回到營地') + '</button></div>');
  d.querySelector('#ovb').onclick = () => { ovOff(); chips(); if (full) openChest(); };
}

/* ---------- 五片葉子長滿：結葡萄、開寶盒 ---------- */
async function openChest() {
  const n = W.n; W.cine = true;
  walkTo(566, n === 1 ? 622 : 630); await sleep(900);
  sprout(6); SPROUT.el.classList.add('grow'); fx('w_grape_pop', .9);
  await xline('X40');
  CHEST.el.querySelector('img').src = simg('o_chest_open'); fx('w_unlock', .7);
  if (!S.done[n] && KID) NET.put('b' + n, {t: '寶盒打開了'}); S.done[n] = true; save(); await sleep(500);
  if (n === 2) { recap(IMG + 'q8.webp', '天亮以後'); await xline('X62', {force: true}); await dawn(); josImg('jos_light'); await talk('jo', lineSrc('H29'), lt('H29'), NPCO[0], {force: true}); await xline('X63', {force: true}); refresh(); W.cine = false; if (X.cur === 'walk') gifts2(); return; }
  refresh(); W.cine = false;
  const d = ov('<h2>寶盒打開了</h2><div class="gifts"><figure><img src="' + simg('sp6') + '" alt=""><figcaption>第一顆葡萄</figcaption></figure><figure><img src="' + simg('jos_stand') + '" alt=""><figcaption>約書亞的衣服</figcaption></figure><figure><img src="' + simg('wh_back') + '" alt=""><figcaption>八張貼圖、六張字卡</figcaption></figure></div><p>走到換裝帳棚，就能穿上約書亞的衣服。</p><div class="row"><button class="btn" id="wearj">現在就穿上</button><button class="btn ghost" id="gont">下回分解</button></div>');
  d.querySelector('#wearj').onclick = async () => { ovOff(); setSkin('joshua'); pose(''); chips(); fx('w_paper', .5); await xline('X44'); await talk('me', lineSrc('H08'), lt('H08'), ME, {force: true}); tail(); };
  d.querySelector('#gont').onclick = () => { ovOff(); tail(); };
}
function gifts2() {
  const f = (k, t) => '<figure><img src="' + simg(k) + '" alt=""><figcaption>' + t + '</figcaption></figure>';
  const d = ov('<h2>寶盒打開了</h2><div class="gifts">' + f('sp6', '第二顆葡萄') + f('cal_stand', '迦勒的衣服') + f('cal_pot', '八張貼圖、七張字卡') + '</div><p>走到晾衣服的架子旁邊，就能穿上迦勒的衣服。</p><div class="row"><button class="btn" id="wearj">現在就穿上</button><button class="btn ghost" id="gont">看第一節</button></div>');
  d.querySelector('#wearj').onclick = async () => { ovOff(); setSkin('caleb'); pose(''); chips(); fx('w_paper', .5); await xline('X44'); await talk('me', lineSrc('C03'), lt('C03'), ME, {force: true}); tail(); };
  d.querySelector('#gont').onclick = () => { ovOff(); tail(); };
}
/* 第一節四句：讀懂的亮起來，其他的留到下一回 */
function verseCard(on, then) {
  const d = ov('<h2>第一節，你' + (on < 4 ? '讀懂一句了' : '四句都讀懂了') + '</h2><div class="v4">' + V1.map((t, i) => '<p class="' + (i < on ? 'on' : '') + '">' + zh(t) + '</p>').join('') + '</div><p>' + CH[W.n - 1].more + '先聽一遍，跟著唸。</p><div class="row"><button class="btn ghost" id="v4p">聽整節</button><button class="btn" id="v4n">下回分解</button></div>');
  d.querySelector('#v4p').onclick = () => playFile('audio/v1.mp3');
  d.querySelector('#v4n').onclick = () => { stopVoice(); then(); };
}
async function tail() {
  W.cine = true; const J = NPCO[0];
  if (W.n === 2) {
    walkTo(560, 640); await sleep(900);
    try { if (!await talk('ca', lineSrc('C04'), lt('C04'), NPCO[1], {force: true})) return; if (!await talk('jo', lineSrc('H28'), lt('H28'), J, {force: true})) return; if (!await talk('xh', lineSrc('K12'), lt('K12'), null, {force: true})) return; if (!await xline('F02', {force: true})) return; } finally { W.cine = false; }
    if (X.cur === 'walk') verseCard(4, tailEnd); return;
  }
  walkTo(735, 712); await sleep(1300);
  try {
    fx('w_paper', .3);
    if (!await xline('X43', {force: true})) return;
    if (!await talk('jo', lineSrc('H07'), lt('H07'), J, {force: true})) return;
    if (!await talk('xh', lineSrc('K03'), lt('K03'), null, {force: true})) return;
  } finally { W.cine = false; }
  if (X.cur !== 'walk') return;
  verseCard(1, tailEnd);
}
function tailEnd() {
  const N2 = W.n === 2, d = ov('<img class="art" src="' + IMG + (N2 ? 'q9.webp' : 'r3.webp') + '" alt=""><h2>下回分解</h2><p class="nx">' + (N2 ? '四十年過去，約書亞的頭髮白了。再過三天，大家就要渡過約但河，他晚上睡不著，一個人走到河邊坐下來，小聲念著一段話。他念的是什麼？欲知後事如何，且聽下回分解。' : '外面叮叮噹噹響起來，許多人捲好帳棚，背起鍋子，每個人都向約書亞招手。他的腳會不會跟上去？欲知後事如何，且聽下回分解。') + '</p><div class="row"><button class="btn" id="tw">寫一寫</button><button class="btn ghost" id="tm">回到溪邊地圖</button></div>');
  d.querySelector('#tw').onclick = () => openWrite();
  d.querySelector('#tm').onclick = () => { ovOff(); stop(); openWorld(); };
}

/* ---------- 故事屋 ---------- */
function openStory() {
  hush();
  const d = ov('<h2>故事屋</h2><div class="two"><button class="big2" id="sf"><img src="' + IMG + 'film.webp" alt=""><b>看短片</b><small>〈詩篇第一篇〉第一節，兩分半鐘</small>' + (sc('film') ? '<em>看過了 ✓</em>' : '<em>' + COINSVG + ' 10</em>') + '</button><button class="big2" id="st"><img src="' + IMG + TFILMS[W.n].poster + '" alt=""><b>看故事、讀故事</b><small>' + (W.n === 1 ? '〈差一公分〉、〈營地的晚上〉' : '〈手機又亮了〉到〈天亮以後〉') + '，' + TFILMS[W.n].len + '</small>' + (sc('tale') ? '<em>讀完了 ✓</em>' : '<em>' + COINSVG + ' 20</em>') + '</button></div><div class="row"><button class="btn ghost" id="sx">回到營地</button></div>', true);
  d.querySelector('#sx').onclick = () => { ovOff(); refresh(); };
  d.querySelector('#sf').onclick = openFilm; d.querySelector('#st').onclick = taleFilm;
}
function openFilm() {
  stopAmbient();
  const LK = NET && !window.PVIEW && window.lockedPlay;
  const d = ov('<h2>〈詩篇第一篇〉第一節</h2>' + (LK ? '<div class="scr"></div>' : '<video controls playsinline src="video/s1.mp4" poster="' + IMG + 'film.webp"></video>') + '<p class="hint" id="fh">看到最後，得到 10 枚金幣。</p><div class="row"><button class="btn ghost" id="fs">全螢幕</button><button class="btn ghost" id="fx">回故事屋</button></div>', true);
  cinema(d);
  const fin = () => { const g = award('film'); d.querySelector('#fh').textContent = g ? '看完了，得到 10 枚金幣！' : '看完了！'; };
  let v = d.querySelector('video');
  if (LK) fetch('data/ps001.json').then(r => r.json()).then(j => { const b = d.querySelector('.scr'); if (b) v = lockedPlay(b, j.mv.s1, {t: '第一節短片', end: fin}); }).catch(() => { d.querySelector('#fh').textContent = '影片沒有載入，請檢查網路，再按一次。'; });
  else { v.muted = muted; v.play().catch(() => {}); v.onended = fin; v.onerror = () => { d.querySelector('#fh').textContent = '影片沒有載入，請檢查網路，再按一次。'; }; }
  d.querySelector('#fx').onclick = () => { outFs(); if (v) v.pause(); ambient(S.done[W.n] && SC.ambD || SC.amb, .32); openStory(); };
}
/* 看故事：左邊影片，右邊文字。唸到哪一句亮哪一句，點一句就從那裡開始；也可以只讀文字 */
/* 大螢幕：影片放到最大，字幕在下面；按「打開文章」，全文排在旁邊 */
let TXON = null;
const cinema = d => {
  d.classList.add('film'); const b = d.querySelector('#fs'), o = $('#ov'); if (!b) return;
  if (!document.fullscreenEnabled || !o.requestFullscreen) { b.remove(); return; }
  b.onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else o.requestFullscreen().catch(() => b.remove()); };
};
document.addEventListener('fullscreenchange', () => { const b = $('#fs'); if (b) b.textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕'; });
const outFs = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
function taleFilm() {
  const TFILM = TFILMS[W.n], LK = NET && !window.PVIEW && window.lockedPlay && NET.mv && NET.mv[TFILM.mv];
  stopAmbient(); fx('w_paper', .4);
  const tx = TFILM.t.map(h => '<h2>' + esc(h[0]) + '</h2>' + h[1].map(p => '<p>' + p.map(c => { const w = c[1].split('~'); return '<span class="ph" data-t="' + c[0] + '">' + (w.length > 1 ? '<span class="wen">' + zh(w[1]) + '</span>' + esc(w[2]) : esc(c[1])) + '</span>'; }).join('') + '</p>').join('')).join('');
  const d = ov('<div class="tfilm"><div class="tv">' + (LK ? '<div class="scr"></div>' : '<video controls playsinline preload="metadata" src="' + TFILM.v + '" poster="' + IMG + TFILM.poster + '"><track kind="subtitles" srclang="zh-Hant" label="字幕" src="' + TFILM.sub + '"></video>') + '<p class="cap" id="cap" aria-hidden="true"></p><p class="hint" id="th">點一句，就從那一句開始唸。</p></div><div class="tx" id="tt" tabindex="0">' + tx + '</div></div><div class="row tr"><button class="btn ghost" id="tb">回故事屋</button><button class="btn ghost" id="tw2" aria-expanded="false">打開文章</button><button class="btn ghost" id="fs">全螢幕</button><button class="btn ghost" id="to">只讀文字</button><button class="btn" id="te" disabled>讀完了</button></div>', true);
  if (LK) { const q = lockedPlay(d.querySelector('.scr'), NET.mv[TFILM.mv], {t: '故事影片'}); q.insertAdjacentHTML('beforeend', '<track kind="subtitles" srclang="zh-Hant" label="字幕" src="' + TFILM.sub + '">'); const tk = q.textTracks[0], fs = () => { if (tk) tk.mode = document.fullscreenElement && document.fullscreenElement !== $('#ov') || document.webkitFullscreenElement && document.webkitFullscreenElement !== $('#ov') ? 'showing' : 'hidden'; }; fs(); document.addEventListener('fullscreenchange', fs); }
  const v = d.querySelector('video'), box = d.querySelector('#tt'), P = [...d.querySelectorAll('.ph')], T = P.map(e => +e.dataset.t), te = d.querySelector('#te'); let now = -1, cn = -1;
  cinema(d); if (TXON === null) TXON = matchMedia('(orientation:portrait)').matches;
  const cap = d.querySelector('#cap'), C = [...P.map((e, i) => [T[i], e.innerHTML.replace(/，$/, '')]), ...TFILM.song.map(x => [x[0], '<span class="wen">♪ ' + zh(x[1].replace(/~/g, '')) + '</span>'])], tw = d.querySelector('#tw2');
  const show2 = () => { d.querySelector('.tfilm').classList.toggle('read', TXON); tw.textContent = TXON ? '收起文章' : '打開文章'; tw.setAttribute('aria-expanded', TXON); if (P[now]) P[now].scrollIntoView({block: 'center'}); };
  tw.onclick = () => { TXON = !TXON; show2(); }; show2();
  v.muted = muted;
  const mark = () => {
    const t = v.currentTime + .05; let k = -1; for (let i = 0; i < T.length; i++) if (T[i] <= t) k = i;
    let j = -1; for (let i = 0; i < C.length; i++) if (C[i][0] <= t) j = i; if (j !== cn) { cn = j; cap.innerHTML = C[j] ? C[j][1] : ''; }
    if (k === now) return; if (P[now]) P[now].classList.remove('on'); now = k; const e = P[k]; if (!e) return;
    e.classList.add('on'); const r = e.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.bottom > b.bottom - 40 || r.top < b.top + 10) box.scrollTo({top: box.scrollTop + r.top - b.top - b.height * .3, behavior: 'smooth'});
  };
  const ready = () => { te.disabled = false; };
  v.ontimeupdate = mark; v.onseeked = mark;
  v.onended = () => { ready(); cap.textContent = '看完了，按「讀完了」拿金幣。'; cn = -2; d.querySelector('#th').textContent = '看完了，按「讀完了」拿金幣。'; };
  if (!LK) v.onerror = () => { d.querySelector('#th').textContent = '影片沒有載入，可以先讀旁邊的文字。'; };
  P.forEach((e, i) => { e.onclick = () => { v.currentTime = T[i]; v.play().catch(() => {}); }; });
  box.onscroll = () => { if (box.scrollTop + box.clientHeight >= box.scrollHeight - 12) ready(); };
  const quit = () => { v.pause(); outFs(); ambient(S.done[W.n] && SC.ambD || SC.amb, .32); };
  d.querySelector('#tb').onclick = () => { quit(); openStory(); };
  d.querySelector('#to').onclick = () => { quit(); tale(0); };
  te.onclick = () => { quit(); taleDone(); };
  v.play().catch(() => {});
}
function taleDone() { const g = award('tale'); ovOff(); refresh(); if (g) { fx('w_ring_done', .6); xsay('讀完了，得到 20 枚金幣！第一道鎖在' + (W.n === 1 ? '左邊的帳棚。' : '木門前面的路口。')); } }
function tale(i) {
  const TALE = TALES[W.n], t = TALE[i], end = i >= TALE.length - 1; fx('w_paper', .4);
  const p = t.p.map(x => '<p>' + x.split('~').map((s, k) => k % 2 ? '<span class="wen">' + zh(s) + '</span>' : esc(s)).join('') + '</p>').join('');
  const d = ov('<div class="tale"><img src="' + IMG + t.img + '" alt=""><div class="tx"><h2>' + esc(t.h) + '</h2>' + p + '</div></div><div class="row tr"><button class="btn ghost" id="tp">' + (i ? '上一頁' : '看故事影片') + '</button><span class="pg">' + (i + 1) + '／' + TALE.length + '</span><button class="btn" id="tn">' + (end ? '讀完了' : '下一頁') + '</button></div>', true);
  d.querySelector('#tp').onclick = () => i ? tale(i - 1) : taleFilm();
  d.querySelector('#tn').onclick = () => { if (!end) { tale(i + 1); return; } taleDone(); };
}

/* ---------- 我的金幣、寫一寫 ---------- */
const RLV = ['再練一次', '唸對了', '唸得流利', '像朗讀一樣'];
function openCoins() {
  hush();
  const COIN = COINS[W.n], go = {film: ['去看', openFilm], tale: ['去讀', taleFilm], rd: ['去唸', () => openRead()], wr: ['去寫', () => openWrite()]}, more = k => k === 'rd' && sc('rd') !== 40 || k === 'wr' && KID;
  const st = k => { const v = sc(k), c = COIN.find(x => x[0] === k); return v === true ? '<b>＋' + c[2] + '</b>' : +v ? '<b>＋' + v + '</b>' : v === 'sent' ? '<i>等老師' + (k === 'rd' ? '聽' : '看') + '</i>' : '<i>' + (k === 'rd' ? '最多 ' : '') + c[2] + '</i>'; };
  const d = ov('<h2>' + COINSVG + ' ' + coinsOf() + '／150</h2><ul class="clist">' + COIN.map(c => { const v = sc(c[0]), got = v === true || +v > 0; return '<li class="' + (got ? 'on' : '') + '"><span>' + esc(c[1]) + '</span>' + (go[c[0]] && (!v || more(c[0])) ? '<button class="btn ghost s" data-g="' + c[0] + '">' + (v ? c[0] === 'rd' ? '再唸一次' : '看看' : go[c[0]][0]) + '</button>' : '') + st(c[0]) + '</li>'; }).join('') + '</ul>' + (KID && NET.left != null ? '<p class="hint">這是這一回的金幣。你的帳號一共有 ' + NET.left + ' 枚，300 枚換一次抽獎。</p>' : '') + '<div class="row"><button class="btn" id="cx">回到營地</button></div>');
  d.querySelectorAll('[data-g]').forEach(b => b.onclick = () => go[b.dataset.g][1]());
  d.querySelector('#cx').onclick = () => { ovOff(); refresh(); };
}
const closeOv = () => { recStop(true); hush(); ovOff(); if (X.cur === 'walk') refresh(); else openWorld(); };
/* 唸一唸：聽、錄、交給老師，看老師怎麼說 */
async function openRead(n) {
  n = n || W.n; RN = n; const C = CH[n - 1];
  hush(); const x = KID && NET.rd ? NET.rd[n] : null, ch = [...C.wy.replace(/[，。]/g, '')], M = x && x.lv != null ? x.marks || [] : [];
  const say = !x ? '' : x.lv == null ? '<p class="fbk">交給老師了，等老師聽。</p>' : '<div class="fbk"><p><b>老師說：' + RLV[x.lv] + '</b>' + (x.pay ? '　' + COINSVG + ' 得到 ' + x.pay + ' 枚' : '') + '</p>' + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + (M.length ? '<p>再聽一次這幾個字：' + M.map(i => zc(ch[i] || '')).join('　') + '</p>' : '') + (x.lv < 3 ? '<p>再錄一次，唸得更好，可以補到 40 枚。</p>' : '') + '</div>';
  const d = ov('<h2>唸給老師聽</h2><div class="read' + (C.lines ? ' r3' : '') + '">' + rdHtml(n) + '</div><p class="hint">' + esc(C.say) + '</p>' + say + '<div class="row"><button class="btn ghost" id="orp">聽小沐唸</button>' + (x && x.has ? '<button class="btn ghost" id="orm">聽我唸的</button>' : '') + '<button class="btn" id="orr">錄我的聲音</button></div><div id="oro"></div><div class="row"><button class="btn ghost" id="orx">關起來</button></div>');
  d.querySelector('#orp').onclick = () => playFile(AUD + C.wa + '.mp3');
  if (d.querySelector('#orm')) d.querySelector('#orm').onclick = async e => { const b = e.target; b.disabled = true; const u = await NET.voice(n); b.disabled = false; if (u) playFile(u); else b.textContent = '聲音沒有拿到'; };
  d.querySelector('#orr').onclick = e => { stopVoice(); recGo(e.target, d.querySelector('#oro')); };
  d.querySelector('#orx').onclick = closeOv;
  if (x && x.lv != null && !x.seen) { x.seen = 1; NET.readSeen(); }
}
const LVW = ['再試一次', '過關', '更上一層'];
const WQ = {1: ['有沒有一次，你聽見一個怪怪的主意？寫下你聽見什麼，再用一個動作，寫出你怎麼回應。寫別人的時候不要寫出真名。', '我聽見……'], 2: ['大家都往同一個方向走，你卻停了下來。那時候你的腳停在哪裡？你看見什麼？先寫腳，再把事情說完。寫別人的時候不要寫出真名。', '我的腳停在……']};
function openWrite(n) {
  n = n || W.n; const wi = 'w' + n, wk = n === 1 ? 'wr' : 'wr' + n, CK = ck('wr', n);
  hush(); const w = KID && NET.W[wi] || {}, re = w.re || w.lv != null;
  const d = ov('<h2>寫一寫</h2><p class="wq2">' + WQ[n][0] + '</p>' + (re ? '<div class="fbk"><p><b>老師說：' + (w.lv != null ? LVW[w.lv] : '看過了') + '</b></p>' + (w.re ? '<p>' + esc(w.re) + '</p>' : '') + '</div>' : '') + '<textarea id="wrt" rows="7" maxlength="1200" placeholder="' + WQ[n][1] + '">' + esc(S[wk] || '') + '</textarea><p class="hint" id="wrc" role="status"></p><div class="row"><button class="btn ghost" id="wrx">先存起來</button><button class="btn green" id="wrs">' + (S.coin[CK] ? '改好了，再交一次' : '交給老師') + '</button></div>');
  const t = d.querySelector('#wrt'), h = d.querySelector('#wrc'), len = () => t.value.replace(/\s/g, '').length, c = () => { h.textContent = '寫了 ' + len() + ' 個字'; }; c();
  const put = () => { S[wk] = t.value; save(); };
  t.oninput = () => { c(); put(); };
  d.querySelector('#wrx').onclick = () => { put(); if (KID && len()) NET.draft(wi, S[wk]); closeOv(); };
  d.querySelector('#wrs').onclick = async e => {
    if (len() < 10) { h.textContent = '再多寫幾句，寫滿十個字就能交。'; return; }
    put(); const b = e.target; b.disabled = true;
    if (KID) { b.textContent = '傳送中…'; const r = await NET.write(wi, S[wk]); if (!r.ok) { b.disabled = false; b.textContent = '再交一次'; h.textContent = NET.err(r) + '你寫的字還在，不會不見。'; return; } S.coin[CK] = true; save(); }
    else if (!NET) { S.coin[CK] = S.coin[CK] || 'sent'; save(); }
    b.textContent = NET && NET.w === 't' ? '老師的帳號不用交' : '交出去了，等老師看';
  };
  if (re && !w.seen) { w.seen = 1; NET.seen(wi); }
}

/* ---------- 溪邊地圖 ---------- */
const MADE = CH.length, canGo = n => n <= MADE && (n === 1 || !!S.done[n - 1]) && !(KID && NET.open < n);
/* 現在該走哪一回：做過的往下一回，還沒打開就留在最後一回 */
const curN = () => { let n = 1; while (n < MADE && S.done[n] && canGo(n + 1)) n++; return n; };
let WNO = 0;
function openWorld(msg) {
  X.show('world'); stopAmbient();
  const n = WNO && canGo(WNO) ? WNO : curN(), k = S.locks[n] || 0, done = !!S.done[n], c = CH[n - 1]; WNO = 0; W.n = n;
  $('#wspots').innerHTML = STOPS.map(p => '<button class="sp' + (p.n <= MADE && S.done[p.n] ? ' ok' : canGo(p.n) ? ' now' : S.done[p.n - 1] ? ' next' : ' off') + (p.n === n ? ' cur' : '') + '" data-n="' + p.n + '" style="left:' + p.x + '%;top:' + p.y + '%"><b>' + (p.n <= MADE && S.done[p.n] ? '✓' : NUM[p.n - 1]) + '</b><span>' + esc(p.t) + '</span></button>').join('');
  $('#wspots').querySelectorAll('.sp').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (canGo(n)) { enter(n); return; } $('#wnote').textContent = '第' + NUM[n - 1] + '回「' + STOPS[n - 1].t + '」：' + (S.done[n - 1] ? n <= MADE ? '路亮起來了，等老師上課的時候打開。' : '路亮起來了，這一回還在準備。' : '第' + NUM[n - 2] + '回結出葡萄，這條路才會亮起來。'); });
  $('.wtx .lead').textContent = '〈詩篇第一篇〉　第' + NUM[n - 1] + '回　' + c.name; $('.wtx .hui').innerHTML = esc(c.title[0]) + '，<br>' + esc(c.title[1]) + '。';
  $('#wgo').textContent = done ? '再走進營地' : k ? '繼續，下一道是第' + NUM[k >= 5 ? 4 : k] + '道鎖' : n === 1 ? '走進營地' : '走進第' + NUM[n - 1] + '回';
  $('#wgo').onclick = () => enter(n);
  if (!msg) $('#wnote').textContent = ''; news();
}
/* 老師的回音：朗讀和寫的字 */
function news() {
  const b = $('#wnews'); if (!b || !KID) return; const L = [];
  for (const c of CH) { const n = c.n, x = NET.rd && NET.rd[n], w = NET.W['w' + n] || {}, h = n > 1 ? '第' + NUM[n - 1] + '回，' : '';
  if (x && x.lv != null && !x.seen) L.push([h + '老師聽了你唸的：' + RLV[x.lv] + (x.pay ? '，得到 ' + x.pay + ' 枚' : ''), () => openRead(n)]);
  if ((w.re || w.lv != null) && !w.seen) L.push([h + '老師看了你寫的：' + (w.lv != null ? LVW[w.lv] : '回了你一句話'), () => openWrite(n)]); }
  b.innerHTML = L.map((l, i) => '<button data-i="' + i + '"><img src="' + simg('mu_hi') + '" alt=""><span>' + esc(l[0]) + '</span><b>打開</b></button>').join('');
  b.querySelectorAll('button').forEach(q => q.onclick = () => L[+q.dataset.i][1]());
}
/* 雲端的進度合進來：哪一邊做過就算做過 */
function merge() {
  const w = NET.W, on = i => !!(w[i] && w[i].v);
  for (const c of CH) {
    const n = c.n; AUTO.forEach(k => { if (on(item(k, n))) S.coin[ck(k, n)] = true; });
    let k = 0; while (k < 5 && on('k' + n + '-' + (k + 1))) k++; S.locks[n] = Math.max(S.locks[n] || 0, k);
    if (on('b' + n)) S.done[n] = true; if (k >= 1 || on('s' + n)) S.seen['w' + n] = 1;
    const wi = w['w' + n], wk = n === 1 ? 'wr' : 'wr' + n; if (on('w' + n)) S.coin[ck('wr', n)] = true; const dr = wi && (wi.d && wi.d.t || wi.v && wi.v.t); if (dr && !S[wk]) S[wk] = dr;
  }
  const j = w.job && w.job.v; if (j && j.j && JOBS[j.j.split('_')[0]] && !(Object.values(S.wjob)[0] >= j.at)) { S.wjob = {[j.j]: j.at}; S.wskin = {[j.k || '-']: j.at}; }
  takeRead(); save();
}
const stopMsg = (h, p, b) => { X.show('world'); $('#wspots').innerHTML = ''; $('.wtx').innerHTML = '<h1>' + h + '</h1><p class="lead">' + p + '</p><div>' + b + '</div>'; };
async function boot() {
  if (!NET) { openWorld(); return; }
  if (!NET.w) { location.replace('index.html?to=stream.html#f'); return; }
  document.body.classList.toggle('tch', NET.w === 't'); X.show('world'); $('#wgo').disabled = $('#wteam').disabled = true; $('#wnote').textContent = '讀取中…';
  if (KID) {
    const r = await NET.load(); $('#wteam').hidden = true;
    if (!r.ok && r.err === 'wait' || r.ok && NET.open < 1) return stopMsg('走進溪邊', '這條路還沒有打開。老師上課的時候，會幫你們這一班打開。', '<a class="btn" href="home.html">回首頁</a>');
    if (!r.ok && r.err !== 'net' && r.err !== 'kick' && r.err !== 'idle') return stopMsg('走進溪邊', esc(NET.err(r)), '<a class="btn" href="home.html">回首頁</a>');
    if (r.ok) merge(); else { $('#wnote').textContent = '現在連不上網路，先照這台裝置的進度玩，連上以後會自己存。'; $('#wgo').disabled = $('#wteam').disabled = false; openWorld(1); return; }
    beat();
  } else { await NET.load(); if (!Object.keys(S.wjob).length) { setJob('shepherd_m'); } CH.forEach(c => { S.locks[c.n] = 5; S.done[c.n] = true; S.seen['w' + c.n] = 1; }); }
  if (NET.w === 't') { const b = $('.tbar'); CH.forEach(c => { const h = document.createElement('b'); h.className = 'tn'; h.textContent = '第' + NUM[c.n - 1] + '回'; b.append(h); [...c.lname.map((t, i) => ['①②③④⑤'[i] + ' ' + t, () => window.XB.jump(i, c.n)]), ['寶盒', () => window.XB.jump(5, c.n)], ['故事屋', () => window.XB.story(c.n)]].forEach(x => { const q = document.createElement('button'); q.className = 'btn ghost s'; q.textContent = x[0]; q.onclick = x[1]; b.append(q); }); }); }
  $('#wgo').disabled = $('#wteam').disabled = false; openWorld();
}
$('#ov').addEventListener('click', e => { if (e.target.id === 'ov' && $('#cx')) $('#cx').click(); });
/* 預覽用：跳到某一道鎖、從頭開始 */
window.XB = {
  jump(li, n) { n = n || 1; for (let i = 1; i < n; i++) { S.locks[i] = 5; S.done[i] = true; } S.locks[n] = Math.max(S.locks[n] || 0, li); S.seen['w' + n] = 1; if (!job()) setJob('shepherd_m'); if (li >= 5) S.done[n] = false; save(); enter(n, () => { if (li >= 5) openChest(); else startLock(li); }); },
  reset() { for (const k in S) delete S[k]; fill(); save(); W.placed = 0; closePanel(); openWorld(); },
  story(n) { n = n || 1; for (let i = 1; i < n; i++) S.done[i] = true; S.seen['w' + n] = 1; if (!job()) setJob('shepherd_m'); save(); enter(n, openStory); }, world() { stop(); openWorld(); },
  _: DBG ? {W, S, CH, SC: () => SC, X, STN: () => STN} : null
};
/* 兩隊搶答（team.js）要用的東西 */
window.XBX = {ov, ovOff, ovOn, show, esc, zh, simg, fx, playFile, stopVoice, stopAmbient, sndIcons, openWorld, AUD, CH, V1, WY, rdHtml, made: () => MADE};
$('#wteam').onclick = () => window.XBT && XBT.open(NET && NET.w === 't' ? lastT() : W.n);
const lastT = () => { try { return Math.min(MADE, +localStorage.getItem('xb-tn') || 1); } catch (e) { return 1; } };
sndIcons(); boot();
})();
