/* 樹：畫法、葉子存哪裡、自己錄的聲音。登入的學生存到自己的帳號；沒登入的存在這台裝置 */
const DAY3 = 3, cnN = "一二三四五六七八九十", tw = t => Math.floor((t + 288e5) / 864e5), md = t => { const d = new Date(t + 288e5); return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`; };
const Tree = {
  id: "", D: {}, local: true,
  async load(id) {
    this.id = id; this.D = {}; this.local = who() !== "s"; if (who() === "t") return this.D;
    if (this.local) { try { this.D = JSON.parse(LS.get("tree-" + id) || "{}") || {}; } catch (e) { } return this.D; }
    const r = await api("/c/get", { ...auth(), lesson: id }); if (r.err === "kick" || r.err === "idle") { out(r.err === "idle" ? "idle" : "other"); return this.D; }
    this.net = r.ok; if (r.ok) { gotCoin(r); for (const k in r.w) if (/^t\d+$/.test(k) && r.w[k].v) this.D[k.slice(1)] = r.w[k].v; } return this.D;
  },
  at(n) { return this.D[n] ??= { L: [] }; },
  async save(n) {
    const x = this.at(n); x.L = (x.L || []).slice(-40); x.t = x.L.map(l => `${l.n}：${l.t}`).join("\n") || "玩過了，還沒留下句子。";
    if (who() === "t") return { ok: true }; if (this.local) { LS.set("tree-" + this.id, JSON.stringify(this.D)); return { ok: true }; }
    const r = await api("/c/put", { ...auth(), lesson: this.id, item: "t" + n, v: x }); if (r.err === "kick" || r.err === "idle") out(r.err === "idle" ? "idle" : "other"); return r;
  },
  leaves() { return Object.entries(this.D).flatMap(([n, x]) => (x.L || []).map(l => ({ ...l, s: +n }))).sort((a, b) => a.at - b.at); },
  played(n) { return !!this.D[n]?.done; },
  /* 種下去第三天才結果 */
  wait() { const p = this.D[3]?.at; return p ? Math.max(0, DAY3 - (tw(Date.now()) - tw(p))) : null; }
};
/* 錄音只放在這台裝置的瀏覽器裡，不上傳；每個帳號各聽各的 */
const Voice = {
  db() { return this.p ??= new Promise((y, n) => { const r = indexedDB.open("pj-voice", 2); r.onupgradeneeded = () => { const d = r.result; if (d.objectStoreNames.contains("v")) d.deleteObjectStore("v"); d.createObjectStore("v"); }; r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); }); },
  async get(k) { try { const d = await this.db(); return await new Promise(y => { const q = d.transaction("v").objectStore("v").get(scope() + "." + k); q.onsuccess = () => y(q.result ? new Blob([q.result.b], { type: q.result.t }) : null); q.onerror = () => y(null); }); } catch (e) { return null; } },
  async put(k, b) { try { const d = await this.db(), a = await b.arrayBuffer(); await new Promise((y, n) => { const q = d.transaction("v", "readwrite"); q.objectStore("v").put({ b: a, t: b.type }, scope() + "." + k); q.oncomplete = y; q.onerror = () => n(q.error); }); return true; } catch (e) { return false; } },
  can: () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.indexedDB)
};
async function micOn() { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }); const a = Snd.on(), src = a.createMediaStreamSource(s), an = a.createAnalyser(); an.fftSize = 512; src.connect(an); const d = new Float32Array(an.fftSize); return { s, level() { an.getFloatTimeDomainData(d); let v = 0; for (const x of d) v += x * x; return Math.sqrt(v / d.length); }, off() { s.getTracks().forEach(t => t.stop()); src.disconnect(); } }; }
/* 音效用程式合成 */
const Snd = {
  mute: LS.get("mute") === "1",
  on() { if (!this.a) { this.a = new (window.AudioContext || window.webkitAudioContext)(); this.m = this.a.createGain(); this.m.connect(this.a.destination); this.m.gain.value = this.mute ? 0 : 1; const b = this.a.createBuffer(1, this.a.sampleRate * 2, this.a.sampleRate), q = b.getChannelData(0); let v = 0; for (let i = 0; i < q.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; q[i] = v * 3.5; } this.noise = b; } if (this.a.state === "suspended") this.a.resume(); return this.a; },
  set(m) { this.mute = m; LS.set("mute", m ? "1" : null); if (this.m) this.m.gain.value = m ? 0 : 1; },
  wind(v) { if (!this.a) return; if (!this.w) { const s = this.a.createBufferSource(); s.buffer = this.noise; s.loop = true; this.w = this.a.createGain(); this.w.gain.value = 0; s.connect(this.w); this.w.connect(this.m); s.start(); } this.w.gain.value = v; },
  tone(f, d = .25, v = .12, t = "sine", to) { if (!this.a) return; const n = this.a.currentTime, o = this.a.createOscillator(), g = this.a.createGain(); o.type = t; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(this.m); o.start(n); o.stop(n + d); },
  puff(d = .3, v = .3) { if (!this.a) return; const n = this.a.currentTime, s = this.a.createBufferSource(), g = this.a.createGain(); s.buffer = this.noise; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); s.connect(g); g.connect(this.m); s.start(n, Math.random()); s.stop(n + d); },
  pop() { this.tone(420, .12, .16, "sine", 760); }, step() { this.puff(.09, .16); }, thud() { this.tone(120, .22, .25, "sine", 60); }, chime() { [659, 784, 988].forEach((f, i) => setTimeout(() => this.tone(f, .7, .09), i * 130)); }
};
const circ = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); }, oval = (c, x, y, a, b, r, f) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = f; c.fill(); };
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
  L.forEach((l, i) => { const r = Math.floor(i / LFP.length), [p, q] = LFP[i % LFP.length], X = p * k * (1 - r * .16) + sw * (-q / 150), Y = q * k + r * 13, z = l.z ?? 1; c.save(); c.translate(X, Y); c.rotate((i % 2 ? .5 : -.5) + Math.sin(t * 1.6 + i) * .08); c.scale(z * 1.45, z * 1.45); leafShape(c, ["#F6D35E", "#F4B04A", "#CDE07A", "#F59A7C", "#9ED8C0", "#F2E29A"][(l.s - 1) % 6]); c.restore(); });
  c.restore();
}
function leafShape(c, f) { c.beginPath(); c.moveTo(0, 19); c.quadraticCurveTo(-19, 2, 0, -22); c.quadraticCurveTo(19, 2, 0, 19); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = "#7A5A12"; c.stroke(); c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -10); c.stroke(); }
/* 根：從樹底往下長 */
function drawRoots(c, x, y, s, k, P = [[-90, 60, -150, 130], [-40, 90, -70, 165], [8, 90, 18, 170], [60, 80, 120, 140], [90, 40, 190, 70], [120, 50, 235, 40]]) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; [["#6B4522", 5], ["#E8CFA0", 0]].forEach(([f, w]) => { c.strokeStyle = f; P.forEach((r, n) => { const u = Math.max(0, Math.min(1, k * 1.6 - n * .1)); if (!u) return; c.lineWidth = 11 - n * .9 + w; c.beginPath(); for (let q = 0; q <= 18; q++) { const m = q / 18 * u; c.lineTo(2 * (1 - m) * m * r[0] + m * m * r[2], 2 * (1 - m) * m * r[1] * .7 + m * m * r[3]); } c.stroke(); }); }); c.restore(); }
