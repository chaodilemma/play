/* 六節的互動。每個 GAME 拿到 u（畫面的工具），回傳 draw／down／move／up／key。
   u：W、H、P（手機直拿）、say 小沐說話、btn 放按鈕、line(n) 點亮第 n 句、bub 說話泡泡、over(話) 玩完了 */
const IM = {}, pic = s => { if (!IM[s]) { IM[s] = new Image(); IM[s].src = "img/" + s; } return IM[s]; }, rdy = i => i.complete && i.naturalWidth, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, rand = (a, b) => a + Math.random() * (b - a), ez = k => k * k * (3 - 2 * k);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* 圖鋪滿一塊區域，fx、fy 是看哪裡，zo 放大 */
function cover(c, i, x, y, w, h, fx = .5, fy = .5, zo = 1) { if (!rdy(i)) { c.fillStyle = "#EFE6D0"; c.fillRect(x, y, w, h); return; } const s = Math.max(w / i.naturalWidth, h / i.naturalHeight) * zo, a = w / s, b = h / s; c.drawImage(i, (i.naturalWidth - a) * clamp(fx, 0, 1), (i.naturalHeight - b) * clamp(fy, 0, 1), a, b, x, y, w, h); }
/* 溪邊的剖面：上面是草地，下面是土，右邊是水 */
function ground(c, W, H, gy, wx, t) {
  const m = pic("p3.webp"), s = pic("soil.webp"), D = Math.max(H * .62, H - gy + 4); c.fillStyle = "#F3EBD8"; c.fillRect(0, 0, W, H);
  if (rdy(m)) { const k = Math.max(W / m.naturalWidth, H * .9 / (m.naturalHeight * .6)), a = W / k, b = m.naturalHeight * .6; c.drawImage(m, (m.naturalWidth - a) * .8, 0, a, b, 0, gy - b * k, W, b * k + 1); }
  c.fillStyle = "#8D5D34"; c.fillRect(0, gy, W, D); if (rdy(s)) c.drawImage(s, 0, 18, s.naturalWidth, s.naturalHeight - 18, 0, gy, W, D);
  c.fillStyle = "#4F9BC2"; c.beginPath(); c.moveTo(wx, gy - 2); c.quadraticCurveTo(wx + W * .03, gy + H * .2, wx + W * .1, gy + H * .3); c.lineTo(W, gy + H * .34); c.lineTo(W, gy - 2); c.fill(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.lineCap = "round"; for (let j = 0; j < 4; j++) { const o = Math.sin(t * 1.6 + j * 1.3) * 7, y = gy + 14 + j * H * .055; c.beginPath(); c.moveTo(wx + W * (.05 + j * .012) + o, y); c.lineTo(wx + W * (.05 + j * .012) + o + W * .07, y); c.stroke(); }
  c.fillStyle = "#5E9A47"; c.fillRect(0, gy - 4, wx + 4, 11); c.strokeStyle = "#4A8239"; c.lineWidth = 2.5; for (let x = 6; x < wx; x += 13) { const h = 7 + (x * 7 % 9); c.beginPath(); c.moveTo(x, gy - 2); c.lineTo(x + (x % 3 - 1) * 4, gy - 2 - h); c.stroke(); }
}
const chaffC = ["#E6C98B", "#D2AE68", "#F3E2B5"], husk = (c, x, y, s, a, k) => { oval(c, x, y, s, s * .42, a, "#A67C36"); oval(c, x, y, s * .84, s * .3, a, chaffC[k % 3]); };
const puffs = []; const boom = (x, y, n = 40) => { for (let i = 0; i < n; i++) puffs.push({ x: x + rand(-40, 40), y: y - rand(0, 160), vx: rand(60, 260), vy: rand(-160, 30), a: rand(0, 3), s: rand(6, 11), k: i }); }; const drawPuffs = (c, dt) => { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.vx += 260 * dt; p.vy += 40 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 7; husk(c, p.x, p.y, p.s, p.a, p.k); if (p.x > 1200) puffs.splice(i, 1); } };

const GAME = {
  /* 一：說悄悄話的人在左邊，她的腳會被拉過去。喊「弗」才停得住，走得越近，要喊越多聲 */
  1(u) {
    const S = [["欸，過來聽，他好好笑喔！", .024], ["走啦，跟我們一起，別理他。", .034], ["這裡有位子，坐下來一起笑他嘛！", .046]], cnt = [0, 0, 0]; let w = -1, x = .5, mode = "wait", hold = 0, face = 1, bob = 0, near = false, fx = [], petals = [], tm = 0, cam = .5; const HOME = .5, GRP = .355;
    const bw = () => u.H * 16 / 9, need = () => Math.ceil(.5 + clamp((HOME - x) / (HOME - GRP), 0, 1) * 6.5), sx = v => (v - cam) * bw() + u.W / 2;
    const next = () => { w++; if (w > 2) { mode = "go"; face = 1; u.bub(""); u.btn(); u.say("三次都停住了。她轉過身，走向一個人坐著的那個男生。"); return; } mode = "pull"; hold = 0; near = false; face = -1; tm = 0; u.say(["有人在說悄悄話，她的腳被拉過去了。按「弗」，幫她停下來。", "又來了，這次她走得更快。", "最後一次，他們連座位都留好了。"][w]); u.btn({ t: "弗！", c: "lamp big", f: shout }); };
    const shout = () => { if (mode !== "pull") return; cnt[w]++; hold += 1 / need(); fx.push({ x, a: 1 }); Snd.tone(300 + hold * 260, .16, .2, "triangle"); x = Math.min(HOME, x + .006); if (hold >= .999) { mode = "back"; face = 1; Snd.chime(); u.bub(""); u.line(w); u.btn(); u.say(cnt[w] === 1 ? "才喊一聲，她就停住了。" : cnt[w] < 4 ? `喊了 ${cnt[w]} 聲，她停住了。` : `她已經走到旁邊了，喊了 ${cnt[w]} 聲才停住。`); } };
    u.say("那三個人在說悄悄話，右邊有一個男生自己坐著。"); u.btn({ t: "開始", c: "lamp", f: next });
    return {
      label: "校園裡，左邊三個人在說悄悄話，中間的女孩要不要走過去", key(k) { if (k === " " || k === "Enter") { shout(); return true; } }, down() { shout(); },
      draw(c, dt, t) {
        tm += dt; if (mode === "pull") { hold = Math.max(0, hold - dt * .22); if (tm > .7) x = Math.max(GRP, x - S[w][1] * dt * (hold > .3 ? .5 : 1)); if (x <= GRP + .001 && !near) { near = true; u.say(["她站到旁邊聽了。現在才要停，得多喊幾聲。", "她跟著他們走了。快，多喊幾聲！", "她坐下來了！要拉她起來，得用力喊。"][w]); } }
        else if (mode === "back") { x = Math.min(HOME, x + dt * .09); if (x >= HOME) { mode = "wait"; tm = 0; setTimeout(() => u.alive() && next(), 1500); } } else if (mode === "go") { x = Math.min(.605, x + dt * .045); if (x >= .605) { mode = "end"; u.line(3); Snd.chime(); for (let i = 0; i < 46; i++) petals.push({ x: rand(.45, 1), y: rand(-1, -.02), v: rand(.12, .3), p: rand(0, 6), k: i }); setTimeout(() => u.alive() && u.over(Math.max(...cnt) <= 2 ? `你三次都喊得很早，所以 ${cnt.join("、")} 聲就停了。再玩一次，這回晚一點喊，看看差多少。` : `你喊了 ${cnt.join("、")} 聲。她走得越近，要喊越多聲才停得住，越早說「弗」越省力。`), 2600); } }
        const mv = mode === "back" || mode === "go" || (mode === "pull" && x > GRP && tm > .7); bob = mv ? bob + dt * 9 : 0; cam += ((u.P ? clamp(x + (mode === "go" || mode === "end" ? .1 : mode === "wait" && w < 0 ? .06 : -.08), .24, .76) : .5) - cam) * Math.min(1, dt * 3); const b = bw(), i = pic("p1.webp"), g = pic("girl.webp"); c.fillStyle = "#F3EBD8"; c.fillRect(0, 0, u.W, u.H); if (rdy(i)) c.drawImage(i, u.W / 2 - cam * b, 0, b, u.H);
        const gh = u.H * .74, gw = rdy(g) ? gh * g.naturalWidth / g.naturalHeight : 0, fy = u.H * .945; oval(c, sx(x), fy - 4, gw * .42, 11, 0, "rgba(90,70,50,.22)"); if (gw) { c.save(); c.translate(sx(x), fy - Math.abs(Math.sin(bob)) * 7); c.rotate(Math.sin(bob) * .018); c.scale(face, 1); c.drawImage(g, -gw / 2, -gh, gw, gh); c.restore(); }
        if (mode === "pull") { c.lineWidth = 11; c.lineCap = "round"; c.strokeStyle = "rgba(16,41,61,.28)"; c.beginPath(); c.arc(sx(x), fy - gh - 30, 20, 0, 7); c.stroke(); c.strokeStyle = "#F4A833"; c.beginPath(); c.arc(sx(x), fy - gh - 30, 20, -1.57, -1.57 + 6.283 * Math.min(1, hold)); c.stroke(); u.bub(S[w][0], u.P ? clamp(sx(.175) / u.W, .26, .7) : .145, u.P ? .365 : .33); }
        c.textAlign = "center"; fx = fx.filter(f => (f.a -= dt * 1.3) > 0); fx.forEach(f => { c.globalAlpha = f.a; c.font = `700 ${66 + (1 - f.a) * 50}px KaiFix,"LXGW WenKai TC",serif`; c.lineWidth = 9; c.strokeStyle = "#fff"; c.fillStyle = "#1F6A4A"; const X = sx(f.x) + 118 + (1 - f.a) * 70, Y = fy - gh * .62; c.strokeText("弗", X, Y); c.fillText("弗", X, Y); c.globalAlpha = 1; });
        petals.forEach(p => { p.y += p.v * dt; if (p.y > 1.05) p.y = -.05; c.save(); c.translate(sx(p.x) + Math.sin(t + p.p) * 16, p.y * u.H); c.rotate(t + p.p); oval(c, 0, 0, 9, 5, 0, ["#F6D35E", "#FBE9A8", "#F4B04A"][p.k % 3]); c.restore(); });
      }
    };
  },
  /* 二：推太陽，從早上推到晚上，三次唸同一句，字越來越少 */
  2(u) {
    const P = ["v2.webp", "p2b.webp", "p2c.webp"], N = ["早上刷牙", "放學路上", "睡覺以前"], R = ["以耶和華之律法為悅，", "思之維之，", "夜以繼日。"], HIDE = [[], ["悅", "思", "維", "夜", "日"], null], KEEP = "以耶之為，。"; let v = 0, at = -1, tgt = null, peek = 0, rec = null, got = null; P.forEach(pic);
    const st = document.createElement("input"); st.type = "range"; st.min = 0; st.max = 1000; st.value = 0; st.setAttribute("aria-label", "把太陽推到下一個時間");
    const text = n => { let pk = 0; u.raw(R.map(r => `<span class="on">${[...r].map(ch => /[，。]/.test(ch) ? ch : (n === 1 && HIDE[1].includes(ch)) || (n === 2 && !KEEP.includes(ch)) ? `<button aria-label="偷看這個字" class="h" data-c="${ch}"></button>` : ch).join("")}</span>`).join("")); $$("[data-c]", u.gv).forEach(b => b.onclick = () => { if (b.classList.toggle("h")) b.textContent = ""; else { b.textContent = b.dataset.c; if (n === 2) peek++; } }); };
    const stop = async n => { at = n; tgt = null; text(n); Snd.pop(); u.say(`${N[n]}，${["先看著字，大聲唸一遍。", "有幾個字躲起來了，唸唸看。忘記了，點圓圈偷看。", "字幾乎都躲起來了。閉上眼睛唸唸看，忘記了再偷看。"][n]}`); const t0 = Date.now(), fin = () => { if (Date.now() - t0 < 2500 && !rec) return u.say("太快了，張開嘴巴唸出來，再按一次。"); after(n); }; u.btn({ t: "唸完了", c: "lamp", f: fin }, Voice.can() ? { t: "錄下來", c: "rec", f: () => record(n) } : null); };
    const record = async n => { try { rec = await u.rec(); } catch (e) { rec = null; return u.say("麥克風沒有打開。直接唸出聲音，唸完按「唸完了」就好。"); } u.say("正在錄，唸完按「停」。"); u.btn({ t: "停", c: "rec", f: async () => { const b = await rec.stop(); rec = null; if (b.size > 800) { got = b; await u.keep(b); } after(n); } }); };
    const after = n => { Snd.chime(); u.line(n, true); if (n === 2) { text(9); u.btn(); u.say("月亮出來了，今天唸了三次。"); setTimeout(() => u.alive() && u.over(`早上唸、放學唸、睡覺以前再唸，這就是「夜以繼日」。${peek ? `最後一次你偷看了 ${peek} 個字，明天再來，看看會不會變少。` : "最後一次一個字都沒有偷看，這句話住進你心裡了。"}${got ? "你的聲音也錄好了，最後一節會用到。" : ""}`), 1500); return; } tgt = n + 1; at = -1; u.say(n ? "天黑以前，把太陽推到右邊。" : "把太陽往右推，推到放學的時候。"); st.value = v * 1000; u.btn(st); };
    st.oninput = () => push(st.value / 1000); const push = q => { if (tgt == null) return; v = clamp(q, (tgt - 1) / 2, tgt / 2); if (v >= tgt / 2 - .012) { v = tgt / 2; stop(tgt); } else st.value = v * 1000; };
    let drag = false; u.say("這個女孩有一句話，從早想到晚。你也陪她唸三次。"); text(9); u.raw(""); u.btn({ t: "開始", c: "lamp", f: () => stop(0) });
    return {
      label: "一天的三個時候：早上刷牙、放學路上、睡覺以前，太陽可以往右推", down() { drag = tgt != null; }, up() { drag = false; }, move(x, y, d) { if (drag) push(v + d / u.W * 1.15); }, key(k) { if (k === "ArrowRight") { push(v + .05); return true; } },
      draw(c, dt, t) {
        const q = v * 2, a = Math.min(1, Math.floor(q)), k = ez(clamp((q - a) * 1.5 - .25, 0, 1)); cover(c, pic(P[a]), 0, 0, u.W, u.H, a === 0 ? .68 : .5, .3); if (k) { c.globalAlpha = k; cover(c, pic(P[a + 1]), 0, 0, u.W, u.H, a ? .62 : .5, .4); c.globalAlpha = 1; }
        const X = mix(.09, .91, v) * u.W, Y = u.H * (.27 - Math.sin(v * Math.PI) * .16), n = clamp((v - .62) / .3, 0, 1); c.setLineDash([2, 12]); c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = v > .7 ? "rgba(255,255,255,.7)" : "rgba(140,100,40,.55)"; c.beginPath(); for (let i = 0; i <= 40; i++) { const z = i / 40; c.lineTo(mix(.09, .91, z) * u.W, u.H * (.27 - Math.sin(z * Math.PI) * .16)); } c.stroke(); c.setLineDash([]);
        const r = 34 + (tgt != null && !calm ? Math.sin(t * 4) * 3 : 0); if (n < 1) { c.globalAlpha = 1 - n; c.strokeStyle = "#F4A833"; c.lineWidth = 6; for (let i = 0; i < 10; i++) { const z = i / 10 * 6.283 + t * .3; c.beginPath(); c.moveTo(X + Math.cos(z) * (r + 7), Y + Math.sin(z) * (r + 7)); c.lineTo(X + Math.cos(z) * (r + 18), Y + Math.sin(z) * (r + 18)); c.stroke(); } circ(c, X, Y, r, "#F4A833"); circ(c, X, Y, r - 5, "#FFD66B"); c.globalAlpha = 1; } if (n > 0) { c.globalAlpha = n; circ(c, X, Y, r, "#D9C46A"); circ(c, X, Y, r - 4, "#FFF3BF"); circ(c, X - 9, Y - 6, 6, "#EADB95"); circ(c, X + 10, Y + 9, 4, "#EADB95"); c.globalAlpha = 1; }
        if (at >= 0) { const s = u.P ? 25 : 23; c.font = `400 ${s}px Huninn,"Noto Sans TC",sans-serif`; c.textAlign = "center"; const m = c.measureText(N[at]).width + 34; c.fillStyle = "rgba(16,41,61,.86)"; c.beginPath(); c.roundRect(u.W / 2 - m / 2, u.H - 58, m, 42, 6); c.fill(); c.fillStyle = "#FFD48A"; c.fillText(N[at], u.W / 2, u.H - 29); }
      }, end() { rec?.stop(); }
    };
  },
  /* 三：把小沐種下去，畫出根，繞過石頭找到水。果子真的要等三天 */
  3(u) {
    const gy = () => u.H * .46, wx = () => u.W * .8, SP = [u.P ? .26 : .22, u.P ? .6 : .56], X = Tree.at(3), had = X.at; let mode = "seed", sd = { x: .5, y: .2 }, drag = false, spot = 1, gr = 0, dry = 0, path = [], ok = false, blue = 0, grow = 0, ask = 0, hitT = 0; const ST = (u.P ? [[.09, .17, .044], [.14, .31, .047], [.17, .12, .034], [-.12, .28, .042]] : [[.05, .17, .055], [.13, .3, .06], [.17, .12, .042], [-.1, .28, .05]]).map(([a, b, r]) => [SP[1] + a, .46 + b, r]);
    const spots = () => u.btn({ t: "種在路邊", f: () => plant(0) }, { t: "種在溪旁", f: () => plant(1) }), seed = () => { mode = "seed"; sd = { x: .41, y: .2 }; gr = dry = 0; u.say("小沐想長成一棵樹。拖著小沐，選一個地方種下去。"); spots(); };
    const plant = s => { if (mode !== "seed") return; spot = s; mode = "sprout"; sd = null; Snd.thud(); u.btn(); if (s) u.line(0); u.say(s ? "種下去了，芽冒出來了。" : "種在路邊，芽也冒出來了……"); };
    const root = () => { mode = "root"; path = [[SP[1], .46]]; u.say("水在右邊。從樹底下往下畫，繞過石頭，幫它的根找到水。"); u.btn(); u.cv.focus({ preventScroll: true }); };
    const rock = (x, y) => ST.find(([a, b, r]) => Math.hypot((x - a) * u.W, (y - b) * u.H) < r * Math.min(u.W, u.H) + 7);
    const ext = (x, y) => { if (mode !== "root" || ok) return; const p = path.at(-1), d = Math.hypot((x - p[0]) * u.W, (y - p[1]) * u.H), n = Math.ceil(d / 6); if (d < 5) return; for (let i = 1; i <= n; i++) { const a = mix(p[0], x, i / n), b = clamp(mix(p[1], y, i / n), .475, .97); if (rock(a, b)) { if (Date.now() - hitT > 700) { hitT = Date.now(); Snd.thud(); u.say("碰到石頭了，繞過去。"); } drag = false; return; } path.push([a, b]); const q = clamp((b - .46) / .3, 0, 1); if (a > .825 + .02 * q + .06 * q * q && b < .79) { ok = true; mode = "drink"; drag = false; Snd.chime(); u.say("找到水了！"); return; } } if (Math.random() < .2) Snd.puff(.06, .1); };
    const grown = () => { mode = "grown"; u.line(1); u.say("根喝到水，葉子一片一片綠起來，這就是「其葉青蒼」。果子呢？"); u.btn({ t: "快一點，結果！", c: "lamp", f: hurry }); };
    const hurry = () => { ask++; Snd.tone(220, .3, .16, "sine", 170); u.say(["還沒到時候。", "再催也不會快，根還在長呢。"][ask - 1] || "等一等。"); if (ask < 2) return u.btn({ t: "拜託，快一點！", c: "lamp", f: hurry }); X.at ??= Date.now(); u.line(2); u.btn(); const w = Tree.wait(); setTimeout(() => u.alive() && u.over(w ? `「隨時」是順著時節，時候到了才結果。這棵樹真的要等，${md(X.at + 3 * 864e5)}再來，果子會在樹上等你。` : `你的樹是 ${md(X.at)}種下的，等了三天，果子已經長出來了。到「我的樹」看看。`), 1900); };
    seed(); if (had) u.say("你已經有一棵樹了。再種一次，看看根怎麼找到水。");
    return {
      label: "土地的剖面，右邊有溪水，把小沐種下去，再畫出根",
      down(x, y) { if (mode === "seed" && Math.hypot(x - sd.x * u.W, y - sd.y * u.H) < 80) drag = true; else if (mode === "root") { const p = path.at(-1), i = path.length < 6 ? 0 : path.findLastIndex(q => Math.hypot(q[0] * u.W - x, q[1] * u.H - y) < 46); if (Math.hypot(p[0] * u.W - x, p[1] * u.H - y) < 90 || i >= 0) { if (i > 0) path.length = i + 1; drag = true; } else u.say("從根的尾巴接著畫。"); } },
      move(x, y) { if (!drag) return; if (mode === "seed") sd = { x: x / u.W, y: y / u.H }; else ext(x / u.W, y / u.H); }, up() { if (drag && mode === "seed") { const d = SP.map(s => Math.abs(s * u.W - sd.x * u.W)); if (sd.y > .3 && Math.min(...d) < u.W * .14) plant(d[0] < d[1] ? 0 : 1); else { sd = { x: .41, y: .2 }; } } drag = false; },
      key(k) { const M = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.035], ArrowDown: [0, .035] }[k]; if (M && mode === "root") { const p = path.at(-1); ext(p[0] + M[0], p[1] + M[1]); return true; } },
      draw(c, dt, t) {
        const { W, H } = u, g = gy(), w = wx(); ground(c, W, H, g, w, t); const wind = calm ? 0 : Math.sin(t * 1.3) * 3;
        oval(c, SP[0] * W, g + 5, W * .1, 10, 0, "#C9A66B"); c.strokeStyle = "#A07B45"; c.lineWidth = 2.5; [-.06, -.02, .03, .07].forEach((d, i) => { c.beginPath(); c.moveTo((SP[0] + d) * W, g + 1); c.lineTo((SP[0] + d + .012) * W, g + 14 + i % 2 * 8); c.stroke(); });
        ST.forEach(([a, b, r], i) => { const R = r * Math.min(W, H); oval(c, a * W, b * H, R + 3, R * .84 + 3, i * .5, "#4F4A45"); oval(c, a * W, b * H, R, R * .84, i * .5, "#A8A39B"); oval(c, a * W - R * .25, b * H - R * .25, R * .45, R * .25, i * .5, "#C9C5BD"); });
        if (mode === "sprout") { gr = Math.min(1, gr + dt * 1.1); if (gr >= 1) { if (spot) { root(); } else { dry = Math.min(1, dry + dt * .8); if (dry >= 1 && mode === "sprout") { mode = "dead"; u.say("根往下找，找不到水，葉子垂下來了。把它挖起來，換個地方。"); u.btn({ t: "挖起來", c: "lamp", f: seed }); } } } }
        if (path.length > 1) { [["#6B4522", 15], ["#EBD3A6", 10]].forEach(([f, l]) => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = c.lineJoin = "round"; c.beginPath(); path.forEach(p => c.lineTo(p[0] * W, p[1] * H)); c.stroke(); }); [.25, .45, .65, .85].forEach((q, i) => { const p = path[Math.floor(q * (path.length - 1))]; if (path.length > 18 * (i + 1)) { c.strokeStyle = "#EBD3A6"; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0] * W, p[1] * H); c.quadraticCurveTo(p[0] * W + (i % 2 ? 14 : -14), p[1] * H + 18, p[0] * W + (i % 2 ? 10 : -26), p[1] * H + 36); c.stroke(); } }); }
        if (mode === "drink") { blue += dt * .75; const n = path.length, k = Math.floor((1 - Math.min(1, blue)) * (n - 1)); c.strokeStyle = "#5FB4DC"; c.lineWidth = 6; c.beginPath(); for (let i = k; i < n; i++) c.lineTo(path[i][0] * W, path[i][1] * H); c.stroke(); if (blue >= 1) mode = "up"; }
        if (mode === "up") { grow = Math.min(1, grow + dt * .55); if (grow >= 1) grown(); }
        const S = Math.min(1, H * .43 / 330) * (u.P ? .9 : 1); if (mode !== "seed") { const ox = SP[mode === "dead" || (mode === "sprout" && !spot) ? 0 : 1] * W; grow > 0 ? drawTree(c, ox, g + 2, S * (.45 + ez(grow) * .55), { g: .3 + ez(grow) * .7, sw: wind, t }) : drawTree(c, ox, g + 2, S * 1.15, { g: .02 + gr * .24, sw: wind, dry: dry > .35 }); }
        if (sd) { const m = pic("mu2.png"), h = 104; if (!drag) SP.forEach(s => { c.setLineDash([7, 9]); c.lineWidth = 4; c.strokeStyle = "#fff"; c.beginPath(); c.ellipse(s * W, g - 4, W * .075, 17, 0, 0, 7); c.stroke(); c.setLineDash([]); }); if (rdy(m)) c.drawImage(m, sd.x * W - h * .41, sd.y * H - h / 2 + (drag || calm ? 0 : Math.sin(t * 3) * 5), h * .82, h); }
        if (mode === "root" && !drag) { const p = path.at(-1), r = 15 + (calm ? 0 : Math.sin(t * 5) * 4); c.strokeStyle = "#FFD48A"; c.lineWidth = 5; c.beginPath(); c.arc(p[0] * W, p[1] * H + (path.length < 2 ? 10 : 0), r, 0, 7); c.stroke(); }
      }
    };
  },
  /* 四：吹糠。按住或真的對麥克風吹；吹完往下看樹根 */
  4(u) {
    let hold = false, wind = 0, gone = 0, mode = "blow", pan = 0, rk = 0, mic = null, G0 = [], P = []; const N = u.P ? 150 : 190, pile = () => (Math.random() + Math.random() + Math.random()) / 3 - .5, cx = u.W * (u.P ? .24 : .2), sp = u.W * (u.P ? .42 : .3);
    for (let i = 0; i < N; i++) { const q = pile(); P.push({ x: cx + q * sp, y: -2 - Math.random() * Math.max(5, 74 * (1 - Math.abs(q) * 2.1)), vx: 0, vy: 0, a: rand(0, 3), s: rand(5.5, 9), th: rand(.18, .9), k: i }); } for (let i = 0; i < 16; i++) { const q = pile() * .8; G0.push({ x: cx + q * sp, y: 3 - Math.random() * 14, a: rand(0, 3) }); }
    const on = () => { if (mode === "blow") hold = true; }, off = () => { if (hold && mode === "blow") { hold = false; if (gone < N * .95) u.say(gone > N * .3 ? "再吹一口，還有糠沒有飛走。" : "用力一點，按久一點。"); } };
    const main = { t: "按住，吹氣", c: "lamp big", hold: [on, off] }, ways = () => u.btn(main, navigator.mediaDevices?.getUserMedia ? { t: "用嘴巴吹", f: real } : null), real = async () => { try { mic = await micOn(); u.say("對著麥克風，用力吹！"); u.btn(main); } catch (e) { u.say("麥克風沒有打開，按住按鈕也可以吹。"); u.btn(main); } };
    u.say("地上有一堆糠，溪邊有一棵樹。吹吹看，誰會留下來？"); ways(); const after = () => { mode = "still"; hold = false; mic?.off(); mic = null; u.say("糠全飛走了，留下幾粒真正的穀子，樹也還站著。同一陣風，為什麼樹沒有走？"); u.btn({ t: "看看地底下", c: "lamp", f: () => { mode = "dig"; u.btn(); u.say("往土裡看……"); } }); };
    return {
      label: "左邊地上有一堆糠，右邊溪水旁有一棵樹", key(k, dn) { if (k === " " || k === "Enter") { dn ? on() : off(); return true; } }, down: on, up: off, end() { mic?.off(); Snd.wind(0); },
      draw(c, dt, t) {
        const { W, H } = u; if (mic && mode === "blow") { const l = clamp((mic.level() - .02) * 12, 0, 1); if (l > .05) wind += (Math.max(l, .55) * .35 + .65 - wind) * dt * 2.2; else if (!hold) wind -= wind * dt * 1.1; } if (hold) wind += (1 - wind) * dt * 1.1; else if (!mic || mode !== "blow") wind -= wind * dt * 2.4; Snd.wind(wind * .32);
        if (mode === "dig") { pan = Math.min(1, pan + dt * .6); if (pan >= 1) { rk = Math.min(1, rk + dt * .7); if (rk >= 1) { mode = "end"; Snd.chime(); setTimeout(() => u.alive() && u.over("它的根伸進溪水裡。糠是空的，沒有根，風往哪裡吹，就往哪裡飄。"), 1200); } } }
        const g = H * mix(.82, .5, ez(pan)); ground(c, W, H, g, W * .84, t); const sw = calm ? wind * 14 : Math.sin(t * 5) * wind * 7 + wind * 16 + Math.sin(t) * 2, tx = W * (u.P ? .66 : .67), S = Math.min(1.15, H * .62 / 330) * (u.P ? .85 : 1); if (rk > 0) drawRoots(c, tx, g, S * 1.05, rk, [[-90, 60, -150, 120], [-40, 90, -70, 150], [8, 90, 18, 165], [60, 80, 110, 130], [90, 40, 165, 60], [110, 50, u.P ? 150 : 230, 34]]); drawTree(c, tx, g + 2, S, { sw, fr: 6, t });
        G0.forEach(q => { oval(c, q.x, g + q.y - 5, 7, 4, q.a, "#8A5A17"); oval(c, q.x, g + q.y - 5.6, 5.6, 2.9, q.a, "#E2A63B"); });
        P.forEach(p => { if (p.g) return; if (!p.f && wind > p.th * (mic ? .85 : 1)) { p.f = true; p.vx = rand(80, 190); p.vy = -rand(70, 210); } if (p.f) { p.vx += (wind * 560 - p.vx) * dt * 1.7; p.vy += ((1 - wind) * 160 + Math.sin(t * 4 + p.th * 20) * 130 - 26 - p.vy) * dt * 2; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 7; if (g + p.y < 16) { p.y = 16 - g; p.vy = 30; } if (p.y > -3) { p.y = -3; if (wind < .28) { p.f = false; p.vx = 0; } else p.vy = -rand(60, 170); } if (p.x > W + 12) { p.g = true; gone++; } } if (mode === "blow") husk(c, p.x, g + p.y, p.s, p.a, p.k); });
        if (mode === "blow") { const r = gone / N, f = P.filter(p => p.f || p.g).length / N; f > .15 && u.line(0); f > .7 && u.line(1); if (r > .95) after(); }
        if (wind > .05) { c.strokeStyle = `rgba(255,255,255,${wind * .8})`; c.lineWidth = 3.5; c.lineCap = "round"; for (let n = 0; n < 8; n++) { const X = ((t * 560 * (1 + n * .07) + n * 187) % (W + 340)) - 190, Y = g * (.14 + n * .1); c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + 55, Y - 13, X + 110, Y + 13, X + 165, Y); c.stroke(); } }
      }
    };
  },
  /* 五：六棵樹走過來，三棵是假的。問它、推它，再決定 */
  5(u) {
    const T = [[1, "夏天好幾個星期沒下雨，我還是綠的。"], [1, "風來的時候我也會搖，搖完還站在這裡。"], [1, "你往下看吧，我的根有一點亂，可是喝得到水。"], [0, "我的葉子最亮了！下面？下面就不要看了吧。"], [0, "大家都說我像樹，那我就是樹啊。"], [0, "我昨天才站到這裡的，今天風不大吧？"]].map(([r, s]) => ({ r, s, x: -.25, y: .9, z: .8, rk: 0, tip: 0, tv: 0 })).sort(() => Math.random() - .5); let n = -1, mode = "in", right = 0, tm = 0, sway = 0, sv = 0, home = 0; const CX = .5, gy = .8;
    const next = () => { n++; if (n > 5) { mode = "all"; u.bub(""); u.btn(); u.line(1); u.say("三棵有根的樹，聚在一起了。"); setTimeout(() => u.alive() && u.over(`六棵都問完了，你看出了 ${right} 棵。沒有根的樹，葉子再亮，被問一句就站不住，也進不了這片樹林。`), 2300); return; } mode = "in"; sway = sv = 0; u.bub(""); u.btn(); u.say(`第 ${n + 1} 棵樹走過來了。`); };
    const q = () => { mode = "ask"; u.bub(T[n].s, CX, u.P ? .3 : .29); Snd.pop(); u.say(n ? "你覺得呢？" : "「你有根嗎？」聽聽它怎麼回答，也可以推推看。"); u.btn({ t: "推推看", f: () => { sv += T[n].r ? 190 : 330; Snd.puff(.3, .35); u.say(T[n].r ? "晃了一下，又站直了。" : "晃得好厲害，還喀啦喀啦響。"); } }, { t: "有根", c: "lamp", f: () => judge(1) }, { t: "沒有根", c: "lamp", f: () => judge(0) }); };
    const judge = a => { if (mode !== "ask") return; const o = T[n], ok = a === o.r; right += ok; mode = o.r ? "root" : "fall"; tm = 0; u.btn(); u.bub(""); if (ok) Snd.chime(); else Snd.thud(); u.say(o.r ? (ok ? "看對了，土裡有根。" : "你看土裡，它有根，差一點就錯過了。") : (ok ? "看對了，下面是空的。" : "你看，下面是空的，它是用樹枝插出來的。")); if (!o.r) { u.line(0); sv += 420; } };
    u.say("溪邊要種一片樹林。來了六棵樹，有三棵是假的，你來問它們。"); u.btn({ t: "叫第一棵", c: "lamp", f: next });
    return {
      label: "草地上一棵樹走到中間，等你問它有沒有根", down() { if (mode === "ask") { sv += T[n].r ? 120 : 220; } },
      draw(c, dt, t) {
        const { W, H } = u, S = Math.min(1.1, H * .56 / 330); tm += dt; ground(c, W, H, H * gy, W * .9, t); const G = H * gy; sv += (-sway * (n >= 0 && n < 6 && !T[n].r ? 26 : 90) - sv * (n >= 0 && n < 6 && !T[n].r ? 1.1 : 3.4)) * dt; sway += sv * dt;
        T.forEach((o, i) => { if (o.home == null) return; o.x += (o.home - o.x) * Math.min(1, dt * 2.2); drawTree(c, o.x * W, G - H * .06, S * .5, { fr: 5, sw: calm ? 0 : Math.sin(t + i) * 3, t }); });
        const o = T[n]; if (o && o.home == null && !o.out) { if (mode === "in") { o.x = Math.min(CX, o.x + dt * .62); if (o.x >= CX) q(); } const hop = mode === "in" && !calm ? Math.abs(Math.sin(t * 9)) * 13 : 0, X = o.x * W;
          if (mode === "root") { o.rk = Math.min(1, o.rk + dt * 1.1); drawRoots(c, X, G, S * .62, o.rk); if (tm > 2.2) { o.home = [.89, .8, .71][home++]; next(); } }
          if (mode === "fall") { if (tm > .5) o.tip = Math.min(1.45, o.tip + dt * 2.4); if (tm > 1.25 && !o.out) { o.out = true; boom(X + 60, G, 60); Snd.puff(.8, .5); setTimeout(() => u.alive() && next(), 1300); } }
          c.save(); c.translate(X, G + 2 - hop); c.rotate(o.tip); drawTree(c, 0, 0, S, { sw: sway, fr: 5, t }); if (o.tip > .05) { c.strokeStyle = "#6B4522"; c.lineWidth = 9; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-13, 24); c.moveTo(9, 0); c.lineTo(12, 20); c.stroke(); } c.restore(); }
        drawPuffs(c, dt);
      }, end() { puffs.length = 0; }
    };
  },
  /* 六：沒有人看見的三件事。選完，光照下來，從天上看見整條路 */
  6(u) {
    const Q = [["走廊上只有你，地上有一張一百元。", "送去學務處", "先放進口袋"], ["老師改錯，多給你五分，只有你發現。", "告訴老師", "趕快收起來"], ["水壺倒了，水流一地，教室裡只有你。", "拿抹布擦乾", "當作沒看到"]], A = [null, null, null]; let i = 0, k = 0, mode = "ask", lit = 0, tok = 0, redo = null; const ND = [.1, .37, .64, .91], LY = u.P ? [.3, .74] : [.27, .76], my = .52;
    const seg = (n, a, z) => { const x0 = ND[n], x1 = ND[n + 1]; return [mix(x0, x1, z) * u.W, (my + (LY[a] - my) * Math.sin(z * Math.PI)) * u.H]; };
    const ask = n => { i = n; mode = "ask"; u.say(Q[n][0]); const B = [{ t: Q[n][1], f: () => go(n, 0) }, { t: Q[n][2], f: () => go(n, 1) }]; if (n === 1) B.reverse(); u.btn(...B); }, go = (n, a) => { A[n] = a; mode = "go"; tok = 0; i = n; Snd.step(); u.btn(); u.say(["……沒有人看見。", "四周很安靜，沒有人看見。", "門口沒有人，沒有人看見。"][n]); };
    const see = () => { const bad = A.map((a, n) => a ? n : -1).filter(n => n >= 0); u.line(1); u.line(2); if (!bad.length) { u.btn(); mode = "end"; Snd.chime(); u.say("三段路都長出樹了。"); setTimeout(() => u.alive() && u.over("沒有人看見的時候，祂看見了。你走過的地方，都長出樹來。最後，放你自己的〈詩篇第一篇〉。"), 1800); return; } mode = "see"; u.say(`從天上看，${bad.length === 3 ? "三段路都斷了" : `第 ${bad.map(n => n + 1).join("、")} 段的路斷了`}。回到那裡，再走一次。`); u.btn({ t: `回到第 ${bad[0] + 1} 段`, c: "lamp", f: () => { redo = 1; ask(bad[0]); } }); };
    u.say("天黑了。走這條路的時候，沒有人看見你。"); u.btn({ t: "出發", c: "lamp", f: () => ask(0) });
    const tree = [[.12, -.1], [.3, .09], [.5, -.12], [.7, .1], [.88, -.09]];
    return {
      label: "夜裡的一條路，分成三段，每一段都可以往上或往下走",
      draw(c, dt, t) {
        const { W, H } = u; if (mode === "go") { tok = Math.min(1, tok + dt * (calm ? 3 : .7)); if (tok >= 1) { const nx = redo ? A.findIndex(a => a) : i + 1; if (redo || i === 2) { mode = "light"; if (lit < 1) { u.line(0); u.say("天亮了……"); } } else ask(nx); } } if (mode === "light") { lit = Math.min(1, lit + dt * .55); if (lit >= 1) { mode = "x"; see(); } }
        c.fillStyle = "#DDE3BE"; c.fillRect(0, 0, W, H); c.fillStyle = "#E9D7AC"; c.beginPath(); c.moveTo(0, H * .56); for (let x = 0; x <= 20; x++) c.lineTo(x / 20 * W, H * (.555 + Math.sin(x * .9) * .018)); c.lineTo(W, H); c.lineTo(0, H); c.fill(); [[.1, .12, .1], [.33, .08, .08], [.55, .14, .12], [.8, .09, .1], [.95, .2, .08]].forEach(([a, b, r]) => oval(c, a * W, b * H, r * W, r * H * .8, 0, "#C8D6A2")); c.strokeStyle = "#7FBCD6"; c.lineWidth = 20; c.lineCap = "round"; c.beginPath(); for (let x = 0; x <= 24; x++) c.lineTo(x / 24 * W, H * (.075 + Math.sin(x * .7) * .028)); c.stroke(); [[.2, .9], [.45, .93], [.72, .88], [.9, .95], [.3, .66], [.58, .7]].forEach(([a, b], n) => { c.strokeStyle = "#C9AE77"; c.lineWidth = 3; c.beginPath(); c.moveTo(a * W, b * H); c.lineTo(a * W + 22, b * H + 9); c.lineTo(a * W + 40, b * H + 2); c.stroke(); });
        const road = (n, a, f, l, d, z = 1) => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = "round"; c.setLineDash(d || []); c.beginPath(); for (let j = 0; j <= 30; j++) c.lineTo(...seg(n, a, j / 30 * z)); c.stroke(); c.setLineDash([]); };
        [0, 1, 2].forEach(n => { [0, 1].forEach(a => A[n] !== a && road(n, a, "rgba(150,125,80,.35)", 5, [3, 13])); if (A[n] != null) { const z = mode === "go" && n === i ? tok : 1, a = A[n]; if (a && lit) { c.globalAlpha = 1 - lit * .55; road(n, 1, "#B99A62", 17, [16, 24 * lit + .1], z); c.globalAlpha = 1; } else { road(n, a, "#8C6B3C", 24, null, z); road(n, a, "#F2DDAE", 17, null, z); } if (!a && lit) tree.forEach(([q, d], j) => { const [x, y] = seg(n, 0, q), s = clamp(lit * 2 - j * .2, 0, 1); drawTree(c, x, y + d * H + 24, .21 * ez(s) * (u.P ? .8 : 1), { fr: 4, t }); }); if (a && lit > .6) { const [x, y] = seg(n, 1, .5); for (let j = 0; j < 9; j++) husk(c, x + ((t * 40 + j * 31) % 170) - 85, y - 20 + Math.sin(t * 2 + j) * 13, 6, t * 2 + j, j); } } });
        ND.forEach((x, n) => { circ(c, x * W, my * H, 16, "#8C6B3C"); circ(c, x * W, my * H, 12, "#FFF6DD"); }); const [tx, ty] = mode === "go" ? seg(i, A[i], tok) : [ND[clamp(mode === "ask" ? i : A.every(a => a != null) ? 3 : i, 0, 3)] * W, my * H];
        if (lit < 1) { const R = Math.max(W, H) * (.17 + lit * 1.3), g = c.createRadialGradient(tx, ty, R * .35, tx, ty, R); g.addColorStop(0, "rgba(12,26,48,0)"); g.addColorStop(1, `rgba(12,26,48,${.93 * (1 - lit)})`); c.fillStyle = g; c.fillRect(0, 0, W, H); if (lit < .5) for (let j = 0; j < 40; j++) circ(c, (j * 197 % 100) / 100 * W, (j * 71 % 100) / 100 * H * .9, 1.3 + (j % 3) * .5, `rgba(255,255,255,${.55 * (1 - lit * 2)})`); } else if (!calm) { c.fillStyle = "rgba(255,240,190,.16)"; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(W * (.2 + j * .2), 0); c.lineTo(W * (.27 + j * .2), 0); c.lineTo(W * (.2 + j * .22 + .1), H); c.lineTo(W * (.02 + j * .22), H); c.fill(); } }
        const m = pic("mu1.png"), h = 74; if (rdy(m)) c.drawImage(m, tx - h * .43, ty - h - 2 - (mode === "go" && !calm ? Math.abs(Math.sin(t * 9)) * 8 : 0), h * .86, h);
      }
    };
  }
};
