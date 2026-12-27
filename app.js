/* Play經典！生活實驗室：各頁共用。api＝Cloudflare 小程式 play-lab 的網址 */
const API = window.PJ_API || "https://play-lab.chaodilemma.workers.dev";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LS = { get: k => { try { return localStorage.getItem("pj-" + k); } catch (e) { return LS[k] ?? null; } }, set: (k, v) => { LS[k] = v; try { v == null ? localStorage.removeItem("pj-" + k) : localStorage.setItem("pj-" + k, v); } catch (e) { } } };
const PLAY = '<svg width="38%" viewBox="0 0 18 20" aria-hidden="true"><path d="M3 1l15 9-15 9z" fill="#10293D"/></svg>', PAUSE = '<svg width="36%" viewBox="0 0 18 20" aria-hidden="true"><path d="M2 1h5v18H2zM11 1h5v18h-5z" fill="#10293D"/></svg>';
const COINSVG = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f6c843" stroke="#b7791f" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="#f9d96a" stroke="#c98b1c" stroke-width="1.2"/></svg>';
const ERR = { bad: "資料對不上，請再檢查一次。", off: "這個帳號停用了，請和老師聯絡。", setup: "網站還沒設定好，請和老師聯絡。", email: "EMAIL 或代號的格式不對。代號用英文小寫開頭，三個字以上，可以加數字。", name: "請填姓名。", dup: "這個 EMAIL 或代號已經有人用了。", mem: "先勾選至少一位成員。", date: "日期或天數不對，請再看一次。", blank: "線索還有空格沒填。", slot: "每個句型都要有空格，用兩個「＿」。", none: "句型和要做的事，至少各留一行。", net: "連不上網路，請等一下再試。", deny: "這個帳號不能做這件事。", big: "內容太長了，請縮短一些。", item: "這一題換過了，請重新整理網頁。", lesson: "這一篇的線上講義還沒放上來。", short: "再多寫一點，然後再交。", coin: "金幣不夠換。", many: "今天交很多次了，明天再繼續。", rec: "這段錄音已經收回，或孩子重新交了一次，請重新整理。", file: "聲音已經刪掉了。", full: "你掛在班上的句子滿了，先拿下幾片再掛。", ext: "交給老師聽，給沐林的學生用。錄音留在這台裝置，自己隨時可以聽。", ap: "這一筆已經處理過了，請重新整理。", ap3: "這支手機今天申請三次了，明天再送。", apmax: "今天申請的人很多，請明天再送。" };
const errText = r => r.err === "lock" ? `試太多次了，請等 ${r.wait} 分鐘再登入。` : ERR[r.err] || "沒有成功，請再試一次。";
async function api(path, o = {}, raw) {
  try {
    const r = await fetch(API + path, { method: "POST", body: JSON.stringify(o) });
    if (raw && r.ok) return { ok: true, text: await r.text() };
    const j = await r.json(); if (path === "/c/get" && j.L && EXT()) j.L = JSON.parse(JSON.stringify(j.L).replace(/完成後交給老師，老師會回信。/g, "寫好就存起來。").replace(/交給老師/g, "存起來").replace(/寫給老師|老師回信/g, "寫下來"));   /* 只換題目上的字，孩子寫的不動 */
    return j;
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
/* 每天一則古文：從 start 那天起一天一則，輪完再從頭。wk（第一個星期六）以後，平日才播新的，星期六東坡一句，星期日再練一次。at(i)、date(i)＝第 i 天是哪一則、哪一天；n＝今天 */
const daily = () => daily.p ??= getJSON("data/daily.json").then(J => {
  const T = day(Date.now()), S = [], w = d => new Date(Date.parse(d)).getUTCDay(), we = d => J.wk && d >= J.wk && !(w(d) % 6), SUN = { id: "zailian", t: "再練一次", src: "這星期的五則", sun: 1 }; let n = 0, m = 0, d = J.start;
  do { S.push({ d, x: !we(d) ? J.list[n++ % J.list.length] : w(d) ? { ...J.sat[m++ % J.sat.length], sat: 1 } : { ...SUN, days: S.slice(-6, -1) } }); d = day(Date.parse(d) + 864e5); } while (d <= T);
  return { L: [...J.list, ...J.sat, SUN], n: S.length - 1, today: T, at: i => S[i].x, date: i => S[i].d, next: we(d) ? w(d) ? "明天玩「東坡一句」。" : "明天把這星期的題目再練一次。" : "明天有新的一則。" };
});
const dyDone = d => LS.get("dy-" + scope() + "-" + d) === "1", mdw = d => { const t = new Date(d + "T04:00:00Z"); return `${t.getUTCMonth() + 1} 月 ${t.getUTCDate()} 日（${"日一二三四五六"[t.getUTCDay()]}）`; };
function clearLogin() { LS.set("tok", null); LS.set("ttok", null); LS.set("me", null); LS.set("coin", null); LS.set("acct", null); LS.set("ext", null); }
/* 沒有登入只開〈記承天夜遊〉和每天一則，其他篇上鎖；登入完回到原來要看的那一篇 */
const FREE = ["dp008"], LOCKED = id => !who() && !FREE.includes(id), toLogin = u => "index.html?to=" + encodeURIComponent(u) + "#f", LOCKI = '<svg class="lki" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10zm2.400 0h5.200V7.500a2.600 2.600 0 0 0-5.200 0z"/></svg>';
/* 外面的家庭：作文自己存、朗讀不交、手寫辨識和請 Claude 看都上鎖 */
const EXT = () => who() === "s" && LS.get("ext") === "1";
/* 這台裝置上，每個帳號各放各的錄音和名字。只記 EMAIL 的代號，不記 EMAIL */
const acctKey = async e => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("play:" + String(e).trim().toLowerCase())))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
const scope = () => who() === "s" ? "s-" + (LS.get("acct") || LS.get("me") || "") : who() === "t" ? "t" : "g";
function out(why) { clearLogin(); location.href = "index.html" + (why ? "?why=" + why : ""); }
async function logout() { await api(who() === "t" ? "/t/logout" : "/logout", auth()); out(); }
function header(links) {
  const w = who(), name = LS.get("me") || "";
  $("#hd").className = "hd";
  $("#hd").innerHTML = `<div class="w"><a class="logo" href="index.html" title="回大門">Play經典！生活實驗室</a><nav>${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}${w === "t" ? '<a href="teacher.html">老師後台</a>' : w === "s" ? `<a href="my.html" id="cc" ${LS.get("coin") == null ? "hidden" : ""}>${COINSVG}${LS.get("coin")} 枚</a>` : ""}</nav>${w ? `<span class="sm mut">${esc(name)}　<a href="#" id="lo">登出</a></span>` : '<a href="index.html" class="b">登入</a>'}</div>`;
  const lo = $("#lo"); if (lo) lo.onclick = e => { e.preventDefault(); logout(); };
}
/* 回上一頁：從本站別頁來的就退回去，直接打開的就回首頁（沒登入回大門） */
function backBar() { const d = document.createElement("div"); d.className = "w bkb"; d.innerHTML = '<button class="b line s">回上一頁</button>'; $("#hd").after(d); $("button", d).onclick = () => { const r = document.referrer; if (history.length > 1 && r.startsWith(location.origin) && r.split("#")[0] !== location.href.split("#")[0]) history.back(); else location.href = who() ? "home.html" : "index.html"; }; }
const footer = t => { $("#ft").className = "w ft"; $("#ft").innerHTML = `<img src="img/logo.png" alt="沐林√國語文"><span>${t}</span>`; };
/* 使用時間：有操作的那一分鐘才算；正在看影片、聽節目也算（最多連續兩小時）。一小時沒動就登出 */
function beat() {
  if (who() !== "s") return;
  let last = Date.now(), sent = 0, put = 0; const act = () => { last = Date.now(); if (last - put > 1e4) LS.set("act", put = last); }, any = () => Math.max(last, +LS.get("act") || 0); act();
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach(e => addEventListener(e, act, { passive: true }));
  const tick = async () => {
    const now = Date.now(), f = document.activeElement, watching = (f && f.tagName === "IFRAME") || $$("audio,video").some(a => !a.paused);
    const on = now - last < 6e4 || (watching && now - last < 72e5);
    if (on && now - sent > 55e3) { sent = now; const r = await api("/hb", auth()); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); }
    if (watching && on) LS.set("act", now);   /* 開兩個分頁時，別頁還在用，這一頁就不登出 */
    if (!on && now - any() > 36e5 && !watching) { await api("/logout", { ...auth(), why: "idle" }); return out("idle"); }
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
/* 篇名和副題接在一起；篇名自己有驚嘆號、問號，就不再加冒號 */
const ttl = l => esc(l.t ?? l.title) + (/[！？]$/.test(l.t ?? l.title) ? "　" : "：") + esc(l.sub);
const seen = (lesson, k) => who() === "s" ? async () => gotCoin(await api("/c/film", { ...auth(), lesson, film: k })) : null, film = (lesson, k, f, end) => watchYT(f, seen(lesson, k), end);
/* 放到主畫面（手機、電腦）：瀏覽器給得出安裝視窗就直接用，給不出來就教他怎麼按。已經從主畫面打開的不顯示 */
let BIP = null; const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); BIP = e; });
addEventListener("appinstalled", () => { BIP = null; $("#a2")?.replaceChildren(); $("#a2f")?.remove(); });
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), MOB = IOS || /Android/.test(UA), SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px;margin:0 2px" aria-label="分享的圖示"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
async function install() {
  if (BIP) { const b = BIP; BIP = null; b.prompt(); await b.userChoice.catch(() => 0); return; }
  const inApp = /Line\/|FBAN|FBAV|Instagram/i.test(UA), step = inApp ? [`這裡是 ${/Line\//i.test(UA) ? "LINE" : "社群 App"} 裡面的瀏覽器，放不了主畫面。`, `點畫面角落的選單，選「使用預設的瀏覽器開啟」，再按一次這個按鈕。`]
    : IOS ? [`點瀏覽器的「分享」${SHARE}，藏在選單裡的話，先點「⋯」。`, "往下找「加入主畫面」。", "按「加入」，主畫面就會出現小沐的圖示。", "第一次從圖示打開，要再登入一次。"]
    : MOB ? ["點瀏覽器右上角的選單「⋮」。", "選「加到主畫面」或「安裝應用程式」。", "按「安裝」，主畫面就會出現小沐的圖示。"]
    : ["用 Chrome 或 Edge 打開這個網站。", "點網址列右邊的安裝圖示；找不到的話，打開右上角的選單，找「安裝」。", "按「安裝」，桌面就會出現小沐的圖示。"];
  let d = $("#a2d"); if (!d) { d = document.createElement("dialog"); d.id = "a2d"; document.body.append(d); }
  d.innerHTML = `<img src="img/app-192.png" alt="" width="84" height="84"><h2>${MOB ? "放到手機主畫面" : "放到電腦桌面"}</h2><ol>${step.map(x => `<li>${x}</li>`).join("")}</ol><form method="dialog"><button class="b">知道了</button></form>`; d.showModal();
}
function a2hs(box, where) {
  if (standalone()) return; const t = MOB ? "放到手機主畫面" : "放到電腦桌面";
  const link = () => { if ($("#a2f") || where === "door") return; const a = document.createElement("button"); a.id = "a2f"; a.className = "lnk"; a.textContent = t; a.onclick = install; $("#ft").append(a); };
  if (where === "door") { box.innerHTML = `<button type="button" class="a2b"><img src="img/app-192.png" alt="" width="40" height="40"><span>${t}，以後點圖示就能讀</span></button>`; $("button", box).onclick = install; return; }
  if (LS.get("a2")) return link();
  box.innerHTML = `<div class="a2"><img src="img/app-192.png" alt="" width="60" height="60"><p>把 Play經典${t}，以後點小沐的圖示就能打開。</p><button class="b">放上去</button><button class="lnk" data-no>先不要</button></div>`;
  $(".b", box).onclick = install; $("[data-no]", box).onclick = () => { LS.set("a2", 1); box.replaceChildren(); link(); };
}
