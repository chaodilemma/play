/* Play經典！生活實驗室：各頁共用。api＝Cloudflare 小程式 play-lab 的網址 */
const API = window.PJ_API || "https://play-lab.chaodilemma.workers.dev";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LS = { get: k => { try { return localStorage.getItem("pj-" + k); } catch (e) { return LS[k] ?? null; } }, set: (k, v) => { LS[k] = v; try { v == null ? localStorage.removeItem("pj-" + k) : localStorage.setItem("pj-" + k, v); } catch (e) { } } };
const PLAY = '<svg width="38%" viewBox="0 0 18 20" aria-hidden="true"><path d="M3 1l15 9-15 9z" fill="#10293D"/></svg>', PAUSE = '<svg width="36%" viewBox="0 0 18 20" aria-hidden="true"><path d="M2 1h5v18H2zM11 1h5v18h-5z" fill="#10293D"/></svg>';
const COINSVG = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f6c843" stroke="#b7791f" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="#f9d96a" stroke="#c98b1c" stroke-width="1.2"/></svg>';
const ERR = { bad: "資料對不上，請再檢查一次。", off: "這個帳號停用了，請和老師聯絡。", setup: "網站還沒設定好，請和老師聯絡。", email: "EMAIL 的格式不對，請再看一次。", name: "請填姓名。", dup: "這個 EMAIL 已經有人用了。", net: "連不上網路，請等一下再試。", deny: "這個帳號不能做這件事。", big: "內容太長了，請縮短一些。", item: "這一題換過了，請重新整理網頁。", lesson: "這一篇的線上講義還沒放上來。", short: "再多寫一點，然後再交。", coin: "金幣不夠換。" };
const errText = r => r.err === "lock" ? `試太多次了，請等 ${r.wait} 分鐘再登入。` : ERR[r.err] || "沒有成功，請再試一次。";
async function api(path, o = {}, raw) {
  try {
    const r = await fetch(API + path, { method: "POST", body: JSON.stringify(o) });
    if (raw && r.ok) return { ok: true, text: await r.text() };
    return await r.json();
  } catch (e) { return { ok: false, err: "net" }; }
}
const who = () => LS.get("ttok") ? "t" : LS.get("tok") ? "s" : "";
const auth = () => who() === "t" ? { ttok: LS.get("ttok") } : { tok: LS.get("tok") };
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw u; return r.json(); });
const site = () => site.p ??= getJSON("data/site.json"), pub = () => pub.p ??= api("/pub");
/* 每週一換題：從 site.json 的 start 那一週算起，輪完再從頭 */
const day = t => new Date(t + 288e5).toISOString().slice(0, 10);
function thisWeek(now = Date.now()) { const d = new Date(now + 288e5), k = (d.getUTCDay() + 6) % 7; return day(now - k * 864e5); }
async function weekLab() {
  const [s, p] = await Promise.all([site(), pub()]), L = (p.ok && Array.isArray(p.labs) && p.labs.length ? p.labs : s.labs), wk = thisWeek();
  const n = Math.round((Date.parse(wk) - Date.parse(s.start)) / 6048e5); return { wk, ...L[((n % L.length) + L.length) % L.length] };
}
function clearLogin() { LS.set("tok", null); LS.set("ttok", null); LS.set("me", null); LS.set("coin", null); }
function out(why) { clearLogin(); location.href = "index.html" + (why ? "?why=" + why : ""); }
async function logout() { await api(who() === "t" ? "/t/logout" : "/logout", auth()); out(); }
function header(links) {
  const w = who(), name = LS.get("me") || "";
  $("#hd").className = "hd";
  $("#hd").innerHTML = `<div class="w"><a class="logo" href="${w ? "home.html" : "index.html"}">Play經典！生活實驗室</a><nav>${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}${w === "t" ? '<a href="teacher.html">老師後台</a>' : w === "s" ? `<a href="my.html" id="cc" ${LS.get("coin") == null ? "hidden" : ""}>${COINSVG}${LS.get("coin")} 枚</a>` : ""}</nav>${w ? `<span class="sm mut">${esc(name)}　<a href="#" id="lo">登出</a></span>` : '<a href="index.html" class="b">登入</a>'}</div>`;
  const lo = $("#lo"); if (lo) lo.onclick = e => { e.preventDefault(); logout(); };
}
const footer = t => { $("#ft").className = "w ft"; $("#ft").innerHTML = `<img src="img/logo.png" alt="沐林√國語文"><span>${t}</span>`; };
/* 使用時間：有操作的那一分鐘才算；正在看影片、聽節目也算（最多連續兩小時）。一小時沒動就登出 */
function beat() {
  if (who() !== "s") return;
  let last = Date.now(), sent = 0; const act = () => { last = Date.now(); };
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach(e => addEventListener(e, act, { passive: true }));
  const tick = async () => {
    const now = Date.now(), f = document.activeElement, watching = (f && f.tagName === "IFRAME") || $$("audio").some(a => !a.paused);
    const on = now - last < 6e4 || (watching && now - last < 72e5);
    if (on && now - sent > 55e3) { sent = now; const r = await api("/hb", auth()); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); }
    if (!on && now - last > 36e5 && !watching) { await api("/logout", { ...auth(), why: "idle" }); return out("idle"); }
  };
  tick(); setInterval(tick, 2e4);
}
/* 下載講義：一段一段拿回來再組成檔案 */
async function download(f, btn) {
  const t = btn.textContent, parts = new Array(f.n); let i = 0, done = 0, bad = null; btn.disabled = true;
  const one = async () => { while (i < f.n && !bad) { const k = i++, r = await api("/file", { ...auth(), id: f.id, i: k }, true); if (!r.ok) { bad = r; return; } parts[k] = Uint8Array.from(atob(r.text), c => c.charCodeAt(0)); btn.textContent = `下載中 ${Math.round(++done / f.n * 100)}%`; } };
  await Promise.all([one(), one(), one()]); btn.disabled = false; btn.textContent = t;
  if (bad) { if (bad.err === "kick" || bad.err === "idle") return out(bad.err === "idle" ? "idle" : "other"); return alertBox(errText(bad)); }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(parts, { type: /pdf$/i.test(f.name) ? "application/pdf" : "application/octet-stream" })); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
function alertBox(t) { let d = $("#dlg0"); if (!d) { d = document.createElement("dialog"); d.id = "dlg0"; document.body.append(d); } d.innerHTML = `<p>${esc(t)}</p><form method="dialog"><button class="b">知道了</button></form>`; d.showModal(); }
/* YouTube 網址 → 影片代號 */
const ytId = u => (String(u || "").trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1] || "";
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/* 金幣：拿到的時候跳出來，頁首的數字跟著換 */
function gotCoin(r) {
  if (r.purse) purse(r.purse.left); const C = r.coin || []; if (!C.length) return; if (!r.purse && purse.n != null) purse(purse.n + C.reduce((a, c) => a + c.n, 0));
  let b = $("#cpop"); if (!b) { b = document.createElement("div"); b.id = "cpop"; b.setAttribute("role", "status"); document.body.append(b); }
  const sum = C.reduce((a, c) => a + c.n, 0), d = document.createElement("div"); d.innerHTML = `${COINSVG}<b>＋${sum}</b><span>${C.length > 2 ? `${C.length} 項做完了` : C.map(c => esc(c.why)).join("、")}</span>`; b.append(d); setTimeout(() => d.remove(), 4200);
}
function purse(n) { purse.n = n; LS.set("coin", n); const c = $("#cc"); if (c) c.hidden = false, c.innerHTML = `${COINSVG}${n} 枚`; }
/* 影片：真的播到八成五才算看完，快轉拖過去的不算；播到最後會通知頁面 */
function watchYT(f, done, end) {
  let last = null, w = 0, len = 0, off = 0, got = 0; const say = () => f.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}', "*"), t = setInterval(() => f.isConnected ? len || say() : stop(), 1000);
  const stop = () => { off = 1; clearInterval(t); removeEventListener("message", on); }, on = e => { if (off || e.source !== f.contentWindow) return; let m; try { m = JSON.parse(e.data).info; } catch (x) { return; } if (!m) return; if (m.duration) len = m.duration; if (m.currentTime != null) { const d = m.currentTime - (last ?? m.currentTime); if (d > 0 && d < 3) w += d; last = m.currentTime; if (!got && len && w >= len * .85) { got = 1; done?.(); } } if (m.playerState === 0 && len) { stop(); end?.(); } };
  addEventListener("message", on); f.addEventListener("load", say);
}
const ytSrc = y => `https://www.youtube-nocookie.com/embed/${y}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
const film = (lesson, k, f, end) => watchYT(f, who() === "s" ? async () => gotCoin(await api("/c/film", { ...auth(), lesson, film: k })) : null, end);
