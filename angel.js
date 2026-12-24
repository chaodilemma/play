/* 小天使與小主人：我的信（當小主人）、當小天使（寫信、夜裡送信）、猜小天使。誰照顧誰，網站只告訴你自己照顧誰 */
const gs = $(".gs"), cv = $("canvas"), c = cv.getContext("2d"), af = $("#af"), sy = $(".gc .sy"), bt = $(".gc .bt"), N7 = "一二三四五六七八九十";
let A = null, S = null, R = null, tab = 1, CI = 0, peek = false, SC = null, W = 960, H = 430, P = false, last = 0, T = 0;
const say = x => { sy.innerHTML = x; }, mdd = d => `${+d.slice(5, 7)} 月 ${+d.slice(8)} 日`, addD = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), care = () => R.care[CI] || null;
const btn = (...B) => bt.replaceChildren(...B.filter(Boolean).map(b => { const e = document.createElement(b.href ? "a" : "button"); e.className = "b " + (b.c || "line"); e.textContent = b.t; if (b.href) e.href = b.href; else e.onclick = () => { Snd.on(); b.f(); }; return e; }));
const DK = () => `angel-${scope()}-${R.id}-${care()?.aid}`, bad = r => { if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); return ({ angel: "小主人換了，請重新整理網頁。", over: "這一輪已經揭曉了。", clue: "今天的第一封，要附一條線索。", many: "今天寫了很多封了，明天再寫。", self: "寫到自己的名字了，小主人一看就知道，換一句吧。", early: "還沒到揭曉的時候。", short: "再多寫一點，然後再送。" })[r.err] || errText(r); };
/* ── 畫面 ── */
["night.webp", "win0.webp", "win1.webp", "mu1.png", "mu2.png"].forEach(pic);
function size() { P = matchMedia("(max-width:640px)").matches; W = P ? 640 : 960; H = P ? 520 : 430; const r = Math.min(2.5, devicePixelRatio || 1), w = cv.clientWidth || 600; cv.width = Math.round(w * r); cv.style.aspectRatio = `${W}/${H}`; cv.height = Math.round(w * r * H / W); }
addEventListener("resize", size);
/* 小沐天使：翅膀、光圈 */
function angel(x, y, h, o = {}) {
  const m = pic(o.back ? "mu2.png" : "mu1.png"); if (!rdy(m)) return; const w = h * m.naturalWidth / m.naturalHeight, f = calm ? .1 : Math.sin(T * (o.fast ? 13 : 5)) * .28; c.save(); c.translate(x, y); c.rotate(o.r || 0);
  [-1, 1].forEach(d => { c.save(); c.translate(d * w * .3, -h * .42); c.scale(d, 1); c.rotate(-.35 - f); [[.44, .15, -.38, "#FFFFFF"], [.38, .13, -.02, "#F2F6FF"], [.29, .11, .34, "#E3ECFB"]].forEach(([l, b, a, q]) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * l * .5, -h * b * 1.5, h * l, -h * b * .3); c.quadraticCurveTo(h * l * .6, h * b * .9, 0, h * b * .5); c.closePath(); c.fillStyle = q; c.fill(); c.strokeStyle = "rgba(96,120,160,.55)"; c.lineWidth = 1.6; c.stroke(); c.restore(); }); c.restore(); });
  c.drawImage(m, -w / 2, -h, w, h); c.strokeStyle = "#FFE07A"; c.lineWidth = h * .035; c.beginPath(); c.ellipse(0, -h * 1.07, h * .16, h * .045, 0, 0, 7); c.stroke(); if (o.mail) letter(w * .42, -h * .3, h * .3); c.restore();
}
function letter(x, y, w) { c.save(); c.translate(x, y); c.fillStyle = "#FFF9EA"; c.strokeStyle = "#B98F4A"; c.lineWidth = 1.8; c.beginPath(); c.roundRect(-w / 2, -w * .33, w, w * .66, 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-w / 2, -w * .33); c.lineTo(0, w * .06); c.lineTo(w / 2, -w * .33); c.stroke(); circ(c, 0, w * .05, w * .1, "#B23A2A"); c.restore(); }
/* 一面牆、圓窗、簷下的燈籠。L＝每一天有沒有亮，v＝窗裡多亮 */
function house(x, r, v, L, mail) {
  const top = H * .19, a = x - r * 1.75, b = x + r * 1.75, g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, "#3C4A68"); g.addColorStop(1, "#2A3750"); c.fillStyle = g; c.fillRect(a, top, b - a, H - top); c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 2; for (let y = top + 34; y < H; y += 34) { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); }
  c.fillStyle = "#1B2438"; c.beginPath(); c.moveTo(a - 30, top + 12); c.quadraticCurveTo(x, top - 14, b + 30, top + 12); c.lineTo(b - 6, top - H * .15); c.lineTo(a + 6, top - H * .15); c.fill(); c.strokeStyle = "#33415F"; c.lineWidth = 5; for (let i = 0; i <= 12; i++) { const k = i / 12; c.beginPath(); c.moveTo(mix(a + 6, b - 6, k), top - H * .15); c.lineTo(mix(a - 24, b + 24, k), top + 7); c.stroke(); }
  const y = top + (H - top) * .53; if (v) { const q = c.createRadialGradient(x, y, r * .7, x, y, r * 2.3); q.addColorStop(0, `rgba(255,214,130,${.42 * v})`); q.addColorStop(1, "rgba(255,214,130,0)"); c.fillStyle = q; c.fillRect(a - 60, 0, b - a + 120, H); }
  circ(c, x, y, r + 13, "#5E3B1E"); circ(c, x, y, r + 8, "#8B5A32"); const w0 = pic("win0.webp"), w1 = pic("win1.webp"); if (rdy(w0)) c.drawImage(w0, x - r, y - r, r * 2, r * 2); if (v && rdy(w1)) { c.globalAlpha = v; c.drawImage(w1, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  c.strokeStyle = "#8B5A32"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, 7); c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); c.fillStyle = "#8B5A32"; c.fillRect(x - r * 1.15, y + r + 6, r * 2.3, 13);
  for (let i = 0; i < mail; i++) letter(x - r * .8 + (i % 6) * r * .32, y + r - 6 - (i > 5 ? 14 : 0), r * .34);
  if (L) { const n = L.length, sp = (b - a - 26) / n; c.strokeStyle = "#8B6B3A"; c.lineWidth = 2; L.forEach((k, i) => { const X = a + 13 + sp * (i + .5), sw = calm ? 0 : Math.sin(T * 1.5 + i) * 2.5, Y = top + 34, q = Math.min(13, sp * .36); c.beginPath(); c.moveTo(X, top + 8); c.lineTo(X + sw, Y - q); c.stroke(); if (k) { const z = c.createRadialGradient(X + sw, Y, 2, X + sw, Y, q * 3); z.addColorStop(0, "rgba(255,206,110,.75)"); z.addColorStop(1, "rgba(255,206,110,0)"); c.fillStyle = z; c.fillRect(X - q * 3, Y - q * 3, q * 6, q * 6); } oval(c, X + sw, Y, q, q * 1.12, 0, k ? "#E8552F" : "#46536E"); oval(c, X + sw, Y, q * .52, q * 1.12, 0, k ? "#FF9A5A" : "#53617E"); c.fillStyle = k ? "#F6C843" : "#6B7892"; c.fillRect(X + sw - q * .5, Y - q * 1.25, q, 4); c.fillRect(X + sw - q * .5, Y + q * 1.05, q, 4); }); }
  return y;
}
const bg = () => cover(c, pic("night.webp"), 0, 0, W, H, .5, .3), days = L => Array.from({ length: R.days > 14 ? 14 : R.days }, (_, i) => L.some(m => m.ok !== 0 && m.ok !== -1 && m.d === addD(R.start, i)));
const homeScene = () => ({ draw() { const L = R.box, x = W * (P ? .6 : .66); bg(); house(x, H * (P ? .25 : .27), L.some(m => !m.open) ? 1 : .55, days(L), L.filter(m => !m.open).length); if (L.length) { const y = H * .5 + (calm ? 0 : Math.sin(T * 1.6) * 12); angel(W * (P ? .14 : .2), y, H * .26, { r: .06 }); } } });
const careScene = () => ({ draw() { const L = care().sent.filter(m => m.ok === 1); bg(); house(W * (P ? .6 : .66), H * (P ? .25 : .27), .55, days(L), 0); angel(W * (P ? .15 : .22), H * .72 + (calm ? 0 : Math.sin(T * 2) * 10), H * .34, { mail: true }); } });
/* 夜裡送信：按住就飛，窗亮了要放開、躲進雲裡 */
function flyScene(done) {
  let x = W * .1, v = 0, k = 0, lit = false, n = 1.8, warn = 0, hold = false, got = 0, back = 0; const X1 = W * (P ? .67 : .72), end = X1 - H * .42;
  const off = () => { hold = false; }, on = () => { if (got) return; Snd.on(); if (lit) return say("窗還亮著，先躲好。"); hold = true; say("飛！窗一亮就放開。"); };
  return { on, off, draw(dt) {
    if (!got) { n -= dt; warn = !lit && n < .55 ? 1 : 0; if (n < 0) { lit = !lit; n = lit ? rand(1, 1.9) : rand(1.5, 3); if (lit) Snd.tone(520, .12, .05); } if (lit && hold && n < 9) { hold = false; back = .5; Snd.thud(); say("窗亮了，差點被看見！往後退一點，再來。"); } if (back > 0) { back -= dt; x = Math.max(W * .1, x - dt * W * .22); } else if (hold) x += dt * W * .115; if (x >= end) { got = .01; hold = false; Snd.chime(); say("送到了！"); } } else { got += dt; if (got > 1.6 && done) { const f = done; done = null; f(); } }
    v += ((lit ? 1 : warn ? (Math.sin(T * 40) > 0 ? .35 : .1) : 0) - v) * Math.min(1, dt * 12); bg(); const r = H * (P ? .22 : .25), hy = house(X1, r, got ? .5 : v, null, got > .5 ? 1 : 0); if (v > .5 && !got) { c.fillStyle = `rgba(255,232,170,${.15 * v})`; c.beginPath(); c.moveTo(X1 - r * .8, hy - r * .6); c.lineTo(0, H * .1); c.lineTo(0, H); c.lineTo(X1 - r * .8, hy + r * .6); c.fill(); }
    k += ((hold || got || back > 0 ? 0 : 1) - k) * Math.min(1, dt * 9); const y = H * .62 + (calm ? 0 : Math.sin(T * (hold ? 6 : 2)) * 8), ax = got ? mix(x, x - W * .12, ez(clamp(got - .6, 0, 1))) : x; angel(ax, y, H * .27, { fast: hold, mail: got < .5, r: hold ? .16 : 0 }); if (k > .02) { c.globalAlpha = k; [[-54, -6, 40], [48, -2, 42], [-6, 14, 50], [-26, -42, 36], [26, -46, 38], [0, -80, 30]].forEach(([a, b, q]) => circ(c, x + a, y - 30 + b, q * (.6 + .4 * k), "#DCE7F5")); [[-40, 8, 26], [34, 10, 28], [-4, -40, 30]].forEach(([a, b, q]) => circ(c, x + a, y - 30 + b, q, "#EEF4FC")); c.globalAlpha = 1; }
  } };
}
/* 揭曉：燈一盞一盞亮，名字落下來 */
function showScene(E) {
  let t = calm ? 9 : 0, rung = 0; const n = Math.min(R.days, 14), conf = Array.from({ length: calm ? 0 : 90 }, (_, i) => ({ x: rand(0, W), y: rand(-H, 0), v: rand(70, 150), a: rand(0, 6), k: i })); Snd.open(); if (!calm) Snd.roll(1.6);
  return { end: () => Snd.stop(), draw(dt) {
    t += dt; bg(); c.fillStyle = "rgba(8,16,34,.45)"; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) if (t > .2 + i * .18) { const x = W * (i + .5) / n, y = 36 + Math.sin(i * 1.3) * 10; const z = c.createRadialGradient(x, y, 2, x, y, 46); z.addColorStop(0, "rgba(255,206,110,.8)"); z.addColorStop(1, "rgba(255,206,110,0)"); c.fillStyle = z; c.fillRect(x - 46, y - 46, 92, 92); oval(c, x, y, 13, 15, 0, "#E8552F"); }
    if (t > 1.7) { if (!rung) { rung = 1; Snd.horn([[523, .15], [659, .15], [784, .15], [1047, .75]]); setTimeout(() => Snd.a && Snd.bus && Snd.clap(3.4), 700); } const k = ez(clamp((t - 1.7) / .6, 0, 1)); angel(W * (P ? .5 : .24), H * (P ? .97 : .9), H * (P ? .4 : .56) * k); c.textAlign = "center"; const X = P ? W / 2 : W * .63; c.globalAlpha = k; c.fillStyle = "#fff"; c.font = `400 ${P ? 28 : 30}px Huninn,"Noto Sans TC",sans-serif`; c.fillText("你的小天使是", X, H * (P ? .26 : .42)); c.fillStyle = "#FFE07A"; c.font = `400 ${(P ? 74 : 92) * (E.name.length > 5 ? .62 : 1)}px Huninn,"Noto Sans TC",sans-serif`; c.fillText(E.name, X, H * (P ? .43 : .66)); c.globalAlpha = 1; conf.forEach(f => { f.y += f.v * dt; f.a += dt * 4; if (f.y > H) return; c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = ["#F6C843", "#E2532F", "#7FE0FF", "#A8D86A", "#F7B6C9"][f.k % 5]; c.fillRect(-5, -3, 10, 6); c.restore(); }); }
  } };
}
const scene = s => { SC?.end?.(); SC = s; gs.classList.toggle("fly", !!s.on); };
function loop(n) { const dt = Math.min(.04, (n - last) / 1000 || .016); last = n; T += dt; if (SC && cv.width) { c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); SC.draw(dt); } requestAnimationFrame(loop); }
cv.onpointerdown = e => { if (SC?.on) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } SC.on(); } }; ["pointerup", "pointercancel", "lostpointercapture"].forEach(k => cv.addEventListener(k, () => SC?.off?.())); addEventListener("blur", () => SC?.off?.());
/* ── 頁籤 ── */
function nav() {
  const n = R.box.filter(m => !m.open).length, L = [[1, `我的信${n ? `（${n}）` : ""}`], [2, "當小天使"], ...(R.ph === "guess" || R.end ? [[3, R.end ? "揭曉" : "猜小天使"]] : [])]; $(".gn").innerHTML = L.map(([k, t]) => `<button data-g="${k}" aria-current="${k === tab}">${t}</button>`).join(""); $$("[data-g]").forEach(b => b.onclick = () => { Snd.on(); go(+b.dataset.g); });
}
function go(n) { tab = n; nav(); [mine, give, guess][n - 1](); }
const pickRound = () => A.rounds.length > 1 ? `<div class="pick2">${A.rounds.map((r, i) => `<button class="b s ${r === R ? "" : "line"}" data-r="${i}">${esc(r.name)}</button>`).join("")}</div>` : "";
const bindRound = () => $$("[data-r]", af).forEach(b => b.onclick = () => { R = A.rounds[+b.dataset.r]; CI = 0; peek = false; go(R.ph === "guess" ? 3 : 1); });
const left = () => R.day < 1 ? `${mdd(R.start)}開始` : R.ph === "guess" ? "揭曉的時候到了" : R.day === R.days ? "今天晚上七點揭曉" : `第 ${R.day} 天，再 ${R.days - R.day} 天揭曉`;
/* 我的信 */
function mine() {
  scene(homeScene()); const n = R.box.filter(m => !m.open).length, C = R.box.filter(m => m.open && m.clue);
  say(R.day < 1 ? `${mdd(R.start)}開始，有一位小天使會暗中照顧你。` : n ? `窗台上有 <b>${n}</b> 封信還沒拆。補上缺的字，信就會打開。` : R.box.length ? `${left()}。線索收好，想想看是誰。` : `${left()}。你的小天使還在想要寫什麼，晚一點再來看。`); btn(R.ph === "guess" && !R.end ? { t: "猜小天使", c: "lamp", f: () => go(3) } : null, { t: "寫信給小主人", c: n || R.ph === "guess" ? "line" : "lamp", f: () => go(2) });
  af.innerHTML = `${pickRound()}${C.length ? `<section><h2>線索，${C.length} 條</h2><div class="card">${C.map(m => `<p class="clue">${esc(m.clue)}</p>`).join("")}</div></section>` : ""}<section><h2>${R.box.length ? "收到的信" : "信會放在這裡"}</h2>${R.box.length ? `<div class="env">${R.box.slice().reverse().map(m => `<div data-m="${m.id}" class="${m.open ? "" : "shut"}"></div>`).join("")}</div>` : '<p class="mut">有新的信，窗就會亮，簷下多亮一盞燈籠。</p>'}</section>`; bindRound();
  $$("[data-m]", af).forEach(b => env(b, R.box.find(m => m.id === +b.dataset.m)));
}
function env(b, m) {
  if (m.open) { b.className = ""; b.innerHTML = `<small>${mdd(m.d)}</small>${m.clue ? `<p class="clue">${esc(m.clue)}</p>` : ""}<p>${esc(m.t).replace(/\n/g, "<br>")}</p><small>你的小天使</small>`; return; }
  const q = S.seal[m.id % S.seal.length], x = q.x.map((v, i) => [(m.id * 7 + i * 5) % 11, v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); b.innerHTML = `<small>${mdd(m.d)}，還沒拆</small><p class="kai">${esc(q.l).replace("＿", "（　）")}</p><div class="op3">${x.map(v => `<button>${v}</button>`).join("")}</div><small role="status"></small>`;
  $$("button", b).forEach(e => e.onclick = async () => { Snd.on(); const st = $("[role=status]", b); if (e.textContent !== q.a) { e.disabled = true; Snd.thud(); st.textContent = "經文用的不是這個字，再想想。"; return; } $$("button", b).forEach(z => z.disabled = true); const r = await api("/a/open", { ...auth(), id: m.id }); if (!r.ok) { $$("button", b).forEach(z => z.disabled = false); st.textContent = bad(r); return; } Snd.chime(); Object.assign(m, r.m); env(b, m); nav(); const n = R.box.filter(y => !y.open).length; say(n ? `信打開了。還有 <b>${n}</b> 封。` : m.clue ? "信打開了。線索記下來，想想看是誰。" : "信打開了。"); });
}
/* 當小天使 */
function give() {
  const K = care(); if (!K) { scene(homeScene()); say("這一輪你沒有小主人，好好收信就好。"); btn({ t: "看我的信", c: "lamp", f: () => go(1) }); af.innerHTML = pickRound(); bindRound(); return; }
  if (!peek) { scene({ draw() { bg(); angel(W / 2, H * .8, H * .5); } }); say("這一頁寫著你的小主人是誰，旁邊沒有人的時候再打開。"); btn({ t: "只有我，打開", c: "lamp", f: () => { peek = true; give(); } }); af.innerHTML = pickRound(); bindRound(); return; }
  scene(careScene()); const today = K.sent.filter(m => m.d === A.today && m.ok >= 0), firstOne = !today.some(m => m.clue), wait = R.day < 1;
  say(wait ? `你的小主人是 <b>${esc(K.name)}</b>，別說出去。${mdd(R.start)}開始寫信。` : K.done ? `${esc(K.name)}${K.done.right ? "猜到是你了！" : "沒有猜到是你。"}` : `你的小主人是 <b>${esc(K.name)}</b>，別說出去。${today.length ? `今天送了 ${today.length} 封，還想寫就再寫一封。` : "今天還沒送信。"}`); btn(K.done ? { t: "看我的信", f: () => go(1) } : null);
  const st = m => m.ok === 0 ? "等老師看過再送" : m.ok < 0 ? `老師請你改一改${m.note ? `：${esc(m.note)}` : ""}` : m.open ? "他拆開了" : "還沒拆";
  af.innerHTML = `${pickRound()}${R.care.length > 1 ? `<div class="pick2">${R.care.map((k, i) => `<button class="b s ${i === CI ? "" : "line"}" data-ci="${i}">${esc(k.name)}</button>`).join("")}</div>` : ""}${K.done?.thx ? `<section><h2>${esc(K.name)}寫給你的謝卡</h2><div class="card"><p style="font-size:20px;white-space:pre-wrap">${esc(K.done.thx)}</p></div></section>` : ""}<section id="fm"></section>${K.sent.length ? `<section><h2>送過的信，${K.sent.length} 封</h2><ul class="sent">${K.sent.slice().reverse().map(m => `<li><small>${mdd(m.d)}　${st(m)}</small>${m.clue ? `<p class="clue">${esc(m.clue)}</p>` : ""}<p>${esc(m.t).replace(/\n/g, "<br>")}</p>${m.task ? `<small>為他做的事：${esc(m.task)}</small>` : ""}</li>`).join("")}</ul></section>` : ""}`; bindRound(); $$("[data-ci]", af).forEach(b => b.onclick = () => { CI = +b.dataset.ci; give(); });
  if (!wait && !K.done) write($("#fm"), K, firstOne);
}
/* 句型變成可以填的句子：＿＿ 是空格，例句拿來當提示 */
function blanks(p) { const F = p.f.split(/(?:＿＿)/), re = new RegExp("^" + F.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$"), m = (p.e || "").match(re); return { F, h: m ? m.slice(1) : F.slice(1).map(() => "") }; }
function write(box, K, need) {
  let D = {}; try { D = JSON.parse(LS.get(DK()) || "{}"); } catch (e) { } const keepD = () => LS.set(DK(), JSON.stringify(D)); D.f ??= {};
  box.innerHTML = `<h2>寫一封信給${esc(K.name)}</h2><div class="step"><h3>一、今天為他做了什麼<span>${need ? "選一件，先去做，再回來寫" : "這一封可以不選"}</span></h3><div class="chs" id="tk">${S.tasks.map((t, i) => `<button aria-pressed="false" data-i="${i}">${t.v ? `<b>${esc(t.v)}</b>` : ""}${esc(t.t)}</button>`).join("")}<button aria-pressed="false" data-i="-1">我做了別的</button></div><input class="wd" id="to" maxlength="60" placeholder="我做了……" aria-label="我做了什麼" hidden></div>
<div class="step"><h3>二、留一條線索，讓他猜你是誰<span>${need ? "用文言寫，今天第一封要有" : "今天寫過了，這一封可以不寫"}</span></h3><div class="chs" id="pt">${S.pats.map((p, i) => `<button aria-pressed="false" data-i="${i}"><b>${esc(p.f)}</b><small>${esc(p.m)}</small></button>`).join("")}<button aria-pressed="false" data-i="-1">自己寫一句文言</button></div><div class="say2" id="sn"></div><p class="mut" id="eg"></p></div>
<div class="step"><h3>三、對他說一句話<span>他會看到，不會知道是你</span></h3><textarea rows="3" maxlength="200" id="tx" aria-label="對他說一句話" placeholder="今天看到你……"></textarea></div><p class="bad2" role="alert"></p><div class="btns"><button class="b lamp" id="go" style="min-height:54px;font-size:19px">${need ? "封好，夜裡送過去" : "封好，送出去"}</button></div>`;
  const er = $(".bad2", box), tk = i => { D.tk = i; $$("#tk button", box).forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === i)); $("#to", box).hidden = i !== -1; }, pt = i => { D.pt = i; $$("#pt button", box).forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === i)); const s = $("#sn", box), v = D.f[i] ||= []; if (i == null) { s.innerHTML = ""; return; } if (i < 0) { s.innerHTML = `<input class="wide" maxlength="38" aria-label="自己寫一句文言">`; $("#eg", box).textContent = "想不出來，就挑上面一個句型。"; } else { const { F, h } = blanks(S.pats[i]); s.innerHTML = F.map((x, k) => (k ? `<input maxlength="10" placeholder="${esc(h[k - 1])}" aria-label="第 ${k} 個空格">` : "") + (x ? `<span>${esc(x)}</span>` : "")).join("") + "<span>。</span>"; $("#eg", box).textContent = S.pats[i].e ? `例如：${S.pats[i].e}。` : ""; } $$("input", s).forEach((e, k) => { e.value = v[k] || ""; e.oninput = () => { v[k] = e.value; er.textContent = ""; keepD(); }; }); };
  $$("#tk button", box).forEach(b => b.onclick = () => { const i = +b.dataset.i; tk(D.tk === i ? null : i); er.textContent = ""; keepD(); if (D.tk === -1) $("#to", box).focus(); }); $$("#pt button", box).forEach(b => b.onclick = () => { const i = +b.dataset.i; pt(D.pt === i ? null : i); er.textContent = ""; keepD(); $("#sn input", box)?.focus({ preventScroll: true }); });
  const to = $("#to", box), tx = $("#tx", box); to.value = D.to || ""; tx.value = D.t || ""; to.oninput = () => { D.to = to.value; keepD(); er.textContent = ""; }; tx.oninput = () => { D.t = tx.value; keepD(); er.textContent = ""; }; tk(D.tk ?? null); pt(D.pt ?? null);
  $("#go", box).onclick = () => {
    Snd.on(); const i = $$("#sn input", box), v = i.map(e => e.value.trim()), task = D.tk == null ? "" : D.tk < 0 ? to.value.trim() : S.tasks[D.tk]?.t || "", stop = (x, e) => { er.textContent = x; e?.focus(); }; let clue = "";
    if (D.pt != null && v.some(Boolean)) { if (v.some(x => !x)) return stop("線索還有空格沒填。", i[v.findIndex(x => !x)]); clue = D.pt < 0 ? v[0] : blanks(S.pats[D.pt]).F.map((x, k) => (k ? v[k - 1] : "") + x).join(""); if (!/[。！？]$/.test(clue)) clue += "。"; }
    if (need && !task) return stop("先選一件今天為他做的事。", D.tk === -1 ? to : null); if (need && !clue) return stop("留一條線索，讓他猜你是誰。", i[0]); if (tx.value.trim().length < 2) return stop("對他說一句話，短短的就好。", tx);
    const o = { rid: R.id, aid: K.aid, clue, task, t: tx.value.trim() }; need ? fly(o) : send(o);
  };
}
function fly(o) {
  $(".gn").hidden = true; af.innerHTML = ""; const f = flyScene(() => send(o)); scene(f); say("按住「飛」往前送信。窗快亮的時候會先閃一下，亮了就放開，躲進雲裡。"); btn({ t: "按住，飛", c: "lamp big", f() { } }, { t: "跳過，直接送", f: () => send(o) }); const b = $(".b", bt); b.onclick = null; b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } f.on(); }; ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach(k => b.addEventListener(k, f.off)); b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) f.on(); } }; b.onkeyup = f.off; if (gs.getBoundingClientRect().top < 0 || P) gs.scrollIntoView({ block: "start" });
}
async function send(o) {
  say("送信中……"); btn(); const r = await api("/a/put", { ...auth(), ...o }); $(".gn").hidden = false; if (!r.ok) { const x = bad(r); give(); const e = $(".bad2", af); if (e) { e.textContent = x; e.scrollIntoView({ block: "center" }); } else if (x) alertBox(x); return; }
  LS.set(DK(), null); const id = R.id, was = CI; load(r); R = A.rounds.find(x => x.id === id) || A.rounds[0]; CI = was; nav(); give(); say(R.hold ? "封好了。老師看過，就會送到窗台上。" : `送到${esc(care()?.name || "")}的窗台了，今天的燈籠亮了。`); btn({ t: "看我的信", c: "lamp", f: () => go(1) }); gs.scrollIntoView({ block: "nearest" });
}
/* 猜、揭曉、謝卡 */
function guess() {
  if (R.end) return end(R.end, false); scene({ draw() { bg(); for (let i = 0; i < 3; i++) angel(W * (P ? .19 + i * .31 : .25 + i * .25), H * .78 + (calm ? 0 : Math.sin(T * 2 + i) * 9), H * (P ? .27 : .38)); } }); const C = R.box.filter(m => m.open && m.clue), n = R.box.filter(m => !m.open).length;
  say(n ? `還有 ${n} 封信沒拆，先拆完線索才齊。` : "線索都在下面。再讀一次，選一個人。只能猜一次！"); btn(n ? { t: "先去拆信", c: "lamp", f: () => go(1) } : null);
  af.innerHTML = `${pickRound()}<section><h2>線索，${C.length} 條</h2><div class="card">${C.map(m => `<p class="clue">${esc(m.clue)}</p>`).join("") || '<p class="mut">還沒有拆開的線索。</p>'}</div></section><section><h2>我猜是……</h2><div class="who">${R.who.map(x => `<button data-a="${x.aid}" aria-pressed="false">${esc(x.name)}</button>`).join("")}</div><p class="bad2" role="alert"></p><div class="btns"><button class="b lamp" id="gs">就是他，揭曉！</button></div></section>`; bindRound(); let k = null;
  $$("[data-a]", af).forEach(b => b.onclick = () => { Snd.on(); Snd.pop(); k = +b.dataset.a; $$("[data-a]", af).forEach(x => x.setAttribute("aria-pressed", x === b)); $(".bad2", af).textContent = ""; });
  $("#gs").onclick = async e => { if (k == null) return $(".bad2", af).textContent = "先選一個人。"; Snd.on(); e.target.disabled = true; const r = await api("/a/guess", { ...auth(), rid: R.id, aid: k }); if (!r.ok) { e.target.disabled = false; $(".bad2", af).textContent = bad(r); return; } const id = R.id; load(r); R = A.rounds.find(x => x.id === id); nav(); end(R.end, true); gs.scrollIntoView({ block: "start" }); };
}
function end(E, fresh) {
  if (fresh || !SC?.end) scene(showScene(E)); say(`${E.right ? "你猜對了！" : `你猜的是${esc(E.guess)}。`}你的小天使是 <b>${esc(E.name)}</b>${E.also.length ? `，前幾天是${E.also.map(esc).join("、")}` : ""}。${E.sub ? `${esc(E.me)}也幫忙寫了 ${E.sub} 封。` : ""}`); btn({ t: "再看一次", f: () => { scene(showScene(E)); } });
  af.innerHTML = `${pickRound()}${E.tasks.length ? `<section><h2>這幾天，他悄悄為你做了</h2><div class="card"><ul class="tk">${E.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></section>` : ""}<section><h2>${E.thx ? "你的謝卡" : `寫一張謝卡給${esc(E.name)}`}</h2>${E.thx ? `<div class="card"><p style="font-size:20px;white-space:pre-wrap">${esc(E.thx)}</p></div>` : '<div class="step"><textarea rows="3" maxlength="200" aria-label="謝卡" placeholder="謝謝你……"></textarea><p class="bad2" role="alert"></p><div class="btns"><button class="b lamp">送出謝卡</button></div></div>'}</section>`; bindRound();
  const b = $(".step .b", af); if (b) b.onclick = async () => { const t = $("textarea", af).value.trim(); if (t.length < 2) return $(".bad2", af).textContent = "寫一句再送。"; b.disabled = true; const r = await api("/a/thx", { ...auth(), rid: R.id, t }); if (!r.ok) { b.disabled = false; $(".bad2", af).textContent = bad(r); return; } Snd.on(); Snd.chime(); const id = R.id; load(r); R = A.rounds.find(x => x.id === id); end(R.end, false); say(`謝卡送給${esc(E.name)}了。`); };
}
function load(r) { gotCoin(r); A = r; if (r.set) S = { ...S, ...(r.set.pats?.length ? { pats: r.set.pats } : {}), ...(r.set.tasks?.length ? { tasks: r.set.tasks } : {}) }; }
(async () => {
  footer("信只有收到的人和管理員看得到"); beat(); const mu = $("#mu"), sm = () => { mu.textContent = Snd.mute ? "開音效" : "關音效"; mu.setAttribute("aria-pressed", Snd.mute); }; mu.onclick = () => { Snd.set(!Snd.mute); sm(); }; sm(); size(); scene({ draw() { bg(); angel(W / 2, H * .8, H * .5); } }); requestAnimationFrame(loop);
  if (who() === "t") { say("誰當誰的小天使，在老師後台安排。"); btn({ t: "去老師後台", c: "lamp", href: "teacher.html" }); return; } if (!who()) return location.replace("index.html");
  S = await getJSON("data/angel.json"); const r = await api("/a/get", auth()); if (!r.ok) { const x = r.err === "path" ? "這個遊戲還沒開始，請等老師通知。" : bad(r); if (x) say(x); btn({ t: "回首頁", href: "home.html" }); return; } load(r); $("img", $(".gc")).src = "img/mu1.png";
  if (!A.rounds.length) { say("現在沒有進行中的遊戲。老師把你加進來，這裡就會打開。"); btn({ t: "回首頁", c: "lamp", href: "home.html" }); return; }
  R = A.rounds.find(x => x.ph === "guess" && !x.end) || A.rounds.find(x => x.ph !== "guess") || A.rounds[0]; $("#ti").textContent = `小天使與小主人　${R.name}`; go(R.ph === "guess" && !R.end && !R.box.some(m => !m.open) ? 3 : 1);
})();
