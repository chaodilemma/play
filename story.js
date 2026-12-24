/* 影片一樣的網頁動畫：一條聲音軌、一鏡一景，字幕跟著走。播放、進度、速度（最快兩倍）、全螢幕都和影片播放器一樣 */
const STORY = (() => {
  const load = s => load[s] ??= new Promise((y, n) => { const e = document.createElement("script"); e.src = s; e.onload = y; e.onerror = () => { delete load[s]; n(); }; document.body.append(e); });
  /* D.story：{f 聲音檔, d 秒數, S 每鏡開始, L [{a,b,s,w,x,y 原文,tm}], E [[鏡,名,秒]], ev 音量} */
  return async (box, D, o = {}) => {
    const M = D.story; box.innerHTML = `<div class="stg"><div class="sty"><div class="scr"><img src="${D.cover}" alt=""><p class="ld" role="status" hidden>動畫準備中…</p><button class="pl" aria-label="播放動畫">${PLAY}</button></div><div class="cp2" aria-live="off"><p>${esc(o.lead || "")}</p></div></div></div>`;
    const W = $(".sty", box), s = $(".scr", box), cp = $(".cp2", box), ld = $(".ld", s), big = $(".pl", s); let begun = false;
    const begin = async () => {
      if (begun) return; begun = true; const a = new Audio(); a.preload = "auto"; a.src = M.f; const kick = a.play().catch(() => { }); big.hidden = true; ld.hidden = false;
      try { await load("toon.js"); await load("t/dp.js"); await load(`t/${D.id}.js`); } catch (e) { begun = false; a.pause(); ld.textContent = "動畫沒有拿到，等網路好一點再點一次。"; big.hidden = false; return; }
      ld.hidden = true; $("img", s).remove(); a.className = "sr"; W.append(a); const H = TOON.get(D.id).shots; s.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 1600 900" role="img" aria-label="${esc(D.title)}的動畫">${H.map((h, i) => `<g class="sh" style="display:none">${h.v}</g>`).join("")}</svg>`);
      s.insertAdjacentHTML("beforeend", `<div class="pb"><button data-p aria-label="暫停">${IS}</button><input type="range" min="0" max="1000" value="0" aria-label="動畫位置"><span class="tm"><b>0:00</b><i>／${mmss(M.d)}</i></span><button data-r aria-label="播放速度"></button><button data-f aria-label="全螢幕">${FS1}</button></div>`);
      const v = $("svg", s), G = $$(".sh", v), U = G.map(x => TOON.mk(x)), rg = $("input", s), tm = $(".tm b", s), bp = $("[data-p]", s), br = $("[data-r]", s), bf = $("[data-f]", s); let cur = -1, li = -2, T = 0, last = 0, m = 0, drag = false, hide, w = 0, got = false, was = null;
      const fit = () => v.setAttribute("viewBox", s.clientWidth / s.clientHeight > 1.45 ? "0 0 1600 900" : "320 0 960 900"); fit(); new ResizeObserver(fit).observe(s);
      const show = () => { s.classList.remove("idle"); clearTimeout(hide); hide = setTimeout(() => { if (!a.paused && !drag) s.classList.add("idle"); }, 2600); }, toggle = () => a.paused ? a.play().catch(() => { }) : a.pause(), rate = r => { a.defaultPlaybackRate = a.playbackRate = r; br.textContent = `${r} 倍`; LS.set("rate", r); };
      rate(RATES.includes(+LS.get("rate")) ? +LS.get("rate") : 1); br.onclick = () => { rate(RATES[(RATES.indexOf(a.playbackRate) + 1) % RATES.length]); show(); };
      const state = () => { const p = !a.paused; bp.innerHTML = p ? IS : IP; bp.setAttribute("aria-label", p ? "暫停" : "播放"); big.hidden = p || a.ended; if (p) show(); else s.classList.remove("idle"); }; ["play", "pause", "ended"].forEach(k => a.addEventListener(k, state)); state();
      a.addEventListener("error", () => { ld.hidden = false; ld.textContent = "聲音沒有拿到，重新整理再試一次。"; });
      rg.oninput = () => { drag = true; a.currentTime = rg.value / 1000 * M.d; }; rg.onchange = () => { drag = false; show(); }; bp.onclick = big.onclick = toggle; v.onclick = () => { if (matchMedia("(hover:none)").matches && s.classList.contains("idle")) show(); else toggle(); }; s.onpointermove = e => e.pointerType === "mouse" && show();
      const fe = () => document.fullscreenElement || document.webkitFullscreenElement; bf.onclick = () => { if (W.classList.contains("big")) { W.classList.remove("big"); document.documentElement.classList.remove("nosc"); fc(); } else if (fe()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (W.requestFullscreen || W.webkitRequestFullscreen) (W.requestFullscreen?.() || W.webkitRequestFullscreen?.())?.catch?.(() => { }); else { W.classList.add("big"); document.documentElement.classList.add("nosc"); fc(); } };
      const fc = () => { const on = fe() === W || W.classList.contains("big"); bf.innerHTML = on ? FS0 : FS1; bf.setAttribute("aria-label", on ? "回到正常螢幕" : "全螢幕"); }; ["fullscreenchange", "webkitfullscreenchange"].forEach(k => W.addEventListener(k, fc));
      W.tabIndex = -1; W.onkeydown = e => { if (e.target === rg || e.target.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return; const k = { " ": toggle, ArrowLeft: () => a.currentTime -= 5, ArrowRight: () => a.currentTime += 5, f: () => bf.click() }[e.key]; if (k) { e.preventDefault(); k(); show(); } }; W.focus({ preventScroll: true });
      a.addEventListener("ended", () => { if (fe() === W) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); if (W.classList.contains("big")) bf.click(); o.end?.(); });
      const calmT = matchMedia("(prefers-reduced-motion:reduce)").matches;
      const cap = i => { if (li === i) return; li = i; const l = M.L[i]; if (!l) return; cp.className = "cp2" + (l.y ? " y" : ""); cp.innerHTML = `<p>${l.w === "小沐" || l.y ? "" : `<b>${esc(l.w)}</b>`}${l.y ? [...l.x].map(c => `<i>${esc(c)}</i>`).join("") : esc(l.x)}</p>`; };
      const draw = t => {
        let n = 0; while (n + 1 < M.S.length && t >= M.S[n + 1]) n++; const e = M.S[n + 1] ?? M.d, q = t - M.S[n]; if (n !== cur) { G.forEach((x, i) => x.style.display = i === n ? "" : "none"); cur = n; } G[n].style.opacity = n && !calmT ? Math.min(1, .15 + q * 4) : 1;
        let i = -1; for (let j = 0; j < M.L.length && M.L[j].a <= t + .05; j++) i = j; cap(Math.max(0, i)); const l = M.L[Math.max(0, i)], sp = i >= 0 && t < l.b; if (l.y) { const c = $$("i", cp); let k = -1, z = 0; if (l.tm) while (z < l.tm.length && l.tm[z] <= t - l.a) z++; c.forEach(x => { if (/[\u4e00-\u9fff]/.test(x.textContent)) k++; x.className = k < z ? "l" : ""; }); }
        const lv = sp && !a.paused ? (+M.ev[Math.floor(t * 15)] || 0) / 9 : 0; m += (lv - m) * .5; const F = M.E.filter(x => x[0] === n);
        const fL = M.L.findIndex(x => x.s === n); H[n].f(U[n], { q, p: Math.min(1, q / (e - M.S[n])), l: Math.max(0, i - fL), lp: i < 0 ? 0 : Math.min(1, (t - l.a) / (l.b - l.a)), t: T, m, w: sp ? l.w : "", e: k => { const x = F.find(x => x[1] === k); return x ? q - x[2] : -1; }, r: (k, d = .5) => { const x = F.find(x => x[1] === k); return x ? Math.max(0, Math.min(1, (q - x[2]) / d)) : 0; } });
      };
      const loop = now => { if (!W.isConnected) { a.pause(); a.removeAttribute("src"); return; } const dt = Math.min(.1, (now - last) / 1e3 || 0); last = now; if (!a.paused || !calmT) T += dt; const t = box.STY?.hold ?? a.currentTime; if (was != null && t > was && t - was < 1.6) w += t - was; was = t; if (!got && w > M.d * .85) { got = true; o.done?.(); } if (!drag) rg.value = t / M.d * 1000; rg.style.setProperty("--p", t / M.d * 100 + "%"); tm.textContent = mmss(t); draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); await kick; show();
      box.STY = { a, M };
    };
    big.onclick = begin; if (o.auto) begin(); return { begin };
  };
})();
