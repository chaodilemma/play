/* 影片下面的一條路：一段一站，東坡跟著影片往前走。電腦橫著走，滑到哪一站就浮出那一段的畫面；手機直著走，每一站旁邊就有畫面。
   F：{ch:[[名,秒]…], song, d, road:"walk|brush|boat|cart"}，FB：filmBox 回傳的播放器，img：小畫面那一條 */
function ROAD(box, F, FB, img) {
  const C = F.ch, N = C.length, end = i => i + 1 < N ? C[i + 1][1] : F.d, pic = i => `background-image:url(${img});background-size:${N * 100}% 100%;background-position:${N > 1 ? i / (N - 1) * 100 : 0}% 0`;
  box.className = "w road"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "跳到影片的哪一段"); box.style.setProperty("--n", N);
  box.innerHTML = `<div class="rdl" aria-hidden="true"><i></i></div><img class="rdw" src="img/rd_${F.road || "walk"}.webp" alt="">` + C.map(([t, s], i) => `<button data-ch="${s}" class="${i < N / 4 ? "lf" : i >= N * 3 / 4 ? "rt" : ""}" aria-label="${s === F.song ? "" : `第${i + 1}段，`}${t}，從 ${mmss(s)} 開始"><span class="rdp" style="${pic(i)}"></span><span class="rdd">${s === F.song ? "♪" : i + 1}</span><span class="rdt">${t}</span></button>`).join("");
  const B = $$("button", box), W = $(".rdw", box), L = $(".rdl", box); let want = null, at = 0, k0 = -2, y0 = -1;
  /* 站在哪裡：0～N−1，兩站中間照這一段播了多少 */
  const put = (k, p) => { const v = matchMedia("(max-width:760px)").matches, a = $(".rdd", B[k]), b = $(".rdd", B[Math.min(N - 1, k + 1)]), o = box.getBoundingClientRect(), c = e => { const r = e.getBoundingClientRect(); return v ? r.top + r.height / 2 - o.top : r.left + r.width / 2 - o.left; }, z = c(a) + (c(b) - c(a)) * p, A = c($(".rdd", B[0])), Z = c($(".rdd", B[N - 1])); if (Math.abs(z - y0) < .4) return; y0 = z; W.style.transform = v ? `translate(0,${z}px) translate(0,-50%)` : `translate(${z}px,0) translate(-50%,0)`; L.style.setProperty("--a", A + "px"); L.style.setProperty("--z", Z - A + "px"); L.style.setProperty("--p", (z - A) / (Z - A || 1)); };
  const tick = () => {
    const v = FB.v, on = v && v.isConnected && v.readyState > 0; let t = on ? v.currentTime : 0; if (want != null) { if (on && Math.abs(t - want) < 3 || Date.now() - at > 3e4) want = null; else t = want; }
    const go = on || want != null; let k = 0; while (k < N - 1 && t >= C[k + 1][1] - .05) k++; const p = go ? clamp((t - C[k][1]) / (end(k) - C[k][1] || 1), 0, 1) : 0, q = go ? k : -1;
    if (q !== k0) { k0 = q; B.forEach((b, i) => { b.classList.toggle("ps", i <= q); i === q ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); } W.classList.toggle("mv", !!on && !v.paused && !calm); put(k, k === N - 1 ? 0 : p);
  };
  B.forEach((b, i) => { b.onpointerleave = () => b.classList.remove("cl"); b.onclick = () => { b.classList.add("cl"); want = C[i][1]; at = Date.now(); FB.play(want); tick(); $(".tsb", gm)?.scrollIntoView({ block: "nearest" }); }; });
  const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); tick(); }, 250); tick(); document.fonts?.ready.then(() => { y0 = -1; tick(); }); addEventListener("resize", function f() { if (!box.isConnected) return removeEventListener("resize", f); y0 = -1; tick(); });
}
