/* 每天一則古文。兩種走法：先看動畫再答（小朋友）、直接讀原文（國中以上） */
const cd = { q: new URLSearchParams(location.search).get("d") }, slow = matchMedia("(prefers-reduced-motion:reduce)").matches;
(async () => {
  const Y = await daily(), now = Y.at(Y.n), want = Y.L.find(x => x.id === cd.q) || now, isT = want.id === now.id; let ix = Y.n; while (ix > 0 && Y.at(ix).id !== want.id) ix--; const hit = Y.at(ix).id === want.id, X = hit ? Y.at(ix) : want, dd = isT ? Y.today : hit ? Y.date(ix) : "", main = $("#main"); document.title = `${X.t}｜每天一則古文`;
  header([["index.html", "大門"], ...(who() ? [["home.html", "首頁"]] : []), ["#old", "補看"]].filter(x => x[0] !== "#old" || Y.n)); if (who() === "s" && LS.get("coin") != null) purse(+LS.get("coin")); backBar(); footer("每天一則古文"); beat();
  const old = Y.n ? `<section class="w dp mo" id="old"><h2>前幾天的古文</h2><p class="mut">錯過的都可以補看；金幣只有當天那一則有。</p><div class="ol">${[...Array(Math.min(Y.n, Y.L.length)).keys()].map(i => Y.n - i - (isT ? 1 : 0)).filter(i => i >= 0 && Y.at(i).id !== X.id && (!Y.at(i).sun || i === Y.n)).map(i => `<a href="daily.html${i === Y.n ? "" : "?d=" + Y.at(i).id}"><span>${i === Y.n ? "今天" : mdw(Y.date(i))}</span><b>${esc(Y.at(i).t)}</b></a>`).join("")}</div></section>` : "";
  /* 做完了：記在這台裝置（星期日要用），登入的再記進帳號。只有當天那一則有金幣 */
  const pay = async (miss, nm) => {
    if (isT) LS.set("dy-" + scope() + "-" + Y.today, "1"); const k = "dm-" + scope(), m = JSON.parse(LS.get(k) || "{}"); m[X.id] = [Y.today, miss || m[X.id]?.[0] >= thisWeek() && m[X.id][1] ? 1 : 0]; LS.set(k, JSON.stringify(Object.fromEntries(Object.entries(m).slice(-60))));
    if (who() !== "s") return who() ? "老師的帳號不發金幣。" : isT ? "登入以後，當天做完有 5 枚金幣。" : "";
    const r = await api("/d/put", { ...auth(), id: X.id, d: dd || Y.date(0), miss: miss ? 1 : 0 }); if (r.err === "kick" || r.err === "idle") return "登入時間到了，重新登入以後再做一次，就有金幣。";
    if (!r.ok) return "金幣沒有存到，等一下再做一次。"; if (nm) r.coin?.forEach(c => c.why = nm); gotCoin(r); return r.coin?.length ? Y.next : isT ? "今天的金幣已經拿過了，" + Y.next : "這一則是補看，不發金幣。";
  }, js = u => new Promise((f, e) => { const s = document.createElement("script"); s.src = u; s.onload = f; s.onerror = e; document.body.append(s); });
  if (X.sat || X.sun || /^sat|^zailian$/.test(X.id)) { await js("week.js"); return WEEK({ Y, X, dd, isT, main, old, pay, js }); }
  const D = await getJSON(`data/d/${X.id}.json`); await js(`t/${D.id}.js`);
  main.innerHTML = `<section class="w dp"><div class="dt"><h1>${esc(D.t)}</h1><span class="mut">${dd ? mdw(dd) + "，" : ""}選自${esc(D.src)}</span></div>
<div class="tn"><div class="sc"><div class="go"><button class="b lamp" data-g="a">先看動畫再答<small>小朋友從這裡開始</small></button><button class="b wh" data-g="r">直接讀原文<small>國中、高中和大人</small></button></div></div><div class="pg"><i></i></div><div class="cp" aria-live="off"><div><p>點一個按鈕開始。</p></div></div></div>
<div class="dc" hidden><button class="b line" data-c="pp">暫停</button><button class="b line" data-c="re">從頭再看</button><button class="b line" data-c="sk">跳到題目</button></div><div id="af"></div></section>
${old}`;
  const sc = $(".sc"), cp = $(".cp"), bar = $(".pg i"), draw = TOON(sc, D.id), au = new Audio(); au.preload = "auto"; let ac, m = 0;
  /* 播放：原文一段一段唸，字跟著亮；唸完小沐用白話再說一遍 */
  const L = [...D.seg.map((s, i) => ({ s: i, w: s.w, x: s.x, tm: s.tm, ev: s.ev, f: `a/${D.id}_w${i}.mp3`, wy: 1 })), ...D.bai.map((b, i) => ({ s: b.s, w: "小沐", x: b.x, ev: b.ev, f: `a/${D.id}_b${i}.mp3` }))], N = D.seg.length;
  let i = -1, p = 0, on = false, gap = 0, T = 0, last = 0, k = 0, tk = 0, ended = false, dur = 1;
  const name = w => w === "子蘇" ? "" : w, len = l => l.x.length * (l.wy ? .42 : .24) + .5;
  const show = l => { cp.className = "cp" + (l.wy ? "" : " bb"); cp.innerHTML = l.wy ? `<div><span class="nm">${esc(name(l.w))}</span><p>${[...l.x].map(c => `<i>${esc(c)}</i>`).join("")}</p></div>` : `<img src="img/mu1.png" alt="小沐"><div><p>${esc(l.x)}</p></div>`; };
  /* 音效：用程式合成，比人聲輕 */
  const wire = () => { try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch (e) { } };
  const tone = (f, d, v, ty = "sine", f2 = f, at = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = ty; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
  const FX = { thud: () => tone(130, .22, .12, "sine", 55), ding: () => { tone(1568, .5, .035); tone(2350, .4, .02, "sine", 2350, .03); }, pop: () => tone(330, .13, .06, "sine", 760), rattle: () => [0, .09, .18, .3, .39].forEach((a, n) => tone(n % 2 ? 240 : 190, .06, .05, "triangle", 120, a)), chime: () => [784, 988, 1319].forEach((f, n) => tone(f, .7, .035, "sine", f, n * .12)) };
  const CUE = TOON.cue(D.id); let pk = 0;
  const go = n => { i = n; p = 0; gap = 0; if (n >= L.length) { on = false; ended = true; i = L.length - 1; p = 1; bar.style.width = "100%"; $("[data-c=pp]").hidden = true; return after(true); } show(L[n]); dur = len(L[n]); if (D.snd) { au.src = L[n].f; au.play().catch(() => { }); } };
  const play = v => { on = v; $("[data-c=pp]").textContent = v ? "暫停" : "繼續"; if (!D.snd) return; if (v) { ac?.resume(); if (!gap) au.play().catch(() => { }); } else au.pause(); };
  const start = () => { ended = false; $(".go").hidden = true; $(".dc").hidden = false; $("[data-c=pp]").hidden = false; wire(); go(0); play(true); if (innerHeight < 800) $(".tn").scrollIntoView({ block: "start" }); };
  /* 現在唸到第幾個字（標點跟著前一個字亮） */
  const at = l => { const t = au.ended || p >= 1 ? 1e9 : au.currentTime; let n = l.tm.findIndex(x => x > t); if (n < 0) return t > l.tm.at(-1) + .5 ? 1e9 : (n = l.tm.length, pos(l, n - 1)); return n ? pos(l, n - 1) : -1; }, pos = (l, n) => { let c = -1; for (let j = 0; j < l.x.length; j++) if (/[\u4e00-\u9fff]/.test(l.x[j]) && ++c === n) return j; };
  const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1e3 || 0); last = now; if (on || !slow) T += dt;
    let sp = ""; if (on && i >= 0) {
      const l = L[i];
      if (gap) { gap -= dt; if (gap <= 0) go(i + 1); }
      else if (D.snd) { if (au.duration) { dur = au.duration; p = au.currentTime / dur; } if (au.ended) { p = 1; gap = l.wy && i === N - 1 ? 1.2 : .45; } else if (!au.paused) sp = l.s < 0 ? "" : D.seg[l.s].w; }
      else { p += dt / dur; sp = l.s < 0 ? "" : D.seg[l.s].w; if (p >= 1) { p = 1; gap = i === N - 1 ? 1.2 : .45; } }
      if (i < L.length) { const c = $$("p i", cp), a = l.tm && D.snd ? at(l) : Math.floor(p * 1.04 * c.length); c.forEach((e, j) => e.className = j < a ? "l" : j === a ? "n" : ""); bar.style.width = (i + p) / L.length * 100 + "%"; }
    }
    let v = 0; if (sp) { const e = L[i].ev, t = au.currentTime; v = D.snd && e ? (e[Math.min(e.length - 1, Math.floor(t * 15))] || 0) / 9 : Math.abs(Math.sin(T * 9)) * .9; } m += (v - m) * Math.min(1, dt * 24);
    /* 白話那一輪：這一句說的是第 s 段到下一句之前，動畫跟著走完 */
    if (i >= 0) { const l = L[i]; if (l.wy) tk = l.s + Math.min(.999, p); else { const nx = L[i + 1], e = nx ? nx.s : N, s = Math.max(0, l.s); tk = l.s < 0 ? 0 : p < .92 ? s + p / .92 * .999 : Math.min(e - .001, s + .999); if (sp && l.s < 0) sp = ""; } k = tk; if (on) for (const [c, f] of CUE) if (pk < c && k >= c && k - pk < 2) FX[f](); pk = k; }
    draw(k, T, m, sp);
  };
  requestAnimationFrame(frame); document.addEventListener("visibilitychange", () => document.hidden && on && play(false));
  $$("[data-g]").forEach(b => b.onclick = () => { if (b.dataset.g === "a") return start(); $(".go").innerHTML = '<button class="b lamp" data-g="a">看動畫</button>'; $("[data-g]").onclick = start; cp.innerHTML = "<div><p>讀完原文，答完再看動畫。</p></div>"; after(false); });
  $("[data-c=pp]").onclick = () => play(!on); $("[data-c=re]").onclick = () => { au.pause(); start(); if (innerHeight >= 800) $(".tn").scrollIntoView({ block: "center" }); }; $("[data-c=sk]").onclick = () => { play(false); after(true); };
  /* 原文、注釋、題目、解析。看過動畫的，注釋先打開；直接讀的，答完才給白話 */
  function after(seen) {
    const af = $("#af"); if (af.innerHTML) return af.scrollIntoView({ block: "start" });
    let h = "", V = D.seg.map(s => s.w), r = D.txt || (V.every(w => w !== "子蘇" && w === V[0]) ? D.seg.map(s => s.x).join("") : D.seg.map((s, i) => s.w === "子蘇" ? s.x : (V[i - 1] === s.w ? "" : "「") + s.x + (V[i + 1] === s.w ? "" : "」")).join("")), used = new Set(); while (r) { const n = D.note.filter(n => r.startsWith(n.w) && !used.has(n.w)).sort((a, b) => b.w.length - a.w.length)[0]; if (n) { used.add(n.w); const pc = (r.slice(n.w.length).match(/^[，。？！：；、」』》〉]+/) || [""])[0], bt = `<button data-n="${D.note.indexOf(n)}">${n.w}</button>`; h += pc ? `<span style="white-space:nowrap">${bt}${pc}</span>` : bt; r = r.slice(n.w.length + pc.length); } else { h += r[0]; r = r.slice(1); } }
    const nt = n => `<b>${n.w}</b><span>${n.y}</span>${esc(n.m)}`;
    af.innerHTML = `<div class="card or"><h2>原文</h2><p class="kai">${h}</p><div class="nb" aria-live="polite">點一點有虛線的字，看它的意思。</div><details ${seen ? "open" : ""}><summary>全部注釋</summary><ul class="nl">${D.note.map(n => `<li><b>${n.w}</b><span>${n.y}</span><i style="font-style:normal">${esc(n.m)}</i></li>`).join("")}</ul></details></div>
<div class="card dq"><h2>${esc(D.q.q)}</h2><div class="op">${D.q.o.map((o, j) => `<div><button data-o="${j}"><b>${"甲乙丙丁"[j]}</b><span>${esc(o)}</span></button></div>`).join("")}</div><p class="msg" role="status"></p></div><div class="card wy" id="wy" ${seen ? "" : "hidden"}><h2>白話</h2><p>${D.bai.map(b => esc(b.x)).join("")}</p></div>`;
    $$("[data-n]", af).forEach(b => b.onclick = () => { $$("[data-n]", af).forEach(x => x.classList.toggle("on", x === b)); $(".nb", af).innerHTML = nt(D.note[b.dataset.n]); });
    let miss = 0; const why = j => { const d = $(`[data-o="${j}"]`).parentNode; if (!$("p", d)) d.insertAdjacentHTML("beforeend", `<p>${esc(D.q.x[j])}</p>`); return d; };
    $$("[data-o]", af).forEach(b => b.onclick = () => { const j = +b.dataset.o; if (j !== D.q.a) { miss++; why(j).className = "x"; b.disabled = true; $(".dq .msg").textContent = "這個不對。看看下面的說明，再選一次。"; return; } D.q.o.forEach((_, n) => { why(n).className = n === j ? "y" : $(`[data-o="${n}"]`).parentNode.className; $(`[data-o="${n}"]`).disabled = true; }); $(".dq .msg").textContent = miss ? "找到了！每個選項的說明都打開了，再看一遍。" : "一次就答對！每個選項的說明都打開了。"; $("#wy").hidden = false; fin(miss); });
    MARK.on(af, "day:" + D.id, `每天一則古文　${D.t}`); af.scrollIntoView({ block: "start" });
  }
  async function fin(miss) { const t = await pay(miss); if (t) $(".dq .msg").insertAdjacentHTML("afterend", `<p class="mut" style="margin-top:4px">${t}</p>`); }
  window.DY = { id: D.id, go: (n, q) => { $(".go").hidden = true; on = false; i = n; p = q; show(L[n]); }, L };
})();
