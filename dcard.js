/* 首頁和大門的「今天的古文」卡片：小畫面直接用那一則的動畫，停在開頭 */
(async () => {
  const H = $("#daily"); if (!H) return; const D = await daily().catch(() => null); if (!D) return; const x = D.at(D.n), done = dyDone(D.today);
  H.hidden = false; H.innerHTML = `<h2>每天一則古文</h2><a class="dyc" href="daily.html"><span class="sc" aria-hidden="true"></span><span class="tx"><span class="sm mut">${mdw(D.today)}</span><b>${esc(x.t)}</b><span class="mut">${x.sun ? "這星期的五則古文" : "選自" + esc(x.src)}</span><span>${done ? "今天完成了，" + D.next : x.sat ? "從六個字裡選兩個，把一句話點亮。" : x.sun ? "答錯過的題目，今天再試一次。" : "一分鐘動畫，再答一題。"}</span><span class="b${done ? " line" : ""}">${done ? x.sat || x.sun ? "再玩一次" : "再看一次" : "打開"}</span></span></a>${D.n ? '<p style="margin-top:12px"><a href="daily.html#old">補看前幾天的</a></p>' : ""}`;
  if (x.sat) return void ($(".dyc .sc").innerHTML = `<img src="${x.img}" alt="" style="width:100%;height:100%;object-fit:cover">`); const p = x.sun ? x.days.at(-1).x : x;
  const add = u => new Promise((f, e) => { const s = document.createElement("script"); s.src = u; s.onload = f; s.onerror = e; document.body.append(s); });
  try { await add("toon.js"); await add(`t/${p.id}.js`); TOON($(".dyc .sc"), p.id)(p.k || .5, 1.2, 0, ""); } catch (e) { }
})();
