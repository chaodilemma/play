/* 線上講義。學生：寫的存到老師後台，做完一站得金幣；老師打開：同一份畫面，可以投影示範，不留紀錄 */
const LV = ["再試一次", "過關", "更上一層"], T = who() === "t";
let D = {}, AU = null, big = () => { }, mini = () => { };
const P = new URLSearchParams(location.search), id = P.get("id") || "ps001"; let L, W = {}, GOT = {}, CN = false, full = null, sec, st = 0, V = {};
const A = $("#app"), sv = $("#sv"), done = i => W[i.id] && W[i.id].v != null, fin = i => done(i) && (i.k === "pick" || i.k === "choice" ? !!W[i.id].ok : i.k === "leaf" ? W[i.id].v >= i.n : true), has = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const gone = r => { if (r.err === "kick" || r.err === "idle") { out(r.err === "idle" ? "idle" : "other"); return true; } };
async function put(i, v) {
  if (T) { const k = full[i.id].key, right = i.k === "choice" ? +(v === k.a) : i.k === "pick" ? +has([...v].sort(), [...k.a].sort()) : i.k === "quiz" ? v.filter((x, n) => x === k.a[n]).length : null; W[i.id] = { v, ok: right, key: k }; return { ok: true, right, key: k }; }
  clearTimeout(timers[i.id]); delete timers[i.id]; sv.textContent = "存檔中…"; const r = await api("/c/put", { ...auth(), lesson: id, item: i.id, v }); if (gone(r)) return r;
  if (r.ok) { const o = W[i.id] || {}; W[i.id] = { ...o, v, d: null, ok: r.right, fok: o.v != null ? o.fok : r.right, n: (o.n || 0) + 1, key: r.key, need: 1 }; sv.textContent = "存好了"; gotCoin(r); if (r.coin?.length) GOT[`${id}:${sec.id}.${i.st}`] = r.coin[0].n; } else sv.textContent = errText(r); return r;
}
/* 打字停一下就自動存草稿 */
const timers = {}, wait = {};
async function flush(k) { delete timers[k]; const r = await api("/c/draft", { ...auth(), lesson: id, item: k, v: wait[k] }); if (gone(r)) return; if (r.ok) { sv.textContent = "自動存好了"; } else { sv.textContent = "還沒存到，等一下會再試"; timers[k] = setTimeout(() => flush(k), 8000); } }
function draft(i, v) { W[i.id] = { ...W[i.id], d: v }; if (T) return; wait[i.id] = v; sv.textContent = "寫字中…"; clearTimeout(timers[i.id]); timers[i.id] = setTimeout(() => flush(i.id), 1500); }
addEventListener("pagehide", () => { for (const k in timers) { clearTimeout(timers[k]); navigator.sendBeacon?.(API + "/c/draft", JSON.stringify({ ...auth(), lesson: id, item: k, v: wait[k] })); } });
const el = h => { const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; };
const rep = w => w && w.re_at && (w.lv != null || w.re) ? `<div class="rep"><h3>${esc(w.re_by === "管理者" ? "子蘇老師" : w.re_by)}的回信</h3>${w.lv != null ? `<span class="lv">${LV[w.lv]}</span><br>` : ""}${esc(w.re || "")}</div>` : w && w.v != null && !T ? `<p class="mut" style="margin-top:12px">${EXT() ? "存在你的帳號裡了，隨時可以回來改。" : "已經交給老師，老師看過會回你。"}</p>` : "";
/* 以前寫的：每交一次都留著 */
const old = i => CN && (W[i.id]?.n || 0) > 1 ? '<button class="b line s" data-old>以前寫的</button>' : "";
async function showOld(i) {
  const r = await api("/c/hist", { ...auth(), lesson: id, item: i.id }); if (gone(r)) return; let d = $("#dold"); if (!d) { d = document.createElement("dialog"); d.id = "dold"; document.body.append(d); }
  const tm = t => new Date(t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }), one = x => x.k === "re" ? `<div class="rep"><h3>老師的回信</h3>${x.lv != null ? `<span class="lv">${LV[x.lv]}</span><br>` : ""}${esc(x.v || "")}</div>` : i.k === "quiz" ? `<p>答對 ${x.ok} 題</p>` : `<p class="mine">${Array.isArray(x.v) ? x.v.map(y => esc(y?.t ?? y)).filter(Boolean).join("；") : esc([...(x.v?.c || []), x.v?.t].filter(Boolean).join("\n"))}</p>`;
  d.innerHTML = `<h2>${i.t}</h2>${r.ok ? r.list.map(x => `<p class="sm mut" style="margin-top:14px">${tm(x.at)}</p>${one(x)}`).join("") : esc(errText(r))}<form method="dialog" style="margin-top:18px"><button class="b">關掉</button></form>`; d.showModal();
}
/* 這一篇畫過的句子，勾選以後放進寫作 */
async function quotes(f) {
  const r = await noteList(), Q = Array.isArray(r) ? r.filter(n => n.doc.split(":")[0] === id && !n.doc.endsWith(":x")).flatMap(n => (n.v.m || []).filter(m => m.t === "h" || m.s?.trim())) : []; let d = $("#dq"); if (!d) { d = document.createElement("dialog"); d.id = "dq"; document.body.append(d); }
  d.innerHTML = `<h2>我畫過的句子</h2>${Q.length ? `<div class="nl1" style="gap:0">${Q.map((m, n) => `<label style="display:flex;gap:10px;align-items:baseline;padding:7px 0;font-weight:400"><input type="checkbox" value="${n}" style="width:20px;height:20px;flex:none;min-height:0"><span>${m.t === "h" ? `「${esc(m.x)}」` : esc(m.s)}<small class="mut">　${m.t === "h" ? MARK.HC[m.c][1] : "我寫的"}</small></span></label>`).join("")}</div>` : `<p style="margin-top:12px">${Array.isArray(r) ? "這一篇還沒有畫過重點。先回到文章，按右下角的「畫重點」。" : errText(r)}</p>`}<form method="dialog" class="btns" style="margin-top:18px">${Q.length ? '<button class="b" value="ok">放進來</button>' : ""}<button class="b line" value="">關掉</button></form>`;
  d.returnValue = ""; d.onclose = () => { const C = $$("input:checked", d).map(x => Q[+x.value]); if (d.returnValue === "ok" && C.length) f(C.map(m => m.t === "h" ? `「${m.x}」` : m.s).join("\n")); }; d.showModal();
}
const VIEW = {
  leaf(b, i) {
    const n = () => +(W[i.id]?.v || 0);
    b.innerHTML = `<div class="poem">${i.full.map(([x, r]) => r ? `<div><i>${x}</i><p>${r.join("<br>")}</p></div>` : `<div><i></i><p class="hd1">${x}</p></div>`).join("")}</div><div class="lvs" aria-hidden="true"></div><div class="act"><button class="b">唸完一遍了</button><span class="mut" role="status"></span></div>`;
    const B = $(".act button", b), m = $(".act span", b), draw = () => { $(".lvs", b).innerHTML = Array.from({ length: i.n }, (_, k) => `<svg viewBox="0 0 40 40" class="${k < n() ? "on" : ""}"><path d="M6 34C4 16 16 5 35 5c0 19-10 30-27 28M6 36l14-16" /></svg>`).join(""); m.textContent = n() >= i.n ? "七片葉子都亮了，這首詩已經住進你心裡。" : n() ? `唸過 ${n()} 遍，還有 ${i.n - n()} 片。做完一節，再回來唸。` : "用嘴巴唸出來，唸完再按。"; B.hidden = n() >= i.n; }; draw();
    B.onclick = async () => { B.disabled = true; const r = await put(i, n() + 1); B.disabled = false; if (r.ok) { draw(); side(); } };
  },
  plan(b, i) {
    const w = W[i.id] || {}, val = w.d || w.v || [];
    b.innerHTML = `<div class="plan">${i.P.map(([a, z, c, S], n) => `<section><h3>${a}<small>${z}：${c}</small></h3>${S.map(k => W[k]?.v?.t ? `<p class="mine">${esc(W[k].v.t)}</p>` : `<p class="mut">第${"一二三四五六"[parseInt(k) - 1]}節的寫作還沒交，<a href="learn.html?id=${id}&i=${k}">先去寫</a>，也可以直接寫在下面。</p>`).join("")}<label>這一段我想用的話<textarea class="tx" rows="2" data-p="${n}"></textarea></label></section>`).join("")}</div><div class="act"><button class="b">排好了，存起來</button><span class="mut">${w.v ? "存過了，還可以再改。" : "存起來以後，寫作文時可以放進去。"}</span></div>`;
    const X = $$("[data-p]", b), get = () => X.map(x => x.value); X.forEach((x, n) => { x.value = val[n] || ""; x.oninput = () => draft(i, get()); });
    $(".act button", b).onclick = async e => { if (get().filter(x => x.trim()).length < 2) { $(".act span", b).textContent = "至少排好兩段，再存起來。"; return; } e.target.disabled = true; const r = await put(i, get()); if (r.ok) { VIEW.plan(b, i); side(); } else e.target.disabled = false; };
  },
  quiz(b, i) {
    const w = W[i.id] || {}, N = i.qs.length;
    if (w.v && !w.again) {
      const K = w.key.Q, first = w.fok ?? w.ok; b.innerHTML = `<div class="score"><b>${w.ok}</b><span>／${N} 題答對${w.n > 1 ? `<br><small>第一次答對 ${first} 題，一共做過 ${w.n} 次</small>` : ""}</span></div>` + i.qs.map((q, n) => { const a = w.v[n], k = K[n], ok = a === k.a; return `<section class="qz"><h3>第 ${n + 1} 題　<span class="${ok ? "yes" : "nop"}">${ok ? "答對了" : `你選（${"ＡＢＣＤ"[a]}），答案是（${"ＡＢＣＤ"[k.a]}）`}</span></h3>${mats(q.M, q.note)}<p style="font-weight:700">${q.q}</p><div class="op">${q.o.map((o, x) => { const z = k.X.find(y => y[0] === x); return `<div class="${x === k.a ? "ok" : x === a ? "no" : ""}">（${"ＡＢＣＤ"[x]}）${o}${z ? `<small>${z[1]}：${z[2]}</small>` : ""}</div>`; }).join("")}</div><p class="tip ${ok ? "ok" : ""}">${k.ex}</p></section>`; }).join("") + `<div class="act"><button class="b line">再練習一次</button>${w.ok < N && !T ? `<a class="b lamp" href="wrong.html?id=${id}">到錯題區，只練答錯的</a>` : ""}${old(i)}<span class="mut">再練習不會再得金幣，成績會記下來。</span></div>`;
      $(".act button", b).onclick = () => { W[i.id].again = 1; W[i.id].d = null; VIEW.quiz(b, i); b.scrollIntoView(); }; return;
    }
    const A = Array.from({ length: N }, (_, n) => w.d?.[n] ?? null);
    b.innerHTML = i.qs.map((q, n) => `<section class="qz" data-q="${n}"><h3>第 ${n + 1} 題</h3>${mats(q.M, q.note)}<p style="font-weight:700">${q.q}</p><div class="op" role="radiogroup" aria-label="第 ${n + 1} 題">${q.o.map((o, x) => `<button role="radio" data-x="${x}" aria-checked="${A[n] === x}">（${"ＡＢＣＤ"[x]}）${o}</button>`).join("")}</div></section>`).join("") + `<div class="act stick"><button class="b lamp">交卷</button><span class="mut" role="status"></span></div>`;
    const m = $(".act span", b), left = () => A.filter(x => x == null).length, tell = () => m.textContent = left() ? `選好 ${N - left()} 題，還有 ${left()} 題。` : "十題都選好了，可以交卷。"; tell();
    $$("[data-q]", b).forEach(s => $$("[data-x]", s).forEach(x => x.onclick = () => { A[+s.dataset.q] = +x.dataset.x; $$("[data-x]", s).forEach(y => y.setAttribute("aria-checked", y === x)); draft(i, A); tell(); }));
    $(".act button", b).onclick = async e => { if (left()) { const n = A.indexOf(null); m.textContent = `第 ${n + 1} 題還沒選。`; $(`[data-q="${n}"]`, b).scrollIntoView(); return; } e.target.disabled = true; const r = await put(i, A); if (r.ok) { if (!T) wrongAdd(id, L.title, i.qs.map((_, n) => n).filter(n => A[n] !== r.key.Q[n].a)); W[i.id].again = 0; VIEW.quiz(b, i); side(); b.scrollIntoView(); } else e.target.disabled = false; };
  },
  pick(b, i) {
    let c = done(i) ? [...W[i.id].v] : []; const rows = i.rows; let tries = 0;
    const draw = () => { const w = W[i.id], ok = done(i) && w.ok; let n = -1;
      b.innerHTML = `<div class="pk ${ok ? "ok" : ""}">${rows.map(r => `<div>${[...r].map(x => /[，。；：]/.test(x) ? `<span>${x}</span>` : (n++, `<button data-n="${n}" class="${i.un?.includes(n) ? "un" : ""}" aria-pressed="${c.includes(n)}">${x}</button>`)).join("")}</div>`).join("")}</div><p class="tip ${ok ? "ok" : ""}" role="status">${ok ? w.key.yes : done(i) && c.length === i.n ? w.key.no : `找到 ${c.length} 個，一共有 ${i.n} 個。`}</p>${!ok && tries > 1 ? '<div class="act"><button class="b line">看答案</button></div>' : ""}`;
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
    b.innerHTML = `${i.M ? mats(i.M) : ""}${i.fold ? `<details class="fd"><summary>再讀一次甲、乙兩篇</summary>${mats(i.fold)}</details>` : ""}<p style="font-weight:700">${i.q}</p><div class="op">${i.o.map((o, n) => { const sel = tried.has(n), c = done(i) && n === w.key.a && ok ? "ok" : sel && n !== w.key.a ? "no" : ""; return `<button data-n="${n}" class="${c}" ${ok ? "disabled" : ""}><span>（${"ＡＢＣＤ"[n]}）${o}</span>${done(i) && (ok || sel) && X[n] ? `<small>${X[n][1]}：${X[n][2]}</small>` : ""}</button>`; }).join("")}</div><p class="tip ${ok ? "ok" : ""}" role="status">${ok ? "答對了。" + w.key.ex : done(i) ? "橘色那一項的下面寫了為什麼不對。回到文章再讀一次，選別的看看。" : "選了以後，會馬上告訴你為什麼。"}</p>`;
    $$("[data-n]", b).forEach(x => x.onclick = async () => { const n = +x.dataset.n; $$("[data-n]", b).forEach(y => y.disabled = true); const r = await put(i, n); if (r.ok) i.tried = [...tried, n]; VIEW.choice(b, i); side(); });
  },
  text(b, i, o) {      // 問答、寫作、默想共用
    const w = W[i.id] || {}, sent = w.v != null, edit = !sent || w.edit || w.d, val = w.d || w.v || {};
    if (!edit) {
      b.innerHTML = o.head + (i.wh ? `<div class="g3">${i.wh.map((h, n) => `<div><b>${h}</b><p class="mine">${esc(w.v.c[n])}</p></div>`).join("")}</div>` : "") + `<p class="mine">${esc(w.v.t)}</p>` + (o.ref ? o.ref(w.key) : "") + rep(w) + `<div class="act"><button class="b line">改一改</button>${old(i)}</div>` + (o.foot || "");
      $(".act button", b).onclick = () => { W[i.id].edit = 1; VIEW.text(b, i, o); }; return;
    }
    const blk = i.bring ? i.bring.map(k => W[k]?.v?.t).filter(Boolean) : [], pl = i.bring ? (W.e1?.v || []).filter(x => x && x.trim()) : [];
    b.innerHTML = o.head + (blk.length ? `<details class="fd"><summary>我寫過的 ${blk.length} 塊</summary>${blk.map(x => `<p class="mine">${esc(x)}</p>`).join("")}</details>` : "") + (blk.length || pl.length ? '<div class="btns" style="margin:0 0 16px"><button class="b line s" data-bring>把寫過的放進來</button></div>' : "") + (i.wh ? `<div class="g3">${i.wh.map((h, n) => `<label>${h}<textarea class="tx" rows="2" data-c="${n}"></textarea></label>`).join("")}</div>` : "") + `<label>${o.label}<textarea class="tx" rows="${o.rows}" data-t maxlength="6000"></textarea></label>${i.bring ? '<p class="sm mut" data-n></p>' : ""}${o.note ? `<p class="mut" style="margin-top:8px">${o.note}</p>` : ""}${i.chk ? `<fieldset class="chk"><legend>交出去以前，自己檢查</legend>${i.chk.map((x, n) => `<label><input type="checkbox" data-k="${n}" ${val.k?.[n] ? "checked" : ""}>${x}</label>`).join("")}</fieldset>` : ""}<div class="act"><button class="b">${o.go}</button><span class="mut">${o.by}</span></div>` + (sent ? rep(w) : "") + (o.foot || "");
    const t = $("[data-t]", b), C = $$("[data-c]", b); t.value = val.t || ""; C.forEach((c, n) => c.value = val.c?.[n] || ""); const K = $$("[data-k]", b), get = () => ({ t: t.value, ...(C.length ? { c: C.map(c => c.value) } : {}), ...(K.length ? { k: K.map(x => +x.checked) } : {}) }), cnt = () => { const q = $("[data-n]", b); if (q) q.textContent = `${t.value.replace(/\s/g, "").length} 字`; }; cnt();
    [t, ...C, ...K].forEach(x => x.oninput = () => { draft(i, get()); cnt(); }); if (i.k !== "ask" && !T) { const q = el('<div class="btns" style="margin:0 0 14px"><button type="button" class="b line s">帶入畫過的句子</button></div>'); $("button", q).onclick = () => quotes(x => { t.value = (t.value.trim() ? t.value.trimEnd() + "\n" : "") + x; t.oninput(); t.focus(); }); t.closest("label").before(q); } const br = $("[data-bring]", b); if (br) br.onclick = () => { t.value = (t.value.trim() ? t.value.trimEnd() + "\n\n" : "") + (pl.length > 1 ? pl : blk).join("\n\n"); t.oninput(); t.focus(); };
    $(".act button", b).onclick = async e => { const v = get(), m = $(".act span", b); if (C.some(c => !c.value.trim())) { m.textContent = "三格還沒填完，每格寫一個動作就好。"; C.find(c => !c.value.trim()).focus(); return; } if (v.t.trim().length < (i.min || 2)) { m.textContent = i.min ? `再多寫一點，至少 ${i.min} 個字再${EXT() ? "存" : "交"}。` : `先寫一點再${EXT() ? "存" : "交"}。`; t.focus(); return; } e.target.disabled = true; const r = await put(i, v); if (r.ok) { W[i.id].edit = 0; VIEW.text(b, i, o); side(); } else e.target.disabled = false; };
  },
  ask(b, i) { VIEW.text(b, i, { head: i.M ? mats(i.M) : "", label: "我的想法", rows: 3, go: EXT() ? "存起來" : "交給老師", by: EXT() ? i.nk ? "寫好存在你的帳號裡。" : "存起來以後，才看得到參考答案。" : i.nk ? "老師讀完會回你。" : "交出去以後，才看得到參考答案。", ref: k => !k?.a ? "" : `<div class="ref"><h3>參考答案</h3><p>${k.a}</p></div>` }); },
  write(b, i) { VIEW.text(b, i, { head: "", label: i.label || "連成一段話", rows: i.rows || 6, note: i.note ? i.note.join("<br>") : `過關：${i.L[0]}<br>更上一層：${i.L[1]}`, go: EXT() ? "存起來" : "交給老師", by: EXT() ? "存起來以後，才看得到老師的示範。" : "交出去以後，才看得到老師的示範。", ref: k => `<div class="ref"><h3>${k.h || "子蘇老師的示範"}</h3>${k.wa ? `<p class="mut">${k.wa.join("，")}</p>` : ""}${k.h ? k.a.map(x => `<p>${x}</p>`).join("") : `<p>${k.a.join("<br>")}</p>`}</div>` }); },
  med(b, i) { VIEW.text(b, i, { head: "", label: i.label || "今天，我想這樣做", rows: i.rows || 4, note: i.note, go: EXT() ? "存起來" : "寄給老師", by: EXT() ? "存在你的帳號裡，別的孩子看不到。" : "寄出以後老師會讀，也會回信，同學看不到。", foot: i.pr ? `<p class="pray">${i.pr}</p>` : "" }); }
};
const cmax = (s, n) => (s.coin?.[n] || 0) + s.items.filter(i => i.st === n && i.k === "quiz").reduce((a, i) => a + i.per * i.qs.length, 0);
function side() {
  $(".sts").innerHTML = sec.sts.map(([t, n], s) => { const I = sec.items.filter(i => i.st === s), a = I.filter(fin).length, g = GOT[`${id}:${sec.id}.${s}`]; return `<button data-s="${s}" aria-current="${s === st}"><span>${t}</span><small>${a === I.length ? "做完了" : a ? `${a}／${I.length}` : n}${!CN ? "" : `<br>${COINSVG}${g ? `得到 ${g}` : cmax(sec, s)}`}</small></button>`; }).join("");
  $$("[data-s]").forEach(b => b.onclick = () => go(+b.dataset.s, "stay"));
}
const name = s => `${s.n}：${bare(s.t)}`;
/* 寫作的旁邊放原文，寫到一半不用捲回去找 */
const orig = () => { const v = D.verses?.[+sec.id - 1], P = D.text || (v ? [v.r.join("")] : D.one && D.verses ? [D.verses[0].r.join("")] : null); return P ? `<details class="fd og" ${innerWidth >= 860 || P.join("").length < 60 ? "open" : ""}><summary>看原文</summary>${P.map(p => `<p class="kai">${esc(p)}</p>`).join("")}</details>` : ""; };
function go(s, focus = true) {
  const y0 = $(".sts").getBoundingClientRect().top; st = s; side(); const M = $(".mn"), I = sec.items.filter(i => i.st === s), sn = sec.sts.length; M.innerHTML = "";
  const lock = I.find(i => i.after && !done({ id: i.after }) && !T), af = I.find(i => i.after)?.after, ak = af && (T ? full[af].key : W[af]?.key);
  if (lock) { const x = el('<section class="it"><h2>先寫完你的文章</h2><p class="do">你的文章交出去以後，這裡才會打開老師的範文。</p><button class="b">回去寫</button></section>'); $("button", x).onclick = () => go(s - 1); M.append(x); }
  else { if (ak) M.append(el(`<section class="it"><h2>${ak.h}</h2><div class="model">${ak.a.map(x => `<p>${x}</p>`).join("")}</div></section>`));
    I.forEach(i => { const wr = i.k === "write" || i.k === "med", x = el(`<section class="it${wr ? " wr" : ""}" id="i-${i.id}">${wr ? "<header>" : ""}<h2>${i.t}</h2>${i.k === "med" ? `<p class="med">${i.do}</p>` : i.do ? `<p class="do">${i.do}</p>` : ""}${wr ? orig() + "</header>" : ""}<div></div></section>`); M.append(x); VIEW[i.k]($(":scope>div", x), i); x.addEventListener("click", e => e.target.closest("[data-old]") && showOld(i)); const w = W[i.id]; if (w && w.seen === 0) { w.seen = 1; api("/c/seen", { ...auth(), lesson: id, item: i.id }); } }); }
  /* 第一站的最上面：原文；「開始以前」放歌 */
  if (s === 0 && AU) { const v = D.verses?.[+sec.id - 1], x = document.createElement("div"); if (sec.id === "0" && D.song) { M.prepend(x); song(x, D.song, AU); } else if (v) { const q = el('<section class="it"><h2>先讀原文</h2><p class="do">跟著朗讀唸一遍，再往下做。</p><div></div></section>'); M.prepend(q); verse($("div", q), v, AU); } }
  const n = L.secs.indexOf(sec), to = L.secs[n + 1], pick = "lesson.html?id=" + id, nx = el(`<div class="nx">${s === sn - 1 ? `<a class="b line" href="${pick}">${D.one ? "回到這一篇" : "回去選一節"}</a>` : ""}${s < sn - 1 ? `<button class="b lamp">下一站：${sec.sts[s + 1][0]}</button>` : to && sec.id !== "0" ? `<button class="b lamp">接著做，${name(to)}</button>` : ""}</div>`); M.append(nx);
  if (s === sn - 1 && sec.id === "0") { const a = $("a", nx); a.className = "b lamp"; a.textContent = "選一節開始做"; }
  const nb = $("button", nx); if (nb) nb.onclick = () => s < sn - 1 ? go(s + 1) : open(to, 0);
  /* 點分頁：畫面停在原處，只換內容；按「下一站」或影片播完：回到這一節的開頭 */
  MARK.on(M, `${id}:${sec.id}`, `${L.title}　${name(sec)}`);
  if (focus) mini();
  if (focus === "stay") { scrollBy({ top: $(".sts").getBoundingClientRect().top - y0, behavior: "instant" }); $(`.sts [data-s="${s}"]`).focus({ preventScroll: true }); }
  else if (focus) { if (innerWidth >= 860) scrollTo(0, 0); else ($(".mini") || $(".sts")).scrollIntoView(); }
}
/* 一節：影片在上，占滿整個寬度；看完或開始寫，影片就收成一條，四站接在下面 */
function open(s, k, item) {
  AU?.pause(); sec = s; $("#ti").innerHTML = `<span class="nb">${L.title}</span>　<span class="nb">${name(s)}</span>`; document.title = `${L.title} ${s.n}｜線上講義`; const sg = $("#stg"), f = vid(V, s.film), v = D.verses?.[+s.id - 1], began = s.items.some(done);
  A.innerHTML = `<nav class="sts" aria-label="這一節的站"></nav>${T ? '<p class="mut">你是用老師帳號打開的，可以投影示範，寫的字不會留下來。</p>' : ""}<main class="mn"></main>`; $("#au")?.remove(); AU = null;
  if (s.audio) { AU = new Audio(s.audio); AU.id = "au"; AU.preload = "none"; document.body.append(AU); }
  sg.innerHTML = ""; sg.className = ""; big = mini = () => { };
  if (s.film && (f.y || AU)) {
    const hear = s.id === "0" ? "聽整首歌" : "聽這一節", again = f.y ? "再看一次影片" : s.id === "0" ? "再聽一次歌" : "再聽一次";
    const S = stage(sg, { img: s.img, ...f, t: `${name(s)}`, k: s.film, lesson: id, audio: AU, hear, cap: v ? v.r.join("<br>") : "", lines: s.id === "0" ? D.song?.lines : null, go: f.y ? "先寫，等一下再看" : "開始寫", onGo: () => go(st), onEnd: () => f.y && go(st) });
    big = () => { S.poster(); scrollTo(0, 0); f.y ? S.play() : AU.play(); };
    mini = () => { if (!$(".scr", sg)) return; if (f.y) AU?.pause(); sg.className = "night mini"; sg.innerHTML = `<div class="w"><img src="${s.img}" alt=""><button class="b line s">${again}</button></div>`; $("button", sg).onclick = () => big(); };
    if (item || began) mini();
  }
  go(k, false); scrollTo(0, 0); if (item) $("#i-" + item)?.scrollIntoView();
  history.replaceState(null, "", `learn.html?id=${id}&s=${s.id}`);
}
(async () => {
  if (!who()) return location.replace("index.html"); beat(); $("#bk").href = "lesson.html?id=" + id;
  const [r, p, d] = await Promise.all([api(T ? "/t/c/get" : "/c/get", { ...auth(), lesson: id }), pub(), getJSON(`data/${id}.json`).catch(() => ({}))]); D = d; if (D.one) $("#bk").textContent = "回到這一篇"; if (gone(r)) return;
  if (!r.ok) { A.innerHTML = `<main class="mn"><h2>這一篇的線上講義還沒放上來</h2><p style="margin:8px 0 18px">先去讀原文、聽歌。</p><a class="b" href="lesson.html?id=${esc(id)}">回到這一篇</a></main>`; return; }
  L = r.L; L.secs = L.secs.filter(s => !s.play && !s.seg); if (!L.secs.length) return location.replace("lesson.html?id=" + id); V = vids(p, id, D); if (T) full = Object.fromEntries(L.secs.flatMap(s => s.items).map(i => [i.id, i])); else { W = r.w; GOT = r.got || {}; CN = !!r.purse; }
  const it = P.get("i"), I = L.secs.flatMap(s => s.items.map(i => [s, i])), hit = I.find(([, i]) => i.id === it), s0 = L.secs.find(s => s.id === P.get("s")), next = I.find(([s, i]) => (!s0 || s === s0) && !fin(i) && !(i.k === "leaf" && done(i)));
  if (hit) open(hit[0], hit[1].st, it); else if (s0) open(s0, next ? next[1].st : 0); else if (next) open(next[0], next[1].st); else open(L.secs[0], 0);
  if (!T) { sv.textContent = "寫的字會自動存"; gotCoin(r); }
})();
