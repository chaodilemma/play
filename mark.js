/* 畫重點：螢光筆記住「畫到哪幾個字」，換裝置、換字的大小都對得準；紅筆、藍筆記住「畫在哪一段的哪個位置」。
   打字：點在字上，寫在那個字的上方；點在空白處，從那裡開始寫；兩種都跟著最近的字走。長的句子用便條。
   MARK.on(紙, 頁碼, 頁名)：紙＝要畫的那一塊；頁碼像 dp001:text。登入的存進帳號，沒登入的只存在這台裝置。
   做法參考子蘇的〈國文錯題重練〉 */
const MARK = (() => {
  const HC = { y: ["#FFE24A", "重點"], p: ["#FF9CC6", "看不懂"], b: ["#8CCBFF", "想到自己"] }, PC = { r: "#C8281E", b: "#1D56C4" };
  const SEL = "p,li,h2,h3,h4,td,th,.op>div,.op button,.ln,.wds>div,.kai>div,.poem p", SKIP = ".mkx,.nb,.msg,.tip,.act,.nx,.word,.sts,.rb,.rd,.score,.lvs,[role=status],label,form,.vs .sm,.wh";
  const TIP = { sel: "可以按題目、點字看注釋了。要畫的時候，再選一枝筆。", y: "黃色畫重點。按住字拖過去，點一下就畫整句。", p: "粉紅色畫看不懂的地方。", b: "藍色畫讓你想到自己的句子。", pr: "紅筆可以圈、可以寫。", pb: "藍筆可以圈、可以寫。", n: "點一個字，寫在它的上方；點空白處，就從那裡寫。", nt: "點一個地方貼便條，適合寫長的句子。", e: "擦過去，碰到的筆跡就不見。" };
  let see = false, io, sh, doc, ttl, M = [], tool = "sel", hid = false, big = 0, open = false, U = [], B = [], ver = 0, live = null, mo, ro, raf = 0, tm = 0, at = 0, dirty = false, seq = 0, ox, svg, pad, nts, bar, pill, cv, pop, hint = null, col = "r";
  const key = d => `mk-${scope()}-${d || doc}`, api1 = p => (who() === "t" ? "/t" : "") + p, NS = "http://www.w3.org/2000/svg";
  /* ── 紙上的字 ── */
  const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  function scan() {
    ver++; const seen = {}; B = []; if (!sh) return;
    for (const e of sh.querySelectorAll(SEL)) {
      if (e.closest(SKIP) || e.classList.contains("b") || [...e.querySelectorAll(SEL)].some(x => !x.closest(SKIP))) continue;
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("small,.an,.mkx") ? 2 : 1 }), N = []; let s = "", n; while (n = w.nextNode()) { N.push([n, s.length]); s += n.data; } if (!s.trim()) continue;
      let k = hash(s.replace(/\s/g, "")); seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) k += "-" + seen[k]; B.push({ e, k, s, N });
    }
    lines();
  }
  const O0 = () => { const r = sh.getBoundingClientRect(); return [r.left + sh.clientLeft - sh.scrollLeft, r.top + sh.clientTop - sh.scrollTop]; };
  const box = e => { const a = e.getBoundingClientRect(), o = O0(); return { x: a.left - o[0], y: a.top - o[1], w: a.width, h: a.height }; }, here = e => { const o = O0(); return [e.clientX - o[0], e.clientY - o[1]]; };
  /* 每個字在哪裡，畫的時候才算，算一次就記住 */
  const chars = b => { if (b.v === ver) return b.c; const o = O0(); b.c = []; for (const [n, s] of b.N) for (let i = 0; i < n.data.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects(), a = q[q.length - 1]; if (a && a.width) b.c.push([s + i, a.left - o[0], a.top - o[1], a.width, a.height]); } b.v = ver; return b.c; };
  const near = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)), blockAt = (x, y, lim = 1e9) => { let m = lim, k = -1; B.forEach((b, i) => { const r = box(b.e); if (!r.w) return; const d = near(r, x, y); if (d < m) { m = d; k = i; } }); return k; };
  const charAt = (x, y, lim) => { const i = blockAt(x, y, lim); if (i < 0) return; let m = 1e9, c = 0; for (const [k, a, t, w, h] of chars(B[i])) { const d = Math.max(t - y, 0, y - t - h) * 6 + Math.max(a - x, 0, x - a - w); if (d < m) { m = d; c = k; } } return m < 1e9 ? [i, c] : undefined; };
  /* 文章改過字，段落的記號就會變；用畫過的那幾個字再找一次 */
  const find = m => { let b = B.find(b => b.k === m.k); if (b && (m.t !== "h" || b.s.slice(m.a, m.b) === m.x)) return b; if (m.t === "h") for (const c of B) { const i = c.s.indexOf(m.x); if (i >= 0 && m.x.length > 1) { m.k = c.k; m.a = i; m.b = i + m.x.length; return c; } } return m.t === "h" ? null : b; };
  /* ── 畫出來 ── */
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!sh) return; if (!sh.isConnected) return off(); if (!ox.isConnected) sh.append(ox); scan(); draw(); }); };
  const pts = m => { const b = find(m); if (!b) return null; const r = box(b.e); if (!r.w) return null; const o = []; for (let i = 0; i < m.p.length; i += 2) o.push([r.x + m.p[i] * r.w / m.w, r.y + m.p[i + 1] * r.h / m.h]); return o; };
  const dOf = p => { let d = `M${p[0]}`; if (p.length < 3) return d + `L${p[1] || [p[0][0] + .1, p[0][1]]}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`; return d + `L${p[p.length - 1]}`; };
  const pen = (c, p) => `<path d="${dOf(p)}" stroke="${PC[c]}" stroke-width="${big ? 4 : 2.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* 只量字，不量外面的按鈕，色塊才會一樣高 */
  const rects = (b, i, j) => { const o = []; for (const [n, s] of b.N) { const x = Math.max(0, i - s), y = Math.min(n.data.length, j - s); if (y <= x) continue; const r = document.createRange(); r.setStart(n, x); r.setEnd(n, y); for (const q of r.getClientRects()) if (q.width >= 1) o.push(q); } return o; };
  const hl = (b, i, j, c) => { const o = O0(), L = []; for (const q of rects(b, i, j)) { const x = q.left - o[0], y = q.top - o[1], l = L.at(-1); if (l && Math.abs(l[1] - y) < 6 && x <= l[0] + l[2] + 3) { l[2] = Math.max(l[2], x + q.width - l[0]); l[3] = Math.max(l[3], q.height); } else L.push([x, y, q.width, q.height]); } return L.map(([x, y, w, h]) => `<rect x="${x - 1}" y="${y}" width="${w + 2}" height="${h}" rx="4" fill="${HC[c][0]}"/>`).join(""); };
  function draw() {
    if (!sh) return; for (const s of [svg, pad]) s.style.height = "0"; const H = sh.scrollHeight, W = sh.clientWidth; for (const s of [svg, pad]) { s.style.height = H + "px"; s.style.width = W + "px"; } let a = "", z = "";
    if (!hid) for (const m of M) { if (m.t === "h") { const b = find(m); if (b && box(b.e).w) a += hl(b, m.a, m.b, m.c); } else if (m.t === "p") { const p = pts(m); if (p) z += pen(m.c, p); } }
    if (live?.h) for (const [i, x, y] of span(live.a, live.b)) a += hl(B[i], x, y, tool); if (live?.p) z += pen(live.c, live.p); 
    if (!hid) for (const m of M) if (m.st === "a") { const b = own(m); if (b && seeable(b)) z += under(b, m.a, m.b, m.c); }
    const h = hint || editing(); if (h?.b && h.st === "a") { a += tint(h.b, h.a, h.z, h.c || col); if (hint) z += under(h.b, h.a, h.z, h.c || col); } svg.innerHTML = a + z; place();
  }
  /* ── 打的字落在哪裡 ──
     每一則都是 t:"n"。st:"a" 旁注，寫在第 a 到 b 個字的上方；st:"w" 寫在空白處，o 是離第 a 個字幾個字寬；st:"n" 便條；沒有 st 的是以前寫的，照樣是小框。
     x 是那幾個字，q、qi 是前後文，文章改過字也找得回來 */
  const LH = new Map(), aside = m => m.st === "a" || m.st === "w", coarse = matchMedia("(pointer:coarse)");
  const seeable = b => { const d = b.e.closest("details:not([open])"); return !(d && !b.e.closest("summary")) && box(b.e).w > 0; };
  const own = m => {
    const n = m.x?.length, b = B.find(b => b.k === m.k); if (!n) return null; if (b && b.s.slice(m.a, m.b) === m.x) return b;
    for (const c of b ? [b, ...B] : B) { const i = c.s.indexOf(m.q); if (i >= 0) { m.k = c.k; m.a = i + m.qi; m.b = m.a + n; return c; } } return null;
  };
  /* 這一段的字多大、行多高 */
  const em = b => { if (b.z?.[0] !== ver) { const s = getComputedStyle(b.e), f = parseFloat(s.fontSize); b.z = [ver, f, parseFloat(s.lineHeight) || f * 1.5]; } return b.z; };
  const mz = () => big ? [1, .85, 1, 1.25, 1.5, 1.8, 2.2][big] : 1, fA = b => { const [, f, l] = em(b); return Math.max(14, Math.min(18 * mz(), f * .7, (l - f) * .98)); }, fW = b => Math.max(16, Math.min(22 * mz(), em(b)[1] * .92));
  const midY = c => c[2] + c[4] / 2, row = (b, c) => chars(b).filter(q => Math.abs(midY(q) - midY(c)) < c[4] * .5).sort((p, q) => p[1] - q[1]);
  /* 旁注至少要 14px；行距不夠的那一段先撐開一點，才不會壓到上一行 */
  function lines() {
    const had = LH.size; for (const [e, v] of LH) e.style.lineHeight = v; LH.clear(); if (had) ver++; if (hid || !sh) return;
    for (const m of M) { if (m.st !== "a") continue; const b = own(m); if (!b || LH.has(b.e)) continue; const s = getComputedStyle(b.e), f = parseFloat(s.fontSize), l = parseFloat(s.lineHeight) || f * 1.5; if (l - f < 16) { LH.set(b.e, b.e.style.lineHeight); b.e.style.lineHeight = f + 18 + "px"; } }
    if (LH.size) ver++;
  }
  /* 紙上所有的字和圖佔了哪裡：空白處的字碰到它們，就改放到字的上方 */
  let wall = { v: -1, a: [], b: [] };
  function walls() {
    if (wall.v === ver) return wall; const o = O0(), a = [], b = [], mine = new Set(B.map(b => b.e)), w = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(".mkx") ? 2 : n.data.trim() ? 1 : 2 }); let n;
    const add = (L, q) => q.width > 1 && L.push([q.left - o[0], q.top - o[1] + q.height * .14, q.width, q.height * .72]);
    while (n = w.nextNode()) { const e = n.parentElement, d = e.closest("details:not([open])"); if (d && !e.closest("summary")) continue; let p = e; while (p && p !== sh && !mine.has(p)) p = p.parentElement; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { add(a, q); if (p === sh || !p) add(b, q); } }
    for (const e of sh.querySelectorAll("img,textarea,input,canvas,video,button,select")) { if (ox.contains(e)) continue; const d = e.closest("details:not([open])"); if (d && !e.closest("summary")) continue; let p = e; while (p && p !== sh && !mine.has(p)) p = p.parentElement; if (p !== sh && p) continue; for (const L of [a, b]) add(L, e.getBoundingClientRect()); }
    return wall = { v: ver, a, b };
  }
  const hit = (x, y, w, h, L = walls().a) => L.some(q => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]);
  const inB = (x, y, g = 0) => B.find(b => { const r = box(b.e); return r.w && x >= r.x - g && x <= r.x + r.w + g && y >= r.y - g && y <= r.y + r.h + g && seeable(b); });
  /* 點在 (x, y)，字要寫在哪裡 */
  const word = (b, i) => { let a = i, z = i + 1; const h = M.find(m => m.t === "h" && m.k === b.k && m.a <= i && m.b > i && find(m) === b); if (h) return [h.a, h.b]; if (/[A-Za-z0-9'’]/.test(b.s[i])) { while (a > 0 && /[A-Za-z0-9'’]/.test(b.s[a - 1])) a--; while (z < b.s.length && /[A-Za-z0-9'’]/.test(b.s[z])) z++; } return [a, z]; };
  const onto = (b, c) => { const [a, z] = word(b, c[0]); return { st: "a", b, a, z, c }; };
  function spot(x, y) {
    let b = inB(x, y, 4);
    if (b) {
      const C = chars(b); if (!C.length) return null; let c = C[0], m = 1e9; for (const q of C) { const d = Math.abs(midY(q) - y); if (d < m) { m = d; c = q; } }
      const R = row(b, c), L = R.at(-1), end = L[1] + L[3], F = em(b)[1], PU = q => /[，。！？；：、「」『』（）〈〉《》…—\s]/.test(b.s[q[0]]), T = R.filter(q => !PU(q)), near = () => (T.length ? T : R).reduce((p, q) => Math.abs(q[1] + q[3] / 2 - x) < Math.abs(p[1] + p[3] / 2 - x) ? q : p);
      if (x <= end + F * .5) return onto(b, near()); const f = fW(b), last = T.at(-1) || L;
      if (sh.clientWidth - 6 - x < f * 5 || hit(x, midY(L) - f * .5, f * 5, f)) { const s = end + F * .5, room = sh.clientWidth - 6 - s; if (room < f * 5 || hit(s, midY(L) - f * .5, f * 5, f)) return onto(b, last); x = Math.min(x, sh.clientWidth - 6 - f * 5); }
      return { st: "w", b, c: L, x, y: midY(L), f };
    }
    if (hit(x, y, 1, 1, walls().b)) return null;
    let m = 1e9, k; for (const q of B) { const r = box(q.e); if (!r.w || !seeable(q)) continue; const d = near(r, x, y); if (d < m) { m = d; k = q; } } if (!k) return null; b = k;
    let c, g = 1e9; for (const q of chars(b)) { const d = Math.hypot(x - q[1], y - midY(q)); if (d < g) { g = d; c = q; } } if (!c) return null; const f = fW(b); x = Math.min(x, sh.clientWidth - 6 - f * 5);
    return hit(x, y - f * .5, f * 3, f) ? onto(b, c) : { st: "w", b, c, x, y, f };
  }
  /* 把落點寫進那一則；k、w、h、p 照舊寫，沒更新的舊網頁也打得開 */
  function put(m, g) {
    const b = g.b, r = box(b.e), a = g.st === "a" ? g.a : g.c[0], z = g.st === "a" ? g.z : a + 1, i = Math.max(0, a - 5); m.st = g.st; m.k = b.k; m.a = a; m.b = z; m.x = b.s.slice(a, z); m.q = b.s.slice(i, z + 5); m.qi = a - i;
    m.w = Math.round(r.w); m.h = Math.round(r.h); const F = em(b)[1]; if (g.st === "w") { m.o = [+((g.x - g.c[1]) / F).toFixed(2), +((g.y - midY(g.c)) / F).toFixed(2)]; m.p = [Math.round(g.x - r.x), Math.round(g.y - r.y - 14)]; } else { delete m.o; m.p = [Math.round(g.c[1] - r.x), Math.round(g.c[2] - r.y - 14)]; } return m;
  }
  const where = m => { const b = own(m); if (!b || !seeable(b)) return null; const c = chars(b).find(c => c[0] >= m.a && c[0] < m.b); return c && { b, c }; };
  const tint = (b, i, j, c) => { const o = O0(); return rects(b, i, j).map(q => `<rect x="${q.left - o[0] - 1}" y="${q.top - o[1] + q.height * .08}" width="${q.width + 2}" height="${q.height * .84}" rx="4" fill="${c === "r" ? "#FFD9D3" : "#D5E4FF"}"/>`).join(""); };
  const under = (b, i, j, c) => { const o = O0(); return rects(b, i, j).map(q => { const y = q.top - o[1] + q.height * .9; return `<line x1="${q.left - o[0] + 1}" x2="${q.right - o[0] - 1}" y1="${y}" y2="${y}" stroke="${PC[c]}" stroke-width="1.8" stroke-dasharray="3 3"/>`; }).join(""); };
  const old = d => { const p = hid ? null : pts(d.m); d.hidden = !p; if (!p) return; const t = d.lastChild; t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; d.style.left = Math.max(0, Math.min(p[0][0], sh.clientWidth - d.offsetWidth - 4)) + "px"; d.style.top = p[0][1] + "px"; };
  function place() {
    const W = sh.clientWidth - 6, A = [];
    for (const d of nts.children) {
      if (!d.up) { old(d); continue; } const g = hid ? null : where(d.m); d.hidden = !g; if (!g) continue; const { b, c } = g, F = em(b)[1], ed = d.classList.contains("mk-ed"), S = d.style, m = d.m; let st = ed ? d.st || m.st : m.st;
      if (st === "w") { const f = fW(b), x = Math.max(2, c[1] + m.o[0] * F), y = midY(c) + m.o[1] * F, lh = f * 1.4; S.fontSize = f + "px"; S.maxWidth = "none"; d.className = `mku mk-w mk-one${ed ? " mk-ed" : ""}`; const w = Math.min(d.offsetWidth, W - x);
        if (!ed && (W - x < f * 4.5 || hit(x, y - f * .5, w, f))) st = "a"; else { d.classList.remove("mk-one"); S.maxWidth = W - x + "px"; S.left = x + "px"; S.top = y - lh / 2 + "px"; if (!ed && d.offsetHeight > lh * 1.5 && hit(x, y + lh / 2, Math.min(d.offsetWidth, W - x), d.offsetHeight - lh * 1.1)) d.classList.add("mk-one"); } }
      if (ed) d.st = st;
      if (st === "a") { const f = fA(b), up = ed && (coarse.matches || f < 16), fe = up ? Math.max(18, f) : f; S.fontSize = fe + "px"; S.maxWidth = "none"; d.className = `mku mk-a${ed ? " mk-ed" : " mk-one"}${up ? " mk-big" : ""}`; const y = midY(c) - F / 2;
        if (ed) { S.maxWidth = W - 4 + "px"; if (d.offsetHeight > fe * 2) d.classList.add("mk-big"); const h = d.offsetHeight; S.left = Math.max(2, Math.min(c[1], W - d.offsetWidth)) + "px"; S.top = y - h + "px"; } else A.push({ d, x: c[1], y, f, w: d.offsetWidth + 1, r: midY(c) }); }
    }
    /* 同一行的旁注排開：先往左讓，還是太長才收成「……」，點一下看全部 */
    A.sort((p, q) => p.r - q.r || p.x - q.x); const R = []; for (const a of A) { const l = R.at(-1); l && Math.abs(l[0].r - a.r) < a.f ? l.push(a) : R.push([a]); }
    for (const L of R) { L.sort((p, q) => p.x - q.x); let lim = W; for (let i = L.length - 1; i >= 0; i--) { const a = L[i], pre = L[i - 1], lo = pre ? pre.x + Math.min(pre.w, pre.f * 3) + 8 : 2, x = Math.min(Math.max(lo, Math.min(a.x, lim - a.w)), Math.max(2, lim - a.f * 3)); a.d.style.maxWidth = Math.max(a.f * 2, lim - x) + "px"; a.d.style.left = x + "px"; a.d.style.top = a.y - a.d.offsetHeight + "px"; lim = x - 8; } }
    const e = editing()?.d; if (e) e.classList.toggle("mk-gi", e.offsetLeft + e.offsetWidth + 30 > sh.clientWidth); pop.hidden = !e || !e.pop || e.hidden; if (!pop.hidden) { const t = e.offsetTop - pop.offsetHeight - 8; pop.style.left = Math.max(2, Math.min(e.offsetLeft, W - pop.offsetWidth)) + "px"; pop.style.top = (t + sh.getBoundingClientRect().top - (big ? sh.scrollTop : 0) < 6 ? e.offsetTop + e.offsetHeight + em(own(e.m))[1] * 1.5 : t) + "px"; }
  }
  const editing = () => { const d = nts && [...nts.children].find(d => d.up && d.classList.contains("mk-ed")); if (!d) return null; const b = own(d.m); return { d, b, st: d.m.st, a: d.m.a, z: d.m.b, c: d.m.c }; };
  const span = (a, b) => { if (a[0] > b[0] || a[0] === b[0] && a[1] > b[1]) [a, b] = [b, a]; const o = []; for (let i = a[0]; i <= b[0]; i++) if (box(B[i].e).w) o.push([i, i === a[0] ? a[1] : 0, i === b[0] ? b[1] + 1 : B[i].s.length]); return o; };
  /* ── 記下來 ── */
  const snap = () => { U.push(JSON.stringify(M)); if (U.length > 60) U.shift(); }, set = a => { M = a; save(); draw(); tools(); };
  function save() { at = Date.now(); dirty = true; const v = { m: M }; LS.set(key(), JSON.stringify({ v, at, t: ttl, dirty: 1 })); if (!who()) return say(); clearTimeout(tm); tm = setTimeout(push, 1100); }
  async function push() { clearTimeout(tm); tm = 0; if (!dirty || !who() || !doc) return; const d = doc, a = at, k = key(), v = { m: M }, t = ttl; const r = await api(api1("/n/put"), { ...auth(), doc: d, v: v.m.length ? v : null, t }); if (r.ok) { if (a === at && d === doc) dirty = false; try { const o = JSON.parse(LS.get(k)); if (o.at === a) { delete o.dirty; LS.set(k, JSON.stringify(o)); } } catch (e) { } } else if (r.err !== "path" && d === doc) { bar && say("還沒存到，等一下會再試。"); tm = setTimeout(push, 9000); } }
  addEventListener("pagehide", () => { if (tm && dirty && who()) { clearTimeout(tm); navigator.sendBeacon?.(API + api1("/n/put"), JSON.stringify({ ...auth(), doc, v: M.length ? { m: M } : null, t: ttl })); } });
  function addH(c, S) {
    snap(); let L = M; for (const [i, a0, b0] of S) { const b = B[i]; let a = a0, z = b0; while (a < z && /\s/.test(b.s[a])) a++; while (z > a && /\s/.test(b.s[z - 1])) z--; if (z <= a) continue; const o = [];
      for (const m of L) { if (m.t !== "h" || m.k !== b.k || m.b < a || m.a > z || (m.c !== c && (m.b === a || m.a === z))) { o.push(m); continue; } if (m.c === c) { a = Math.min(a, m.a); z = Math.max(z, m.b); continue; } if (m.a < a) o.push({ ...m, b: a, x: b.s.slice(m.a, a) }); if (m.b > z) o.push({ ...m, a: z, x: b.s.slice(z, m.b) }); }
      o.push({ t: "h", c, k: b.k, a, b: z, x: b.s.slice(a, z) }); L = o; } set(L);
  }
  const pos = (m, x, y) => { const b = B[blockAt(x, y)]; if (!b) return false; const r = box(b.e); m.k = b.k; m.w = Math.round(r.w); m.h = Math.round(r.h); m.p = [Math.round(x - r.x), Math.round(y - r.y)]; return true; };
  /* ── 打字 ── */
  function notes() { nts.textContent = ""; M.filter(m => m.t === "n").forEach(m => aside(m) ? up(m) : card(m)); }
  /* 正在寫的那一則先收好 */
  const shut = () => { if (nts?.contains(document.activeElement)) document.activeElement.blur(); };
  /* 滑鼠移到哪裡，先看見字會寫在哪裡 */
  function aim(x, y) {
    const g = x == null || tool !== "n" ? null : spot(x, y); if (!g && !hint && cv?.hidden !== false) return; const same = g && hint && g.b === hint.b && g.a === hint.a; hint = g?.st === "a" ? { ...g, c: col } : null;
    if (cv) { cv.hidden = !g; if (g) { const a = g.st === "a", f = a ? fA(g.b) : g.f, h = f * 1.2, t = a ? midY(g.c) - em(g.b)[1] / 2 - h : g.y - h / 2; cv.style.cssText = `left:${a ? chars(g.b).find(c => c[0] >= g.a)[1] : g.x}px;top:${t}px;height:${h}px;background:${PC[col]}`; } } if (!same) draw();
  }
  function write(x, y, was) {
    if (tool === "nt") { if (was) return; const m = { t: "n", st: "n", c: col, s: "" }; if (!pos(m, x, y - 14)) return; M = [...M, m]; const t = card(m); place(); t.focus({ preventScroll: true }); return tools(); }
    const g = spot(x, y); if (!g) return say("這裡不能寫。點文章裡的字，或旁邊的空白處。"); if (was && g.st === "w") return;
    /* 那個字上面已經寫過，就接著改那一則 */
    if (g.st === "a") { const d = [...nts.children].find(d => d.up && !d.hidden && own(d.m) === g.b && d.m.a < g.z && d.m.b > g.a && (d.m.st === "a" || d.classList.contains("mk-a"))); if (d) return edit(d, true); }
    const m = put({ t: "n", c: col, s: "" }, g); M = [...M, m]; const d = up(m); lines(); edit(d); tools();
  }
  function up(m) {
    const d = document.createElement("div"); d.up = true; d.m = m; d.className = "mku"; d.style.setProperty("--c", PC[m.c]); d.innerHTML = '<i class="mk-gr" title="拖到別的字上"></i><span></span><textarea rows="1" maxlength="500" enterkeyhint="done" autocomplete="off" spellcheck="false" placeholder="寫在這裡"></textarea>';
    const [gr, sp, t] = d.children, show = () => sp.textContent = m.s || (d.classList.contains("mk-ed") ? "寫在這裡" : ""); t.value = m.s; show(); t.setAttribute("aria-label", `寫在「${m.x}」旁邊的字`); d.show = show;
    t.oninput = () => { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n\s*/g, " "); m.s = t.value; show(); save(); place(); };
    t.onkeydown = e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); t.blur(); } };
    t.onblur = () => end(d); let g = null, skip = 0;
    /* 拖著走：滑鼠隨時可以；手指要先選「打字」，平常滑動頁面才不會誤搬 */
    d.onpointerdown = e => { const ed = d.classList.contains("mk-ed"), h = e.target === gr; if (e.button || ed && !h) return; if (ed) e.preventDefault(); if (!h && !(nts.classList.contains("mk-go") || open && tool === "sel" && e.pointerType === "mouse")) return; const w = where(m); if (!w) return; const o = here(e); g = { o, x: m.st === "a" ? w.c[1] + w.c[3] / 2 : w.c[1] + m.o[0] * em(w.b)[1], y: m.st === "a" ? midY(w.c) : midY(w.c) + m.o[1] * em(w.b)[1] }; d.setPointerCapture(e.pointerId); };
    d.onpointermove = e => { if (!g) return; const p = here(e), x = p[0] - g.o[0], y = p[1] - g.o[1]; if (!g.mv && Math.hypot(x, y) < 7) return; g.mv = 1; d.classList.add("mk-mv"); d.style.translate = `${x}px ${y}px`; g.to = spot(g.x + x, g.y + y); hint = g.to?.st === "a" ? { ...g.to, c: m.c } : null; draw(); d.classList.add("mk-mv"); };
    d.onpointerup = d.onpointercancel = e => { const q = g; if (!q) return; g = null; d.style.translate = ""; d.classList.remove("mk-mv"); hint = null; if (!q.mv) return; skip = performance.now(); if (e.type === "pointerup" && q.to) { const ed = d.classList.contains("mk-ed"); if (!ed) snap(); put(m, q.to); d.st = m.st; t.setAttribute("aria-label", `寫在「${m.x}」旁邊的字`); save(); lines(); } draw(); tools(); };
    d.onclick = e => { if (performance.now() - skip < 350 || d.classList.contains("mk-ed")) return; edit(d, true); }; nts.append(d); return d;
  }
  function edit(d, again) {
    const t = d.lastChild; shut(); if (!d.isConnected) return; const m = d.m; d.was = JSON.stringify(M.filter(x => x !== m || m.s)); d.st = d.classList.contains("mk-a") ? "a" : m.st; d.pop = !!again; d.classList.add("mk-ed"); d.show(); t.value = m.s; draw(); t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); look();
  }
  function end(d) {
    if (!d.isConnected || d.was == null) return; const was = d.was, m = d.m; d.was = null; d.pop = false; d.st = ""; d.classList.remove("mk-ed", "mk-big"); if (!m.s.trim()) { d.remove(); M = M.filter(x => x !== m); } else d.show();
    if (was !== JSON.stringify(M)) { U.push(was); save(); } lines(); draw(); tools(); if (d.isConnected && d.classList.contains("mk-one") && d.children[1].scrollWidth > d.children[1].clientWidth + 2) say("字比較多，點一下看全部。長的句子用「便條」比較好讀。");
  }
  function pops() {
    pop.onpointerdown = pop.onmousedown = e => e.preventDefault();
    pop.onclick = e => { const b = e.target.closest("button"), d = editing()?.d; if (!b || !d) return; const D = b.dataset, m = d.m; if ("c" in D) { m.c = col = m.c === "r" ? "b" : "r"; d.style.setProperty("--c", PC[m.c]); save(); draw(); } else if ("x" in D) { m.s = ""; d.lastChild.blur(); } else d.lastChild.blur(); };
  }
  /* 手機跳出鍵盤，把正在寫的地方捲到看得見 */
  const look = () => { const d = editing()?.d; if (!d) return; const v = window.visualViewport, h = v ? v.offsetTop + v.height : innerHeight, r = d.getBoundingClientRect(), lo = Math.min(h - 24, innerHeight - (bar && !bar.hidden && h > innerHeight - 80 ? bar.offsetHeight : 0) - 12), t = (v?.offsetTop || 0) + 60; if (r.bottom + 44 > lo) scr(r.bottom + 44 - lo); else if (r.top < t) scr(r.top - t); };
  window.visualViewport?.addEventListener("resize", () => setTimeout(look, 60));
  /* 便條，還有以前寫的小框 */
  function card(m) {
    const d = document.createElement("div"); d.className = "mkn"; d.m = m; d.style.setProperty("--c", PC[m.c]); d.innerHTML = '<div><button data-v>移動</button><button data-c>換色</button><button data-x>刪除</button></div><textarea rows="1" maxlength="500" aria-label="打字的筆記" placeholder="寫在這裡"></textarea>';
    const t = d.lastChild, v = $("[data-v]", d); t.value = m.s; let was; $$("button", d).forEach(b => b.onmousedown = e => e.preventDefault());
    t.onfocus = () => was = JSON.stringify(M.filter(x => x !== m || m.s)); t.oninput = () => { m.s = t.value; save(); place(); }; t.onblur = () => { if (!d.isConnected) return; if (!m.s.trim()) { d.remove(); if (was) U.push(was); was = null; return set(M.filter(x => x !== m)); } if (was && was !== JSON.stringify(M)) { U.push(was); tools(); } was = null; };
    $("[data-c]", d).onclick = () => { m.c = m.c === "r" ? "b" : "r"; if (m.st) col = m.c; d.style.setProperty("--c", PC[m.c]); save(); }; $("[data-x]", d).onclick = () => { snap(); was = null; d.remove(); set(M.filter(x => x !== m)); };
    /* 以前寫的小框，拖到字上放開，就變成那個字上方的旁注；新的便條怎麼拖都是便條 */
    const on = q => { if (m.st || !m.s.trim()) return null; const p = here(q), g = spot(...p); return g?.st === "a" && rects(g.b, g.a, g.z).some(r => q.clientX > r.left - 2 && q.clientX < r.right + 2 && q.clientY > r.top && q.clientY < r.bottom) ? g : null; };
    v.onpointerdown = e => { e.preventDefault(); v.setPointerCapture(e.pointerId); const o = here(e), x = d.offsetLeft, y = d.offsetTop; let g = null, mv = 0; snap(); v.onpointermove = q => { const n = here(q); mv ||= Math.hypot(n[0] - o[0], n[1] - o[1]) > 6; g = mv ? on(q) : null; hint = g && { ...g, c: m.c }; draw(); d.classList.toggle("mk-mv", !!g); d.style.left = x + n[0] - o[0] + "px"; d.style.top = y + n[1] - o[1] + "px"; }; v.onpointerup = v.onpointercancel = q => { v.onpointermove = v.onpointerup = v.onpointercancel = null; hint = null; d.classList.remove("mk-mv"); if (g && q.type === "pointerup") { was = null; d.remove(); m.s = m.s.replace(/\s*\n\s*/g, " "); put(m, g); up(m); save(); lines(); draw(); return tools(); } if (mv) pos(m, d.offsetLeft, d.offsetTop); else U.pop(); save(); draw(); tools(); }; };
    nts.append(d); return t;
  }
  function undo() { if (!U.length) return; shut(); M = JSON.parse(U.pop()); save(); notes(); lines(); draw(); tools(); }
  /* ── 手指、滑鼠、觸控筆：用過觸控筆以後，手指就只負責捲動 ── */
  const P = new Map(); let pan = null, isPen = false, erased = 0, typing = false, hop = 0; const scr = y => big ? sh.scrollBy(0, y) : scrollBy(0, y);
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l)) : 0; return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  function erase(p) {
    const o = O0(), keep = M.filter(m => { if (m.t === "h") { const b = find(m); return !b || !rects(b, m.a, m.b).some(q => { const x = q.left - o[0], y = q.top - o[1]; return p[0] > x - 3 && p[0] < x + q.width + 3 && p[1] > y - 2 && p[1] < y + q.height + 2; }); }
      if (m.t === "n") { const d = [...nts.children].find(d => d.m === m); return !d || d.hidden || !(p[0] >= d.offsetLeft && p[0] <= d.offsetLeft + d.offsetWidth && p[1] >= d.offsetTop && p[1] <= d.offsetTop + d.offsetHeight); } const q = pts(m); return !q || !q.some((a, i) => seg(p, a, q[i + 1] || a) < 11); });
    if (keep.length < M.length) { if (!erased) { snap(); erased = 1; } const n = M.some(m => m.t === "n" && !keep.includes(m)); set(keep); if (n) { notes(); lines(); draw(); } }
  }
  function wire() {
    /* 點到作答框：工具先放下，讓他直接在框裡打字 */
    const field = e => { pad.style.pointerEvents = "none"; const f = document.elementFromPoint(e.clientX, e.clientY)?.closest("textarea,input,select"); pad.style.pointerEvents = ""; return f && !ox.contains(f) ? f : null; };
    pad.onpointerdown = e => { const f = !P.size && field(e); if (f) { e.preventDefault(); hop = 1; pick("sel"); say("作答直接打在框裡。要畫的時候，再選一枝筆。"); f.focus({ preventScroll: true }); return; } hop = 0;
      typing = nts.contains(document.activeElement); if (!typing) document.activeElement?.blur?.(); if (/^nt?$/.test(tool) || e.button) return; e.preventDefault(); if (typing) document.activeElement.blur(); if (e.pointerType === "pen") isPen = true; if (live?.pen) return; P.set(e.pointerId, e.clientY); try { pad.setPointerCapture(e.pointerId); } catch (x) { }
      if (P.size > 1 || isPen && e.pointerType === "touch") { live = null; pan = e.pointerId; draw(); return; } const q = here(e);
      if (tool === "e") { erased = 0; erase(q); } else if (HC[tool]) { const c = charAt(...q, 26); live = c ? { h: 1, a: c, b: c, q, mv: false, pen: e.pointerType === "pen" } : null; } else { live = { p: [q], c: tool[1], pen: e.pointerType === "pen" }; draw(); }
    };
    pad.onpointermove = e => {
      if (/^nt?$/.test(tool)) return e.pointerType === "mouse" && !typing ? aim(...here(e)) : 0;
      if (!P.has(e.pointerId)) return; if (pan != null) { if (e.pointerId === pan) { scr(P.get(pan) - e.clientY); P.set(pan, e.clientY); } return; } if (tool === "e") return erase(here(e)); if (!live) return; const q = here(e);
      if (live.h) { if (!live.mv && Math.hypot(q[0] - live.q[0], q[1] - live.q[1]) < 6) return; live.mv = true; const c = charAt(...q); if (c) live.b = c; return draw(); }
      const C = e.getCoalescedEvents?.() || []; for (const v of C.length ? C : [e]) { const n = here(v), l = live.p.at(-1); if (Math.hypot(n[0] - l[0], n[1] - l[1]) > 1.5) live.p.push(n); } draw();
    };
    pad.onpointerup = pad.onpointercancel = e => {
      if (!P.delete(e.pointerId)) return; if (!P.size) pan = null; const l = live; if (!l || pan != null) return; live = null; if (e.type === "pointercancel") return draw(); Snd1();
      if (l.h) { if (l.mv) return addH(tool, span(l.a, l.b)); const b = B[l.a[0]], s = b.s; let i = l.a[1], j = i; while (i > 0 && !/[，。！？；：、]/.test(s[i - 1])) i--; while (j < s.length && !/[，。！？；：、]/.test(s[j])) j++; while (i < l.a[1] && /[「『」』（\s]/.test(s[i])) i++; while (j > l.a[1] + 1 && /[「『」』）\s]/.test(s[j - 1])) j--; return addH(tool, [[l.a[0], i, Math.max(j, i + 1)]]); }
      const p = l.p, mx = p.reduce((a, b) => a + b[0], 0) / p.length, my = p.reduce((a, b) => a + b[1], 0) / p.length, m = { t: "p", c: l.c }; if (!pos(m, mx, my)) return draw(); const r = box(find(m).e); m.p = p.flatMap(a => [Math.round((a[0] - r.x) * 10) / 10, Math.round((a[1] - r.y) * 10) / 10]); snap(); set([...M, m]);
    };
    pad.onpointerleave = () => aim();
    pad.onclick = e => { if (!/^nt?$/.test(tool) || hop) return; const was = typing; typing = false; aim(); write(...here(e), was); };
  }
  const Snd1 = () => { }, sw = c => `<i style="background:${c}"></i>`;
  /* ── 工具列 ── */
  function ui() {
    ox = document.createElement("div"); ox.className = "mkx"; ox.innerHTML = '<svg class="mks" aria-hidden="true"></svg><div class="mkp"></div><div class="mkt"></div><div class="mkcv" hidden></div><div class="mkpop" hidden><button data-c>換色</button><button data-x>刪除</button><button data-o>寫好了</button></div>'; [svg, pad, nts, cv, pop] = ox.children; wire(); pops();
    pill = document.createElement("button"); pill.className = "mkpill"; pill.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20l1-5L15 5l4 4L9 19z" fill="#FFE24A" stroke="#10293D" stroke-width="2" stroke-linejoin="round"/></svg>畫重點'; pill.onclick = () => { open = true; hid = false; pick("y"); };
    bar = document.createElement("div"); bar.className = "mkbar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "畫重點的工具");
    bar.innerHTML = `<p role="status"></p><div>${[["sel", "點選", ""], ...Object.entries(HC).map(([k, [c, t]]) => [k, t, sw(c)]), ["pr", "紅筆", sw(PC.r)], ["pb", "藍筆", sw(PC.b)], ["n", "打字", ""], ["nt", "便條", ""], ["e", "橡皮擦", ""]].map(([k, t, i]) => `<button data-t="${k}">${i}${t}</button>`).join("")}<span></span><button data-u>復原</button><button data-h>收起筆跡</button><button data-w>全部擦掉</button><button data-z>放大</button><button data-s="-1" aria-label="字小一點">字－</button><button data-s="1" aria-label="字大一點">字＋</button><button data-q class="go">畫好了</button></div>`;
    bar.onmousedown = e => e.preventDefault(); let sure = 0;
    bar.onclick = e => { const b = e.target.closest("button"); if (!b) return; const D = b.dataset; if (!("w" in D)) { sure = 0; $("[data-w]", bar).textContent = "全部擦掉"; }
      if (D.t) pick(D.t); else if ("u" in D) undo(); else if ("h" in D) { hid = !hid; if (hid) tool = "sel"; shut(); lines(); draw(); tools(); } else if ("w" in D) { if (!sure) { sure = 1; b.textContent = "確定擦掉？"; return; } sure = 0; b.textContent = "全部擦掉"; snap(); shut(); set([]); notes(); lines(); draw(); } else if ("z" in D) zoom(big ? 0 : 3); else if (D.s) zoom(Math.max(1, Math.min(6, big + +D.s))); else { shut(); open = false; tool = "sel"; zoom(0); push(); tools(); } };
    document.body.append(pill, bar);
  }
  const zoom = n => { if (!sh) return; big = n; sh.classList.toggle("mkbig", !!n); document.documentElement.classList.toggle("nosc", !!n); sh.style.setProperty("--mz", [1, .85, 1, 1.25, 1.5, 1.8, 2.2][n]); if (n) sh.scrollTop = 0; tools(); later(); };
  const pick = t => { shut(); aim(); tool = t; if (t === "pr") col = "r"; if (t === "pb") col = "b"; if (t !== "sel" && hid) { hid = false; lines(); } tools(); draw(); }, say = t => { const p = $("p", bar); p.textContent = t || TIP[tool] + (who() === "s" ? (!EXT() && (tool === "sel" || innerWidth > 640) ? "　老師看得到你的筆記。" : "") : who() ? "" : "　沒有登入，只存在這台裝置。"); };
  function tools() {
    if (!bar) return; bar.hidden = !open || !sh; pill.hidden = open || !sh || !see; $$("[data-t]", bar).forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tool)); $("[data-u]", bar).disabled = !U.length; $("[data-w]", bar).disabled = !M.length; $("[data-h]", bar).textContent = hid ? "顯示筆跡" : "收起筆跡"; $("[data-h]", bar).disabled = !M.length; $("[data-z]", bar).textContent = big ? "縮回來" : "放大"; $$("[data-s]", bar).forEach(b => b.hidden = !big); $("[data-w]", bar).hidden = !!big;
    pad.className = "mkp" + (tool === "sel" ? "" : /^nt?$/.test(tool) ? " on mkw" : " on"); nts.className = "mkt" + (/^(sel|nt?)$/.test(tool) ? "" : " off") + (open && /^nt?$/.test(tool) ? " mk-go" : ""); say(); document.documentElement.style.setProperty("--mkh", bar.hidden ? "0px" : bar.offsetHeight + "px");
  }
  addEventListener("keydown", e => { if (!open || !sh || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); } if (e.key === "Escape") tool === "sel" ? big && zoom(0) : pick("sel"); }); addEventListener("resize", () => { tools(); later(); });
  function off() { if (!sh) return; shut(); for (const [e, v] of LH) e.style.lineHeight = v; LH.clear(); if (tm) push(); mo?.disconnect(); ro?.disconnect(); io?.disconnect(); see = false; if (big) { big = 0; sh.classList.remove("mkbig"); document.documentElement.classList.remove("nosc"); } ox.remove(); sh = null; doc = ""; open = false; tool = "sel"; tools(); }
  async function on(el, d, t) {
    if (!el) return; if (sh === el && doc === d) return later(); off(); if (!ox) ui(); sh = el; doc = d; ttl = t; M = []; U = []; at = 0; dirty = false; hid = false; const n = ++seq; sh.classList.add("mksh"); sh.append(ox); scan();
    const mine = m => m.target === ox || ox.contains(m.target) || [...m.addedNodes, ...m.removedNodes].every(x => x === ox) && m.type === "childList" && m.addedNodes.length + m.removedNodes.length > 0; mo = new MutationObserver(L => { if (!L.every(mine)) later(); }); mo.observe(sh, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden"] }); if (sh.parentNode) mo.observe(sh.parentNode, { childList: true }); ro = new ResizeObserver(later); ro.observe(sh); io = new IntersectionObserver(L => { see = L.at(-1).isIntersecting; if (pill) pill.hidden = open || !sh || !see; }, { rootMargin: "0px 0px -130px 0px" }); io.observe(sh); document.fonts?.ready.then(later);
    let o; try { o = JSON.parse(LS.get(key())); } catch (e) { } if (o?.v?.m) { M = o.v.m; at = o.at; } notes(); lines(); draw(); tools();
    if (who()) { const r = await api(api1("/n/get"), { ...auth(), doc: d }); if (n !== seq || !sh) return; if (r.ok && o?.dirty && o.at > (r.at || 0)) { dirty = true; push(); } else if (r.ok && !dirty) { M = r.v?.m || []; at = r.at || 0; LS.set(key(), JSON.stringify({ v: { m: M }, at, t: ttl })); shut(); notes(); lines(); draw(); tools(); } }
  }
  return { on, off, HC, get marks() { return M; }, _: { charAt: (x, y) => charAt(x, y), get B() { return B; }, box } };
})();
/* 這一頁的筆記要回到哪裡 */
const noteUrl = d => { const [l, k] = d.split(":"); return /^wd/.test(l) ? `word.html?id=${l}&m=r` : l === "day" ? `daily.html?d=${k}` : k === "pic" ? `walk.html?id=${l}&n=2` : k === "text" ? `play.html?id=${l}&s=1&g=2` : /^w\d$/.test(k) ? `walk.html?id=${l}&n=${k.slice(1)}&s=2` : /^v\d+$/.test(k) ? `play.html?id=${l}&s=${k.slice(1)}` : `learn.html?id=${l}&s=${k}`; };
/* 拿回所有的筆記；沒登入就讀這台裝置的 */
async function noteList() {
  if (who()) { const r = await api((who() === "t" ? "/t" : "") + "/n/list", auth()); return r.ok ? r.list : r; }
  const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), p = `pj-mk-${scope()}-`; if (!k.startsWith(p)) continue; const v = JSON.parse(localStorage.getItem(k)); o.push({ doc: k.slice(p.length), t: v.t, at: v.at, v: { m: v.v.m.filter(m => m.t !== "p"), ink: v.v.m.filter(m => m.t === "p").length } }); } } catch (e) { } return o.sort((a, b) => b.at - a.at);
}
/* 錯題區：答錯的題號存在 {篇}:x；重練答對就拿掉。w＝還要練的，d＝練會的 */
const wrongPut = (l, t, w, d) => api("/n/put", { ...auth(), doc: l + ":x", t, v: w.length || d.length ? { w, d } : null });
async function wrongAdd(l, t, w) { const r = await api("/n/get", { ...auth(), doc: l + ":x" }); if (!r.ok) return; const a = new Set(r.v?.w || []), d = new Set(r.v?.d || []); w.forEach(n => { a.add(n); d.delete(n); }); await wrongPut(l, t, [...a].sort((x, y) => x - y), [...d]); }
