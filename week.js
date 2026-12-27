/* 每日古文的週末：星期六「東坡一句」，星期日「再練一次」 */
const mix = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function WEEK(C) {
  const W = await getJSON("data/week.json"); let ac; const au = new Audio(); au.preload = "auto"; window.AUW = au;
  let pr = 0; const wire = () => { if (!pr) { pr = 1; au.src = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAAA="; au.play().catch(() => { }); } try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch (e) { } }, tone = (f, d = .3, v = .05, at = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
  const U = { ...C, W, au, wire, tone, chime: () => [784, 988, 1319].forEach((f, n) => tone(f, .7, .04, n * .12)), stop: () => { au.pause(); U.run = (U.run || 0) + 1; }, img: '<img src="img/mu1.png" alt="小沐">' };
  return C.X.sun || C.X.id === "zailian" ? SUNDAY(U) : SATURDAY(U);
}
/* 唸一句，字跟著亮。有錄音照每個字的時間，沒有錄音就慢慢亮 */
function sing(U, el, o) {
  U.stop(); const me = U.run, au = U.au, C = $$("i", el), H = C.filter(c => /[\u4e00-\u9fff]/.test(c.textContent)); C.forEach(c => c.className = "");
  const lit = n => { let k = -1; C.forEach(c => { if (H.includes(c)) k++; c.className = k < n ? "l" : k === n ? H.includes(c) ? "n" : "l" : ""; }); };
  return new Promise(done => {
    const fin = () => { if (me !== U.run) return; au.pause(); C.forEach(c => c.className = "l"); done(); }, slowly = () => { const t0 = performance.now(), f = () => { if (me !== U.run) return; const n = Math.floor((performance.now() - t0) / 330); if (n >= H.length + 1) return fin(); lit(n); requestAnimationFrame(f); }; f(); };
    if (!o) return slowly(); let bad = false; const no = () => { if (!bad && me === U.run) { bad = true; slowly(); } };
    const t = Date.now(), a = o.a ?? 0, f = () => { if (me !== U.run || bad) return; const x = au.currentTime; if (au.ended || o.b && x >= o.b) return fin(); if (Date.now() - t > 9e3 && x <= a) return no(); lit(x < a ? -1 : o.tm ? o.tm.filter(z => z <= x + .03).length - 1 : 0); requestAnimationFrame(f); };
    au.onerror = no; au.src = o.f; const go = () => { if (me !== U.run) return; if (a) au.currentTime = a; au.play().catch(no); f(); }; if (a) { au.onloadedmetadata = go; au.load(); } else go();
  });
}
/* ── 星期六：六個字選兩個，把一句話點亮 ── */
function SATURDAY(U) {
  const { X, W, main } = U, D = W.sat[X.id], T = mix([...D.t]), put = [null, null], ok = [false, false]; let miss = 0, end = false;
  main.innerHTML = `<section class="w dp wk6"><div class="dt"><h1>東坡一句</h1><span class="mut">${U.dd ? mdw(U.dd) + "，" : ""}選自${esc(D.n)}</span></div>
<div class="tn"><div class="sc dk"><img src="${D.img}" alt=""></div><div class="cp"><div><p class="sq"></p></div></div><div class="ti" role="group" aria-label="六個字">${T.map(t => `<button data-t="${t}">${t}</button>`).join("")}</div><div class="cp bb mu" aria-live="polite">${U.img}<div><p>${esc(D.cl)}<br><small>選兩個字，把這一句點亮。</small></p></div></div></div><div id="af"></div></section>${U.old}`;
  const S = $(".sq"), say = (t, s = "") => $(".mu p").innerHTML = esc(t) + (s ? `<br><small>${esc(s)}</small>` : ""), sc = $(".sc");
  const draw = () => { S.innerHTML = [...D.x].map((c, i) => { const k = D.ix.indexOf(i); return k < 0 ? `<i>${esc(c)}</i>` : `<button class="bk${ok[k] ? " ok" : ""}" data-k="${k}" ${ok[k] ? "disabled" : ""} aria-label="第${k + 1}個空格${put[k] ? "，" + put[k] : ""}">${put[k] || ""}</button>`; }).join("").replace(/(<(i|button)[^>]*>[^<]*<\/\2>)(<i>[，。？、！]<\/i>)/g, '<span class="kp">$1$3</span>'); $$("[data-t]").forEach(b => b.disabled = end || put.includes(b.dataset.t)); $$("[data-k]").forEach(b => b.onclick = () => { put[b.dataset.k] = null; draw(); }); };
  $$("[data-t]").forEach(b => b.onclick = () => { U.wire(); const k = put.indexOf(null); if (k < 0 || end) return; put[k] = b.dataset.t; U.tone(520 + k * 130, .18); draw(); if (!put.includes(null)) check(); }); draw();
  function check() {
    const g = D.ix.map(i => D.x[i]), bad = []; g.forEach((c, k) => { if (put[k] === c) ok[k] = true; else bad.push(put[k]); }); sc.style.setProperty("--lt", ok.filter(Boolean).length); if (!bad.length) return lit();
    miss++; const sw = bad.filter(c => g.includes(c)); say(sw.length ? `「${sw[0]}」就在這一句裡，換一格放放看。` : bad.map(c => D.why[c]).join(""), bad.length === 2 && !sw.length ? "兩格都再選一次。" : sw.length === 2 ? "兩個字都對，位置換過來。" : "另一格已經亮了，這一格再選一次。"); g.forEach((c, k) => { if (!ok[k]) put[k] = null; }); S.classList.remove("no"); void S.offsetWidth; S.classList.add("no"); draw();
  }
  async function lit() {
    end = true; draw(); sc.classList.remove("dk"); U.chime(); $(".ti").innerHTML = '<button class="b line" data-r>再聽一次</button>'; $(".ti").classList.add("dn"); S.innerHTML = [...D.x].map((c, i) => `<i${D.ix.includes(i) ? ' data-g' : ""}>${esc(c)}</i>`).join("").replace(/(<i[^>]*>[^<]*<\/i>)(<i>[，。？、！]<\/i>)/g, '<span class="kp">$1$2</span>'); say("亮了！聽東坡怎麼說。");
    const all = async () => { await new Promise(f => setTimeout(f, 500)); await sing(U, S, D.au || (D.own && { f: `a/${X.id}_w.mp3`, tm: D.own })); say(D.b); if (D.snd) { U.au.src = `a/${X.id}_b.mp3`; U.au.play().catch(() => { }); } }; $("[data-r]").onclick = () => all();
    const [p, n, t] = D.go, q = U.pay(miss, "東坡一句"); await all(); if ($("#af").innerHTML) return;
    $("#af").innerHTML = `<div class="card th6"><h2>${esc(D.q)}</h2><p>${esc(D.s)}</p><p class="mut">想好了，說給家人聽，不用寫下來。</p><div class="btns"><a class="b lamp" href="walk.html?id=${p}&n=${n}&sat=1">玩這一段：${esc(t)}</a><a class="b line" href="lesson.html?id=${p}">${LOCKED(p) ? LOCKI : ""}讀整篇${esc(D.n.length > 7 ? "〈胸有成竹〉" : D.n)}</a></div><p class="mut cn" role="status"></p></div>`; const c = await q; $(".cn").textContent = c;
  }
  window.WKD = { D, T };
}
/* ── 星期日：這星期答錯的換順序再答；沒有答錯的，看畫面找原句 ── */
async function SUNDAY(U) {
  const { X, W, main, Y } = U, ids = (X.days || Y.L.slice(0, 5).map(x => ({ x }))).map(o => o.x.id), from = X.days?.[0]?.d || Y.today; let R = {};
  /* 誰答錯：登入的看帳號裡的紀錄，沒登入的看這台裝置 */
  try { const m = JSON.parse(LS.get("dm-" + scope()) || "{}"); ids.forEach(i => { if (m[i]?.[0] >= from) R[i] = m[i][1] ? 1 : R[i] || 0; }); } catch (e) { }
  if (who() === "s") { const r = await api("/log", auth()); if (r.err === "kick" || r.err === "idle") return out(r.err === "idle" ? "idle" : "other"); if (r.ok) r.hist.filter(h => h.lesson === "daily" && ids.includes(h.item) && day(h.at) >= from).forEach(h => R[h.item] = h.ok === 0 ? 1 : R[h.item] || 0); }
  const N = {}; await Promise.all(ids.map(async i => { [N[i]] = await Promise.all([getJSON(`data/d/${i}.json`), U.js(`t/${i}.js`)]); })); const wrong = ids.filter(i => R[i] === 1), un = ids.filter(i => R[i] == null);
  main.innerHTML = `<section class="w dp wk7"><div class="dt"><h1></h1><span class="mut">${U.dd ? mdw(U.dd) + "，" : ""}這星期的五則古文</span></div><p class="ld"></p><div class="dots" aria-hidden="true"></div><div id="sg"></div></section>${U.old}`;
  const sg = $("#sg"), head = (t, l) => { $("h1", main).textContent = t; $(".ld", main).textContent = l; }, dots = (n, k) => $(".dots").innerHTML = n < 2 ? "" : [...Array(n)].map((_, i) => `<i class="${i < k ? "ok" : i === k ? "n" : ""}"></i>`).join("");
  let raf = 0; const scene = (el, id, K) => { cancelAnimationFrame(raf); const d = TOON(el, id); let last = performance.now(), T = 1.2; const S = { k: K, sp: "", m: 0 }, f = n => { if (!el.isConnected) return; T += slow ? 0 : Math.min(.1, (n - last) / 1e3); last = n; d(S.k, T, S.sp ? Math.abs(Math.sin(T * 9)) * .8 : 0, S.sp); raf = requestAnimationFrame(f); }; f(last); return S; };
  const top = () => { const y = $(".dp").getBoundingClientRect().top; if (y < 0) scrollTo({ top: scrollY + y - 8 }); };
  let paid = false; const finish = async (miss, h, l, bonus) => { U.stop(); cancelAnimationFrame(raf); head(h, l); dots(0); sg.innerHTML = `<div class="card en7">${U.img}<div><p class="cn" role="status"></p>${un.length ? `<h2>這星期還沒讀的</h2><div class="btns">${un.map(i => `<a class="b line" href="daily.html?d=${i}">${esc(N[i].t)}</a>`).join("")}</div>` : ""}<div class="btns">${bonus || ""}</div></div></div>`; const b = $("[data-m]", sg); if (b) b.onclick = () => pics(); top(); U.chime(); if (!paid) { paid = true; $(".cn", sg).textContent = await U.pay(miss, "再練一次"); } else $(".cn", sg).textContent = Y.next; };
  /* 答錯過的 */
  function again() {
    let k = 0, miss = 0; const M = wrong.length;
    const one = () => {
      const D = N[wrong[k]], g = W.pic[D.id], O = mix(D.q.o.map((o, i) => i)); head("再練一次", M > 1 ? `這星期有 ${M} 題，第一次沒有答對。選項換了位置，再試一次。` : "這星期有一題，第一次沒有答對。選項換了位置，再試一次。"); dots(M, k);
      sg.innerHTML = `<div class="ag"><div class="sc"></div><div class="card"><h2>${esc(D.t)}</h2><p class="kai">${D.txt ? esc(D.txt) : D.seg.map(s => esc(s.w === "子蘇" ? s.x : `「${s.x}」`)).join("")}</p><p><a href="daily.html?d=${D.id}">再看一次動畫</a></p></div></div><div class="card dq"><h2>${esc(D.q.q)}</h2><div class="op">${O.map((o, j) => `<div><button data-o="${o}"><b>${"甲乙丙丁"[j]}</b><span>${esc(D.q.o[o])}</span></button></div>`).join("")}</div><p class="msg" role="status"></p><div class="btns"></div></div>`; scene($(".sc", sg), D.id, g.s + g.k); let m = 0;
      const why = j => { const d = $(`[data-o="${j}"]`, sg).parentNode; if (!$("p", d)) d.insertAdjacentHTML("beforeend", `<p>${esc(D.q.x[j])}</p>`); return d; };
      $$("[data-o]", sg).forEach(b => b.onclick = () => { U.wire(); const j = +b.dataset.o; if (j !== D.q.a) { m = 1; why(j).className = "x"; b.disabled = true; $(".msg", sg).textContent = "這個不對。看看下面的說明，再選一次。"; return; } O.forEach(n => { const d = why(n); d.className = n === j ? "y" : d.className; $("button", d).disabled = true; }); miss += m; U.chime(); $(".msg", sg).textContent = m ? "找到了！" : "這次一下子就答對了！"; $(".dq .btns", sg).innerHTML = `<button class="b lamp">${k + 1 < M ? "下一題" : "做完了"}</button>`; $(".dq .btns button", sg).onclick = () => ++k < M ? (one(), top()) : finish(miss, "練完了", M > 1 ? `${M} 題都重新想過一次。` : "這一題重新想過一次。", '<button class="b lamp" data-m>還想玩，看畫面找原句</button>'); $(".dq .btns", sg).scrollIntoView({ block: "nearest" }); });
    }; one();
  }
  /* 看畫面找原句：三句裡面選一句；選對了，畫面接著演，把那一句唸出來 */
  function pics() {
    const Q = mix(ids); let k = 0, miss = 0;
    const one = () => {
      const id = Q[k], D = N[id], g = W.pic[id], sp = D.seg[g.s].w, O = mix([id, ...mix(ids.filter(i => i !== id)).slice(0, 2)]); head("看畫面，找原句", un.length === 5 ? "這星期的五則還沒讀也沒關係，看著圖猜一猜，猜完就知道意思。" : wrong.length ? "這幾句，這星期都讀過。" : un.length ? "看看畫面，找出演的是哪一句。" : "這星期每一題都一次答對，今天換一種玩法。"); dots(Q.length, k); U.stop();
      sg.innerHTML = `<div class="pq"><div class="tn"><div class="sc"></div></div><div class="card dq pc"><h2>這個畫面，演的是哪一句？</h2><div class="op">${O.map(i => `<div><button data-i="${i}"><span class="kai">${[...W.pic[i].x].map(c => `<i>${esc(c)}</i>`).join("")}</span></button></div>`).join("")}</div><p class="msg" role="status"></p><div class="btns"></div></div></div>`; const S = scene($(".sc", sg), id, g.s + g.k); let m = 0;
      const mean = i => { const d = $(`[data-i="${i}"]`, sg).parentNode; d.insertAdjacentHTML("beforeend", `<p>意思是：${esc(W.pic[i].b)}</p>`); return d; };
      $$("[data-i]", sg).forEach(b => b.onclick = async () => {
        U.wire(); const i = b.dataset.i; if (i !== id) { m = 1; b.disabled = true; mean(i).className = "x"; $(".msg", sg).textContent = "看看這一句的意思，和畫面對一對，再選一次。"; return; }
        miss += m; mean(i).className = "y"; $$("[data-i]", sg).forEach(x => x.disabled = true); $(".msg", sg).textContent = `找到了，這是〈${D.t}〉。`; U.chime(); $(".btns", sg).innerHTML = `<button class="b lamp">${k + 1 < Q.length ? "下一張" : "做完了"}</button>`; $(".btns button", sg).onclick = () => ++k < Q.length ? (one(), top()) : finish(miss, "五張都找到了", "這星期的古文，你連畫面都認得。");
        await new Promise(f => setTimeout(f, 450)); if (!b.isConnected) return; S.sp = sp === "子蘇" ? "" : sp; const t0 = performance.now(), L = D.snd ? { f: `a/${id}_w${g.s}.mp3`, tm: D.seg[g.s].tm } : null, ru = () => { if (!b.isConnected) return; const a = U.au, p = L && a.duration ? a.currentTime / a.duration : Math.min(1, (performance.now() - t0) / 4e3); S.k = g.s + Math.max(g.k, Math.min(.98, p)); if (p < 1 && !(L && a.ended)) requestAnimationFrame(ru); }; ru(); await sing(U, b, L); S.sp = "";
      });
    }; one(); top();
  }
  wrong.length ? again() : pics(); window.WKD = { N, W, wrong, un };
}
