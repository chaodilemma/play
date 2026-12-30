/* 〈詩篇第二十三篇〉六節六個遊戲：找小羊、等水安靜、等小羊、走山谷、倒酒、走回家。畫面用影片的水彩圖，座標一律是 1280×720 那張圖上的位置 */
Object.assign(WG, (() => {
  const { ask, label } = WG.K, ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, im = n => pic(`ps023_${n}.webp`);
  const baa = (v = 1) => [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => Snd.tone(430 - i * 12, .1, .085 * v, "sawtooth", 390 - i * 14), i * 75));
  /* 用聲音玩：lv 是現在多大聲；沒有麥克風就用按的 */
  const canMic = () => !!navigator.mediaDevices?.getUserMedia;
  const EAR = u => { let m = null; return { get live() { return !!m; }, async on() { if (m) return true; try { m = await micOn(); } catch (e) { return false; } if (!u.alive()) { m.off(); m = null; } return !!m; }, lv: () => m ? clamp((m.level() - .015) * 14, 0, 1) : 0, off() { m?.off(); m = null; } }; };
  const NOMIC = "麥克風沒有打開，用按的也可以。";
  /* 聲音多大，畫成三條弧線 */
  const waves = (c, x, y, l) => { c.save(); c.lineCap = "round"; c.lineWidth = 6; [0, 1, 2].forEach(i => { c.strokeStyle = l > .1 + i * .2 ? "#F4A833" : "rgba(255,255,255,.6)"; c.beginPath(); c.arc(x, y, 18 + i * 15, -.7, .7); c.stroke(); }); circ(c, x, y, 9, l > .1 ? "#F4A833" : "#fff"); c.restore(); };
  /* 共用的舞台：換場景會淡入；直式畫面只看得到 720 寬，fx 是鏡頭中間 */
  function stagey(u, first, fx = 640) {
    const { W, H } = u, k = Math.max(W / 1280, H / 720), vw = W / k, vh = H / k; let bg = first, old = null, f = 1, ox = clamp(fx - vw / 2, 0, 1280 - vw), to = ox, z = 1, tz = 1, zx = 640, zy = 360;
    const s = {
      k, vw, wob: 0, go(n, x = 640) { old = { bg, ox, z, zx, zy }; bg = n; f = 0; to = ox = clamp(x - vw / 2, 0, 1280 - vw); z = tz = 1; }, pan(x) { to = clamp(x - vw / 2, 0, 1280 - vw); }, zoom(q, x, y, now) { tz = q; zx = x; zy = y; if (now) z = q; }, get bg() { return bg; }, get z() { return z; },
      at: (x, y) => [((x / k + ox) - zx) / z + zx, (y / k - zy) / z + zy], mid: () => ox + vw / 2, left: () => ox, sx: x => ((x - zx) * z + zx - ox) * k / W, sy: y => ((y - zy) * z + zy) * k / H,
      back(c, dt, t) {
        f = Math.min(1, f + dt * 1.5); ox += (to - ox) * Math.min(1, dt * 3); z += (tz - z) * Math.min(1, dt * 2.4); c.save(); c.scale(k, k);
        const put = (n, o, a, q, x, y) => { const i = im(n); c.save(); c.globalAlpha = a; c.translate(-o, 0); c.translate(x, y); c.scale(q, q); c.translate(-x, -y); if (rdy(i)) c.drawImage(i, 0, 0, 1280, 720); else { c.fillStyle = "#EFE3C8"; c.fillRect(0, 0, 1280, 720); } c.restore(); };
        if (f < 1 && old) put(old.bg, old.ox, 1, old.z, old.zx, old.zy); put(bg, ox, old ? ez(f) : 1, z, zx, zy); c.translate(-ox, 0); c.translate(zx, zy); c.scale(z, z); c.translate(-zx, -zy); return ez(f);
      }, end(c) { c.restore(); }
    };
    return s;
  }
  /* 腳在 (x,y)、高 h 的一張去背圖 */
  const spr = (c, n, x, y, h, o = {}) => { const i = im(n); if (!rdy(i)) return; const w = h * i.naturalWidth / i.naturalHeight; c.save(); c.globalAlpha *= o.a ?? 1; if (o.sh !== 0) { c.fillStyle = "rgba(50,44,30,.2)"; c.beginPath(); c.ellipse(x, y - 2, w * .42, h * .055, 0, 0, 7); c.fill(); } c.translate(x, y); c.rotate(o.rot || 0); c.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); c.drawImage(i, -w / 2, -h, w, h); c.restore(); };
  const hop = (t, on) => calm || !on ? 0 : Math.abs(Math.sin(t * 9)) * 9;
  const badge = (c, x, y, t) => { circ(c, x, y, 25, "#FFF6DC"); c.strokeStyle = "#A8650A"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 25, 0, 7); c.stroke(); c.fillStyle = "#3A2410"; c.font = "700 32px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y + 2); c.textBaseline = "alphabetic"; c.textAlign = "left"; };
  const ring = (c, x, y, r, q, col = "#F4A833") => { c.save(); c.lineCap = "round"; c.lineWidth = 10; c.strokeStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); if (q > 0) { c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, -1.571, -1.571 + 6.283 * Math.min(1, q)); c.stroke(); } c.restore(); };
  const point = (c, x, y, t) => { const q = calm ? 0 : Math.sin(t * 4.5) * 6; c.save(); c.lineCap = c.lineJoin = "round"; [["#FFF6DC", 15], ["#D9780F", 8]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x - 17, y - 20 + q); c.lineTo(x, y + q); c.lineTo(x + 17, y - 20 + q); c.stroke(); }); c.restore(); };

  /* ── 第一節找小羊、第二節等水安靜、第三節等小羊：part 是第幾節 ── */
  function flock(u, S, part) {
    const T = stagey(u, ["fold", "mead", "wait"][part - 1], [760, 680, 600][part - 1]), E = EAR(u), after = (f, ms) => setTimeout(() => u.alive() && f(), ms); let mode = "in", tt = 0, near = -9, me = false;
    /* 圖上的四隻，加上外面兩隻 */
    const A = [[640, 590], [470, 500], [880, 500], [872, 385], [935, 350], [1098, 350]], got = A.map(() => 0); let n = 0;
    const SP = [[188, 366, "石頭後面"], [246, 352, "樹叢後面"], [648, 476, "牆邊的草叢"]], sp = SP[Math.floor(Math.random() * 3)]; let ear = 0, tries = 0;
    const L4 = [{ x: 470, y: 600, k: "lie_a" }, { x: 800, y: 610, k: "lie_b" }, { x: 620, y: 500, k: "lie_a", s: .8 }, { x: 900, y: 490, k: "lie_b", s: .76 }].map(o => ({ ...o, on: 0, q: 0 }));
    let quiet = 0, rip = [], wob = 1, en = .12, up = 0, shake = 0;
    let va = 0, cool = 0, loud = 0;
    if (part === 2) setTimeout(() => u.alive() && grass(), 0); else if (part === 3) setTimeout(() => u.alive() && tired(), 0); else {
    u.say("大衛是牧人，天天照顧羊。今天晚上，換你來帶。羊要回圈了，先數一數，一隻都不能少。"); u.btn({ t: "開始數", c: "lamp", f: () => { mode = "count"; u.line(0); u.say("「牧」是照顧羊的人。點一隻，數一隻。"); u.btn(HP); } }); }
    const HP = { t: "幫我數一隻", f: () => hit(got.indexOf(0)) };
    function hit(i) { if (mode !== "count" || i < 0 || got[i]) return; got[i] = ++n; baa(.6); Snd.tone(440 + n * 60, .25, .1); if (n < 6) return u.say(["", "一隻。", "兩隻。", "三隻。", "四隻。", "五隻。"][n]); mode = "less"; u.btn(); u.say("六隻。早上帶出門的時候，明明是七隻！"); after(() => { u.say("少了一隻小羊。天快黑了，牠還在外面。"); u.btn({ t: "去找牠", c: "lamp", f: seek }); }, 1700); }
    function seek() { mode = "seek"; T.pan(330); u.say("牠躲起來了。點一個地方，聽聽看牠叫得大聲還是小聲。"); u.btn(LS1, canMic() && { t: "用嘴巴喊牠", f: shout }); }
    const shout = async () => { if (await E.on()) { u.say("大聲喊：「小羊，你在哪裡？」喊完聽一聽，再點牠躲的地方。"); u.btn(LS1); } else u.say(NOMIC); };
    const LS1 = { t: "再叫牠一次", f: () => { ear = 1; baa(.8); u.say(tries > 1 ? `有白白的耳朵動了一下，在${sp[2]}。` : "咩──！你聽見了嗎？哪裡動了一下？"); tries++; } };
    function probe(x, y) { const d = Math.hypot(x - sp[0], y - sp[1]); near = [x, y, .7]; Snd.puff(.14, .2); if (d < 74) return found(); tries++; baa(clamp(1.2 - d / 480, .12, 1)); u.say(d > 330 ? "咩……好小聲，離這裡很遠。" : d > 150 ? "咩──聲音變大了，再靠近一點。" : "咩！就在旁邊！"); if (tries > 2) ear = 1; }
    function found() { mode = "straw"; E.off(); u.btn(); baa(1); T.go("straw", 700); after(() => { Snd.chime(); u.line(1); u.say("找到了！牠在草堆裡睡著了。七隻都在，「無匱乏」，什麼都不缺。"); u.btn({ t: "換你想一想", c: "lamp", f: () => fin("常常照顧你的人，你怎麼叫他？", "像是：媽媽、阿公、大姑姑", v => `「${v}」先放在心裡。等一下寫他的動作，讓讀的人自己猜。`) }); }, 900); }
    function grass() { mode = "grass"; u.say("羊站著，左看看，右看看，不敢休息。輕輕摸牠一下。"); u.btn(HG); }
    const HG = { t: "幫我摸一隻", f: () => pat(L4.findIndex(o => !o.on)) };
    function pat(i) { const o = L4[i]; if (mode !== "grass" || !o || o.on) return; o.on = 1; Snd.tone(300 + i * 50, .5, .09, "triangle", 210 + i * 40); const left = L4.filter(q => !q.on).length; if (left) return u.say(["", "只剩一隻了。", "又一隻趴下來了。", "牠不怕了，慢慢趴下來。"][left]); mode = "lie"; u.btn(); after(() => { T.go("flock", 680); u.line(0); Snd.chime(); u.say("都趴下來了！「伏」就是趴下來，「芳草」是香香的草。"); u.btn({ t: "口渴了，去找水", c: "lamp", f: river }); }, 1500); }
    function river() { mode = "river"; T.go("rapid", 460); Snd.wind(.5); u.say("嘩啦啦，嘩啦啦！這條河水好急。"); u.btn({ t: "叫羊過去喝", c: "lamp", f: () => { shake = 1; baa(1); u.say("羊往後退，一口都不敢喝。水太急，會把牠沖走。"); u.btn({ t: "換一條小溪", c: "lamp", f: brook }); } }); }
    function brook() { mode = "brook"; T.go("still", 680); Snd.wind(.05); quiet = 0; u.say("小溪到了。水還在晃，羊不敢喝。把手拿開，不要碰水，等它安靜。"); u.btn(canMic() && { t: "也不可以出聲（開麥克風）", f: async () => { quiet = 0; if (await E.on()) { u.btn(); u.say("噓……連聲音都不可以有。你一出聲，水就會晃。"); } else { u.btn(); u.say(NOMIC); } } }); }
    function drink() { mode = "drink"; E.off(); Snd.wind(0); u.line(1); u.btn(); [0, 1, 2, 3, 4, 5].forEach(i => after(() => Snd.tone(260 + (i % 2) * 60, .09, .1, "sine", 180), i * 210)); u.say("水安靜得像一面鏡子，羊低下頭，咕嚕咕嚕喝起來。「靜水」，要等一等才會有。"); u.btn({ t: "換你想一想", c: "lamp", f: () => fin("他帶你去過的地方，哪裡讓你最想坐下來？", "像是：外婆家的院子、圖書館、海邊", v => `「${v}」。等一下閉上眼睛，把那裡的味道和聲音寫出來。`) }); }
    function tired() { mode = "tired"; u.say("走著走著，小羊趴下去了，舌頭都伸出來。怎麼辦？"); choices(); }
    const choices = () => u.btn({ t: "快走，快走！", f: () => push("牠抬了一下頭，又趴回去。催牠，牠也沒有力氣。") }, { t: "拉牠起來", f: () => push("牠的腳軟軟的，一放手又倒下去了。") }, { t: "把手放開，等牠", f: () => { mode = "rest"; u.btn(); u.say("噓……什麼都不要碰。讓牠好好喘幾口氣。"); } });
    function push(x) { en = Math.max(.04, en - .04); shake = 1; baa(.35); u.say(x); }
    function rise() { mode = "up"; u.line(0); baa(1); Snd.chime(); u.say("牠自己站起來了！「蘇」是恢復過來，又有了力氣。「困憊」是累得走不動。"); u.btn({ t: "帶牠走", c: "lamp", f: road }); }
    /* 路上的石頭：搬開才是坦途 */
    const RK = [[640, 628, 74, 1], [452, 560, 60, -1], [600, 508, 50, 1], [486, 462, 42, -1], [566, 418, 32, 1]].map(([x, y, h, d]) => ({ x, y, h, d, on: 0, q: 0 }));
    function road() { mode = "rock"; u.say("前面的路都是石頭。小羊剛站起來，怎麼走才好？"); u.btn({ t: "直接走過去", f: () => { Snd.thud(); shake = 1; baa(.5); u.say("石頭一高一低，小羊走兩步就絆到了。"); } }, { t: "先把石頭搬開", c: "lamp", f: () => { mode = "clear"; u.say("點石頭，把它們一顆一顆搬到路邊。"); u.btn(RB); } }); }
    const RB = { t: "幫我搬一顆", f: () => push1(RK.findIndex(o => !o.on)) };
    function push1(i) { const o = RK[i]; if (mode !== "clear" || !o || o.on) return; o.on = 1; Snd.thud(); Snd.puff(.35, .25); const l = RK.filter(q => !q.on).length; if (l) return u.say(["", "剩最後一顆！", "喀啦喀啦，還有兩顆。", "滾到草叢裡了。", "好重！搬開一顆了。"][l]); mode = "walk"; u.btn(); after(() => { mode = "path"; T.go("path", 680); u.line(1); Snd.chime(); [0, 1, 2, 3].forEach(i => after(() => Snd.step(), i * 330)); u.say("路變平了！「坦途」就是平平的路，小羊走得好穩。"); u.btn({ t: "牧人為什麼做這些事？", c: "lamp", f: () => { u.line(2); Snd.pop(); u.say("「副」是相稱。說祂仁慈，祂做的事也一樣仁慈，名字和做的事對得上。"); u.btn({ t: "換你想一想", c: "lamp", f: () => fin("你上一次走不動，是在做什麼的時候？", "像是：爬山、練鋼琴、寫數學", v => `「${v}」的那一次。等一下，寫誰停下來等你。`) }); } }); }, 1300); }
    function fin(q, eg, say) { E.off(); ask(u, S, q, eg, "寫好了", v => { mode = "end"; u.over(say(v)); }); }
    const touch = () => { if (mode === "brook") { quiet = 0; wob = 1; } if (mode === "rest" && en > .15) { en = Math.max(.12, en - .3); shake = .6; u.say("牠還在喘。手放開，再等一等。"); } };
    return {
      label: "水彩畫的牧場，大衛的羊和小羊", get spot() { return sp; }, end() { Snd.wind(0); E.off(); },
      down(px, py) { const [x, y] = T.at(px, py); if (mode === "clear") push1(RK.findIndex(o => !o.on && Math.abs(o.x - x) < o.h + 16 && y < o.y + 24 && y > o.y - o.h - 24)); else if (mode === "count") { let b = -1, d = 78; A.forEach(([a, q], i) => { const r = Math.hypot(a - x, q - y); if (!got[i] && r < d) { d = r; b = i; } }); hit(b); } else if (mode === "seek") probe(x, y); else if (mode === "grass") pat(L4.findIndex(o => !o.on && Math.abs(o.x - x) < 95 && y < o.y + 20 && y > o.y - 170)); else if (mode === "brook" || mode === "drink") { rip.push([x, Math.max(y, 470), 0]); Snd.tone(500, .3, .06, "sine", 300); if (mode === "brook") { touch(); u.say("水又晃起來了。手拿開，再等一下。"); } } else touch(); },
      move(px, py) { if (mode === "brook" && Math.random() < .2) { const [x, y] = T.at(px, py); rip.push([x, Math.max(y, 470), 0]); touch(); } },
      key(q, d) { if (!d || (q !== " " && q !== "Enter")) return; if (mode === "count") { HP.f(); return true; } if (mode === "seek") { ear = 1; probe(sp[0] + (tries > 1 ? 0 : 160), sp[1]); return true; } if (mode === "grass") { HG.f(); return true; } if (mode === "clear") { RB.f(); return true; } if (mode === "brook" || mode === "rest") { touch(); return true; } },
      draw(c, dt, t) {
        const lv = E.lv(); if (E.live) { cool -= dt; if (mode === "seek") { if (lv > .12) va += dt; else va = Math.max(0, va - dt * .5); if (va > .35 && lv < .1 && cool < 0) { va = 0; cool = 2; after(() => { tries = Math.max(tries, 1); LS1.f(); }, 350); } } else if (mode === "brook" && lv > .2 && (cool < 0)) { cool = .5; quiet = 0; wob = 1; rip.push([640, 560, 0]); u.say("有聲音！水又晃起來了。"); if (++loud === 3) u.btn({ t: "這裡太吵，關掉麥克風", f: () => { E.off(); quiet = 0; u.btn(); u.say("那就不聽聲音。把手拿開，等水安靜。"); } }); } }
        tt += dt; shake = Math.max(0, shake - dt * 1.6); ear = Math.max(0, ear - dt * .22); c.save(); if (shake && !calm) c.translate(Math.sin(t * 40) * 5 * shake, 0); const f = T.back(c, dt, t), b = T.bg; c.globalAlpha = f;
        if (b === "fold") {
          const pk = (mode === "seek") ? Math.max(ear, .25) : 0; if (pk) { c.save(); c.beginPath(); c.rect(sp[0] - 60, sp[1] - 90, 120, 78); c.clip(); spr(c, "lamb_stand", sp[0], sp[1] + 34 - pk * 14 + (calm ? 0 : Math.sin(t * 7) * 3 * ear), 74, { sh: 0 }); c.restore(); }
          spr(c, "sh_a", A[1][0], A[1][1] + 62, 128, { sy: 1 + (calm ? 0 : Math.sin(t * 2.1) * .01) }); spr(c, "sh_a", A[0][0], A[0][1] + 74, 152, { flip: 1, sy: 1 + (calm ? 0 : Math.sin(t * 1.8 + 2) * .012) });
          A.forEach(([x, y], i) => got[i] && mode !== "seek" ? badge(c, x, y - 26, got[i]) : mode === "count" && point(c, x, y - 48 + i % 2 * 4, t + i)); if (mode === "less") { }
          if (mode === "seek" && E.live) waves(c, T.left() + 40, 60, lv); if (near[2] > 0) { near[2] -= dt; c.strokeStyle = `rgba(255,246,220,${near[2] * 1.3})`; c.lineWidth = 6; c.beginPath(); c.arc(near[0], near[1], 70 - near[2] * 60, 0, 7); c.stroke(); }
        }
        if (b === "mead") [...L4].sort((p, q) => p.y - q.y).forEach((o, i) => { o.q = clamp(o.q + (o.on ? dt * 1.6 : 0), 0, 1); const q = ez(o.q), s = o.s || 1, br = 1 + (calm ? 0 : Math.sin(t * 1.6 + i) * .012); if (q < 1) spr(c, "sh_a", o.x, o.y, 168 * s, { flip: o.k === "lie_b", sy: (1 - q * .38) * br, a: 1 - ez(q * 1.6 - .6), rot: o.on || calm ? 0 : Math.sin(t * 1.3 + i * 2) * .015 }); if (q > .3) spr(c, o.k, o.x, o.y + 4, 122 * s, { a: ez((q - .3) * 2), sy: br, sh: 0 }); if (!o.on && mode === "grass") point(c, o.x + (o.k === "lie_b" ? -1 : 1) * 40 * s, o.y - 178 * s, t + i); });
        if (b === "rapid" && !calm) { c.save(); c.lineCap = "round"; for (let i = 0; i < 44; i++) { const q = (WG.T.seed(i) + t * (.35 + WG.T.seed(i + 9) * .3)) % 1, r = WG.T.seed(i + 20), x = mix(40, 330, q) + (r - .5) * mix(60, 330, q), y = mix(335, 700, q) + r * 26; if (x > 60 + q * 340 + 40) continue; c.strokeStyle = `rgba(255,255,255,${.75 * Math.sin(q * 3.14)})`; c.lineWidth = 2 + q * 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y + 14 + q * 12, x + 8, y + 26 + q * 26); c.stroke(); } c.restore(); }
        if (b === "still") {
          if (mode === "brook") { quiet += dt; wob = clamp(1 - quiet / 4.2, 0, 1); if (quiet > 4.6) drink(); }
          const i = im("still"), q = calm ? 0 : mode === "brook" ? wob : .05; if (rdy(i) && q > .02) { const r = i.naturalHeight / 720; for (let y = 470; y < 720; y += 7) c.drawImage(i, 0, y * r, i.naturalWidth, 7 * r, Math.sin(y * .12 + t * 5) * 9 * q, y, 1280, 7.6); }
          if (mode === "brook" && E.live) waves(c, 800, 250, lv); if (mode === "brook") ring(c, 905, 250, 40, quiet / 4.6, "#4FA3C4");
        }
        rip = rip.filter(r => (r[2] += dt) < 1.6); rip.forEach(([x, y, a]) => { c.strokeStyle = `rgba(255,255,255,${.9 * (1 - a / 1.6)})`; c.lineWidth = 4; [0, .3].forEach(d => { if (a > d) { c.beginPath(); c.ellipse(x, y, (a - d) * 120, (a - d) * 34, 0, 0, 7); c.stroke(); } }); });
        if (b === "wait") {
          if (mode === "rest") { en = Math.min(1, en + dt / 5.4); if (en >= 1) rise(); }
          if (mode === "up") up = Math.min(1, up + dt * 1.5); const br = calm ? 1 : 1 + Math.sin(t * (mode === "rest" ? 2 : 5)) * .022; if (up < 1) spr(c, "lamb_tired", 432, 680, 160, { sy: br, a: 1 - up, sh: 0 }); if (up > 0) spr(c, "lamb_go", 470, 690 - (calm ? 0 : Math.sin(up * 3.14) * 34), 200, { flip: 1, a: up });
          if (["up", "rock", "clear", "walk"].includes(mode)) [...RK].sort((p, q) => p.y - q.y).forEach((o, i) => { o.q = clamp(o.q + (o.on ? dt * 1.4 : 0), 0, 1); const q = ez(o.q); if (mode === "up") c.globalAlpha = f * clamp(up * 2 - 1, 0, 1); spr(c, "rock", o.x + o.d * q * o.h * 3.4, o.y + Math.sin(q * 3.14) * -14 + q * 8, o.h, { rot: o.d * q * 1.1, a: 1 - q * .25, flip: i % 2, sh: q ? 0 : 1 }); c.globalAlpha = f; if (mode === "clear" && !o.on) point(c, o.x, o.y - o.h - 8, t + i); });
          if (mode === "tired" || mode === "rest") { ring(c, 432, 455, 34, en, en > .7 ? "#6FA84B" : "#E08A3A"); c.fillStyle = "#6B4522"; c.font = "700 24px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.fillText("力氣", 432, 464); c.textAlign = "left"; }
        }
        T.end(c); c.restore();
      }
    };
  }

  /* ── 第四節　走山谷 ── */
  function vale(u, S) {
    const T = stagey(u, "valley", 640), after = (f, ms) => setTimeout(() => u.alive() && f(), ms), Y = 690; let mode = "in", p = 0, tp = 0, walk = 0, tr = 0, heart = 0, hb = 0, dav = 0, beat = 0, since = 9, good = 0, miss = 0, auto = false, dist = 1, td = 1, seen = 0, drag = false, big = 0, va = 0; const E = EAR(u);
    const NEED = 5, GAP = 1.7;
    u.say("山谷好高，路好暗。現在你是這隻小羊，前面只有一條路。"); u.btn({ t: "往前走一步", c: "lamp", f: step1 });
    let n = 0; function step1() { n++; Snd.step(); walk = .7; tp = n * .08; heart = n; if (n < 3) return u.say(n === 1 ? "嗒。石頭上只有你自己的腳步聲。" : "怦怦，怦怦。心跳比腳步還大聲。"); mode = "stuck"; tr = 1; u.btn(); after(() => { u.say("腳不動了。前面好暗，後面也好暗。"); u.btn({ t: "喊牧人", c: "lamp", f: call }); }, 700); }
    const dong = v => { Snd.tone(150, .3, .3 * v, "sine", 78); Snd.puff(.08, .3 * v); };
    function call() { mode = "call"; baa(1); u.bub("咩──！", T.sx(600), .5); u.btn(); after(() => { u.bub("", 0, 0); dong(.35); u.say("咚。"); }, 1100); after(() => { dong(.6); u.say("咚。咚。"); }, 1900); after(() => { dong(1); mode = "come"; u.line(0); heart = 1; u.say("是牧人的杖！「爾以杖扶我」，「爾」就是你。牧人從旁邊走過來了。"); u.btn({ t: "跟著他的杖走", c: "lamp", f: follow }); }, 2700); }
    function follow() { mode = "walk"; beat = 0; tr = .4; u.say("聽，杖一敲地，咚！聽到「咚」就跟著走一步。"); u.btn(WB, HA, canMic() && { t: "用唸的走", f: async () => { if (await E.on()) { auto = false; u.btn(WB, HA); u.say("大聲唸：「爾以杖扶我。」唸完一次，小羊就走一步。"); } else u.say(NOMIC); } }); }
    const WB = { t: "走一步", c: "lamp big", f: () => go() }, HA = { t: "小沐幫我走", f: () => { auto = true; u.btn(); u.say("小沐陪你走。聽，咚，嗒，咚，嗒。"); } };
    function go() { if (mode !== "walk") return; const w = .55 + miss * .1; if (since < w && since >= 0) stepOK(); else { miss++; Snd.puff(.1, .12); u.say("還沒聽到「咚」呢。等他的杖敲下去，再走。"); } }
    function stepOK() { since = 9; good++; walk = .8; tp = .24 + good / NEED * .76; Snd.step(); Snd.tone(392 * 2 ** (good * 2 / 12), .35, .1, "triangle"); heart = Math.max(0, 1 - good * .25); tr = Math.max(0, .4 - good * .1); if (good >= NEED) return thru(); u.say(["", "咚，嗒。跟上了！", "他走一步，你走一步。", "心跳慢下來了。", "再一步！"][good]); }
    function thru() { mode = "see"; auto = false; E.off(); u.line(1); Snd.chime(); u.btn(); u.say("「蒙」是得到，「佑」是保護。有他在旁邊，你走過最暗的地方了。"); after(() => { u.say("看一看，山谷變亮了嗎？"); u.btn({ t: "變亮了", f: () => { Snd.thud(); u.say("再看一次石頭和路。顏色和剛才一樣，還是好暗。"); } }, { t: "還是一樣暗", f: () => { u.line(2); Snd.chime(); u.say("對，一樣暗。「陰翳」是照不到光的地方，「不驚」是不怕。山谷沒有變，是旁邊多了一個人。"); u.btn({ t: "把牧人拉遠看看", c: "lamp", f: word }); } }); }, 2300); }
    function word() { mode = "word"; td = dist = .1; seen = 1; u.say("左右拉一拉牧人。他離得遠，或站在旁邊，上面那個字會不一樣。"); u.btn({ t: "拉遠", f: () => { td = 1; } }, { t: "拉近", f: () => { td = 0; } }); }
    function said() { mode = "said"; after(() => { u.say("離得遠，我們說「祂」；就在旁邊，叫一聲「祢」就好。大衛走到最暗的地方，把「其」換成了「爾」。"); u.btn({ t: "他對牧人說話了", c: "lamp", f: () => { mode = "near"; T.go("near", 700); baa(.7); big = .01; u.say("前三節，他在說牧人的事。走到這裡，他轉過頭，直接對牧人說話。"); u.btn({ t: "換你想一想", c: "lamp", f: fin }); } }); }, 500); }
    function fin() { ask(u, S, "你害怕的時候，他用什麼陪你？", "像是：一隻手、一盞燈、一通電話", "寫好了", v => { mode = "end"; u.over(`「${v}」，就是他的杖。等一下，直接對他說話，叫他「你」。`); }); }
    const dx = () => mix(78, 330, dist);
    return {
      label: "高高的山谷，小羊走在暗暗的路上", get since() { return since; }, end() { Snd.wind(0); E.off(); },
      down(px, py) { if (mode === "walk") go(); else if (mode === "word") { drag = true; this.move(px, py); } }, move(px, py) { if (mode === "word" && drag) { const [x] = T.at(px, py); td = clamp((x - 560 - 78) / 250, 0, 1); } }, up() { drag = false; },
      key(q, d) { if (!d) return; if (mode === "walk" && (q === " " || q === "Enter")) { go(); return true; } if (mode === "word") { if (q === "ArrowRight") { td = Math.min(1, td + .2); return true; } if (q === "ArrowLeft") { td = Math.max(0, td - .2); return true; } } },
      draw(c, dt, t) {
        walk = Math.max(0, walk - dt); p += (tp - p) * Math.min(1, dt * 2.2); T.zoom(1 + p * .5, 650, 440); Snd.a && !["near", "end"].includes(mode) ? Snd.wind(.09) : Snd.wind(0);
        if (heart > 0 && (hb -= dt) < 0 && !["near", "said", "word", "see", "end"].includes(mode)) { hb = heart > 2 ? .62 : heart > 1 ? .8 : 1.15; Snd.tone(72, .13, .2, "sine", 48); after(() => Snd.tone(62, .12, .14, "sine", 44), 170); }
        const lv = E.lv(); if (E.live && mode === "walk") { if (lv > .1) va += dt; else if (va > .7) { va = 0; stepOK(); } else va = Math.max(0, va - dt * .4); }
        if (mode === "walk") { since += dt; if ((beat -= dt) < 0) { beat = GAP; since = 0; dong(1); if (auto) after(() => go(), 330); } }
        const f = T.back(c, dt, t); T.end(c);
        if (T.bg === "valley" || f < 1) {
          c.save(); c.globalAlpha = T.bg === "valley" ? 1 : 1 - f; c.scale(T.k, T.k); c.translate(-T.left(), 0);
          if (["come", "walk", "see", "word", "said"].includes(mode)) dav = Math.min(1, dav + dt * .8); dist += (td - dist) * Math.min(1, dt * 7); if (mode === "word") { if (dist > .7) seen |= 2; if (dist < .25 && seen & 2) { if (!drag) said(); } }
          const x0 = 560, lx = x0 + (tr && !calm ? Math.sin(t * 38) * 2.4 * tr : 0), D = mode === "word" || mode === "said" ? dx() : 104, X = x0 + mix(460, D, ez(dav)), hit = mode === "walk" ? Math.max(0, 1 - since * 5) : 0, lift = mode === "walk" && beat < .4 ? (1 - beat / .4) * 12 : 0;
          if (dav > 0) spr(c, "dav_back", X, Y - 6 - hop(t, walk > 0 || dav < 1 && mode === "come") * .7 - lift, 296);
          spr(c, "lamb_back", lx, Y - hop(t, walk > 0), 138, { sx: tr ? .97 : 1 });
          if (dav > 0 && mode === "walk") { const tx = X + 52, ty = Y - 12; if (hit > 0) { c.strokeStyle = `rgba(255,220,140,${hit})`; c.lineWidth = 8; c.beginPath(); c.ellipse(tx, ty, 30 + (1 - hit) * 90, 10 + (1 - hit) * 26, 0, 0, 7); c.stroke(); } if (since < .5) label(c, tx + 6, ty - 210, "咚！", 32, "center"); }
          /* 暗：從頭到尾一樣 */
          const g = c.createRadialGradient(640, 470, 150, 640, 420, 760); g.addColorStop(0, "rgba(14,16,38,.06)"); g.addColorStop(1, "rgba(10,12,32,.62)"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
          if (E.live && mode === "walk") waves(c, T.left() + 40, 60, lv);
          if (["word", "said"].includes(mode)) { const n1 = dist < .42, a = T.left() + T.vw / 2; c.fillStyle = "rgba(255,249,232,.95)"; c.beginPath(); c.roundRect(a - 250, 40, 500, 108, 20); c.fill(); c.strokeStyle = "#A8650A"; c.lineWidth = 4; c.stroke(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 44px 'Noto Sans TC',sans-serif"; const w = c.measureText("用杖扶著我").width; c.fillStyle = "#3A2410"; c.fillText("用杖扶著我", a + 40, 97); c.fillStyle = n1 ? "#B3261E" : "#2F5F8A"; c.font = `700 ${n1 ? 74 : 56}px 'Noto Sans TC',sans-serif`; c.fillText(n1 ? "祢" : "祂", a + 40 - w / 2 - 46, 95); c.textBaseline = "alphabetic"; c.textAlign = "left"; if (mode === "word") { c.strokeStyle = "rgba(255,226,150,.9)"; c.lineWidth = 6; c.lineCap = "round"; const q = calm ? 0 : Math.sin(t * 4) * 6; [-1, 1].forEach(d => { const b = X + d * (92 + q); c.beginPath(); c.moveTo(b - d * 14, Y - 190); c.lineTo(b, Y - 174); c.lineTo(b - d * 14, Y - 158); c.stroke(); }); } }
          c.restore();
        }
        if (T.bg === "near" && big) { big = Math.min(1, big + dt * 1.1); const q = ez(big), { W, H, P } = u; c.save(); c.globalAlpha = q; c.translate(W * (P ? .82 : .84), H * .25); c.scale(q, q); circ(c, 0, 0, H * .125, "#A3263A"); circ(c, 0, 0, H * .108, "#C2394C"); c.fillStyle = "#FFF3C9"; c.font = `700 ${H * .14}px KaiFix,'LXGW WenKai TC',serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("爾", 0, 5); c.restore(); }
      }
    };
  }

  /* ── 第五節倒酒、第六節走回家 ── */
  function feast(u, S, part) {
    const T = stagey(u, part === 6 ? "path" : "table", part === 6 ? 560 : 700), E = EAR(u), after = (f, ms) => setTimeout(() => u.alive() && f(), ms); let mode = "in", drops = [], oil = 0, fill = 0, hold = false, tick = 0, spill = 0, told = 0, done = false, n = 0, G = [], cnt = 0, spin = false, hp = 0, htp = 0, arrive = false, nt = 0, nights = 0;
    const F = [{ k: "bread", t: "麵包", x: 586, y: 522, h: 54, a: 470, b: 690, H: 82 }, { k: "grape", t: "葡萄", x: 664, y: 556, h: 52, a: 705, b: 690, H: 76 }, { k: "fig", t: "無花果", x: 832, y: 512, h: 62, a: 935, b: 692, H: 92 }].map(o => ({ ...o, on: 0, q: 0 }));
    let vh = false, va = 0; if (part === 6) setTimeout(() => u.alive() && bag(), 0); else { u.say("牧人請大衛坐下來。桌上還空空的，你來幫忙擺。"); foods(); }
    function foods() { mode = "set"; u.btn(...F.filter(o => !o.on).map(o => ({ t: `端${o.t}`, c: "lamp", f: () => serve(o) }))); }
    function serve(o) { if (o.on || mode !== "set") return; o.on = 1; Snd.puff(.2, .12); after(() => Snd.tone(240, .15, .16, "triangle", 170), 520); if (F.some(q => !q.on)) return foods(); u.btn(); after(() => { mode = "oil"; u.line(0); Snd.chime(); u.say("一桌酒席擺好了！「肆」和「設」都是擺出來，「筵」和「席」都是酒席。"); u.btn({ t: "替他抹香膏", c: "lamp", f: () => { u.say("古時候請貴賓，要在他頭上抹香膏。點他的頭髮，滴三滴。"); u.btn({ t: "滴一滴", c: "lamp", f: drip }); } }); }, 900); }
    function drip() { if (mode !== "oil" || oil >= 3) return; oil++; drops.push([505 + oil * 14, 20, 0]); after(() => Snd.tone(900 + oil * 120, .5, .08, "sine", 1250), 480); if (oil < 3) return u.say(oil === 1 ? "滴答，香香的。" : "頭髮開始發亮了。"); u.btn(); after(() => { u.line(1); Snd.chime(); u.say("「沐」本來是洗頭髮，在這裡是把香膏抹在頭髮上。"); u.btn({ t: "替他倒酒", c: "lamp", f: pour }); }, 1000); }
    function pour() { mode = "pour"; T.zoom(2, 736, 372); T.pan(736); u.say("這一次的規則不一樣：倒到滿出來，才算對！"); u.btn(HB("按住，倒酒"), canMic() && { t: "用嘴巴唸「盈」來倒", f: async () => { if (await E.on()) { u.btn(HB("按住，倒酒")); u.say("張開嘴巴，拉長音唸：「盈──」。聲音不停，酒就一直倒。"); } else u.say(NOMIC); } }); }
    const HB = t => ({ t, c: "lamp big", hold: [() => { hold = true; }, () => { if (hold) { hold = false; rest(); } }] });
    function rest() { if (done || mode !== "pour") return; u.say(fill < .5 ? "才半壺呢，還要再倒。" : fill < .97 ? "快滿了。平常到這裡就停，今天不要停！" : "開始流出來了！再倒！"); }
    function over() { done = true; hold = vh = false; E.off(); Snd.wind(0); mode = "laugh"; u.btn(); after(() => { T.go("laugh", 700); u.line(2); Snd.chime(); u.say("「盈」就是滿滿的。倒的人笑著一直倒，他想給的，比一壺還要多。"); u.btn({ t: "咦，山坡上是誰？", c: "lamp", f: foe }); }, 700); }
    function foe() { mode = "foe"; T.go("enemy", 760); Snd.tone(150, 1, .1, "triangle", 110); u.line(3); u.say("是敵人。他們站得遠遠的，沒有走過來。「目睹」是親眼看見，他們只能看。"); u.btn({ t: "換你想一想", c: "lamp", f: () => fin("他給你的，哪一樣比你要的還多？", "像是：一碗湯、故事、擁抱", v => `「${v}」。等一下先寫你只想要多少，再寫滿出來的樣子。`) }); }
    /* 影片裡女孩遇到的八件事 */
    const GI = ["熱熱的早餐", "一把雨傘", "睡前有人陪", "一壺水", "握住的手", "讓出來的座位", "滿滿一碗湯", "門口的燈"];
    function bag() { mode = "bag"; u.say("牧人給的福氣都放在這個袋子裡。點袋子，拿一個出來。"); u.btn(BG()); }
    const BG = () => ({ t: n ? "再拿一個" : "拿一個", c: "lamp", f: take });
    function take() { if (mode !== "bag" || spin) return; n++; cnt = n; Snd.pop(); G.push({ t: GI[n - 1], q: 0, i: n - 1 }); if (n === 1) u.line(0); if (n < 8) u.btn(BG()); if (n < 8) return u.say([`${GI[0]}。「恩寵」是恩典，「福祉」是福氣。`, `${GI[1]}。袋子還是鼓鼓的。`, `${GI[2]}。還有呢！`, `${GI[3]}。再拿。`, `${GI[4]}。你記得是誰握住你嗎？`, `${GI[5]}。還沒拿完。`, `${GI[6]}。`][n - 1]); spin = true; u.btn(); u.say("八個了，袋子一點也沒有變小。那就一直拿，看什麼時候拿得完……"); after(() => T.go("count", 700), 1500); after(() => { mode = "old"; G = []; u.line(1); Snd.chime(); u.say("拿到頭髮都白了，還有！「畢生」是一輩子，「靡窮」是沒有用完的時候。"); u.btn({ t: "天黑了，回家", c: "lamp", f: home }); }, 4200); }
    function home() { mode = "home"; spin = false; T.go("home", 470); u.line(2); u.say("「耶和華有室」，前面亮著燈的，就是家。"); u.btn(HM); }
    const HM = { t: "往家裡走", c: "lamp", f: () => { if (htp >= 1) return; htp = Math.min(1, htp + .25); [0, 1, 2].forEach(i => after(() => Snd.step(), i * 260)); if (htp < 1) u.say(["", "嗒，嗒。小羊跟在旁邊。", "聞到飯菜的香味了。", "門口的光照到腳上了。"][Math.round(htp * 4)]); else { u.btn(); after(() => { mode = "door"; u.say("走到門口了。喊一聲：「我回來了！」"); u.btn({ t: "我回來了！", c: "lamp", f: inside }, canMic() && { t: "用嘴巴喊", f: async () => { if (!await E.on()) u.say(NOMIC); else u.say("大聲喊：「我回來了！」"); } }); }, 1500); } } };
    function inside() { if (arrive) return; mode = "home"; E.off(); arrive = true; u.line(3); Snd.chime(); u.say("門開了！「爰」是於是，「處」是住下來，就在那裡住下來。"); u.btn({ t: "住多久呢？", c: "lamp", f: stay }); }
    function stay() { nights = 1; u.btn(); u.say("一天，又一天。月亮出來，太陽出來……"); after(() => { u.line(4); Snd.chime(); u.say("「日久月長」，日子長長久久，一直住在家裡。"); u.btn({ t: "換你想一想", c: "lamp", f: () => fin("你回到家，打開門，會先看見什麼？", "像是：門口的燈、奶奶、我的貓", v => `打開門，看見「${v}」。等一下寫的時候，最後一句就停在門口。`) }); }, 4300); }
    function fin(q, eg, say) { E.off(); ask(u, S, q, eg, "寫好了", v => { mode = "end"; u.over(say(v)); }); }
    const wine = "#7A1F3D", J = [736, 486, 173];
    /* 桌上的酒壺：先蓋住畫裡流出來的酒，再把杯子補回來 */
    function jug(c, t) {
      spr(c, "jug", J[0], J[1], J[2], { sh: 0 }); const my = J[1] - J[2] + 11;
      if (fill > .55) { const q = clamp((fill - .55) / .45, 0, 1); c.save(); c.globalAlpha *= q; c.fillStyle = wine; c.beginPath(); c.ellipse(J[0], my + 4 - q * 3, 32 + q * 5, 5 + q * 3, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,190,205,.5)"; c.beginPath(); c.ellipse(J[0] - 10, my + 2 - q * 3, 10, 2, 0, 0, 7); c.fill(); c.restore(); }
      if (spill > 0) [[-31, .0, 118], [-12, .25, 88], [13, .1, 132], [30, .35, 104]].forEach(([d, s, l]) => { const q = clamp((spill - s) * 1.7, 0, 1); if (!q) return; c.save(); c.strokeStyle = wine; c.lineCap = "round"; c.lineWidth = 6.4; const x = J[0] + d, e = my + 6 + l * q; c.beginPath(); c.moveTo(x, my + 5); c.quadraticCurveTo(x + d * .1, my + 34, x + d * (l > 100 ? .75 : .45) * q, e); c.stroke(); circ(c, x + d * (l > 100 ? .75 : .45) * q, e + 1, 4.8, wine); c.strokeStyle = "rgba(255,200,212,.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 1, my + 8); c.quadraticCurveTo(x + d * .1 - 1, my + 34, x + d * .4 * q, my + 6 + l * q * .7); c.stroke(); c.restore(); });
      if (spill > .5) { c.save(); c.globalAlpha *= clamp((spill - .5) * 1.6, 0, 1); c.fillStyle = wine; c.beginPath(); c.ellipse(J[0] + 8, J[1] + 2, 62 * clamp(spill, 0, 1), 8, 0, 0, 7); c.fill(); c.restore(); spr(c, "jug", J[0], J[1], J[2], { sh: 0, a: 0 }); }
    }
    const cup = c => { const i = im("table"); if (!rdy(i)) return; const a = 563.2, b = 273.6, s = 1280 / 2720, P = [[166, 338], [192, 327], [242, 324], [296, 329], [316, 344], [309, 420], [300, 482], [250, 493], [198, 485], [180, 425]]; c.save(); c.beginPath(); P.forEach(([x, y], j) => c[j ? "lineTo" : "moveTo"](a + x * s, b + y * s)); c.closePath(); c.clip(); c.drawImage(i, 0, 0, 1280, 720); c.restore(); };
    return {
      label: part === 6 ? "大衛帶著小羊走在路上，要回家" : "大衛坐在桌邊，桌上有一個酒壺", end() { Snd.wind(0); E.off(); },
      down(px, py) { const [x, y] = T.at(px, py); if (mode === "set") { const o = F.find(o => !o.on && Math.abs(o.a - x) < 90 && Math.abs(o.b - 40 - y) < 80); o && serve(o); } else if (mode === "oil" && y < 330 && u.bt.textContent === "滴一滴") drip(); else if (mode === "pour") hold = true; else if (mode === "bag") take(); else if (mode === "home") HM.f(); }, up() { if (hold) { hold = false; rest(); } },
      key(q, d) { if (q !== " " && q !== "Enter") return; if (mode === "pour") { if (d) hold = true; else if (hold) { hold = false; rest(); } return true; } if (!d) return; if (mode === "set") { serve(F.find(o => !o.on)); return true; } if (mode === "oil") { drip(); return true; } if (mode === "bag") { take(); return true; } if (mode === "home") { HM.f(); return true; } },
      get fill() { return fill; },
      draw(c, dt, t) {
        const lv = E.lv(); if (E.live && mode === "pour" && !done) { if (lv > .12) { vh = hold = true; va = .3; } else if (vh && (va -= dt) < 0) { vh = hold = false; rest(); } } if (E.live && mode === "door") { if (lv > .14) va += dt; if (va > .35) inside(); }
        const f = T.back(c, dt, t), b = T.bg; c.globalAlpha = f;
        if (b === "table") {
          if (mode === "pour" && hold && !done) { fill += dt * .3; if (fill > 1) spill = Math.min(1.6, spill + dt * .9); if ((tick -= dt) < 0) { tick = .13; Snd.tone(210 + fill * 330, .14, .06, "sine", 240 + fill * 350); } Snd.wind(.22); if (fill > .98 && told < 1) { told = 1; Snd.chime(); u.say("滿出來了！不要停，再倒一下！"); } if (spill > 1.25) over(); } else Snd.a && Snd.wind(0);
          if (mode === "pour" && hold && !done) { const x = J[0] + (calm ? 0 : Math.sin(t * 9) * 1.5); c.fillStyle = wine; c.beginPath(); c.moveTo(x - 6, -60); c.lineTo(x + 6, -60); c.lineTo(x + 4.5, J[1] - J[2] + 12); c.lineTo(x - 4.5, J[1] - J[2] + 12); c.fill(); c.fillStyle = "rgba(255,195,210,.55)"; c.fillRect(x - 3, -60, 2, J[1] - J[2] + 70); }
          jug(c, t); cup(c); F.forEach(o => { o.q = clamp(o.q + (o.on ? dt * 1.9 : 0), 0, 1); const q = ez(o.q), x = mix(o.a, o.x, q), y = mix(o.b, o.y, q) - Math.sin(q * 3.14) * 90 + (o.on || calm ? 0 : Math.sin(t * 2 + o.a) * 4), h = mix(o.H, o.h, q); if (!o.on) { c.fillStyle = "rgba(255,248,228,.92)"; c.strokeStyle = "#C79A54"; c.lineWidth = 3; c.beginPath(); c.ellipse(o.a, o.b - 18, 104, 38, 0, 0, 7); c.fill(); c.stroke(); } spr(c, o.k, x, y, h, { sh: 0 }); });
          drops = drops.filter(d => (d[2] += dt) < 2.6); drops.forEach(d => { const q = Math.min(1, d[2] / .5), y = mix(10, 118, q * q); if (q < 1) { c.fillStyle = "#E9B23C"; c.beginPath(); c.moveTo(d[0], y - 18); c.quadraticCurveTo(d[0] + 11, y + 2, d[0], y + 8); c.quadraticCurveTo(d[0] - 11, y + 2, d[0], y - 18); c.fill(); } });
          if (oil) for (let i = 0; i < oil * 6; i++) { const a = WG.T.seed(i) * 3.4 + 3, r = 34 + WG.T.seed(i + 5) * 26, x = 530 + Math.cos(a) * r * 1.35, y = 148 + Math.sin(a) * r, q = calm ? .8 : .5 + .5 * Math.sin(t * 3 + i * 1.7); c.strokeStyle = `rgba(255,236,160,${q})`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.moveTo(x, y - 7); c.lineTo(x, y + 7); c.stroke(); }
        }
        if (b === "enemy" && !calm) { /* 風吹過草 */ c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const x = ((t * 90 + i * 460) % 1500) - 100; c.beginPath(); c.moveTo(x, 330 + i * 90); c.quadraticCurveTo(x + 50, 318 + i * 90, x + 100, 330 + i * 90); c.stroke(); } }
        if (b === "path" && mode === "bag") { if (!spin) point(c, 436, 338, t); const r = (calm ? 0 : Math.sin(t * 3) * 4) + 46; c.strokeStyle = "rgba(255,214,120,.9)"; c.lineWidth = 5; c.beginPath(); c.arc(436, 400, r, 0, 7); c.stroke(); }
        if (b === "home") {
          hp += clamp(htp - hp, -dt * .3, dt * .16); const q = ez(hp), mv = hp < htp - .002, x = mix(690, 352, q) + Math.sin(q * 3.1) * 40, y = mix(690, 398, q), h = mix(400, 128, q); const g = c.createRadialGradient(322, 330, 10, 322, 330, 120 + 260 * q); g.addColorStop(0, `rgba(255,226,140,${.35 + q * .4})`); g.addColorStop(1, "rgba(255,214,120,0)"); c.fillStyle = g; c.fillRect(0, 0, 760, 720);
          const in1 = arrive ? clamp(1 - (nt += dt) * .8, 0, 1) : 1; if (in1 > 0) { spr(c, "lamb_go", x + h * .42, y + 4 - hop(t + 1, mv) * h / 330, h * .5, { a: in1 }); spr(c, "elder", x, y - hop(t, mv) * h / 420, h, { a: in1 }); }
          if (nights) { nights += dt; const a = Math.min(1, (nights - 1) / 4), th = a * 2.5, d = .5 - .5 * Math.cos(th * 6.283); c.fillStyle = `rgba(12,20,54,${.5 * (1 - d)})`; c.fillRect(0, 0, 1280, 720); const k = (th + .5) % 1, sun = Math.floor(th * 2 + .5) % 2; if (a < 1) { const X = mix(420, 1150, (th * 2 + .5) % 1), Q = 230 - Math.sin(((th * 2 + .5) % 1) * 3.14) * 150; circ(c, X, Q, 34, sun ? "#FFD977" : "#F6F0D0"); circ(c, X, Q, 60, sun ? "rgba(255,217,119,.25)" : "rgba(246,240,208,.18)"); } }
        }
        T.end(c);
        const { W, H, P } = u;
        if (E.live) waves(c, W * .07, H * .12, lv);
        if (mode === "pour" || mode === "laugh" && b === "table") { const x = W * (P ? .9 : .9), y = H * .2, h = H * .56; c.fillStyle = "rgba(16,41,61,.8)"; c.beginPath(); c.roundRect(x - 17, y, 34, h, 17); c.fill(); const q = Math.min(1.25, fill) / 1.25; c.fillStyle = fill > 1 ? "#C2394C" : wine; c.beginPath(); c.roundRect(x - 11, y + 6 + (h - 12) * (1 - q), 22, (h - 12) * q, 11); c.fill(); const yy = y + 6 + (h - 12) * .2; c.strokeStyle = "#FFE07A"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 24, yy); c.lineTo(x + 24, yy); c.stroke(); label(c, x - (P ? 78 : 74), yy - 20, "滿", P ? 24 : 21); }
        if (G.length || spin && b === "count") { G.forEach(g => { g.q = Math.min(1, g.q + dt * 1.8); const q = ez(g.q), [bx, by] = [T.sx(436) * W, .55 * H], cl = P ? 2 : 4, X = W * (P ? [.27, .73][g.i % 2] : .14 + (g.i % 4) * .24), Y = H * ((P ? .06 : .07) + Math.floor(g.i / cl) * (P ? .115 : .13)); c.globalAlpha = q; label(c, mix(bx, X, q), mix(by, Y, q), g.t, P ? 28 : 23, "center"); c.globalAlpha = 1; }); }
        if (spin) { cnt = Math.min(9999, cnt * (1 + dt * 1.9)); if ((tick -= dt) < 0 && mode === "bag") { tick = .09; Snd.tone(500 + Math.random() * 300, .06, .05); } } if ((mode === "bag" || mode === "old") && n) label(c, W * .5, H * (P ? .86 : .84), mode === "old" ? "還有，還有……" : `第 ${Math.floor(cnt)} 個`, P ? 32 : 27, "center");
      }
    };
  }
  return { sheep1: (u, S) => flock(u, S, 1), sheep2: (u, S) => flock(u, S, 2), sheep3: (u, S) => flock(u, S, 3), vale, feast: (u, S) => feast(u, S, 5), homeway: (u, S) => feast(u, S, 6) };
})());
