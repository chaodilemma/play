/* 朗讀：錄自己的聲音、交給老師、看老師聽完怎麼說；〈詩篇第一篇〉只放自己錄過的節 */
const RLV = ["再練一次", "唸對了", "唸得流利", "像朗讀一樣"];
/* 老師那邊的紀錄。up＝小程式有這個功能；list 每一節最新交的那一次；got 每一節已經拿到幾枚 */
const RD = {
  up: false, list: {}, got: {}, set: { g: [0, 10, 20, 40], all: 50 },
  take(r) { if (!r.ok) return; this.up = true; this.list = Object.fromEntries(r.list.map(x => [x.n, x])); this.got = r.got; this.set = r.set; },
  async load() { if (who() === "s") this.take(await api("/r/get", { ...auth(), lesson: pid })); }
};
/* 可以錄的節：〈詩篇第一篇〉是 verses，一篇分段的放在 rv */
const RV = () => { const d = typeof SD !== "undefined" ? SD : D; return d.rv || d.verses; };
const top4 = () => Math.max(...RD.set.g), secs = s => s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`;
const toB64 = b => new Promise((y, n) => { const f = new FileReader(); f.onload = () => y(f.result.slice(f.result.indexOf(",") + 1)); f.onerror = n; f.readAsDataURL(b); }), fromB64 = (t, m) => new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))], { type: m });
/* 這一節我的聲音：先找這台裝置，沒有再拿交給老師的那一份 */
async function myVoice(n) { const b = await Voice.get(`${pid}.${n}`); if (b) return b; const x = RD.list[n]; if (!x?.has) return null; if (x.blob) return x.blob; const r = await api("/r/aud", { ...auth(), id: x.id }, true); if (!r.text) return null; try { return x.blob = fromB64(r.text, x.mime); } catch (e) { return null; } }
async function recorder() {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true }), ty = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(x => MediaRecorder.isTypeSupported(x)), r = new MediaRecorder(s, { ...(ty ? { mimeType: ty } : {}), audioBitsPerSecond: 48000 }), C = []; AU?.pause(); r.ondataavailable = e => e.data.size && C.push(e.data); r.start();
  return { off: () => s.getTracks().forEach(t => t.stop()), stop: () => new Promise(y => { r.onstop = () => { s.getTracks().forEach(t => t.stop()); y(new Blob(C, { type: r.mimeType })); }; if (r.state !== "inactive") r.stop(); else r.onstop(); }) };
}
/* 老師點出來的字：整節寫出來，字底下畫線，旁邊附讀音 */
function marked(n, M) {
  const x = RV()[n - 1], S = new Set(M); let i = 0; const h = x.r.map(l => `<span>${[...l].map(c => S.has(i++) ? `<mark>${esc(c)}</mark>` : esc(c)).join("")}</span>`).join(""), A = [...x.r.join("")], W = x.w.filter(([w]) => { for (let p = x.r.join("").indexOf(w); p >= 0; p = x.r.join("").indexOf(w, p + 1)) if ([...w].some((_, k) => S.has(p + k))) return true; });
  return `<p class="kai mk">${h}</p><p>畫線的字再聽一次${W.length ? "：" + W.map(w => `${esc(w[0])}　${esc(w[1])}`).join("；") : `：${M.filter(k => /[^，。；：、！？「」]/.test(A[k] || "，")).map(k => esc(A[k])).join("、")}`}</p>`;
}
/* 一節的錄音：錄、聽、交、看老師怎麼說。done 每次有變動就叫一次 */
let RAUD = null, RREC = null; const hush = () => { RAUD?.pause(); RAUD = null; };
function reader(R, n, done) {
  R.className = "rd"; const k = `${pid}.${n}`; let busy = false;
  if (!Voice.can()) { R.innerHTML = '<p class="mut">這個瀏覽器不能錄音，請換手機的 Safari 或 Chrome。</p>'; return; }
  const draw = async (note = "") => {
    const loc = await Voice.get(k), x = RD.list[n], sent = !!x && (!loc || LS.get(`sent-${scope()}.${k}`) === String(x.id)), has = loc || x?.has, s = who() === "s", got = RD.got[n] || 0, B = (id, t, c = "line") => `<button class="b ${c} s" data-${id}>${t}</button>`; if (busy) return;
    const say = note || (!has ? (s && RD.up ? `錄好交給老師聽，唸得越好，金幣越多，最多 ${top4()} 枚。` : "唸一次，錄下來。") : !s ? "錄音只放在這台裝置。" + (who() ? "" : "登入以後可以交給老師聽，得金幣。") : !RD.up ? "錄音只放在這台裝置，別人聽不到。" : !sent ? (x?.lv != null || x ? "新錄的這一次還沒交。" : "錄好了，還沒交給老師。") : x.lv == null ? "交給老師了，等老師聽。" : "");
    const fb = x?.lv != null ? `<div class="fb"><p><b>老師說：${RLV[x.lv]}</b>${x.pay ? `<span>${COINSVG}得到 ${x.pay} 枚</span>` : ""}</p>${x.note ? `<p class="nt">${esc(x.note)}</p>` : ""}${x.marks.length ? marked(n, x.marks) : ""}${got < top4() ? `<p>再錄一次，唸得更好，這一節可以補到 ${top4()} 枚。</p>` : ""}</div>` : "";
    R.innerHTML = `${fb}<div class="btns">${has && !sent && s && RD.up ? B("s", "交給老師", "lamp") : ""}${B("r", has ? "重新錄" : "錄下我的聲音", has ? "line" : "")}${has ? B("p", "聽我唸的") : ""}${sent && x.lv == null ? B("d", "收回") : ""}</div><p class="mut" role="status">${say}</p>${s && RD.up && loc && !sent ? '<p class="mut sm">按「交給老師」，錄音才會傳出去，只有老師聽得到。</p>' : ""}`;
    const st = $("[role=status]", R), on = (id, f) => { const b = $(`[data-${id}]`, R); if (b) b.onclick = () => f(b); };
    on("p", async b => { if (b.on) { hush(); return; } hush(); AU?.pause(); const v = await myVoice(n); if (!v) return st.textContent = "聲音沒有拿到，等網路好一點再試。"; const a = RAUD = new Audio(URL.createObjectURL(v)); b.on = 1; b.textContent = "停下來"; a.onpause = a.onended = () => { b.on = 0; b.textContent = "聽我唸的"; }; a.play().catch(() => a.onpause()); });
    on("d", async b => { b.disabled = true; const r = await api("/r/del", { ...auth(), lesson: pid, id: x.id }); if (!r.ok) return draw(errText(r)); RD.take(r); LS.set(`sent-${scope()}.${k}`, null); await draw("收回來了，老師聽不到了。"); done?.(); });
    on("s", async b => {
      b.disabled = true; b.textContent = "傳送中…"; const v = await Voice.get(k); if (v.size > 11e5) return draw("這段錄音太長了，只唸這一節，再錄一次。"); let r; try { r = await api("/r/put", { ...auth(), lesson: pid, n, mime: v.type || "audio/mp4", sec: +LS.get(`sec-${scope()}.${k}`) || 0, b: await toB64(v) }); } catch (e) { r = { err: "net" }; }
      if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); if (!r.ok) return draw(errText(r)); RD.take(r); LS.set(`sent-${scope()}.${k}`, String(RD.list[n].id)); Snd.on(); Snd.chime(); await draw(); done?.();
    });
    on("r", async b => {
      hush(); if (RREC) return st.textContent = "另一節還在錄，先按停。"; RREC = 1; let r; try { r = await recorder(); } catch (e) { RREC = null; st.textContent = "麥克風沒有打開，請在瀏覽器允許使用麥克風。"; return; } busy = true; const t0 = Date.now(); R.innerHTML = `<div class="btns"><button class="b red s">唸完了，停</button></div><p role="status">正在錄，把這一節唸出來。</p>`; const q = $("button", R), m = $("p", R); let over = false;
      const stop = async () => { if (over) return; over = true; clearInterval(T); removeEventListener("pagehide", r.off); const v = await r.stop(), s = Math.round((Date.now() - t0) / 1000); RREC = null; busy = false; if (v.size > 800 && await Voice.put(k, v)) { LS.set(`sec-${scope()}.${k}`, s); await draw(); done?.(); } else draw("沒有錄到聲音，再試一次。"); }, T = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); m.textContent = `正在錄，把這一節唸出來。${secs(s)}`; if (s >= 90) stop(); }, 1000); q.onclick = stop; addEventListener("pagehide", r.off); q.focus({ preventScroll: true });
    });
  }; draw();
}
const nOf = L => L.map(n => cnN[n - 1]).join("、");
/* 我的朗讀：六節放在一起 */
async function readPage() {
  $("#ti").textContent = `${D.title}　我的朗讀`; document.title = `${D.title}｜我的朗讀`; const N = D.verses.map((_, i) => i + 1); gm.innerHTML = `<div class="w rh"><img src="img/mu2.png" alt="小沐"><p role="status"></p><div class="btns"></div></div>`;
  const head = async () => { const h = $(".rh", gm); if (!h) return; const M = (await Promise.all(N.map(myVoice))).map((b, i) => b ? i + 1 : 0).filter(Boolean), L = N.filter(n => !M.includes(n)), ok = N.filter(n => RD.list[n]?.lv >= 1), s = who() === "s" && RD.up; $("p", h).textContent = (!M.length ? "還沒有你的聲音。挑一節，唸出來錄下來。" : L.length ? `錄好第${nOf(M)}節了，還有 ${L.length} 節，趕緊去錄！` : "六節都是你的聲音了！") + (s ? RD.got.all ? "整首都過關，金幣也拿到了。" : `六節都交給老師，每一節都唸對，再加 ${RD.set.all} 枚。${ok.length ? `現在過了 ${ok.length} 節。` : ""}` : ""); const B = $(".btns", h); B.innerHTML = `${M.length ? '<button class="b lamp">放我的〈詩篇第一篇〉</button>' : ""}<a class="b line" href="${url("t")}">我的樹</a>`; const p = $("button", B); if (p) p.onclick = () => { hush(); movie(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }; };
  af.innerHTML = N.map(n => `<div class="card" id="r${n}"><h2>${NAME(n)}：<span class="nb">${esc(D.verses[n - 1].t)}</span></h2><div data-v></div><div></div></div>`).join(""); af.hidden = false;
  N.forEach(n => { const c = $("#r" + n), a = new Audio(D.verses[n - 1].audio); a.preload = "none"; a.addEventListener("play", hush); verse($("[data-v]", c), D.verses[n - 1], a); $("[data-hear]", c).textContent = "聽老師唸"; reader(c.lastElementChild, n, head); }); await head();
  const g = +PQ.get("n"); if (g) $("#r" + g)?.scrollIntoView({ block: "start" }); if (Object.values(RD.list).some(x => x.lv != null && !x.seen)) api("/r/seen", { ...auth(), lesson: pid });
}
/* 自己的〈詩篇第一篇〉：只放自己錄過的節，放完就停 */
async function movie() {
  const N = D.verses.map((_, i) => i + 1), S = await Promise.all(N.map(myVoice)), M = N.filter(n => S[n - 1]), left = N.filter(n => !S[n - 1]), PX = D.verses.map(x => pic(x.img.replace("img/", ""))), s = who() === "s" && RD.up; let i = -1, t0 = 0, au = null, end = true; const at = () => M[i] - 1;
  const go2 = left.length ? { t: `去錄${NAME(left[0])}`, c: "lamp", href: `${url("r")}&n=${left[0]}` } : null, L = Tree.leaves(), u = board(null, u => ({
    label: "用自己的聲音唸的〈詩篇第一篇〉", end() { au?.pause(); },
    draw(c, dt, t) {
      const { W, H } = u; t0 += dt; if (end) { ground(c, W, H, H * .84, W * .88, t); const n = Object.values(Tree.D).filter(x => x.done).length; drawTree(c, W / 2, H * .84, Math.min(1.4, H * .72 / 330), { L: L.slice(-60), t, sw: calm ? 0 : Math.sin(t) * 4, fr: Tree.wait() === 0 ? 8 : 0, g: .62 + n / 6 * .38 }); return; }
      const v = at(), k = Math.min(1, t0 / .8); if (i && k < 1) cover(c, PX[M[i - 1] - 1], 0, 0, W, H, .5, .4, 1.09); c.globalAlpha = i ? k : 1; cover(c, PX[v], 0, 0, W, H, v === 0 ? .42 : v === 1 ? .8 : .45, .4, calm ? 1 : 1.02 + Math.min(.08, t0 * .006)); c.globalAlpha = 1; const R = D.verses[v].r, r = R.length > 2 && R[0].length + R[1].length <= 17 ? [R.slice(0, 2).join(""), R.slice(2).join("")] : R, f = u.P ? 38 : 34, h = r.length * f * 1.5 + 26; c.fillStyle = "rgba(16,41,61,.8)"; c.fillRect(0, H - h, W, h); c.fillStyle = "#FFE3AE"; c.textAlign = "center"; c.font = `700 ${f}px KaiFix,"LXGW WenKai TC",serif`; r.forEach((x, n) => c.fillText(x, W / 2, H - h + 26 + f * .8 + n * f * 1.5));
    }
  }));
  if (!M.length) { u.say("還沒有你的聲音。先錄一節，就能放給家人聽。"); u.btn(go2, { t: "我的樹", href: url("t") }); return; }
  const close = () => { au?.pause(); if (end || !u.alive()) return; end = true; Snd.chime(); u.say(left.length ? `第${nOf(M)}節是你的聲音。還有 ${left.length} 節，趕緊去錄！${s ? `六節都交給老師，每一節都唸對，再加 ${RD.set.all} 枚金幣。` : ""}` : "整首都是你的聲音。這是你的〈詩篇第一篇〉。"); u.btn(go2, { t: "再放一次", c: left.length ? "line" : "lamp", f: start }, { t: "我的朗讀", href: url("r") }, { t: "我的樹", href: url("t") }); };
  const next = () => { au?.pause(); if (!u.alive() || end) return; i++; t0 = 0; if (i >= M.length) return close(); const a = au = new Audio(URL.createObjectURL(S[at()])); let gone = false; const on = ms => { if (gone || a !== au) return; gone = true; setTimeout(next, ms); }; a.onended = () => on(700); a.onerror = () => on(1500); u.say(`${NAME(M[i])}，你的聲音`); a.play().catch(() => u.btn({ t: "繼續", c: "lamp", f: () => { a.play(); u.btn(halt); } })); }, halt = { t: "停下來", f: () => close() }, start = () => { i = -1; end = false; u.btn(halt); next(); };
  start();
}
