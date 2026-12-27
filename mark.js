/* 畫重點：螢光筆記住「畫到哪幾個字」，換裝置、換字的大小都對得準；紅筆、藍筆和打字記住「畫在哪一段的哪個位置」。
   MARK.on(紙, 頁碼, 頁名)：紙＝要畫的那一塊；頁碼像 dp001:text。登入的存進帳號，沒登入的只存在這台裝置。
   做法參考子蘇的〈國文錯題重練〉 */
const MARK = (() => {
  const HC = { y: ["#FFE24A", "重點"], p: ["#FF9CC6", "看不懂"], b: ["#8CCBFF", "想到自己"] }, PC = { r: "#C8281E", b: "#1D56C4" };
  const SEL = "p,li,h2,h3,h4,td,th,.op>div,.op button,.ln,.wds>div,.kai>div,.poem p", SKIP = ".mkx,.nb,.msg,.tip,.act,.nx,.word,.sts,.rb,.rd,.score,.lvs,[role=status],label,form,.vs .sm,.wh";
  const TIP = { sel: "可以按題目、點字看注釋了。要畫的時候，再選一枝筆。", y: "黃色畫重點。按住字拖過去，點一下就畫整句。", p: "粉紅色畫看不懂的地方。", b: "藍色畫讓你想到自己的句子。", pr: "紅筆可以圈、可以寫。", pb: "藍筆可以圈、可以寫。", n: "點一個地方，打字寫下你的想法。", e: "擦過去，碰到的筆跡就不見。" };
  let see = false, io, sh, doc, ttl, M = [], tool = "sel", hid = false, big = 0, open = false, U = [], B = [], ver = 0, live = null, mo, ro, raf = 0, tm = 0, at = 0, dirty = false, seq = 0, ox, svg, pad, nts, bar, pill;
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
    if (live?.h) for (const [i, x, y] of span(live.a, live.b)) a += hl(B[i], x, y, tool); if (live?.p) z += pen(live.c, live.p); svg.innerHTML = a + z; place();
  }
  const place = () => { for (const d of nts.children) { const p = hid ? null : pts(d.m); d.hidden = !p; if (!p) continue; const t = d.lastChild; t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; d.style.left = Math.max(0, Math.min(p[0][0], sh.clientWidth - d.offsetWidth - 4)) + "px"; d.style.top = p[0][1] + "px"; } };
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
  /* 打字的便條 */
  function notes() { nts.textContent = ""; M.filter(m => m.t === "n").forEach(card); }
  function card(m) {
    const d = document.createElement("div"); d.className = "mkn"; d.m = m; d.style.setProperty("--c", PC[m.c]); d.innerHTML = '<div><button data-v>移動</button><button data-c>換色</button><button data-x>刪除</button></div><textarea rows="1" maxlength="500" aria-label="打字的筆記" placeholder="寫在這裡"></textarea>';
    const t = d.lastChild, v = $("[data-v]", d); t.value = m.s; let was; $$("button", d).forEach(b => b.onmousedown = e => e.preventDefault());
    t.onfocus = () => was = JSON.stringify(M.filter(x => x !== m || m.s)); t.oninput = () => { m.s = t.value; save(); place(); }; t.onblur = () => { if (!d.isConnected) return; if (!m.s.trim()) { d.remove(); if (was) U.push(was); was = null; return set(M.filter(x => x !== m)); } if (was && was !== JSON.stringify(M)) { U.push(was); tools(); } was = null; };
    $("[data-c]", d).onclick = () => { m.c = m.c === "r" ? "b" : "r"; d.style.setProperty("--c", PC[m.c]); save(); }; $("[data-x]", d).onclick = () => { snap(); was = null; d.remove(); set(M.filter(x => x !== m)); };
    v.onpointerdown = e => { e.preventDefault(); v.setPointerCapture(e.pointerId); const o = here(e), x = d.offsetLeft, y = d.offsetTop; snap(); v.onpointermove = q => { const n = here(q); d.style.left = x + n[0] - o[0] + "px"; d.style.top = y + n[1] - o[1] + "px"; }; v.onpointerup = v.onpointercancel = () => { v.onpointermove = v.onpointerup = v.onpointercancel = null; pos(m, d.offsetLeft, d.offsetTop); save(); place(); tools(); }; };
    nts.append(d); return t;
  }
  function undo() { if (!U.length) return; M = JSON.parse(U.pop()); save(); notes(); draw(); tools(); }
  /* ── 手指、滑鼠、觸控筆：用過觸控筆以後，手指就只負責捲動 ── */
  const P = new Map(); let pan = null, isPen = false, erased = 0, typing = false, hop = 0; const scr = y => big ? sh.scrollBy(0, y) : scrollBy(0, y);
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l)) : 0; return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  function erase(p) {
    const o = O0(), keep = M.filter(m => { if (m.t === "h") { const b = find(m); return !b || !rects(b, m.a, m.b).some(q => { const x = q.left - o[0], y = q.top - o[1]; return p[0] > x - 3 && p[0] < x + q.width + 3 && p[1] > y - 2 && p[1] < y + q.height + 2; }); }
      if (m.t === "n") { const d = [...nts.children].find(d => d.m === m); return !d || d.hidden || !(p[0] >= d.offsetLeft && p[0] <= d.offsetLeft + d.offsetWidth && p[1] >= d.offsetTop && p[1] <= d.offsetTop + d.offsetHeight); } const q = pts(m); return !q || !q.some((a, i) => seg(p, a, q[i + 1] || a) < 11); });
    if (keep.length < M.length) { if (!erased) { snap(); erased = 1; } const n = M.some(m => m.t === "n" && !keep.includes(m)); set(keep); if (n) notes(); }
  }
  function wire() {
    /* 點到作答框：工具先放下，讓他直接在框裡打字 */
    const field = e => { pad.style.pointerEvents = "none"; const f = document.elementFromPoint(e.clientX, e.clientY)?.closest("textarea,input,select"); pad.style.pointerEvents = ""; return f && !ox.contains(f) ? f : null; };
    pad.onpointerdown = e => { const f = !P.size && field(e); if (f) { e.preventDefault(); hop = 1; pick("sel"); say("作答直接打在框裡。要畫的時候，再選一枝筆。"); f.focus({ preventScroll: true }); return; } hop = 0;
      typing = nts.contains(document.activeElement); if (!typing) document.activeElement?.blur?.(); if (tool === "n" || e.button) return; e.preventDefault(); if (typing) document.activeElement.blur(); if (e.pointerType === "pen") isPen = true; if (live?.pen) return; P.set(e.pointerId, e.clientY); try { pad.setPointerCapture(e.pointerId); } catch (x) { }
      if (P.size > 1 || isPen && e.pointerType === "touch") { live = null; pan = e.pointerId; draw(); return; } const q = here(e);
      if (tool === "e") { erased = 0; erase(q); } else if (HC[tool]) { const c = charAt(...q, 26); live = c ? { h: 1, a: c, b: c, q, mv: false, pen: e.pointerType === "pen" } : null; } else { live = { p: [q], c: tool[1], pen: e.pointerType === "pen" }; draw(); }
    };
    pad.onpointermove = e => {
      if (!P.has(e.pointerId)) return; if (pan != null) { if (e.pointerId === pan) { scr(P.get(pan) - e.clientY); P.set(pan, e.clientY); } return; } if (tool === "e") return erase(here(e)); if (!live) return; const q = here(e);
      if (live.h) { if (!live.mv && Math.hypot(q[0] - live.q[0], q[1] - live.q[1]) < 6) return; live.mv = true; const c = charAt(...q); if (c) live.b = c; return draw(); }
      const C = e.getCoalescedEvents?.() || []; for (const v of C.length ? C : [e]) { const n = here(v), l = live.p.at(-1); if (Math.hypot(n[0] - l[0], n[1] - l[1]) > 1.5) live.p.push(n); } draw();
    };
    pad.onpointerup = pad.onpointercancel = e => {
      if (!P.delete(e.pointerId)) return; if (!P.size) pan = null; const l = live; if (!l || pan != null) return; live = null; if (e.type === "pointercancel") return draw(); Snd1();
      if (l.h) { if (l.mv) return addH(tool, span(l.a, l.b)); const b = B[l.a[0]], s = b.s; let i = l.a[1], j = i; while (i > 0 && !/[，。！？；：、]/.test(s[i - 1])) i--; while (j < s.length && !/[，。！？；：、]/.test(s[j])) j++; while (i < l.a[1] && /[「『」』（\s]/.test(s[i])) i++; while (j > l.a[1] + 1 && /[「『」』）\s]/.test(s[j - 1])) j--; return addH(tool, [[l.a[0], i, Math.max(j, i + 1)]]); }
      const p = l.p, mx = p.reduce((a, b) => a + b[0], 0) / p.length, my = p.reduce((a, b) => a + b[1], 0) / p.length, m = { t: "p", c: l.c }; if (!pos(m, mx, my)) return draw(); const r = box(find(m).e); m.p = p.flatMap(a => [Math.round((a[0] - r.x) * 10) / 10, Math.round((a[1] - r.y) * 10) / 10]); snap(); set([...M, m]);
    };
    pad.onclick = e => { if (tool !== "n" || hop) return; if (typing) { typing = false; return; } const p = here(e), m = { t: "n", c: "b", s: "" }; if (!pos(m, p[0], p[1] - 14)) return; M = [...M, m]; const t = card(m); place(); t.focus({ preventScroll: true }); tools(); };
  }
  const Snd1 = () => { }, sw = c => `<i style="background:${c}"></i>`;
  /* ── 工具列 ── */
  function ui() {
    ox = document.createElement("div"); ox.className = "mkx"; ox.innerHTML = '<svg class="mks" aria-hidden="true"></svg><div class="mkp"></div><div class="mkt"></div>'; [svg, pad, nts] = ox.children; wire();
    pill = document.createElement("button"); pill.className = "mkpill"; pill.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20l1-5L15 5l4 4L9 19z" fill="#FFE24A" stroke="#10293D" stroke-width="2" stroke-linejoin="round"/></svg>畫重點'; pill.onclick = () => { open = true; hid = false; pick("y"); };
    bar = document.createElement("div"); bar.className = "mkbar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "畫重點的工具");
    bar.innerHTML = `<p role="status"></p><div>${[["sel", "點選", ""], ...Object.entries(HC).map(([k, [c, t]]) => [k, t, sw(c)]), ["pr", "紅筆", sw(PC.r)], ["pb", "藍筆", sw(PC.b)], ["n", "打字", ""], ["e", "橡皮擦", ""]].map(([k, t, i]) => `<button data-t="${k}">${i}${t}</button>`).join("")}<span></span><button data-u>復原</button><button data-h>收起筆跡</button><button data-w>全部擦掉</button><button data-z>放大</button><button data-s="-1" aria-label="字小一點">字－</button><button data-s="1" aria-label="字大一點">字＋</button><button data-q class="go">畫好了</button></div>`;
    bar.onmousedown = e => e.preventDefault(); let sure = 0;
    bar.onclick = e => { const b = e.target.closest("button"); if (!b) return; const D = b.dataset; if (!("w" in D)) { sure = 0; $("[data-w]", bar).textContent = "全部擦掉"; }
      if (D.t) pick(D.t); else if ("u" in D) undo(); else if ("h" in D) { hid = !hid; if (hid) tool = "sel"; draw(); tools(); } else if ("w" in D) { if (!sure) { sure = 1; b.textContent = "確定擦掉？"; return; } sure = 0; b.textContent = "全部擦掉"; snap(); set([]); notes(); } else if ("z" in D) zoom(big ? 0 : 3); else if (D.s) zoom(Math.max(1, Math.min(6, big + +D.s))); else { open = false; tool = "sel"; zoom(0); push(); tools(); } };
    document.body.append(pill, bar);
  }
  const zoom = n => { if (!sh) return; big = n; sh.classList.toggle("mkbig", !!n); document.documentElement.classList.toggle("nosc", !!n); sh.style.setProperty("--mz", [1, .85, 1, 1.25, 1.5, 1.8, 2.2][n]); if (n) sh.scrollTop = 0; tools(); later(); };
  const pick = t => { tool = t; if (t !== "sel") hid = false; tools(); draw(); }, say = t => { const p = $("p", bar); p.textContent = t || TIP[tool] + (who() === "s" ? (!EXT() && (tool === "sel" || innerWidth > 640) ? "　老師看得到你的筆記。" : "") : who() ? "" : "　沒有登入，只存在這台裝置。"); };
  function tools() {
    if (!bar) return; bar.hidden = !open || !sh; pill.hidden = open || !sh || !see; $$("[data-t]", bar).forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tool)); $("[data-u]", bar).disabled = !U.length; $("[data-w]", bar).disabled = !M.length; $("[data-h]", bar).textContent = hid ? "顯示筆跡" : "收起筆跡"; $("[data-h]", bar).disabled = !M.length; $("[data-z]", bar).textContent = big ? "縮回來" : "放大"; $$("[data-s]", bar).forEach(b => b.hidden = !big); $("[data-w]", bar).hidden = !!big;
    pad.className = "mkp" + (tool === "sel" ? "" : tool === "n" ? " on mkw" : " on"); nts.className = "mkt" + (tool === "sel" || tool === "n" ? "" : " off"); say(); document.documentElement.style.setProperty("--mkh", bar.hidden ? "0px" : bar.offsetHeight + "px");
  }
  addEventListener("keydown", e => { if (!open || !sh || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); } if (e.key === "Escape") tool === "sel" ? big && zoom(0) : pick("sel"); }); addEventListener("resize", () => { tools(); later(); });
  function off() { if (!sh) return; if (tm) push(); mo?.disconnect(); ro?.disconnect(); io?.disconnect(); see = false; if (big) { big = 0; sh.classList.remove("mkbig"); document.documentElement.classList.remove("nosc"); } ox.remove(); sh = null; doc = ""; open = false; tool = "sel"; tools(); }
  async function on(el, d, t) {
    if (!el) return; if (sh === el && doc === d) return later(); off(); if (!ox) ui(); sh = el; doc = d; ttl = t; M = []; U = []; at = 0; dirty = false; hid = false; const n = ++seq; sh.classList.add("mksh"); sh.append(ox); scan();
    const mine = m => m.target === ox || ox.contains(m.target) || [...m.addedNodes, ...m.removedNodes].every(x => x === ox) && m.type === "childList" && m.addedNodes.length + m.removedNodes.length > 0; mo = new MutationObserver(L => { if (!L.every(mine)) later(); }); mo.observe(sh, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden"] }); if (sh.parentNode) mo.observe(sh.parentNode, { childList: true }); ro = new ResizeObserver(later); ro.observe(sh); io = new IntersectionObserver(L => { see = L.at(-1).isIntersecting; if (pill) pill.hidden = open || !sh || !see; }, { rootMargin: "0px 0px -130px 0px" }); io.observe(sh); document.fonts?.ready.then(later);
    let o; try { o = JSON.parse(LS.get(key())); } catch (e) { } if (o?.v?.m) { M = o.v.m; at = o.at; } notes(); draw(); tools();
    if (who()) { const r = await api(api1("/n/get"), { ...auth(), doc: d }); if (n !== seq || !sh) return; if (r.ok && o?.dirty && o.at > (r.at || 0)) { dirty = true; push(); } else if (r.ok && !dirty) { M = r.v?.m || []; at = r.at || 0; LS.set(key(), JSON.stringify({ v: { m: M }, at, t: ttl })); notes(); draw(); tools(); } }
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
