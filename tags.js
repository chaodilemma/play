/* 門口的圖：標籤貼在東西上，點一下唸英文；試玩是聽英文、在圖裡找東西。不用登入，也不留紀錄 */
{
  /* 位置是原圖 1760×990 的座標；s＝手機上太擠，不放 */
  const T = [["舟", "boat", 612, 300, -4, "舟，就是船。"], ["鶴", "crane", 1046, 92, 4, "鶴，脖子和腳都很長。"], ["書", "book", 806, 486, -5, "古時候的書，寫在竹片上。"], ["魚", "fish", 1030, 516, 4, "魚，在水裡游。", 1], ["果", "fruit", 1262, 312, 4, "果，就是果子。"], ["木", "tree", 1172, 640, 3, "木，就是樹。"]];
  const P = $("#pic"), B = T.map(([a, e, , , r], i) => { P.insertAdjacentHTML("beforeend", `<button class="tg" data-i="${i}" style="--r:${r}deg" lang="en" aria-label="${a}，${e}"><b lang="zh-Hant">${a}</b><i>${e}</i></button>`); return P.lastElementChild; });
  P.insertAdjacentHTML("beforeend", '<div class="tgs" role="status" hidden></div>'); const box = $(".tgs", P), show = h => { box.hidden = !h; box.innerHTML = h ? h.replace(/^(.*?)(<div|$)/s, "<span>$1</span>$2") : ""; };
  /* 跟 background: 56% 50% / cover 用一樣的算法，圖怎麼裁，標籤就跟到哪裡 */
  const lay = () => { const W = P.clientWidth, H = P.clientHeight, s = Math.max(W / 1760, H / 990), x0 = (W - 1760 * s) * .56, y0 = (H - 990 * s) * .5, z = Math.max(13, Math.min(21, 1760 * s * .0155)); B.forEach((b, i) => { const [, , x, y, , , sm] = T[i], X = x0 + x * s, Y = y0 + y * s;  b.style.top = Math.max(z * 1.1, Y) + "px"; b.style.setProperty("--z", z + "px"); b.hidden = sm && W < 520 || X < 30 || X > W - 30; b.style.display = b.hidden ? "none" : ""; const w = b.offsetWidth / 2 + 8; b.style.left = Math.max(w, Math.min(W - w, X)) + "px"; }); };
  lay(); new ResizeObserver(lay).observe(P);
  /* 發音用錄好的檔案（a/en_*.mp3），不靠瀏覽器的聲音；檔案放不出來才退回去用 */
  const A = Object.fromEntries(T.map(t => { const a = new Audio(`a/en_${t[1]}.mp3`); a.preload = "auto"; return [t[1], a]; })), robot = t => { try { const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .85; speechSynthesis.speak(u); } catch (e) { } };
  let quiet = () => { }; const say1 = t => { quiet(); for (const k in A) A[k].pause(); const a = A[t]; a.currentTime = 0; a.play().catch(e => e?.name !== "AbortError" && robot(t)); };
  let Q = null, k = 0, n = 0, miss = 0, lock = 0, tm = 0; const live = () => B.map((b, i) => i).filter(i => !B[i].hidden);
  const off = () => { Q = null; P.classList.remove("hunt"); B.forEach(b => b.classList.remove("ok", "on", "no")); show(""); };
  const ask = () => { lock = 0; miss = 0; if (k === n) { P.classList.remove("hunt"); show(`${n} 個都找到了！${who() ? "" : "登入以後，還有拼字和考卷，也有英文故事可以聽、可以跟著唸。"}<div class="btns">${who() ? '<a class="b lamp s" href="home.html#words">去英文閱讀</a>' : '<button class="b lamp s" data-q="in">去登入</button>'}<button class="b wh s" data-q="re">再玩一次</button><button class="b wh s" data-q="off">收起來</button></div>`); Q = null; return; } const e = T[Q[k]][1]; show(`聽到的是哪一個？在圖裡點一點。${k} ／ ${n}<div class="btns"><button class="b lamp s" data-q="say">再聽一次</button><button class="b wh s" data-q="off">不玩了</button></div>`); say1(e); };
  const play = () => { off(); Q = live().sort(() => Math.random() - .5); n = Q.length; k = 0; P.classList.add("hunt"); P.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); setTimeout(ask, 500); };
  P.addEventListener("click", ev => {
    const q = ev.target.closest("[data-q]")?.dataset.q; if (q) return q === "say" ? say1(T[Q[k]][1]) : q === "off" ? off() : q === "re" ? play() : (off(), $("#f input").focus());
    const b = ev.target.closest(".tg"); if (!b) return; const i = +b.dataset.i, [a, e, , , , m] = T[i];
    if (!Q) { B.forEach(x => x.classList.toggle("on", x === b)); say1(e); show(`${m}英文是 <span class="en">${e}</span>。`); clearTimeout(tm); tm = setTimeout(() => { if (!Q) { b.classList.remove("on"); show(""); } }, 4500); return; }
    if (lock || b.classList.contains("ok")) return; if (i === Q[k]) { lock = 1; b.classList.add("ok"); show(`找到了！${m}英文是 <span class="en">${e}</span>。`); say1(e); k++; setTimeout(() => Q && ask(), 1900); } else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); say1(T[Q[k]][1]); if (++miss >= 2) B[Q[k]].classList.add("on"), setTimeout(() => B.forEach(x => x.classList.remove("on")), 1200); }
  });
  /* 大圖的音樂：預設關著，按了才放；三首輪流，每次從下一首開始。玩單字、看入口動畫、切到別的視窗，都會停 */
  const BG = ["記承天夜遊", "詩篇第一篇", "一盤炒泡麵的誕生"], bg = new Audio(); let gi = (+LS.get("bg") || 0) % 3; bg.preload = "none"; bg.volume = .5;
  P.insertAdjacentHTML("beforeend", '<button class="bgb" aria-pressed="false" aria-label="背景音樂"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500V5.500L19.500 3v12.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6.300" cy="17.700" rx="3" ry="2.400" fill="currentColor"/><ellipse cx="16.800" cy="15.700" rx="3" ry="2.400" fill="currentColor"/></svg><span>音樂</span></button>');
  const gb = $(".bgb", P), hush = () => { bg.pause(); gb.setAttribute("aria-pressed", "false"); $("span", gb).textContent = "音樂"; gb.setAttribute("aria-label", "背景音樂"); }, tune = () => { const name = BG[gi]; bg.src = `a/bgm_${gi + 1}.mp3`; bg.play().then(() => { gb.setAttribute("aria-pressed", "true"); $("span", gb).textContent = name; gb.setAttribute("aria-label", `背景音樂：${name}`); }).catch(hush); gi = (gi + 1) % 3; LS.set("bg", gi); };
  quiet = () => bg.paused || hush();
  gb.onclick = () => bg.paused ? tune() : hush(); bg.onended = tune; bg.onerror = hush; document.addEventListener("visibilitychange", () => document.hidden && !bg.paused && hush());
  /* 三張入口卡和下面的卡片：登入過的人直接進到首頁那一區；沒登入的，卡上註明要不要登入 */
  const two = () => { $("#d1").href = who() ? "home.html#new" : "daily.html"; $("#en3").href = $("#d2").href = who() ? "home.html#words" : "#pic"; $("#d2t").textContent = who() ? "聽、唸、拼字，也讀英文故事" : "先試玩：聽英文，在圖裡找東西"; }; two(); addEventListener("pageshow", two); addEventListener("storage", two);
  ["免登入", "登入以後玩", "單字免登入"].forEach((s, i) => { $(`#en${i + 1} i`).textContent = s; });
  /* 按了入口卡，先演一小段再進去；看過一次以後只演後半段。文言聖經要登入，沒登入的停在樹下；英文沒登入的，演完退回大圖開始玩 */
  const EN = { 1: "#en1", 2: "#en2", 3: "#en3" }, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const STAY = `<h2>這一篇登入以後玩</h2><p>〈詩篇第一篇〉有六個小遊戲，還能聽朗讀和歌。</p><div class="btns"><a class="b lamp" href="${toLogin("lesson.html?id=ps001")}">登入</a><a class="b wh" href="lesson.html?id=dp008">先讀免登入的〈記承天夜遊〉</a></div><button type="button">回首頁</button>`;
  /* 首頁都排好以後，趁空檔一張一張先把動畫的圖拿好；省流量模式不先拿 */
  if (!still && !navigator.connection?.saveData) addEventListener("load", () => setTimeout(async () => { for (const k in EN) await ENT.ready(k); }, 600));
  for (const k in EN) { const a = $(EN[k]), pre = () => ENT.ready(k); a.addEventListener("pointerenter", pre, { once: true }); a.addEventListener("touchstart", pre, { once: true, passive: true });
    a.addEventListener("click", e => { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; const back = k === "3" && !who(), stay = k === "2" && !who() && STAY; if (still) { if (back) { e.preventDefault(); clearTimeout(tm); play(); } return; }
      e.preventDefault(); clearTimeout(tm); if (back) { off(); scrollTo(0, 0); } quiet(); ENT.go(k, seen => { if (seen) LS.set("ent" + k, "1"); if (back) play(); else if (!stay || !seen) location.href = a.href; }, { short: !!LS.get("ent" + k), stay, back }); }); }
  $("#d2").onclick = e => { if (who()) return; e.preventDefault(); clearTimeout(tm); play(); };
}
