/* 墨竹：孩子一筆畫的竹子。walk（畫的時候）、notes（畫冊）、teacher（看學生的畫）都用 */
const BRUSH = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mx = (a, b, k) => a + (b - a) * k, es = x => x * x * (3 - 2 * x), seed = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  /* 一筆墨：p＝[x,y,快慢]。快的地方乾，露出白；慢的地方濕 */
  function ink(c, p, w0, k = 1, base = 0) {
    const n = Math.max(3, Math.floor(p.length * k)); let q = p.slice(0, n); if (q.length < 3) return;
    for (let r = 0; r < 2; r++) q = q.map((a, i) => i && i < q.length - 1 ? [0, 1, 2].map(j => (q[i - 1][j] + a[j] * 2 + q[i + 1][j]) / 4) : a); const N = [], m = q.length;
    q.forEach((a, i) => { const b = q[Math.max(0, i - 2)], d = q[Math.min(m - 1, i + 2)], L = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1; N.push([-(d[1] - b[1]) / L, (d[0] - b[0]) / L, w0 / 2 * (1.08 - i / p.length * .42) * mx(1.12, .86, a[2]) * Math.min(1, .72 + i * .09)]); });
    const at = (i, o) => [q[i][0] + N[i][0] * N[i][2] * o, q[i][1] + N[i][1] * N[i][2] * o], band = (a, b, f) => { c.beginPath(); for (let i = 0; i < m; i++) c.lineTo(...at(i, a)); for (let i = m - 1; i >= 0; i--) c.lineTo(...at(i, b)); c.closePath(); c.fillStyle = f; c.fill(); };
    c.save(); c.lineJoin = c.lineCap = "round"; band(-1.05, 1.05, "rgba(34,37,42,.5)"); band(-1, -.45, "rgba(24,26,30,.62)"); band(.62, 1, "rgba(24,26,30,.55)"); band(-.9, .1, "rgba(24,26,30,.28)");
    for (let h = 0; h < 22; h++) { const o = seed(h + base) * 1.9 - .95, T = .25 + seed(h + 41) * .75; let on = false; c.beginPath(); for (let i = 0; i < m; i++) { const dry = q[i][2] * 1.15 + Math.sin(i * .35 + h * 2.1) * .16 > T; if (dry) { const a = at(i, o); on ? c.lineTo(...a) : c.moveTo(...a); } on = dry; } c.strokeStyle = `rgba(255,251,238,${.35 + seed(h + 9) * .45})`; c.lineWidth = w0 * (.018 + seed(h + 23) * .035); c.stroke(); } c.restore();
  }
  function inkLeaf(c, a, k = 1) { const [x, y, x2, y2] = a, L = Math.hypot(x2 - x, y2 - y) * k, r = Math.atan2(y2 - y, x2 - x); c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .28, -L * .17, L, 0); c.quadraticCurveTo(L * .34, L * .12, 0, 0); c.fillStyle = "rgba(26,28,32,.88)"; c.fill(); c.strokeStyle = "rgba(255,252,240,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(L * .5, -L * .03); c.lineTo(L * .9, 0); c.stroke(); c.restore(); }
  function art(c, A, R, k = 1, seal) { /* A＝{s 一筆, l 葉子, n 節的位置}，座標 0～1，畫進 R＝[x,y,w,h] */
    const [X, Y, w, h] = R, P = A.s.map(p => [X + p[0] * w, Y + p[1] * h, p[2]]), a = Math.min(1, k / .55), W0 = w * .078; ink(c, P, W0, a); A.n.forEach(y => { const q = P.reduce((m, p) => Math.abs(p[1] - (Y + y * h)) < Math.abs(m[1] - (Y + y * h)) ? p : m, P[0]), i = P.indexOf(q); if (i / P.length > a) return; c.strokeStyle = "#FFFBEE"; c.lineWidth = w * .013; c.beginPath(); c.moveTo(q[0] - W0 * .7, q[1]); c.lineTo(q[0] + W0 * .7, q[1]); c.stroke(); c.strokeStyle = "rgba(26,28,32,.92)"; c.lineWidth = w * .0085; c.beginPath(); c.moveTo(q[0] - W0 * .62, q[1] - 3); c.quadraticCurveTo(q[0], q[1] + 5, q[0] + W0 * .62, q[1] - 3); c.stroke(); });
    A.l.forEach((l, i) => { const z = cl((k - .55) / .45 * (A.l.length + .5) - i, 0, 1); if (z > 0) inkLeaf(c, [X + l[0] * w, Y + l[1] * h, X + l[2] * w, Y + l[3] * h], es(z)); });
    if (seal && k >= 1) { const s = w * .075; c.fillStyle = "#B4301F"; c.fillRect(X + w * .85, Y + h * .88, s, s); c.fillStyle = "#FFFBEE"; c.font = `700 ${s * .74}px KaiFix,"LXGW WenKai TC",serif`; c.textAlign = "center"; c.fillText([...seal][0], X + w * .85 + s / 2, Y + h * .88 + s * .76); }
  }
  /* 掛一張畫進 box：紙、墨竹、印章 */
  function hang(box, A, name) { const v = document.createElement("canvas"); v.width = 560; v.height = 500; v.setAttribute("role", "img"); v.setAttribute("aria-label", `${name}畫的竹子`); v.style.cssText = "display:block;width:100%;max-width:280px;border-radius:4px;box-shadow:0 2px 0 #C9A873"; const c = v.getContext("2d"); c.fillStyle = "#FFFBEE"; c.fillRect(0, 0, 560, 500); try { art(c, A, [0, 0, 560, 500], 1, name || "我"); } catch (e) { } box.append(v); }
  return { ink, inkLeaf, art, hang };
})();
