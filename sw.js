/* 上鎖的影片：網頁播到哪裡，就拿哪一小塊來解開。只管 v/ 底下的影片，其他檔案照舊。
   直接在網址列打影片的網址不會播。
   網址有 r=1 的影片放在 R2（小程式 play-film），離得比較遠，所以一次先拿後面四塊。 */
const FAR = "https://play-film.chaodilemma.workers.dev/", CH = 524288, KEYS = new Map(), MEM = new Map(), dec = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), m = u.href.startsWith(self.registration.scope + "v/") && u.pathname.match(/\/v\/([\w-]+)\.mp4$/); if (!m) return;
  if (e.request.mode === "navigate" || /^(document|iframe|embed|object)$/.test(e.request.destination)) return e.respondWith(new Response("", { status: 404 }));
  e.respondWith(serve(e.request, m[1], u.searchParams).catch(() => new Response("", { status: 503 })));
});
const keyOf = q => KEYS.get(q) || KEYS.set(q, crypto.subtle.importKey("raw", dec(q), "AES-GCM", false, ["decrypt"])).get(q);
/* 一邊拿一邊告訴網頁：第 i 塊拿到幾個位元組、一共幾個 */
async function tell(m) { try { (await self.clients.matchAll({ type: "window" })).forEach(c => c.postMessage(m)); } catch (e) { } }
async function pull(r, f, i, all) {
  if (!r.body?.getReader || r.status === 200) return new Uint8Array(await r.arrayBuffer()); const B = new Uint8Array(all), rd = r.body.getReader(); let p = 0, at = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; if (p + value.length > all) throw "size"; B.set(value, p); p += value.length; if (Date.now() - at > 150) { at = Date.now(); tell({ dl: f, i, got: p, all }); } }
  if (p < all) throw "short"; tell({ dl: f, i, got: all, all }); return B;
}
async function load(f, q, i, n, far) {
  const a = i * (CH + 16), b = Math.min(a + CH + 16, n + Math.ceil(n / CH) * 16) - 1, iv = new Uint8Array(12); new DataView(iv.buffer).setUint32(8, i); let er;
  for (let t = 0; t < 3; t++) try {
    const r = await fetch(`${far ? FAR : self.registration.scope + "v/"}${f}.x`, { headers: { Range: `bytes=${a}-${b}` } }); if (!r.ok) throw r.status; let d = await pull(r, f, i, b - a + 1); if (r.status === 200) d = d.slice(a, b + 1);
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyOf(q), d));
  } catch (x) { er = x; await new Promise(y => setTimeout(y, 400 * (t + 1))); }
  throw er;
}
/* 同一塊只拿一次，最多留二十塊（10 MB） */
function chunk(f, q, i, n, far) { const k = f + i; let p = MEM.get(k); if (p) { MEM.delete(k); MEM.set(k, p); return p; } p = load(f, q, i, n, far); p.catch(() => MEM.delete(k)); MEM.set(k, p); while (MEM.size > 20) MEM.delete(MEM.keys().next().value); return p; }
async function serve(req, f, P) {
  const n = +P.get("n"), q = P.get("q"), far = P.get("r") === "1", m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || ""); let s = 0, e = n - 1;
  if (m) { if (m[1]) { s = +m[1]; if (m[2]) e = Math.min(+m[2], n - 1); } else if (m[2]) s = Math.max(0, n - +m[2]); } if (s > e) return new Response("", { status: 416, headers: { "Content-Range": `bytes */${n}` } });
  const head = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": String(e - s + 1), "Cache-Control": "no-store", ...(m ? { "Content-Range": `bytes ${s}-${e}/${n}` } : {}) }, cut = (c, i) => c.subarray(Math.max(0, s - i * CH), Math.min(CH, e + 1 - i * CH)); let i = Math.floor(s / CH); const z = Math.floor(e / CH), ahead = () => { for (let j = 1; j <= (far ? 4 : 1) && i + j <= z; j++) chunk(f, q, i + j, n, far).catch(() => { }); }; if (far) ahead(); const one = cut(await chunk(f, q, i, n, far), i);
  if (i === z) return new Response(one, { status: m ? 206 : 200, headers: head }); let first = one;
  return new Response(new ReadableStream({ async pull(c) { try { c.enqueue(new Uint8Array(first || cut(await chunk(f, q, i, n, far), i))); first = null; if (++i > z) c.close(); else ahead(); } catch (x) { c.error(x); } } }, { highWaterMark: 1 }), { status: m ? 206 : 200, headers: head });
}
