/* 單字：一組分成好幾關，一關最多六個字。每一關五步：會唸 → 玩單字 → 考單字 → 玩句子 → 排句子；整組玩完考一張造句卷。
   遊戲由網頁自己判斷，不花額度；考卷和訂正才請 Claude 看筆跡。分關、選題、分數、進度、金幣都在小程式 play-word（cf/word-core.js）。
   word.html?id=wd001&lv=1&m=say|play|exam|put|order　讀句子、畫重點是 &m=r（&p=從哪一篇文章來） */
{
const WAPI = window.PJ_WORD || "https://play-word.chaodilemma.workers.dev", U = new URLSearchParams(window.PJ_Q ?? location.search), ID = U.get("id") || "wd001", FROM = U.get("p") || "", TC = who() === "t";
const wapi = async (p, o = {}) => { const b = { ...auth(), set: ID, ...o }; if (window.PJ_WAPI) return window.PJ_WAPI(p, b); try { return await (await fetch(WAPI + p, { method: "POST", body: JSON.stringify(b) })).json(); } catch { return { ok: false, err: "net" }; } };
const WERR = { lock: "請 Claude 看造句，給沐林的學生用。單字遊戲可以照玩。", lim: "今天的手寫辨識用完了，改用打字，或明天再來。", lim2: "今天請 Claude 看的次數用完了，明天再來。", lim3: "這個月的辨識額度用完了，先玩遊戲，請跟老師說一聲。", blank: "看不清楚，寫大一點、慢一點，再送一次。", busy: "現在很多人在用，等一下再送一次。你寫的還在。", ai: "剛才沒有讀成功，再送一次。你寫的還在。", setup: "辨識還沒開張，請跟老師說一聲。", shut: "這裡還沒打開，先把前面的玩完。", big: "寫得太大了，擦掉重寫一次。", net: "連不上網路，等一下再送。你寫的還在。", paper: "這張考卷已經收走了，請重新開始。" };
/* 外面的家庭：手寫辨識、請 Claude 看造句都上鎖 */
const XT = EXT(), LOCKH = "手寫辨識給沐林的學生用。這一題用打字，一樣有分數。", LOCKS = "請 Claude 看造句，給沐林的學生用。單字遊戲可以照玩。", HLK = `<button type="button" class="b txt lkh" data-lk>${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10zm2.400 0h5.200V7.500a2.600 2.600 0 0 0-5.200 0z"/></svg>'}手寫辨識</button>`, lks = el => $$("[data-lk]", el).forEach(b => b.onclick = () => toast(LOCKH));
const gone = r => { if (r.err === "kick" || r.err === "idle") { out(r.err === "idle" ? "idle" : "other"); return true; } }, why = r => WERR[r.err] || errText(r), wait = ms => new Promise(r => setTimeout(r, ms));
let L, WORDS, FILL, SENT, SRC, W, F, S, LV = [], V = {}, INK = {}, PAPERS = [], left = { hand: 0, ask: 0 }, ALLOPEN = false, OPEN = 1, lv = 0, sta = "say", run = 0, reading = false;
const STA = [["say", "會唸"], ["play", "玩單字"], ["exam", "考單字"], ["put", "玩句子"], ["order", "排句子"]];
const nEn = s => String(s || "").toLowerCase().replace(/[^a-z]/g, ""), cap = s => s[0].toUpperCase() + s.slice(1), whole = f => f.x.replace("＿", f.x.startsWith("＿") ? cap(W[f.w].en) : W[f.w].en);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 進度 */
const bit = (i, b) => ((V.g[i] || 0) & b) === b, ids = () => LV[lv] || [], sens = l => l.map(i => FILL.find(f => f.w === i)).filter(Boolean), sb = (f, b) => ((V.q[f.id] || 0) & b) === b, zz = l => l.every(i => V.z[i]);
const done = (k, l = ids()) => k === "say" ? l.every(i => bit(i, 1)) : k === "play" ? l.every(i => bit(i, 14)) : k === "put" ? sens(l).every(f => sb(f, 1)) : k === "order" ? sens(l).every(f => sb(f, 2)) : !!V.b[l[0]];
const can = k => ALLOPEN || zz(ids()) || k === "say" || (k === "play" ? done("say") : k === "exam" || k === "put" ? done("say") && done("play") : done("put")), allDone = () => ALLOPEN || LV.every(l => zz(l)), learned = i => !!V.k[i];
/* 逐字母比對：多寫的劃掉，漏寫的補上；差太多就不標 */
function diff(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), same = (i, j) => a[i].toLowerCase() === b[j].toLowerCase();
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = same(i, j) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  let i = 0, j = 0, h = "", c = 0; while (i < n || j < m) { if (i < n && j < m && same(i, j)) { h += esc(a[i]); i++; j++; } else if (i < n && (j >= m || T[i + 1][j] >= T[i][j + 1])) { h += `<del>${esc(a[i++])}</del>`; c++; } else { h += `<ins>${esc(b[j++])}</ins>`; c++; } } return c <= Math.max(2, m / 2) ? h : "";
}
/* ───── 發音：點一下就唸，再點一次唸慢一點。＿ 是空格，唸到那裡停一下，不洩漏答案 ───── */
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
const say = (t, show) => `<button class="spk" data-say="${esc(t)}" aria-label="唸 ${esc(t.replace("＿", "空格"))}">${show ?? esc(t)}${SPK}</button>`;
const gap = x => esc(x).replace("＿", "<u>　　　　</u>");
/* 錄好的聲音：data/say.json 是「文字 → a/e/ 裡的檔名」。新加的單字組還沒錄，就用瀏覽器裡最自然的聲音 */
let REC = {}, rAU = null; const recs = getJSON("data/say.json").then(m => REC = m).catch(() => { }), best = () => { const n = v => /natural|neural/i.test(v.name) ? 4 : /google us/i.test(v.name) ? 3 : /aria|jenny|ava|samantha|allison/i.test(v.name) ? 2 : /david|mark|zira|fred|albert/i.test(v.name) ? 0 : 1; return speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)).sort((a, b) => n(b) - n(a))[0]; };
const playRec = (f, rate) => new Promise((ok, no) => { const a = rAU = new Audio(`a/e/${f}.mp3`); a.playbackRate = rate < .75 ? .72 : 1; a.onended = a.onpause = ok; a.onerror = () => no({ code: "file" }); a.play().catch(e => e?.name === "AbortError" ? ok() : no({ code: e?.name === "NotAllowedError" ? "stopped" : "file" })); });
let tts = null, lastSay = "", slow = false, sayN = 0, tm = 0; const toast = t => { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 3600); };
async function voice(t, rate = .95, quiet) {
  const my = ++sayN, part = t.replace(/\.{3}/g, "＿").split("＿").map(x => x.trim()).filter(x => /[a-z]/i.test(x));
  rAU?.pause(); await recs; if (my !== sayN) return false; const f = REC[t.replace(/\s+/g, " ").trim()]; if (f) try { window.speechSynthesis?.cancel(); await playRec(f, rate); return my === sayN; } catch (e) { if (e?.code === "stopped") return my === sayN; }
  try {
    if (tts) await tts.speak(part.map((text, i) => ({ text, language: "en-US", rate, ...(i ? { gapBeforeMs: 700 } : {}) })));
    else if (window.speechSynthesis) { speechSynthesis.cancel(); const v = best(); await Promise.race([wait(600 + t.length * 160 / rate), new Promise((ok, no) => part.forEach((text, i) => { const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; if (v) u.voice = v; u.rate = rate; if (i === part.length - 1) u.onend = ok; u.onerror = e => /cancel|interrupt/.test(e.error) ? ok() : no({ code: "none" }); speechSynthesis.speak(u); }))]); }
    else throw { code: "none" };
  } catch (e) { if (!quiet && my === sayN && e?.code !== "stopped") toast(e?.code === "none" ? "這個瀏覽器唸不出來，請改用 Chrome、Edge 或 Safari。" : "剛才沒有唸成功，等一下再點。"); }
  return my === sayN;
}
async function speak(b) { const t = b.dataset.say; slow = "slow" in b.dataset || t === lastSay && !slow; lastSay = t; $$(".spk.on").forEach(e => e.classList.remove("on")); b.classList.add("on"); await voice(t, slow ? .65 : .95); b.classList.remove("on"); }
document.addEventListener("click", e => { const b = e.target.closest?.("[data-say]"); if (b) speak(b); });
/* 對錯的聲音 */
let ac = null; const tone = (...N) => { try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); let t = ac.currentTime; for (const [f, d] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d * .7; } } catch (e) { } };
const good = () => tone([660, .13], [880, .2]), nope = () => tone([220, .16]), fanfare = () => tone([523, .14], [659, .14], [784, .14], [1047, .42]);
/* ───── 寫字板：英文四線格。滑鼠、手指、觸控筆都能寫。ghost 是照著寫的淡字，rows 是幾行 ───── */
const fine = matchMedia("(pointer:fine)").matches, touch = matchMedia("(pointer:coarse)").matches; let pen = false;
const trace = (c, s, w) => { c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(...s[0]); if (s.length === 1) c.lineTo(s[0][0] + .1, s[0][1]); for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); if (s.length > 1) c.lineTo(...s[s.length - 1]); c.stroke(); };
const PADS = new Set(); addEventListener("resize", () => PADS.forEach(p => p.el.isConnected ? p.size() : PADS.delete(p)));
let hot = null; addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "z" && hot?.el.isConnected && !hot.lock && hot.ink.length && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); hot.undo(); } });
function Pad(el, { rows = 1, ghost = "", on = () => { } } = {}) {
  const cx = el.getContext("2d"), P = { el, ink: [], lock: false }; let cur = null, w = 0, h = 0; el.className = "pad"; el.setAttribute("aria-label", "寫字板，用滑鼠、手指或觸控筆寫");
  P.size = () => { const nw = el.clientWidth; if (!nw) return; if (w && nw !== w) P.ink = P.ink.map(s => s.map(([x, y]) => [x * nw / w, y])); w = nw; const r = Math.min(3, devicePixelRatio || 1); P.g = Math.min(rows > 1 ? (fine ? 34 : 29) : fine ? 46 : 40, ghost ? w / ghost.length * 1.05 : 99); h = rows > 1 ? P.g * 4.3 * rows + 8 : P.g * 3 + 36; el.style.height = h + "px"; el.width = w * r; el.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0); P.paint(); };
  P.paint = () => {
    const g = P.g, ln = (y, c, k, d) => { cx.strokeStyle = c; cx.lineWidth = k; cx.setLineDash(d || []); cx.beginPath(); cx.moveTo(12, y); cx.lineTo(w - 12, y); cx.stroke(); cx.setLineDash([]); }; cx.clearRect(0, 0, w, h);
    for (let i = 0; i < rows; i++) { const y = rows > 1 ? 14 + i * g * 4.3 : (h - g * 3) / 2; cx.fillStyle = "#E4F0FA"; cx.fillRect(12, y + g, w - 24, g); ln(y, "#5B8FBE", 2); ln(y + g, "#5B8FBE", 1.5, [8, 6]); ln(y + g * 2, "#D2432F", 2.5); ln(y + g * 3, "#5B8FBE", 2); if (ghost) { cx.fillStyle = "#9FB6C9"; cx.font = `${g * 1.95}px Andika,sans-serif`; cx.fillText(ghost, 22, y + g * 2); P.gw = cx.measureText(ghost).width; } }
    cx.strokeStyle = "#16324A"; P.ink.forEach(s => trace(cx, s, fine ? 4.500 : 4));
  };
  const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.onpointerdown = e => { if (P.lock || cur != null || e.button > 0 || pen && e.pointerType === "touch") return; if (e.pointerType === "pen") pen = true; e.preventDefault(); document.activeElement?.blur?.(); hot = P; el.setPointerCapture(e.pointerId); cur = e.pointerId; P.ink.push([at(e)]); P.paint(); };
  el.onpointermove = e => { if (cur !== e.pointerId) return; const s = P.ink[P.ink.length - 1], C = e.getCoalescedEvents?.() || []; for (const v of C.length ? C : [e]) { const p = at(v), q = s[s.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.2) s.push(p); } P.paint(); };
  el.onpointerup = el.onpointercancel = e => { if (cur === e.pointerId) { cur = null; on(); } };
  P.undo = () => { P.ink.pop(); P.paint(); on(); }; P.wipe = () => { P.ink = []; P.paint(); on(); }; P.wide = () => { const X = P.ink.flat().map(p => p[0]); return X.length ? Math.max(...X) - Math.min(...X) : 0; };
  /* 只送有筆跡的那一塊：白底黑字，沒有格線，也不附姓名 */
  P.shot = () => { const A = P.ink.flat(), X = A.map(p => p[0]), Y = A.map(p => p[1]), x0 = Math.min(...X) - 22, y0 = Math.min(...Y) - 22, W = Math.max(...X) + 22 - x0, H = Math.max(...Y) + 22 - y0, k = Math.min(1.6, (rows > 1 ? 1100 : 800) / W), c = document.createElement("canvas"); c.width = Math.max(60, W * k); c.height = Math.max(60, H * k); const q = c.getContext("2d"); q.fillStyle = "#fff"; q.fillRect(0, 0, c.width, c.height); q.scale(k, k); q.translate(-x0, -y0); q.strokeStyle = "#111"; P.ink.forEach(s => trace(q, s, 4.2)); return c.toDataURL("image/png").split(",")[1]; };
  P.thin = () => P.ink.map(s => s.filter((_, i) => i % 2 === 0 || i === s.length - 1).map(p => p.map(Math.round))); PADS.add(P); P.size(); document.fonts?.load("40px Andika").then(P.paint, () => { }); return P;
}
function svg(j) { try { const A = typeof j === "string" ? JSON.parse(j) : j, P = A.flat(), x = Math.min(...P.map(p => +p[0])) - 10, y = Math.min(...P.map(p => +p[1])) - 10, w = Math.max(...P.map(p => +p[0])) + 10 - x, h = Math.max(...P.map(p => +p[1])) + 10 - y; if (![x, y, w, h].every(Number.isFinite)) return ""; return `<svg class="hw" viewBox="${x} ${y} ${w} ${h}" style="width:${Math.round(w)}px" role="img" aria-label="手寫的答案"><g fill="none" stroke="#16324A" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">${A.map(s => `<path d="M${s.map(p => `${+p[0]} ${+p[1]}`).join("L")}"/>`).join("")}</g></svg>`; } catch { return ""; } }
/* ───── 畫面鍵盤：跟著打字的那一格走。關掉就跳出裝置自己的鍵盤 ───── */
let shift = false; const kbOn = () => LS.get("wd-kbe") !== "0";
function keys(K, fd, s) {
  const key = (c, t = c, x = "") => `<button type="button" data-k="${c}"${x}>${t}</button>`, row = a => `<div>${a.join("")}</div>`, up = c => shift ? c.toUpperCase() : c, put = () => { const on = kbOn(); fd.inputMode = on && touch ? "none" : "text"; K.innerHTML = `${on ? row([..."qwertyuiop"].map(c => key(c, up(c)))) + row([..."asdfghjkl"].map(c => key(c, up(c)))) + row([key("shift", "大寫", ` class="wd" aria-pressed="${shift}"`), ...[..."zxcvbnm"].map(c => key(c, up(c))), key("del", "刪除", ' class="wd"')]) + row([key(","), key("'"), key(" ", "空白", ' class="sp0"'), key("-"), key("."), ...(s ? [key("?")] : [])]) : ""}<button type="button" class="b txt" data-kb>${on ? "改用裝置自己的鍵盤" : "打開畫面上的英文鍵盤"}</button>`; };
  K.className = "keys"; put(); K.onpointerdown = e => { if (e.target.closest("button")) e.preventDefault(); };
  K.onclick = e => { const b = e.target.closest("button"); if (!b) return; if ("kb" in b.dataset) { LS.set("wd-kbe", kbOn() ? "0" : "1"); fd.blur(); put(); return fd.focus({ preventScroll: true }); } const k = b.dataset.k; if (fd.readOnly) return; if (k === "shift") { shift = !shift; return put(); } const a = fd.selectionStart ?? fd.value.length, z = fd.selectionEnd ?? a; if (k === "del") fd.setRangeText("", a === z ? Math.max(0, a - 1) : a, z, "end"); else { fd.setRangeText(shift ? k.toUpperCase() : k, a, z, "end"); if (shift) { shift = false; put(); } } fd.dispatchEvent(new Event("input")); if (!touch) fd.focus({ preventScroll: true }); };
}
/* ───── 聽他唸：回傳聽到的幾種可能。不能語音辨識的裝置，改成錄下來自己聽 ───── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let dict = null, M = null;
const MIC = { not_granted: "沒有打開麥克風，請允許以後再按一次。", unavailable: "這個裝置不能聽你唸，改成錄音，自己聽聽看。", rate_limited: "麥克風正在忙，等一下再按。" }, hush = () => { const m = M; M = null; if (m) { clearTimeout(m.t); clearTimeout(m.f); m.rec ? m.rec.abort() : dict?.stop().catch(() => { }); m.no({ code: "stop" }); } };
/* 一直聽到唸完為止：全部的字都聽到就收；停下來超過 calm 毫秒才算唸完；最多聽 sec 秒。
   有些瀏覽器一停頓就自己關掉，句子還沒唸完就馬上接著聽，前面聽到的留著 */
const glue = L => L.map(x => x.trim()).filter(Boolean).reduce((a, x) => { const p = a[a.length - 1]; if (p && x.toLowerCase().startsWith(p.toLowerCase())) a[a.length - 1] = x; else a.push(x); return a; }, []).join(" ");
const listen = (part, { long = false, sec = 10, calm = 1600, full = () => false } = {}) => new Promise((ok, no) => {
  hush(); sayN++; rAU?.pause(); tts?.stop?.().catch(() => { }); window.speechSynthesis?.cancel(); const m = M = { ok, no, fin: "", part: "", alts: [] }, off = () => { M = null; clearTimeout(m.t); clearTimeout(m.f); }, bad = code => { if (M !== m) return; off(); no({ code }); }; let pre = "", over = false, again = 0;
  const end = m.end = a => { if (M !== m) return; off(); ok(a.filter(Boolean)); };
  m.stop = () => { if (M !== m || over) return; over = true; if (m.rec) { try { m.rec.stop(); } catch { } setTimeout(() => end(m.alts), 1500); } else { dict?.stop().catch(() => { }); end(m.alts); } };
  m.heard = A => { if (M !== m) return; m.alts = A; part(A[0] || ""); if (over) return; clearTimeout(m.f); m.f = setTimeout(m.stop, full(A) ? 500 : calm); };
  const sr = () => {
    if (!SR) return bad("unavailable"); const q = m.rec = new SR(); let err = ""; q.lang = "en-US"; q.interimResults = true; q.maxAlternatives = 6; q.continuous = long;
    q.onresult = e => { if (M !== m || m.rec !== q) return; const R = [...e.results]; m.heard([...Array(Math.max(...R.map(x => x.length)))].map((_, i) => glue([pre, ...R.map(x => (x[i] || x[0]).transcript)]))); };
    q.onerror = e => { err = e.error; if (err === "no-speech" || err === "aborted") return; bad({ "not-allowed": "not_granted", "service-not-allowed": "unavailable", "audio-capture": "unavailable" }[err] || "fail"); };
    q.onend = () => { if (M !== m || m.rec !== q) return; if (over || !long || full(m.alts) || ++again > 5) return m.alts.length || err !== "no-speech" ? end(m.alts) : bad("quiet"); pre = m.alts[0] || ""; sr(); }; try { q.start(); } catch { m.alts.length ? end(m.alts) : bad("fail"); }
  };
  m.t = setTimeout(m.stop, sec * 1000); m.f = setTimeout(m.stop, 8000);
  if (dict) dict.start({ language: "en-US" }).catch(e => e?.code === "stopped" ? 0 : e?.code === "unavailable" ? sr() : bad(e?.code === "dismissed" ? "not_granted" : e?.code || "fail")); else sr();
});
/* 唸單字：可能的寫法裡有一個對就算；唸句子：六成以上的字聽得出來就算 */
const near = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const hitW = (w, A) => A.some(t => { const a = nEn(t), T = [w.en, ...(w.homo || [])].map(nEn); return T.some(x => a === x || a === "the" + x || a === "a" + x || a.length < x.length * 2.500 && a.includes(x) && x.length > 3 || x.length > 5 && near(a, x) <= (x.length > 9 ? 2 : 1)); });
/* 句子裡哪些字聽到了：回傳跟原句一樣長的 [字, 有沒有聽到]。數字會被寫成 6，先換回 six */
const NUM = "zero one two three four five six seven eight nine ten eleven twelve".split(" "), toks = x => (x.toLowerCase().replace(/\b(\d+)\b/g, (_, d) => NUM[d] || d).replace(/[’‘]/g, "'").match(/[a-z']+/g) || []);
const heardW = (t, A) => { const P = t.split(/\s+/).filter(Boolean); let bst = null; for (const a of A.length ? A : [""]) { const B = new Set(toks(a)), R = P.map(p => [p, toks(p).every(w => B.has(w))]), n = R.filter(x => x[1]).length; if (!bst || n > bst.n) bst = { n, R }; } return bst.R; }, fullS = (t, A) => heardW(t, A).every(x => x[1]);
/* 換我唸：只當練習。唸完告訴他聽到什麼，要不要再唸、要不要往下走，都由他決定；「下一個」一直都在。
   word＝單字物件（同音字也算對）；句子不給。to＝[按鈕的字, 按了做什麼] */
function mic(box, text, word, to) {
  const num = text.trim().split(/\s+/).length, long = num > 3, sec = long ? Math.min(45, 12 + num * 2) : 10, my = run, MIC0 = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>', full = A => word ? hitW(word, A) : fullS(text, A);
  let rec = null, url = ""; box.innerHTML = '<div class="btns ctr" data-r></div><div class="fbk" role="status"></div>'; const R = $("[data-r]", box), fb = h => $(".fbk", box).innerHTML = h || "";
  const row = L => { R.innerHTML = [...L, [to[0], () => { hush(); if (rec) { rec.onstop = null; rec.stop(); } to[1](); }, "nxt" + (L.done ? " lamp" : " line")]].map(([t, , c]) => `<button class="b ${c}">${t}</button>`).join(""); [...L, [0, () => { hush(); if (rec?.state === "recording") rec.stop(); rec = null; to[1](); }]].forEach((x, i) => R.children[i].onclick = x[1]); };
  const idle = (t, done) => { const L = [[MIC0 + t, go, "mic " + (done ? "line" : "lamp")]]; L.done = done; row(L); };
  const tell = A => {
    if (!A.length) return idle("再唸一次"), fb("沒有聽到聲音，靠近一點再唸。"); if (full(A)) { good(); idle("再唸一次", true); return fb('<b class="yes">唸對了</b>'); }
    idle("再唸一次"); if (word && num === 1) return fb(`聽到的是「<span class="en">${esc(A[0])}</span>」。可以再唸一次，也可以直接往下走。`);
    const H = heardW(text, A), n = H.filter(x => x[1]).length; fb(`<p class="hw0 en">${H.map(([w, y]) => `<span class="${y ? "y" : "o"}">${esc(w)}</span>`).join(" ")}</p>${n ? "綠色的字聽到了，橘色的字再練一次" : `聽到的是「<span class="en">${esc(A[0])}</span>」，可以再唸一次`}，也可以直接往下走。`);
  };
  const go = async () => {
    if (M) return M.stop(); const b = $(".mic", box); b.classList.remove("line"); b.classList.add("on", "lamp"); b.lastChild.data = long ? "正在聽，唸完按這裡" : "正在聽，請唸"; fb("");
    try { const A = await listen(t => { if (my === run) fb(`<span class="en">${esc(t)}</span>`); }, { long, sec, calm: long ? 4000 : 1600, full }); if (my === run) tell(A); }
    catch (e) { if (my !== run || e?.code === "stop") return; if (e?.code === "unavailable") return tape(MIC.unavailable); idle("換我唸"); fb(MIC[e?.code] || (e?.code === "quiet" ? "沒有聽到聲音，靠近一點再唸。" : "剛才沒有收到聲音，再按一次。")); }
  };
  /* 不能語音辨識的裝置：錄下來自己聽，先放老師的，再放自己的 */
  const tape = m => { const L = [["開始錄音", async () => {
    if (rec) return rec.stop(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return fb("麥克風打不開。點喇叭聽三遍，每一遍都跟著唸。"); }
    if (my !== run) return st.getTracks().forEach(t => t.stop()); const q = rec = new MediaRecorder(st), C = [], b = $(".mic", box); q.ondataavailable = e => C.push(e.data); b.textContent = "唸完了，按這裡"; b.classList.add("on"); fb("");
    q.onstop = () => { st.getTracks().forEach(t => t.stop()); rec = null; if (my !== run) return; URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(C)); const K = [["聽聽看：先老師，再自己", async () => { await voice(text); if (my === run) new Audio(url).play(); }, "lamp"], ["重錄", () => tape(""), "line"]]; row(K); fb("跟老師唸的比一比，像不像？"); }; q.start(); setTimeout(() => q.state === "recording" && q.stop(), (sec + 5) * 1000);
  }, "mic lamp"]]; row(L); fb(m); };
  SR || dict ? idle("換我唸") : tape("");
}
/* ───── 關卡和步驟 ───── */
const PG = $("#pg"), PASS = 80, name = l => l === "s" ? "造句卷" : `第 ${l + 1} 關`, TICK = '<svg class="tk" viewBox="0 0 24 24" aria-label="完成"><path d="M4.500 12.500 10 18 20 6.500"/></svg>', LOCK = '<svg class="lk0" viewBox="0 0 24 24" aria-label="還沒打開"><rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg>';
/* 遊戲過了一步就存。連不上網路時先記在手上，下一步一起補 */
const owe = []; async function keep(g, i, l = lv) {
  const M0 = g === "put" || g === "order" ? V.q : V.g, b = { say: 1, hear: 2, pair: 4, spell: 8, put: 1, order: 2 }[g]; i.forEach(x => M0[x] = (M0[x] || 0) | b); draw0(); owe.push({ g, i, l }); if (keep.on) return; keep.on = 1;
  while (owe.length) { const o = owe[0], r = await wapi("/play", o); if (gone(r)) return; if (!r.ok) { if (r.err === "net") { toast("連不上網路，等一下會自己再存。"); await wait(6000); continue; } owe.shift(); continue; } owe.shift(); if (!ALLOPEN) { const w = OPEN; OPEN = r.open; for (const k of ["g", "q"]) for (const x in r.v[k]) V[k][x] = (V[k][x] || 0) | r.v[k][x]; V.z = r.v.z; if (OPEN > w) toast(`第 ${OPEN} 關打開了。`); } gotCoin(r); draw0(); }
  keep.on = 0;
}
function map() {
  $("#lvs").innerHTML = LV.map((l, i) => { const o = i < OPEN, b = V.b[l[0]], d = zz(l); return `<button data-l="${i}" ${o ? "" : "disabled"} ${!reading && lv === i ? 'aria-current="true"' : ""} class="${d ? "dn" : ""}"><i>${o ? d ? TICK : i + 1 : LOCK}</i><b>第 ${i + 1} 關</b><small>${b ? `${b.s} 分${b.s >= PASS ? "，通過" : ""}` : o ? d ? "還沒考" : `${l.length} 個字` : ""}</small></button>`; }).join("") + (SENT.length ? `<button data-l="s" ${allDone() || XT ? "" : "disabled"} ${!reading && lv === "s" ? 'aria-current="true"' : ""}><i>${allDone() && !XT ? "句" : LOCK}</i><b>造句卷</b><small>${XT ? "沐林學生用" : V.b.s ? `${V.b.s.s} 分` : allDone() ? "五題" : "全部玩完才開"}</small></button>` : "") + `<button data-l="r" ${reading ? 'aria-current="true"' : ""}><i>讀</i><b>讀句子</b><small>畫重點</small></button>` + (L.art ? '<button data-l="a"><i>文</i><b>讀課文</b><small>聽和朗讀</small></button>' : "");
  const n = $$("#lvs button").length; $("#lvs").style.setProperty("--c", n < 6 ? n : n % 5 ? n % 4 ? n % 3 ? 5 : 3 : 4 : 5); $$("#lvs [data-l]").forEach(b => b.onclick = () => { const k = b.dataset.l; k === "a" ? location.href = "english.html?id=" + L.art : k === "r" ? read() : open(k === "s" ? "s" : +k); });
}
function road() { const R = $("#road"); R.hidden = reading || lv === "s"; if (R.hidden) return; R.innerHTML = STA.map(([k, t], i) => { const c = can(k), d = done(k); return `<li><button data-s="${k}" ${c ? "" : "disabled"} ${k === sta ? 'aria-current="step"' : ""} class="${d ? "dn" : ""}"><i>${d ? TICK : c ? i + 1 : LOCK}</i>${t}</button></li>`; }).join(""); $$("[data-s]", R).forEach(b => b.onclick = () => go(b.dataset.s)); }
const draw0 = () => { map(); road(); };
/* 打開一關：從還沒做完的那一步開始 */
function open(l, s) { reading = false; lv = l; if (l === "s") return go("exam"); const nx = STA.map(x => x[0]).find(k => k !== "exam" && !done(k)); go(s && can(s) ? s : !nx ? V.b[ids()[0]] ? "say" : "exam" : nx === "put" && !V.b[ids()[0]] ? "exam" : can(nx) ? nx : "say"); }
function stage() { run++; hush(); grab(); MARK.off(); reading = false; document.body.classList.remove("ex"); PG.hidden = false; $("#read").hidden = true; $("#low").hidden = false; }
function go(s) {
  stage(); sta = s; $("#ttl").textContent = lv === "s" ? `${L.t}：造句卷` : `${L.t}：第 ${lv + 1} 關`; $("#sub").textContent = { say: "聽一聽，跟著唸。", play: "三個遊戲，玩完就記得了。", exam: lv === "s" ? XT ? "先玩上面的關卡。" : "整組的字都玩過了，用它們寫自己的句子。" : "看中文，寫英文。", put: "把單字點進句子，再跟著唸。", order: "把字卡排成一句話。" }[s];
  history.replaceState(null, "", `word.html?id=${ID}&lv=${lv === "s" ? "s" : lv + 1}&m=${s}${FROM ? `&p=${encodeURIComponent(FROM)}` : ""}`); draw0(); ({ say: sSay, play: sPlay, exam: sExam, put: sPut, order: sOrder })[s]();
  if (go.n++ && innerWidth < 700) (lv === "s" ? PG : $("#road")).scrollIntoView({ block: "start", behavior: "smooth" });
}
go.n = 0;
/* 小沐往前走：一共 n 步，走到第 i 步 */
const trk = (i, n) => `<div class="trk" role="img" aria-label="做了 ${i} 個，共 ${n} 個"><u style="width:${i / n * 100}%"></u>${Array.from({ length: n + 1 }, (_, k) => `<s class="${k <= i ? "on" : ""}" style="left:${k / n * 100}%"></s>`).join("")}<img src="img/mu1.png" alt="" style="left:${i / n * 100}%"></div>`, step = (i, n) => { const t = $(".trk"); if (t) t.outerHTML = trk(i, n); };
const em = w => w.em ? `<span class="em" aria-hidden="true">${esc(w.em)}</span>` : "";
const up = () => { const t = PG.getBoundingClientRect().top; if (t < 0 || t > innerHeight * .7) PG.scrollIntoView({ block: "start", behavior: "smooth" }); };
function fin(h, p, B) { up(); fanfare(); PG.innerHTML = `<div class="end"><img src="img/mu1.png" alt="小沐"><h2>${h}</h2><p class="mut">${p}</p><div class="btns">${B.map(([, t], i) => `<button class="b ${i ? "line" : "lamp"}">${t}</button>`).join("")}</div></div>`; $$(".end .b", PG).forEach((b, i) => b.onclick = B[i][0]); }
/* ───── 一、會唸 ───── */
function sSay() {
  const A = ids(); let i = Math.max(0, A.findIndex(x => !bit(x, 1))); const show = auto => {
    hush(); run++; const w = W[A[i]], was = bit(w.id, 1), rest = A.filter(x => x !== w.id && !bit(x, 1)), more = rest.length || was && i < A.length - 1; PG.innerHTML = `${trk(A.filter(x => bit(x, 1)).length, A.length)}<div class="one">${em(w)}<p class="big">${say(w.en)}</p><p class="zh0">${esc(w.zh)}　<span class="mut">${esc(w.pos)}</span></p><div class="btns ctr"><button class="b line" data-say="${esc(w.en)}" data-slow>慢慢唸</button></div><div class="mk" id="mk"></div></div><div class="six">${A.map((x, n) => `<button data-n="${n}" ${n === i ? 'aria-current="true"' : ""} class="${bit(x, 1) ? "dn" : ""}">${esc(W[x].en)}</button>`).join("")}</div>`;
    $$("[data-n]", PG).forEach(b => b.onclick = () => { i = +b.dataset.n; show(1); }); if (auto) voice(w.en, .85, 1);
    mic($("#mk"), w.en, w, [more ? "下一個" : "去玩遊戲", () => { if (!was) keep("say", [w.id]); if (!more) return go("play"); i = rest.length ? A.indexOf(rest.find(x => A.indexOf(x) > i) || rest[0]) : i + 1; show(1); }]);
  }; show();
}
/* ───── 二、玩單字：聽音找字、翻牌、拼字 ───── */
const GAME = [["hear", 2, "聽音找字", "聽到哪個字，就點哪個字。"], ["pair", 4, "翻牌配對", "翻兩張，英文和中文是一對就留著。"], ["spell", 8, "點字母拼字", "照順序點字母，把字拼出來。"]];
function sPlay() {
  const A = ids(), d = b => A.every(i => bit(i, b)), n = GAME.findIndex(g => !d(g[1])); PG.innerHTML = `<div class="gms">${GAME.map(([k, b, t, p], i) => `<button data-g="${k}" ${ALLOPEN || i <= n || n < 0 ? "" : "disabled"} class="${d(b) ? "dn" : ""}">${PIC[k]}<b>${t}</b><span>${p}</span><em>${d(b) ? `${TICK}玩過了，再玩一次` : ALLOPEN || i <= n ? "開始玩" : "先玩前一個"}</em></button>`).join("")}</div>${n < 0 ? `<div class="btns ctr pbt"><button class="b lamp" id="ex">去考單字</button><button class="b line" id="pu">先玩句子</button></div>` : ""}`;
  $$("[data-g]", PG).forEach(b => b.onclick = () => ({ hear: gHear, pair: gPair, spell: gSpell })[b.dataset.g]()); if (n < 0) { $("#ex").onclick = () => go("exam"); $("#pu").onclick = () => go("put"); }
}
const PIC = {
  hear: '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M20 27v16h13l17 14V13L33 27Z" fill="#1F6A4A"/><path d="M59 25a14 14 0 0 1 0 20M67 17a26 26 0 0 1 0 36" fill="none" stroke="#1F6A4A" stroke-width="5" stroke-linecap="round"/><rect x="82" y="13" width="30" height="19" rx="4" fill="#FFE3AE" stroke="#10293D" stroke-width="2.500"/><rect x="82" y="38" width="30" height="19" rx="4" fill="#F4A833" stroke="#10293D" stroke-width="2.500"/></svg>',
  pair: '<svg viewBox="0 0 120 70" aria-hidden="true"><g stroke="#10293D" stroke-width="2.500"><rect x="16" y="10" width="36" height="50" rx="5" fill="#6A3F73" transform="rotate(-7 34 35)"/><rect x="66" y="10" width="36" height="50" rx="5" fill="#FFE3AE" transform="rotate(6 84 35)"/></g><path d="M75 36l7 7 13-15" fill="none" stroke="#1F6A4A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  spell: '<svg viewBox="0 0 120 70" aria-hidden="true"><g stroke="#10293D" stroke-width="2.500"><rect x="8" y="21" width="30" height="30" rx="5" fill="#FFE3AE"/><rect x="45" y="13" width="30" height="30" rx="5" fill="#F4A833"/><rect x="82" y="21" width="30" height="30" rx="5" fill="#FFE3AE"/></g><g font-family="Andika,sans-serif" font-size="24" text-anchor="middle" fill="#10293D"><text x="23" y="43">a</text><text x="60" y="35">b</text><text x="97" y="43">c</text></g></svg>'
};
const over = (k, t, nx) => { keep(k, ids()); const i = GAME.findIndex(g => g[0] === k), n = GAME[i + 1]; fin(t, n ? `下一個遊戲是「${n[2]}」。` : "三個遊戲都玩完了，可以考試，也可以先玩句子。", n ? [[nx, n[2]], [sPlay, "回遊戲清單"]] : [[() => go("exam"), "去考單字"], [() => go("put"), "先玩句子"]]); };
function gHear() {
  const my = ++run, A = ids(), n = A.length; let Q = shuf(A), k = 0; const ask = () => {
    if (!Q.length) return over("hear", "全部聽對了", gPair); const w = W[Q[0]]; let lockd = false; PG.innerHTML = `${trk(k, n)}<div class="one"><button class="hearb" data-say="${esc(w.en)}" aria-label="再聽一次">${SPK}</button><p class="mut">點喇叭可以再聽</p><div class="cards">${shuf(A).map(i => `<button data-i="${i}" class="en">${esc(W[i].en)}</button>`).join("")}</div><p class="hd1" role="status"></p></div>`; wait(250).then(() => my === run && voice(w.en, .9));
    $$("[data-i]", PG).forEach(b => b.onclick = async () => { if (lockd || b.disabled) return; if (b.dataset.i === w.id) { lockd = true; good(); b.classList.add("ok"); b.insertAdjacentHTML("beforeend", `<small>${esc(w.zh)}</small>`); $(".hd1", PG).textContent = ""; if (!ask.miss) { Q.shift(); k++; } else { Q.push(Q.shift()); ask.miss = 0; } step(k, n); await wait(1100); if (my === run) ask(); } else { nope(); ask.miss = 1; b.classList.add("no"); b.disabled = true; $(".hd1", PG).innerHTML = `你點的是 <b class="en">${esc(W[b.dataset.i].en)}</b>，${esc(W[b.dataset.i].zh)}。再聽一次。`; voice(w.en, .75, 1); } });
  }; ask.miss = 0; ask();
}
function gPair() {
  const my = ++run, A = ids(), C = shuf(A.flatMap(i => [[i, "e"], [i, "z"]])); let up = [], k = 0, busy = false;
  PG.innerHTML = `${trk(0, A.length)}<div class="pr">${C.map(([i, t], n) => `<button data-n="${n}" aria-label="第 ${n + 1} 張牌"><span class="f"></span><span class="r ${t}">${t === "e" ? `<b class="en">${esc(W[i].en)}</b>` : `${em(W[i])}<b>${esc(W[i].zh)}</b>`}</span></button>`).join("")}</div><p class="hd1" role="status">翻開英文會唸出來。</p>`;
  $$("[data-n]", PG).forEach((b, n) => b.onclick = async () => {
    if (busy || up.includes(n) || b.classList.contains("ok")) return; b.classList.add("up"); up.push(n); if (C[n][1] === "e") voice(W[C[n][0]].en, .9, 1); if (up.length < 2) return; busy = true; const [x, y] = up, B = $$("[data-n]", PG), hit = C[x][0] === C[y][0]; await wait(hit ? 500 : 1300); if (my !== run) return;
    if (hit) { good(); B[x].classList.add("ok"); B[y].classList.add("ok"); step(++k, A.length); $(".hd1", PG).innerHTML = `<b class="en">${esc(W[C[x][0]].en)}</b>　${esc(W[C[x][0]].zh)}`; if (k === A.length) { await wait(900); if (my === run) over("pair", "每一對都找到了", gSpell); } } else { B[x].classList.remove("up"); B[y].classList.remove("up"); } up = []; busy = false;
  });
}
let onKey = null; addEventListener("keydown", e => { if (onKey && !e.ctrlKey && !e.metaKey && /^[a-z]$/i.test(e.key) && PG.contains($(".tray"))) onKey(e.key.toLowerCase()); });
function gSpell() {
  const my = ++run, Q = shuf(ids()), n = Q.length; let k = 0; const ask = () => {
    if (k === n) { onKey = null; return over("spell", "每個字都拼出來了", null); } const w = W[Q[k]], T = [...w.en], B = shuf(T.map((c, i) => [c, i]).filter(([c]) => /[a-z]/i.test(c))); let at = 0, miss = 0; const skip = () => { while (at < T.length && !/[a-z]/i.test(T[at])) at++; }; skip();
    PG.innerHTML = `${trk(k, n)}<div class="one">${em(w)}<p class="zh1">${esc(w.zh)}</p><p class="mut">${esc(w.pos)}</p><p class="slots">${w.en.split(" ").map((p, j, a) => { const o = a.slice(0, j).join(" ").length + (j ? 1 : 0); return `<span>${[...p].map((c, i) => /[a-z]/i.test(c) ? `<i data-p="${o + i}"></i>` : `<em>${esc(c)}</em>`).join("")}</span>`; }).join("")}</p><div class="tray">${B.map(([c]) => `<button class="en" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="btns ctr"><button class="b line" data-say="${esc(w.en)}">聽一次</button></div><p class="hd1" role="status"></p></div>`;
    const tap = async b => { if (at >= T.length || !b || b.disabled) return; if (b.dataset.c.toLowerCase() !== T[at].toLowerCase()) { nope(); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); if (++miss >= 3) { const h = $$(".tray button:not(:disabled)", PG).find(x => x.dataset.c.toLowerCase() === T[at].toLowerCase()); h?.classList.add("hint"); } return; } miss = 0; $$(".hint", PG).forEach(x => x.classList.remove("hint")); tone([520 + at * 28, .09]); $(`[data-p="${at}"]`, PG).textContent = T[at]; b.disabled = true; at++; skip(); if (at < T.length) return; good(); step(++k, n); $(".slots", PG).classList.add("ok"); voice(w.en, .9, 1); await wait(1500); if (my === run) ask(); };
    $$(".tray button", PG).forEach(b => b.onclick = () => tap(b)); onKey = c => { const L0 = $$(".tray button:not(:disabled)", PG), b = L0.find(x => x.dataset.c.toLowerCase() === c); b ? tap(b) : nope(); };
  }; ask();
}
/* ───── 四、玩句子；五、排句子 ───── */
const from = f => { const s = SRC[f.s]; return !s ? "" : `${s.img ? `<img class="sp1" src="img/${esc(s.img)}.webp" alt="${esc(s.alt)}">` : ""}<p class="mut">${esc(s.t)}${s.o ? `　<span class="kai">${esc(s.o)}</span>` : ""}</p>`; };
function sPut() {
  const A = sens(ids()), n = A.length; if (!n) return fin("這一關沒有句子", "到「讀句子」看看別的句子。", [[read, "讀句子"]]); let k = A.findIndex(f => !sb(f, 1)); if (k < 0) k = 0; let c = k; const ask = () => {
    if (k === n) return fin(`${"零一二三四五六"[n]}個字都放進句子裡了`, "再把句子排一排，這一關就玩完了。", [[() => go("order"), "去排句子"]]); const my = ++run, f = A[k], w = W[f.w];
    PG.innerHTML = `${trk(c, n)}<div class="one sn">${from(f)}<p class="st en" id="st">${gap(f.x)}</p><p class="mut">提示：${esc(f.h)}</p><div class="cards c4">${shuf([f.w, ...shuf(ids().filter(i => i !== f.w)).slice(0, 3)]).map(i => `<button data-i="${i}" class="en">${esc(W[i].en)}</button>`).join("")}</div><p class="hd1" role="status"></p><div class="mk" id="mk"></div></div>`;
    $$("[data-i]", PG).forEach(b => b.onclick = async () => {
      if (b.dataset.i !== f.w) { nope(); b.classList.add("no"); b.disabled = true; $(".hd1", PG).innerHTML = `<b class="en">${esc(W[b.dataset.i].en)}</b> 是「${esc(W[b.dataset.i].zh)}」，放進去不通。`; return; }
      good(); $(".cards", PG).remove(); $("#st").innerHTML = say(whole(f), esc(f.x).replace("＿", `<ins>${esc(f.x.startsWith("＿") ? cap(w.en) : w.en)}</ins>`)); $(".hd1", PG).textContent = f.zh; keep("put", [f.id]); c = Math.max(c, k + 1); step(c, n); mic($("#mk"), whole(f), null, [k === n - 1 ? "完成" : "下一句", () => { k++; ask(); }]); voice(whole(f), .85, 1);
    });
  }; ask();
}
/* 句子切成字卡：單字表上的片語不拆開 */
const tiles = f => { const p = W[f.w].en; return f.x.replace("＿", (f.x.startsWith("＿") ? cap(p) : p).replace(/ /g, "\u00a0")).split(" "); };
function sOrder() {
  const A = sens(ids()), n = A.length; if (!n) return fin("這一關沒有句子", "到「讀句子」看看別的句子。", [[read, "讀句子"]]); let k = A.findIndex(f => !sb(f, 2)); if (k < 0) k = 0; let c = k; const ask = () => {
    if (k === n) { const l = lv, more = l + 1 < LV.length; return fin(`第 ${l + 1} 關玩完了`, V.b[ids()[0]] ? "還可以再考一次，留下最高分。" : "考單字還沒考，現在考最記得。", [...(V.b[ids()[0]] ? [] : [[() => go("exam"), "去考單字"]]), ...(more ? [[() => open(l + 1), `去第 ${l + 2} 關`]] : SENT.length && !XT ? [[() => open("s"), "去考造句卷"]] : []), ...(V.b[ids()[0]] ? [[() => go("exam"), "再考一次"]] : [])]); }
    const my = ++run, f = A[k], T = tiles(f); let put = [], tray = shuf(T.map((_, i) => i)); if (T.length > 2 && tray.every((v, i) => v === i)) tray.reverse(); let bad = 0, end = false;
    PG.innerHTML = `${trk(c, n)}<div class="one sn"><p class="zh1">${esc(f.zh)}</p><div class="line0 en" id="ln"></div><div class="tray wd0" id="tr"></div><p class="hd1" role="status">點字卡，照順序排上去。點排好的字卡，可以拿下來。</p><div class="btns ctr" id="nx"></div></div>`;
    const card = (i, x = "") => `<button class="en ${x}" data-t="${i}">${esc(T[i])}</button>`, draw = red => { $("#ln").innerHTML = put.map((i, j) => card(i, red != null && j >= red ? "no" : "")).join("") || '<span class="mut">句子排在這裡</span>'; $("#tr").innerHTML = tray.map(i => card(i)).join(""); $$("#tr [data-t]").forEach(b => b.onclick = () => { if (end) return; const i = +b.dataset.t; tray = tray.filter(x => x !== i); put.push(i); tone([600, .07]); draw(); if (!tray.length) check(); }); $$("#ln [data-t]").forEach(b => b.onclick = () => { if (end) return; const i = +b.dataset.t; put = put.filter(x => x !== i); tray.push(i); draw(); }); };
    const check = async () => {
      const m = put.findIndex((i, j) => T[i] !== T[j]); end = true; if (m >= 0) { nope(); draw(m); $(".hd1", PG).textContent = m ? `前面 ${m} 張排對了，紅色的再排一次。` : "開頭的字第一個字母是大寫，再排一次。"; await wait(1100); if (my !== run) return; tray = shuf(put.slice(m)); put = put.slice(0, m); end = false; draw(); if (++bad >= 2) { $(".hd1", PG).innerHTML = `下一張是 <b class="en">${esc(T[m])}</b>。`; } return; }
      good(); $("#ln").innerHTML = say(whole(f)); $("#ln").classList.add("ok"); $("#tr").innerHTML = ""; $(".hd1", PG).textContent = ""; keep("order", [f.id]); c = Math.max(c, k + 1); step(c, n); $("#nx").innerHTML = `<button class="b lamp">${k === n - 1 ? "完成" : "下一句"}</button>`; $("#nx .b").onclick = () => { k++; ask(); }; voice(whole(f), .85, 1);
    }; draw();
  }; ask();
}
/* ───── 三、考卷 ───── */
const md = t => { const d = new Date(t + 288e5); return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`; };
function sExam() {
  if (lv === "s" && XT) { PG.innerHTML = `<div class="one lkp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10zm2.400 0h5.200V7.500a2.600 2.600 0 0 0-5.200 0z"/></svg><h2>造句卷上鎖了</h2><p>${LOCKS}</p><div class="btns ctr"><button class="b lamp">回第 1 關再玩一次</button></div></div>`; $(".lkp .b").onclick = () => open(0, "play"); return; }
  const s = lv === "s", key = s ? "s" : ids()[0], A = PAPERS.filter(p => p.key === key), n = s ? Math.min(5, SENT.length) : lv ? 5 : Math.min(5, ids().length), pt = Math.round(100 / n);
  PG.innerHTML = `<div class="ex0"><div><h2>${name(lv)}${s ? "" : "考卷"}</h2><ul class="rule"><li>${s ? `用學過的字寫句子，一共 ${n} 題，每題 ${pt} 分。` : `看中文寫英文，一共 ${n} 題，每題 ${pt} 分。`}</li><li>${s ? "大小寫、標點這類小錯，一處只扣 2 分；拼字、文法錯會多扣一點。" : `${PASS} 分通過，字比較長的一定會考。`}</li><li>整張寫完再交卷，交卷以後馬上批改，當場訂正。</li><li>可以重考，留下最高分。</li></ul><div class="btns"><button class="b lamp" id="st0">${A.length ? "再考一次" : "開始考試"}</button></div><p class="msg" id="em" role="status"></p></div>${V.b[key] ? `<div class="best"><b>${V.b[key].s}</b><span>最高分，考過 ${V.b[key].n} 次</span></div>` : ""}</div>${A.length ? `<ul class="plst">${A.slice(0, 6).map(prow).join("")}</ul>` : ""}`;
  $("#st0").onclick = async e => { const b = e.target, my = run; b.disabled = true; $("#em").textContent = "發考卷…"; const r = await wapi("/x/new", { l: s ? "s" : lv }); if (gone(r) || my !== run) return; if (!r.ok) { b.disabled = false; return $("#em").textContent = why(r); } left = r.left; sheet(r.x); }; plink(PG);
}
const prow = p => `<li><button data-p="${esc(p.id)}"><b>${p.score}</b><span>${esc(p.t)}<br><small class="mut">${md(p.at)}，${p.l === "s" ? `${p.n} 題` : `對 ${p.ok} 題`}${p.n - p.ok ? p.fix >= p.n - p.ok ? "，訂正完成" : p.l === "s" && p.score >= 90 ? "" : `，還有 ${p.n - p.ok - p.fix} 題沒訂正` : ""}${p.ask ? "，請老師看了" : ""}</small></span></button></li>`;
const KEPT = {}, plink = el => $$("[data-p]", el).forEach(b => b.onclick = async () => { b.disabled = true; const r = KEPT[b.dataset.p] || await wapi("/x/see", { id: b.dataset.p }); b.disabled = false; if (gone(r)) return; if (!r.ok) return toast(why(r)); stage(); lv = r.p.l === "s" ? "s" : Math.min(r.p.l, LV.length - 1); sta = "exam"; $("#ttl").textContent = `${L.t}：${r.p.t}`; $("#sub").textContent = `${md(r.p.at)}的考卷`; draw0(); paper(r.p, r.ink); scrollTo({ top: 0 }); });
/* 一張考卷：寫的時候看不到對錯，也看不到單字表 */
function sheet(x, again) {
  const s = x.l === "s", my = ++run, pt = Math.round(100 / x.q.length), only = again?.u; document.body.classList.add("ex"); $("#low").hidden = true; $("#sub").textContent = only ? "這幾題機器看不清楚，寫清楚一點再交。" : "先把會的寫完，不會的可以空著。";
  PG.innerHTML = `<div class="sh"><header><h2>${esc(L.t)}　${name(x.l)}${s ? "" : "考卷"}</h2><p>姓名：<u>${esc(LS.get("me") || "")}</u></p></header>${only ? `<p class="want">第 ${only.map(n => n + 1).join("、")} 題有字母看不清楚，擦掉重寫一次。其他題不用動。</p>` : ""}<ol>${x.q.map((i, n) => { const w = W[i], q = S[i], src = s && SRC[q.s]; return `<li data-n="${n}" ${only && !only.includes(n) ? "hidden" : ""}><div class="qt"><i>${n + 1}</i><div>${s ? `<p class="qz">${esc(q.t)}</p><p class="mut">要用到：${q.w.map(k => `<b class="en">${esc(W[k].en)}</b> ${esc(W[k].zh)}`).join("、")}</p>${src?.o ? `<p class="kai">${esc(src.o)}</p>` : ""}` : `<p class="qz">${esc(w.zh)}</p><p class="mut">${esc(w.pos)}${w.cue ? `　<span class="en">${gap(w.cue)}</span>` : ""}</p>`}</div><span class="pt">${pt} 分</span></div><canvas></canvas><input class="fd en" type="text" maxlength="300" hidden autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="第 ${n + 1} 題，在這裡打字"><div class="kb" hidden></div><div class="qb"><button class="b txt" data-u>退一筆</button><button class="b txt" data-w>擦掉重寫</button>${XT ? HLK : '<button class="b txt" data-t>改用打字</button>'}</div></li>`; }).join("")}</ol><p class="msg" id="em" role="alert"></p><div class="btns sbt"><button class="b lamp" id="hand">交卷</button><button class="b txt" id="quit">先不考了</button></div></div>`;
  const R = $$(".sh li", PG).map((li, n) => { const fd = $("input", li), kb = $(".kb", li), q = { li, fd, typ: false }; if (li.hidden) return again.R[n]; const p = q.pad = Pad($("canvas", li), { rows: s ? 2 : 1 }), t = $("[data-t]", li); $("[data-u]", li).onclick = p.undo; $("[data-w]", li).onclick = p.wipe;
    if (t) t.onclick = () => { q.typ = !q.typ; p.el.hidden = q.typ; fd.hidden = kb.hidden = !q.typ; $("[data-u]", li).hidden = $("[data-w]", li).hidden = q.typ; t.textContent = q.typ ? "改用手寫" : "改用打字"; if (q.typ) { keys(kb, fd, s); fd.focus({ preventScroll: true }); } else p.size(); }; fd.onfocus = () => { $$(".kb", PG).forEach(k => k.hidden = k !== kb); if (!kb.innerHTML) keys(kb, fd, s); }; if (XT) { q.typ = true; p.el.hidden = true; fd.hidden = false; $("[data-u]", li).hidden = $("[data-w]", li).hidden = true; } fd.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); const nx = R[n + 1]; if (nx?.typ) nx.fd.focus(); } }; return q; });
  const has = q => q.typ ? q.fd.value.trim() : q.pad?.ink.length, ans = q => !q || !has(q) ? {} : q.typ ? { t: q.fd.value.trim() } : { img: q.pad.shot(), ink: q.pad.thin() }, em = $("#em"); let sure = false; if (XT) { lks(PG); R[0]?.fd.focus({ preventScroll: true }); }
  $("#quit").onclick = () => { if (only) return hand(true); document.body.classList.remove("ex"); go("exam"); }; if (only) $("#quit").textContent = "寫不清楚，直接交";
  const hand = async force => {
    const E = R.filter((q, n) => (!only || only.includes(n)) && !has(q)); if (E.length && !sure && !force) { sure = true; $("#hand").textContent = "確定交卷"; return em.textContent = `還有 ${E.length} 題空著。要補寫就繼續寫，不寫就再按一次交卷。`; }
    const A = R.map(ans); $$("button", PG).forEach(b => b.disabled = true); R.forEach(q => { if (q?.pad) q.pad.lock = true; if (q?.fd) q.fd.readOnly = true; }); em.textContent = ""; $(".sbt", PG).insertAdjacentHTML("beforeend", '<span class="ing" role="status"><img src="img/mu1.png" alt="">小沐把考卷交給老師，正在改…</span>');
    const r = await wapi("/x/sub", { id: x.id, a: A, ...(TC ? { x } : {}) }); if (gone(r) || my !== run) return; if (!r.ok) { $(".ing", PG)?.remove(); $$("button", PG).forEach(b => b.disabled = false); R.forEach(q => { if (q?.pad) q.pad.lock = false; if (q?.fd) q.fd.readOnly = false; }); if (r.err === "paper") { document.body.classList.remove("ex"); go("exam"); return toast(why(r)); } return em.textContent = why(r); }
    left = r.left; if (r.uns) return sheet(TC ? r.x : x, { u: r.uns, R }); const ink = A.map(a => a.ink || ""); stage(); lv = r.p.l === "s" ? "s" : r.p.l; sta = "exam"; if (!ALLOPEN) { const { g, q } = V; V = r.v; V.g = g; V.q = q; r.p.q.forEach((q, n) => { if (!q.ok && ink[n]) INK[`${q.i}-c`] = ink[n]; }); }
    KEPT[r.p.id] = { ok: true, p: r.p, ink }; const { q, ...sum } = r.p; PAPERS.unshift({ ...sum, n: q.length, ok: q.filter(o => o.ok).length, ask: q.filter(o => o.ask).length, fix: 0 }); gotCoin(r); draw0(); low(); $("#sub").textContent = "改好了。"; paper(r.p, ink, true); scrollTo({ top: $("#road").offsetTop - 10, behavior: "smooth" });
  }; $("#hand").onclick = () => hand(); 
}
/* 改好的考卷：對的打勾，錯的畫紅圈，右上角寫分數 */
const RING = '<svg class="ring" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M104 6C46 2 6 18 6 42s46 34 102 32 88-16 86-36S150 6 88 10" vector-effect="non-scaling-stroke"/></svg>', CHK = '<svg class="chk" viewBox="0 0 60 60" role="img" aria-label="對"><path d="M8 34c6 4 10 10 13 17C27 32 38 17 54 7"/></svg>';
const KN = { small: "小錯", spell: "拼字", gram: "文法", miss: "沒答到" };
function paper(P, ink, fresh1) {
  const s = P.l === "s", f = Math.round(100 / P.q.length), bad = P.q.map((q, n) => n).filter(n => !P.q[n].ok && !P.q[n].fix), ok1 = P.score >= PASS;
  PG.innerHTML = `<div class="sh red ${fresh1 ? "anm" : ""}"><header><h2>${esc(L.t)}　${esc(P.t)}${s ? "" : "考卷"}</h2><p>姓名：<u>${esc(LS.get("me") || "")}</u>　${md(P.at)}</p><div class="xsc" aria-label="${P.score} 分">${P.score}</div>${ok1 ? '<div class="stp0">通過</div>' : ""}</header><ol>${P.q.map((q, n) => { const w = W[q.i], z = S[q.i]; return `<li style="--n:${n}"><div class="qt"><i>${n + 1}</i><div><p class="qz">${esc(s ? z?.t ?? "" : w?.zh ?? "")}</p></div><span class="pt">${s ? `${q.pts}／${f}` : q.ok ? `${f} 分` : "0 分"}</span></div><div class="an0"><div class="wr ${q.ok ? "" : "x"}">${q.by.includes("打") || !ink[n] ? `<span class="en ty">${esc(q.read) || '<span class="mut">沒有寫</span>'}</span>` : svg(ink[n])}${q.ok ? CHK : RING}</div>${s ? q.err?.length ? `<ul class="er0">${q.err.map(e => `<li><b>${KN[e.k]}</b><span>${e.a || e.b ? `<span class="en"><del>${esc(e.a)}</del> <ins>${esc(e.b)}</ins></span><br>` : ""}${esc(e.why)}</span></li>`).join("")}</ul>` : "" : q.ok ? "" : `<p class="rp en">${w ? say(w.en) : ""}</p>`}</div>${q.ok && !(s && q.err?.length) ? "" : `<p class="ft0">${s && q.best ? `改好的句子：${say(q.best)}　` : ""}${!s && q.read && q.by !== "打" ? `機器讀到「<span class="en">${esc(q.read)}</span>」　` : ""}${q.by === "師" ? "老師改過分數" : ""}${q.fix ? '<b class="done0">訂正完成</b>' : ""}${q.ok || !q.by || q.by === "師" || q.by === "打" && !s || TC ? "" : q.ask ? "已經請老師看" : `<button class="b txt" data-ask="${n}">${s ? "覺得沒錯，請老師看" : "我寫對了，請老師看"}</button>`}</p>`}</li>`; }).join("")}</ol><div class="btns sbt">${bad.length ? `<button class="b lamp" id="fx">現在訂正，${bad.length} 題</button>` : ""}<button class="b line" id="ag">再考一次</button>${!s && !zz(ids()) ? `<button class="b ${bad.length ? "line" : "lamp"}" id="go1">去玩句子</button>` : ""}</div></div>`;
  if (fresh1) { let t = 300; P.q.forEach(q => { setTimeout(q.ok ? good : nope, t); t += 420; }); setTimeout(() => ok1 ? fanfare() : 0, t + 200); }
  $$("[data-ask]", PG).forEach(b => b.onclick = async () => { b.disabled = true; const r = await wapi("/x/ask", { id: P.id, n: +b.dataset.ask }); if (gone(r)) return; if (!r.ok) { b.disabled = false; return toast(why(r)); } b.replaceWith("已經請老師看"); });
  if (bad.length) $("#fx").onclick = () => s ? drillS(bad.map(n => ({ i: P.q[n].i, q: P.q[n], px: { id: P.id, n } })), () => paper(P, ink)) : drill(bad.map(n => ({ i: P.q[n].i, read: P.q[n].read, px: { id: P.id, n }, q: P.q[n] })), () => paper(P, ink)); $("#ag").onclick = () => go("exam"); if ($("#go1")) $("#go1").onclick = () => go("put");
}
/* ───── 訂正：看清楚 → 照著寫 → 蓋起來默寫。錯題本重練從默寫開始，寫錯再回來看 ───── */
function drill(Q, back, from3) {
  const n = Q.length; let k = 0; const one = (st, read) => {
    if (k === n) return fin(from3 ? "這一輪練完了" : "訂正完成", from3 ? "寫錯的字要默寫對兩次，才會離開錯題本。" : "錯的字也收進錯題本，過幾天再默寫一次。", [[back, from3 ? "回錯題本" : "看考卷"], ...(from3 || lv === "s" || zz(ids()) ? [] : [[() => go("put"), "去玩句子"]])]);
    up(); const it = Q[k], w = W[it.i], my = ++run; read ??= it.read ?? ""; const df = read && nEn(read) !== nEn(w.en) ? diff(read, w.en) : "", head = `${trk(k, n)}<ol class="d3">${["看清楚", "照著寫", "默寫"].map((t, i) => `<li class="${i + 1 === st ? "nw1" : i + 1 < st ? "ok" : ""}">${t}</li>`).join("")}</ol>`;
    if (st === 1) { PG.innerHTML = `${head}<div class="one">${em(w)}<p class="big">${say(w.en)}</p><p class="zh0">${esc(w.zh)}</p>${df ? `<p class="cmp">改在這裡：<span class="en">${df}</span></p>` : read ? `<p class="cmp">你寫的是 <del class="en">${esc(read)}</del></p>` : ""}<div class="btns ctr"><button class="b line" data-say="${esc(w.en)}" data-slow>慢慢唸</button><button class="b lamp" id="nx">看清楚了，照著寫</button></div></div>`; $("#nx").onclick = () => one(2); voice(w.en, .8, 1); return; }
    PG.innerHTML = `${head}<div class="one lf"><p class="zh1">${em(w)}${esc(w.zh)}　<span class="mut">${esc(w.pos)}</span></p>${st === 2 ? `<p class="mut">照著淡淡的字寫一次。</p>` : `<p class="mut">答案蓋起來了，自己寫一次。</p>`}</div><canvas></canvas><div class="pd" id="ty" hidden><input class="fd en" type="text" maxlength="60" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="在這裡打字">${st === 2 ? `<p class="mut">照著打：<b class="en">${esc(w.en)}</b></p>` : ""}<div class="kb"></div></div><div class="act btns"><button class="b line" data-u>退一筆</button><button class="b line" data-w>擦掉重寫</button>${XT ? HLK : '<button class="b txt" data-t>改用打字</button>'}<button class="b lamp gonx" id="nx">寫好了</button></div><p class="msg" id="em" role="status"></p><div id="res" aria-live="polite"></div>`;
    let typ = XT || drill.typ; const p = Pad($("canvas", PG), { ghost: st === 2 ? w.en : "", on: () => $("#em").textContent = "" }), fd = $(".fd", PG), em1 = $("#em"), sw = () => { p.el.hidden = typ; $("#ty").hidden = !typ; $("[data-u]", PG).hidden = $("[data-w]", PG).hidden = typ; if (!XT) $("[data-t]", PG).textContent = typ ? "改用手寫" : "改用打字"; if (typ) { keys($(".kb", PG), fd); fd.focus({ preventScroll: true }); } else p.size(); }; $("[data-u]", PG).onclick = p.undo; $("[data-w]", PG).onclick = p.wipe; XT ? lks(PG) : $("[data-t]", PG).onclick = () => { drill.typ = typ = !typ; sw(); }; sw(); fd.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); $("#nx").click(); } };
    $("#nx").onclick = async () => {
      const t = fd.value.trim(); if (typ ? !t : !p.ink.length) return em1.textContent = typ ? "還沒打字。" : "還沒寫。"; if (st === 2) { if (typ ? nEn(t) !== nEn(w.en) : p.wide() < (p.gw || 60) * .6) return em1.textContent = "把整個字寫完。"; good(); return one(3); }
      const B = $$(".act button", PG); B.forEach(b => b.disabled = true); p.lock = true; em1.textContent = typ ? "" : "正在看你寫的字…"; const r = await wapi("/ans", { i: w.id, k: "c", src: typ ? "t" : "w", ...(typ ? { t } : { img: p.shot(), ink: p.thin() }), ...(it.px ? { px: it.px } : {}) }); if (gone(r) || my !== run) return; const free = m => { B.forEach(b => b.disabled = false); p.lock = false; em1.textContent = m; }; if (r.left) left = r.left; if (!r.ok) return free(why(r)); const x = r.res; if (x.swap) return free("這裡要寫英文。");
      const put = o => { if (ALLOPEN) return; const e = V.w[w.id] ||= {}; if (o.st) e.c = o.st; else if ("st" in o) delete e.c; if (o.h) V.h[day(Date.now())] = o.h; if (x.ok && e.e?.b) e.e.b--; low(); }, re = async m => { const o = await wapi("/fix", { right: true }); if (o.ok) put(o); p.lock = false; p.wipe(); $("#res").innerHTML = ""; free(m); };
      if (x.uns) return free("有字母看不清楚，擦掉，寫清楚一點。"); put(r); em1.textContent = ""; if (x.ok) { good(); if (it.q) { it.q.fix = 1; const s = PAPERS.find(q => q.id === it.px.id); if (s) s.fix++; } $("#res").innerHTML = `<div class="res ok"><h3>${it.px ? '<span class="stp0 sm0">訂正完成</span>' : "寫對了"}</h3><p class="ans">${say(w.en)}　${esc(w.zh)}</p><div class="btns"><button class="b lamp" id="n2">${k === n - 1 ? "完成" : "下一個字"}</button></div></div>`; voice(w.en, .9, 1); $("#n2").onclick = () => { k++; step(k, n); one(from3 ? 3 : 1); }; }
      else { nope(); const d2 = diff(x.read, w.en); $("#res").innerHTML = `<div class="res no"><h3>再看一次</h3><p class="ans en">${d2 || esc(w.en)}</p><p class="mut">${typ ? "你打的是" : "機器讀到"}「<span class="en">${esc(x.read)}</span>」</p><div class="btns" style="margin-top:12px"><button class="b lamp" id="n2">看清楚，再寫一次</button>${typ ? "" : '<button class="b txt" id="mis">機器看錯，我寫對了</button>'}</div></div>`; if (!it.px && !ALLOPEN && !typ) INK[`${w.id}-c`] = p.thin(); $("#n2").onclick = () => one(1, x.read); if ($("#mis")) $("#mis").onclick = () => re("好，不算錯。這次寫清楚一點，讓機器看懂。"); }
      $("#res").scrollIntoView({ block: "nearest" });
    };
  }; one(from3 ? 3 : 1);
}
/* 造句的訂正：看哪裡要改，蓋起來把整句重寫 */
function drillS(Q, back) {
  const n = Q.length; let k = 0; const one = (st, q) => {
    if (k === n) return fin("訂正完成", "寫對的句子收在下面，點一下會唸給你聽。", [[back, "看考卷"]]); up(); const it = Q[k], z = S[it.i], my = ++run; q ||= it.q; const head = trk(k, n), err = q.err?.length ? `<ul class="er0">${q.err.map(e => `<li>${KN[e.k] ? `<b>${KN[e.k]}</b>` : ""}<span>${e.a || e.b ? `<span class="en"><del>${esc(e.a)}</del> <ins>${esc(e.b)}</ins></span><br>` : ""}${esc(e.why)}</span></li>`).join("")}</ul>` : "";
    if (st === 1) { const m = q.best || z.h; PG.innerHTML = `${head}<div class="one lf"><p class="qz">${esc(z.t)}</p>${q.read ? `<p class="mut">你寫的</p><p class="ans en">${esc(q.read)}</p>` : ""}${err}<p class="mut">${q.best ? "改好的句子" : "可以這樣開頭"}</p><p class="ans">${say(m)}</p><div class="btns"><button class="b lamp" id="nx">看清楚了，蓋起來重寫</button></div></div>`; $("#nx").onclick = () => one(2); return; }
    PG.innerHTML = `${head}<div class="one lf"><p class="qz">${esc(z.t)}</p><p class="mut">要用到：${z.w.map(i => `<b class="en">${esc(W[i].en)}</b> ${esc(W[i].zh)}`).join("、")}</p></div><canvas></canvas><div class="pd" id="ty" hidden><input class="fd en" type="text" maxlength="300" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="在這裡打字"><div class="kb"></div></div><div class="act btns"><button class="b line" data-u>退一筆</button><button class="b line" data-w>擦掉重寫</button><button class="b txt" data-t>改用打字</button><button class="b lamp gonx" id="nx">寫好了</button></div><p class="msg" id="em" role="status"></p>`;
    let typ = drill.typ; const p = Pad($("canvas", PG), { rows: 2 }), fd = $(".fd", PG), em1 = $("#em"), sw = () => { p.el.hidden = typ; $("#ty").hidden = !typ; $("[data-u]", PG).hidden = $("[data-w]", PG).hidden = typ; $("[data-t]", PG).textContent = typ ? "改用手寫" : "改用打字"; if (typ) { keys($(".kb", PG), fd, true); fd.focus({ preventScroll: true }); } else p.size(); }; $("[data-u]", PG).onclick = p.undo; $("[data-w]", PG).onclick = p.wipe; $("[data-t]", PG).onclick = () => { drill.typ = typ = !typ; sw(); }; sw();
    $("#nx").onclick = async () => { const t = fd.value.trim(); if (typ ? !t : !p.ink.length) return em1.textContent = "還沒寫。"; const B = $$(".act button", PG); B.forEach(b => b.disabled = true); p.lock = true; em1.textContent = "正在看你的句子…"; const r = await wapi("/sent", { i: it.i, src: typ ? "t" : "w", ...(typ ? { t } : { img: p.shot() }), px: it.px }); if (gone(r) || my !== run) return; if (r.left) left = r.left; if (!r.ok) { B.forEach(b => b.disabled = false); p.lock = false; return em1.textContent = why(r); } const o = r.res; if (!o.ok) { nope(); toast("快好了，再看一次哪裡要改。"); return one(1, { read: o.read, best: o.best, err: o.fix }); } good(); it.q.fix = 1; const s = PAPERS.find(q => q.id === it.px.id); if (s) s.fix++; PG.innerHTML = `${trk(k + 1, n)}<div class="one"><span class="stp0 sm0">訂正完成</span><p class="ans" style="margin-top:14px">${say(o.best || o.read)}</p>${o.tip ? `<p class="mut">小提醒：${esc(o.tip)}</p>` : ""}<div class="btns ctr"><button class="b lamp" id="n2">${k === n - 1 ? "完成" : "下一句"}</button></div></div>`; $("#n2").onclick = () => { k++; one(1); }; };
  }; one(1);
}
/* ───── 讀句子、筆記（網站原來的畫重點） ───── */
let NM = []; const DOC = ID + ":words"; let nf = "";
function grab() { if (reading && MARK.marks) NM = [...MARK.marks]; }
function read() {
  stage(); reading = true; PG.hidden = true; draw0(); $("#ttl").textContent = `${L.t}：讀句子`; $("#sub").textContent = "點英文會唸出來。按右下角的「畫重點」，可以畫、圈、打字做筆記。"; history.replaceState(null, "", `word.html?id=${ID}&m=r${FROM ? `&p=${encodeURIComponent(FROM)}` : ""}`);
  const R = $("#read"); R.hidden = false; if (!R.dataset.on) { R.dataset.on = 1; R.innerHTML = Object.entries(SRC).filter(([k]) => FILL.some(f => f.s === k)).map(([k, s]) => `<section class="gs"${s.l ? ` data-l="${esc(s.l)}"` : ""}>${s.img ? `<img src="img/${esc(s.img)}.webp" alt="${esc(s.alt)}">` : ""}<div><h3>${esc(s.t)}${s.l ? `<a class="go2" href="lesson.html?id=${esc(s.l)}">讀這一篇</a>` : ""}</h3>${s.o ? `<p class="kai">${esc(s.o)}</p>` : ""}${FILL.filter(f => f.s === k).map(f => `<p class="ex">${say(whole(f))}</p><p class="zh">${esc(f.zh)}</p>`).join("")}</div></section>`).join(""); }
  MARK.on(R, DOC, `單字　${L.t}`); if (FROM && !R.dataset.to) { R.dataset.to = 1; setTimeout(() => R.querySelector(`[data-l="${CSS.escape(FROM)}"]`)?.scrollIntoView({ block: "center" }), 350); }
}
addEventListener("pointerup", () => { if (reading) setTimeout(() => { grab(); notes(); }, 400); }); addEventListener("focusout", () => { if (reading) setTimeout(() => { grab(); notes(); }, 100); });
function notes() {
  const H = MARK.HC, K = { "": "全部", y: H.y[1], p: H.p[1], b: H.b[1], n: "我寫的" }, ok = (m, k) => !k ? m.t !== "p" : k === "n" ? m.t === "n" : m.t === "h" && m.c === k, n = NM.filter(m => m.t === "p").length, A = NM.filter(m => ok(m, nf));
  $("#ntt").textContent = NM.length ? `畫過的重點、寫下的想法都在這裡${n ? `，另外有 ${n} 筆手寫，回到「讀句子」就看得到` : ""}。` : "還沒有筆記。先到「讀句子」，按右下角的「畫重點」。"; $("#ntf").hidden = !NM.length; $("#ntf").innerHTML = Object.entries(K).map(([k, t]) => `<button data-nf="${k}" aria-pressed="${k === nf}">${t} ${NM.filter(m => ok(m, k)).length}</button>`).join(""); $$("[data-nf]").forEach(b => b.onclick = () => { nf = b.dataset.nf; notes(); });
  $("#ntl").innerHTML = `${A.length ? `<div class="nl1"><section><ul style="margin-top:0">${A.map(m => m.t === "h" ? `<li><b style="background:${H[m.c]?.[0] || "#eee"}">${H[m.c]?.[1] || ""}</b><span>${esc(m.x)}</span></li>` : `<li><b style="background:#E3E9E7">我寫的</b><span>${esc(m.s)}</span></li>`).join("")}</ul></section></div>` : ""}<div class="nav2"><button class="b line" id="tord">去讀句子</button></div>`; $("#tord").onclick = () => { read(); scrollTo({ top: 0 }); };
}
/* ───── 單字表：A 到 Z 排，點字母才打開，點單字看例句 ───── */
const AZ = new Set(), WO = new Set();
function az() {
  const G = {}; [...WORDS].sort((a, b) => a.en.toLowerCase() < b.en.toLowerCase() ? -1 : 1).forEach(w => (G[(w.en.match(/[a-z]/i) || ["#"])[0].toUpperCase()] ||= []).push(w)); const n = WORDS.filter(w => learned(w.id)).length;
  $("#wt").textContent = `共 ${WORDS.length} 個字，學會 ${n} 個。考卷上寫對，就算學會，得 5 枚金幣。點字母，打開那個字母開頭的字。`;
  $("#az").innerHTML = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(c => `<button data-c="${c}" ${G[c] ? `aria-expanded="${AZ.has(c)}"` : "disabled"}>${c}${G[c] ? `<small>${G[c].length}</small>` : ""}</button>`).join("");
  $("#wl").innerHTML = Object.keys(G).sort().filter(c => AZ.has(c)).map(c => `<section class="gp"><h3>${c}</h3><ul>${G[c].map(w => { const l = LV.findIndex(l => l.includes(w.id)), f = FILL.filter(f => f.w === w.id), o = WO.has(w.id); return `<li class="${o ? "opn" : ""}"><button class="wd1" data-w="${w.id}" aria-expanded="${o}">${em(w)}<b class="en">${esc(w.en)}</b>${learned(w.id) ? '<span class="lr">學會了</span>' : ""}</button>${o ? `<div class="dt"><p>${say(w.en, "聽發音")}</p><p>${esc(w.zh)}　<span class="mut">${esc(w.pos)}</span></p>${f.slice(0, 2).map(x => `<p class="ex">${say(whole(x))}</p><p class="mut">${esc(x.zh)}</p>`).join("")}<p class="mut">在第 ${l + 1} 關${l < OPEN || ALLOPEN ? "" : "，還沒打開"}</p></div>` : ""}</li>`; }).join("")}</ul></section>`).join("");
  $$("#az [data-c]").forEach(b => b.onclick = () => { const c = b.dataset.c; AZ.has(c) ? AZ.delete(c) : AZ.add(c); az(); $(`#az [data-c="${c}"]`).focus({ preventScroll: true }); }); $$("#wl [data-w]").forEach(b => b.onclick = () => { const i = b.dataset.w; WO.has(i) ? WO.delete(i) : WO.add(i); if (WO.has(i)) voice(W[i].en, .9, 1); az(); $(`#wl [data-w="${i}"]`).focus({ preventScroll: true }); });
}
/* ───── 下半頁 ───── */
const books = () => WORDS.filter(w => V.w[w.id]?.c?.b > 0 || V.w[w.id]?.e?.b > 0);
function low() {
  const B = books(); $("#all").hidden = !B.length; $("#all").textContent = `全部重練，${B.length} 個字`; const bk = L => { stage(); lv = lv === "s" ? 0 : lv; $("#ttl").textContent = `${L.t}：錯題重練`; $("#sub").textContent = "看中文，自己默寫。"; $("#road").hidden = true; drill(L.map(w => ({ i: w.id })), () => { low(); open(lv); $("#book").scrollIntoView(); }, true); scrollTo({ top: 0 }); }; $("#all").onclick = () => bk(shuf(B));
  $("#bkt").textContent = TC ? "老師的帳號不留紀錄，重新整理就會清空。" : B.length ? "上面是你寫錯時的答案，下面是正確答案。訂正以後，過幾天再默寫對一次，就會拿掉。" : "考卷上寫錯的字，會連同你當時的答案收在這裡。";
  $("#bk").innerHTML = B.map((w, i) => { const c = V.w[w.id].c || {}; return `<li>${c.l ? `<p class="typed en">${esc(c.l)}</p>` : INK[`${w.id}-c`] ? `<div class="ik">${svg(INK[`${w.id}-c`])}</div>` : ""}<div><p><b>${say(w.en)}</b>　${esc(w.zh)}<br><span class="mut">${c.x ? `錯過 ${c.x} 次` : "以前寫錯過"}</span></p><button class="b line" data-b="${i}">默寫這個字</button></div></li>`; }).join(""); $$("[data-b]").forEach(e => e.onclick = () => bk([B[+e.dataset.b]]));
  $("#paps").hidden = !PAPERS.length; $("#ppl").innerHTML = PAPERS.slice(0, 24).map(prow).join(""); plink($("#ppl"));
  const A = Object.values(V.s).sort((a, b) => b.at - a.at); $("#sents").hidden = !A.length; $("#sl").innerHTML = A.map(s => `<li>${say(s.t)}</li>`).join("");
  const H = Object.entries(V.h).sort().reverse().slice(0, 14), mx = Math.max(1, ...H.map(x => x[1][0])); $("#days").hidden = !H.length; $("#dl").innerHTML = H.map(([d, [n, k]]) => `<li><span>${+d.slice(5, 7)} 月 ${+d.slice(8)} 日</span><div class="bar"><i style="width:${n / mx * 100}%"></i></div><span>寫 ${n} 題，對 ${k} 題</span></li>`).join(""); az(); notes();
}
/* ───── 開始 ───── */
if (!who()) location.replace("index.html"); else (async () => {
  header([["home.html", "首頁"], ["notes.html", "我的筆記"]]); backBar(); footer("學習紀錄只有老師看得到"); beat(); if (!TC && LS.get("coin") != null) purse(+LS.get("coin"));
  if (window.claude?.use) { claude.use("tts").then(t => { tts = t; }).catch(() => { }); claude.use("dictation").then(d => { dict = d; if (!d) return; d.onPartial(e => { if (M && !M.rec) { M.part = e.text; M.heard([glue([M.fin, M.part])]); } }); d.onFinal(e => { const m = M; if (!m || m.rec) return; m.fin = glue([m.fin, e.text]); m.part = ""; m.heard([m.fin]); }); d.onState(e => { const m = M; if (m && !m.rec && e.state === "idle" && ["viewer_stopped", "hidden", "time_limit"].includes(e.reason)) m.end(m.alts); }); }).catch(() => { }); } window.speechSynthesis?.getVoices();
  const bad = t => { $("#sub").innerHTML = `${t}　<a href="" style="color:var(--gold)">再試一次</a>`; };
  const [r, n] = await Promise.all([wapi("/get"), api((TC ? "/t" : "") + "/n/get", { ...auth(), doc: DOC })]); if (gone(r)) return; if (!r.ok) return bad(r.err === "lesson" ? "這一組單字還沒開放。" : why(r)); if (!r.L) return bad("網站剛更新，請等一下再打開。");
  L = r.set; ({ words: WORDS, fill: FILL, sent: SENT, src: SRC } = L); W = Object.fromEntries(WORDS.map(w => [w.id, w])); F = Object.fromEntries(FILL.map(f => [f.id, f])); S = Object.fromEntries(SENT.map(s => [s.id, s]));
  LV = r.L; OPEN = r.open; V = r.v; PAPERS = r.papers; INK = r.ink; left = r.left; ALLOPEN = r.all; if (n.ok && n.v?.m) NM = n.v.m; $("#low").hidden = false; document.fonts?.load("40px Andika");
  const l = U.get("lv"), m = U.get("m"), i = LV.findIndex(x => !zz(x)); low(); m === "r" ? read() : l === "s" && allDone() && SENT.length ? open("s") : open(+l >= 1 && +l <= OPEN ? l - 1 : i < 0 ? 0 : Math.min(i, OPEN - 1), STA.some(s => s[0] === m) ? m : ""); gotCoin(r);
})();
}
