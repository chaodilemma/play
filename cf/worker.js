/* Play經典！生活實驗室：帳號、使用時間、線上講義、測驗、批改、金幣、學習歷程、講義檔案、影片網址、每週實驗（第四版，2026/12/23）
   資料庫 play-lab（D1，變數名 DB）。管理者密碼是 Cloudflare 的秘密變數 ADMIN_PW，由子蘇自己設定，程式裡沒有。
   學生用 EMAIL＋姓名＋6 位數密碼登入，一次一台裝置；其他老師用 EMAIL＋密碼；管理者只用密碼。
   密碼只存雜湊值（PBKDF2-SHA256）。所有請求都是 POST，內容是 JSON 文字。
   線上講義：內容加密後放在網站的 c/ 資料夾，只有這支小程式解得開。鑰匙由小程式自己產生，存在資料庫，
   對外只公開「上鎖用」的那一半（/key）。學生拿到的講義沒有答案，交出那一題以後才給。
   金幣：由這裡發，每一項只發一次（資料表 coin 的主鍵擋住重複）。歷程：每交一次就在 hist 多一筆，不覆蓋。 */
const ORIGIN = "https://chaodilemma.github.io";
const IT = 100000, MIN = 60000, DAY = 864e5, IDLE = 60 * MIN;
const KIND = { stu: 0, tch: 1, stuw: 1, tchw: 1 };   // 檔案種類；1＝只有老師能下載
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const tpin = () => { const A = "abcdefghjkmnpqrstuvwxyz23456789"; let o = ""; while (o.length < 8) { const v = crypto.getRandomValues(new Uint8Array(1))[0]; if (v < 248) o += A[v % 31]; } return o; };
const pin = () => { const u = new Uint32Array(1); do crypto.getRandomValues(u); while (u[0] >= 4294000000); return String(u[0] % 1000000).padStart(6, "0"); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const normE = s => String(s || "").trim().toLowerCase();
const normN = s => String(s || "").normalize("NFKC").replace(/\s+/g, "");
const cut = (s, n) => String(s ?? "").trim().slice(0, n);
const okEmail = s => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(s);
const okLesson = s => /^[a-z]{2,10}[0-9a-z-]{0,20}$/.test(s);
async function pbk(pw, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(String(pw)), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: IT }, k, 256));
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/* ── 線上講義 ── */
const EC = { name: "ECDH", namedCurve: "P-256" }, b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let KP = null; const CC = new Map();
async function keys(DB) {
  if (KP) return KP;
  let r = await DB.prepare("SELECT v FROM meta WHERE k='ec'").first();
  if (!r) {
    const p = await crypto.subtle.generateKey(EC, true, ["deriveKey"]);
    await DB.prepare("INSERT INTO meta(k,v) VALUES('ec',?1) ON CONFLICT(k) DO NOTHING").bind(JSON.stringify({ d: await crypto.subtle.exportKey("jwk", p.privateKey), e: await crypto.subtle.exportKey("jwk", p.publicKey) })).run();
    r = await DB.prepare("SELECT v FROM meta WHERE k='ec'").first();
  }
  return KP = JSON.parse(r.v);
}
async function lessonOf(id, env, DB) {
  const c = CC.get(id); if (c && Date.now() - c.at < 60000) return c.L;
  const res = await fetch((env.CONTENT || ORIGIN + "/play/c/") + id + ".json?t=" + Math.floor(Date.now() / 60000)); if (!res.ok) return c ? c.L : null;
  const f = await res.json(); if (c && c.iv === f.iv) { c.at = Date.now(); return c.L; }
  const k = await crypto.subtle.deriveKey({ name: "ECDH", public: await crypto.subtle.importKey("jwk", f.epk, EC, false, []) }, await crypto.subtle.importKey("jwk", (await keys(DB)).d, EC, false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const z = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(f.iv) }, k, b64(f.ct));
  const L = JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  L.ix = {}; for (const s of L.secs) for (const i of s.items) L.ix[i.id] = { ...i, sec: s.id };
  CC.set(id, { at: Date.now(), iv: f.iv, L }); return L;
}
/* 學生版：拿掉答案和教師說明 */
const pubOf = L => ({ id: L.id, title: L.title, films: L.films, secs: L.secs.map(({ teach, items, ...s }) => ({ ...s, items: items.map(({ key, ...i }) => i) })) });
const TEXT = { ask: 1, write: 1, med: 1 }, AUTO = { pick: 1, choice: 1, quiz: 1 };
/* 金幣：登入每天 20 枚、一週最多 5 天；每週實驗 20 枚；每一站、測驗、影片的枚數寫在講義內容裡 */
const COIN = { login: 20, week: 5, lab: 20, lot: 300 }, TW = 288e5;
const day = t => new Date(t + TW).toISOString().slice(0, 10), monday = t => { const k = (new Date(t + TW).getUTCDay() + 6) % 7; return day(t - k * DAY); };
/* 這一題算不算做完：選擇和圈字要答對，唸全篇要唸滿遍數，其他交出去就算 */
const fin = (i, w) => !!w && w.v != null && (i.k === "pick" || i.k === "choice" ? w.ok === 1 : i.k === "leaf" ? +w.v >= i.n : true);
/* 一站做完可以拿幾枚。w＝這個學生的作答（題號 → 列） */
const stCoin = (L, s, n, w) => { const I = s.items.filter(i => i.st === n), c = s.coin?.[n] || 0; return c && I.length && I.every(i => fin(i, w[i.id])) ? { k: `${L.id}:${s.id}.${n}`, n: c + I.reduce((a, i) => a + (i.k === "quiz" ? (w[i.id].fok || 0) * (i.per || 0) : 0), 0), why: `${s.n}：${s.sts?.[n]?.[0] || ""}`, lesson: L.id } : null; };
const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };

export default {
  async fetch(req, env) {
    const O = env.ORIGIN || ORIGIN, DB = env.DB;
    const cors = { "Access-Control-Allow-Origin": O, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Cache-Control": "no-store", "Vary": "Origin" };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== O) return new Response("play", { status: 404, headers: cors });
    const p = new URL(req.url).pathname;
    let b = {};
    try { const t = await req.text(); if (t.length > (p === "/t/file/put" ? 16e5 : 2e5)) return json({ ok: false, err: "big" }, 413); b = JSON.parse(t || "{}") || {}; } catch (e) { return json({ ok: false, err: "json" }, 400); }
    const now = Date.now(), ua = cut(req.headers.get("User-Agent"), 200);
    const Q = (sql, ...a) => DB.prepare(sql).bind(...a);
    const one = (sql, ...a) => Q(sql, ...a).first(), run = (sql, ...a) => Q(sql, ...a).run();
    const all = async (sql, ...a) => (await Q(sql, ...a).all()).results;
    const doc = async (k, d) => { const r = await one("SELECT v FROM doc WHERE k=?1", k); return r ? JSON.parse(r.v) : d; };
    const kick = why => json({ ok: false, err: why === "idle" ? "idle" : "kick" }, 401);
    const deny = () => json({ ok: false, err: "deny" }, 403);
    const endVisit = (vid, why, at) => Q("UPDATE visits SET ended=?2,why=?3 WHERE id=?1 AND ended IS NULL", vid || 0, at, why);

    /* 發金幣：已經拿過的不會再發，回傳這次真的拿到的 */
    const award = async (aid, list) => { const C = list.filter(c => c && c.n > 0); if (!C.length) return []; const r = await DB.batch(C.map(c => Q("INSERT INTO coin(aid,k,n,why,lesson,at) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(aid,k) DO NOTHING", aid, c.k, c.n, c.why, c.lesson || "", now))); return C.filter((c, i) => r[i].meta.changes).map(c => ({ n: c.n, why: c.why })); };
    const purse = async aid => { const r = await one("SELECT COALESCE(SUM(CASE WHEN n>0 THEN n END),0) AS got,COALESCE(-SUM(CASE WHEN n<0 THEN n END),0) AS used FROM coin WHERE aid=?1", aid); return { got: r.got, used: r.used, left: r.got - r.used, lot: COIN.lot }; };
    const hist = (aid, lesson, item, k, v, ok = null, lv = null, by = null) => Q("INSERT INTO hist(aid,lesson,item,k,v,ok,lv,by,at) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9)", aid, lesson, item, k, v, ok, lv, by, now);
    const logOf = async aid => ({ purse: await purse(aid), coin: await all("SELECT k,n,why,lesson,by,at FROM coin WHERE aid=?1 ORDER BY at DESC", aid), hist: await all("SELECT id,lesson,item,k,ok,lv,by,at,CASE WHEN k IN ('leaf','re','lab') THEN v END AS v FROM hist WHERE aid=?1 ORDER BY at DESC,id DESC LIMIT 500", aid), coinSet: COIN });
    const versions = (aid, lesson, item) => all("SELECT k,v,ok,lv,by,at FROM hist WHERE aid=?1 AND lesson=?2 AND item=?3 ORDER BY at DESC,id DESC LIMIT 100", aid, lesson, item).then(r => r.map(x => ({ ...x, v: parse(x.v) })));

    /* 不用登入：影片網址、每週實驗題 */
    if (p === "/key") return json({ ok: true, key: (await keys(DB)).e });
    if (p === "/pub") return json({ ok: true, video: await doc("video", {}), labs: await doc("labs", null) });

    /* ── 學生 ── */
    const student = async () => {
      if (!b.tok) return null;
      const a = await one("SELECT * FROM acct WHERE sess=?1 AND active=1", await sha(String(b.tok)));
      if (!a) return null;
      const last = a.seen || a.sess_at || now;
      if (now - last > IDLE) { await DB.batch([Q("UPDATE acct SET sess=NULL WHERE id=?1", a.id), endVisit(a.vid, "idle", last)]); return "idle"; }
      return a;
    };
    const meOf = async a => ({ name: a.name, grade: a.grade, cls: (await one("SELECT name FROM cls WHERE id=?1", a.cls))?.name || "" });
    if (p === "/login") {
      const a = await one("SELECT * FROM acct WHERE email=?1", normE(b.email));
      if (!a) { await sleep(400); return json({ ok: false, err: "bad" }); }
      if (!a.active) return json({ ok: false, err: "off" });
      if (a.lock_until > now) return json({ ok: false, err: "lock", wait: Math.ceil((a.lock_until - now) / MIN) });
      if (!(same(normN(a.name), normN(b.name)) && same(await pbk(b.pw || "", a.salt), a.ph))) {
        const f = a.fails + 1, lock = f >= 5;
        await run("UPDATE acct SET fails=?2,lock_until=?3 WHERE id=?1", a.id, lock ? 0 : f, lock ? now + 15 * MIN : 0);
        return json({ ok: false, err: lock ? "lock" : "bad", wait: 15, left: 5 - f });
      }
      const tok = rnd(32);
      if (a.sess && a.vid) await endVisit(a.vid, "other", a.seen || a.sess_at || now).run();
      const vid = (await run("INSERT INTO visits(aid,start,last,ua) VALUES(?1,?2,?2,?3)", a.id, now, ua)).meta.last_row_id;
      await run("UPDATE acct SET sess=?2,sess_at=?3,seen=?3,hb=NULL,vid=?4,fails=0,lock_until=0,last_login=?3 WHERE id=?1", a.id, await sha(tok), now, vid);
      return json({ ok: true, tok, me: await meOf(a) });
    }
    if (["/me", "/log", "/logout", "/hb", "/lab", "/c/get", "/c/draft", "/c/put", "/c/seen", "/c/hist", "/c/film"].includes(p)) {
      const a = await student();
      if (p === "/logout") { if (a && a !== "idle") { const idle = b.why === "idle"; await DB.batch([Q("UPDATE acct SET sess=NULL WHERE id=?1", a.id), endVisit(a.vid, idle ? "idle" : "logout", idle ? (a.seen || now) : now)]); } return json({ ok: true }); }
      if (!a || a === "idle") return kick(a);
      if (p === "/log") return json({ ok: true, ...(await logOf(a.id)) });
      if (p === "/me") {
        const wk = (await one("SELECT COUNT(*) AS c FROM coin WHERE aid=?1 AND k>=?2 AND k<'login:a'", a.id, "login:" + monday(now))).c, got = wk < COIN.week ? await award(a.id, [{ k: "login:" + day(now), n: COIN.login, why: "今天登入" }]) : [];
        return json({ ok: true, coin: got, purse: await purse(a.id), me: await meOf(a), lab: await all("SELECT wk,q,txt,at FROM lab WHERE aid=?1 ORDER BY at DESC LIMIT 60", a.id),
        re: await all("SELECT lesson,item,lv,re,re_at,re_by FROM work WHERE aid=?1 AND seen=0 ORDER BY re_at DESC LIMIT 20", a.id), last: await one("SELECT lesson,item,at FROM work WHERE aid=?1 AND v IS NOT NULL ORDER BY at DESC LIMIT 1", a.id) });
      }
      /* 有操作或正在看影片的那一分鐘才算使用時間，網頁每分鐘最多回報一次 */
      if (p === "/hb") {
        const add = now - (a.hb || 0) >= 45000 ? MIN : 0;
        await DB.batch([Q("UPDATE acct SET seen=?2,hb=CASE WHEN ?3>0 THEN ?2 ELSE hb END WHERE id=?1", a.id, now, add), Q("UPDATE visits SET last=?2,active=active+?3 WHERE id=?1 AND ended IS NULL", a.vid || 0, now, add)]);
        return json({ ok: true });
      }
      if (p.startsWith("/c/")) {
        const L = okLesson(String(b.lesson || "")) ? await lessonOf(b.lesson, env, DB) : null; if (!L) return json({ ok: false, err: "lesson" }, 404);
        const keep = Q("UPDATE acct SET seen=?2 WHERE id=?1", a.id, now);
        if (p === "/c/get") {
          const W = await all("SELECT item,d,v,ok,fok,n,at,lv,re,re_at,re_by,need,seen FROM work WHERE aid=?1 AND lesson=?2", a.id, L.id), w = {};
          for (const x of W) { const i = L.ix[x.item]; if (i) w[x.item] = { ...x, item: undefined, d: parse(x.d), v: parse(x.v), key: x.v != null ? i.key : undefined }; }
          const r = Object.fromEntries(W.map(x => [x.item, { ...x, v: parse(x.v) }]));      // 補發：做完了還沒拿到的（例如金幣上線以前做的）
          const coin = await award(a.id, L.secs.flatMap(s => (s.coin || []).map((_, n) => stCoin(L, s, n, r))));
          await keep.run(); return json({ ok: true, L: pubOf(L), w, coin, purse: await purse(a.id), got: (await all("SELECT k,n FROM coin WHERE aid=?1 AND lesson=?2", a.id, L.id)).reduce((o, c) => (o[c.k] = c.n, o), {}) });
        }
        if (p === "/c/film") {
          const f = (L.films || []).find(x => x[0] === b.film), V = (await doc("video", {}))[L.id] || {}; if (!f || !(V[f[0]] || V[f[0] + "_v"])) return json({ ok: false, err: "item" }, 404);
          await DB.batch([hist(a.id, L.id, f[0], "film", null), keep]); return json({ ok: true, coin: await award(a.id, [{ k: `${L.id}:film.${f[0]}`, n: f[2], why: f[1], lesson: L.id }]) });
        }
        const i = L.ix[String(b.item || "")]; if (!i) return json({ ok: false, err: "item" }, 404);
        if (p === "/c/seen") { await run("UPDATE work SET seen=1 WHERE aid=?1 AND lesson=?2 AND item=?3", a.id, L.id, i.id); return json({ ok: true }); }
        if (p === "/c/hist") return json({ ok: true, list: await versions(a.id, L.id, i.id) });
        const v = JSON.stringify(b.v ?? null); if (v.length > 20000) return json({ ok: false, err: "big" });
        if (p === "/c/draft") { await DB.batch([Q("INSERT INTO work(aid,lesson,item,k,d) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(aid,lesson,item) DO UPDATE SET d=?5", a.id, L.id, i.id, i.k, v), keep]); return json({ ok: true }); }
        if (b.v == null) return json({ ok: false, err: "arg" }, 400);
        /* 圈字、選擇題、測驗由這裡判對錯，另外記下第一次的答案；文字交給老師看；每交一次都在歷程多一筆 */
        if (i.k === "quiz" && !(Array.isArray(b.v) && b.v.length === i.qs.length && b.v.every(x => Number.isInteger(x) && x >= 0 && x < 4))) return json({ ok: false, err: "arg" }, 400);
        if (i.k === "leaf" && !(Number.isInteger(b.v) && b.v >= 0 && b.v <= i.n)) return json({ ok: false, err: "arg" }, 400);
        if (TEXT[i.k] && String(b.v?.t ?? "").trim().length < (i.min || 2)) return json({ ok: false, err: "short" });
        const ok = !AUTO[i.k] ? null : i.k === "quiz" ? b.v.reduce((n, x, j) => n + (x === i.key.a[j] ? 1 : 0), 0) : i.k === "choice" ? (b.v === i.key.a ? 1 : 0) : (Array.isArray(b.v) && [...new Set(b.v)].sort().join() === [...i.key.a].sort().join() ? 1 : 0), need = TEXT[i.k] ? 1 : 0;
        await DB.batch([Q("INSERT INTO work(aid,lesson,item,k,v,ok,first,fok,n,at,t0,need) VALUES(?1,?2,?3,?4,?5,?6,?5,?6,1,?7,?7,?8) ON CONFLICT(aid,lesson,item) DO UPDATE SET v=?5,d=NULL,ok=?6,first=COALESCE(first,?5),fok=CASE WHEN first IS NULL THEN ?6 ELSE fok END,n=n+1,at=?7,t0=COALESCE(t0,?7),need=?8", a.id, L.id, i.id, i.k, v, ok, now, need), hist(a.id, L.id, i.id, i.k, v, ok), keep]);
        const s = L.secs.find(x => x.id === i.sec), ids = s.items.filter(x => x.st === i.st).map(x => x.id), r = {};
        for (const x of await all(`SELECT item,v,ok,fok FROM work WHERE aid=?1 AND lesson=?2 AND item IN (${ids.map((_, n) => "?" + (n + 3)).join()})`, a.id, L.id, ...ids)) r[x.item] = { ...x, v: parse(x.v) };
        return json({ ok: true, right: ok, key: i.key || {}, coin: await award(a.id, [stCoin(L, s, i.st, r)]) });
      }
      const txt = cut(b.txt, 600), wk = cut(b.wk, 20); if (!txt || !/^\d{4}-\d\d-\d\d$/.test(wk) || Math.abs(Date.parse(wk) - now) > 8 * DAY) return json({ ok: false, err: "arg" }, 400);
      await DB.batch([Q("INSERT INTO lab(aid,wk,q,txt,at) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(aid,wk) DO UPDATE SET q=?3,txt=?4,at=?5", a.id, wk, cut(b.q, 200), txt, now), hist(a.id, "lab", wk, "lab", JSON.stringify({ q: cut(b.q, 200), t: txt })), Q("UPDATE acct SET seen=?2 WHERE id=?1", a.id, now)]);
      return json({ ok: true, coin: await award(a.id, [{ k: "lab:" + monday(now), n: COIN.lab, why: "這週的實驗" }]) });
    }

    /* ── 老師 ── tid 0＝管理者 */
    let TH = "", ME = null;
    const teacher = async () => {
      if (!b.ttok) return false; TH = await sha(String(b.ttok));
      const r = await one("SELECT s.at,s.tid,t.name,t.active FROM tsess s LEFT JOIN tchr t ON t.id=s.tid WHERE s.tok=?1", TH);
      if (!r || (r.tid && (r.at <= now - 60 * DAY || !r.active))) return false;      // 管理員（tid 0）不會自動登出，只有按登出才會；其他老師 60 天
      ME = { tid: r.tid, admin: !r.tid, name: r.tid ? r.name : "管理者" }; return true;
    };
    /* 檔案：學生講義要登入，教師版和 Word 只給老師。內容是 base64 文字，一段一段拿 */
    if (p === "/files" || p === "/file") {
      const t = b.ttok ? await teacher() : false, a = t ? null : await student();
      if (!t && (!a || a === "idle")) return kick(a);
      if (p === "/files") return json({ ok: true, list: (await all("SELECT id,kind,name,size,n,at FROM file WHERE lesson=?1 AND ok=1 ORDER BY id", cut(b.lesson, 40))).filter(f => t || KIND[f.kind] === 0) });
      const f = await one("SELECT * FROM file WHERE id=?1 AND ok=1", +b.id || 0); if (!f) return json({ ok: false, err: "file" }, 404);
      if (!t && KIND[f.kind] !== 0) return deny();
      const c = await one("SELECT b FROM chunk WHERE fid=?1 AND i=?2", f.id, +b.i || 0); if (!c) return json({ ok: false, err: "file" }, 404);
      return new Response(c.b, { headers: { ...cors, "Content-Type": "text/plain" } });
    }
    if (p === "/t/login") {
      const tok = rnd(32), th = await sha(tok), email = normE(b.email);
      if (email) {
        const t = await one("SELECT * FROM tchr WHERE email=?1", email);
        if (!t) { await sleep(400); return json({ ok: false, err: "bad" }); }
        if (!t.active) return json({ ok: false, err: "off" });
        if (t.lock_until > now) return json({ ok: false, err: "lock", wait: Math.ceil((t.lock_until - now) / MIN) });
        if (!same(await pbk(b.pw || "", t.salt), t.ph)) { const f = t.fails + 1, lock = f >= 5; await run("UPDATE tchr SET fails=?2,lock_until=?3 WHERE id=?1", t.id, lock ? 0 : f, lock ? now + 15 * MIN : 0); return json({ ok: false, err: lock ? "lock" : "bad", wait: 15 }); }
        await DB.batch([Q("INSERT INTO tsess(tok,at,seen,ua,tid) VALUES(?1,?2,?2,?3,?4)", th, now, ua, t.id), Q("UPDATE tchr SET fails=0,lock_until=0,last_login=?2 WHERE id=?1", t.id, now)]);
        return json({ ok: true, ttok: tok, admin: false, name: t.name });
      }
      if (!env.ADMIN_PW || env.ADMIN_PW.length < 8) return json({ ok: false, err: "setup" }, 503);
      const M = Object.fromEntries((await all("SELECT k,v FROM meta WHERE k IN ('tlock','tfails')")).map(r => [r.k, +r.v]));
      if (M.tlock > now) return json({ ok: false, err: "lock", wait: Math.ceil((M.tlock - now) / MIN) });
      const set = (k, v) => Q("INSERT INTO meta(k,v) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2", k, String(v));
      if (!same(await sha(String(b.pw || "")), await sha(env.ADMIN_PW))) { const f = (M.tfails || 0) + 1, lock = f >= 5; await DB.batch([set("tfails", lock ? 0 : f), set("tlock", lock ? now + 15 * MIN : 0)]); await sleep(400); return json({ ok: false, err: lock ? "lock" : "bad", wait: 15 }); }
      await DB.batch([Q("INSERT INTO tsess(tok,at,seen,ua,tid) VALUES(?1,?2,?2,?3,0)", th, now, ua), set("tfails", 0), Q("DELETE FROM tsess WHERE tid<>0 AND at<?1", now - 60 * DAY)]);
      return json({ ok: true, ttok: tok, admin: true, name: "管理者" });
    }
    if (!p.startsWith("/t/")) return json({ ok: false, err: "path" }, 404);
    if (!(await teacher())) return kick();
    if (p === "/t/me") { await run("UPDATE tsess SET seen=?2 WHERE tok=?1", TH, now); return json({ ok: true, admin: ME.admin, name: ME.name }); }
    if (p === "/t/logout") { await run("DELETE FROM tsess WHERE tok=?1", TH); return json({ ok: true }); }
    const ownCls = async id => ME.admin || !!(await one("SELECT id FROM cls WHERE id=?1 AND owner=?2", +id || 0, ME.tid));

    if (p === "/t/all") {
      await DB.batch([Q("UPDATE visits SET ended=(SELECT COALESCE(seen,sess_at) FROM acct WHERE acct.vid=visits.id),why='idle' WHERE ended IS NULL AND id IN (SELECT vid FROM acct WHERE sess IS NOT NULL AND COALESCE(seen,sess_at)<?1)", now - IDLE), Q("UPDATE acct SET sess=NULL WHERE sess IS NOT NULL AND COALESCE(seen,sess_at)<?1", now - IDLE)]);
      const w = ME.admin ? "1=1 OR ?1<0" : "owner=?1", cls = await all(`SELECT id,name,owner FROM cls WHERE ${w} ORDER BY id`, ME.tid), ids = new Set(cls.map(c => c.id));
      const mine = a => ME.admin || ids.has(a.cls);
      const stu = (await all("SELECT a.id,a.email,a.name,a.grade,a.cls,a.active,a.created,a.last_login,a.seen,(a.sess IS NOT NULL) AS online,(SELECT COALESCE(SUM(active),0) FROM visits WHERE aid=a.id AND start>?1) AS use7,(SELECT COALESCE(SUM(active),0) FROM visits WHERE aid=a.id) AS use,(SELECT COALESCE(SUM(n),0) FROM coin WHERE aid=a.id AND n>0) AS got,(SELECT COALESCE(SUM(n),0) FROM coin WHERE aid=a.id) AS coin FROM acct a ORDER BY a.cls,a.id", now - 7 * DAY)).filter(mine);
      const sid = new Set(stu.map(s => s.id));
      return json({ ok: true, admin: ME.admin, name: ME.name, cls, stu, lab: (await all("SELECT aid,wk,q,txt,at FROM lab ORDER BY at DESC LIMIT 300")).filter(l => sid.has(l.aid)),
        tchr: ME.admin ? await all("SELECT id,email,name,active,last_login FROM tchr ORDER BY id") : [], file: ME.admin ? await all("SELECT id,lesson,kind,name,size,at FROM file WHERE ok=1 ORDER BY lesson,id") : [], video: await doc("video", {}), labs: await doc("labs", null) });
    }
    if (p === "/t/stu/new") {
      const email = normE(b.email), name = cut(b.name, 40), cls = +b.cls || 0;
      if (!okEmail(email)) return json({ ok: false, err: "email" }); if (!name) return json({ ok: false, err: "name" });
      if (!(await ownCls(cls))) return deny();
      if (await one("SELECT id FROM acct WHERE email=?1", email)) return json({ ok: false, err: "dup" });
      const pw = pin(), salt = rnd(16);
      await run("INSERT INTO acct(email,name,grade,cls,salt,ph,created) VALUES(?1,?2,?3,?4,?5,?6,?7)", email, name, cut(b.grade, 10), cls, salt, await pbk(pw, salt), now);
      return json({ ok: true, pw, email, name });
    }
    /* 線上講義：老師看得到全部內容、答案和教法，還有自己學生寫的每一格 */
    if (p === "/t/c/get") {
      const L = okLesson(String(b.lesson || "")) ? await lessonOf(b.lesson, env, DB) : null; if (!L) return json({ ok: false, err: "lesson" }, 404);
      const { ix, ...full } = L, who = ME.admin ? "1=1 OR ?2<0" : "a.cls IN (SELECT id FROM cls WHERE owner=?2)";
      const W = await all(`SELECT w.aid,w.item,w.v,w.ok,w.first,w.fok,w.n,w.at,w.need,w.lv,w.re,w.re_at,w.re_by,w.seen,(w.d IS NOT NULL) AS dr FROM work w JOIN acct a ON a.id=w.aid WHERE w.lesson=?1 AND (${who})`, L.id, ME.tid);
      return json({ ok: true, L: full, w: W.map(x => ({ ...x, v: parse(x.v), first: AUTO[ix[x.item]?.k] ? parse(x.first) : undefined })) });
    }
    if (p === "/t/c/reply") {
      const a = await one("SELECT id,cls FROM acct WHERE id=?1", +b.aid || 0); if (!a) return json({ ok: false, err: "acct" }, 404); if (!(await ownCls(a.cls))) return deny();
      const lv = b.lv == null ? null : [0, 1, 2].includes(b.lv) ? b.lv : null, re = cut(b.re, 1000), say = lv != null || re ? 1 : 0;
      const q = await run("UPDATE work SET need=0,lv=?4,re=?5,re_at=?6,re_by=?7,seen=?8 WHERE aid=?1 AND lesson=?2 AND item=?3 AND v IS NOT NULL AND k IN ('ask','write','med')", a.id, cut(b.lesson, 40), cut(b.item, 40), lv, re || null, now, ME.name, say ? 0 : 1);
      if (q.meta.changes && say) await hist(a.id, cut(b.lesson, 40), cut(b.item, 40), "re", JSON.stringify(re), null, lv, ME.name).run();
      return json(q.meta.changes ? { ok: true } : { ok: false, err: "item" });
    }
    if (p.startsWith("/t/stu/")) {
      const a = await one("SELECT * FROM acct WHERE id=?1", +b.id || 0); if (!a) return json({ ok: false, err: "acct" }, 404);
      if (!(await ownCls(a.cls))) return deny();
      const end = why => endVisit(a.sess ? a.vid : 0, why, now);
      if (p === "/t/stu/reset") { const pw = pin(), salt = rnd(16); await DB.batch([Q("UPDATE acct SET salt=?2,ph=?3,sess=NULL,fails=0,lock_until=0 WHERE id=?1", a.id, salt, await pbk(pw, salt)), end("reset")]); return json({ ok: true, pw, email: a.email, name: a.name }); }
      if (p === "/t/stu/set") {
        const email = b.email == null ? a.email : normE(b.email), name = b.name == null ? a.name : cut(b.name, 40), cls = b.cls == null ? a.cls : +b.cls || 0, on = b.active == null ? a.active : b.active ? 1 : 0;
        if (!okEmail(email)) return json({ ok: false, err: "email" }); if (!name) return json({ ok: false, err: "name" });
        if (cls !== a.cls && !(await ownCls(cls))) return deny();
        if (await one("SELECT id FROM acct WHERE email=?1 AND id<>?2", email, a.id)) return json({ ok: false, err: "dup" });
        const q = [Q("UPDATE acct SET email=?2,name=?3,cls=?4,grade=?5,active=?6,fails=0,lock_until=0 WHERE id=?1", a.id, email, name, cls, b.grade == null ? a.grade : cut(b.grade, 10), on)];
        if (!on) q.push(Q("UPDATE acct SET sess=NULL WHERE id=?1", a.id), end("off"));
        await DB.batch(q); return json({ ok: true });
      }
      if (p === "/t/stu/log") return json({ ok: true, ...(await logOf(a.id)) });
      if (p === "/t/stu/hist") return json({ ok: true, list: await versions(a.id, cut(b.lesson, 40), cut(b.item, 40)) });
      /* 換掉金幣（例如換一次抽獎），換錯可以還回去 */
      if (p === "/t/stu/spend") {
        const n = Math.floor(+b.n || 0), w = await purse(a.id); if (n < 1 || n > w.left) return json({ ok: false, err: "coin" });
        await run("INSERT INTO coin(aid,k,n,why,by,at) VALUES(?1,?2,?3,?4,?5,?6)", a.id, "use:" + now, -n, cut(b.why, 60) || "換抽獎", ME.name, now); return json({ ok: true, purse: await purse(a.id) });
      }
      if (p === "/t/stu/unspend") { await run("DELETE FROM coin WHERE aid=?1 AND k=?2 AND n<0", a.id, cut(b.k, 40)); return json({ ok: true, purse: await purse(a.id) }); }
      if (p === "/t/stu/visits") return json({ ok: true, list: await all("SELECT start,last,active,ended,why,ua FROM visits WHERE aid=?1 ORDER BY start DESC LIMIT 30", a.id) });
      if (p === "/t/stu/del") { await DB.batch([Q("DELETE FROM visits WHERE aid=?1", a.id), Q("DELETE FROM lab WHERE aid=?1", a.id), Q("DELETE FROM work WHERE aid=?1", a.id), Q("DELETE FROM hist WHERE aid=?1", a.id), Q("DELETE FROM coin WHERE aid=?1", a.id), Q("DELETE FROM acct WHERE id=?1", a.id)]); return json({ ok: true }); }
      return json({ ok: false, err: "path" }, 404);
    }

    /* 以下只有管理者能用 */
    if (!ME.admin) return deny();
    if (p === "/t/cls/set") {
      const name = cut(b.name, 40), owner = +b.owner || 0; if (!name) return json({ ok: false, err: "name" });
      if (owner && !(await one("SELECT id FROM tchr WHERE id=?1", owner))) return json({ ok: false, err: "tchr" });
      if (b.id) await run("UPDATE cls SET name=?2,owner=?3 WHERE id=?1", +b.id, name, owner); else await run("INSERT INTO cls(name,owner,at) VALUES(?1,?2,?3)", name, owner, now);
      return json({ ok: true });
    }
    if (p === "/t/cls/del") { await DB.batch([Q("UPDATE acct SET cls=0 WHERE cls=?1", +b.id || 0), Q("DELETE FROM cls WHERE id=?1", +b.id || 0)]); return json({ ok: true }); }
    if (p === "/t/tchr/new") {
      const email = normE(b.email), name = cut(b.name, 40);
      if (!okEmail(email)) return json({ ok: false, err: "email" }); if (!name) return json({ ok: false, err: "name" });
      if (await one("SELECT id FROM tchr WHERE email=?1", email)) return json({ ok: false, err: "dup" });
      const pw = tpin(), salt = rnd(16); await run("INSERT INTO tchr(email,name,salt,ph,created) VALUES(?1,?2,?3,?4,?5)", email, name, salt, await pbk(pw, salt), now);
      return json({ ok: true, pw, email, name });
    }
    if (p.startsWith("/t/tchr/")) {
      const t = await one("SELECT * FROM tchr WHERE id=?1", +b.id || 0); if (!t) return json({ ok: false, err: "tchr" }, 404);
      const out = Q("DELETE FROM tsess WHERE tid=?1", t.id);
      if (p === "/t/tchr/reset") { const pw = tpin(), salt = rnd(16); await DB.batch([Q("UPDATE tchr SET salt=?2,ph=?3,fails=0,lock_until=0 WHERE id=?1", t.id, salt, await pbk(pw, salt)), out]); return json({ ok: true, pw, email: t.email, name: t.name }); }
      if (p === "/t/tchr/set") { await DB.batch([Q("UPDATE tchr SET active=?2,fails=0,lock_until=0 WHERE id=?1", t.id, b.active ? 1 : 0), ...(b.active ? [] : [out])]); return json({ ok: true }); }
      if (p === "/t/tchr/del") { await DB.batch([Q("UPDATE cls SET owner=0 WHERE owner=?1", t.id), out, Q("DELETE FROM tchr WHERE id=?1", t.id)]); return json({ ok: true }); }
      return json({ ok: false, err: "path" }, 404);
    }
    if (p === "/t/doc") {
      const k = String(b.k || ""), v = JSON.stringify(b.v ?? null); if (!["video", "labs"].includes(k) || v.length > 1e5) return json({ ok: false, err: "arg" }, 400);
      if (b.v == null) await run("DELETE FROM doc WHERE k=?1", k); else await run("INSERT INTO doc(k,v,at) VALUES(?1,?2,?3) ON CONFLICT(k) DO UPDATE SET v=?2,at=?3", k, v, now);
      return json({ ok: true });
    }
    /* 上傳：先開檔，再一段一段放，全部放完才換掉同種類的舊檔 */
    if (p === "/t/file/new") {
      const lesson = String(b.lesson || ""), n = +b.n || 0; if (!okLesson(lesson) || !(b.kind in KIND) || !cut(b.name, 120) || n < 1 || n > 60) return json({ ok: false, err: "arg" }, 400);
      const id = (await run("INSERT INTO file(lesson,kind,name,mime,size,n,at) VALUES(?1,?2,?3,?4,?5,?6,?7)", lesson, b.kind, cut(b.name, 120), cut(b.mime, 100), +b.size || 0, n, now)).meta.last_row_id;
      return json({ ok: true, id });
    }
    if (p === "/t/file/put") {
      const f = await one("SELECT id,n FROM file WHERE id=?1 AND ok=0", +b.id || 0), i = +b.i; if (!f || !(i >= 0 && i < f.n) || typeof b.b !== "string" || !b.b) return json({ ok: false, err: "arg" }, 400);
      await run("INSERT INTO chunk(fid,i,b) VALUES(?1,?2,?3) ON CONFLICT(fid,i) DO UPDATE SET b=?3", f.id, i, b.b); return json({ ok: true });
    }
    if (p === "/t/file/done") {
      const f = await one("SELECT f.*,(SELECT COUNT(*) FROM chunk WHERE fid=f.id) AS c FROM file f WHERE id=?1", +b.id || 0); if (!f || f.c !== f.n) return json({ ok: false, err: "part" });
      const old = "SELECT id FROM file WHERE lesson=?1 AND kind=?2 AND id<>?3";
      await DB.batch([Q("UPDATE file SET ok=1 WHERE id=?1", f.id), Q(`DELETE FROM chunk WHERE fid IN (${old})`, f.lesson, f.kind, f.id), Q("DELETE FROM file WHERE lesson=?1 AND kind=?2 AND id<>?3", f.lesson, f.kind, f.id)]);
      return json({ ok: true });
    }
    if (p === "/t/file/del") { await DB.batch([Q("DELETE FROM chunk WHERE fid=?1", +b.id || 0), Q("DELETE FROM file WHERE id=?1", +b.id || 0)]); return json({ ok: true }); }
    return json({ ok: false, err: "path" }, 404);
  }
};
