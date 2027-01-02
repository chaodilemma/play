/* 走進溪邊：兩隊搶答（老師投影用，孩子用嘴巴回答）。題目從這一回的五道鎖拿，不另外寫一份。
   規則：兩隊輪流派一個人答；答對長一片葉子；答錯換對方搶救；踏石那題全班一起唸，兩隊各長一片。
   同一輪裡先長滿五片的隊伍抽驚喜卡，另一隊把葉子長完，也結葡萄。人少時全班一隊，對手是說悄悄話的人。 */
(() => {
const A = window.XBX; if (!A) return;
const {ov, ovOff, esc, zh, simg, fx, playFile, stopVoice, AUD, CH, V1} = A;
const NUM = '一二三四五六七八九十', FULL = 5, FAR = 4, KEY = 'pxb-team';
const TEAM = [{t: '綠葉隊', c: 'g'}, {t: '紫果隊', c: 'p'}];
/* 驚喜卡沿用〈咻咚〉的七樣；w 是抽中的機會 */
const CARD = [['白開水一杯', 12, '清清涼涼，一口喝完！'], ['衛生紙一包', 12, '擦擦汗，下次再抽一張更好的！'], ['小餅乾', 22, '香香脆脆，一口一片！'], ['棒棒冰', 22, '冰冰涼涼，一人一支！'], ['曼陀珠一條', 15, '一顆接一顆，涼到頭頂！'], ['精美小包裹', 12, '裡面是什麼？打開才知道！'], ['麻古飲料一杯', 5, '最難抽的大獎！今天老師請喝飲料！']];
const ORDER = ['tent', 'verb', 'read', 'zy', 'quiz', 'quiz', 'tent', 'verb', 'zy', 'verb', 'zy', 'tent', 'quiz'];
/* 每一回的關卡名稱、對手 */
const TM1 = {lab: {tent: '聽悄悄話', verb: '配字柴', read: '踩踏石', zy: '踩踏石', quiz: '喊「弗」'}, foe: '說悄悄話的人', imgs: ['wh_back', 'wh_tip', 'wh_whisper'], far: '離約書亞還有 ', near: '湊到耳邊了', win: '被擋在外面了', cry: '弗', all: '擋住悄悄話', shout: '他湊到耳邊了'};
const tm = () => CH[G.n - 1].team || TM1, wyN = () => CH[G.n - 1].wy || A.WY;
let G = null, el = null, tick = 0, busy = false;
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = s => el.querySelector(s);
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} };
const old = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } };
const drop = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} };

/* ---------- 題庫 ---------- */
function bank(n) {
  const c = CH[n - 1], P = {tent: [], verb: [], zy: [], quiz: []};
  if (c.order) c.order.forEach((t, i) => { const E = c.order, m = mix(E.map((x, j) => j).filter(j => j !== i && j !== i - 1)).slice(0, 2), o = mix([i].concat(m)); P.tent.push({k: 'tent', q: i ? '「' + E[i - 1].t + '」以後，接著發生了哪一件事？' : '故事裡，最早發生的是哪一件事？', o: o.map(j => E[j].t), a: o.indexOf(i), why: t.why, ex: o.map(j => j === i ? '' : j > i ? E[j].no : '這一件更早就發生了。')}); });
  else if (c.toss) c.toss.forEach(t => P.tent.push({k: 'tent', q: t.dq || '把「' + t.nm + '」往上一拋，風吹過來，它會飛走，還是會掉下來？', o: ['會飛走', '會掉下來'], a: t.fly ? 0 : 1, why: t.why}));
  else if (c.like) c.like.forEach(t => { const w = t.opts.map((k, i) => i === 0 && t.t ? t.t : c.spot[k]), o = mix(w); P.tent.push({k: 'tent', q: '約書亞說：「' + A.lt(t.id) + '」這一句，像樹的哪裡？', o, a: o.indexOf(w[0]), why: t.why, ex: o.map(x => t.no[w.indexOf(x)]), snd: t.id}); });
  else if (c.who) c.who.forEach(t => { const o = mix(t.opts), T = t.g === 'f' ? '她' : '他'; P.tent.push({k: 'tent', q: t.nm + '說：「' + A.lt(t.id) + '」' + T + '以什麼為悅？', o, a: o.indexOf(t.opts[0]), why: t.why, ex: o.map(x => t.no[t.opts.indexOf(x)]), snd: t.id}); });
  else if (c.call) c.call.forEach(t => P.tent.push({k: 'tent', q: '有人招手說：「' + t.t + '」要跟著走，還是弗蹤？', o: ['跟著走', '弗蹤'], a: t.m ? 0 : 1, why: t.why, snd: t.id}));
  else c.tent.forEach(t => P.tent.push({k: 'tent', q: '帳棚裡有人說：「' + t.t + '」這一句是不是「謀」？', o: ['是「謀」', '不是「謀」'], a: t.m ? 0 : 1, why: t.why, snd: t.id}));
  c.verbs.filter(v => v[0] !== '謀').forEach(v => { const o = mix([v[1]].concat(mix(c.verbs.filter(x => x[0] !== v[0]).map(x => x[1])).slice(0, 2))); P.verb.push({k: 'verb', q: '「' + v[0] + '」在這一句裡是什麼意思？', o, a: o.indexOf(v[1]), why: '「' + v[0] + '」的意思是「' + v[1] + '」。', ch: v[0], s: v[2]}); });
  if (c.tip) c.zy.forEach(z => { const o = mix(z.opts); P.zy.push({k: 'zy', q: '空格的字唸「' + z.z + '」，是哪一個字？', o, a: o.indexOf(z.c), why: '', wy: '這裡是「' + z.c + '」。' + (c.tip[z.c + o.find(x => c.tip[z.c + x])] || ''), ch: z.c, s: z.s, gap: 1}); });
  else c.zy.forEach(z => { const o = mix(z.opts); P.zy.push({k: 'zy', q: '「' + z.c + '」在這一句裡怎麼唸？', o, a: o.indexOf(z.z), why: '', ch: z.c, s: z.s, hide: 1}); });
  P.zy.forEach(z => { z.why = z.wy || '「' + z.ch + '」唸「' + z.o[z.a] + '」。'; });
  c.quiz.forEach(z => P.quiz.push({k: 'quiz', q: z.q, o: z.opts, a: z.ans, why: z.expo[z.ans], ex: z.expo}));
  P.quiz.push({k: 'quiz', q: c.qa.q, o: c.qa.opts, a: c.qa.ans, why: c.qa.why, ex: c.qa.expo});
  for (const k in P) P[k] = mix(P[k]);
  /* 兩隊同一輪要一樣難：三個選項的題目先出，四個選項的留到後面，最後那題最長 */
  P.quiz.sort((x, y) => (x.o.length - y.o.length) || (x.q.length - y.q.length));
  return P;
}
const wline = q => { const c = CH[G.n - 1]; return c.lines ? q.s != null ? c.lines[q.s][0] : c.lines.find(x => x[0].includes(q.ch))[0] : A.WY; };
const line = q => q.gap ? '<p class="tw"><span class="zs">' + [...wline(q)].map(x => x === q.ch ? '<span class="gapc"></span>' : zh(x)).join('') + '</span></p>' : '<p class="tw">' + zh(wline(q), x => ({now: q.ch.includes(x), hide: q.hide && x === q.ch})) + '</p>';

/* ---------- 開場：幾個人、怎麼分 ---------- */
function open(n) {
  if (!el) { el = document.createElement('section'); el.className = 'screen'; el.id = 'team'; document.body.insertBefore(el, document.getElementById('ov')); el.addEventListener('click', click); }
  A.stopAmbient(); A.show('team'); setup(n || 1);
}
function setup(n) {
  clearInterval(tick); const was = old(); let m = was && was.kids ? was.kids.length : 8;
  G = null; let mode = m < 4 ? 'all' : 'duel';
  el.innerHTML = '<div class="bar"><button class="ib" data-a="out" aria-label="回到溪邊地圖"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>第' + NUM[n - 1] + '回　搶答</h1><button class="ib snd" aria-label="聲音"></button></div>' +
    '<div class="tset">' + (A.made() > 1 && (!window.XNET || window.XNET.w === 't') ? '<div class="tcs">' + CH.map(c => '<button data-r="' + c.n + '" aria-pressed="' + (c.n === n) + '">第' + NUM[c.n - 1] + '回</button>').join('') + '</div>' : '') + '<h2>今天幾個人？</h2><div id="tcl"></div><div class="cnt"><button class="btn ghost" data-a="less" aria-label="少一個">－</button><b id="tn">' + m + '</b><button class="btn ghost" data-a="more" aria-label="多一個">＋</button></div>' +
    '<div class="tm2"><button data-m="duel"><b>兩隊輪流</b><span>輪流派人答，答錯換對方搶救</span></button><button data-m="all"><b>全班一隊</b><span>' + (n === 1 ? '一起擋住說悄悄話的人' : n === 2 ? '一起站穩，別被人潮推走' : CH[n - 1].team && CH[n - 1].team.sub || '一起陪月亮到天亮') + '</span></button></div>' +
    '<details><summary>想照名字點人，在這裡打上名字</summary><textarea id="tnm" rows="4" placeholder="一行一個名字"></textarea><p>名字只留在這台電腦，關掉視窗就不見。沒有打名字，就用號碼叫人。</p></details>' +
    '<div class="row">' + (was && was.kids ? '<button class="btn ghost" data-a="resume">接著上一場</button>' : '') + '<button class="btn" data-a="split">開始分隊</button></div></div>';
  el._set = {n, get m() { return m; }, set m(v) { m = Math.max(1, Math.min(20, v)); $('#tn').textContent = m; if (m < 2) pick('all'); }, get mode() { return mode; }};
  const pick = v => { mode = v; el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === v)); };
  el._pick = pick; pick(mode); A.sndIcons(); roster();
}
/* 老師登入時，直接點班級、勾今天到的孩子；一班一班的名單從後台來 */
const NET = window.XNET && window.XNET.w === 't' ? window.XNET : null; let CLS = null;
async function roster() {
  if (!NET) return; const bx = $('#tcl'); CLS = CLS || await NET.roster(); if (!bx.isConnected) return; if (!CLS || !CLS.length) { bx.innerHTML = '<p class="hint">後台還沒有分好組的孩子，先用人數分隊。</p>'; return; }
  const last = +sessionStorage.getItem('pxb-cls') || 0; let c = CLS.find(x => x.id === last) || (CLS.length === 1 ? CLS[0] : null);
  const draw = () => {
    bx.innerHTML = '<div class="tcs">' + CLS.map(x => '<button data-cl="' + x.id + '" aria-pressed="' + (x === c) + '">' + esc(x.name) + '</button>').join('') + '<button data-cl="0" aria-pressed="' + !c + '">只算人數</button></div>' + (c ? '<div class="tks">' + c.kids.map((k, i) => '<label><input type="checkbox" checked data-kid="' + i + '">' + esc(k) + '</label>').join('') + '</div><p class="hint" id="thw"></p>' : '');
    el.querySelector('.cnt').hidden = el.querySelector('.tset details').hidden = !!c; el.querySelector('.tset h2').textContent = c ? '今天誰到了？' : '今天幾個人？';
    const n = () => { if (!c) return; const m = bx.querySelectorAll('[data-kid]:checked').length; $('#thw').textContent = '勾了 ' + m + ' 個人'; if (m && m < 4) el._pick('all'); else if (m >= 4) el._pick('duel'); }; n();
    bx.querySelectorAll('[data-kid]').forEach(b => b.onchange = n);
    bx.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { c = CLS.find(x => x.id === +b.dataset.cl) || null; try { sessionStorage.setItem('pxb-cls', c ? c.id : 0); } catch (e) {} draw(); });
  };
  draw(); el._kids = () => c ? [...bx.querySelectorAll('[data-kid]:checked')].map(b => c.kids[+b.dataset.kid]) : null; el._cls = () => c ? c.id : 0;
}
function split(redo) {
  const s = el._set; let kids, cls = redo ? G.cls : 0; if (!redo && el._kids && el._kids()) { kids = el._kids(); cls = el._cls(); if (!kids.length) { $('#thw').textContent = '先勾今天到的孩子。'; return; } }
  if (redo) kids = G.kids; else if (!kids) {
    const nm = ($('#tnm').value || '').split(/[\n、，,]+/).map(x => x.trim()).filter(Boolean).slice(0, 20);
    kids = nm.length ? nm : Array.from({length: s.m}, (_, i) => (i + 1) + '號');
  }
  const mode = redo ? G.mode : kids.length < 2 ? 'all' : s.mode, r = mix(kids), h = Math.ceil(r.length / 2);
  G = {n: redo ? G.n : s.n, cls, mode, kids, T: (mode === 'all' ? [r] : [r.slice(0, h), r.slice(h)]).map(k => ({kids: k, leaf: 0, i: 0, grape: false, card: ''})), r: -1, turns: [], no: 0, far: FAR, P: null, first: mix([0, 1])[0]};
  if (mode === 'all') G.first = 0;
  fx('w_paper', .5);
  const col = (i, name) => '<div class="tcol ' + TEAM[i].c + '"><h3>' + name + '</h3><p>' + G.T[i].kids.map(k => '<span>' + esc(k) + '</span>').join('') + '</p></div>';
  const d = ov(mode === 'all' ? '<h2>全班一隊</h2><div class="tspl one">' + col(0, '全班') + '</div><p>' + (tm().open || '他在四步以外，等你們答錯。') + '長滿五片葉子，' + (tm().end || (G.n === 1 ? '就把他擋在外面了' : '他就自己走了')) + '。</p><div class="row"><button class="btn" id="tgo">開始</button></div>' :
    '<h2>分好隊了</h2><div class="tspl">' + col(0, TEAM[0].t) + col(1, TEAM[1].t) + '</div><p>' + TEAM[G.first].t + '先答。答對長一片葉子，答錯換對方搶救。</p><div class="row"><button class="btn ghost" id="tre">重新分隊</button><button class="btn" id="tgo">開始</button></div>', true);
  if (d.querySelector('#tre')) d.querySelector('#tre').onclick = () => split(true);
  d.querySelector('#tgo').onclick = () => { ovOff(); G.P = bank(G.n); frame(); next(); };
}

/* ---------- 畫面 ---------- */
const nm = i => G.mode === 'all' ? '全班' : TEAM[i].t;
function frame() {
  const side = i => '<aside class="tteam ' + TEAM[i].c + '" id="tt' + i + '"><h2>' + nm(i) + '</h2><img alt=""><p class="lf"></p><p class="who"></p></aside>';
  el.innerHTML = '<div class="bar"><button class="ib" data-a="out" aria-label="離開搶答"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>第' + NUM[G.n - 1] + '回　' + (G.mode === 'all' ? tm().all : '兩隊搶答') + '</h1><button class="btn ghost s" data-a="stop">提早結束</button><button class="ib snd" aria-label="聲音"></button></div>' +
    '<div class="tgame">' + side(0) + '<main class="tq" id="tq"></main>' + (G.mode === 'all' ? '<aside class="tteam w" id="tt1"><h2>' + tm().foe + '</h2><img alt=""><p class="lf"></p><p class="who"></p></aside>' : side(1)) + '</div>';
  A.sndIcons(); paint();
}
function paint(grow) {
  G.T.forEach((t, i) => {
    const p = $('#tt' + i), im = p.querySelector('img'); im.src = simg('sp' + (t.grape ? 6 : t.leaf)); im.alt = nm(i) + '的小苗，長了' + t.leaf + '片葉子';
    p.querySelector('.lf').textContent = t.grape ? '結出葡萄了' : t.leaf + '／' + FULL + ' 片葉子';
    p.classList.toggle('now', !!(G.q && G.turn === i)); p.querySelector('.who').textContent = G.q && G.turn === i && !G.q.all ? (G.who || '') : '';
    if (grow === i || grow === 'both') { im.classList.remove('gw'); void im.offsetWidth; im.classList.add('gw'); }
  });
  if (G.mode === 'all') { const p = $('#tt1'); p.querySelector('img').src = simg(tm().imgs[G.far >= FAR || G.T[0].grape ? 0 : G.far > 1 ? 1 : 2]); p.querySelector('img').alt = tm().foe; p.querySelector('.lf').textContent = G.T[0].grape ? tm().win : G.far ? tm().far + G.far + (tm().u || ' 步') : tm().near; p.querySelector('.who').innerHTML = '<i class="stp">' + '●'.repeat(FAR - G.far) + '○'.repeat(G.far) + '</i>'; }
}
const caller = i => { const t = G.T[i], k = t.kids[t.i % t.kids.length]; t.i++; return k; };
const live = () => G.T.map((t, i) => i).filter(i => !G.T[i].grape);

/* ---------- 出題 ---------- */
/* 一輪：兩隊各答一題，都答完才結算；已經結葡萄的那一隊不再答，留著給提示 */
function next() {
  clearInterval(tick); busy = false; stopVoice();
  if (!G.turns || !G.turns.length) {
    if (harvest()) return;
    const L = (G.mode === 'all' ? [0] : [G.first, 1 - G.first]).filter(i => !G.T[i].grape); G.r++;
    if (!L.length || !ORDER[G.r]) return finish();
    G.turns = ORDER[G.r] === 'read' ? [-1] : L;
  }
  const i = G.turns.shift(), k = ORDER[G.r];
  G.turn = i; G.off = []; G.steal = G.help = false;
  if (i < 0) { G.q = {all: 1}; keep(); paint(); return readAll(); }
  G.q = G.P[k].shift(); if (!G.q) return finish();
  G.no++; G.who = caller(i); keep(); paint(); ask(true);
}
function head(t) { return '<p class="tag"><b>第' + G.no + '題　' + tm().lab[G.q.k] + '</b><span class="' + (TEAM[G.turn] || TEAM[0]).c + '">' + t + '</span></p>'; }
function ask(first) {
  const q = G.q, b = $('#tq');
  const t = G.steal ? nm(G.turn) + '搶救：' + esc(G.who) : G.help ? '全隊商量，再答一次' : nm(G.turn) + '：' + esc(G.who);
  b.innerHTML = head(t) + (q.k === 'verb' || q.k === 'zy' ? line(q) : '') + '<h2 class="qq">' + esc(q.q) + '</h2><div class="oo ' + (q.k === 'zy' ? 'zy' : '') + ' n' + q.o.length + '">' + q.o.map((x, i) => '<button data-o="' + i + '"' + (G.off.includes(i) ? ' class="no" disabled' : '') + '><i>' + (i + 1) + '</i><span>' + esc(x) + '</span></button>').join('') + '</div><div class="tb">' + (q.snd ? '<button class="btn ghost" data-a="hear">再聽一次</button>' : '') + '<button class="btn ghost" data-a="ten">倒數十秒</button></div>';
  if (first && q.snd) playFile(AUD + q.snd + '.mp3');
}
function grow(i, by) { const t = G.T[i]; if (t.grape) return; t.leaf = Math.min(FULL, t.leaf + by); }
function pickO(o) {
  if (busy || !G.q || G.q.all) return; const q = G.q; if (G.off.includes(o)) return;
  clearInterval(tick); stopVoice();
  if (o === q.a) return right();
  fx('w_fail', .5); G.off.push(o);
  if (G.mode === 'all') { closer(); if (G.off.length < 2 && q.o.length > 2) { G.help = true; paint(); ask(); note(q.ex ? q.ex[o] : ''); return; } paint(); return tell('答案：' + q.o[q.a], q.why, null); }
  const other = 1 - G.turn;
  if (G.steal || G.help) { return tell('答案：' + q.o[q.a], q.why, null); }
  if (G.T[other].grape) { G.help = true; paint(); if (q.o.length === 2) return tell('答案：' + q.o[q.a], q.why, null); ask(); note(nm(other) + '已經結葡萄了，請他們給一個提示。'); return; }
  G.steal = true; G.turn = other; G.who = caller(other); paint();
  /* 只有兩個選項的題目，答案已經看得出來，搶救的隊伍要說出理由 */
  if (q.o.length === 2) {
    busy = true; $('#tq').innerHTML = head(nm(other) + '搶救：' + esc(G.who)) + '<h2 class="qq">' + esc(q.q) + '</h2><p class="ans">答案：' + esc(q.o[q.a]) + '</p><p class="sayw">為什麼？說得通，這片葉子就歸你們。</p><div class="tb"><button class="btn green" data-a="okw">說得通</button><button class="btn ghost" data-a="now">還沒說清楚</button></div>'; return;
  }
  ask(); note(q.ex ? q.ex[o] : '');
}
function note(t) { if (!t) return; const p = document.createElement('p'); p.className = 'nt'; p.textContent = t; $('#tq').insertBefore(p, $('.oo')); }
function closer() { G.far = Math.max(0, G.far - 1); if (!G.far) { fx('w_tension', .5); G.ear = G.T[0].leaf ? 2 : 1; G.T[0].leaf = Math.max(0, G.T[0].leaf - 1); } }
function right() {
  grow(G.turn, 1); if (G.mode === 'all') G.far = Math.min(FAR, G.far + 1);
  fx('w_ring_done', .7); setTimeout(() => fx('w_mile_glow', .5), 260); paint(G.turn);
  tell(G.steal ? nm(G.turn) + '搶救成功！' : '答對了！', G.q.why, G.turn);
}
function tell(h, why, won) {
  busy = true; const ear = G.ear; G.ear = false;
  $('#tq').innerHTML = '<p class="tag"><b>第' + G.no + '題　' + tm().lab[G.q.k] + '</b></p><h2 class="qq ' + (won === null ? 'x' : 'v') + '">' + esc(h) + '</h2>' + (G.q.k === 'verb' || G.q.k === 'zy' ? '<p class="tw">' + zh(wline(G.q), x => ({now: G.q.ch.includes(x)})) + '</p>' : '<p class="aq">' + esc(G.q.q) + (won === null ? '' : '<br><b>' + esc(G.q.o[G.q.a]) + '</b>') + '</p>') + '<p class="why">' + esc(why) + '</p>' + (won === null ? '' : '<p class="got">' + nm(won) + '長出一片葉子</p>') + (ear ? '<p class="got x">' + tm().shout + (ear > 1 ? '，掉一片葉子' : '') + '。大家喊一聲「' + tm().cry + '」，' + (tm().back || (G.n === 1 ? '把他趕回去' : '站穩自己的腳')) + '！</p>' : '') + '<div class="tb"><button class="btn" data-a="next">下一題</button></div>';
  if (ear) G.far = FAR;
}
function readAll() {
  busy = true;
  $('#tq').innerHTML = '<p class="tag"><b>' + (tm().read || '踩踏石') + '</b><span class="a">全班一起唸</span></p><h2 class="qq">先聽一遍，再一起大聲唸。</h2><p class="tw big' + ((CH[G.n - 1].lines || []).length > 3 ? ' r5' : '') + '">' + (CH[G.n - 1].lines ? CH[G.n - 1].lines.map(x => zh(x[0])).join('<br>') : zh(A.WY)) + '</p><p class="why">' + esc(CH[G.n - 1].say) + '</p><div class="tb"><button class="btn ghost" data-a="hearv">再聽一次</button><button class="btn" data-a="readok">唸好了，' + (G.mode === 'all' ? '長一片葉子' : '兩隊各長一片葉子') + '</button></div>';
  playFile(AUD + CH[G.n - 1].wa + '.mp3');
}
/* 一輪結束：長滿五片的結葡萄；第一次有隊伍長滿，那一輪長滿的都抽卡 */
function harvest() {
  const F = G.T.map((t, i) => i).filter(i => G.T[i].leaf >= FULL && !G.T[i].grape); if (!F.length) return false;
  const lead = !G.T.some(t => t.grape); F.forEach(i => { G.T[i].grape = true; }); G.q = null; keep(); paint(F.length > 1 ? 'both' : F[0]);
  fx('w_grape_pop', .9); busy = true;
  $('#tq').innerHTML = '<h2 class="qq v">' + F.map(nm).join('和') + '結出葡萄了！</h2><p class="why">' + (lead ? (F.length > 1 ? '兩隊同一輪長滿葉子，都能抽一張驚喜卡。' : G.mode === 'all' ? tm().win + '，全班抽一張驚喜卡。' : '先長滿五片葉子，抽一張驚喜卡。') : '五片葉子都長滿了，兩隊都有葡萄。') + '</p><div class="tb"><button class="btn" data-a="' + (lead ? 'cards' : 'next') + '">' + (lead ? '抽驚喜卡' : '繼續') + '</button></div>';
  if (lead) G.draw = F.slice(); playFile(AUD + 'X40.mp3'); keep(); return true;
}
function cards() {
  const i = G.draw[0]; if (i === undefined) { G.draw = null; keep(); next(); return; }
  let open = false;
  $('#tq').innerHTML = '<h2 class="qq">' + nm(i) + '，派一個人選一張</h2><div class="deck">' + CARD.map((_, k) => '<button class="cd" data-c="' + k + '" aria-label="第' + (k + 1) + '張卡"><img src="' + simg('o_chest') + '" alt=""><b>' + (k + 1) + '</b></button>').join('') + '</div><p class="why" id="cr">抽到的獎品，全隊每人一份。</p><div class="tb"></div>';
  $('.deck').onclick = e => {
    const b = e.target.closest('.cd'); if (!b || open) return; open = true; fx('w_drums', .5);
    let r = Math.random() * CARD.reduce((a, c) => a + c[1], 0), c = CARD[0]; for (const x of CARD) { r -= x[1]; if (r < 0) { c = x; break; } }
    setTimeout(() => { b.classList.add('on'); b.innerHTML = '<strong>' + esc(c[0]) + '</strong>'; el.querySelectorAll('.cd:not(.on)').forEach(x => x.classList.add('off')); fx('w_unlock', .8); G.T[i].card = c[0]; G.draw.shift(); keep(); $('#cr').textContent = c[0] + '。' + c[2]; $('.tb').innerHTML = '<button class="btn" data-a="cards">' + (G.draw.length ? '換' + nm(G.draw[0]) + '抽' : live().length ? '幫' + nm(live()[0]) + '把葉子長完' : '看今天的收成') + '</button>'; }, 700);
  };
}
function finish() {
  const vs = CH[G.n - 1].vs;
  G.q = null; paint(); busy = true; fx('w_drums', .4);
  $('#tq').innerHTML = '<h2 class="qq v">今天的收成</h2><div class="res">' + G.T.map((t, i) => '<p class="' + TEAM[i].c + '"><b>' + nm(i) + '</b>' + (t.grape ? '一顆葡萄' : t.leaf + ' 片葉子') + (t.card ? '，抽到' + esc(t.card) : '') + '</p>').join('') + '</div><p class="why">' + (vs ? vs.lead + vs.done : '第一節四句，跟老師唸一遍。' + (G.n === 1 ? '亮起來的那一句，是今天讀懂的。' : '四句都亮起來，第一節讀完了。')) + '</p><div class="v4">' + (vs ? vs.V : V1).map((t, i) => '<p class="' + (i < (G.n === 1 ? 1 : 9) ? 'on' : '') + '">' + zh(t) + '</p>').join('') + '</div><p class="hint" id="tsv" role="status"></p><div class="tb"><button class="btn ghost" data-a="hear1">聽整節</button><button class="btn ghost" data-a="again">再玩一場</button><button class="btn" data-a="out">回到溪邊地圖</button></div>';
  drop(); if (G.no) record();
}
/* 課堂紀錄存到老師的帳號，後台看得到、可以刪 */
async function record() {
  if (!NET) return; const v = {mode: G.mode, no: G.no, T: G.T.map((t, i) => ({t: nm(i), kids: t.kids, leaf: t.leaf, grape: t.grape ? 1 : 0, card: t.card}))}, p = $('#tsv');
  const go = async () => { p.textContent = '課堂紀錄存檔中…'; const r = await NET.duel(G.cls || 0, G.n, v); if (!p.isConnected) return; if (r.ok) p.textContent = '課堂紀錄存好了，在老師後台的「走進溪邊」。'; else { p.innerHTML = '課堂紀錄還沒存到。<button class="lnk">再存一次</button>'; p.querySelector('button').onclick = go; } }; go();
}
function ten() { clearInterval(tick); let n = 10; const b = $('[data-a=ten]'); if (!b) return; b.textContent = '還有 10 秒'; tick = setInterval(() => { n--; const c = $('[data-a=ten]'); if (!c) { clearInterval(tick); return; } fx('w_tick', n < 4 ? .8 : .4); c.textContent = n ? '還有 ' + n + ' 秒' : '時間到，請說答案'; if (!n) { clearInterval(tick); fx('w_shield_clang', .5); } }, 1000); }

/* ---------- 按鈕 ---------- */
const DO = {
  out() { clearInterval(tick); stopVoice(); A.openWorld(); },
  less() { el._set.m--; }, more() { el._set.m++; }, split() { split(); },
  resume() { G = old(); frame(); if (G.draw && G.draw.length) return cards(); if (G.q && G.q.all) return readAll(); if (G.q) { busy = false; G.off = []; G.steal = G.help = false; return ask(); } next(); },
  hear() { playFile(AUD + G.q.snd + '.mp3'); }, hearv() { playFile(AUD + CH[G.n - 1].wa + '.mp3'); }, hear1() { const vs = CH[G.n - 1].vs; playFile(vs ? vs.a : 'audio/v1.mp3'); }, ten,
  okw() { right(); }, now() { tell('答案：' + G.q.o[G.q.a], G.q.why, null); },
  next() { next(); }, cards() { cards(); }, readok() { stopVoice(); G.T.forEach((t, i) => grow(i, 1)); fx('w_ring_done', .7); paint('both'); next(); },
  again() { setup(G.n); },
  stop() { const d = ov('<h2>要結束這一場嗎？</h2><p>葉子會照現在的樣子算。</p><div class="row"><button class="btn ghost" id="tno">繼續玩</button><button class="btn" id="tyes">結束，看收成</button></div>'); d.querySelector('#tno').onclick = ovOff; d.querySelector('#tyes').onclick = () => { ovOff(); clearInterval(tick); stopVoice(); finish(); }; }
};
function click(e) {
  const rr = e.target.closest('[data-r]'); if (rr) { try { localStorage.setItem('xb-tn', rr.dataset.r); } catch (x) { } setup(+rr.dataset.r); return; }
  const m = e.target.closest('[data-m]'); if (m) { el._pick(m.dataset.m); return; }
  const o = e.target.closest('[data-o]'); if (o) { pickO(+o.dataset.o); return; }
  const a = e.target.closest('[data-a]'); if (a && DO[a.dataset.a]) DO[a.dataset.a]();
}
/* 老師用鍵盤或簡報筆也可以：1～4 選答案，Enter 或 PageDown 下一題 */
document.addEventListener('keydown', e => {
  if (!el || !el.classList.contains('on') || A.ovOn() || /TEXTAREA|INPUT/.test(e.target.tagName)) return;
  if (/^[1-4]$/.test(e.key)) { const b = el.querySelector('[data-o="' + (e.key - 1) + '"]:not([disabled])'); if (b) b.click(); }
  else if (e.key === 'PageDown') { const b = el.querySelector('.tb .btn:not(.ghost)'); if (b) { e.preventDefault(); b.click(); } }
});
window.XBT = {open, get G() { return G; }};
})();
