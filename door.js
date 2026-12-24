/* 門很窄，每張圖取哪一段 */
const FX = [.42, .4, .55, .5, .38, .5];
/* 一節一扇門。o.lock 還鎖著；o.go() 放上星星，鎖掉下來，門打開 */
function doorScene(u, o) {
  const { W, H, P } = u, x = D.verses[o.n - 1], img = pic(x.img.replace("img/", "")), gd = H * .9, ah = H * (P ? .7 : .74), aw = ah * (P ? .72 : .7), X = P ? W * .56 : W * .52, L = X - aw / 2, T = gd - ah, r = aw / 2, ky = gd - ah * .44, hx = P ? W * .15 : X - aw * 1.05; let t0 = -1, shake = 0, conf = [], thud = 0, open1 = 0;
  const arch = (c, m) => { c.beginPath(); c.moveTo(L - m, gd); c.lineTo(L - m, T + r); c.arc(X, T + r, r + m, Math.PI, 0); c.lineTo(L + aw + m, gd); c.closePath(); };
  o.go = () => { if (o.lock || t0 >= 0) return; t0 = calm ? -9 : 0; if (calm) { t0 = 9; } o.busy?.(); };
  return { label: `${NAME(o.n)}的門${o.lock ? "，還鎖著" : ""}`, down(a, b) { if (Math.abs(a - X) < aw * .6 && b > T - 20) { if (o.lock) { shake = 1; Snd.thud(); o.knock?.(); } else o.go(); } }, draw(c, dt, t) {
    if (t0 >= 0) t0 += dt; shake = Math.max(0, shake - dt * 2.2); const fly = t0 < 0 ? 0 : clamp(t0 / .9, 0, 1), fall = t0 < 0 ? 0 : clamp((t0 - 1.1) / .6, 0, 1), k = t0 < 0 ? 0 : ez(clamp((t0 - 1.6) / 1.5, 0, 1)); if (fly === 1 && !thud) { thud = 1; Snd.chime(); } if (fall === 1 && thud === 1) { thud = 2; Snd.thud(); Snd.horn([[523, .14], [659, .14], [784, .14], [1047, .7]]); for (let i = 0; i < 80 && !calm; i++) conf.push({ x: rand(0, W), y: rand(-H, 0), v: rand(80, 170), a: rand(0, 6), k: i }); } if (k === 1 && !open1) { open1 = 1; o.end?.(); }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B1A30"); g.addColorStop(1, "#1C3A5C"); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) circ(c, (i * 197 % 100) / 100 * W, (i * 71 % 100) / 100 * H * .7, 1 + i % 3 * .5, `rgba(255,255,255,${calm ? .5 : .35 + .3 * Math.sin(t * 2 + i)})`);
    oval(c, W * .2, H * 1.03, W * .5, H * .26, 0, "#173049"); oval(c, W * .9, H * 1.05, W * .5, H * .3, 0, "#152B43"); c.fillStyle = "#24435F"; c.fillRect(0, gd - 4, W, H);
    if (k) { const q = c.createRadialGradient(X, gd - ah * .5, 10, X, gd - ah * .5, ah * 1.15); q.addColorStop(0, `rgba(255,220,140,${.6 * k})`); q.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = q; c.fillRect(0, 0, W, H); }
    c.save(); c.translate(calm ? 0 : Math.sin(t * 60) * shake * 4, 0); arch(c, 13); c.fillStyle = o.lock ? "#5C6F86" : "#C9952B"; c.fill(); c.save(); arch(c, 0); c.clip(); c.fillStyle = "#FFF3C9"; c.fillRect(L, T, aw, ah); if (rdy(img)) { cover(c, img, L, T, aw, ah, FX[o.n - 1] ?? .45, .4, calm ? 1.02 : 1.1 - .08 * k); }
    const dw = aw / 2 * (1 - k * .86); [[L, 1], [L + aw - dw, -1]].forEach(([p, d]) => { c.fillStyle = o.lock ? "#3A4A5E" : "#7A2E1C"; c.fillRect(p, T, dw, ah); c.strokeStyle = o.lock ? "#6B7F96" : "#E0B04A"; c.lineWidth = 3; if (dw > 22) { c.strokeRect(p + 9, T + r * .9, dw - 18, ah * .34); c.strokeRect(p + 9, T + r * .9 + ah * .34 + 12, dw - 18, ah - r * .9 - ah * .34 - 24); } }); c.restore();
    if (fall < 1) { const y = ky + (calm ? 0 : fall * fall * (gd - ky)), on = fly === 1; c.save(); c.globalAlpha = 1 - fall * .9; c.translate(X, y); c.rotate(fall * .9); c.strokeStyle = o.lock ? "#8FA2B6" : "#F0C75E"; c.lineWidth = 9; c.beginPath(); c.arc(0, -20, 19, Math.PI, 0); c.lineTo(19, 0); c.moveTo(-19, -20); c.lineTo(-19, 0); c.stroke(); c.beginPath(); c.roundRect(-32, -6, 64, 54, 9); c.fillStyle = o.lock ? "#71859B" : "#E0A93A"; c.fill(); star5(c, 0, 22, 15, on ? "#FFF6C4" : "#22384F"); c.restore(); }
    c.restore(); c.textAlign = "center"; c.font = `400 ${P ? 36 : 32}px Huninn,"Noto Sans TC",sans-serif`; c.fillStyle = o.lock ? "#C9D8E2" : "#FFE07A"; c.fillText(NAME(o.n), X, T - 26);
    const m = pic(LOOK[LS.get("look-" + scope()) || "g"]?.[1] || LOOK.g[1]), h = H * (P ? .4 : .5); if (rdy(m)) { const w = h * m.naturalWidth / m.naturalHeight; oval(c, hx, gd + 14, w * .4, 6, 0, "rgba(0,0,0,.35)"); c.drawImage(m, hx - w / 2, gd + 14 - h - (k === 1 && !calm ? Math.abs(Math.sin(t * 5)) * 12 : 0), w, h); }
    if (!o.lock && fly < 1) { const q = ez(fly), a = [hx + (P ? 10 : 20), gd - h - 24 + (calm ? 0 : Math.sin(t * 2.4) * 5)], sx = mix(a[0], X, q), sy = mix(a[1], ky + 22, q) - Math.sin(q * 3.14) * H * .16; const s = c.createRadialGradient(sx, sy, 2, sx, sy, 52); s.addColorStop(0, "rgba(255,240,170,.8)"); s.addColorStop(1, "rgba(255,240,170,0)"); c.fillStyle = s; c.fillRect(sx - 52, sy - 52, 104, 104); star5(c, sx, sy, mix(27, 15, q), "#FFE07A", calm ? 0 : fly * 6); }
    conf.forEach(f => { f.y += f.v * dt; f.a += dt * 4; if (f.y > H) return; c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = ["#F6C843", "#E2532F", "#7FE0FF", "#A8D86A", "#F7B6C9"][f.k % 5]; c.fillRect(-4, -2.5, 8, 5); c.restore(); });
  } };
}
/* 還沒開的那一節 */
function lockPage() {
  $("#ti").innerHTML = `<span class="nb">${esc(D.title)}</span>　<span class="nb">${NAME(SN)}</span>`; document.title = `${D.title}${NAME(SN)}｜門還沒開`; const hk = v().hk || "", o = { n: SN, lock: true, knock: () => u.say(`門還鎖著。先拿到${NAME(SN - 1)}的星，就能打開。`) }, u = board(null, u => doorScene(u, o)); u.say(`${hk}先拿到${NAME(SN - 1)}的星，這扇門才會開。`); u.btn(next(), { t: "我的朗讀", href: url("r") }, { t: "選別節", href: "lesson.html?id=" + pid }); af.hidden = true;
}
/* 剛拿到星，親手打開下一節的門 */
function unlock(n) {
  af.hidden = true; const x = D.verses[n - 1], o = { n, busy: () => u.btn(), end: () => { if (!u.alive()) return; u.say(`${NAME(n)}的門開了：${x.t}`); u.btn({ t: `玩${NAME(n)}`, c: "lamp", href: url(n) }, { t: "我的樹", href: url("t") }); } }, u = board(null, u => doorScene(u, o)); u.say(`${x.hk || ""}把你的星星放進鎖孔，門就會開。`); u.btn({ t: "放上星星", c: "lamp", f: () => o.go() }); if (u.P) $(".gs", gm).scrollIntoView({ block: "start" });
}
