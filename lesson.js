/* 一篇：先選「看全篇」或一節。登入的人點了就進線上講義；沒登入的人（和還沒做線上講義的篇）進試讀頁 */
(async () => {
  const M = $("#main"), Q = new URLSearchParams(location.search), id = Q.get("id") || "ps001", s = await site(), info = s.lessons.find(l => l.id === id), N = "一二三四五六七八九十", GO = ["喊「弗」，停住她的腳", "推太陽，唸到天黑", "種一棵樹，找到水", "把糠吹走", "找出沒有根的假樹", "走一條沒有人看見的路"];
  header(who() ? [["home.html#find", "選別篇"]] : [["index.html", "回大門"]]); footer("經文：《委辦譯本》、《和合本》"); beat();
  if (info && LOCKED(id)) return lockedPage(M, s, info);
  let L; try { if (!info) throw 0; L = await getJSON(`data/${id}.json`); } catch (e) { M.innerHTML = '<div class="w sec"><h1>這一篇還沒做好</h1><p style="margin:10px 0 20px">回去選別篇。</p><a class="b" href="' + (who() ? "home.html#find" : "index.html") + '">回去</a></div>'; return; }
  const V = vids(await pub(), id, L), inn = info.learn && who(), url = n => inn ? `learn.html?id=${id}&s=${n}` : `lesson.html?id=${id}&v=${n}`, r = Q.get("v");
  document.title = `${L.title}　${L.sub}｜Play經典！生活實驗室`;
  if (L.fold) return foldPage(M, L, id, inn); if (L.one) return onePage(M, L, id, inn);
  const F = Object.fromEntries(L.films.map(f => [f.id, f])), im = (src, y) => `<span class="im"><img src="${src}" alt="">${y ? `<span class="pl">${PLAY}</span>` : ""}</span>`;

  /* 試讀頁 */
  if (r != null && !inn) {
    const n = Math.min(Math.max(+r || 0, 0), L.verses.length), v = L.verses[n - 1], k = n ? "s" + n : "full", f = vid(V, k), a = new Audio(n ? v.audio : L.song.src); a.preload = "none"; document.body.append(a);
    M.innerHTML = `<section class="night"><div class="w" style="padding-top:20px"><p><a href="lesson.html?id=${id}" style="color:var(--gold)">選別${L.unit}</a></p><h1 style="font-size:28px">${n ? `第${N[n - 1]}${L.unit}：${esc(v.t)}` : `${esc(L.title)}：${esc(L.sub)}`}</h1></div><div id="stg"></div></section><div class="w sec" id="rd"></div><div class="w sec"><div class="ask" style="flex-wrap:wrap"><img src="img/mu2.png" alt="小沐"><div style="flex:1 1 300px"><h2 style="font-size:23px">${who() ? "這一篇還沒有線上講義" : "登入以後，看完就能接著寫"}</h2><p>${who() ? "先讀原文、聽歌。" : "每一節都有讀懂、閱讀思考、寫作和默想。"}</p></div>${who() ? "" : '<a class="b" href="index.html">登入</a>'}${n < L.verses.length ? `<a class="b line" href="lesson.html?id=${id}&v=${n + 1}">讀第${N[n]}${L.unit}</a>` : ""}</div></div>`;
    stage($("#stg"), { img: n ? v.img : L.cover, ...f, t: n ? v.t : L.sub, k, lesson: id, audio: a, hear: n ? "聽這一節" : "聽整首歌", cap: n ? v.r.join("<br>") : "", lines: n ? null : L.song.lines, onEnd: () => f.y && $("#rd").scrollIntoView() });
    if (n) { const c = document.createElement("div"); c.className = "card"; c.innerHTML = "<div></div>"; $("#rd").append(c); verse(c.firstChild, v, a, true); }
    else { const c = document.createElement("div"); $("#rd").append(c); song(c, L.song, a); const d = document.createElement("div"); d.className = "card"; d.style.marginTop = "24px"; d.innerHTML = `<h2 style="margin-bottom:10px">原文</h2>${L.verses.map((v, i) => `<div style="display:flex;gap:16px;margin-top:12px"><span class="sm mut" style="flex:none;padding-top:10px">第${N[i]}${L.unit}</span><div class="kai" style="font-size:27px">${v.r.map(x => `<div>${esc(x)}</div>`).join("")}</div></div>`).join("")}`; $("#rd").append(d); }
    return;
  }

  /* 選全篇或一節 */
  const full = vid(V, "full"), shorts = L.films.filter(f => f.v && ytId(V[f.id]));
  M.innerHTML = `<section class="night"><div class="w pk1"><h1>${esc(L.title)}，<span class="nb">今天想怎麼看？</span></h1><p class="sub">${esc(L.sub)}</p>
<a class="all" href="${url(0)}">${im(L.cover, true)}<span><b>看全篇</b><span>${full.y ? `${esc(F.full.d.split("，").pop())}，一次看完整首詩。` : "把整首詩從頭聽到尾。"}${inn ? `${full.y ? "看" : "聽"}完唸一遍，再比一比兩種人。` : "還有整首歌和原文。"}</span><span class="pg" data-p="0"></span></span></a></div></section>
<section class="w sec" id="read" style="padding-top:28px"><h2>選一${L.unit}來玩</h2><div class="vz">${L.verses.map((v, i) => `<div class="vc${i ? " lk" : ""}" data-vc="${i + 1}"><a href="play.html?id=${id}&s=${i + 1}">${im(v.img, true)}<span><b><small>第${N[i]}${L.unit}<em data-l="${i + 1}"></em></small><span class="op1">${esc(v.t)}</span><span class="hk">${esc(v.hk || "")}</span></b><span class="mut op1">${esc(GO[i] || "")}</span><span class="mut hk">拿到第${N[i - 1] || ""}${L.unit}的星，門就會開。</span></span></a><a class="mo" href="${url(i + 1)}">${inn ? "想多學一點" : "讀原文和白話"}<span class="pg" data-p="${i + 1}"></span></a></div>`).join("")}</div><div class="tb" style="margin-top:28px"><canvas id="tc" width="300" height="300" aria-hidden="true"></canvas><div><h2>我的樹</h2><p id="tt">玩一節，樹就長大一點。回答一題，就多一片葉子。</p></div><div class="btns"><a class="b line" href="play.html?id=${id}&s=t">看我的樹</a><a class="b line" id="cw" href="play.html?id=${id}&s=c" hidden>班上的樹</a></div></div></section>
<section class="w sec" id="more" hidden><h2>六節做完，再來挑戰</h2><div class="xt"></div></section>
${info.learn && !who() ? '<section class="w sec"><div class="ask" style="flex-wrap:wrap"><img src="img/mu2.png" alt="小沐"><div style="flex:1 1 300px"><h2 style="font-size:23px">登入以後，看完就能接著寫</h2><p>還有題組、作文和測驗十題，做到哪裡會替你記住。</p></div><a class="b" href="index.html">登入</a></div></section>' : ""}
<section class="w sec" id="films" ${shorts.length ? "" : "hidden"}><h2>一分鐘短片</h2><div class="films">${shorts.map(f => `<button data-f="${f.id}"><img src="${f.img}" alt="" loading="lazy"><b>${esc(f.t)}</b></button>`).join("")}</div></section>
<section class="w" id="hand" hidden style="padding-top:40px"><div class="btns" style="align-items:center"><span class="mut">想印在紙上寫：</span></div></section>
<section class="w" id="tz"></section>`; wordIn(M, id);
  $$("[data-f]").forEach(b => b.onclick = () => { const f = F[b.dataset.f]; let d = $("#dv"); if (!d) { d = document.createElement("dialog"); d.id = "dv"; document.body.append(d); } d.innerHTML = `<div class="scr v"><iframe src="${ytSrc(ytId(V[f.id]))}" title="${esc(f.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><form method="dialog"><button class="b">關掉</button></form>`; d.onclose = () => d.innerHTML = ""; d.showModal(); });
  /* 我的樹 */
  await Tree.load(id); { const c = $("#tc").getContext("2d"), n = L.verses.filter((_, i) => Tree.played(i + 1)).length, K = Tree.leaves(), w = Tree.wait(); drawTree(c, 150, 288, .82, { g: n ? .62 + n / 6 * .38 : .24, L: K.slice(-60), fr: w === 0 ? 8 : 0, st: n || Object.keys(Tree.G).length ? Tree.stars() : null }); if (n) $("#tt").textContent = `玩過 ${n} 節，掛了 ${K.length} 片葉子，亮了 ${Tree.stars().filter(Boolean).length} 顆星。${w ? `再等 ${w} 天就會結果。` : w === 0 ? "果子熟了，去看看。" : ""}`; $$("[data-vc]").forEach(e => e.classList.toggle("lk", !Tree.open(+e.dataset.vc))); $$("[data-l]").forEach(e => { const n = +e.dataset.l; if (Tree.played(n) || Tree.G[n]) e.textContent = Tree.star(n) ? "★ 走完了" : Tree.G[n] ? "過三關了" : "玩過了"; }); if (who() === "s" && await Tree.getWall()) $("#cw").hidden = false; }
  if (!who()) return;

  /* 做到哪裡 */
  if (inn) {
    const c = await api(who() === "t" ? "/t/c/get" : "/c/get", { ...auth(), lesson: id }); if (c.err === "kick" || c.err === "idle") return out(c.err === "idle" ? "idle" : "other");
    if (c.ok) {
      const W = who() === "s" ? c.w : {}, fin = i => { const w = W[i.id]; return w && w.v != null && (i.k === "pick" || i.k === "choice" ? !!w.ok : i.k === "leaf" ? w.v >= i.n : true); }, S = c.L.secs.filter(x => !x.play && !x.seg).map(x => ({ x, n: x.sts.length, d: x.sts.filter((_, k) => x.items.filter(i => i.st === k).every(fin)).length, any: x.items.some(i => W[i.id] && (W[i.id].v != null || W[i.id].d)) })), last = S.find(q => q.any && q.d < q.n);
      $("#more .xt").innerHTML = S.filter(q => !/^[0-6]$/.test(q.x.id)).map(q => `<a href="${url(q.x.id)}"><b>${q.x.n}</b><span class="mut">${q.x.t}</span><span class="pg" data-p="${q.x.id}"></span></a>`).join(""); $("#more").hidden = !$("#more .xt").innerHTML;
      if (who() === "s") { S.forEach(q => { const e = $(`[data-p="${q.x.id}"]`); if (e) e.innerHTML = Array.from({ length: q.n }, (_, k) => `<i class="${k < q.d ? "on" : ""}"></i>`).join("") + `<em class="${q === last ? "last" : ""}">${q === last ? "上次做到這裡" : q.d === q.n ? "做完了" : q.any ? `做完 ${q.d}／${q.n} 站` : "還沒開始"}</em>`; }); gotCoin(c); }
    }
  }
  /* 講義檔案：給要印出來寫的人；老師另有教師版 */
  const q = await api("/files", { ...auth(), lesson: id }); if (!q.ok) return;
  const btn = (f, t, c) => { const b = document.createElement("button"); b.className = "b " + c; b.textContent = t; b.onclick = () => download(f, b); return b; }, H = Object.fromEntries(q.list.map(f => [f.kind, f]));
  if (H.stu) { $("#hand").hidden = false; $("#hand .btns").append(btn(H.stu, "下載學生講義", "line s")); }
  if (who() === "t") {
    $("#tz").innerHTML = '<div class="tch"><div><h2>老師專用</h2><p>這一塊用老師帳號登入才會出現，學生看不到。</p></div><div class="btns"></div></div>'; const z = $("#tz .btns");
    [["tch", "教師版講義"], ["stuw", "學生版 Word"], ["tchw", "教師版 Word"]].forEach(([k, t]) => H[k] && z.append(btn(H[k], t, "plum"))); const a = document.createElement("a"); a.className = "b plum line"; a.href = "teacher.html"; a.textContent = "打開老師後台"; z.append(a);
  }
})();

/* 一篇一段的文章：上面是封面和「開始」，下面是這一篇的六步，做到哪裡看得出來 */
async function onePage(M, L, id, inn) {
  footer(L.foot || ""); Tree.N = L.verses.length; await Tree.load(id); const u = g => `play.html?id=${id}&s=1${g > 1 ? "&g=" + g : ""}`, T = Tree, x = T.todo(), g = who() === "t" || !x ? 1 : x.g === 3 && !T.X.st1 ? 2 : Math.min(x.g, 4), began = T.played(1) || T.X.st1;
  const S = [["猜一猜", "三個小謎題，猜出一句古文", u(1), T.played(1)], ["看故事", L.toon ? "小朋友看動畫，國中以上讀文章" : "看廣播劇，或讀子蘇的文章", u(2), !!T.X.st1], ["問一問", "寫一句，再做一次生活實驗", u(3), T.asked(1)], ["闖三關", "認字、讀懂、活用，走星光大道", u(4), !!T.G[1]]], E = [["閱讀思考十題", "由淺到深，選完馬上知道為什麼", "q"], ["再想深一點", EXT() ? "寫一段自己的經驗，存在你的帳號裡" : who() ? "寫一段自己的經驗，老師會回信" : "寫一段自己的經驗", "d"]];
  const mate = L.ser ? (await site()).lessons.filter(l => l.ser === L.ser && l.id !== id) : [];
  const W5 = L.walk ? await getJSON(`data/${id}w.json`).catch(() => null) : null; M.innerHTML = `<section class="night"><div class="w on1"><img src="${L.cover}" alt="${esc(L.alt || "子蘇走在黃昏的河堤步道上")}"><div><h1>${esc(L.title)}</h1>${L.where ? `<p class="sub">${esc(L.long)}　${esc(L.where)}</p>` : ""}<p class="kai">${L.verses[0].r.map(r => `<span class="nb">${esc(r)}</span>`).join("")}</p>${L.where ? "" : `<p class="sub">${esc(L.by)}</p>`}${L.only ? `<p style="margin:12px 0 18px">${esc(L.bg)}</p>` : ""}<div class="btns">${L.only ? `<a class="b lamp" href="walk.html?id=${id}">走進這一篇</a>${L.film ? `<a class="b line" href="walk.html?id=${id}&s=2">先看影片</a>` : ""}` : `<a class="b lamp" href="${u(g)}">${!began ? "開始猜一猜" : x ? "接著做" : "再走一次"}</a><a class="b line" href="${u(2)}">直接讀文章</a>`}</div></div></div></section>
${L.only ? "" : `<section class="w sec"><h2>這一篇怎麼走</h2><ol class="st6">${S.map(([t, d, h, k]) => `<li class="${k ? "ok" : ""}"><a href="${h}"><b>${t}</b><span>${d}</span><em>${k ? "做過了" : ""}</em></a></li>`).join("")}</ol></section>`}
${W5 ? `<section class="w sec"><h2>${L.only ? "細細走，玩、讀、寫" : "細細走，一段一段玩、讀、寫"}</h2><p class="mut">${L.only ? "全文只有八十三個字，一段就是一篇。玩完、讀完、寫完，再取一個題目。" : `寫完一段，下一段的門就會打開；${W5.segs.length === 2 ? "兩" : cnN[W5.segs.length - 1]}段寫完，拼成自己的一篇文章。`}</p><div class="sg5">${W5.segs.map((g, i) => `<a href="walk.html?id=${id}&n=${i + 1}"><img src="${g.img}" alt=""><b>${esc(g.t)}</b><span>${g.n}</span><span data-w="${g.id}">玩：${g.gt}</span></a>`).join("")}${W5.fin ? `<a href="walk.html?id=${id}&n=${W5.segs.length + 1}"><img src="${L.cover}" alt=""><b>${W5.fin.n}</b><span>最後一步</span><span data-w="${W5.segs.length + 1}">${L.only ? "寫完就開" : `寫完${W5.segs.length === 2 ? "兩" : cnN[W5.segs.length - 1]}段就開`}</span></a>` : ""}${W5.soon.map(([n, t]) => `<div><b>${t}</b><span>${n}</span><span>建構中</span></div>`).join("")}</div></section>` : ""}
<section class="w sec"><h2>${L.only && !L.q ? "也可以看看" : "還想再挑戰"}</h2><div class="xt">${(L.only && !L.q ? [] : E).map(([t, d, k]) => `<a href="${inn ? `learn.html?id=${id}&s=${k}` : "index.html"}"><b>${t}</b><span class="mut">${d}${inn ? "" : "，登入以後才有"}</span><span class="pg" data-p="${k}"></span></a>`).join("")}${L.only ? "" : `<a href="play.html?id=${id}&s=t"><b>我的樹</b><span class="mut">看看掛上去的葉子和星</span></a>`}<a href="notes.html"><b>我的筆記</b><span class="mut">畫過的重點、看不懂的地方</span></a>${inn ? '<a href="wrong.html"><b>錯題區</b><span class="mut">答錯的題目再練一次</span></a>' : ""}</div></section>${mate.length ? `<section class="w sec"><h2>東坡的其他篇</h2><a class="dpm" href="dongpo.html"><img src="img/dpmap.webp" alt=""><span><b>東坡走過的路</b><span>寫完一篇，地圖上就亮一盞燈。</span></span></a><div class="xt">${mate.map(l => `<a class="mt" href="lesson.html?id=${l.id}"><img src="${esc(l.img)}" alt=""><b>${esc(l.t)}</b><span class="mut">${esc(l.sub)}</span>${LOCKED(l.id) ? `<span class="lkt">${LOCKI}登入以後就能玩</span>` : ""}</a>`).join("")}</div></section>` : ""}`;
  wordIn(M, id);
  if (who() !== "s") return; const c = await api("/c/get", { ...auth(), lesson: id }); if (!c.ok) return; c.L.secs.filter(s => s.seg).forEach(s => { const e = $(`[data-w="${s.id.slice(1)}"]`), n = ["p", "r", "w"].filter(k => c.w[`g${s.id.slice(1)}${k}`]?.v != null).length; if (e && n) e.textContent = s.n === W5.fin?.n ? "交出去了" : n === 3 ? "走完了" : `走了 ${n} 步，還有 ${3 - n} 步`; }); c.L.secs.filter(s => !s.play && !s.seg).forEach(s => { const w = c.w[s.items[0].id], e = $(`[data-p="${s.id}"]`); if (e) e.innerHTML = `<em>${w?.v == null ? w?.d ? "寫到一半" : "" : s.id === "q" ? `答對 ${w.ok} 題` : w.re_at ? "老師回信了" : EXT() ? "存好了" : "交給老師了"}</em>`; });
}

/* 沒登入點進上鎖的篇：先看得到這一篇在問什麼，再請他登入或申請 */
function lockedPage(M, s, l) {
  const u = `lesson.html?id=${l.id}`, f = s.lessons.find(x => x.id === FREE[0]); document.title = `${l.t}｜Play經典！生活實驗室`; footer("Play經典！生活實驗室"); const hb = $("#hd a.b"); if (hb) hb.href = toLogin(u);
  M.innerHTML = `<section class="night"><div class="w on1 lk1"><span class="lkc"><img src="${esc(l.img)}" alt="">${LOCKI}</span><div><h1>${esc(l.t)}</h1><p class="lkq">${esc(l.sub)}</p><p style="margin:14px 0 18px">登入以後，這一篇就會打開，${l.lk ? l.lk : l.set === "psalm" ? "六節都有小遊戲，還能聽朗讀和歌" : "可以玩、可以讀，還能寫成自己的文章"}。</p><div class="btns"><a class="b lamp" href="${toLogin(u)}">登入</a><a class="b line" href="apply.html">還沒有帳號，家長在這裡申請</a></div></div></div></section>
<section class="w sec"><h2>不用登入，現在就能玩</h2><div class="fr2"><a class="mt" href="lesson.html?id=${f.id}"><img src="${esc(f.img)}" alt=""><b>${esc(f.t)}</b><span class="mut">${esc(f.sub)}</span></a><a class="mt" href="daily.html"><img src="img/door_day.webp" alt=""><b>每天一則古文</b><span class="mut">一分鐘動畫，再答一題，每天換新的</span></a>${l.ser === "蘇東坡" ? '<a class="mt" href="dongpo.html"><img src="img/dpmap.webp" alt=""><b>東坡走過的路</b><span class="mut">看看東坡在哪些地方，寫了哪些文章</span></a>' : ""}</div></section>`;
}
