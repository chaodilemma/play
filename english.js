/* 英文朗讀：聽 → 跟讀 → 玩 → 錄音。english.html?id=dp001&m=hear|follow|play|tape
   內容由小程式 play-word 給（後台做的課本和文章），網站上的在 data/en/篇號.json：P 幾段，s 每句 [英文, 中文]；au 示範錄音，tm 每句的 [開始, 結束] 秒數，第一個是篇名。沒有示範錄音，就用後台錄的 AI 聲音，再沒有就用裝置的聲音。
   唸讀只是練習：標出沒聽到的字，鼓勵再唸一次，唸得對不對都能往下走。
   錄音只放在這台裝置（tree.js 的 Voice），不交給老師。進度和金幣在小程式 play-word（cf/word-core.js 的 /en/） */
{
const WAPI = window.PJ_WORD || "https://play-word.chaodilemma.workers.dev", U = new URLSearchParams(window.PJ_Q ?? location.search), ID = /^[a-z]{2}\d{3,5}$/.test(U.get("id")) ? U.get("id") : "dp001";
const wapi = async (p, o = {}) => { const b = { ...auth(), id: ID, ...o }; if (window.PJ_WAPI) return window.PJ_WAPI(p, b); try { return await (await fetch(WAPI + p, { method: "POST", body: JSON.stringify(b) })).json(); } catch { return { ok: false, err: "net" }; } };
const STA = [["hear", "聽"], ["follow", "跟讀"], ["play", "玩"], ["tape", "錄音"]], wait = ms => new Promise(r => setTimeout(r, ms)), shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', MICSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>', TICK = '<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
let D, S = [], V = { r: {}, d: {} }, sta = "hear", run = 0, cur = 0, slow = false, zhAll = false, tts = null, dict = null; const PG = $("#pg"), HEARD = new Set(), OPEN = new Set();
let tm0 = 0; const toast = t => { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm0); tm0 = setTimeout(() => e.hidden = true, 3600); };
let ac = null; const tone = (...N) => { try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); let t = ac.currentTime; for (const [f, d] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d * .7; } } catch (e) { } };
const good = () => tone([660, .13], [880, .2]), nope = () => tone([220, .16]), fanfare = () => tone([523, .14], [659, .14], [784, .14], [1047, .42]);
/* ───── 示範的聲音：有錄音就放錄音那一小段，沒有就用裝置內建的聲音 ───── */
let AU = null, sayN = 0; const quiet = () => { sayN++; AU?.pause(); SA?.pause(); MINE?.pause(); tts?.stop?.().catch(() => { }); window.speechSynthesis?.cancel(); $$(".now").forEach(e => e.classList.remove("now")); };
const best = () => { const n = v => /natural|neural/i.test(v.name) ? 4 : /google us/i.test(v.name) ? 3 : /aria|jenny|ava|samantha|allison/i.test(v.name) ? 2 : /david|mark|zira|fred|albert/i.test(v.name) ? 0 : 1; return speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)).sort((a, b) => n(b) - n(a))[0]; };
async function voice(t, rate = 1) {
  try {
    if (tts) await tts.speak([{ text: t, language: "en-US", rate: .95 * rate }]);
    else if (window.speechSynthesis) { const v = best(), u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; if (v) u.voice = v; u.rate = .95 * rate; await Promise.race([wait(900 + t.length * 170 / rate), new Promise(ok => { u.onend = u.onerror = ok; speechSynthesis.speak(u); })]); }
    else toast("這個瀏覽器唸不出來，請改用 Chrome、Edge 或 Safari。");
  } catch (e) { if (e?.code !== "stopped") toast("剛才沒有唸成功，等一下再點。"); }
}
/* AI 聲音：一句一個檔，照順序放 */
let SN = null, SA = null; const clip = (b, my) => new Promise(ok => { const a = SA = new Audio("data:audio/mpeg;base64," + b); a.playbackRate = slow ? .72 : 1; a.preservesPitch = true; a.onended = () => ok(true); a.onpause = () => a.ended || ok(false); a.onerror = () => { SN = null; ok(my === sayN); }; a.play().catch(() => ok(my === sayN)); });
async function loadAu() { if (!D.au || D.tm.length !== S.length + 1) { if (who() !== "g") { const r = await wapi("/en/snd"); if (r.ok && r.a?.length === S.length + 1) SN = r.a; } return; } const a = new Audio(); try { a.src = URL.createObjectURL(await (await fetch(D.au)).blob()); } catch { a.src = D.au; } a.preload = "auto"; a.preservesPitch = true; a.onerror = () => { if (a.src !== new URL(D.au, location.href).href) a.src = D.au; else AU = null; }; AU = a; }
/* 從第 a 句放到第 b 句，唸到哪一句就呼叫 at。中間被打斷就回傳 false。篇名是 -1 */
async function speak(a, b = a, at = () => { }) {
  quiet(); const my = sayN, r = slow ? .72 : 1;
  if (!AU) { if (D.au && !speak.told) { speak.told = 1; toast("示範錄音沒有載入，先用這個裝置的聲音唸。"); } for (let i = a; i <= b; i++) { at(i); if (SN) await clip(SN[i + 1], my); else await voice(i < 0 ? D.t : S[i][0], slow ? .68 : 1); if (my !== sayN) return false; if (i < b) await wait(420); if (my !== sayN) return false; } return true; }
  const T = D.tm, end = T[b + 1][1]; let k = a - 1; AU.playbackRate = r; AU.currentTime = T[a + 1][0]; try { await AU.play(); } catch { return my === sayN; }
  return new Promise(ok => { const f = () => { if (my !== sayN) return ok(false); const t = AU.currentTime; let i = k; while (i < b && t >= T[i + 2][0] - .05) i++; if (i !== k && i >= a) at(k = i); if (t >= end || AU.ended) { AU.pause(); return ok(true); } if (AU.paused) return ok(false); setTimeout(f, 30); }; f(); });
}
/* ───── 進度 ───── */
async function keep(o) { for (const i of o.r || []) V.r[i] = 1; if (o.d) V.d[o.d] = 1; road(); if (who() === "g") return; const r = await wapi("/en/do", o); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); if (r.ok) { V.r = { ...r.v.r, ...V.r }; V.d = { ...r.v.d, ...V.d }; gotCoin(r); if (r.coin?.length) fanfare(); road(); } else toast("連不上網路，這一步還沒記下來。"); }
const allR = () => S.every((_, i) => V.r[i]), done = k => k === "follow" ? allR() : k === "play" ? V.d.match && V.d.order : !!V.d[k];
function road() { $("#road").innerHTML = STA.map(([k, t], i) => `<li><button class="${done(k) ? "dn" : ""}" data-s="${k}" ${k === sta ? 'aria-current="step"' : ""}><i>${done(k) ? TICK : i + 1}</i>${t}</button></li>`).join(""); $$("#road button").forEach(b => b.onclick = () => go(b.dataset.s)); }
function go(k, o) { quiet(); hush(); RUN?.(); sta = k; run++; MARK.off?.(); road(); PG.className = "paper e-" + k; ({ hear, follow, play, tape })[k](o); history.replaceState(null, "", `english.html?id=${ID}&m=${k}`); const t = $("#road").getBoundingClientRect().top; if (t < 0) scrollTo({ top: scrollY + t - 16 }); }
/* ───── 一句英文：認得的重點字點一下看意思 ───── */
const word = t => esc(t).replace(/([A-Za-z']+)([^\sA-Za-z&]*)/g, (m, w, p) => D.g[w.toLowerCase()] ? `<span class="nb"><button class="gw" data-g="${w.toLowerCase()}">${w}</button>${p}</span>` : m);
const zh = i => `<p class="ez" ${zhAll || OPEN.has(i) ? "" : "hidden"}>${esc(S[i][1])}</p>`;
let tip = null; const shut = () => { tip?.remove(); tip = null; };
document.addEventListener("click", e => { const b = e.target.closest?.(".gw"), was = tip?.b; shut(); if (!b || was === b) return; const w = b.dataset.g; SA?.pause(); tip = document.createElement("span"); tip.b = b; tip.className = "gt"; tip.setAttribute("role", "status"); tip.innerHTML = `<b class="en">${esc(w)}</b>${esc(D.g[w])}`; document.body.append(tip); const r = b.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, document.documentElement.clientWidth - tip.offsetWidth - 8)) + scrollX + "px"; tip.style.top = r.bottom + scrollY + 6 + "px"; if (!M) { quiet(); voice(w); } }); addEventListener("resize", shut);
/* 這一段的畫面：有插圖用插圖，課本用圖示 */
const pic = p => p.img ? `<img src="img/${esc(p.img)}.webp" alt="${esc(p.alt)}" loading="lazy">` : `<div class="epn" style="--n:${D.P.indexOf(p) % 4}" aria-hidden="true">${(p.em?.length ? p.em : ["📖"]).map(e => `<span>${esc(e)}</span>`).join("")}</div>`;
/* ───── 一、聽 ───── */
function hear() {
  PG.innerHTML = `<div class="bar"><button class="b lamp" data-a>從頭聽</button><button class="b line" data-w aria-pressed="${slow}">慢一點</button><button class="b line" data-z aria-pressed="${zhAll}">${zhAll ? "收起中文" : "全部打開中文"}</button></div><p class="mut tp">點英文看中文，點喇叭聽這一句。下面有點點的字，點一下看意思。</p>
<div id="txt">${D.P.map((p, n) => { const o = D.P.slice(0, n).reduce((a, x) => a + x.s.length, 0); return `<section class="ep"><div class="ei">${pic(p)}<button class="b line s" data-p="${o},${o + p.s.length - 1}">聽這一段</button></div><div class="et"><h3>${esc(p.h)}</h3>${p.s.map((x, i) => `<div class="es" data-i="${o + i}"><button class="pl" aria-label="聽這一句">${SPK}</button><div class="ex1"><p class="ee en">${word(x[0])}</p>${zh(o + i)}</div></div>`).join("")}</div></section>`; }).join("")}</div>
<div class="btns ctr pbt"><button class="b lamp" data-n>聽好了，換我跟著唸</button></div>`;
  const my = run, row = i => $(`.es[data-i="${i}"]`, PG), A = $("[data-a]", PG), stop = () => { RUN = null; if (my !== run) return; A.textContent = "從頭聽"; $$("[data-p]", PG).forEach(b => b.textContent = "聽這一段"); $$(".now", PG).forEach(e => e.classList.remove("now")); };
  const roll = async (a, b, btn, t) => { if (RUN) { const same = RUN.b === btn; quiet(); stop(); if (same) return; } btn.textContent = "停下來"; RUN = stop; RUN.b = btn; const ok = await speak(a, b, i => { $$(".now", PG).forEach(e => e.classList.remove("now")); if (i >= 0) { HEARD.add(i); const e = row(i); e.classList.add("now"); const q = e.getBoundingClientRect(); if (q.top < 60 || q.bottom > innerHeight - 90) e.scrollIntoView({ block: "center", behavior: "smooth" }); } }); if (RUN?.b === btn) stop(); if (ok && HEARD.size >= S.length && !V.d.hear) keep({ d: "hear" }); };
  A.onclick = () => roll(-1, S.length - 1, A); $$("[data-p]", PG).forEach(b => b.onclick = () => roll(...b.dataset.p.split(",").map(Number), b)); $$(".pl", PG).forEach(b => b.onclick = () => { const i = +b.closest(".es").dataset.i; if (RUN) { quiet(); stop(); } roll(i, i, { textContent: "" }); });
  const zs = () => { $("[data-z]", PG).setAttribute("aria-pressed", zhAll); $("[data-z]", PG).textContent = zhAll ? "收起中文" : "全部打開中文"; $$(".es", PG).forEach(e => $(".ez", e).hidden = !(zhAll || OPEN.has(+e.dataset.i))); };
  $("[data-w]", PG).onclick = e => { slow = !slow; e.target.setAttribute("aria-pressed", slow); if (AU) AU.playbackRate = slow ? .72 : 1; }; $("[data-z]", PG).onclick = () => { zhAll = !zhAll; if (!zhAll) OPEN.clear(); zs(); };
  $$(".ex1", PG).forEach(e => e.onclick = q => { if (q.target.closest(".gw") || getSelection().toString()) return; const i = +e.parentElement.dataset.i; if (zhAll) return; OPEN.has(i) ? OPEN.delete(i) : OPEN.add(i); zs(); });
  $("[data-n]", PG).onclick = () => { if (!V.d.hear) keep({ d: "hear" }); go("follow"); }; MARK.on($("#txt"), `${ID}:en`, `英文朗讀　${D.of}`);
}
/* ───── 聽他唸（和單字頁同一套）：一直聽到唸完，停下來超過 calm 毫秒才收 ───── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let M = null, RUN = null, MINE = null;
const MIC = { not_granted: "沒有打開麥克風，請允許以後再按一次。", rate_limited: "麥克風正在忙，等一下再按。" }, hush = () => { const m = M; M = null; if (m) { clearTimeout(m.t); clearTimeout(m.f); m.rec ? m.rec.abort() : dict?.stop().catch(() => { }); m.no({ code: "stop" }); } };
const glue = L => L.map(x => x.trim()).filter(Boolean).reduce((a, x) => { const p = a[a.length - 1]; if (p && x.toLowerCase().startsWith(p.toLowerCase())) a[a.length - 1] = x; else a.push(x); return a; }, []).join(" ");
const listen = (part, sec, full) => new Promise((ok, no) => {
  hush(); quiet(); const m = M = { ok, no, fin: "", part: "", alts: [] }, off = () => { M = null; clearTimeout(m.t); clearTimeout(m.f); }, bad = code => { if (M !== m) return; off(); no({ code }); }; let pre = "", over = false, again = 0;
  const end = m.end = a => { if (M !== m) return; off(); ok(a.filter(Boolean)); };
  m.stop = () => { if (M !== m || over) return; over = true; if (m.rec) { try { m.rec.stop(); } catch { } setTimeout(() => end(m.alts), 1500); } else { dict?.stop().catch(() => { }); end(m.alts); } };
  m.heard = A => { if (M !== m) return; m.alts = A; part(A[0] || ""); if (over) return; clearTimeout(m.f); m.f = setTimeout(m.stop, full(A) ? 500 : 4000); };
  const sr = () => {
    if (!SR) return bad("unavailable"); const q = m.rec = new SR(); let err = ""; q.lang = "en-US"; q.interimResults = true; q.maxAlternatives = 6; q.continuous = true;
    q.onresult = e => { if (M !== m || m.rec !== q) return; const R = [...e.results]; m.heard([...Array(Math.max(...R.map(x => x.length)))].map((_, i) => glue([pre, ...R.map(x => (x[i] || x[0]).transcript)]))); };
    q.onerror = e => { err = e.error; if (err === "no-speech" || err === "aborted") return; bad({ "not-allowed": "not_granted", "service-not-allowed": "unavailable", "audio-capture": "unavailable" }[err] || "fail"); };
    q.onend = () => { if (M !== m || m.rec !== q) return; if (over || full(m.alts) || ++again > 5) return m.alts.length || err !== "no-speech" ? end(m.alts) : bad("quiet"); pre = m.alts[0] || ""; sr(); }; try { q.start(); } catch { m.alts.length ? end(m.alts) : bad("fail"); }
  };
  m.t = setTimeout(m.stop, sec * 1000); m.f = setTimeout(m.stop, 8000);
  if (dict) dict.start({ language: "en-US" }).catch(e => e?.code === "stopped" ? 0 : e?.code === "unavailable" ? sr() : bad(e?.code === "dismissed" ? "not_granted" : e?.code || "fail")); else sr();
});
/* 哪幾個字聽到了：照順序對，音一樣或只差一個字母都算聽到；a、the 很輕，前後都聽到就算 */
const NUM = Object.fromEntries("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ").map((w, i) => [i, w])), SAME = [["sun", "son"], ["by", "bye", "buy"], ["heard", "herd"], ["but", "butt"], ["river", "rivers"], ["they", "day"], ["sank", "sang", "sink"], ["ask", "asked"], ["in", "and"], ["then", "than"], ["plate", "played"], ["told", "tell"]];
const near = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }, toks = t => (t.toLowerCase().replace(/[’]/g, "'").match(/[a-z']+|\d+/g) || []).map(w => NUM[w] || w), eq = (a, b) => a === b || SAME.some(g => g.includes(a) && g.includes(b)) || a.length > 4 && near(a, b) <= 1;
function match(t, A) {
  const T = toks(t); let best = T.map(() => false);
  for (const x of A) { const H = toks(x), n = T.length, m = H.length, C = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) C[i][j] = eq(T[i], H[j]) ? C[i + 1][j + 1] + 1 : Math.max(C[i + 1][j], C[i][j + 1]); const o = T.map(() => false); let i = 0, j = 0; while (i < n && j < m) { if (eq(T[i], H[j])) { o[i++] = true; j++; } else if (C[i + 1][j] >= C[i][j + 1]) i++; else j++; } if (o.filter(Boolean).length > best.filter(Boolean).length) best = o; }
  return best.map((v, i) => v || /^(a|an|the)$/.test(T[i]) && (i ? best[i - 1] : true) && (i < T.length - 1 ? best[i + 1] : true) && best.some(Boolean));
}
/* ───── 錄音：存在這台裝置 ───── */
async function recorder() {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true }), ty = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(x => MediaRecorder.isTypeSupported(x)), r = new MediaRecorder(s, { ...(ty ? { mimeType: ty } : {}), audioBitsPerSecond: 48000 }), C = []; r.ondataavailable = e => e.data.size && C.push(e.data); r.start();
  return { off: () => s.getTracks().forEach(t => t.stop()), stop: () => new Promise(y => { r.onstop = () => { s.getTracks().forEach(t => t.stop()); y(new Blob(C, { type: r.mimeType })); }; if (r.state !== "inactive") r.stop(); else r.onstop(); }) };
}
const mine = b => new Promise(ok => { const a = MINE = new Audio(URL.createObjectURL(b)); a.onended = () => ok(true); a.onpause = () => a.ended || ok(false); a.onerror = () => ok(false); a.play().catch(() => ok(false)); });
/* ───── 二、跟讀：一次一句 ───── */
const paraOf = i => { let n = 0; while (i >= D.P[n].s.length) i -= D.P[n++].s.length; return n; };
function follow(o = {}) {
  if (o.i != null) cur = o.i; else if (V.r[cur]) cur = Math.max(0, S.findIndex((_, i) => !V.r[i]));
  const i = cur, x = S[i], p = D.P[paraOf(i)], my = run, num = toks(x[0]).length; let rec = null, own = null;
  PG.innerHTML = `<div class="fw">${pic(p)}<div class="ft1"><p class="mut">第 ${i + 1} 句，一共 ${S.length} 句</p><p class="fe en" id="fe">${word(x[0])}</p><div id="fz">${zh(i)}</div><div class="btns"><button class="b line" data-l>${SPK}聽一次</button><button class="b line" data-w aria-pressed="${slow}">慢一點</button><button class="b txt" data-z>${zhAll || OPEN.has(i) ? "收起中文" : "看中文"}</button></div><div class="mk" id="mk"></div></div></div>
<div class="six dots" role="group" aria-label="選一句">${S.map((_, k) => `<button class="${V.r[k] ? "dn" : ""}" data-k="${k}" aria-label="第 ${k + 1} 句${V.r[k] ? "，唸過了" : ""}" ${k === i ? 'aria-current="true"' : ""}>${k + 1}</button>`).join("")}</div>`;
  const K = $("#mk"), next = () => { quiet(); hush(); const n = S.findIndex((_, k) => k > i && !V.r[k]), a = n >= 0 ? n : S.findIndex((_, k) => !V.r[k]); if (a < 0) return finish(); run++; follow({ i: a, auto: 1 }); }, nx = t => `<button class="b ${t ? "lamp" : "line"}" data-n>${S.some((_, k) => k !== i && !V.r[k]) ? "下一句" : "唸完了"}</button>`;
  const wire = () => { $("[data-n]", K).onclick = next; const r = $("[data-r]", K); if (r) r.onclick = start; const m = $("[data-m]", K); if (m) m.onclick = async () => { quiet(); await mine(own); }; };
  const idle = (m = "") => { K.innerHTML = `<button class="b lamp mic" data-r>${MICSVG}換我唸</button><p class="hd1" role="status">${m}</p><button class="b txt" data-skip>先跳過這一句</button>`; $("[data-r]", K).onclick = start; $("[data-skip]", K).onclick = () => { quiet(); hush(); const n = S.findIndex((_, k) => k > i && !V.r[k]), a = n >= 0 ? n : S.findIndex((_, k) => k !== i && !V.r[k]); run++; if (a < 0) return finish(); follow({ i: a, auto: 1 }); }; };
  const passed = () => { if (!V.r[i]) keep({ r: [i] }); const d = $(`[data-k="${i}"]`, PG); d?.classList.add("dn"); };
  const show = A => {
    const ok = match(x[0], A), miss = ok.filter(v => !v).length; let n = 0; $("#fe").innerHTML = esc(x[0]).replace(/[A-Za-z']+/g, w => ok[n++] ? w : `<mark>${w}</mark>`); miss ? 0 : good(); passed();
    K.innerHTML = `<p class="${miss ? "try1" : "yes"}" role="status">${miss ? `有顏色的 ${miss} 個字沒聽清楚，按「聽一次」，再唸唸看。` : ["每個字都聽到了！", "唸得好清楚！", "這一句都唸對了！"][i % 3]}</p>${miss ? '<p class="mut">想先往下唸，也可以。</p>' : ""}<div class="btns ctr"><button class="b ${miss ? "lamp" : "line"}" data-r>${MICSVG}再唸一次</button>${own ? '<button class="b line" data-m>聽我唸的</button>' : ""}${nx(!miss)}</div>`; wire();
  };
  async function start() {
    if (M) return M.stop(); own = null; $("#fe").innerHTML = word(x[0]); quiet(); if (!SR && !dict) return tape1();
    K.innerHTML = `<button class="b lamp mic on" data-r>${MICSVG}正在聽，唸完按這裡</button><p class="hd1 en" role="status"></p>`; $("[data-r]", K).onclick = () => M?.stop(); let rc = null, live = true; if (!MOB && !dict && Voice.can()) recorder().then(r => live ? rc = r : r.off(), () => { });
    try { const A = await listen(t => { const h = $(".hd1", K); if (h) h.textContent = t; }, Math.min(45, 12 + num * 2), A => match(x[0], A).every(Boolean)); live = false; if (rc) own = await rc.stop(); if (my !== run && cur !== i || !K.isConnected) return; if (!A.length) return idle("沒有聽到聲音，靠近一點再唸。"); show(A); }
    catch (e) { live = false; rc?.off(); if (e?.code === "stop" || !K.isConnected) return; if (e?.code === "unavailable") return tape1(); idle(MIC[e?.code] || (e?.code === "quiet" ? "沒有聽到聲音，靠近一點再唸。" : "剛才沒有收到聲音，再按一次。")); }
  }
  /* 不能聽寫的裝置：錄下來自己聽；連錄音都不行，跟著唸就好 */
  async function tape1() {
    let r; try { if (!Voice.can()) throw 0; r = await recorder(); } catch { K.innerHTML = `<p role="status">這個裝置打不開麥克風。按「聽一次」，跟著唸兩遍就可以。</p><div class="btns ctr">${nx(1)}</div>`; $("[data-n]", K).onclick = () => { passed(); next(); }; return; }
    let ov = false; const t = setTimeout(() => stop(), 45000); K.innerHTML = `<button class="b lamp mic on" data-r>唸完了，按這裡</button><p class="hd1" role="status">正在錄音，把這一句唸出來。</p>`;
    const stop = async () => { if (ov) return; ov = true; clearTimeout(t); own = await r.stop(); if (!K.isConnected) return; passed(); K.innerHTML = `<p role="status">錄好了，和示範比比看。</p><div class="btns ctr"><button class="b line" data-m>聽我唸的</button><button class="b line" data-r>${MICSVG}再唸一次</button>${nx(1)}</div>`; wire(); }; $("[data-r]", K).onclick = stop;
  }
  $("[data-l]", PG).onclick = () => { hush(); speak(i); }; $("[data-w]", PG).onclick = e => { slow = !slow; e.currentTarget.setAttribute("aria-pressed", slow); hush(); speak(i); };
  $("[data-z]", PG).onclick = e => { const z = $(".ez", PG), h = z.hidden; z.hidden = !h; h ? OPEN.add(i) : OPEN.delete(i); e.target.textContent = h ? "收起中文" : "看中文"; };
  $$(".dots button", PG).forEach(b => b.onclick = () => { quiet(); hush(); run++; follow({ i: +b.dataset.k, auto: 1 }); }); RUN = null; idle(allR() ? "這一篇跟讀完了，想再唸哪一句都可以。" : ""); if (o.auto) speak(i);
}
function finish() {
  const L = S.map((_, i) => i).filter(i => !V.r[i]); if (!L.length) fanfare(); PG.innerHTML = L.length ? `<div class="one"><h2>還有 ${L.length} 句沒唸</h2><p>跳過的句子回頭唸一次，整篇就跟讀完了。</p><div class="btns ctr"><button class="b lamp" data-a>去唸第 ${L[0] + 1} 句</button><button class="b line" data-b>先去玩</button></div></div>` : `<div class="one"><img class="hz" src="img/mu2.png" alt="小沐"><h2>整篇跟讀完了！</h2><p>${S.length} 句都唸過了。接著玩兩個小遊戲，看看故事記住多少。</p><div class="btns ctr"><button class="b lamp" data-b>去玩</button><button class="b line" data-c>再跟讀一遍</button></div></div>`;
  const on = (k, f) => { const b = $(`[data-${k}]`, PG); if (b) b.onclick = f; }; on("a", () => { run++; follow({ i: L[0], auto: 1 }); }); on("b", () => go("play")); on("c", () => { run++; follow({ i: 0, auto: 1 }); });
}
/* ───── 三、玩 ───── */
function play() {
  const G = [["match", "聽英文，找中文", "聽一句，選出它的意思", '<svg viewBox="0 0 150 88" aria-hidden="true"><rect x="6" y="20" width="58" height="48" rx="8" fill="#1F6A4A"/><path d="M24 37v14h9l12 10V27L33 37Z" fill="#fff"/><g fill="#FFF6E3" stroke="#10293D" stroke-width="2"><rect x="82" y="8" width="62" height="20" rx="5"/><rect x="82" y="34" width="62" height="20" rx="5" fill="#FFE3AE"/><rect x="82" y="60" width="62" height="20" rx="5"/></g></svg>'], [(D.order || []).length > 2 ? "order" : "mix", ...((D.order || []).length > 2 ? ["把故事排好", "照發生的順序，一句一句點"] : ["把句子拼好", "把字卡排成一句話"]), '<svg viewBox="0 0 150 88" aria-hidden="true"><g fill="#FFF6E3" stroke="#10293D" stroke-width="2"><rect x="8" y="46" width="40" height="32" rx="5"/><rect x="55" y="28" width="40" height="32" rx="5" fill="#FFE3AE"/><rect x="102" y="10" width="40" height="32" rx="5"/></g><g fill="#10293D" font-size="20" font-weight="700" text-anchor="middle"><text x="28" y="69">1</text><text x="75" y="51">2</text><text x="122" y="33">3</text></g></svg>']];
  PG.innerHTML = `<div class="gms">${G.map(([k, t, s, v]) => `<button data-g1="${k}">${v}<b>${t}</b><span>${s}</span><em>${V.d[k === "mix" ? "order" : k] ? `${TICK}玩過了，再玩一次` : "開始玩"}</em></button>`).join("")}</div>`; $$("[data-g1]", PG).forEach(b => b.onclick = () => ({ match: mat, order: ord, mix })[b.dataset.g1]());
}
const over1 = (k, t) => { fanfare(); if (!V.d[k]) keep({ d: k }); else road(); const o = k === "match" ? "order" : "match", go2 = V.d[o]; PG.innerHTML = `<div class="one"><img class="hz" src="img/mu2.png" alt="小沐"><h2>${t}</h2><div class="btns ctr"><button class="b lamp" data-a>${go2 ? "去錄自己的聲音" : k === "match" ? `再玩「${(D.order || []).length > 2 ? "把故事排好" : "把句子拼好"}」` : "再玩「聽英文，找中文」"}</button><button class="b line" data-b>再玩一次</button></div></div>`; $("[data-a]", PG).onclick = () => go2 ? go("tape") : o === "order" ? game2() : mat(); $("[data-b]", PG).onclick = k === "match" ? mat : game2; }, game2 = () => (D.order || []).length > 2 ? ord() : mix();
const trk = (n, all) => `<div class="trk"><u style="width:${n / all * 100}%"></u>${Array.from({ length: all + 1 }, (_, i) => `<s class="${i <= n ? "on" : ""}" style="left:${i / all * 100}%"></s>`).join("")}<img src="img/mu1.png" alt="" style="left:${n / all * 100}%"></div>`;
function mat() {
  const Q = shuf(S.map((_, i) => i)).slice(0, 8); let n = 0, my = run;
  const ask = () => { if (n >= Q.length) return over1("match", "八句都找到了！"); const i = Q[n], O = shuf([i, ...shuf(S.map((_, k) => k).filter(k => k !== i)).slice(0, 2)]); PG.innerHTML = `${trk(n, Q.length)}<div class="one"><button class="hearb" aria-label="再聽一次">${SPK}</button><p class="fe en">${esc(S[i][0])}</p><div class="zo">${O.map(k => `<button data-o="${k}">${esc(S[k][1])}</button>`).join("")}</div><p class="hd1" role="status"></p></div>`; $(".hearb", PG).onclick = () => speak(i); speak(i);
    $$("[data-o]", PG).forEach(b => b.onclick = async () => { if (+b.dataset.o !== i) { b.classList.add("no"); b.disabled = true; nope(); $(".hd1", PG).textContent = "再聽一次，找找看認得的字。"; return speak(i); } quiet(); b.classList.add("ok"); $$("[data-o]", PG).forEach(x => x.disabled = true); good(); n++; await wait(800); if (my === run && b.isConnected) ask(); }); }; ask();
}
function ord() {
  const O = D.order, C = shuf(O); if (C.every((x, i) => x === O[i])) C.reverse(); let n = 0, z = false;
  PG.innerHTML = `<div class="one"><h2>故事是怎麼發生的？</h2><p class="mut">照順序點，先發生的先點。</p><div class="so">${C.map(i => `<button data-o="${i}"><i></i><span><b class="en">${esc(S[i][0])}</b><small hidden>${esc(S[i][1])}</small></span></button>`).join("")}</div><p class="hd1" role="status"></p><button class="b txt" data-z>看中文提示</button></div>`; const h = $(".hd1", PG);
  $("[data-z]", PG).onclick = e => { z = !z; $$(".so small", PG).forEach(s => s.hidden = !z); e.target.textContent = z ? "收起中文" : "看中文提示"; };
  $$(".so button", PG).forEach(b => b.onclick = async () => { const i = +b.dataset.o; if (b.classList.contains("ok")) return speak(i); if (i !== O[n]) { nope(); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); h.textContent = n ? "還有更早發生的事，再找找看。" : "想想看，故事一開始發生什麼事？"; return; } b.classList.remove("no"); b.classList.add("ok"); $("i", b).textContent = ++n; h.textContent = ""; good(); const f = await speak(i); if (n >= O.length && b.isConnected && f) over1("order", "故事排好了！"); else if (n >= O.length && b.isConnected) { await wait(900); if (b.isConnected && n >= O.length) over1("order", "故事排好了！"); } });
}
/* 沒有先後的課文，改玩拼句子：把字卡排回一句話 */
function mix() {
  const Q = shuf(S.map((_, i) => i).filter(i => S[i][0].split(/\s+/).length > 1 && S[i][0].split(/\s+/).length < 11)).slice(0, 6); let n = 0; const my = run; if (!Q.length) return over1("order", "這一課沒有句子要拼。");
  const ask = () => { if (n >= Q.length) return over1("order", "句子都拼好了！"); const i = Q[n], W = S[i][0].split(/\s+/); let C = shuf(W.map((_, k) => k)), P = []; if (C.every((x, k) => x === k)) C.reverse();
    PG.innerHTML = `${trk(n, Q.length)}<div class="one"><p class="zh0">${esc(S[i][1])}</p><div class="ansl en" aria-live="polite"></div><div class="cards mxc">${C.map(k => `<button class="en" data-k="${k}">${esc(W[k])}</button>`).join("")}</div><p class="hd1" role="status"></p><div class="btns ctr"><button class="b line" data-l>${SPK}聽一次</button><button class="b line" data-u>退回一個</button></div></div>`; const A = $(".ansl", PG), h = $(".hd1", PG);
    const show = () => { A.innerHTML = P.map(k => `<span>${esc(W[k])}</span>`).join(" ") || "<i>&nbsp;</i>"; $$("[data-k]", PG).forEach(b => b.disabled = P.includes(+b.dataset.k)); }; show(); $("[data-l]", PG).onclick = () => speak(i); $("[data-u]", PG).onclick = () => { P.pop(); h.textContent = ""; show(); };
    $$("[data-k]", PG).forEach(b => b.onclick = async () => { P.push(+b.dataset.k); show(); if (P.length < W.length) return; if (P.every((k, q) => W[k] === W[q])) { $$("button", PG).forEach(x => x.disabled = true); A.classList.add("ok"); good(); await speak(i); n++; await wait(300); if (my === run && A.isConnected) ask(); } else { nope(); h.textContent = "順序還不對，按「聽一次」，再排排看。"; } }); }; ask();
}
/* ───── 四、錄自己的聲音：一段一段錄，只有自己聽得到 ───── */
function tape() {
  const my = run, k = n => `en.${ID}.${n}`; let busy = null; if (!Voice.can()) { PG.innerHTML = '<div class="one"><p>這個瀏覽器不能錄音，請換手機的 Safari 或 Chrome。</p></div>'; return; }
  const from = n => D.P.slice(0, n).reduce((a, x) => a + x.s.length, 0);
  PG.innerHTML = `<div class="th1"><img src="img/mu2.png" alt="小沐"><div><p role="status" id="tq"></p><div class="btns" id="tb"></div></div></div>${D.P.map((p, n) => `<section class="tp1"><h3>第${"一二三四五六"[n]}段：${esc(p.h)}</h3><p class="en tx">${p.s.map(x => word(x[0])).join(" ")}</p><div class="tr" data-n="${n}"></div></section>`).join("")}<p class="mut tp">錄音只放在這台裝置，不會傳給老師。下次打開還聽得到。</p>`;
  const head = async () => { const B = await Promise.all(D.P.map((_, n) => Voice.get(k(n)))), c = B.filter(Boolean).length; if (my !== run) return; $("#tq").textContent = c === 0 ? "挑一段，把自己的聲音錄下來。" : c < B.length ? `錄好 ${c} 段了，還有 ${B.length - c} 段。` : "整篇都是你的聲音了！"; $("#tb").innerHTML = c ? `<button class="b lamp" data-all>${c < B.length ? "放我錄好的" : "放我的整篇"}</button>` : ""; const b = $("[data-all]", PG); if (b) b.onclick = async () => { if (b.on) { b.on = 0; quiet(); return b.textContent = "放我的整篇"; } quiet(); const s = sayN; b.on = 1; b.textContent = "停下來"; for (const x of B) if (x) { if (s !== sayN || !await mine(x)) break; } if (b.isConnected) { b.on = 0; b.textContent = c < B.length ? "放我錄好的" : "放我的整篇"; } }; if (c === B.length && !V.d.tape) { keep({ d: "tape" }); fanfare(); } };
  const draw = async (R, note = "") => {
    const n = +R.dataset.n, b = await Voice.get(k(n)); if (my !== run) return; const a = from(n), z = a + D.P[n].s.length - 1;
    R.innerHTML = `<div class="btns"><button class="b ${b ? "line" : ""} s" data-r>${b ? "重新錄" : "錄下我的聲音"}</button>${b ? '<button class="b line s" data-m>聽我唸的</button><button class="b line s" data-t>先聽示範，再聽我的</button>' : '<button class="b line s" data-e>先聽示範</button>'}</div><p class="mut" role="status">${note}</p>`; const on = (x, f) => { const e = $(`[data-${x}]`, R); if (e) e.onclick = () => f(e); };
    const toggle = (f) => async e => { const t = e.textContent; if (e.on) { quiet(); return; } quiet(); await wait(0); e.on = 1; e.textContent = "停下來"; await f(); if (e.isConnected) { e.on = 0; e.textContent = t; } };
    on("m", toggle(() => mine(b))); on("e", toggle(() => speak(a, z))); on("t", toggle(async () => { if (await speak(a, z)) { await wait(300); await mine(b); } }));
    on("r", async () => { if (busy) return $("[role=status]", R).textContent = "另一段還在錄，先按停。"; quiet(); busy = R; let r; try { r = await recorder(); } catch { busy = null; return $("[role=status]", R).textContent = "麥克風沒有打開，請在瀏覽器允許使用麥克風。"; } const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000); let ov = false; R.innerHTML = '<div class="btns"><button class="b red s">唸完了，停</button></div><p role="status">正在錄，把這一段唸出來。</p>'; const T = setInterval(() => { const m = $("p", R); if (m) m.textContent = `正在錄，把這一段唸出來。${sec()} 秒`; if (sec() >= 120) stop(); }, 1000), stop = async () => { if (ov) return; ov = true; RUN = null; clearInterval(T); removeEventListener("pagehide", r.off); const v = await r.stop(); busy = null; const ok = v.size > 800 && await Voice.put(k(n), v); if (my !== run) return; draw(R, ok ? "錄好了，聽聽自己的聲音。" : "沒有錄到聲音，再試一次。"); head(); }; addEventListener("pagehide", r.off); RUN = stop; $("button", R).onclick = stop; });
  }; $$(".tr", PG).forEach(R => draw(R)); head();
}
/* ───── 開始 ───── */
if (!who()) location.replace("index.html"); else (async () => {
  header([["home.html", "首頁"], ["notes.html", "我的筆記"]]); backBar(); footer("錄音只放在這台裝置，不會傳給老師"); beat(); if (who() === "s" && LS.get("coin") != null) purse(+LS.get("coin"));
  if (window.claude?.use) { claude.use("tts").then(t => { tts = t; }).catch(() => { }); claude.use("dictation").then(d => { dict = d; if (!d) return; d.onPartial(e => { if (M && !M.rec) { M.part = e.text; M.heard([glue([M.fin, M.part])]); } }); d.onFinal(e => { const m = M; if (!m || m.rec) return; m.fin = glue([m.fin, e.text]); m.part = ""; m.heard([m.fin]); }); d.onState(e => { const m = M; if (m && !m.rec && e.state === "idle" && ["viewer_stopped", "hidden", "time_limit"].includes(e.reason)) m.end(m.alts); }); }).catch(() => { }); } window.speechSynthesis?.getVoices();
  const r = await wapi("/en/get"); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); D = r.ok && r.E; if (!D && r.err !== "lesson") try { D = await getJSON(`data/en/${ID}.json`); } catch { } if (!D) { $("#sub").textContent = r.err === "lesson" ? "這一篇還沒放上來，或沒有開給你。" : "連不上網路，等一下再打開。"; return; } S = D.P.flatMap(p => p.s);
  $("#ttl").textContent = D.t; $("#sub").innerHTML = `${esc(D.zh)}　${D.k === "book" ? esc(D.of) : `用英文讀〈<a href="lesson.html?id=${ID}">${esc(D.of)}</a>〉`}，一共 ${S.length} 句${D.set ? `　<a href="word.html?id=${esc(D.set)}">這一課的單字</a>` : ""}${D.re ? "<br>改寫成故事，經文請讀原篇。" : ""}`; document.title = `${D.t}｜Play經典！生活實驗室`;
  if (r.ok) { V = { r: { ...r.v.r }, d: { ...r.v.d } }; if (r.purse) purse(r.purse.left); }
  await loadAu(); const m = U.get("m"); go(STA.some(x => x[0] === m) ? m : "hear");
})();
}
