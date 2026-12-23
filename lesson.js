(async () => {
  header(who() ? [["home.html#find", "選別篇"], ["#read", "一節一節讀"], ["#films", "所有影片"]] : [["index.html", "回門口"], ["#read", "一節一節讀"], ["#song", "聽歌"]]); footer("經文：《委辦譯本》、《和合本》"); beat();
  const M = $("#main"), id = new URLSearchParams(location.search).get("id") || "ps001", s = await site(), info = s.lessons.find(l => l.id === id);
  let L; try { if (!info) throw 0; L = await getJSON(`data/${id}.json`); } catch (e) { M.innerHTML = '<div class="w sec"><h1>這一篇還沒做好</h1><p style="margin:10px 0 20px">回去選別篇。</p><a class="b" href="' + (who() ? "home.html#find" : "index.html") + '">回去</a></div>'; return; }
  const V = ((await pub()).video || {})[id] || {}, phone = matchMedia("(max-width:640px) and (orientation:portrait)").matches, N = "一二三四五六七八九十";
  document.title = `${L.title}：${L.sub}｜Play經典！生活實驗室`;
  const url = f => f.v ? ytId(V[f.id]) : (phone && ytId(V[f.id + "_v"])) || ytId(V[f.id]);
  const has = L.films.filter(url), full = L.films[0];
  M.innerHTML = `
<section class="night"><div class="w top">
<div class="scr" id="scr"></div>
<div style="flex:2 1 320px"><h1>${esc(L.title)}</h1><p class="sub">${esc(L.sub)}</p>
<p style="margin-bottom:22px">先讀原文，點一點不懂的字，再聽一遍歌。${esc(L.grade)}。</p>
<div class="btns">${info.learn && who() ? `<a class="b lamp" href="learn.html?id=${id}">${who() === "t" ? "打開線上講義" : "開始線上學習"}</a><a class="b line" href="#read">先讀原文</a>` : '<a class="b lamp" href="#read">一節一節讀</a>'}<a class="b line" href="#song">先聽歌</a></div></div>
</div></section>
<section class="w sec" id="read"><h2>一節一節讀</h2>
<div class="tabs" role="tablist">${L.verses.map((v, i) => `<button role="tab" id="t${i}" aria-controls="vs">第${N[i]}${L.unit}</button>`).join("")}</div>
<div class="card verse" id="vs" role="tabpanel"></div></section>
<section class="w sec" id="films" ${has.length ? "" : "hidden"}><h2>所有影片</h2><div class="films">${L.films.map((f, i) => url(f) ? `<button data-i="${i}"><img src="${f.img}" alt="" loading="lazy"><b>${esc(f.t)}</b><span class="sm mut">${esc(f.d)}</span></button>` : "").join("")}</div></section>
<section class="w sec row half">
<div class="card song" id="song"><h2>${esc(L.song.t)}</h2><p>${esc(L.song.d)}</p><p class="now" id="now" aria-live="off">　</p>
<div class="bar"><button class="pl" id="sg" aria-label="播放歌曲">${PLAY}</button><input type="range" min="0" max="1000" value="0" id="sk" aria-label="歌曲位置"><span class="sm" id="tm">0:00</span></div><audio id="sa" src="${L.song.src}" preload="none"></audio></div>
<div class="card" id="hand"><h2>${info.learn ? "線上講義" : "學生講義"}</h2><p style="margin:4px 0 18px" id="ht"></p><div class="btns" id="hb"></div></div>
</section>
<section class="w" id="tz" style="padding-bottom:8px"></section><audio id="va"></audio>`;
  /* 影片 */
  const S = $("#scr"), poster = () => { S.className = "scr"; S.innerHTML = `<img src="${L.cover}" alt="影片封面：${esc(L.sub)}">` + (url(full) ? `<button class="pl" aria-label="播放影片">${PLAY}</button>` : '<p class="soon">影片上傳以後，會放在這裡。</p>'); const b = $("button", S); if (b) b.onclick = () => play(0); };
  const play = i => { const f = L.films[i], y = url(f); if (!y) return; $$("audio").forEach(a => a.pause()); const vert = f.v || (phone && ytId(V[f.id + "_v"])); S.className = "scr" + (vert ? " v" : ""); S.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&rel=0&playsinline=1" title="${esc(f.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; $$("#films button").forEach(b => b.setAttribute("aria-current", +b.dataset.i === i)); S.scrollIntoView({ block: "center" }); $("iframe", S).focus(); };
  poster(); $$("#films button").forEach(b => b.onclick = () => play(+b.dataset.i));
  /* 經文 */
  const va = $("#va"); let cur = 0;
  const show = (i, k = 0) => {
    cur = i; va.pause(); const v = L.verses[i], keys = v.w.map(x => x[0]), re = new RegExp("(" + keys.slice().sort((a, b) => b.length - a.length).join("|") + ")");
    $$(".tabs button").forEach((b, n) => { b.setAttribute("aria-selected", n === i); b.tabIndex = n === i ? 0 : -1; }); $("#vs").setAttribute("aria-labelledby", "t" + i);
    $("#vs").innerHTML = `<div class="l"><h3>${esc(v.t)}</h3><div class="kai">${v.r.map(r => `<div>${r.split(re).filter(Boolean).map(x => keys.includes(x) ? `<button data-k="${keys.indexOf(x)}">${esc(x)}</button>` : esc(x)).join("")}</div>`).join("")}</div><div class="word" aria-live="polite"></div><p class="sm mut" style="margin-top:10px">點一點畫線的字，看讀音和意思。</p></div>
<div class="r"><img src="${v.img}" alt=""><div><h4>子蘇的白話</h4><p>${esc(v.b)}</p></div><div><h4>《和合本》</h4><p>${esc(v.h)}</p></div><button class="b line" id="hear" style="align-self:flex-start">聽這一${L.unit}</button></div>`;
    const word = k => { const w = v.w[k]; $(".word").innerHTML = `<b>${esc(w[0])}</b><span>${esc(w[1])}</span><span>${esc(w[2])}</span>`; $$("#vs .kai button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === k)); };
    $$("#vs .kai button").forEach(b => b.onclick = () => word(+b.dataset.k)); word(k);
    const h = $("#hear"); h.onclick = () => { if (!va.paused) return va.pause(); $("#sa").pause(); va.src = v.audio; va.play(); }; va.onplay = () => h.textContent = "停下來"; va.onpause = va.onended = () => h.textContent = `聽這一${L.unit}`;
  };
  $$(".tabs button").forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + L.verses.length) % L.verses.length; show(n); $("#t" + n).focus(); } }; }); show(0);
  /* 歌 */
  const sa = $("#sa"), sg = $("#sg"), sk = $("#sk"); let drag = false;
  sg.onclick = () => { va.pause(); sa.paused ? sa.play() : sa.pause(); }; sa.onplay = () => { sg.innerHTML = PAUSE; sg.setAttribute("aria-label", "暫停"); }; sa.onpause = () => { sg.innerHTML = PLAY; sg.setAttribute("aria-label", "播放歌曲"); };
  sa.ontimeupdate = () => { const t = sa.currentTime, l = L.song.lines.filter(x => t >= x[0] - .15).pop(); $("#now").textContent = l && t < l[1] + 2.5 ? l[2] : "　"; $("#tm").textContent = mmss(t); if (!drag && sa.duration) sk.value = t / sa.duration * 1000; };
  sk.oninput = () => drag = true; sk.onchange = () => { const go = () => sa.currentTime = sk.value / 1000 * sa.duration; drag = false; if (sa.duration) go(); else { sa.addEventListener("loadedmetadata", go, { once: true }); sa.load(); } };
  /* 講義 */
  const ht = $("#ht"), hb = $("#hb");
  if (!who()) { ht.textContent = info.learn ? "登入以後，在網頁上讀，也在網頁上寫，老師會回你。" : "登入以後，可以下載印出來寫。"; hb.innerHTML = '<a class="b" href="index.html">登入</a>'; return; }
  if (info.learn) { ht.textContent = "在網頁上讀，也在網頁上寫，做到哪裡會替你記住。"; hb.innerHTML = `<a class="b" href="learn.html?id=${id}">打開講義</a>`; }
  const r = await api("/files", { ...auth(), lesson: id });
  if (!r.ok) { if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); ht.textContent = errText(r); return; }
  const btn = (f, t, c) => { const b = document.createElement("button"); b.className = "b " + c; b.textContent = t; b.onclick = () => download(f, b); return b; }, F = Object.fromEntries(r.list.map(f => [f.kind, f]));
  if (!info.learn) ht.textContent = F.stu ? "下載印出來，一邊讀一邊寫。" : "老師還沒放上來，先讀上面的原文。"; if (F.stu) hb.append(btn(F.stu, info.learn ? "下載 PDF 印出來" : "下載學生講義", info.learn ? "line" : ""));
  if (who() === "t") {
    $("#tz").innerHTML = '<div class="tch"><div><h2>老師專用</h2><p>這一塊用老師帳號登入才會出現，學生看不到。</p></div><div class="btns"></div></div>'; const z = $("#tz .btns");
    [["tch", "教師版講義"], ["stuw", "學生版 Word"], ["tchw", "教師版 Word"]].forEach(([k, t]) => F[k] && z.append(btn(F[k], t, "plum"))); const a = document.createElement("a"); a.className = "b plum line"; a.href = "teacher.html"; a.textContent = "打開老師後台"; z.append(a);
  }
})();
