/* 選節頁、試讀頁、線上講義共用：大影片、原文點字、歌 */
/* 大影片。o：img 圖、y 影片代號、v 直式、t 標題、k 影片編號、lesson 篇、audio 沒有影片時改放的聲音、cap 朗讀時顯示的字、go 按鈕字、onGo、onEnd */
function stage(box, o) {
  const poster = () => {
    box.className = "stg night"; box.innerHTML = `<div class="w"><div class="scr"><img src="${o.img}" alt="">${o.y || o.audio ? `<button class="pl" aria-label="${o.y ? "播放影片" : o.hear}">${PLAY}</button>` : ""}<p class="cap" aria-live="off" hidden></p>${o.y ? "" : `<p class="soon">${o.hear || ""}</p>`}</div>${o.go ? `<div class="btns"><button class="b line" data-go>${o.go}</button></div>` : ""}</div>`;
    const b = $(".pl", box), g = $("[data-go]", box); if (g) g.onclick = o.onGo; if (b) b.onclick = () => o.y ? play() : o.audio.paused ? o.audio.play() : o.audio.pause();
  };
  const play = () => {
    $$("audio").forEach(a => a.pause()); const s = $(".scr", box); s.className = "scr" + (o.v ? " v" : "");
    const over = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { }); o.onEnd?.(); }; if (o.y.f) return void lockedPlay(s, o.y, { t: o.t, done: seen(o.lesson, o.k), end: over });
    s.innerHTML = `<iframe src="${ytSrc(o.y)}" title="${esc(o.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; const f = $("iframe", s); f.focus();
    film(o.lesson, o.k, f, over);
  };
  poster();
  if (!o.y && o.audio) {
    const A = o.audio, on = p => { const b = $(".pl", box), s = $(".soon", box), c = $(".cap", box); if (!b || !s) return; b.innerHTML = p ? PAUSE : PLAY; b.classList.toggle("off", p); s.hidden = p; c.hidden = !p; if (p && !c.innerHTML && !A.lines) c.innerHTML = o.cap || ""; };
    A.addEventListener("play", () => on(true)); A.addEventListener("pause", () => on(false)); A.addEventListener("ended", () => { on(false); o.onEnd?.(); });
    if (o.lines) A.addEventListener("timeupdate", () => { const c = $(".cap", box), l = o.lines.filter(x => A.currentTime >= x[0] - .15).pop(); if (c) c.textContent = l && A.currentTime < l[1] + 2.5 ? l[2] : ""; });
  }
  return { play, poster };
}
/* 原文：點畫線的字看讀音和意思。full＝連白話、《和合本》一起放（試讀頁用） */
function verse(box, v, audio, full) {
  const keys = v.w.map(x => x[0]), re = new RegExp("(" + keys.slice().sort((a, b) => b.length - a.length).join("|") + ")");
  box.className = "vs"; box.innerHTML = `<div class="kai">${v.r.map(r => `<div>${r.split(re).filter(Boolean).map(x => keys.includes(x) ? `<button data-k="${keys.indexOf(x)}">${esc(x)}</button>` : esc(x)).join("")}</div>`).join("")}</div><div class="sd2"><div class="word" aria-live="polite"></div><p class="sm mut">點一點畫線的字，看讀音和意思。</p>${audio ? '<button class="b line s" data-hear>聽這一節</button>' : ""}</div>${full ? `<div class="wh"><div><h4>子蘇的白話</h4><p>${esc(v.b)}</p></div><div><h4>《和合本》</h4><p>${esc(v.h)}</p></div></div>` : ""}`;
  const word = k => { const w = v.w[k]; $(".word", box).innerHTML = `<b>${esc(w[0])}</b><span>${esc(w[1])}</span><span>${esc(w[2])}</span>`; $$(".kai button", box).forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === k)); };
  $$(".kai button", box).forEach(b => b.onclick = () => word(+b.dataset.k)); word(0); if (audio) hearBtn($("[data-hear]", box), audio, "聽這一節");
}
function hearBtn(b, a, t) { b.onclick = () => a.paused ? a.play() : a.pause(); const s = p => { if (b.isConnected) b.textContent = p ? "停下來" : t; }; a.addEventListener("play", () => s(true)); a.addEventListener("pause", () => s(false)); a.addEventListener("ended", () => s(false)); if (!a.paused) s(true); }
/* 歌：歌詞跟著走 */
function song(box, S, a) {
  box.className = "song card"; box.innerHTML = `<h2>${esc(S.t)}</h2><p>${esc(S.d)}</p><p class="now" aria-live="off">　</p><div class="bar"><button class="pl" aria-label="播放歌曲">${PLAY}</button><input type="range" min="0" max="1000" value="0" aria-label="歌曲位置"><span class="sm">0:00</span></div>`;
  const b = $(".pl", box), r = $("input", box); let drag = false; b.onclick = () => a.paused ? a.play() : a.pause();
  const s = p => { b.innerHTML = p ? PAUSE : PLAY; b.setAttribute("aria-label", p ? "暫停" : "播放歌曲"); }; a.addEventListener("play", () => s(true)); a.addEventListener("pause", () => s(false)); s(!a.paused);
  a.addEventListener("timeupdate", () => { const t = a.currentTime, l = S.lines.filter(x => t >= x[0] - .15).pop(); $(".now", box).textContent = l && t < l[1] + 2.5 ? l[2] : "　"; $(".bar span", box).textContent = mmss(t); if (!drag && a.duration) r.value = t / a.duration * 1000; });
  r.oninput = () => drag = true; r.onchange = () => { const go = () => a.currentTime = r.value / 1000 * a.duration; drag = false; if (a.duration) go(); else { a.addEventListener("loadedmetadata", go, { once: true }); a.load(); } };
}
const phoneUp = matchMedia("(max-width:640px) and (orientation:portrait)").matches;
/* 這支影片的代號：手機直拿、又有直式版，就用直式 */
const vid = (V, k) => { const g = k => V[k]?.f ? V[k] : ytId(V[k]), p = phoneUp && g(k + "_v"); return p ? { y: p, v: true } : g(k) ? { y: g(k), v: false } : { y: g(k + "_v"), v: !!g(k + "_v") }; };
/* 後台登記的 YouTube 網址，加上上鎖放在網站裡的影片；兩邊都有就用上鎖的 */
const vids = (p, id, D) => ({ ...(p.video || {})[id], ...D?.mv });
/* 題目的選文、表格 */
const bare = h => String(h).replace(/<[^>]*>/g, "");
const mats = (M, note) => `<div class="mt">${M.map(([a, t]) => a === "表" ? `<div class="ct" style="margin:0"><table><thead><tr>${t[0].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : `<p class="${a === "白" || (a === "乙" && M.length > 1 && bare(t).length > 40) || bare(t).length > 200 ? "" : "k"}${bare(t).length > 200 ? " lg" : ""}">${a && a !== "文" && a !== "白" ? `<b>${a}</b><br>` : ""}${t}</p>`).join("")}</div>${note ? `<p class="sm mut">${note}</p>` : ""}`;
