/* 走進溪邊：接帳號。孩子的進度、金幣、朗讀、寫的字都交給小程式 play-lab；還沒存到的先留在這台裝置，連得上再補存。
   老師打開的是示範用的，什麼都不存。 */
const XNET = window.XNET = (() => {
  const LES = "xb001", w = who(), KEY = "pxb-" + (w === "s" ? scope() : w || "g"), PK = KEY + "-wait";
  let Q = [], busy = false, tm = 0; try { Q = JSON.parse(localStorage.getItem(PK)) || []; } catch (e) { }
  const N = { w, key: KEY, open: w === "t" ? 8 : 0, W: {}, rd: null, set: [0, 10, 20, 40], mv: null, got: {}, left: null, onSave() { } };
  const keep = () => { try { Q.length ? localStorage.setItem(PK, JSON.stringify(Q)) : localStorage.removeItem(PK); } catch (e) { } N.onSave(Q.length); };
  const kicked = r => (r.err === "kick" || r.err === "idle") && (out(r.err === "idle" ? "idle" : "other"), true);
  const call = (p, o) => api(p, { ...auth(), lesson: LES, ...o });
  /* 一件一件存；網路不通就等一下再試 */
  async function flush() {
    if (busy || w !== "s") return; busy = true; clearTimeout(tm);
    while (Q.length) {
      const x = Q[0], r = await call("/c/put", { item: x.i, v: x.v });
      if (!r.ok) { if (kicked(r)) return; if (r.err === "net" || r.err === undefined) { tm = setTimeout(flush, 2e4); break; } Q.shift(); keep(); continue; }
      Q.shift(); keep(); if (r.coin?.length) { N.left = N.left == null ? null : N.left + r.coin.reduce((a, c) => a + c.n, 0); gotCoin(r); }
    }
    busy = false; keep();
  }
  addEventListener("online", flush);
  N.put = (i, v = {}) => { if (w !== "s") return; Q = Q.filter(x => x.i !== i); Q.push({ i, v: { at: Date.now(), ...v } }); keep(); flush(); };
  N.waiting = () => Q.length;
  /* 打開時：先補存，再把雲端的拿回來 */
  N.load = async () => {
    if (w === "t") { const r = await call("/t/c/get"); if (r.ok) N.mv = r.L.mv || null; else kicked(r); return r; }
    if (w !== "s") return { ok: true }; await flush(); const r = await call("/c/get"); if (!r.ok) { kicked(r); return r; }
    Object.assign(N, { open: r.open || 0, W: r.w, got: r.got, mv: r.L.mv || null, left: r.purse.left }); if (r.coin?.length) gotCoin(r); else purse(r.purse.left); takeR(await call("/r/get")); return r;
  };
  const takeR = r => { if (r.ok) { N.rd = Object.fromEntries(r.list.map(x => [x.n, x])); N.rgot = r.got; N.set = r.set.g; } };
  /* 寫一寫：要等老師收到才算，不先留著補存 */
  N.write = async (i, t) => { const r = await call("/c/put", { item: i, v: { t } }); if (r.ok) { N.W[i] = { ...(N.W[i] || {}), v: { t }, need: 1 }; if (r.coin?.length) gotCoin(r); } else kicked(r); return r; };
  N.draft = (i, t) => w === "s" ? call("/c/draft", { item: i, v: { t } }) : 0;
  N.seen = i => w === "s" && call("/c/seen", { item: i });
  /* 朗讀 */
  const b64 = b => new Promise((y, n) => { const f = new FileReader(); f.onload = () => y(f.result.slice(f.result.indexOf(",") + 1)); f.onerror = n; f.readAsDataURL(b); });
  N.read = async (n, b, sec) => { let r; try { r = await call("/r/put", { n, mime: b.type || "audio/mp4", sec, b: await b64(b) }); } catch (e) { r = { ok: false, err: "net" }; } if (r.ok) takeR(r); else kicked(r); return r; };
  N.voice = async n => { const x = N.rd?.[n]; if (!x?.has) return null; const r = await api("/r/aud", { ...auth(), id: x.id }, true); return r.text ? URL.createObjectURL(new Blob([Uint8Array.from(atob(r.text), c => c.charCodeAt(0))], { type: x.mime })) : null; };
  N.readSeen = () => w === "s" && call("/r/seen");
  N.err = errText;
  /* 老師：班級名單、開放、搶答紀錄 */
  N.roster = async () => { if (w !== "t") return null; const r = await api("/t/all", auth()); if (!r.ok) { kicked(r); return null; } return r.cls.filter(c => c.id !== r.extc).map(c => ({ id: c.id, name: c.name, kids: r.stu.filter(s => s.cls === c.id && s.active && !s.role && !s.ext).map(s => s.name) })).filter(c => c.kids.length); };
  N.duel = (cls, n, v) => w === "t" ? api("/t/x/put", { ...auth(), cls, n, v }) : { ok: false };
  return N;
})();
