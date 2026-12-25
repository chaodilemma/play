/* Play經典！生活實驗室：單字、單字後台、自動製作（第二版，2026/12/25：分關、遊戲、考卷、封面）
   小程式名稱 play-word，和 play-lab 共用同一個資料庫（D1，變數名 DB）：登入、金幣都是同一份，所以不必再登入一次。
   秘密變數 CLAUDE_KEY 是 Claude API 金鑰，由子蘇自己設定，程式裡沒有。變數 MODEL 不設就用 claude-sonnet-5-6。
   排程（Cron）每五分鐘一次：接著做完還沒做完的單字組，並把新上架的文章連進來。
   只新增自己的資料表（名字都是 w 開頭），不改 play-lab 的表；金幣寫進原來的 coin。
   送給 Claude 的只有筆跡圖片、答案文字和老師上傳的單字照片，沒有姓名和帳號；照片讀完就刪。
   封面圖（老師自己上傳的那一種）用 GET /cover/wd002 拿，其他都要登入。
   這個檔案由 cf/build-word.mjs 產生，請改 word-core.js 和 word-worker.src.js。 */
const ORIGIN = "https://chaodilemma.github.io", IDLE = 36e5, DAY = 864e5;
/*CORE*/
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""), sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const TABLES = ["wset(id TEXT PRIMARY KEY,v TEXT NOT NULL,open INTEGER NOT NULL DEFAULT 0,at INTEGER)", "wprog(aid INTEGER NOT NULL,wset TEXT NOT NULL,v TEXT NOT NULL,at INTEGER,PRIMARY KEY(aid,wset))", "wink(aid INTEGER NOT NULL,wset TEXT NOT NULL,k TEXT NOT NULL,j TEXT NOT NULL,at INTEGER,PRIMARY KEY(aid,wset,k))", "wuse(aid INTEGER NOT NULL,d TEXT NOT NULL,hand INTEGER NOT NULL DEFAULT 0,ask INTEGER NOT NULL DEFAULT 0,ti INTEGER NOT NULL DEFAULT 0,tk INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(aid,d))", "wmemo(k TEXT PRIMARY KEY,v TEXT NOT NULL,at INTEGER)", "wconf(k TEXT PRIMARY KEY,v TEXT NOT NULL)", "wjob(id TEXT PRIMARY KEY,st TEXT NOT NULL,v TEXT NOT NULL,at INTEGER,lk INTEGER NOT NULL DEFAULT 0)", "wjimg(id TEXT NOT NULL,i INTEGER NOT NULL,b TEXT NOT NULL,PRIMARY KEY(id,i))", "wpaper(aid INTEGER NOT NULL,wset TEXT NOT NULL,id TEXT NOT NULL,score INTEGER,ask INTEGER NOT NULL DEFAULT 0,at INTEGER,v TEXT NOT NULL,ink TEXT,PRIMARY KEY(aid,wset,id))", "wcov(id TEXT PRIMARY KEY,b TEXT NOT NULL)"];
const SETS = new Map(); let made = false;
/* 給 CORE 用的一套工具。aid：學生的編號；老師是負的，只記用量 */
async function build(env, { aid, T = false, tid = 0 }) {
  const DB = env.DB, now = Date.now(), day = new Date(now + 288e5).toISOString().slice(0, 10), Q = (s, ...a) => DB.prepare(s).bind(...a), one = (s, ...a) => Q(s, ...a).first(), run = (s, ...a) => Q(s, ...a).run(), all = async (s, ...a) => (await Q(s, ...a).all()).results;
  if (!made) { await DB.batch(TABLES.map(t => DB.prepare(`CREATE TABLE IF NOT EXISTS ${t} WITHOUT ROWID`))); made = true; }
  const lim = { ...CORE.LIM, ...JSON.parse((await one("SELECT v FROM wconf WHERE k='lim'"))?.v || "{}") }, usd = (i, o) => (i * CORE.PRICE[0] + o * CORE.PRICE[1]) / 1e6, base = env.CONTENT || ORIGIN + "/play/data/", mine = tid ? "a.cls IN (SELECT id FROM cls WHERE owner=?1)" : "(1=1 OR ?1<0)";
  const use = (kind, u) => run("INSERT INTO wuse(aid,d,hand,ask,ti,tk) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(aid,d) DO UPDATE SET hand=hand+?3,ask=ask+?4,ti=ti+?5,tk=tk+?6", aid, day, kind === "hand" ? 1 : 0, kind === "ask" ? 1 : 0, u?.input_tokens || 0, u?.output_tokens || 0);
  const file = async f => { const c = SETS.get(f); if (c && now - c.at < 60000) return c.S; const r = await fetch(`${base}${f}.json?t=${Math.floor(now / 60000)}`); if (!r.ok) return c?.S || null; const S = await r.json(); SETS.set(f, { S, at: now }); return S; }, site = async () => (await file("site"))?.words || [], lessons = async () => ((await file("site"))?.lessons || []).filter(l => l.open !== false).map(({ id, t, sub }) => ({ id, t, sub }));
  const X = {
    now, day, all: T, admin: T && !tid, rnd: Math.random, lim, lesson: file, lessons, log: e => console.log(e?.stack || e),
    over: async () => { const r = await one("SELECT SUM(ti) i,SUM(tk) o FROM wuse WHERE d>=?1", day.slice(0, 7)); return usd(r?.i || 0, r?.o || 0) >= lim.month; },
    /* 後台存過的優先，沒有才用網站上的檔案；還沒開放的只有老師打得開 */
    set: async id => { if (!/^wd[0-9a-z-]{1,20}$/.test(id)) return null; const r = await one("SELECT v,open FROM wset WHERE id=?1", id); if (r) return r.open || T ? JSON.parse(r.v) : null; return (await site()).some(w => w.id === id) ? file(id) : null; },
    sets: async full => {
      const ls = await lessons(), want = v => { const s = new Set([...(v?.seen || []), ...(v?.in || [])]); return ls.some(l => !s.has(l.id)); }, D = (await all("SELECT id,v,open,at FROM wset ORDER BY at DESC")).map(r => { const v = JSON.parse(r.v); return { id: r.id, t: v.t, sub: v.sub, img: v.img, cov: CORE.cov(v, r.id), in: v.in, open: r.open, at: r.at, n: v.words.length, f: v.fill.length, s: v.sent.length, db: 1, want: want(v), links: [...new Set(Object.values(v.src).filter(x => x.l).map(x => x.t.replace(/〉.*$/, "〉")))] }; }), F = (await site()).filter(w => !D.some(d => d.id === w.id)).map(w => ({ ...w, open: 1, at: 0, want: want(w), links: [] })), slim = ({ id, t, sub, img, cov, in: i }) => ({ id, t, sub, img, cov, in: i });
      return full ? [...D, ...F] : [...D.filter(d => d.open), ...F].map(slim);
    },
    newId: async () => { const n = Math.max(0, ...(await all("SELECT id FROM wset")).map(r => +r.id.slice(2) || 0), ...(await site()).map(w => +w.id.slice(2) || 0)); return "wd" + String(n + 1).padStart(3, "0"); },
    putSet: async (id, S, open) => run("INSERT INTO wset(id,v,open,at) VALUES(?1,?2,?3,?4) ON CONFLICT(id) DO UPDATE SET v=?2,open=CASE WHEN ?5 THEN open ELSE ?3 END,at=?4", id, JSON.stringify(S), open ?? 1, now, open == null ? 1 : 0), delSet: async id => DB.batch([Q("DELETE FROM wset WHERE id=?1", id), Q("DELETE FROM wcov WHERE id=?1", id)]), putCov: async (id, b) => run("INSERT INTO wcov(id,b) VALUES(?1,?2) ON CONFLICT(id) DO UPDATE SET b=?2", id, b), setConf: async c => run("INSERT INTO wconf(k,v) VALUES('lim',?1) ON CONFLICT(k) DO UPDATE SET v=?1", JSON.stringify(c)),
    /* 自動製作的工作單。jobLock：同一張單同時只有一個在做，三分半鐘沒消息就換人接 */
    jobs: async () => (await all("SELECT id,st,v,at FROM wjob ORDER BY at DESC LIMIT 30")).map(r => ({ ...r, v: JSON.parse(r.v) })), jobGet: async id => { const r = await one("SELECT id,st,v,at FROM wjob WHERE id=?1", id); return r && { ...r, v: JSON.parse(r.v) }; }, jobLock: async J => (await run("UPDATE wjob SET lk=?2 WHERE id=?1 AND lk<?3", J.id, now, now - 21e4)).meta.changes > 0,
    jobPut: async (J, G, free) => { const s = [Q("INSERT INTO wjob(id,st,v,at) VALUES(?1,?2,?3,?4) ON CONFLICT(id) DO UPDATE SET st=?2,v=?3,at=?4,lk=CASE WHEN ?5 THEN 0 ELSE lk END", J.id, J.st, JSON.stringify(J.v), Date.now(), free ? 1 : 0)]; (G || []).forEach((g, i) => s.push(Q("INSERT INTO wjimg(id,i,b) VALUES(?1,?2,?3)", J.id, i, g))); await DB.batch(s); }, jobImg: async (id, i) => (await one("SELECT b FROM wjimg WHERE id=?1 AND i=?2", id, i))?.b, jobClear: async id => run("DELETE FROM wjimg WHERE id=?1", id), jobDel: async id => DB.batch([Q("DELETE FROM wjimg WHERE id=?1", id), Q("DELETE FROM wjob WHERE id=?1", id)]),
    linkTurn: async id => (await run("INSERT INTO wconf(k,v) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2 WHERE CAST(v AS INTEGER)<?3", "lk:" + id, String(now), now - 216e5)).meta.changes > 0,
    /* 學生進度和用量。其他老師只看得到自己班的學生；錢只給管理者看 */
    report: async () => {
      const st = await all(`SELECT a.id,a.name,a.grade,COALESCE(c.name,'') cls,COALESCE(u.hand,0) hand,COALESCE(u.ask,0) ask FROM acct a LEFT JOIN cls c ON c.id=a.cls LEFT JOIN wuse u ON u.aid=a.id AND u.d=?2 WHERE a.active=1 AND ${mine} ORDER BY c.name,a.name`, tid || -1, day), pr = await all(`SELECT p.aid,p.wset,p.v,p.at FROM wprog p JOIN acct a ON a.id=p.aid WHERE ${mine}`, tid || -1), PA = Object.fromEntries((await all("SELECT aid,wset,COUNT(*) n,SUM(CASE WHEN ask>0 THEN 1 ELSE 0 END) ask FROM wpaper GROUP BY aid,wset")).map(r => [r.aid + r.wset, r])), P = {};
      for (const r of pr) { const v = JSON.parse(r.v), O = Object.values(v.w); const q = PA[r.aid + r.wset]; (P[r.aid] ||= []).push({ set: r.wset, at: r.at, ok: CORE.known(v).size, x: O.filter(o => o.c?.b > 0 || o.e?.b > 0).length, s: Object.keys(v.s || {}).length, n: q?.n || 0, ask: q?.ask || 0, last: v.last?.s }); }
      const D = tid ? [] : (await all("SELECT d,SUM(hand) hand,SUM(ask) ask,SUM(ti) ti,SUM(tk) tk FROM wuse WHERE d>=?1 GROUP BY d ORDER BY d DESC", new Date(now + 288e5 - 30 * DAY).toISOString().slice(0, 10))).map(r => ({ ...r, usd: usd(r.ti, r.tk) })), m = tid ? null : await one("SELECT SUM(ti) i,SUM(tk) o,SUM(hand) hand,SUM(ask) ask FROM wuse WHERE d>=?1", day.slice(0, 7));
      return { today: day, key: !!env.CLAUDE_KEY, stu: st.map(s => ({ ...s, p: P[s.id] || [] })), days: D, month: m ? { hand: m.hand || 0, ask: m.ask || 0, usd: usd(m.i || 0, m.o || 0) } : null };
    },
    stu: async (id, s) => { if (!(await one(`SELECT 1 x FROM acct a WHERE a.id=?2 AND ${mine}`, tid || -1, id))) return null; const V = JSON.parse((await one("SELECT v FROM wprog WHERE aid=?1 AND wset=?2", id, s))?.v || '{"w":{},"s":{},"h":{}}'); return { v: V, ink: Object.fromEntries((await all("SELECT k,j FROM wink WHERE aid=?1 AND wset=?2", id, s)).map(r => [r.k, r.j])) }; },
    /* a：老師改分數時，指定是哪一個學生；老師自己試玩不留紀錄 */
    load: async (s, a) => T && !a ? null : JSON.parse((await one("SELECT v FROM wprog WHERE aid=?1 AND wset=?2", a || aid, s))?.v || "null"),
    save: async (s, v, a) => { if (!T || a) await run("INSERT INTO wprog(aid,wset,v,at) VALUES(?1,?2,?3,?4) ON CONFLICT(aid,wset) DO UPDATE SET v=?3,at=CASE WHEN ?5 THEN at ELSE ?4 END", a || aid, s, JSON.stringify(v), now, a ? 1 : 0); },
    papers: async (s, a) => T && !a ? [] : (await all("SELECT v FROM wpaper WHERE aid=?1 AND wset=?2 ORDER BY at DESC LIMIT 60", a || aid, s)).map(r => { const { q, ...P } = JSON.parse(r.v); return { ...P, n: q.length, ok: q.filter(x => x.ok).length, ask: q.filter(x => x.ask).length, fix: q.filter(x => !x.ok && x.fix).length }; }),
    paper: async (s, id, a) => { const r = T && !a ? null : await one("SELECT v,ink FROM wpaper WHERE aid=?1 AND wset=?2 AND id=?3", a || aid, s, id); return r ? { p: JSON.parse(r.v), ink: JSON.parse(r.ink || "[]") } : null; },
    putPaper: async (s, P, ink, a) => { if (!T || a) await run("INSERT INTO wpaper(aid,wset,id,score,ask,at,v,ink) VALUES(?1,?2,?3,?4,?5,?6,?7,?8) ON CONFLICT(aid,wset,id) DO UPDATE SET score=?4,ask=?5,v=?7", a || aid, s, P.id, P.score, P.q.filter(q => q.ask).length, P.at, JSON.stringify(P), JSON.stringify(ink || [])); },
    inks: async s => T ? {} : Object.fromEntries((await all("SELECT k,j FROM wink WHERE aid=?1 AND wset=?2", aid, s)).map(r => [r.k, r.j])),
    ink: async (s, k, j) => { if (T) return; if (j) await run("INSERT INTO wink(aid,wset,k,j,at) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(aid,wset,k) DO UPDATE SET j=?4,at=?5", aid, s, k, j, now); else await run("DELETE FROM wink WHERE aid=?1 AND wset=?2 AND k=?3", aid, s, k); },
    left: async kind => Math.max(0, lim[kind] - ((await one("SELECT hand,ask FROM wuse WHERE aid=?1 AND d=?2", aid, day))?.[kind] || 0)),
    memo: async (k, v) => { if (v) return run("INSERT INTO wmemo(k,v,at) VALUES(?1,?2,?3) ON CONFLICT(k) DO NOTHING", k, JSON.stringify(v), now); const r = await one("SELECT v FROM wmemo WHERE k=?1", k); return r ? JSON.parse(r.v) : null; },
    award: async (L, a) => { if (T && !a || !L.length) return []; const r = await DB.batch(L.map(c => Q("INSERT INTO coin(aid,k,n,why,lesson,at) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(aid,k) DO NOTHING", a || aid, c.k, c.n, c.why, c.lesson, now))); return L.filter((c, i) => r[i].meta.changes).map(c => ({ n: c.n, why: c.why })); },
    ask: async (text, schema, img, kind, o2 = {}) => {
      if (!env.CLAUDE_KEY) throw { err: "setup" }; let r;
      try { r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(o2.max > 7000 ? 180000 : 75000), headers: { "content-type": "application/json", "x-api-key": env.CLAUDE_KEY, "anthropic-version": "2026-10-21" }, body: JSON.stringify({ model: env.MODEL || "claude-sonnet-5-6", max_tokens: o2.max || 2000, output_config: { effort: o2.effort || "low", format: { type: "json_schema", schema } }, messages: [{ role: "user", content: [...(Array.isArray(img) ? img : img ? [{ b: img }] : []).flatMap(g => [...(g.n ? [{ type: "text", text: `第 ${g.n} 題` }] : []), { type: "image", source: { type: "base64", media_type: o2.mime || "image/png", data: g.b } }]), { type: "text", text }] }] }) }); } catch { throw { err: "ai" }; }
      if (!r.ok) { console.log("claude", r.status, (await r.text()).slice(0, 300)); throw { err: r.status === 429 || r.status === 529 ? "busy" : [400, 401, 403].includes(r.status) ? "setup" : "ai" }; }
      const o = await r.json(); await use(kind, o.usage); try { const s = o.content.filter(c => c.type === "text").map(c => c.text).join(""); return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch { throw { err: "ai" }; }
    }
  };
  return X;
}
export default {
  async fetch(req, env) {
    const O = env.ORIGIN || ORIGIN, DB = env.DB, cors = { "Access-Control-Allow-Origin": O, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Cache-Control": "no-store", "Vary": "Origin" };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } }), p = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const cv = req.method === "GET" && p.match(/^\/cover\/(wd\d{3,5})$/); if (cv) { let r = null; try { r = await DB.prepare("SELECT b FROM wcov WHERE id=?1").bind(cv[1]).first(); } catch { } return r ? new Response(Uint8Array.from(atob(r.b), c => c.charCodeAt(0)), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000" } }) : new Response("", { status: 404 }); }
    if (req.method !== "POST" || req.headers.get("Origin") !== O) return new Response("word", { status: 404, headers: cors });
    let b; try { const t = await req.text(); if (t.length > ({ "/t/job": 6e6, "/x/sub": 4e6 }[p] || 7e5)) return json({ ok: false, err: "big" }, 413); b = JSON.parse(t || "{}") || {}; } catch { return json({ ok: false, err: "json" }, 400); }
    /* 登入：和 play-lab 同一套 */
    const now = Date.now(), one = (s, ...a) => DB.prepare(s).bind(...a).first(); let me;
    if (b.ttok) { const r = await one("SELECT s.at,s.tid,t.active FROM tsess s LEFT JOIN tchr t ON t.id=s.tid WHERE s.tok=?1", await sha(String(b.ttok))); if (!r || r.tid && (r.at <= now - 60 * DAY || !r.active)) return json({ ok: false, err: "kick" }, 401); me = { aid: -(r.tid + 1), T: true, tid: r.tid }; }
    else { const a = b.tok && await one("SELECT id,seen,sess_at FROM acct WHERE sess=?1 AND active=1", await sha(String(b.tok))); if (!a) return json({ ok: false, err: "kick" }, 401); if (now - (a.seen || a.sess_at || now) > IDLE) return json({ ok: false, err: "idle" }, 401); me = { aid: a.id }; await DB.prepare("UPDATE acct SET seen=?2 WHERE id=?1").bind(a.id, now).run(); }
    try { const r = await CORE.handle(p, b, await build(env, me)); return json(r, r.err === "path" ? 404 : 200); } catch (e) { if (e?.err) return json({ ok: false, err: e.err }); console.log(e?.stack || e); return json({ ok: false, err: "ai" }, 500); }
  },
  async scheduled(ev, env, ctx) { if (!env.CLAUDE_KEY) return; const r = await CORE.tick(await build(env, { aid: -1, T: true })); if (r) console.log("tick", r); }
};
