/* 線上講義。學生：寫的存到老師後台；老師打開：同一份畫面，可以投影示範，不留紀錄 */
const ST = [["讀懂", "網站對答案"], ["閱讀思考", "網站批改"], ["寫作", "老師批改"], ["默想", "老師回信"]], LV = ["再試一次", "過關", "更上一層"], T = who() === "t";
const P = new URLSearchParams(location.search), id = P.get("id") || "ps001"; let L, W = {}, full = null, sec, st = 0, V = {};
const A = $("#app"), sv = $("#sv"), done = i => W[i.id] && W[i.id].v != null, has = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const gone = r => { if (r.err === "kick" || r.err === "idle") { out(r.err === "idle" ? "idle" : "other"); return true; } };
async function put(i, v) {
  if (T) { const k = full[i.id].key, right = i.k === "choice" ? +(v === k.a) : i.k === "pick" ? +has([...v].sort(), [...k.a].sort()) : null; W[i.id] = { v, ok: right, key: k }; return { ok: true, right, key: k }; }
  clearTimeout(timers[i.id]); delete timers[i.id]; sv.textContent = "存檔中…"; const r = await api("/c/put", { ...auth(), lesson: id, item: i.id, v }); if (gone(r)) return r;
  if (r.ok) { W[i.id] = { ...W[i.id], v, d: null, ok: r.right, key: r.key, need: 1 }; sv.textContent = "存好了"; } else sv.textContent = errText(r); return r;
}
/* 打字停一下就自動存草稿 */
const timers = {}, wait = {};
async function flush(k) { delete timers[k]; const r = await api("/c/draft", { ...auth(), lesson: id, item: k, v: wait[k] }); if (gone(r)) return; if (r.ok) { sv.textContent = "自動存好了"; } else { sv.textContent = "還沒存到，等一下會再試"; timers[k] = setTimeout(() => flush(k), 8000); } }
function draft(i, v) { W[i.id] = { ...W[i.id], d: v }; if (T) return; wait[i.id] = v; sv.textContent = "寫字中…"; clearTimeout(timers[i.id]); timers[i.id] = setTimeout(() => flush(i.id), 1500); }
addEventListener("pagehide", () => { for (const k in timers) { clearTimeout(timers[k]); navigator.sendBeacon?.(API + "/c/draft", JSON.stringify({ ...auth(), lesson: id, item: k, v: wait[k] })); } });
const el = h => { const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; };
const rep = w => w && w.re_at && (w.lv != null || w.re) ? `<div class="rep"><h3>${esc(w.re_by === "管理者" ? "子蘇老師" : w.re_by)}的回信</h3>${w.lv != null ? `<span class="lv">${LV[w.lv]}</span><br>` : ""}${esc(w.re || "")}</div>` : w && w.v != null && !T ? '<p class="mut" style="margin-top:12px">已經交給老師，老師看過會回你。</p>' : "";
const VIEW = {
  pick(b, i) {
    let c = done(i) ? [...W[i.id].v] : []; const rows = i.rows; let tries = 0;
    const draw = () => { const w = W[i.id], ok = done(i) && w.ok; let n = -1;
      b.innerHTML = `<div class="pk ${ok ? "ok" : ""}">${rows.map(r => `<div>${[...r].map(x => /[，。；：]/.test(x) ? `<span>${x}</span>` : (n++, `<button data-n="${n}" aria-pressed="${c.includes(n)}">${x}</button>`)).join("")}</div>`).join("")}</div><p class="tip ${ok ? "ok" : ""}" role="status">${ok ? w.key.yes : done(i) && c.length === i.n ? w.key.no : `找到 ${c.length} 個，一共有 ${i.n} 個。`}</p>${!ok && tries > 1 ? '<div class="act"><button class="b line">看答案</button></div>' : ""}`;
      $$("[data-n]", b).forEach(x => x.onclick = async () => { const k = +x.dataset.n; c = c.includes(k) ? c.filter(y => y !== k) : c.length < i.n ? [...c, k] : [...c.slice(1), k]; if (c.length === i.n) { const r = await put(i, c); if (r.ok && !r.right) tries++; side(); } draw(); $(`[data-n="${k}"]`, b).focus(); });
      const s = $(".act button", b); if (s) s.onclick = async () => { c = [...W[i.id].key.a]; await put(i, c); draw(); side(); }; };
    draw();
  },
  fill(b, i) {
    const w = W[i.id] || {}, val = w.d || w.v || []; let n = 0, k = w.v != null ? w.key.a : null; const box = l => { const j = n++; return `<input data-j="${j}" value="${esc(val[j])}" aria-label="${esc(l)}" autocomplete="off">` + (k ? ` <span class="an">${k[j]}</span>` : ""); };
    b.innerHTML = (i.words ? `<div class="wds">${i.words.map(x => `<div><b>${x[0]}</b><i>${x[1]}</i>${x[2]}</div>`).join("")}</div>` : "") + (i.N ? `<p class="nt">${i.N}</p>${i.NG ? `<p class="sm mut">${i.NG}</p>` : ""}` : "")
      + (i.F ? i.F.map(f => `<div class="ln"><span>${f[0]}</span>${box("第 " + (n + 1) + " 格")}<span>${f[1]}</span></div>`).join("") : `<div class="ct"><table><thead><tr><th></th>${i.H.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${i.R.map(r => `<tr><th>${r[0]}</th>${i.H.map((h, c) => r[1] ? `<td class="k">${r[1][c]}</td>` : `<td>${box(r[0] + "，" + h)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)
      + `<div class="act"><button class="b">${k ? "再存一次" : "對答案"}</button><span class="mut">${k ? "和參考答案比一比，意思相同就算對，不一樣的可以改。" : "填完再按，答案會出現在旁邊。"}</span></div>`;
    const get = () => $$("[data-j]", b).map(x => x.value.trim()); $$("[data-j]", b).forEach(x => x.oninput = () => draft(i, get()));
    $(".act button", b).onclick = async e => { const v = get(); if (v.some(x => !x)) { $(".act span", b).textContent = "還有空格沒填，想一想，寫你覺得最接近的。"; $$("[data-j]", b).find(x => !x.value.trim()).focus(); return; } e.target.disabled = true; const r = await put(i, v); if (r.ok) { VIEW.fill(b, i); side(); } else e.target.disabled = false; };
  },
  choice(b, i) {
    const w = W[i.id], ok = done(i) && w.ok, X = done(i) ? Object.fromEntries(w.key.X.map(x => [x[0], x])) : {}, tried = new Set(i.tried || (done(i) ? [w.v] : []));
    b.innerHTML = `<div class="mt">${i.M.map(([a, t]) => a === "表" ? `<div class="ct" style="margin:0"><table><thead><tr>${t[0].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : `<p class="${a !== "乙" || i.M.length < 2 ? "k" : ""}">${a ? `<b>${a}</b><br>` : ""}${t}</p>`).join("")}</div><p style="font-weight:700">${i.q}</p><div class="op">${i.o.map((o, n) => { const sel = tried.has(n), c = done(i) && n === w.key.a && ok ? "ok" : sel && n !== w.key.a ? "no" : ""; return `<button data-n="${n}" class="${c}" ${ok ? "disabled" : ""}><span>（${"ＡＢＣＤ"[n]}）${o}</span>${done(i) && (ok || sel) && X[n] ? `<small>${X[n][1]}：${X[n][2]}</small>` : ""}</button>`; }).join("")}</div><p class="tip ${ok ? "ok" : ""}" role="status">${ok ? "答對了。" + w.key.ex : done(i) ? "橘色那一項的下面寫了為什麼不對。回到文章再讀一次，選別的看看。" : "選了以後，會馬上告訴你為什麼。"}</p>`;
    $$("[data-n]", b).forEach(x => x.onclick = async () => { const n = +x.dataset.n; $$("[data-n]", b).forEach(y => y.disabled = true); const r = await put(i, n); if (r.ok) i.tried = [...tried, n]; VIEW.choice(b, i); side(); });
  },
  text(b, i, o) {      // 問答、寫作、默想共用
    const w = W[i.id] || {}, sent = w.v != null, edit = !sent || w.edit || w.d, val = w.d || w.v || {};
    if (!edit) {
      b.innerHTML = o.head + (i.wh ? `<div class="g3">${i.wh.map((h, n) => `<div><b>${h}</b><p class="mine">${esc(w.v.c[n])}</p></div>`).join("")}</div>` : "") + `<p class="mine">${esc(w.v.t)}</p>` + (o.ref ? o.ref(w.key) : "") + rep(w) + `<div class="act"><button class="b line">改一改</button></div>` + (o.foot || "");
      $(".act button", b).onclick = () => { W[i.id].edit = 1; VIEW.text(b, i, o); }; return;
    }
    b.innerHTML = o.head + (i.wh ? `<div class="g3">${i.wh.map((h, n) => `<label>${h}<textarea class="tx" rows="2" data-c="${n}"></textarea></label>`).join("")}</div>` : "") + `<label>${o.label}<textarea class="tx" rows="${o.rows}" data-t maxlength="6000"></textarea></label>${o.note ? `<p class="mut" style="margin-top:8px">${o.note}</p>` : ""}<div class="act"><button class="b">${o.go}</button><span class="mut">${o.by}</span></div>` + (sent ? rep(w) : "") + (o.foot || "");
    const t = $("[data-t]", b), C = $$("[data-c]", b); t.value = val.t || ""; C.forEach((c, n) => c.value = val.c?.[n] || ""); const get = () => ({ t: t.value, ...(C.length ? { c: C.map(c => c.value) } : {}) });
    [t, ...C].forEach(x => x.oninput = () => draft(i, get()));
    $(".act button", b).onclick = async e => { const v = get(), m = $(".act span", b); if (C.some(c => !c.value.trim())) { m.textContent = "三格還沒填完，每格寫一個動作就好。"; C.find(c => !c.value.trim()).focus(); return; } if (v.t.trim().length < 2) { m.textContent = "先寫一點再交。"; t.focus(); return; } e.target.disabled = true; const r = await put(i, v); if (r.ok) { W[i.id].edit = 0; VIEW.text(b, i, o); side(); } else e.target.disabled = false; };
  },
  ask(b, i) { VIEW.text(b, i, { head: "", label: "我的想法", rows: 3, go: "交給老師", by: "交出去以後，才看得到參考答案。", ref: k => `<div class="ref"><h3>參考答案</h3><p>${k.a}</p></div>` }); },
  write(b, i) { VIEW.text(b, i, { head: "", label: "連成一段話", rows: 6, note: `過關：${i.L[0]}<br>更上一層：${i.L[1]}`, go: "交給老師", by: "交出去以後，才看得到老師的示範。", ref: k => `<div class="ref"><h3>子蘇老師的示範</h3><p class="mut">${k.wa.join("，")}</p><p>${k.a.join("<br>")}</p></div>` }); },
  med(b, i) { VIEW.text(b, i, { head: "", label: "今天，我想這樣做", rows: 4, go: "寄給老師", by: "寄出以後老師會讀，也會回信，同學看不到。", foot: i.pr ? `<p class="pray">${i.pr}</p>` : "" }); }
};
function side() {
  const S = [0, 1, 2, 3].map(s => { const I = sec.items.filter(i => i.st === s); return [I.filter(done).length, I.length]; });
  $(".sts").innerHTML = ST.map(([t, n], s) => `<button data-s="${s}" aria-current="${s === st}"><span>${t}</span><small>${S[s][0] === S[s][1] ? "做完了" : S[s][0] ? `${S[s][0]}／${S[s][1]}` : n}</small></button>`).join("");
  $$("[data-s]").forEach(b => b.onclick = () => go(+b.dataset.s));
}
function go(s, focus = true) {
  st = s; side(); const M = $(".mn"), I = sec.items.filter(i => i.st === s); M.innerHTML = "";
  I.forEach(i => { const x = el(`<section class="it" id="i-${i.id}"><h2>${i.t}</h2>${i.k === "med" ? `<p class="med">${i.do}</p>` : i.do ? `<p class="do">${i.do}</p>` : ""}<div></div></section>`); M.append(x); VIEW[i.k]($("div", x), i); const w = W[i.id]; if (w && w.seen === 0) { w.seen = 1; api("/c/seen", { ...auth(), lesson: id, item: i.id }); } });
  const n = L.secs.indexOf(sec), nx = el(`<div class="nx"><button class="b lamp">${s < 3 ? "下一站：" + ST[s + 1][0] : L.secs[n + 1] ? "下一節：" + L.secs[n + 1].t : "做完了，回到這一篇"}</button></div>`); M.append(nx);
  $("button", nx).onclick = () => s < 3 ? go(s + 1) : L.secs[n + 1] ? open(L.secs[n + 1], 0) : location.href = "lesson.html?id=" + id;
  if (focus) { ($(".sts").getBoundingClientRect().top < 0 || innerWidth < 860 ? M : $(".lh")).scrollIntoView(); }
}
function open(s, k, item) {
  sec = s; const n = L.secs.indexOf(s); $("#ti").textContent = `${L.title}　第${"一二三四五六七八九十"[n]}節：${s.t}`; document.title = `${L.title} 第${"一二三四五六七八九十"[n]}節｜線上講義`;
  A.innerHTML = `<aside class="sd">${L.secs.length > 1 ? `<label class="fld">換一節<select id="ss">${L.secs.map((x, i) => `<option value="${i}" ${x === s ? "selected" : ""}>第${"一二三四五六七八九十"[i]}節：${x.t}</option>`).join("")}</select></label>` : ""}<div id="vd"><img src="${s.img}" alt=""></div><div class="btns"><button class="b line" id="hr">聽這一節</button></div><nav class="sts" aria-label="四站"></nav>${T ? '<p class="mut">你是用老師帳號打開的，可以投影示範，寫的字不會留下來。</p>' : ""}</aside><main class="mn"></main><audio id="au" src="${s.audio}" preload="none"></audio>`;
  const y = ytId(V[s.film]); if (y) { const d = $("#vd"); d.innerHTML = `<div class="scr"><img src="${s.img}" alt=""><button class="pl" aria-label="播放這一節的短片">${PLAY}</button></div>`; $("button", d).onclick = () => { $("#au").pause(); d.innerHTML = `<div class="scr"><iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&rel=0&playsinline=1" title="這一節的短片" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`; $("iframe", d).focus(); }; }
  const a = $("#au"), h = $("#hr"); h.onclick = () => a.paused ? a.play() : a.pause(); a.onplay = () => h.textContent = "停下來"; a.onpause = a.onended = () => h.textContent = "聽這一節";
  const q = $("#ss"); if (q) q.onchange = () => open(L.secs[+q.value], 0); go(k, false); if (item) $("#i-" + item)?.scrollIntoView();
  history.replaceState(null, "", `learn.html?id=${id}&s=${s.id}`);
}
(async () => {
  if (!who()) return location.replace("index.html"); beat(); $("#bk").href = "lesson.html?id=" + id;
  const [r, p] = await Promise.all([api(T ? "/t/c/get" : "/c/get", { ...auth(), lesson: id }), pub()]); if (gone(r)) return;
  if (!r.ok) { A.innerHTML = `<main class="mn"><h2>這一篇的線上講義還沒放上來</h2><p style="margin:8px 0 18px">先去讀原文、聽歌。</p><a class="b" href="lesson.html?id=${esc(id)}">回到這一篇</a></main>`; return; }
  L = r.L; V = (p.video || {})[id] || {}; if (T) full = Object.fromEntries(L.secs.flatMap(s => s.items).map(i => [i.id, i])); else W = r.w;
  const it = P.get("i"), I = L.secs.flatMap(s => s.items.map(i => [s, i])), hit = I.find(([, i]) => i.id === it), s0 = L.secs.find(s => s.id === P.get("s")), next = I.find(([s, i]) => (!s0 || s === s0) && !done(i));
  if (hit) open(hit[0], hit[1].st, it); else if (s0) open(s0, next ? next[1].st : 0); else if (next) open(next[0], next[1].st); else open(L.secs[0], 0);
  if (!T) sv.textContent = "寫的字會自動存";
})();
