/* 闖關：一節三道門。第一關配字義，第二關讀懂經文，第三關讀沒看過的古文；選錯不扣分，選到對為止 */
const GN = ["認字", "讀懂", "活用"], CN4 = "ＡＢＣＤ";
/* 畫面：三道門排成一排。o.n 已經開了幾道 */
function gateScene(u, o) {
  const { W, H, P } = u, gx = i => W * [.28, .54, .8][i], A = [0, 1, 2].map(i => i < o.n ? 1 : 0), gd = H * .86, ah = H * (P ? .56 : .6), aw = ah * .62, to = () => o.n > 2 ? W * .93 : gx(o.n) - aw * .95; let x = o.n > 2 ? to() : calm ? to() : -40, conf = [], was = o.n;
  return { label: "三道門：認字、讀懂、活用", draw(c, dt, t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B1A30"); g.addColorStop(1, "#1C3A5C"); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) circ(c, (i * 197 % 100) / 100 * W, (i * 71 % 100) / 100 * H * .7, 1 + i % 3 * .5, `rgba(255,255,255,${calm ? .5 : .35 + .3 * Math.sin(t * 2 + i)})`);
    oval(c, W * .3, H * 1.02, W * .5, H * .3, 0, "#173049"); oval(c, W * .85, H * 1.04, W * .5, H * .36, 0, "#152B43"); c.fillStyle = "#D9A441"; c.fillRect(0, gd - 9, W, H * .16 + 9); c.fillStyle = "#A3263A"; c.fillRect(0, gd - 4, W, H); c.fillStyle = "#D9A441"; c.fillRect(0, H - 6, W, 6);
    if (o.n > 2) { const q = c.createRadialGradient(W, gd - 40, 5, W, gd - 40, W * .24); q.addColorStop(0, "rgba(255,226,140,.8)"); q.addColorStop(1, "rgba(255,226,140,0)"); c.fillStyle = q; c.fillRect(W * .7, 0, W * .3, H); }
    for (let i = 0; i < 3; i++) {
      A[i] = calm ? +(i < o.n) : clamp(A[i] + (i < o.n ? dt * 1.6 : 0), 0, 1); const k = ez(A[i]), X = gx(i), L = X - aw / 2, T = gd - ah, r = aw / 2, arch = m => { c.beginPath(); c.moveTo(L - m, gd); c.lineTo(L - m, T + r); c.arc(X, T + r, r + m, Math.PI, 0); c.lineTo(L + aw + m, gd); c.closePath(); };
      if (k) { const q = c.createRadialGradient(X, gd - ah * .5, 8, X, gd - ah * .5, ah); q.addColorStop(0, `rgba(255,214,130,${.5 * k})`); q.addColorStop(1, "rgba(255,214,130,0)"); c.fillStyle = q; c.fillRect(X - ah, 0, ah * 2, gd); }
      arch(9); c.fillStyle = i <= o.n ? "#C9952B" : "#5C6F86"; c.fill(); c.save(); arch(0); c.clip(); c.fillStyle = "#FFF3C9"; c.fillRect(L, T, aw, ah); const dw = aw / 2 * (1 - k * .84); [[L, 1], [L + aw - dw, -1]].forEach(([p, d]) => { c.fillStyle = i <= o.n ? "#7A2E1C" : "#3A4A5E"; c.fillRect(p, T, dw, ah); c.strokeStyle = i <= o.n ? "#E0B04A" : "#6B7F96"; c.lineWidth = 2.5; if (dw > 14) c.strokeRect(p + 5, T + r * .8, dw - 10, ah - r * .8 - 8); circ(c, d > 0 ? p + dw - 7 : p + 7, gd - ah * .4, 4, "#F6C843"); }); c.restore();
      if (i === o.n && !calm) { arch(9); c.strokeStyle = `rgba(255,224,122,${.5 + .4 * Math.sin(t * 3)})`; c.lineWidth = 4; c.stroke(); }
      c.textAlign = "center"; c.font = `400 ${P ? 30 : 27}px Huninn,"Noto Sans TC",sans-serif`; c.fillStyle = i <= o.n ? "#FFE07A" : "#9FB3C6"; c.fillText(GN[i], X + (i < o.n ? 14 : 0), T - 20); if (i < o.n) star5(c, X - (P ? 34 : 31), T - 30, 13, "#FFE07A", calm ? 0 : Math.sin(t * 2 + i) * .15);
    }
    const z = to(), mv = Math.abs(z - x) > 2; x = calm ? z : mv ? x + Math.sign(z - x) * Math.min(Math.abs(z - x), W * .2 * dt) : z; const m = pic(LOOK[LS.get("look-" + scope()) || "g"]?.[1] || LOOK.g[1]); if (rdy(m)) { const h = H * (P ? .5 : .56), w = h * m.naturalWidth / m.naturalHeight; oval(c, x, gd + 12, w * .4, 6, 0, "rgba(0,0,0,.35)"); c.save(); c.translate(x, gd + 12 - (mv ? Math.abs(Math.sin(t * 8)) * 8 : 0)); c.rotate(mv ? Math.sin(t * 8) * .04 : 0); c.drawImage(m, -w / 2, -h, w, h); c.restore(); }
    if (o.n > was) { was = o.n; if (was === 3 && !calm) for (let i = 0; i < 90; i++) conf.push({ x: rand(0, W), y: rand(-H, 0), v: rand(80, 170), a: rand(0, 6), k: i }); } conf.forEach(f => { f.y += f.v * dt; f.a += dt * 4; if (f.y > H) return; c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = ["#F6C843", "#E2532F", "#7FE0FF", "#A8D86A", "#F7B6C9"][f.k % 5]; c.fillRect(-4, -2.5, 8, 5); c.restore(); });
  } };
}
const gates = () => D.G ??= JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(D.gate), c => c.charCodeAt(0))));
function gate(again) {
  if (!Tree.ready(SN)) return gateWait();
  const Q = gates()[SN - 1], old = Tree.G[SN], pay = !old && !!Tree.fine && who() === "s", cnt = {}, o = { n: old && !again ? 3 : 0 }, E = [0, 0, 0], u = board(null, u => gateScene(u, o), P => P ? 250 : 262), box = $(".gc", gm), bt = $(".bt", box); box.classList.add("gq");
  const S = () => $(".sy", box), B = (...b) => u.btn(...b), top = () => { const y = $(".gs", gm).getBoundingClientRect().top; if (y < 0) $(".gs", gm).scrollIntoView({ block: "start" }); }, open = n => { o.n = n; n < 3 ? Snd.horn([[523, .12], [659, .12], [784, .4]]) : (Snd.horn([[523, .14], [659, .14], [784, .14], [1047, .7]]), setTimeout(() => u.alive() && Snd.clap(2.4), 500)); };
  const frame = (n, q, h) => { box.innerHTML = `<p class="qq"><b>第${cnN[n]}關　${GN[n]}</b>${q ? `<span>${q}</span>` : ""}${pay ? `<span class="bag">${COINSVG}過關獎金 <b>${Tree.left(SN)}</b></span>` : ""}</p>${h}<p class="sy" role="status"></p>`; bt.replaceChildren(); box.append(bt); };
  const say = (x, c = "") => { S().className = "sy " + c; S().innerHTML = x; if (u.P && x) S().scrollIntoView({ block: "nearest" }); };
  /* 答錯：亮出經文再讀一次，數完五秒才能再選；同一題連續錯兩次起，每錯一次扣過關獎金 */
  const wrong = (key, x, more, lit) => {
    const k = cnt[key] = (cnt[key] || 0) + 1; Snd.thud(); if (k > 1 && more) x += `<br>${more}`;
    if (k > 1 && pay) { const a = Tree.left(SN); Tree.miss(SN); const b = Tree.left(SN), g = $(".bag", box); $("b", g).textContent = b; if (a > b) { x += `<br><b>這一題連續錯了 ${k} 次，過關獎金扣 ${a - b} 枚。</b>`; const f = document.createElement("i"); f.textContent = `－${a - b}`; g.append(f); setTimeout(() => f.remove(), 1600); Snd.tone(620, .4, .14, "triangle", 210); } else x += `<br>過關獎金剩最後 ${b} 枚，不會再扣了。`; }
    const L = $$("[data-w],[data-m],[data-o]", box).filter(b => !b.disabled); L.forEach(b => b.disabled = true); const v = $(lit, box); v.classList.add("lit"); box.classList.add("hold"); let s = 5; $(".cd", box)?.remove(); v.insertAdjacentHTML("afterend", `<p class="cd"><b>${s}</b><span>把亮起來的地方再讀一次</span></p>`); say(x, "no"); if (u.P) (v.previousElementSibling || v).scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    const T = setInterval(() => { if (!u.alive()) return clearInterval(T); if (--s) { $(".cd b", box).textContent = s; Snd.tone(440, .06, .04); return; } clearInterval(T); L.forEach(b => b.disabled = false); v.classList.remove("lit"); box.classList.remove("hold"); $(".cd", box).textContent = "可以再選了。"; }, 1000);
  };
  /* 第一關 */
  const one = () => {
    let k = 0, hit = false; const W = Q.w, M = [...W.map((w, i) => [w[1], i]), [Q.x, -1]].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), done = new Set();
    frame(0, `這幾個字在${ONE() ? "原句" : "經文"}裡是什麼意思？先點字，再點意思。`, `<p class="vv kai"></p><div class="pair"><div class="dw">${W.map((w, i) => `<button data-w="${i}">${esc(w[0])}</button>`).join("")}</div><div class="dm">${M.map(([t, i]) => `<button data-m="${i}">${esc(t)}</button>`).join("")}</div></div>`);
    const sel = i => { k = i; $$("[data-w]", box).forEach((b, j) => b.setAttribute("aria-pressed", j === i)); const h = W[i]?.[2]; $(".vv", box).innerHTML = v().r.map(l => `<span>${h ? esc(l).split(h).join(`<mark>${h}</mark>`) : esc(l)}</span>`).join(""); }; sel(0);
    $$("[data-w]", box).forEach((b, i) => b.onclick = () => { Snd.on(); Snd.pop(); sel(i); });
    $$("[data-m]", box).forEach(b => b.onclick = () => {
      Snd.on(); const m = +b.dataset.m, w = W[k]; if (m !== k) { E[0]++; const z = m < 0 && k === Q.xi; if (z) hit = true; wrong("w" + k, z ? Q.xy : `把「${esc(b.textContent)}」放回${ONE() ? "原句" : "經文"}唸唸看，說不通。`, `子蘇的白話：${esc(v().b)}`, ".vv"); return; }
      const j = $(`[data-w="${k}"]`, box); j.innerHTML = `${esc(w[0])}<i>${esc(w[1])}</i>`; j.disabled = true; j.classList.add("ok"); b.classList.add("gone"); b.disabled = true; done.add(k); Snd.tone(523 + done.size * 90, .35, .12, "triangle"); say("");
      const nx = W.findIndex((_, i) => !done.has(i)); if (nx >= 0) { sel(nx); $(`[data-w="${nx}"]`, box).focus({ preventScroll: true }); return; }
      sel(-1); open(1); say(`四個字都認出來了，第一道門開了。${hit ? "" : `<br>多出來的是「${esc(Q.x)}」。${Q.xy}`}`, "yes"); $$("[data-m]", box).forEach(x => x.disabled = true); B({ t: "進第二關", c: "lamp", f: () => pickOne(1) }); $(".bt .b", box).focus({ preventScroll: true });
    });
  };
  /* 第二、三關 */
  const pickOne = n => {
    const q = Q.c[n - 1]; frame(n, "", `<div class="mat">${q.m.map(([k, t]) => { const [a, s] = t.split("<br>"); return `<p>${k ? `<b>${k}</b>` : ""}<span class="kai">${a}</span>${s ? `<small>${s}</small>` : ""}</p>`; }).join("")}${q.nt ? `<p class="nt">注釋　${q.nt}</p>` : ""}</div><p class="q">${q.q}</p><div class="op">${q.o.map((x, i) => `<button data-o="${i}"><b>${CN4[i]}</b><span>${x}</span></button>`).join("")}</div>`); top();
    if (q.use) B({ t: "給我提示", f: () => { say(q.use.replace("」：", "」"), ""); B(); } });
    $$("[data-o]", box).forEach((b, i) => b.onclick = () => {
      Snd.on(); if (i !== q.a) { E[n]++; b.disabled = true; b.classList.add("no"); wrong("c" + n, `（${CN4[i]}）${q.w[i]}`, q.use ? q.use.replace("」：", "」") : "", ".mat"); return; }
      $$("[data-o]", box).forEach(x => x.disabled = true); b.classList.add("ok"); open(n + 1); say(q.w[i], "yes"); if (n === 1) B({ t: "進第三關", c: "lamp", f: () => pickOne(2) }); else end(); $(".bt .b", box)?.focus({ preventScroll: true });
    });
  };
  const after = () => B(...(ONE() && Tree.star(SN) ? deep() : []), Tree.star(SN) ? null : { t: "走星光大道", c: "lamp", f: () => star(SN, first()) }, Tree.star(SN) ? { t: "再走一次星光大道", f: () => star(SN, first()) } : null, { t: "再闖一次", f: () => gate(true) }, Tree.star(SN) && SN < D.verses.length ? { t: `玩${NAME(SN + 1)}`, c: "lamp", href: url(SN + 1) } : null);
  const end = async () => {
    const w = E[0] + E[1] + E[2]; if (!Tree.G[SN]) { const r = await Tree.put("gt" + SN, Tree.G[SN] = { at: Date.now(), t: (w ? `闖過三關，中間選錯 ${w} 次` : "闖過三關，一次都沒選錯") + (pay && Tree.left(SN) < Tree.base ? `，扣 ${Tree.base - Tree.left(SN)} 枚` : ""), e: E }); if (!r.ok) { delete Tree.G[SN]; if (u.alive()) { say(`${Q.c[1].w[Q.c[1].a]}<br>${errText(r)}`, "yes"); B({ t: "再存一次", c: "lamp", f: end }); } return; } }
    nav(); if (!u.alive()) return; say(`${Q.c[1].w[Q.c[1].a]}<br><b>三道門都開了！</b>${w ? "" : "你一次都沒選錯。"}${pay ? `過關獎金 ${Tree.left(SN)} 枚，放進你的錢袋了。` : ""}${!who() ? "登入以後再闖，就有金幣。" : ""}`, "yes"); after(); $(".bt .b", box)?.focus({ preventScroll: true });
  };
  if (old && !again) { box.innerHTML = `<p class="sy" role="status">${NAME(SN)}的三道門，你都打開了。</p>`; box.append(bt); after(); } else one();
}

/* 三道門還沒亮：先玩一玩，再答一題 */
function gateWait() {
  const p = Tree.played(SN), u = board(null, u => gateScene(u, { n: 0 }), P => P ? 250 : 262); u.say(p ? "三道門就在前面。先到「問一問」答一題，門才會讓你進去。" : "三道門就在前面。先玩一玩，再答一題，門才會讓你進去。"); u.btn(p ? { t: "去答一題", c: "lamp", f: () => go(3) } : { t: "先玩一玩", c: "lamp", f: () => go(1) });
}
