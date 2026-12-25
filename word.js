/* 單字：看英文寫中文、看中文寫英文、填空、造句、錯題。手寫、打字、語音都可以。
   判對錯、進度、金幣都在小程式 play-word（cf/word-worker.js），這裡只負責出題和畫面。word.html?id=wd001&m=r|e|c|f|s|x&p=從哪一篇文章來 */
{
const WAPI = window.PJ_WORD || "https://play-word.chaodilemma.workers.dev", U = new URLSearchParams(window.PJ_Q ?? location.search), ID = U.get("id") || "wd001", FROM = U.get("p") || "", TC = who() === "t";
const wapi = async (p, o = {}) => { const b = { ...auth(), set: ID, ...o }; if (window.PJ_WAPI) return window.PJ_WAPI(p, b); try { return await (await fetch(WAPI + p, { method: "POST", body: JSON.stringify(b) })).json(); } catch { return { ok: false, err: "net" }; } };
const WERR = { lim: "今天的手寫辨識用完了，改用打字，明天再寫。", lim2: "今天請 Claude 看的次數用完了，明天再來。", lim3: "這個月的辨識額度用完了，先用打字練習，請跟老師說一聲。", blank: "看不清楚，寫大一點、慢一點，再送一次。", busy: "現在很多人在用，等一下再送一次。", ai: "剛才沒有讀成功，再送一次。你的答案還留著。", setup: "辨識還沒開張，先用打字練習。", shut: "這一題還沒打開，先把單字練熟。", big: "寫得太大了，擦掉重寫一次。", net: "連不上網路，等一下再試。你的答案還留著。" };
const gone = r => { if (r.err === "kick" || r.err === "idle") { out(r.err === "idle" ? "idle" : "other"); return true; } };
let L, WORDS, FILL, SENT, SRC, W, F, S, V = { w: {}, s: {}, h: {} }, INK = {}, left = { hand: 0, ask: 0 }, ALLOPEN = false, mode = "e";
const MODE = {
  r: ["讀一讀", "先讀一遍，畫重點", "點英文會唸出來。按右下角的「畫重點」，可以畫、圈、打字做筆記。"],
  e: ["看英文寫中文", "看英文，寫中文", "可以手寫、打字或用說的，意思對就算對。"],
  c: ["看中文寫英文", "看中文，寫英文", "可以手寫、打字或用說的，英文字母要全對。"],
  f: ["填空", "把單字放進句子", "句子來自網站上的作品，還有出門問路。"],
  s: ["造句", "自己寫一句", "Claude 會告訴你哪裡要改，改好再寫一次。"],
  x: ["錯題", "重練寫錯的字", "連對兩次，就從錯題本拿掉。"]
};
const nEn = s => String(s || "").toLowerCase().replace(/[^a-z]/g, ""), nZh = s => String(s || "").replace(/[^\u4e00-\u9fff]/g, "");
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TD = () => day(Date.now()), st = (i, k) => ({ n: 0, x: 0, d: [], b: 0, ...V.w[i]?.[k] }), got = w => ["e", "c"].every(k => st(w.id, k).d.length >= 2), openF = f => ALLOPEN || got(W[f.w]), openS = s => ALLOPEN || s.w.every(i => { const A = FILL.filter(f => f.w === i); return A.length ? A.some(f => st(f.id, "f").d.length) : got(W[i]); });
const cap = s => s[0].toUpperCase() + s.slice(1), whole = f => f.x.replace("＿", f.x.startsWith("＿") ? cap(W[f.w].en) : W[f.w].en);
/* 逐字母比對：多寫的劃掉，漏寫的補上；差太多就不標 */
function diff(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), same = (i, j) => a[i].toLowerCase() === b[j].toLowerCase();
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = same(i, j) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  let i = 0, j = 0, h = "", c = 0; while (i < n || j < m) { if (i < n && j < m && same(i, j)) { h += esc(a[i]); i++; j++; } else if (i < n && (j >= m || T[i + 1][j] >= T[i][j + 1])) { h += `<del>${esc(a[i++])}</del>`; c++; } else { h += `<ins>${esc(b[j++])}</ins>`; c++; } } return c <= Math.max(2, m / 2) ? h : "";
}
/* ───── 發音：點一下就唸，再點一次唸慢一點。＿ 是空格，唸到那裡停一下，不洩漏答案 ───── */
const say = (t, show) => `<button class="spk" data-say="${esc(t)}" aria-label="唸 ${esc(t.replace("＿", "空格"))}">${show ?? esc(t)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg></button>`;
const gap = x => esc(x).replace("＿", "<u>　　　　</u>");
let tts = null, lastSay = "", slow = false, sayN = 0, tm = 0; const toast = t => { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 3600); };
async function speak(b) {
  const t = b.dataset.say, my = ++sayN; slow = t === lastSay && !slow; lastSay = t; const rate = slow ? .7 : .95; $$(".spk.on").forEach(e => e.classList.remove("on")); b.classList.add("on");
  const part = t.replace(/\.{3}/g, "＿").split("＿").map(x => x.trim()).filter(x => /[a-z]/i.test(x));
  try {
    if (tts) await tts.speak(part.map((text, i) => ({ text, language: "en-US", rate, ...(i ? { gapBeforeMs: 700 } : {}) })));
    else if (window.speechSynthesis) { speechSynthesis.cancel(); const v = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)); await new Promise((ok, no) => part.forEach((text, i) => { const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; if (v[0]) u.voice = v[0]; u.rate = rate; if (i === part.length - 1) u.onend = ok; u.onerror = e => /cancel|interrupt/.test(e.error) ? ok() : no({ code: "none" }); speechSynthesis.speak(u); })); }
    else throw { code: "none" };
  } catch (e) { if (my === sayN && e?.code !== "stopped") toast(e?.code === "none" ? "這個瀏覽器唸不出來，請改用 Chrome、Edge 或 Safari。" : "剛才沒有唸成功，等一下再點。"); }
  if (my === sayN) b.classList.remove("on");
}
document.addEventListener("click", e => { const b = e.target.closest?.("[data-say]"); if (b) speak(b); });
/* ───── 寫字板：中文田字格，英文四線格。滑鼠、手指、觸控筆都能寫 ───── */
const cv = $("#pad"), cx = cv.getContext("2d"), fine = matchMedia("(pointer:fine)").matches, touch = matchMedia("(pointer:coarse)").matches; let ink = [], cur = null, pen = false, lock = false, item = null, CW = 0, CH = 210;
function size() { if (cv.hidden) return; const w = cv.clientWidth, H = item?.k === "s" ? (fine ? 330 : 270) : fine ? 270 : 210, r = Math.min(3, devicePixelRatio || 1); if (CW && w && w !== CW) ink = ink.map(s => s.map(([x, y]) => [x * w / CW, y])); CW = w; CH = H; cv.style.height = H + "px"; cv.width = w * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); paint(); }
function line(c, s, w) { c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(...s[0]); if (s.length === 1) c.lineTo(s[0][0] + .1, s[0][1]); for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); if (s.length > 1) c.lineTo(...s[s.length - 1]); c.stroke(); }
function paint() {
  cx.clearRect(0, 0, CW, CH); const ln = (x1, y1, x2, y2, c, w, dash) => { cx.strokeStyle = c; cx.lineWidth = w; cx.setLineDash(dash || []); cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); cx.setLineDash([]); };
  if (item?.k === "e") { const g = Math.min(fine ? 150 : 124, Math.max(80, (CW - 32) / 5)), n = Math.min(6, Math.floor((CW - 24) / g)), x0 = Math.max(12, Math.min(24, (CW - n * g) / 2)), y = (CH - g) / 2; for (let i = 0; i < n; i++) { const x = x0 + i * g; ln(x + g / 2, y, x + g / 2, y + g, "#E9A79B", 1.5, [6, 6]); ln(x, y + g / 2, x + g, y + g / 2, "#E9A79B", 1.5, [6, 6]); cx.strokeStyle = "#C8584A"; cx.lineWidth = 2; cx.strokeRect(x, y, g, g); } }
  else { const R = item?.k === "s" ? 2 : 1, g = R === 2 ? (fine ? 36 : 29) : fine ? 56 : 44, gp = R === 2 ? (fine ? 156 : 126) : 0, top = (CH - (gp * (R - 1) + g * 3)) / 2; for (let r = 0; r < R; r++) { const y = top + r * gp; cx.fillStyle = "#E4F0FA"; cx.fillRect(12, y + g, CW - 24, g); ln(12, y, CW - 12, y, "#5B8FBE", 2); ln(12, y + g, CW - 12, y + g, "#5B8FBE", 1.5, [8, 6]); ln(12, y + g * 2, CW - 12, y + g * 2, "#D2432F", 2.5); ln(12, y + g * 3, CW - 12, y + g * 3, "#5B8FBE", 2); } }
  cx.strokeStyle = "#16324A"; ink.forEach(s => line(cx, s, fine ? 5 : 4));
}
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.onpointerdown = e => { if (lock || cur != null || e.button > 0 || pen && e.pointerType === "touch") return; if (e.pointerType === "pen") pen = true; e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = e.pointerId; ink.push([at(e)]); paint(); };
cv.onpointermove = e => { if (cur !== e.pointerId) return; const s = ink[ink.length - 1], C = e.getCoalescedEvents?.() || []; for (const v of C.length ? C : [e]) { const p = at(v), q = s[s.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.2) s.push(p); } paint(); };
cv.onpointerup = cv.onpointercancel = e => { if (cur === e.pointerId) { cur = null; btn(); } };
/* 只送有筆跡的那一塊：白底黑字，沒有格線，也不附姓名 */
function shot() {
  const A = ink.flat(), x0 = Math.min(...A.map(p => p[0])) - 22, y0 = Math.min(...A.map(p => p[1])) - 22, w = Math.max(...A.map(p => p[0])) + 22 - x0, h = Math.max(...A.map(p => p[1])) + 22 - y0, k = Math.min(1.6, (item.k === "s" ? 1100 : 800) / w), c = document.createElement("canvas"); c.width = Math.max(60, w * k); c.height = Math.max(60, h * k);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.translate(-x0, -y0); g.strokeStyle = "#111"; ink.forEach(s => line(g, s, 4.2)); return c.toDataURL("image/png").split(",")[1];
}
const thin = () => ink.map(s => s.filter((_, i) => i % 2 === 0 || i === s.length - 1).map(p => p.map(Math.round))), note = t => { $("#msg").textContent = t || ""; };
let way = ["w", "t", "v"].includes(LS.get("wd-way")) ? LS.get("wd-way") : "w"; const VB = { w: "寫", t: "打", v: "說" }, fd = $("#field");
function btn() { $("#undo").disabled = $("#wipe").disabled = lock || !ink.length; $("#go").disabled = lock || (way === "t" ? !fd.value.trim() : !ink.length); $("#skip").disabled = lock; fd.readOnly = lock; $("#mic").disabled = lock && !M; $("#left").textContent = way === "w" && item && left.hand <= 30 ? `今天還能手寫 ${left.hand} 次` : ""; }
$("#undo").onclick = () => { ink.pop(); paint(); btn(); }; $("#wipe").onclick = () => { ink = []; paint(); btn(); };
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "z" && way === "w" && !cv.hidden && !lock && ink.length) { e.preventDefault(); $("#undo").click(); } });
/* ───── 畫面鍵盤：英文、注音。關掉就和網站其他地方一樣，跳出裝置自己的鍵盤 ───── */
let M = null, dict = null, dictZh = true, shift = false; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const kbOn = () => { const z = item?.k === "e", v = LS.get(z ? "wd-kbz" : "wd-kbe"); return v ? v === "1" : z ? !touch : true; }, ZYK = [[..."ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ"], [..."ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ"], [..."ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ"], [..."ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ"]];
function keys() {
  const z = item?.k === "e", on = kbOn(), K = $("#keys"), key = (c, t = c, x = "") => `<button data-k="${c}"${x}>${t}</button>`, row = a => `<div>${a.join("")}</div>`; K.hidden = !on; K.classList.toggle("zy", z); $("#kbs").textContent = on ? "改用裝置自己的鍵盤" : z ? "打開注音鍵盤" : "打開畫面上的英文鍵盤"; fd.inputMode = on && touch ? "none" : "text"; if (!on) return;
  const up = c => shift ? c.toUpperCase() : c, s = item?.k === "s"; K.innerHTML = z ? ZYK.map(l => row(l.map(c => key(c, c, "ˇˋˊ˙".includes(c) ? ' class="tn"' : "")))).join("") + row([key(" ", "一聲／空白", ' class="sp0"'), key("del", "刪除", ' class="wd"')])
    : row([..."qwertyuiop"].map(c => key(c, up(c)))) + row([..."asdfghjkl"].map(c => key(c, up(c)))) + row([key("shift", "大寫", ` class="wd" aria-pressed="${shift}"`), ...[..."zxcvbnm"].map(c => key(c, up(c))), key("del", "刪除", ' class="wd"')]) + row([...(s ? [key(","), key("'")] : []), key(" ", "空白", ' class="sp0"'), ...(s ? [key("."), key("?")] : [])]);
}
$("#kbs").onclick = () => { LS.set(item?.k === "e" ? "wd-kbz" : "wd-kbe", kbOn() ? "0" : "1"); fd.blur(); keys(); fd.focus({ preventScroll: true }); };
$("#keys").onpointerdown = e => e.preventDefault();
$("#keys").onclick = e => { const k = e.target.closest("button")?.dataset.k; if (!k || lock) return; if (k === "shift") { shift = !shift; return keys(); } const a = fd.selectionStart ?? fd.value.length, b = fd.selectionEnd ?? a; if (k === "del") fd.setRangeText("", a === b ? Math.max(0, a - 1) : a, b, "end"); else { fd.setRangeText(shift ? k.toUpperCase() : k, a, b, "end"); if (shift) { shift = false; keys(); } } if (!touch) fd.focus(); btn(); };
fd.oninput = () => btn(); fd.onkeydown = e => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (!$("#go").disabled) $("#go").click(); } };
/* 換作答方式，或換題目時，把作答區擺好 */
function area() {
  const k = item?.k, on = !!item, zh = k === "e"; $$("[data-w]").forEach(b => b.setAttribute("aria-pressed", b.dataset.w === way)); $("#way").hidden = $("#act").hidden = $("#want").hidden = !on; cv.hidden = !on || way !== "w"; $("#type").hidden = !on || way !== "t"; $("#talk").hidden = !on || way !== "v"; $("#undo").hidden = $("#wipe").hidden = way !== "w"; $("#skip").hidden = k === "s"; $("#go").hidden = way === "v"; $("#go").textContent = way === "t" ? "送出" : "寫好了"; if (!on) return;
  $("#want").innerHTML = `這一題請${VB[way]}${zh ? "<b>中文</b>意思" : k === "s" ? "一句<b>英文</b>" : "<b>英文</b>"}${way === "w" ? zh ? "，一格一個字" : "，字母坐在紅線上" : ""}`;
  if (way === "w") size(); if (way === "t") { fd.lang = zh ? "zh-Hant" : "en"; fd.placeholder = zh ? "打國字，或只打注音也可以" : ""; keys(); fd.focus({ preventScroll: true }); } if (way === "v") { $("#hear").textContent = ""; micOff(); } btn();
}
const setWay = w => { way = w; LS.set("wd-way", w); };
$("#way").onclick = e => { const w = e.target.closest("[data-w]")?.dataset.w; if (!w || w === way || lock && !M) return; quit(); setWay(w); note(""); $("#res").innerHTML = ""; area(); };
/* ───── 語音 ───── */
const MIC = { not_granted: "沒有打開麥克風的權限，請允許以後再按一次。", dismissed: "要先允許使用麥克風，再按一次。", unavailable: "這個裝置或瀏覽器不能語音輸入，請改用手寫或打字。", rate_limited: "麥克風正在忙，等一下再按。" };
const micOff = () => { $("#mic").textContent = "按一下，開始說"; $("#mic").classList.remove("on"); btn(); };
function quit() { const v = M; M = null; if (!v) return; clearTimeout(v.t); v.rec ? v.rec.abort() : dict?.stop().catch(() => { }); lock = false; micOff(); }
async function heard() { const v = M; if (!v || v.end) return; v.end = 1; clearTimeout(v.t); if (v.rec) v.rec.stop(); else await dict.stop().catch(() => { }); if (M !== v) return; const t = (v.fin.trim() || v.part).trim(); M = null; lock = false; micOff(); $("#hear").textContent = t; t ? send("v", { t }) : note("沒有聽到聲音，靠近麥克風再說一次。"); }
const fail = c => { if (!M) return; M = null; lock = false; micOff(); note(MIC[c] ?? "剛才沒有收到聲音，再按一次。"); };
/* 單字：停下來就自動送出；句子：說完自己按 */
const got1 = () => { if (!M) return; $("#hear").textContent = (M.fin + M.part).trim(); if (M.one && M.fin.trim()) { clearTimeout(M.t); M.t = setTimeout(heard, 700); } };
function viaSR(lang) { if (!SR) return fail("unavailable"); const v = M, q = v.rec = new SR(); q.lang = lang; q.interimResults = true; q.continuous = !v.one; q.onresult = e => { if (M !== v) return; v.fin = v.part = ""; for (const x of e.results) x.isFinal ? v.fin += x[0].transcript : v.part += x[0].transcript; got1(); }; q.onerror = e => { if (M === v && e.error !== "no-speech" && e.error !== "aborted") fail(e.error === "not-allowed" ? "not_granted" : e.error === "service-not-allowed" ? "unavailable" : ""); }; q.onend = () => { if (M === v) heard(); }; try { q.start(); } catch { fail(""); } }
$("#mic").onclick = () => {
  if (M) return heard(); if (!item || lock) return; const zh = item.k === "e", lang = zh ? "zh-TW" : "en-US"; tts?.stop?.().catch(() => { }); window.speechSynthesis?.cancel(); $("#res").innerHTML = ""; note(""); const v = M = { fin: "", part: "", one: item.k !== "s" }; lock = true; btn(); $("#mic").textContent = v.one ? "正在聽，請說" : "說完了，按這裡"; $("#mic").classList.add("on"); $("#hear").textContent = "";
  if (dict && (!zh || dictZh)) dict.start({ language: lang }).catch(e => { if (M !== v || e?.code === "stopped") return; if (e?.code === "unavailable") { if (zh) dictZh = false; return viaSR(lang); } fail(e?.code); }); else viaSR(lang);
};
/* ───── 出題 ───── */
let Q = [], qi = 0, right = 0, total = 0, seq = 0, back = "";
const mk = (k, id, x) => k === "f" ? { k, id, x, f: F[id], w: W[F[id].w] } : k === "s" ? { k, id, s: S[id] } : { k, id, x, w: W[id] };
const books = () => Object.entries(V.w).flatMap(([id, o]) => Object.entries(o).filter(([k, s]) => s.b > 0 && (k === "f" ? F[id] : W[id])).map(([k, s]) => ({ id, k, ...s })));
function deal(m, only) {
  grab(); mode = m; seq++; right = total = 0; qi = 0; const HD = hard(), T = TD(), rank = i => { const s = st(i, m); return HD.has(m === "f" ? F[i].w : i) && !s.d.includes(T) || s.b ? 0 : !s.n ? 1 : s.d.includes(T) ? 3 : 2; };
  if (m === "r") Q = []; else if (only) Q = only.map(b => mk(b.k, b.id, 1)); else if (m === "x") Q = shuf(books()).map(b => mk(b.k, b.id, 1));
  else if (m === "s") { const A = SENT.filter(openS); Q = [...A.filter(s => !V.s[s.id]), ...A.filter(s => V.s[s.id])].map(s => mk("s", s.id)); }
  else { Q = shuf((m === "f" ? FILL.filter(openF) : WORDS).map(w => w.id)).sort((a, b) => rank(a) - rank(b)).slice(0, 10).map(i => mk(m, i)); if (m === "f") Q.sort((a, b) => FILL.indexOf(a.f) - FILL.indexOf(b.f)); }
  $("#ttl").textContent = `${L.t}：${MODE[m][1]}`; $("#sub").textContent = MODE[m][2]; history.replaceState(null, "", `word.html?id=${ID}&m=${m}${FROM ? `&p=${encodeURIComponent(FROM)}` : ""}`); road(); show();
}
function road() { $("#road").innerHTML = Object.entries(MODE).map(([k, v], i) => `<li><button data-m="${k}" ${k === mode ? 'aria-current="step"' : ""}><i>${k === "x" ? books().length : k === "r" ? "讀" : i}</i>${v[0]}</button></li>`).join(""); $$("[data-m]").forEach(b => b.onclick = () => deal(b.dataset.m)); }
function show() {
  if (back) { way = back; back = ""; } quit(); item = Q[qi] || null; ink = []; fd.value = ""; shift = false; lock = !item; $("#res").innerHTML = ""; note(""); $("#read").hidden = mode !== "r"; $("#paper").hidden = mode === "r"; if (mode === "r") { area(); return reading(); } MARK.off(); if (!item) { area(); return ending(); }
  const it = item, no = `<span class="no">第 ${qi + 1} 題，共 ${Q.length} 題</span>`, pic = s => s.img ? `<img src="img/${esc(s.img)}.webp" alt="${esc(s.alt)}">` : "", s = SRC[it.f?.s || it.s?.s];
  $("#q").innerHTML = (it.k === "e" ? `<div class="tx1"><p class="big">${say(it.w.en)}</p><p class="mut">${esc(it.w.pos)}</p></div>`
    : it.k === "c" ? `<div class="tx1"><p class="big">${esc(it.w.zh)}</p><p class="mut">${esc(it.w.pos)}${it.w.cue ? `　${say(it.w.cue, gap(it.w.cue))}` : ""}</p></div>`
    : it.k === "f" ? `${pic(s)}<div class="tx1"><p class="mut">${esc(s.t)}</p>${s.o ? `<p class="kai">${esc(s.o)}</p>` : ""}<p class="st">${say(it.f.x, gap(it.f.x))}</p><p>提示：${esc(it.f.h)}</p></div>`
    : `${pic(s)}<div class="tx1"><p class="st">${esc(it.s.t)}</p><div class="chips">${it.s.w.map(i => `<span><b>${say(W[i].en)}</b>　${esc(W[i].zh)}</span>`).join("")}</div><p style="margin-top:8px" id="hp"><button class="b txt" id="hint" style="min-height:44px">給我一個開頭</button></p></div>`) + no;
  if (it.k === "s") $("#hint").onclick = () => { $("#hp").innerHTML = `<span class="mut">${say(it.s.h)}</span>`; }; area();
}
function ending() {
  const x = mode === "x", nx = { e: "c", c: "f", f: "s" }[mode], n = WORDS.filter(got).length, B = books().length, shut = !Q.length && (mode === "f" || mode === "s");
  const h = shut ? mode === "f" ? "學會一個單字，就打開它的填空" : "填空寫對了，就打開造句" : total ? `這一輪寫對 ${right} 題，共 ${total} 題` : x ? "目前沒有錯題" : "這一輪寫完了", p = shut ? mode === "f" ? `現在學會 ${n} 個。英翻中、中翻英都在兩個不同的日子寫對，就算學會。` : "一題造句要用到的單字，填空都寫對，那一題就會打開。" : x && !B ? "寫錯的字會自己跑到這裡來。" : B ? `錯題本裡還有 ${B} 題等你。` : "錯題本是空的，很好。";
  const g = shut ? mode === "f" ? [["e", "看英文寫中文"], ["c", "看中文寫英文"]] : [["f", "去填空"]] : [x ? ["e", "去練單字"] : [mode, "再練一輪"], ...(nx ? [[nx, MODE[nx][0]]] : []), ...(!x && B ? [["x", "練錯題"]] : [])];
  $("#q").innerHTML = `<div class="end" style="flex:1"><img src="img/mu1.png" alt="小沐"><h2>${h}</h2><p class="mut">${p}</p><div class="btns">${g.map(([m, t], i) => `<button class="b ${i ? "line" : "lamp"}" data-g="${m}">${t}</button>`).join("")}</div></div>`; $$("[data-g]").forEach(b => b.onclick = () => deal(b.dataset.g));
}
const next = () => { qi++; show(); };
/* ───── 送出 ───── */
$("#go").onclick = () => { if (lock || !item) return; if (way === "t") { const t = fd.value.trim(); if (t) send("t", { t }); } else if (ink.length) send("w", { img: shot(), ink: thin() }); };
$("#skip").onclick = () => { if (!lock && item) send("x", {}); };
const free = m => { lock = false; btn(); note(m); if (way === "t") fd.select(); };
const take = (r, it) => { if (r.left) left = r.left; if ("st" in r) { const o = V.w[r.i || it.id] ||= {}; r.st ? o[r.k || it.k] = r.st : delete o[r.k || it.k]; } if (r.h) V.h[TD()] = r.h; gotCoin(r); draw(); };
async function send(src, o) {
  const it = item, my = seq; if (!it || lock) return; lock = true; btn(); note(src === "w" ? "正在看你寫的字……" : it.k === "s" ? "正在看你的句子……" : ""); const r = await wapi(it.k === "s" ? "/sent" : "/ans", { i: it.id, k: it.k, src, ...o }); if (gone(r)) return; if (r.left) left = r.left; if (my !== seq || it !== item) return; if (!r.ok) return free(WERR[r.err] || errText(r)); note("");
  if (it.k === "s") return sentence(it, r, src); const x = r.res;
  if (x.swap) { if (src === "w") ink = []; if (src === "w") paint(); return free(`這一題要${VB[src]}${it.k === "e" ? "中文" : "英文"}，不算錯，再${VB[src]}一次。`); }
  if (x.heard) { lock = false; btn(); $("#res").innerHTML = `<div class="res"><h3>聽到的是「<span class="en">${esc(x.read)}</span>」</h3><p>和答案不一樣，先不算錯，可以再說一次。</p><div class="btns" style="margin-top:12px"><button class="b line" id="yes">機器聽錯，我說對了</button><button class="b line" id="wr">改用手寫</button></div></div>`; $("#yes").onclick = () => send("v", { t: x.read, sure: 1 }); $("#wr").onclick = () => { $("#res").innerHTML = ""; setWay("w"); area(); }; return; }
  if (x.uns) { $("#res").innerHTML = `<div class="res"><h3>有字母看不清楚</h3><p>機器讀到「<span class="en">${esc(x.read)}</span>」，答案是 <b class="en">${esc(it.w.en)}</b>。你剛才寫對了嗎？</p><div class="btns" style="margin-top:12px"><button class="b" data-t="1">我寫對了</button><button class="b line" data-t="0">我寫錯了</button></div></div>`; $$("[data-t]").forEach(b => b.onclick = () => b.dataset.t === "1" ? redo(it, "好，不算錯。這次寫清楚一點，讓機器看懂。") : wrong(it, x)); return $("#res").scrollIntoView({ block: "nearest" }); }
  if (x.said) { take(r, it); return said(it); }
  if (src === "w" && !x.ok) INK[`${it.id}-${it.k}`] = JSON.stringify(o.ink); else if (!x.ok) delete INK[`${it.id}-${it.k}`]; take(r, it); total++; if (x.ok) right++; else later(it); settle(it, x, src);
}
const later = it => { if (!it.x) Q.splice(Math.min(Q.length, qi + 4), 0, { ...it, x: 1 }); };
/* 機器看錯：還原，不算錯，再寫一次才算數 */
async function redo(it, m, undo) { const r = await wapi("/fix", { right: true }); if (gone(r)) return; if (!r.ok && r.err !== "item") return toast(WERR[r.err] || errText(r)); if (undo) { total--; const j = Q.findIndex((q, n) => n > qi && q.id === it.id && q.k === it.k && q.x); if (j > 0 && !it.x) Q.splice(j, 1); } if (TC) r.st ??= null; take(r, it); if (item !== it) return; ink = []; fd.value = ""; $("#res").innerHTML = ""; lock = false; area(); note(m); }
async function wrong(it, x) { const r = await wapi("/fix", { right: false, ink: thin() }); if (gone(r)) return; if (!r.ok) return toast(WERR[r.err] || errText(r)); if (x.ok) right--; else total++; INK[`${it.id}-${it.k}`] = JSON.stringify(thin()); take(r, it); later(it); settle(it, { ...x, ok: false }, "w", true); }
function settle(it, x, src, sure) {
  const v = x.ok, zh = it.k === "e", show = zh ? it.w.zh : it.w.en, ans = it.k === "f" ? say(whole(it.f), esc(it.f.x).replace("＿", `<ins>${esc(it.f.x.startsWith("＿") ? cap(show) : show)}</ins>`)) : zh ? `${esc(show)}　${say(it.w.en)}` : say(show), df = !v && !zh && x.read && nEn(x.read) !== nEn(it.w.en) ? diff(x.read, it.w.en) : "", fl = sure || src === "x" ? "" : src === "w" ? v ? "我其實寫錯了" : "機器看錯，我寫對了" : !v && zh ? "這個意思應該也對" : "";
  $("#res").innerHTML = `<div class="res ${v ? "ok" : "no"}"><h3>${v ? "對了" : src === "x" ? "答案在這裡" : "再記一次"}</h3><p class="ans">${ans}</p>${it.k === "f" ? `<p class="mut">${esc(it.f.zh)}</p>` : ""}${df ? `<p>改在這裡：<span class="en" style="font-size:24px">${df}</span></p>` : ""}${v && x.typo ? `<p>有一個錯別字：${esc(x.typo)}</p>` : ""}${x.read ? `<dl><dt>${src === "w" ? "機器讀到" : src === "v" ? "聽到的是" : "你打的是"}</dt><dd>${esc(x.read)}</dd></dl>` : ""}<div class="btns"><button class="b lamp" id="nx">下一題</button>${fl ? `<button class="b txt" id="flip">${fl}</button>` : ""}</div></div>`;
  $("#nx").onclick = next; const f = $("#flip"); if (f) f.onclick = () => { f.disabled = true; v ? wrong(it, x) : redo(it, src === "w" ? "好，不算錯。這次寫清楚一點，讓機器看懂。" : "好，不算錯。換課本上的說法，再試一次。", true); }; $("#nx").focus({ preventScroll: true }); $("#res").scrollIntoView({ block: "nearest" });
}
/* 英文用說的：記「會說」，拼字還要手寫或打字 */
function said(it) {
  $("#res").innerHTML = `<div class="res ok"><h3>說對了</h3><p class="ans">${say(it.k === "f" ? whole(it.f) : it.w.en)}</p><p>這個字會說了。接著練拼字，寫對或打對才算學會。</p><div class="btns" style="margin-top:12px"><button class="b lamp" data-sw="w">手寫拼字</button><button class="b line" data-sw="t">打字拼字</button><button class="b line" id="nx">下一題</button></div></div>`; $("#nx").onclick = next; $("#res").scrollIntoView({ block: "nearest" });
  $$("[data-sw]").forEach(b => b.onclick = () => { way = b.dataset.sw; $("#res").innerHTML = ""; lock = false; ink = []; fd.value = ""; area(); back = "v"; });
}
function sentence(it, r, src) {
  const o = r.res, ok = o.ok; total++; if (ok) { right++; V.s[it.id] = r.s; } take(r, it);
  $("#res").innerHTML = `<div class="res ${ok ? "ok" : "no"}"><h3>${ok ? `這一句${VB[src]}對了` : "快好了，改一改"}</h3><p class="mut">你${VB[src]}的</p><p class="ans en" style="font-size:24px">${ok ? say(o.read) : esc(o.read)}</p>${!ok && o.fix.length ? `<ul class="fix">${o.fix.map(f => `<li><span class="en"><del>${esc(f.a)}</del>　<ins>${esc(f.b)}</ins></span><br>${esc(f.why)}</li>`).join("")}</ul>` : ""}${!ok && o.best ? `<p class="mut">改好的句子</p><p class="ans" style="font-size:24px">${say(o.best)}</p>` : ""}${o.tip ? `<p>小提醒：${esc(o.tip)}</p>` : ""}<div class="btns" style="margin-top:14px">${ok ? '<button class="b lamp" id="nx">下一題</button>' : `<button class="b lamp" id="re">蓋起來，重${VB[src]}一次</button><button class="b line" id="nx">先跳過</button>${src === "t" ? "" : `<button class="b txt" id="mis">${src === "v" ? "機器聽錯，再說一次" : "機器讀錯字，再送一次"}</button>`}`}</div></div>`;
  $("#nx").onclick = next; const again = (keep, m) => { total--; if (!keep) { ink = []; fd.value = ""; } $("#hear").textContent = ""; $("#res").innerHTML = ""; lock = false; area(); note(m || ""); }, a = $("#re"), b = $("#mis"); if (a) a.onclick = () => again(false); if (b) b.onclick = () => again(true, src === "v" ? "按麥克風，再說一次。" : "把容易看錯的字擦掉重寫，再按「寫好了」。"); $("#res").scrollIntoView({ block: "nearest" });
}
/* ───── 讀一讀、筆記（網站原來的畫重點） ───── */
let NM = [], nf = ""; const DOC = ID + ":words";
function grab() { if (mode === "r" && !$("#read").hidden && MARK.marks) NM = [...MARK.marks]; }
function reading() {
  const R = $("#read"); if (!R.dataset.on) { R.dataset.on = 1; R.innerHTML = `<h2>單字</h2><div class="gw">${WORDS.map(w => `<p><b>${say(w.en)}</b>　${esc(w.zh)}</p>`).join("")}</div>${Object.entries(SRC).filter(([k]) => FILL.some(f => f.s === k)).map(([k, s]) => `<section class="gs"${s.l ? ` data-l="${esc(s.l)}"` : ""}>${s.img ? `<img src="img/${esc(s.img)}.webp" alt="${esc(s.alt)}">` : ""}<div><h3>${esc(s.t)}${s.l ? `<a class="go2" href="lesson.html?id=${esc(s.l)}">讀這一篇</a>` : ""}</h3>${s.o ? `<p class="kai">${esc(s.o)}</p>` : ""}${FILL.filter(f => f.s === k).map(f => `<p class="ex">${say(whole(f))}</p><p class="zh">${esc(f.zh)}</p>`).join("")}</div></section>`).join("")}`; } MARK.on(R, DOC, `單字　${L.t}`);
  if (FROM && !R.dataset.to) { R.dataset.to = 1; setTimeout(() => R.querySelector(`[data-l="${CSS.escape(FROM)}"]`)?.scrollIntoView({ block: "center" }), 350); }
}
addEventListener("pointerup", () => { if (mode === "r") setTimeout(() => { grab(); notes(); }, 400); }); addEventListener("focusout", () => { if (mode === "r") setTimeout(() => { grab(); notes(); }, 100); });
/* 畫成「看不懂」的字，練習時先出 */
const hard = () => { const A = NM.filter(m => m.t === "h" && m.c === "p").map(m => m.x); return new Set(WORDS.filter(w => A.some(x => nEn(x) && (nEn(x) === nEn(w.en) || FILL.some(f => f.w === w.id && nEn(whole(f)) === nEn(x))) || nZh(x) && (nZh(x) === nZh(w.zh) || nZh(x).length > 3 && FILL.some(f => f.w === w.id && nZh(f.zh).includes(nZh(x)))))).map(w => w.id)); };
function notes() {
  const H = MARK.HC, K = { "": "全部", y: H.y[1], p: H.p[1], b: H.b[1], n: "我寫的" }, ok = (m, k) => !k ? m.t !== "p" : k === "n" ? m.t === "n" : m.t === "h" && m.c === k, n = NM.filter(m => m.t === "p").length, hd = hard().size, A = NM.filter(m => ok(m, nf));
  $("#ntt").innerHTML = NM.length ? `畫過的重點、寫下的想法都在這裡${n ? `，另外有 ${n} 筆手寫，回到「讀一讀」就看得到` : ""}。${hd ? `有 ${hd} 個字畫了「看不懂」，練習時會先出現。` : ""}` : "還沒有筆記。先到「讀一讀」，按右下角的「畫重點」。"; $("#ntf").hidden = !NM.length; $("#ntf").innerHTML = Object.entries(K).map(([k, t]) => `<button data-nf="${k}" aria-pressed="${k === nf}">${t} ${NM.filter(m => ok(m, k)).length}</button>`).join(""); $$("[data-nf]").forEach(b => b.onclick = () => { nf = b.dataset.nf; notes(); });
  $("#ntl").innerHTML = `${A.length ? `<div class="nl1"><section><ul style="margin-top:0">${A.map(m => m.t === "h" ? `<li><b style="background:${H[m.c]?.[0] || "#eee"}">${H[m.c]?.[1] || ""}</b><span>${esc(m.x)}</span></li>` : `<li><b style="background:#E3E9E7">我寫的</b><span>${esc(m.s)}</span></li>`).join("")}</ul></section></div>` : ""}<div class="nav2"><button class="b line" id="tord">去讀一讀</button></div>`; $("#tord").onclick = () => { deal("r"); scrollTo({ top: 0 }); };
}
/* ───── 下半頁 ───── */
const KN = { e: "看英文寫中文", c: "看中文寫英文", f: "填空" };
function svg(j) { try { const A = JSON.parse(j), P = A.flat(); if (!P.length) return ""; const x = Math.min(...P.map(p => p[0])) - 14, y = Math.min(...P.map(p => p[1])) - 14, w = Math.max(...P.map(p => p[0])) + 14 - x, h = Math.max(...P.map(p => p[1])) + 14 - y; if (![x, y, w, h].every(Number.isFinite)) return ""; return `<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="上次寫的筆跡"><g fill="none" stroke="#16324A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${A.map(s => `<path d="M${s.map(p => `${+p[0]} ${+p[1]}`).join("L")}${s.length < 2 ? "h.1" : ""}"/>`).join("")}</g></svg>`; } catch { return ""; } }
function draw() {
  road(); const B = books().sort((a, b) => b.x - a.x); $("#all").hidden = !B.length; $("#all").textContent = `全部重練，${B.length} 題`; $("#all").onclick = () => { deal("x"); scrollTo({ top: 0 }); };
  $("#bkt").textContent = TC ? "老師的帳號不留紀錄，重新整理就會清空。" : B.length ? "上面是你寫錯時的答案，下面是正確答案，連對兩次才拿掉。" : "寫錯的字會連同你當時的答案收在這裡，重練連對兩次才拿掉。";
  $("#bk").innerHTML = B.map((b, i) => { const w = b.k === "f" ? W[F[b.id].w] : W[b.id]; return `<li>${b.l ? `<p class="typed en">${esc(b.l)}</p>` : svg(INK[`${b.id}-${b.k}`] || "")}<div><p><b>${say(w.en)}</b>　${esc(b.k === "f" ? F[b.id].h : w.zh)}<br><span class="mut">${KN[b.k]}，錯過 ${b.x} 次</span></p><button class="b line" data-b="${i}">練這題</button></div></li>`; }).join(""); $$("[data-b]").forEach(e => e.onclick = () => { deal("x", [B[+e.dataset.b]]); scrollTo({ top: 0 }); });
  const A = Object.values(V.s).sort((a, b) => b.at - a.at); $("#sents").hidden = !A.length; $("#sl").innerHTML = A.map(s => `<li>${say(s.t)}</li>`).join("");
  const n = WORDS.filter(got).length; $("#wt").textContent = `共 ${WORDS.length} 個，學會 ${n} 個。英翻中、中翻英都在兩個不同的日子寫對或打對，才算學會，得 5 枚金幣；英文用說的，只記「會說」。點英文會唸給你聽，再點一次唸慢一點。`;
  $("#wl").innerHTML = WORDS.map(w => { const e = st(w.id, "e"), c = st(w.id, "c"), g = got(w); return `<li class="${g ? "done" : e.n || c.n ? "on" : ""}"><b>${say(w.en)}</b><small>${esc(w.zh)}</small><em>${g ? "學會了" : `英翻中 ${Math.min(2, e.d.length)}／2　中翻英 ${Math.min(2, c.d.length)}／2${c.v || FILL.some(f => f.w === w.id && st(f.id, "f").v) ? "　會說" : ""}`}</em></li>`; }).join("");
  const H = Object.entries(V.h).sort().reverse().slice(0, 14), mx = Math.max(1, ...H.map(x => x[1][0])); $("#days").hidden = !H.length; $("#dl").innerHTML = H.map(([d, [n, k]]) => `<li><span>${+d.slice(5, 7)} 月 ${+d.slice(8)} 日</span><div class="bar"><i style="width:${n / mx * 100}%"></i></div><span>做 ${n} 題，對 ${k} 題</span></li>`).join(""); notes();
}
/* ───── 開始 ───── */
if (!who()) location.replace("index.html"); else (async () => {
  header([["home.html", "首頁"], ["notes.html", "我的筆記"]]); backBar(); footer("學習紀錄只有老師看得到"); beat(); if (!TC && LS.get("coin") != null) purse(+LS.get("coin"));
  if (window.claude?.use) { claude.use("tts").then(t => { tts = t; }).catch(() => { }); claude.use("dictation").then(d => { dict = d; if (!d) return; d.onPartial(e => { if (M && !M.rec) { M.part = e.text; got1(); } }); d.onFinal(e => { if (M && !M.rec) { M.fin += e.text; M.part = ""; got1(); } }); d.onState(e => { if (M && !M.rec && !M.end && e.state === "idle" && ["viewer_stopped", "hidden", "time_limit"].includes(e.reason)) heard(); }); }).catch(() => { }); } window.speechSynthesis?.getVoices();
  const bad = t => { $("#sub").innerHTML = `${t}　<a href="" style="color:var(--gold)">再試一次</a>`; }; 
  const [r, n] = await Promise.all([wapi("/get"), api((TC ? "/t" : "") + "/n/get", { ...auth(), doc: DOC })]); if (gone(r)) return; if (!r.ok) return bad(r.err === "lesson" ? "這一組單字還沒開放。" : WERR[r.err] || errText(r));
  L = r.set; ({ words: WORDS, fill: FILL, sent: SENT, src: SRC } = L); W = Object.fromEntries(WORDS.map(w => [w.id, w])); F = Object.fromEntries(FILL.map(f => [f.id, f])); S = Object.fromEntries(SENT.map(s => [s.id, s]));
  V = r.v; for (const i in V.w) if (!W[i] && !F[i]) delete V.w[i]; INK = r.ink; left = r.left; ALLOPEN = r.all; if (n.ok && n.v?.m) NM = n.v.m; $("#low").hidden = false; deal(MODE[U.get("m")] ? U.get("m") : Object.keys(V.w).length ? books().length ? "x" : "e" : "r"); draw(); gotCoin(r); let w0 = innerWidth; addEventListener("resize", () => { if (innerWidth !== w0) { w0 = innerWidth; size(); } }); document.fonts?.ready.then(size);
})();
}
