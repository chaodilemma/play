/* 樹：畫法、葉子存哪裡、自己錄的聲音。登入的學生存到自己的帳號；沒登入的存在這台裝置 */
const DAY3 = 3, cnN = "一二三四五六七八九十", tw = t => Math.floor((t + 288e5) / 864e5), md = t => { const d = new Date(t + 288e5); return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`; };
const Tree = {
  id: "", D: {}, A: {}, G: {}, Z: 0, M: {}, X: {}, N: 6, fine: null, base: 40, wall: null, local: true,      // D 每一節玩過沒有、A 每一題的回答（"節-題"）、G 闖過三關的紀錄、Z 走完星光大道的時間、M 每一節闖關連錯幾次、X 看完故事和生活實驗（只有一篇一段的文章才有）、N 一篇有幾節、fine 扣金幣的規則、wall 班上的樹
  async load(id) {
    this.id = id; this.D = {}; this.A = {}; this.G = {}; this.Z = 0; this.M = {}; this.X = {}; this.fine = null; this.wall = null; this.local = who() !== "s"; if (who() === "t") return;
    if (this.local) { try { const o = JSON.parse(LS.get("tree-" + id) || "{}") || {}; if (o.D) { this.D = o.D; this.A = o.A || {}; this.G = o.G || {}; this.Z = o.Z || 0; this.X = o.X || {}; } else this.D = o; } catch (e) { } return; }
    const r = await api("/c/get", { ...auth(), lesson: id }); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other");
    if (r.ok) { gotCoin(r); this.fine = r.fine || null; { const s = r.L.secs.find(s => s.items.some(i => i.id === "gt1")), i = s?.items.find(i => i.id === "gt1"); this.base = s?.coin?.[i.st] || 40; } for (const k in r.w) { const v = r.w[k].v; if (!v) { if (/^gt\d+$/.test(k)) this.M[k.slice(2)] = r.w[k].d?.miss || 0; continue; } if (/^t\d+$/.test(k)) this.D[k.slice(1)] = v; else if (/^a\d+-\d$/.test(k)) this.A[k.slice(1)] = v; else if (/^gt\d+$/.test(k)) this.G[k.slice(2)] = v; else if (k === "tz") this.Z = v.at || 1; else if (/^(st|lab)1$/.test(k)) this.X[k] = v; } }
  },
  at(n) { return this.D[n] ??= {}; },
  async put(item, v) {
    if (who() === "t") return { ok: true }; if (this.local) { LS.set("tree-" + this.id, JSON.stringify({ D: this.D, A: this.A, G: this.G, Z: this.Z, X: this.X })); return { ok: true }; }
    const r = await api("/c/put", { ...auth(), lesson: this.id, item, v }); if (r.err === "kick" || r.err === "idle") out(r.err === "idle" ? "idle" : "other"); if (r.ok) gotCoin(r); return r;
  },
  save(n) { const x = this.at(n); x.t = "玩過了"; return this.put("t" + n, x); },
  /* 一題的回答；早先「留一句話」寫的，算第五題 */
  ans(n, j) { return this.A[`${n}-${j}`]?.L || (j === 5 ? this.D[n]?.L : null) || []; },
  async say(n, j, l) { const k = `${n}-${j}`, o = this.A[k], L = [...this.ans(n, j), l].slice(-40); this.A[k] = { L, t: L.map(x => `${x.n}：${x.t}`).join("\n") }; const r = await this.put("a" + k, this.A[k]); if (!r.ok) { if (o) this.A[k] = o; else delete this.A[k]; } return r; },
  /* 這個人下一題：答過的跳過，五題都答完就自己出題 */
  next(n, nm, after = 0) { const no = [1, 2, 3, 4, 5].filter(j => !this.ans(n, j).some(l => l.n === nm)); return no.find(j => j > after) || no[0] || 6; },
  verse(n) { return [1, 2, 3, 4, 5, 6].flatMap(j => this.ans(n, j).map(l => ({ ...l, s: +n, j }))); },
  leaves() { return [...new Set([...Object.keys(this.D), ...Object.keys(this.A).map(k => k.split("-")[0])])].flatMap(n => this.verse(n)).sort((a, b) => a.at - b.at); },
  played(n) { return !!this.D[n]?.done; },
  /* 可以走星光大道：過了三關 */
  can(n) { return !!this.G[n]; },
  /* 一節一扇門：前一節拿到星，這一節才打開；玩過的不收回，老師全部打開 */
  open(n) { return who() === "t" || n === 1 || this.played(n) || !!this.G[n] || !!this.star(n - 1); },
  asked(n) { return [1, 2, 3, 4, 5, 6].some(j => this.ans(n, j).length); }, ready(n) { return who() === "t" || !!this.G[n] || (this.played(n) && this.asked(n)); },
  /* 接下來該做哪一步：g 1 玩、3 問一問、4 闖關、5 星光大道；星都有了就沒有 */
  ns() { return Array.from({ length: this.N }, (_, i) => i + 1); },
  todo() { const n = this.ns().find(n => !this.star(n)); return n && { n, g: this.G[n] ? 5 : !this.played(n) ? 1 : !this.asked(n) ? 3 : 4 }; },
  /* 過關獎金還剩幾枚；同一題連錯兩次起，每錯一次少一點 */
  left(n) { return Math.max(this.fine.keep, this.base - this.fine.miss * (this.M[n] || 0)); },
  miss(n) { this.M[n] = (this.M[n] || 0) + 1; api("/c/miss", { ...auth(), lesson: this.id, item: "gt" + n }).then(r => { if (r.ok) this.M[n] = Math.max(this.M[n], r.miss); }); },
  /* 一節一顆星：過了三關，也走過星光大道 */
  star(n) { return this.G[n]?.star || 0; }, stars() { return this.ns().map(n => this.star(n) ? 1 : 0); },
  wait() { const p = this.D[3]?.at; return p ? Math.max(0, DAY3 - (tw(Date.now()) - tw(p))) : null; },
  async getWall(cls) { const r = who() === "s" ? await api("/w/get", { ...auth(), lesson: this.id }) : who() === "t" && cls ? await api("/t/w/get", { ...auth(), lesson: this.id, cls }) : {}; return this.wall = r.ok && r.cls ? r : null; }
};
/* 錄音先放在這台裝置的瀏覽器裡，按了「交給老師」才傳出去；每個帳號各聽各的 */
const Voice = {
  db() { return this.p ??= new Promise((y, n) => { const r = indexedDB.open("pj-voice", 2); r.onupgradeneeded = () => { const d = r.result; if (d.objectStoreNames.contains("v")) d.deleteObjectStore("v"); d.createObjectStore("v"); }; r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); }); },
  async get(k) { try { const d = await this.db(); return await new Promise(y => { const q = d.transaction("v").objectStore("v").get(scope() + "." + k); q.onsuccess = () => y(q.result ? new Blob([q.result.b], { type: q.result.t }) : null); q.onerror = () => y(null); }); } catch (e) { return null; } },
  async put(k, b) { try { const d = await this.db(), a = await b.arrayBuffer(); await new Promise((y, n) => { const q = d.transaction("v", "readwrite"); q.objectStore("v").put({ b: a, t: b.type }, scope() + "." + k); q.oncomplete = y; q.onerror = () => n(q.error); }); LS.set(`sent-${scope()}.${k}`, null); return true; } catch (e) { return false; } },
  can: () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.indexedDB)
};
async function micOn() { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }); const a = Snd.on(), src = a.createMediaStreamSource(s), an = a.createAnalyser(); an.fftSize = 512; src.connect(an); const d = new Float32Array(an.fftSize); return { s, level() { an.getFloatTimeDomainData(d); let v = 0; for (const x of d) v += x * x; return Math.sqrt(v / d.length); }, off() { s.getTracks().forEach(t => t.stop()); src.disconnect(); } }; }
/* 音效用程式合成 */
const Snd = {
  mute: LS.get("mute") === "1",
  on() { if (!this.a) { this.a = new (window.AudioContext || window.webkitAudioContext)(); this.m = this.a.createGain(); this.m.connect(this.a.destination); this.m.gain.value = this.mute ? 0 : 1; const b = this.a.createBuffer(1, this.a.sampleRate * 2, this.a.sampleRate), q = b.getChannelData(0); let v = 0; for (let i = 0; i < q.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; q[i] = v * 3.5; } this.noise = b; } if (this.a.state === "suspended") this.a.resume(); return this.a; },
  set(m) { this.mute = m; LS.set("mute", m ? "1" : null); if (this.m) this.m.gain.value = m ? 0 : 1; },
  wind(v) { if (!this.a) return; if (!this.w) { const s = this.a.createBufferSource(); s.buffer = this.noise; s.loop = true; this.w = this.a.createGain(); this.w.gain.value = 0; s.connect(this.w); this.w.connect(this.m); s.start(); } this.w.gain.value = v; },
  white() { if (this.wh) return this.wh; const b = this.a.createBuffer(1, this.a.sampleRate * 3, this.a.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; return this.wh = b; },
  hit(at, d, v, f = 1200, Q = .7) { const s = this.a.createBufferSource(), g = this.a.createGain(), l = this.a.createBiquadFilter(); s.buffer = this.white(); l.type = "bandpass"; l.frequency.value = f; l.Q.value = Q; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); s.connect(l); l.connect(g); g.connect(this.bus || this.m); s.start(at, Math.random() * 2.5); s.stop(at + d); },
  /* 儀式用：鼓聲滾動、號角、掌聲。stop 會一起停掉 */
  open() { this.on(); this.stop(); this.bus = this.a.createGain(); this.bus.connect(this.m); }, stop() { if (this.bus) { this.bus.disconnect(); this.bus = null; } },
  roll(d) { const n = this.a.currentTime; for (let t = 0; t < d; t += .055) this.hit(n + t, .09, .05 + .3 * (t / d) ** 2, 260 + (Math.round(t / .055) % 2) * 60, .8); this.hit(n + d, 1.1, .5, 3200, .3); },
  horn(N, at = 0) { let t = this.a.currentTime + at; N.forEach(([f, d]) => { [1, 2, 3].forEach(h => { const o = this.a.createOscillator(), g = this.a.createGain(); o.type = h > 1 ? "sine" : "triangle"; o.frequency.value = f * h; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16 / h, t + .03); g.gain.setValueAtTime(.13 / h, t + d * .7); g.gain.exponentialRampToValueAtTime(.0008, t + d * 1.15); o.connect(g); g.connect(this.bus || this.m); o.start(t); o.stop(t + d * 1.2); }); t += d; }); },
  clap(d, v = .12) { const n = this.a.currentTime; for (let i = 0; i < d * 75; i++) { const t = Math.random() * d, k = Math.min(1, t * 2.5) * Math.min(1, (d - t) * .9); this.hit(n + t, .035 + Math.random() * .03, v * k * (.4 + Math.random()), 900 + Math.random() * 1500, 1.1); } },
  tone(f, d = .25, v = .12, t = "sine", to) { if (!this.a) return; const n = this.a.currentTime, o = this.a.createOscillator(), g = this.a.createGain(); o.type = t; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(this.m); o.start(n); o.stop(n + d); },
  puff(d = .3, v = .3) { if (!this.a) return; const n = this.a.currentTime, s = this.a.createBufferSource(), g = this.a.createGain(); s.buffer = this.noise; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); s.connect(g); g.connect(this.m); s.start(n, Math.random()); s.stop(n + d); },
  pop() { this.tone(420, .12, .16, "sine", 760); }, step() { this.puff(.09, .16); }, thud() { this.tone(120, .22, .25, "sine", 60); }, chime() { [659, 784, 988].forEach((f, i) => setTimeout(() => this.tone(f, .7, .09), i * 130)); }
};
const circ = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); }, oval = (c, x, y, a, b, r, f) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = f; c.fill(); };
const star5 = (c, x, y, r, f, a = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = a - 1.571 + i * .6283, R = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } c.closePath(); c.fillStyle = f; c.fill(); };
const STP = [[-62, -232], [0, -300], [62, -232], [-88, -150], [0, -168], [88, -150]];
/* 樹：x,y 是樹根的位置；s＝1 時高約 300。sw 被風吹歪多少；g 長多大；fr 幾顆果子；dry 枯；L 葉子（留下的句子） */
const FR = [[-46, -196], [44, -262], [-2, -170], [66, -150], [-70, -140], [4, -240], [-34, -278], [30, -200]];
const LFP = [[-104, -128], [104, -128], [-88, -214], [88, -216], [-52, -300], [54, -298], [0, -322], [-112, -176], [112, -174], [-22, -118], [24, -116], [0, -210], [-66, -168], [68, -186], [-26, -238], [30, -152], [-90, -104], [92, -104], [-70, -258], [72, -258]];
function drawTree(c, x, y, s, o = {}) {
  const { sw = 0, g = 1, fr = 0, dry = false, L = [], t = 0, a = 1 } = o; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  if (g < .3) { const h = 40 + g * 220; c.strokeStyle = dry ? "#9A8A4E" : "#3C8A4A"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw * .3 + (dry ? 10 : 0), -h * .6, sw + (dry ? 34 : 0), dry ? -h * .55 : -h); c.stroke(); const X = sw + (dry ? 34 : 0), Y = dry ? -h * .55 : -h; [-1, 1].forEach(d => { c.save(); c.translate(X, Y); c.rotate(d * (dry ? 1.9 : .75)); oval(c, 0, -20, 11, 23, 0, "#2F6E3C"); oval(c, 0, -20, 8, 20, 0, dry ? "#C2B062" : "#6CB65E"); c.restore(); }); c.restore(); return; }
  const G = dry ? ["#7E7A3E", "#B3A958"] : ["#357A41", "#57A04B"], k = .55 + g * .45, B = [[-64, -158, 64], [64, -158, 64], [0, -226, 90]].map(([p, q, r]) => [p * k + sw * (-q / 150), q * k - (1 - k) * 60, r * k]);
  c.fillStyle = "#5E3B1E"; c.beginPath(); c.moveTo(-31, 4); c.lineTo(-24 + sw * .6, -132 * k); c.lineTo(24 + sw * .6, -132 * k); c.lineTo(31, 4); c.fill(); c.fillStyle = "#8B5A32"; c.beginPath(); c.moveTo(-26, 2); c.lineTo(-19 + sw * .6, -132 * k); c.lineTo(19 + sw * .6, -132 * k); c.lineTo(26, 2); c.fill();
  B.forEach(b => circ(c, b[0], b[1], b[2] + 5, G[0])); B.forEach(b => circ(c, b[0], b[1], b[2], G[1])); circ(c, B[2][0] - 26 * k, B[2][1] - 30 * k, 26 * k, dry ? "#C2B96C" : "#74B75F");
  for (let i = 0; i < Math.min(fr, FR.length); i++) { const [p, q] = FR[i]; circ(c, p * k + sw * (-q / 150), q * k, 14, "#8E2B14"); circ(c, p * k + sw * (-q / 150), q * k, 12, "#E2532F"); circ(c, p * k + sw * (-q / 150) - 4, q * k - 4, 3.4, "#F7B49C"); }
  L.forEach((l, i) => { const r = Math.floor(i / LFP.length), [p, q] = LFP[i % LFP.length], X = p * k * (1 - r * .16) + sw * (-q / 150), Y = q * k + r * 13, z = l.z ?? 1; c.save(); c.translate(X, Y); c.rotate((i % 2 ? .5 : -.5) + Math.sin(t * 1.6 + i) * .08); c.scale(z * 1.45, z * 1.45); l.bud ? budShape(c) : leafShape(c, ["#F6D35E", "#F4B04A", "#CDE07A", "#F59A7C", "#9ED8C0", "#F2E29A"][(l.s - 1) % 6]); c.restore(); });
  /* 六節六顆星：得到的亮，還沒得到的留一個淡淡的位子 */
  if (o.st) o.st.forEach((on, i, A) => { if (A.length === 1) i = 1; const X = STP[i][0] * k + sw * (-STP[i][1] / 150), Y = STP[i][1] * k; if (on) { circ(c, X, Y, 27, "rgba(255,236,150,.5)"); star5(c, X, Y, 23, "#8A5A00", Math.sin(t * 1.5 + i) * .12); star5(c, X, Y, 18.5, "#FFD83D", Math.sin(t * 1.5 + i) * .12); } else star5(c, X, Y, 15, "rgba(255,255,255,.3)"); });
  if (o.fl) for (let i = 0; i < o.fl; i++) { const [p, q] = LFP[(i * 7 + 3) % LFP.length], X = p * .82 + sw * (-q / 150) + (i % 3 - 1) * 16, Y = q * .94 + (i % 2) * 14; for (let j = 0; j < 5; j++) circ(c, X + Math.cos(j * 1.257 + i) * 9, Y + Math.sin(j * 1.257 + i) * 9, 8, i % 2 ? "#FBD3DE" : "#F7B6C9"); circ(c, X, Y, 5, "#F6C843"); }
  c.restore();
}
function leafShape(c, f) { c.beginPath(); c.moveTo(0, 19); c.quadraticCurveTo(-19, 2, 0, -22); c.quadraticCurveTo(19, 2, 0, 19); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = "#7A5A12"; c.stroke(); c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -10); c.stroke(); }
function budShape(c) { c.strokeStyle = "#2F6E3C"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 6); c.stroke(); oval(c, 0, -4, 9, 13, 0, "#B8607A"); oval(c, 0, -4, 7, 11, 0, "#F0A3B8"); oval(c, -5, 4, 5, 8, .4, "#4F9A4A"); oval(c, 5, 4, 5, 8, -.4, "#4F9A4A"); }
/* 根：從樹底往下長 */
function drawRoots(c, x, y, s, k, P = [[-90, 60, -150, 130], [-40, 90, -70, 165], [8, 90, 18, 170], [60, 80, 120, 140], [90, 40, 190, 70], [120, 50, 235, 40]]) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; [["#6B4522", 5], ["#E8CFA0", 0]].forEach(([f, w]) => { c.strokeStyle = f; P.forEach((r, n) => { const u = Math.max(0, Math.min(1, k * 1.6 - n * .1)); if (!u) return; c.lineWidth = 11 - n * .9 + w; c.beginPath(); for (let q = 0; q <= 18; q++) { const m = q / 18 * u; c.lineTo(2 * (1 - m) * m * r[0] + m * m * r[2], 2 * (1 - m) * m * r[1] * .7 + m * m * r[3]); } c.stroke(); }); }); c.restore(); }
