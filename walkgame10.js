/* 〈記承天夜遊〉細細走的遊戲：聽五扇門、撈水草、雲遮月、再找一個人。
   院子是一張很高的圖：上半是站著看的院子，下半是低頭看的地面，oy 是往下捲多少 */
Object.assign(WG, (() => {
  const { leaf, stalk, seed } = WG.T, { ask, label, hand, kid, rr, st, INK } = WG.K, ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const SU = { robe: "#4B7BAF", hair: "#23262B", belt: "#F0A02E" }, HM = { robe: "#A65F4E", hair: "#4A3C2E", belt: "#6E9A86" };
  /* 農曆十二日的月亮：左邊還缺一點點 */
  const moon12 = (c, x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; const q = c.createRadialGradient(x, y, r, x, y, r * 5); q.addColorStop(0, "rgba(255,240,190,.45)"); q.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 5, 0, 7); c.fill(); circ(c, x, y, r, "#FFF0BE"); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.arc(0, 0, r + .6, 1.571, 4.712); c.ellipse(0, 0, r * .82, r + .6, 0, 4.712, 1.571, true); c.closePath(); c.fillStyle = "#3B5170"; c.fill(); c.restore(); };
  const night = (c, W, H, h = H) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0C1C3C"); g.addColorStop(1, "#3C6088"); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) circ(c, seed(i) * W, seed(i + 80) * h * .7, 1 + seed(i + 30) * 1.2, `rgba(255,255,240,${.3 + seed(i + 5) * .5})`); };
  const cloudy = (c, x, y, s, a) => { c.save(); c.globalAlpha *= a; [[-70, 6, 34], [-34, -12, 44], [14, -20, 52], [60, -4, 40], [92, 10, 26], [0, 12, 46]].forEach(([p, q, r]) => circ(c, x + p * s, y + q * s, r * s, "#8FA3B8")); c.restore(); };

  function dip(u, S) {
    const { W, H, P } = u, K = H / 540, GL = H * .72, after = (f, ms) => setTimeout(() => u.alive() && f(), ms);
    let mode = "room", tt = 0, lit = 0, up = 0, oy = H * .95, to = oy, w = 1, tw = 1, k = 0, tk = 0, n = 0, hx = W * .5, hy = H * .62, sc = 0, busy = false, at = -1, wx = W * .5, open = 0, gx = W * 1.12, who = "", ck = 1, dy = 0;
    /* 五扇門：懷民不會在第一扇 */
    const D = [0, 1, 2, 3].sort(() => Math.random() - .5), hm = 1 + Math.floor(Math.random() * 4); D.splice(hm, 0, 4); const heard = new Set();
    const V = [
      { b: "呼──嚕──", w: "呼嚕呼嚕，這一位睡得好熟。", f: () => { Snd.tone(95, .8, .16, "sawtooth", 62); after(() => Snd.tone(70, .7, .1, "sawtooth", 110), 900); } },
      { b: "饅頭……", w: "他在說夢話，夢見自己吃饅頭。", f: () => [240, 210, 0, 230, 260, 205].forEach((f, i) => f && after(() => Snd.tone(f, .16, .1, "triangle", f * .92), i * 170)) },
      { b: "嘎吱！", w: "床板響了一聲。他翻個身，又睡著了。", f: () => { Snd.tone(420, .32, .07, "sawtooth", 260); after(() => Snd.tone(250, .28, .06, "sawtooth", 390), 340); } },
      { b: "喵──", w: "門縫裡有一隻貓，叫了一聲，又回去睡了。", f: () => { Snd.tone(620, .25, .1, "triangle", 880); after(() => Snd.tone(880, .5, .09, "triangle", 520), 240); } },
      { b: "咚，咚，咚……", w: "有人在裡面走來走去。他還沒睡！", f: () => [0, 1, 2, 3].forEach(i => after(() => Snd.thud(), i * 380)) }];
    const DW = P ? W * .152 : W * .125, DH = H * (P ? .33 : .37), DY = H * (P ? .76 : .8), X = i => W * (.1 + i * .2), BL = P ? .24 : .15, FX = P ? [.35, .515, .68] : [.4, .52, .655];

    u.say("農曆十月十二日的晚上，東坡脫下外衣，正要睡覺。月光從門口進來了。"); u.btn({ t: "月光照到床邊了", c: "lamp", f: () => { mode = "rise"; tt = 0; u.line(0); Snd.chime(); u.say("這麼好的月亮！他高興地把衣服穿回去。可是，要找誰一起看呢？"); u.btn({ t: "去承天寺找張懷民", c: "lamp", f: doors }); } });
    function doors() { mode = "doors"; wx = W * -.1; u.line(1); Snd.step(); u.say("寺裡有五扇門，都關著。誰還沒睡？點一扇門，把耳朵貼上去聽。"); u.btn(NX()); }
    const NX = () => ({ t: heard.size ? "換一扇門聽" : "先聽第一扇門", c: "lamp", f: () => { for (let j = 1; j < 6; j++) { const i = (at + j + 5) % 5; if (!heard.has(i)) return hear(i); } hear((at + 1) % 5); } });
    function hear(i) { if (mode !== "doors") return; at = i; heard.add(i); const v = V[D[i]]; tt = 0; v.f(); u.bub(v.b, clamp(X(i) / W, BL, 1 - BL), (DY - DH) / H - .015); u.say(v.w); D[i] === 4 ? u.btn({ t: "敲敲門", c: "lamp", f: knock }, heard.size < 5 && { t: "再聽聽別的門", f: () => NX().f() }) : u.btn(NX()); }
    function knock() { at = hm; mode = "knock"; tt = 0; u.btn(); [0, 1, 2].forEach(i => after(() => Snd.tone(300, .1, .2, "square", 180), i * 190)); u.bub("懷民！你睡了嗎？", clamp(X(at) / W, BL, 1 - BL), (DY - DH) / H - .015); u.say("叩，叩，叩。"); after(() => { mode = "open"; tt = 0; Snd.tone(300, .4, .08, "sawtooth", 420); u.bub("還沒呢！走，去院子裡！", clamp(X(at) / W, BL, 1 - BL), (DY - DH) / H - .015); u.line(2); u.say("「亦」就是「也」。東坡還沒睡，懷民也還沒睡。"); u.btn({ t: "一起走進院子", c: "lamp", f: yard }); }, 1500); }
    function yard() { mode = "yard"; tt = 0; u.bub("", 0, 0); u.line(3); Snd.tone(880, 1.2, .05, "sine", 660); u.say("咦，院子裡怎麼積水了？水好清，裡面還有水草，搖來搖去。"); u.btn({ t: "伸手撈撈看", c: "lamp", f: () => { mode = "dip"; u.line(4); u.say("點一根水草，把它撈起來。"); u.btn(HP); } }); }
    const HP = { t: "幫我撈一次", f: () => scoop(W * [.5, .38, .62][n % 3], H * [.55, .5, .6][n % 3]) };
    const T3 = ["手伸進去，一點水聲都沒有。拿起來看，手是乾的！", "再撈一次。水草沒有抓到，卻跑到你的手背上了。", "撈了三次，手還是乾的，水草一根也沒少。"];
    function scoop(x, y) { if (mode !== "dip" || busy) return; busy = true; hx = clamp(x, W * .12, W * .88); hy = clamp(y, H * .22, H * .72); sc = .001; Snd.tone(240, .5, .05, "sine", 170); after(() => { n++; busy = false; Snd.pop(); u.say(T3[n - 1]); if (n >= 3) { mode = "wet"; u.btn({ t: "怎麼會這樣？", c: "lamp", f: cloud }); } }, 1250); }
    function cloud() { mode = "cloud"; tk = 1; u.btn(); Snd.puff(2.2, .22); u.say("一片雲飄過來，遮住了月亮……"); after(() => { u.say("水不見了，水草也不見了！地上只剩下石板。"); u.btn({ t: "等雲走開", c: "lamp", f: back }); }, 2300); }
    function back() { mode = "back"; tk = 0; u.btn(); Snd.puff(1.6, .15); after(() => { Snd.chime(); u.say("雲走了，水和水草又回來了。它們好像跟著月亮走。抬頭看一看！"); u.btn({ t: "抬頭看", c: "lamp", f: look }); mode = "ready"; }, 1700); }
    function look() { if (mode !== "ready") return; mode = "look"; to = 0; tw = 0; u.btn(); u.say("往上看，再往上看……"); Snd.tone(330, 1.6, .06, "sine", 660); after(() => { u.line(5); Snd.chime(); u.say("原來是竹子和柏樹的影子！「蓋」在這裡就是「原來是」。"); u.btn({ t: "再低頭看一次", c: "lamp", f: again }); }, 2300); }
    function again() { mode = "again"; to = H * .95; u.btn(); after(() => { u.say("細細長長的是竹葉，像羽毛的是柏樹。東坡先寫水和水草，最後才說出答案。"); u.btn({ t: "東坡和懷民呢？", c: "lamp", f: two }); }, 1500); }
    function two() { mode = "two"; to = H * .4; u.say("他們站在月光下，影子也落在地上，和竹影、柏影在一起。"); u.btn({ t: "今天的月亮很特別嗎？", c: "lamp", f: () => { u.line(6); Snd.pop(); u.say("哪個晚上沒有月亮？哪裡沒有竹子和柏樹？只是很少有人像他們兩個，肯停下來慢慢看。"); u.btn({ t: "旁邊還有一個位置", c: "lamp", f: seat }); } }); }
    function seat() { mode = "seat"; ask(u, S, "你想找誰一起看月亮？", "像是：阿嬤、弟弟、隔壁同學", "請他站進來", v => { who = v; mode = "end"; [523, 659, 784].forEach((f, i) => after(() => Snd.tone(f, .9, .07), i * 220)); u.over(`「${v}」也來了，地上多了一個影子。等一下，就寫你們兩個一起看見的東西。`); }); }

    /* ── 影子：竹子從右邊、柏樹從左邊，斜斜交叉。sw 是搖多少 ── */
    const BB = [[.7, .3, 1], [.8, .5, 2], [.9, .66, 3], [.985, .9, 4]], CY = [[.1, .34, 1], [.23, .66, 2]];
    const bez = (a, b, q, i, t, sw) => [mix(a, b, q) * W + Math.sin(q * 2.6 + i) * W * .02 + Math.sin(q * 11 + i * 2.1) * W * .036 * w * Math.min(1, q * 3) + Math.sin(t * 1.05 + q * 5 + i * 1.7) * sw * q * 15, mix(GL, H * 2.08, q)];
    function shade(c, t, sw, col) {
      c.save(); c.fillStyle = c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
      BB.forEach(([a, b, i]) => {
        for (let j = 0; j < 9; j++) { const e = .008 * (1 - w); c.lineWidth = (4 + j * 1.15) * K * mix(1, .42, w); c.beginPath(); for (let z = 0; z < 5; z++) c.lineTo(...bez(a, b, mix(j / 9 + e, (j + 1) / 9 - e, z / 4), i, t, sw)); c.stroke(); }
        for (let j = 2; j < 19; j++) { const q = j / 19, [x, y] = bez(a, b, q, i, t, sw), d = (j + i) % 2 ? 1 : -1, L = (30 + q * 62) * K; [[.55, 1], [1.02, .82], [1.5, .66]].forEach(([g, l], m) => { const an = 1.571 - d * mix(g, g * .62 + (m % 2 ? .5 : 0), w) + Math.sin(t * 1.3 + j + m) * .06 * sw, ex = x + Math.cos(an) * L * l, ey = y + Math.sin(an) * L * l, nx = -Math.sin(an) * L * l * .13, ny = Math.cos(an) * L * l * .13; c.beginPath(); c.moveTo(x, y); const cv = L * .3 * w * d * (m % 2 ? -1 : 1) * Math.sin(t * 1.1 + j) * (calm ? 0 : 1) + L * .16 * w * d; c.quadraticCurveTo(mix(x, ex, .45) + nx + cv, mix(y, ey, .45) + ny, ex, ey); c.quadraticCurveTo(mix(x, ex, .45) - nx + cv, mix(y, ey, .45) - ny, x, y); c.fill(); }); }
      });
      CY.forEach(([a, b, i]) => {
        for (let j = 0; j < 8; j++) { c.lineWidth = (12 - j * .9) * K * mix(1, .4, w); c.beginPath(); for (let z = 0; z < 5; z++) c.lineTo(...bez(a, b, (j + z / 4) / 8, i + 5, t, sw * .7)); c.stroke(); }
        for (let j = 3; j < 17; j++) { const q = j / 17, [x, y] = bez(a, b, q, i + 5, t, sw * .7), d = j % 2 ? 1 : -1, L = (52 + Math.sin(q * 3.1) * 66) * K, an = 1.571 - d * (.85 + seed(j + i) * .3) + Math.sin(t * .9 + j) * .05 * sw, X1 = z => x + Math.cos(an) * L * z, Y1 = z => y + Math.sin(an) * L * z; c.lineWidth = 3.4 * K; c.beginPath(); c.moveTo(x, y); c.lineTo(X1(1), Y1(1)); c.stroke(); c.lineWidth = 5.4 * K; for (let m = 1; m < 7; m++) { const z = m / 6.4, l = L * .27 * (1.15 - z * .7); [-1, 1].forEach(e => { c.beginPath(); c.moveTo(X1(z), Y1(z)); c.lineTo(X1(z) + Math.cos(an + e * .75) * l, Y1(z) + Math.sin(an + e * .75) * l); c.stroke(); }); } }
      });
      c.restore();
    }
    /* 人的影子，從腳邊往下拉長 */
    const long = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.transform(s, 0, .1 * s, s, 0, 0); c.fillStyle = col; c.beginPath(); c.moveTo(-14, -2); c.lineTo(14, -2); c.quadraticCurveTo(30, 40, 18, 96); c.lineTo(-18, 96); c.quadraticCurveTo(-30, 40, -14, -2); c.fill(); c.beginPath(); c.ellipse(0, 124, 23, 33, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 163, 8, 11, 0, 0, 7); c.fill(); c.restore(); };
    /* 地面：w 是像水的程度，k 是雲遮了多少 */
    function floor(c, t) {
      const B = H * 2.02, g = c.createLinearGradient(0, GL, 0, B); g.addColorStop(0, "#7F9DB4"); g.addColorStop(1, "#A9C2D0"); c.fillStyle = g; c.fillRect(0, GL, W, B - GL); c.strokeStyle = "rgba(50,72,96,.34)"; c.lineWidth = 2.5; for (let i = 1; i < 9; i++) { const y = GL + Math.pow(i / 8, 1.7) * (B - GL); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = -7; i <= 7; i++) for (let j = 0; j < 8; j++) { const y0 = GL + Math.pow(j / 8, 1.7) * (B - GL), y1 = GL + Math.pow((j + 1) / 8, 1.7) * (B - GL), f = y => W * .5 + (i + (j % 2) * .5) * W * (.1 + (y - GL) / (B - GL) * .16); c.beginPath(); c.moveTo(f(y0), y0); c.lineTo(f(y1), y1); c.stroke(); }
      const a = w * (1 - k); if (a > .01) { const q = c.createLinearGradient(0, GL, 0, B); q.addColorStop(0, `rgba(66,128,160,${a * .9})`); q.addColorStop(1, `rgba(126,196,212,${a * .86})`); c.fillStyle = q; c.fillRect(0, GL, W, B - GL); }
      if (k < .99) { c.save(); c.globalAlpha = 1 - k; const col = `rgba(${Math.round(mix(34, 14, w))},${Math.round(mix(50, 88, w))},${Math.round(mix(76, 76, w))},${mix(.6, .66, w)})`; shade(c, t, calm ? 0 : mix(.35, 1.5, w), col); if (["two", "seat", "end"].includes(mode) || (mode === "look" || mode === "again")) { const Y = H * .815; long(c, W * FX[0], Y, K * 1.25, col); long(c, W * FX[1], Y, K * 1.25, col); if (who) long(c, gx, Y, K * 1.25, col); } c.restore(); }
      if (a > .01) { c.save(); c.lineCap = "round"; for (let i = 0; i < 46; i++) { const y = GL + Math.pow(seed(i + 3), .8) * (B - GL), s = .5 + (y - GL) / (B - GL), x = ((seed(i) * 1.2 + (calm ? 0 : t * .012 * (seed(i + 9) - .3))) % 1.2 + 1.2) % 1.2 * W - W * .1, l = (34 + seed(i + 20) * 60) * s * K, v = calm ? 0 : Math.sin(t * 1.4 + i) * 5; c.strokeStyle = `rgba(240,252,255,${a * (.22 + .24 * Math.abs(Math.sin(t * .8 + i * 1.9)))})`; c.lineWidth = (2 + seed(i + 5) * 2.4) * s; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l * .4, y - 9 * s + v, x, y); c.quadraticCurveTo(x + l * .5, y + 9 * s - v, x + l, y - 2); c.stroke(); } c.restore(); }
      if (k > .01) { c.fillStyle = `rgba(20,32,52,${k * .55})`; c.fillRect(0, GL, W, B - GL); }
    }
    const cypress = (c, x, y, s) => { rr(c, x - 9 * s, y - 60 * s, 18 * s, 62 * s, 3); st(c, "#4A3626", 2.4); [[0, -92, 50, 40], [-6, -140, 46, 40], [8, -186, 40, 38], [-4, -230, 32, 36], [2, -270, 22, 32], [0, -304, 12, 26]].forEach(([a, b, p, q], i) => { c.beginPath(); c.ellipse(x + a * s, y + b * s, p * s, q * s, 0, 0, 7); st(c, i % 2 ? "#2F5A50" : "#28504A", 2.4); c.strokeStyle = "rgba(160,205,180,.35)"; c.lineWidth = 2; for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(x + (a + j * p * .32) * s, y + (b + q * .5) * s); c.lineTo(x + (a + j * p * .38) * s, y + (b - q * .35) * s); c.stroke(); } }); };
    /* 站著看的院子：寺牆、月亮、柏樹、竹子、人 */
    function court(c, t) {
      night(c, W, GL + 2, GL); moon12(c, W * .5, H * .17, H * .066); if (k > .01) cloudy(c, W * (1.1 - .6 * k), H * .18, K * 1.35, Math.min(1, k * 1.4));
      const y = GL; rr(c, -20, y - H * .2, W + 40, H * .2 + 3, 0); st(c, "#5D6F86", 3); c.beginPath(); c.moveTo(-20, y - H * .2); c.lineTo(W + 20, y - H * .2); c.lineTo(W + 20, y - H * .235); c.lineTo(-20, y - H * .235); c.closePath(); st(c, "#33465E", 3); c.strokeStyle = "rgba(20,30,46,.5)"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * W / 39, y - H * .234); c.lineTo(i * W / 39, y - H * .202); c.stroke(); }
      CY.forEach(([a], i) => cypress(c, a * W, GL + (4 + i * 8) * K, K * (1.12 - i * .12)));
      BB.forEach(([a, , i]) => stalk(c, a * W, GL + (i % 2) * 8 * K, 8, H * .083, 15 * K, { t: calm ? 0 : t + i, leaf: 56 * K, l0: 2, taper: .3, col: ["#23493A", "#4E8C62", "#2B5A45"], bx: q => (Math.sin(t * .6 + i) * (calm ? 0 : .7) - (i - 2.2) * .7) * q * q * .55 }));
    }
    const folk = c => { const Y = H * .82, s = K * 1.28; kid(c, W * FX[0], Y, s, { ...SU, look: mode === "look" ? 0 : 1, arm: [.08, .08] }); kid(c, W * FX[1], Y, s, { ...HM, look: -1, arm: [.08, .08] }); if (who) { kid(c, gx, Y, s, { robe: "#E8A24A", hair: "#33241A", now: 1, look: -1, arm: [.1, gx > W * FX[2] + 4 ? .6 : .1] }); label(c, clamp(gx, W * .1, W * .8), Y - 150 * s, who, P ? 26 : 22, "center"); } };
    /* 手的輪廓，用來把水草的影子畫在手背上 */
    const palm = (c, x, y, s) => { c.beginPath(); const q = (a, b, p, r, z) => { c.moveTo(x + (a + p * Math.cos(z)) * s, y + (b + p * Math.sin(z)) * s); c.ellipse(x + a * s, y + b * s, p * s, r * s, z, 0, 7); }; q(0, 18, 29, 30, 0); q(-37.8, 7.8, 8, 22, -.9); [[-24, -34, -.28], [-8, -48, -.08], [9, -48, .08], [25, -34, .28]].forEach(([a, b, z]) => q(a * .75 - Math.sin(z) * b * .72, Math.cos(z) * b * .72, 8, 27, z)); c.moveTo(x - 26 * s, y + 44 * s); c.lineTo(x + 28 * s, y + 44 * s); c.lineTo(x + 48 * s, y + 190 * s); c.lineTo(x - 46 * s, y + 190 * s); c.closePath(); };

    return {
      label: "月光下的院子，地上像積了一池水，水裡有水草",
      down(x, y) { dy = y; if (mode === "doors") { const i = [0, 1, 2, 3, 4].find(i => Math.abs(x - X(i)) < W * .095 && y > DY - DH * 1.15 && y < H); if (i != null) hear(i); } else if (mode === "dip") scoop(x, y); },
      move(x, y) { if (mode === "ready" && Math.abs(y - dy) > H * .12) look(); },
      key(q, d) { if (!d) return; if (mode === "doors" && q >= "1" && q <= "5") { hear(+q - 1); return true; } if (mode === "dip" && (q === " " || q === "Enter")) { HP.f(); return true; } if (mode === "ready" && q === "ArrowUp") { look(); return true; } },
      hm, D,
      draw(c, dt, t) {
        tt += dt; if (!["room", "rise", "doors", "knock"].includes(mode) && (ck -= dt) < 0) { ck = 1.8 + Math.random() * 2; [0, 1, 2].forEach(i => after(() => Snd.tone(4100, .05, .011, "triangle"), i * 85)); }
        /* 屋裡：月光一路照到床邊 */
        if (mode === "room" || mode === "rise") {
          lit = Math.min(1, lit + dt * .32); up += ((mode === "rise" ? 1 : 0) - up) * Math.min(1, dt * 4); const FY = H * .7, dx = W * .07, dw = W * (P ? .26 : .2), dt0 = H * .16; c.fillStyle = "#2A3C58"; c.fillRect(0, 0, W, H); c.fillStyle = "#4A4550"; c.fillRect(0, FY, W, H); c.strokeStyle = "rgba(15,20,34,.45)"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, FY + i * i * H * .013); c.lineTo(W, FY + i * i * H * .013); c.stroke(); }
          c.save(); c.beginPath(); c.rect(dx, dt0, dw, FY - dt0); c.clip(); night(c, W, H, FY); moon12(c, dx + dw * .52, dt0 + H * .13, H * .055); c.fillStyle = "#233A56"; c.beginPath(); c.moveTo(dx, FY); c.quadraticCurveTo(dx + dw * .4, FY - H * .16, dx + dw, FY - H * .06); c.lineTo(dx + dw, FY); c.fill(); c.restore(); rr(c, dx - 8, dt0 - 8, dw + 16, FY - dt0 + 8, 3); c.strokeStyle = "#6B4A2E"; c.lineWidth = 14; c.stroke();
          const e = ez(lit), R = mix(dx + dw, W * .8, e); c.beginPath(); c.moveTo(dx, FY); c.lineTo(dx + dw, FY); c.lineTo(R, mix(FY, H * .93, e)); c.lineTo(R - dw * 1.5, mix(FY, H * .99, e)); c.closePath(); c.fillStyle = "rgba(214,232,244,.5)"; c.fill();
          const bx = W * (P ? .48 : .54), bw = W * .46; rr(c, bx, H * .62, bw, H * .15, 6); st(c, "#7A5232"); rr(c, bx + 6, H * .57, bw - 12, H * .085, 12); st(c, "#D8CDB4"); rr(c, bx + bw * .66, H * .515, bw * .27, H * .075, 12); st(c, "#EFE7D2"); rr(c, bx + bw * .3, H * .575, bw * .38, H * .09, 10); st(c, "#7C8FB0"); [bx + 14, bx + bw - 30].forEach(q => { rr(c, q, H * .765, 16, H * .055, 2); st(c, "#5E3E26"); });
          const s = K * (P ? 1.5 : 1.65), kx = mix(bx + bw * .16, bx - W * .05, ez(up)), ky = mix(H * .745, H * .9, ez(up)); kid(c, kx, ky, s, { ...(up > .45 ? SU : { robe: "#EDE6D4", hair: SU.hair, belt: "#D9CFB6" }), look: -1, eye: mode === "room" && lit < .45 ? 0 : undefined, arm: mode === "rise" && tt < 1.4 ? [.7, .7] : [.08, .08] }); return;
        }
        /* 寺裡的五扇門 */
        if (mode === "doors" || mode === "knock" || mode === "open") {
          night(c, W, H, H * .6); moon12(c, W * .5, H * .1, H * .05); const RY = DY - DH - H * .075; rr(c, -10, RY, W + 20, DY - RY, 0); st(c, "#6E5140", 3); c.beginPath(); c.moveTo(-20, RY + H * .015); c.lineTo(W + 20, RY + H * .015); c.lineTo(W * .97, RY - H * .09); c.lineTo(W * .03, RY - H * .09); c.closePath(); st(c, "#34465E", 3); c.strokeStyle = "rgba(14,22,36,.5)"; c.lineWidth = 2.5; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(mix(W * .03, W * .97, i / 29), RY - H * .088); c.lineTo(mix(-20, W + 20, i / 29), RY + H * .012); c.stroke(); }
          c.fillStyle = "#8FA9BC"; c.fillRect(0, DY, W, H); c.fillStyle = "#5C7086"; c.fillRect(0, DY, W, H * .022);
          for (let i = 0; i < 5; i++) {
            const x = X(i), me = i === hm, on = me && (heard.has(i)), op = me && mode === "open" ? ez(tt / .6) : 0; rr(c, x - DW / 2 - 7, DY - DH - 7, DW + 14, DH + 7, 3); st(c, "#4C3324", 3); c.fillStyle = on ? "#F6D489" : "#2B3B55"; c.fillRect(x - DW / 2, DY - DH, DW, DH);
            if (on) { const q = calm ? 0 : Math.sin(t * 1.9), s = DH / 150; c.save(); c.beginPath(); c.rect(x - DW / 2, DY - DH, DW, DH); c.clip(); op > .4 ? kid(c, x, DY, s * 1.02, { ...HM, look: 0, mouth: "o", arm: [.1, .8] }) : (c.globalAlpha = .55, c.fillStyle = "#6E5230", c.beginPath(), c.arc(x + q * DW * .2, DY - 88 * s, 20 * s, 0, 7), c.fill(), c.beginPath(), c.moveTo(x + q * DW * .2 - 14 * s, DY - 68 * s), c.lineTo(x + q * DW * .2 + 14 * s, DY - 68 * s), c.lineTo(x + q * DW * .2 + 24 * s, DY), c.lineTo(x + q * DW * .2 - 24 * s, DY), c.fill()); c.restore(); }
            [-1, 1].forEach(d => { const w2 = DW / 2 * (1 - op * .82), a = d < 0 ? x - DW / 2 : x + DW / 2 - w2; c.save(); c.beginPath(); c.rect(a, DY - DH, w2, DH); if (op) { c.fillStyle = "#6B4A2E"; c.fill(); } c.strokeStyle = "#7A5638"; c.lineWidth = 5; c.strokeRect(a + 2, DY - DH + 2, w2 - 4, DH - 4); c.fillStyle = "#7A5638"; c.fillRect(a, DY - DH * .36, w2, DH * .36); c.clip(); c.lineWidth = 2.5; for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(a + w2 * j / 4, DY - DH); c.lineTo(a + w2 * j / 4, DY - DH * .36); c.stroke(); } for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(a, DY - DH * (1 - j * .128)); c.lineTo(a + w2, DY - DH * (1 - j * .128)); c.stroke(); } c.restore(); });
            if (heard.has(i) && !me) { c.fillStyle = "#F4E7C4"; c.font = `700 ${22 * K}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.fillText(["Z z", "饅頭", "Z z", "喵"][D[i]], x, DY - DH * .13); }
            if (mode === "doors" && !heard.size && !calm) { const q = Math.sin(t * 4 + i * .5) * 4; c.strokeStyle = "#F4A833"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 10, DY + H * .06 + q); c.lineTo(x, DY + H * .04 + q); c.lineTo(x + 10, DY + H * .06 + q); c.stroke(); }
          }
          const s = K * (P ? 1.25 : 1.32), go = at < 0 ? W * .02 : X(at) + (at > 3 ? -1 : 1) * DW * .72, d = go - wx; wx += Math.sign(d) * Math.min(Math.abs(d), dt * W * .9); const still = Math.abs(d) < 3, L = at > 3 ? 1 : -1; kid(c, wx, DY + H * .13 + (still || calm ? 0 : Math.abs(Math.sin(t * 13)) * -6), s, { ...SU, look: at < 0 ? 1 : still ? L : Math.sign(d), rot: still && at >= 0 && mode === "doors" ? L * .14 : 0, eye: still && at >= 0 && mode === "doors" && tt < 1.6 ? 0 : undefined, arm: still && at >= 0 ? (L > 0 ? [.08, mode === "knock" ? .6 + Math.sin(t * 24) * .1 : .72] : [mode === "knock" ? .6 + Math.sin(t * 24) * .1 : .72, .08]) : [.1, .1] }); return;
        }
        /* 院子 */
        oy += clamp((to - oy) * Math.min(1, dt * 2.6), -H * dt * .75, H * dt * .75); if (Math.abs(to - oy) < .4) oy = to; w += clamp(tw - w, -dt * .5, dt * .5); k += clamp(tk - k, -dt * .62, dt * .5); if (who) gx += (W * FX[2] - gx) * Math.min(1, dt * 2.2);
        c.save(); c.translate(0, -oy); if (oy < GL) court(c, t); floor(c, t); if (oy < H * .86) folk(c); c.restore();
        if (["yard", "dip", "wet", "cloud", "back", "ready"].includes(mode)) {
          if (sc > 0) sc = Math.min(1, sc + dt / 1.2); if (mode === "yard") { /* 剛走進來，先看清楚 */ }
          else { const q = busy ? Math.sin(sc * 3.14) : 0, s = K * (P ? 1.45 : 1.6) * (1 - q * .1), x = hx, y = hy + (busy ? mix(H * .16, 0, Math.min(1, sc * 2.4)) : (calm ? 0 : Math.sin(t * 2) * 4)) - (busy ? 0 : 6); hand(c, x, y, s, 0, true); if (k < .98 && (n > 0 || busy)) { c.save(); palm(c, x, y, s); c.clip(); c.translate(0, -oy); c.globalAlpha = (1 - k) * (busy ? .9 : 1); shade(c, t, calm ? 0 : 1.5, "rgba(20,74,70,.6)"); c.restore(); } if (k > .3) { c.save(); palm(c, x, y, s); c.clip(); c.fillStyle = `rgba(20,32,52,${k * .4})`; c.fillRect(0, 0, W, H); c.restore(); } if (!busy && n > 0 && mode === "dip" || mode === "wet") label(c, x, y - 118 * s * .62 - 30, "乾的", P ? 26 : 22, "center"); }
          if (mode === "ready" && !calm) { const q = Math.sin(t * 4) * 7; c.strokeStyle = "#F4A833"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(W * .5 - 22, H * .1 + q); c.lineTo(W * .5, H * .06 + q); c.lineTo(W * .5 + 22, H * .1 + q); c.stroke(); }
        }
      }
    };
  }
  return { dip };
})());
