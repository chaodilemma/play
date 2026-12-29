/* 東坡走過的路：七個地方、九篇文章。寫成一篇、交出去，那一盞燈就亮，下面換成孩子自己取的題目 */
const MP = [
  { p: "汴京", now: "河南開封", at: [372, 196], v: [270, 142], w: [96, 6], L: [["dp005", 5, "留侯論", "約 1061 年", "二十多歲的東坡，正準備參加一場很難的考試。"]] },
  { p: "鳳翔", now: "陝西鳳翔", at: [116, 238], v: [98, 306], w: [92, 6], L: [["dp009", 3, "喜雨亭記", "1062 年", "一個月沒有下雨，東坡的亭子蓋到一半，大家天天抬頭看天。"]] },
  { p: "密州", now: "山東諸城", at: [842, 150], v: [506, 150], w: [98, 8], L: [["dp004", 5, "超然臺記", "1075 年", "東坡從杭州搬到密州，修好城牆上的舊臺子。"]] },
  { p: "徐州", now: "江蘇徐州", at: [596, 292], v: [326, 398], w: [92, 6], L: [["dp001", 5, "日喻", "1078 年", "有個讀書人要去考試，東坡寫了太陽的故事送給他。"]] },
  { p: "湖州", now: "浙江湖州", at: [962, 480], v: [516, 560], w: [-96, 6], L: [["dp002", 6, "胸有成竹", "1079 年", "太陽很大，東坡把書畫拿出來曬，看見表哥送的竹子。"]] },
  { p: "黃州", now: "湖北黃岡", at: [352, 436], v: [150, 632], w: [136, 8], L: [["dp006", 5, "方山子傳", "約 1081 年", "東坡寫詩得罪了人，被貶到黃州，在路上遇見老朋友。"], ["dp007", 5, "赤壁賦", "1082 年", "七月十六日的晚上，東坡和朋友坐船遊赤壁。"], ["dp008", 2, "記承天夜遊", "1083 年", "月光照進門來，東坡穿上衣服，去找懷民一起看。"]] },
  { p: "湖口", now: "江西湖口", at: [640, 610], v: [404, 822], w: [92, 6], L: [["dp003", 5, "石鐘山記", "1084 年", "東坡離開黃州，路過湖口，半夜坐小船去聽一座山。"]] }];
const LEG = [["cart", 34], ["cart", 210], ["cart", 40], ["boat", 70], ["walk", 46], ["boat", 26]], CN8 = "零一兩三四五六七八九", ALL = MP.flatMap((s, i) => s.L.map(l => ({ s: i, id: l[0], n: l[1], t: l[2], y: l[3], d: l[4], on: true, img: `img/${l[0]}.webp` })));
const FIRST8 = ALL.filter(e => e.id !== "dp009"), CERT = () => ALL.every(e => ME[e.id]) ? ALL : FIRST8.every(e => ME[e.id]) ? FIRST8 : null;
const ME = {}, box = $("#map"), cv = $("canvas", box), c = cv.getContext("2d"); let W = 1200, H = 760, V = false, cur = ALL[0], glow = {}, T0 = 0, walker = { a: 0, q: [], x: 0, y: 0 }, lit = [], open8 = false;
const pos = i => { const s = MP[i]; return V ? s.v : s.at; }, sd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const LAN = '<svg viewBox="0 0 28 42" aria-hidden="true"><path d="M14 0v5M14 33v8M11 34v5M17 34v5" class="rb"/><path d="M6 8q8-4 16 0q6 10.500 0 21q-8 4-16 0q-6-10.500 0-21z" class="bd"/><path d="M10.500 7q-4 11.500 0 23M17.500 7q4 11.500 0 23" class="rb"/><rect x="7.500" y="4" width="13" height="4.500" rx="1.500" class="cp"/><rect x="7.500" y="29" width="13" height="4.500" rx="1.500" class="cp"/></svg>';

/* 讀進度：登入的問後台，沒登入的看這台裝置。寫成一篇那一步有題目，才算寫完 */
async function load() {
  const s = await site(), on = new Set(s.lessons.map(l => l.id)); await Promise.all(ALL.map(async e => {
    e.on = on.has(e.id); e.img = s.lessons.find(l => l.id === e.id)?.img || `img/${e.id}.webp`; let w = null; const k = `g${e.n}w`;
    if (who() === "s") { if (!e.on) return; const r = await api("/c/get", { ...auth(), lesson: e.id }); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); if (!r.ok) return e.bad = true; gotCoin(r); w = r.w[k]; }
    else if (!who()) try { w = JSON.parse(LS.get(`walk-${scope()}-${e.id}`) || "{}")[k]; } catch (x) { }
    if (w?.v?.t) ME[e.id] = { ti: w.v.ti || e.t, t: w.v.t, at: w.at || null };
  }));
}
function stations() {
  $$(".stn", box).forEach(x => x.remove()); V = matchMedia("(max-width:760px)").matches; [W, H] = V ? [640, 980] : [1200, 760];
  MP.forEach((s, i) => { const [x, y] = pos(i), d = document.createElement("div"); d.className = "stn"; d.style.left = x / W * 100 + "%"; d.style.top = y / H * 100 + "%"; d.setAttribute("role", "group"); d.setAttribute("aria-label", s.p);
    d.innerHTML = `<div class="lrow">${s.L.map(l => `<button class="lp" data-e="${l[0]}" aria-label="${s.p}，〈${l[2]}〉">${LAN}</button>`).join("")}</div><b>${s.p}</b><div class="tl">${s.L.map(l => `<button data-e="${l[0]}" tabindex="-1"></button>`).join("")}</div>`; box.append(d); });
  $$("[data-e]", box).forEach(b => b.onclick = () => { Snd.on(); Snd.pop(); pick(ALL.find(e => e.id === b.dataset.e)); $("#pn").classList.add("up"); }); size(); paint();
}
function size() { const r = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(box.clientWidth * r); cv.height = Math.round(box.clientWidth * r * H / W); }
/* 燈和題目 */
function paint(fresh = []) {
  lit = ALL.filter(e => ME[e.id]); $$("[data-e]", box).forEach(b => { const e = ALL.find(e => e.id === b.dataset.e), m = ME[e.id]; b.classList.toggle("lit", !!m); if (b.classList.contains("lp")) { b.setAttribute("aria-pressed", e === cur); b.classList.toggle("nu", fresh.includes(e.id)); b.setAttribute("aria-label", `${MP[e.s].p}，〈${e.t}〉，${m ? `寫完了，題目是「${m.ti}」` : "還沒寫"}`); } else b.innerHTML = (LOCKED(e.id) ? LOCKI : "") + esc(m ? `「${m.ti}」` : e.t); });
  const n = lit.length; $("#cnt").textContent = !who() ? n ? `亮了${CN8[n]}盞燈。登入以後，每一篇都會打開。` : "先寫〈記承天夜遊〉，亮第一盞燈。登入以後，其他八篇也會打開。" : n === ALL.length ? "九盞燈都亮了，整條路你都走過。" : n ? `亮了${CN8[n]}盞燈，還有${CN8[ALL.length - n]}盞。寫完一篇，就亮一盞。` : "寫完一篇文章，就亮一盞燈，先寫哪一篇都可以。"; panel();
}
function pick(e) { cur = e; go(e.s); paint(); }
function panel() {
  const e = cur, s = MP[e.s], m = ME[e.id], h = `walk.html?id=${e.id}`, C = CERT() ? '<button class="b lamp" data-c>看證書</button>' : "";
  const tx = m ? m.t.slice(m.t.startsWith(m.ti) ? m.ti.length : 0).trim() : "";
  $("#pn").innerHTML = `<div class="pc"><img src="${e.img}" alt=""><h2>${m ? `「${esc(m.ti)}」` : `〈${e.t}〉`}</h2><small>${m ? `讀〈${e.t}〉，` : ""}${e.y}，${s.p}，今天的${s.now}</small><p>${m ? `<span class="mt1">${esc(tx.slice(0, 34))}${tx.length > 34 ? "……" : ""}</span>` : e.d}</p>${e.bad ? '<p class="mt1">這一篇的進度沒有讀到，重新整理再看一次。</p>' : ""}<div class="btns">${!e.on ? '<span class="mt1">這一篇還在做，快好了。</span>' : LOCKED(e.id) ? `<a class="b lamp" href="${toLogin("lesson.html?id=" + e.id)}">登入，走進這一篇</a><a class="b line" href="apply.html">家長申請帳號</a>` : m ? `<a class="b ${C ? "line" : "lamp"}" href="${h}&n=${e.n}">讀我的文章</a><a class="b line" href="${h}">再走一次</a>` : `<a class="b lamp" href="${h}">走進這一篇</a>`}${C}</div><button class="cl" aria-label="收起來">×</button></div>`; $(".cl", $("#pn")).onclick = () => $("#pn").classList.remove("up"); const b = $("[data-c]", $("#pn")); if (b) b.onclick = cert;
}

/* ── 小人在路上走 ── */
const ctl = i => { const [a, b] = pos(i), [x, y] = pos(i + 1), k = LEG[i][1] * (V ? .8 : 1), l = Math.hypot(x - a, y - b) || 1; return [(a + x) / 2 + (y - b) / l * k, (b + y) / 2 - (x - a) / l * k]; };
const onLeg = (i, q) => { const [a, b] = pos(i), [x, y] = pos(i + 1), [u, v] = ctl(i), z = 1 - q; return [z * z * a + 2 * z * q * u + q * q * x, z * z * b + 2 * z * q * v + q * q * y]; };
function go(to) { const w = walker; if (w.q.length) { w.next = to; return; } if (w.a === to) return; const d = Math.sign(to - w.a); w.q = Array.from({ length: Math.abs(to - w.a) }, (_, i) => ({ l: d > 0 ? w.a + i : w.a - 1 - i, d })); w.t = 0; w.v = Math.max(.75, w.q.length / 3.6); }

/* ── 畫地圖 ── */
const INKC = "#2B211B", st = (f, w = 2.4) => { c.fillStyle = f; c.fill(); c.strokeStyle = INKC; c.lineWidth = w; c.lineJoin = "round"; c.stroke(); }, rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }, roof = (x, y, w, h, f = "#3F5A78") => { c.beginPath(); c.moveTo(x - w * .62, y); c.quadraticCurveTo(x - w * .36, y - h * .25, x - w * .28, y - h); c.lineTo(x + w * .28, y - h); c.quadraticCurveTo(x + w * .36, y - h * .25, x + w * .62, y); c.closePath(); st(f); };
/* 每一篇旁邊露出來的地方，(0,0) 是燈的上緣 */
const SC = {
  dp005() { rr(-62, -42, 124, 42, 2); st("#A98F6B"); for (let i = 0; i < 8; i++) { rr(-62 + i * 16, -52, 10, 11, 1); st("#A98F6B", 1.8); } c.beginPath(); c.moveTo(-14, 0); c.lineTo(-14, -18); c.arc(0, -18, 14, Math.PI, 0); c.lineTo(14, 0); c.closePath(); st("#4A3222"); rr(-34, -78, 68, 27, 2); st("#C4583C"); roof(0, -76, 84, 24); },
  dp009() { rr(-52, -8, 104, 9, 2); st("#B8AC98"); [-42, 42].forEach(x => { rr(x - 3.500, -54, 7, 47, 1); st("#A8483A", 1.8); }); rr(-24, -58, 48, 13, 2); st("#D9B27A", 1.8); roof(0, -54, 88, 30, "#3F6E7A"); [[-16, -106, 12], [2, -112, 16], [20, -105, 12]].forEach(([a, b, q]) => circ(c, a, b, q, "#C6D6E2")); c.strokeStyle = "#9CC8EC"; c.lineWidth = 2.6; [[-52, -92], [-46, -66], [52, -94], [58, -68], [-34, -96], [38, -98]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(a - 3, b + 12); c.stroke(); }); },
  dp004() { [[70, 14], [54, 14], [40, 14]].forEach(([w, h], i) => { rr(-w, -14 * (i + 1), w * 2, h, 1); st(["#8E8674", "#A19A86", "#B5AE98"][i]); }); [-24, 24].forEach(x => { rr(x - 3, -76, 6, 34, 1); st("#A8483A", 1.8); }); roof(0, -72, 72, 24, "#4C7A62"); },
  dp001() { c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-40, -30, -8, -26); c.quadraticCurveTo(30, -22, 66, 0); c.closePath(); st("#5E8A62"); [[40, 0], [32, 1], [24, 2]].forEach(([w, i]) => { rr(-w * .42, -44 - i * 22, w * .84, 20, 1); st("#D9BE8C"); roof(0, -42 - i * 22 - 1, w * 1.05, 10, "#7A4634"); }); c.beginPath(); c.moveTo(0, -98); c.lineTo(0, -114); c.strokeStyle = INKC; c.lineWidth = 3; c.stroke(); circ(c, 0, -115, 3.4, "#F4C24A"); },
  dp002() { c.beginPath(); c.ellipse(0, 0, 66, 9, 0, Math.PI, 0); c.closePath(); st("#56805A"); [-44, -24, -4, 18, 40].forEach((x, i) => { const h = 74 + sd(i) * 34; c.strokeStyle = INKC; c.lineWidth = 8; c.beginPath(); c.moveTo(x, -3); c.quadraticCurveTo(x + 3, -h * .6, x + (i - 2) * 5, -h); c.stroke(); c.strokeStyle = "#6FA85B"; c.lineWidth = 5; c.stroke(); for (let j = 0; j < 4; j++) { const y = -h * (.45 + j * .17), d = j % 2 ? 1 : -1; [.2, .75].forEach(a => { c.beginPath(); c.ellipse(x + (i - 2) * 3 + d * 13, y + a * 9, 13, 3.4, d * (.3 + a * .5), 0, 7); st(j % 2 ? "#7DBB66" : "#5C9850", 1.4); }); } }); },
  dp006() { c.beginPath(); c.moveTo(-44, 0); c.quadraticCurveTo(-22, -62, 2, -58); c.quadraticCurveTo(26, -52, 44, 0); c.closePath(); st("#5F8168"); rr(-19, -24, 38, 24, 1); st("#C9A56A"); rr(-5, -16, 11, 16, 1); st("#5C3D26", 1.6); c.beginPath(); c.moveTo(-28, -22); c.lineTo(0, -44); c.lineTo(28, -22); c.closePath(); st("#D8B774"); },
  dp007() { c.beginPath(); c.moveTo(-36, 0); c.lineTo(-30, -48); c.lineTo(-16, -72); c.lineTo(-4, -62); c.lineTo(10, -82); c.lineTo(28, -56); c.lineTo(38, 0); c.closePath(); st("#B8523A"); c.strokeStyle = "rgba(80,24,14,.6)"; c.lineWidth = 2; [[-18, -56, -14, -10], [2, -56, 4, -12], [18, -50, 24, -8]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }); },
  dp008() { rr(-34, -34, 68, 34, 1); st("#8A5F49"); rr(-9, -26, 18, 26, 1); st("#F6D489", 1.8); roof(0, -32, 80, 24, "#34465E"); circ(c, 24, -70, 9, "#FFF0BE"); },
  dp003() { c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-58, -40, -34, -56); c.quadraticCurveTo(-20, -88, 4, -80); c.quadraticCurveTo(34, -78, 40, -46); c.quadraticCurveTo(60, -30, 62, 0); c.closePath(); st("#76869A"); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-14, -30, 4, -30); c.quadraticCurveTo(22, -30, 22, 0); c.closePath(); st("#2C3C54"); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, -42); c.quadraticCurveTo(-28, -66, -8, -70); c.stroke(); } };
const SEA = () => V ? [[690, -30], [604, -30], [612, 60], [590, 150], [548, 236], [470, 292], [504, 372], [560, 440], [618, 500], [610, 560], [586, 620], [622, 690], [606, 800], [588, 1020], [690, 1020]] : [[1260, -30], [1090, -30], [1082, 44], [970, 118], [884, 214], [812, 262], [866, 330], [950, 372], [1062, 420], [1084, 486], [1040, 540], [1092, 600], [1070, 690], [1056, 800], [1260, 800]];
const RIV = () => V ? [[-10, 560], [60, 600], [96, 726], [220, 742], [330, 792], [392, 772], [430, 660], [452, 500], [530, 470], [616, 500]] : [[-10, 480], [110, 490], [200, 610], [390, 604], [530, 606], [610, 596], [700, 500], [780, 410], [900, 392], [1066, 424]];
const smooth = P => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(...P.at(-1)); };
function draw(t, dt) {
  c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); const n = ALL.reduce((a, e) => a + (glow[e.id] || 0), 0) / ALL.length, K = V ? .9 : 1.05;
  ALL.forEach(e => { const g = glow[e.id] || 0, to = ME[e.id] && !e.wait ? 1 : 0; glow[e.id] = g + clamp(to - g, -dt, dt * (calm ? 9 : .8)); });
  c.fillStyle = "#1B3354"; c.fillRect(0, 0, W, H); c.fillStyle = `rgba(70,104,120,${n * .5})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = sd(i) * W, y = sd(i + 60) * H, s = .6 + sd(i + 9) * .7; c.globalAlpha = .22 + n * .2; c.beginPath(); c.moveTo(x - 30 * s, y); c.quadraticCurveTo(x - 10 * s, y - 34 * s, x, y - 30 * s); c.quadraticCurveTo(x + 12 * s, y - 26 * s, x + 32 * s, y); c.strokeStyle = "#8FB0C8"; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
  smooth(SEA()); c.closePath(); c.fillStyle = "#0E2140"; c.fill(); c.strokeStyle = "rgba(160,196,220,.55)"; c.lineWidth = 3; c.stroke(); c.strokeStyle = "rgba(140,180,214,.3)"; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const x = W - (V ? 26 : 70) + (sd(i) - .5) * (V ? 20 : 70), y = H * (i + .5) / 12 + (calm ? 0 : Math.sin(t + i) * 3); c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 7, y - 6, x, y); c.quadraticCurveTo(x + 7, y + 6, x + 14, y); c.stroke(); }
  c.lineCap = "round"; smooth(RIV()); c.strokeStyle = "#0E2140"; c.lineWidth = V ? 24 : 26; c.stroke(); c.strokeStyle = "#2F6593"; c.lineWidth = V ? 17 : 19; c.stroke(); c.save(); c.setLineDash([26, 40]); c.lineDashOffset = calm ? 0 : -t * 16; c.strokeStyle = "rgba(196,226,244,.5)"; c.lineWidth = 2.4; c.stroke(); c.restore();
  /* 燈照亮的地方 */
  c.globalCompositeOperation = "lighter"; ALL.forEach(e => { const g = glow[e.id]; if (!g) return; const [x, y] = pos(e.s), R = (V ? 118 : 150) * (.6 + g * .4) * (calm ? 1 : 1 + Math.sin(t * 2.2 + e.s) * .02), k = MP[e.s].L.length, q = c.createRadialGradient(x, y - 20, 4, x, y - 20, R); q.addColorStop(0, `rgba(255,186,84,${.62 * g / Math.sqrt(k)})`); q.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = q; c.fillRect(x - R, y - R - 20, R * 2, R * 2); }); c.globalCompositeOperation = "source-over";
  /* 路 */
  LEG.forEach((_, i) => { const a = lit.some(e => e.s === i) && lit.some(e => e.s === i + 1); c.beginPath(); for (let j = 0; j <= 30; j++) c.lineTo(...onLeg(i, j / 30)); c.setLineDash([3, 13]); c.strokeStyle = a ? "#FFCB6B" : "rgba(206,222,240,.62)"; c.lineWidth = a ? 6 : 4.6; c.stroke(); c.setLineDash([]); });
  ALL.forEach(e => { const g = glow[e.id], [x, y] = pos(e.s), L = MP[e.s].L, j = L.findIndex(l => l[0] === e.id), dx = L.length > 1 ? (j - 1) * (V ? 84 : 92) : 0; if (!g) return; c.save(); c.translate(x + dx, y - (V ? 30 : 20) + (1 - g) * 12); c.scale(K, K); c.globalAlpha = g; SC[e.id](); c.restore(); });
  /* 小人 */
  const w = walker; let x, y, k = "walk", f = 1; if (w.q.length) { w.t += dt * w.v * 1.1; const o = w.q[0], q = Math.min(1, w.t), z = o.d > 0 ? q : 1 - q; [x, y] = onLeg(o.l, z); const [x2] = onLeg(o.l, clamp(z + .02 * o.d, 0, 1)); f = x2 < x ? -1 : 1; k = LEG[o.l][0]; const of = 26 * Math.sin(q * 3.14); y -= of * .2; if (q >= 1) { w.a = o.d > 0 ? o.l + 1 : o.l; w.q.shift(); w.t = 0; if (!w.q.length) { const nx = w.next; w.next = null; if (nx != null && nx !== w.a) go(nx); } } w.s = .001; } else { const s = MP[w.a], [a, b] = pos(w.a), o = s.w, m = V ? .82 : 1; w.s = Math.min(1, (w.s ?? 1) + dt * 2.4); x = a + o[0] * m * w.s; y = b + o[1]; if (w.s < 1) f = Math.sign(o[0]); }
  const im = pic(`rd_${k}.webp`); if (rdy(im)) { const h = (k === "walk" ? 74 : 62) * (V ? .92 : 1), b = h * im.naturalWidth / im.naturalHeight, hop = calm ? 0 : k === "boat" ? Math.sin(t * 2.2) * 2 : (w.q.length || w.s < 1) ? -Math.abs(Math.sin(t * 11)) * 5 : 0; c.save(); c.translate(x, y + 22 + hop); c.scale(f, 1); c.drawImage(im, -b / 2, -h, b, h); c.restore(); }
}
let last = 0; const loop = n => { const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; draw(n / 1000, dt); requestAnimationFrame(loop); };

/* ── 證書 ── */
async function cert() {
  let g = $("#cert"); if (!g) { g = document.createElement("dialog"); g.id = "cert"; document.body.append(g); g.innerHTML = `<img alt=""><form><label>證書上的名字<input maxlength="12" autocomplete="off"></label><a class="b lamp" data-s>存成圖片</a><button type="button" class="b line" data-p>印出來</button><button type="button" class="b line" data-x>關掉</button></form><p class="mut">手機按不到下載，就長按圖片存起來。</p>`; $("input", g).value = (who() === "s" && LS.get("me")) || LS.get("cert-name") || ""; let k; $("input", g).oninput = () => { clearTimeout(k); k = setTimeout(make, 250); }; $("form", g).onsubmit = e => { e.preventDefault(); make(); }; $("[data-x]", g).onclick = () => g.close(); $("[data-p]", g).onclick = () => print(); }
  const make = async () => { const nm = $("input", g).value.trim(), u = await certPic(nm || "小作家"); LS.set("cert-name", nm || null); $("img", g).src = u; $("img", g).alt = `${nm || "小作家"}走完東坡的${CN8[CERT().length]}篇文章，證書上有${CN8[CERT().length]}個自己取的題目`; const a = $("[data-s]", g); a.href = u; a.download = `東坡走過的路_${nm || "小作家"}_證書.jpg`; }; cert.make = make; await make(); if (!g.open) g.showModal(); Snd.on(); Snd.horn([[392, .2], [523, .2], [659, .5]]);
}
async function certPic(name) {
  const HU = 'Huninn,"Noto Sans TC",sans-serif', KAI = 'KaiFix,"LXGW WenKai TC",serif', LS9 = CERT() || ALL, NN = CN8[LS9.length], T = LS9.map(e => ME[e.id]?.ti || e.t); await Promise.all([["400 60px Huninn", name + T.join("") + `走完東坡的${NN}篇文章`], ['700 44px KaiFix,"LXGW WenKai TC"', "何夜無月？何處無竹柏？"]].map(([f, t]) => document.fonts?.load(f, t).catch(() => 0)));
  const logo = pic("logo.png"), ph = pic("dp_cert.webp"); await Promise.all([logo, ph].map(i => rdy(i) || new Promise(r => { i.addEventListener("load", r); i.addEventListener("error", r); setTimeout(r, 4000); })));
  const v = document.createElement("canvas"), c = v.getContext("2d"), W = v.width = 1600, H = v.height = 1130, fit = (t, x, y, w, s, f, wt = 400) => { do c.font = `${wt} ${s}px ${f}`; while (c.measureText(t).width > w && (s -= 2) > 18); c.fillText(t, x, y); };
  c.fillStyle = "#FBF6E6"; c.fillRect(0, 0, W, H); c.strokeStyle = "#C9952B"; c.lineWidth = 12; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 3; c.strokeRect(58, 58, W - 116, H - 116);
  c.textAlign = "center"; const cx = 325; c.fillStyle = "#10293D"; fit("Play經典！生活實驗室", cx, 168, 460, 40, HU); c.fillStyle = "#1F6A4A"; fit(name, cx, 370, 460, 118, HU); c.fillStyle = "#10293D"; fit("走完東坡的", cx, 490, 460, 56, HU); fit(`${NN}篇文章`, cx, 566, 460, 56, HU);
  const at = LS9.map(e => ME[e.id]?.at).filter(Boolean).map(a => +new Date(a)).filter(a => a > 0), d = new Date((at.length === LS9.length ? Math.max(...at) : +(LS.get("dpdone-" + scope()) || Date.now())) + 288e5); c.fillStyle = "#4A5F6C"; fit(`${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`, cx, 650, 460, 34, '"Noto Sans TC",sans-serif'); if (rdy(logo)) c.drawImage(logo, cx - 130, 730, 260, 260 * logo.naturalHeight / logo.naturalWidth);
  c.textAlign = "left"; T.forEach((t, i) => { const y = 150 + i * (T.length > 8 ? 89 : 98), x = 620; c.save(); c.translate(x, y - 34); c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(14, -2, 28, 6); c.quadraticCurveTo(40, 25, 28, 44); c.quadraticCurveTo(14, 52, 0, 44); c.quadraticCurveTo(-12, 25, 0, 6); c.fillStyle = "#F7B541"; c.fill(); c.strokeStyle = "#A8480F"; c.lineWidth = 3; c.stroke(); c.fillStyle = "#A8480F"; c.fillRect(5, -3, 18, 7); c.fillRect(5, 46, 18, 7); c.fillRect(13, 53, 2, 10); c.restore(); c.fillStyle = "#10293D"; fit(t, x + 58, y, 440, 38, HU); c.fillStyle = "#5B6F7C"; c.font = '400 22px "Noto Sans TC",sans-serif'; c.fillText(`${MP[LS9[i].s].p}　讀〈${LS9[i].t}〉`, x + 58, y + 33); });
  c.textAlign = "center"; c.fillStyle = "#6B4522"; fit("何夜無月？何處無竹柏？", 590, 1010, 900, 52, KAI, 700);
  if (rdy(ph)) { const w = 370, h = H - 240, k = Math.max(w / ph.naturalWidth, h / ph.naturalHeight); c.save(); c.beginPath(); c.roundRect ? c.roundRect(1140, 120, w, h, 20) : c.rect(1140, 120, w, h); c.clip(); c.drawImage(ph, 1140 + (w - ph.naturalWidth * k) / 2, 120 + (h - ph.naturalHeight * k) / 2, ph.naturalWidth * k, ph.naturalHeight * k); c.restore(); }
  return v.toDataURL("image/jpeg", .92);
}

/* 新亮的燈一盞一盞來，小人走過去 */
function start() {
  const k = "dpseen-" + scope(), old = (LS.get(k) || "").split(","), fresh = ALL.filter(e => ME[e.id] && !old.includes(e.id)); fresh.forEach(e => e.wait = 1); ALL.forEach(e => { if (ME[e.id] && !e.wait) glow[e.id] = 1; });
  const seen = ALL.filter(e => ME[e.id] && !e.wait), base = seen.at(-1); walker.a = base ? base.s : who() ? 0 : ALL.find(e => e.id === FREE[0]).s; cur = base || (!who() && ALL.find(e => e.id === FREE[0])) || ALL.find(e => e.on) || ALL[0]; paint(); LS.set(k, ALL.filter(e => ME[e.id]).map(e => e.id).join(",")); if (CERT() && !LS.get("dpdone-" + scope())) LS.set("dpdone-" + scope(), Date.now());
  $$(".lp", box).forEach(b => fresh.some(e => e.id === b.dataset.e) && b.classList.remove("lit")); fresh.forEach((e, i) => setTimeout(() => { e.wait = 0; cur = e; go(e.s); paint([e.id]); fresh.slice(i + 1).forEach(f => $(`.lp[data-e="${f.id}"]`, box).classList.remove("lit")); Snd.chime(); }, 700 + i * (fresh.length > 3 ? 700 : 1300)));
}
(async () => {
  header([who() ? ["home.html", "首頁"] : ["index.html", "回大門"]]); backBar(); footer("地圖、插圖：沐林√國語文"); beat(); $("#lg").textContent = who() === "s" ? "" : who() === "t" ? "老師的帳號不留紀錄，所以燈不會亮。" : "沒有登入，燈只亮在這台裝置。"; stations(); requestAnimationFrame(loop); addEventListener("resize", () => { const v = matchMedia("(max-width:760px)").matches; v !== V ? stations() : size(); });
  try { await load(); } catch (e) { return $("#cnt").textContent = "地圖沒有讀到進度，重新整理再試一次。"; } start();
})();
