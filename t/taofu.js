TOON.add("taofu", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, face, man, HAT, coin, cloud, note, table, hills, arc } = K;
  const wallRow = (y, o) => Array.from({ length: 18 }, (_, i) => `M${i * 100 - o} ${y}v44`).join("");
  const god = (id, robe, trim) => g(id, R(-88, -150, 176, 300, "#F2D9A0", 4, S(5)) + R(-78, -140, 156, 280, "#D94F32", 2) + g(id + "G", P("M-58 138C-66 40 -56 -10 -30 -26H30C56 -10 66 40 58 138Z", robe, S(5)) + P("M-30 -24L0 30L30 -24", "#F6E7C0", S(4)) + P("M-60 60Q0 84 60 60", "none", S(10, trim)) + P("M-24 78h48v50h-48z", trim, S(4)) + g(id + "S", P("M0 -10C-30 14 -34 50 -18 74L14 66C14 40 16 10 10 -8Z", robe, S(5)) + O(-3, 80, 13, 12, "#F0C39A", S(4))) + g(id + "H", O(0, 0, 42, 42, "#F0C39A", S(5)) + P("M-40 8C-44 60 -16 78 0 92C16 78 44 60 40 8C22 30 -22 30 -40 8Z", "#3A3330", S(4)) + g("", face(id + "f", 42, { my: .6, brow: 8, mouth: "#E88A6E" })) + P("M-48 -14Q-46 -66 0 -72Q46 -66 48 -14Q0 -36 -48 -14Z", trim, S(5)) + P("M0 -70V-104", "none", S(6)) + O(0, -108, 13, 13, "#C93B2B", S(4)) + P("M-48 -16l-16 22M48 -16l16 22", "none", S(7, trim)))));
  return {
    off: 298, cue: [[1.05, "rattle"], [3.16, "thud"], [3.32, "thud"], [3.48, "thud"], [3.64, "thud"], [4.1, "rattle"], [4.45, "rattle"], [4.8, "rattle"], [5.15, "pop"]],
    svg: () => R(0, 0, 1600, 900, "#8FA7B0") + R(0, 0, 1600, 130, "#5A7280") + P(Array.from({ length: 33 }, (_, i) => `M${i * 50} 0v86a25 22 0 0 0 50 0v-86`).join(""), "#3F5562", S(4, "#2B3C47")) + P([176, 264, 352, 440, 528, 616, 704].map((y, i) => `M0 ${y}h1600` + wallRow(y, i % 2 ? 50 : 0)).join(""), "none", `stroke="#7B949E" stroke-width="4"`) +
      R(500, 140, 600, 640, "#7E2F22", 6, S(8)) + R(546, 208, 508, 560, "#C8402B", 0, S(6)) + P("M800 208V768", "none", S(6)) + P(Array.from({ length: 5 }, (_, r) => [570, 1030].map(x => `M${x} ${250 + r * 116}h.1`).join("")).join(""), "none", S(20, "#E9B949")) + O(772, 500, 13, 18, "#E9B949", S(4)) + O(828, 500, 13, 18, "#E9B949", S(4)) +
      g("plq", R(-120, -44, 240, 88, "#2A2F45", 8, S(6)) + R(-108, -33, 216, 66, "none", 4, `stroke="#E9B949" stroke-width="4"`) + `<text id="mon" x="0" y="17" font-size="46" fill="#F6DE9C" text-anchor="middle" font-family="KaiFix,LXGW WenKai TC,DFKai-SB,BiauKai,serif" font-weight="700">正月</text>`, 'transform="translate(800 118)"') +
      god("g2", "#4B7A5A", "#E9B949") + god("g1", "#38639A", "#E9B949") +
      R(0, 768, 1600, 140, "#B89468") + P("M0 768h1600", "none", S(7)) +
      g("snow", Array.from({ length: 26 }, (_, i) => `<circle r="${4 + i % 4 * 2}" fill="#fff" opacity=".9"/>`).join("")) +
      `<clipPath id="gd"><path d="M0 0H1600V790Q1160 806 0 790Z"/></clipPath>` +
      g("", g("tb", P("M-74 -330Q0 -376 74 -330V60H-74Z", "#C98554", S(7)) + P("M-52 -318V50M52 -322V50M-20 -100Q-6 -40 -22 40M24 -90Q12 -20 26 40", "none", S(3, "#9A5E34")) + O(-44, -214, 14, 9, "#E8603C", 'opacity=".55"') + O(44, -214, 14, 9, "#E8603C", 'opacity=".55"') + g("tbF", face("tbf", 66, { brow: 11 }), 'transform="translate(0 -250)"') + P("M-30 -196Q-44 -172 -58 -178M30 -196Q44 -172 58 -178", "none", S(7)) + R(-44, -150, 88, 116, "#D94F32", 3, S(4)) + T(0, -76, 62, "桃", "#FBE6B2")), 'clip-path="url(#gd)"') + g("dirt", P("M-104 24Q-84 -20 -50 -8Q-20 -30 12 -10Q50 -32 70 -6Q98 -10 108 24Z", "#9A7448", S(5))) +
      g("tb2", P("M-62 -300Q0 -340 62 -300V24H-62Z", "#C98554", S(6)) + P("M-42 -286V18M42 -288V18", "none", S(3, "#9A5E34")) + R(-38, -230, 76, 150, "#D94F32", 3, S(4)) + T(0, -132, 62, "符", "#FBE6B2"), 'transform="translate(1182 780)"') +
      g("ai", P("M0 -120V-300", "none", S(6, "#C93B2B")) + g("aiA", P("M0 0Q-50 -8 -84 26Q-50 22 -40 32Q-66 40 -76 62Q-30 48 0 22Z", "#7FA65A", S(5)), 'data-x="-34"') + g("aiB", P("M0 0Q50 -8 84 26Q50 22 40 32Q66 40 76 62Q30 48 0 22Z", "#7FA65A", S(5))) + P("M-20 40Q-60 90 -70 142Q-44 118 -36 126Q-34 150 -30 164Q-10 130 0 122Q10 130 30 164Q34 150 36 126Q44 118 70 142Q60 90 20 40Z", "#6E9A4C", S(5)) + P("M-44 -34Q-52 30 -28 58H28Q52 30 44 -34Z", "#93B96B", S(6)) + P("M-46 26Q0 44 46 26", "none", S(10, "#C93B2B")) + g("aiH", P("M-30 -40Q-74 -72 -66 -112Q-42 -96 -34 -86Q-40 -122 -14 -142Q-6 -112 0 -98Q6 -112 14 -142Q40 -122 34 -86Q42 -96 66 -112Q74 -72 30 -40Z", "#6E9A4C", S(5)) + O(0, 0, 52, 48, "#DCE7A8", S(6)) + O(-32, 14, 10, 7, "#EFA98A", 'opacity=".7"') + O(32, 14, 10, 7, "#EFA98A", 'opacity=".7"') + face("aif", 52), 'data-y="-70"')) +
      g("spat", P("M-40 0l-26 -10M-30 -30l-18 -22M0 -42v-30M30 -30l18 -22M40 0l26 -10", "none", S(9, "#FFE07A"))),
    init(u) { u.M = "正月二月三月四月五月".match(/../g); },
    tick(u, k, t, m, w) {
      const { tr, at, op, look, q } = u, sg = Math.floor(k), p = k - sg, sink = ez((k - 3.05) / .85), mad = sg === 4 ? 1 : 0, up = sg <= 2 ? 1 : 0, Q = mad ? Math.sin(t * 34) : 0;
      const mo = u.M[Math.min(4, Math.floor(cl((k - 3) / .8) * 5))]; if (u.mo !== mo) q("mon").textContent = u.mo = mo; tr("plq", `translate(800 118) scale(${1 + .06 * Math.max(0, Math.sin(cl((k - 3) / .8) * 5 * 6.28))})`);
      const cold = 1 - cl((k - 3) / .4); op("snow", cold); if (cold > 0) [...q("snow").children].forEach((c, i) => { c.setAttribute("cx", (i * 137 + Math.sin(t * .7 + i) * 26 + 1600) % 1600); c.setAttribute("cy", (i * 211 + t * (46 + i % 5 * 12)) % 780); });
      /* 桃符：抬頭罵、陷進土裡、氣得發抖 */
      const tm = w === "桃符" ? m : mad ? Math.abs(Math.sin(t * 11)) * .9 : 0, hop = w === "桃符" ? -Math.abs(Math.sin(t * 7)) * 12 : 0;
      tr("tb", `translate(${418 + Q * 5} ${776 + sink * 150 + hop}) rotate(${(w === "桃符" ? Math.sin(t * 5) * 2.5 : 0) + Q * 1.4})`); look("tbf", 66, .15, k < .1 ? 0 : sg >= 5 ? 0 : -1, sg >= 6 ? -.4 : k < .15 ? 0 : 1, tm, t); tr("tbF", `translate(0 ${-250 - up * 8})`);
      tr("dirt", `translate(418 790) scale(${.7 + sink * .5} ${sink * 1.1 + .001})`);
      /* 艾人：掛在上面晃，低頭回嘴 */
      const sw = Math.sin(t * 1.6) * 4 + (mad ? Math.sin(t * 13) * 7 : 0), am = w === "艾人" ? m : mad ? Math.abs(Math.cos(t * 12)) * .9 : 0, dn = k > 2 ? ez((k - 2) / .6) : 0;
      tr("ai", `translate(418 262) rotate(${sw} 0 -290)`); tr("aiH", `translate(0 -70) rotate(${dn * 7 * Math.sin(t * 2.2)})`); look("aif", 52, .1, mix(-.2, 1, k < .5 ? k * 2 : 1), sg === 3 ? -.9 : mad ? .9 : sg >= 6 ? 0 : -.2, am, t, 1.3);
      const fl = w === "艾人" || mad ? Math.sin(t * 9) * 16 : Math.sin(t * 1.6) * 4; tr("aiA", `translate(-34 -24) rotate(${fl + (sg === 3 ? 18 : 0)})`); tr("aiB", `translate(34 -24) rotate(${-fl - (sg === 3 ? 18 : 0)})`);
      tr("spat", `translate(${520 + Q * 8} 520) scale(${mad ? .8 + Math.abs(Math.sin(t * 8)) * .5 : .001})`);
      /* 門神：先閉著眼裝沒事，後來從畫裡探出頭來勸 */
      const out = ez((k - 5) / .8); for (const [id, x, s] of [["g1", 674, 1], ["g2", 926, -1]]) { const me = id === "g1", o = me ? out : out * .35; tr(id, `translate(${x} 480)`); tr(id + "G", `scale(${1 + o * .13})`); tr(id + "H", `translate(${-o * 20 * s} ${-64 - o * 10}) rotate(${me && sg >= 6 ? Math.sin(t * 2.4) * 6 : 0})`); look(id + "f", 42, mad || out > 0 ? -.9 : .2 * s, mad ? .1 : 0, out > .5 ? -.5 : mad ? .2 : 0, me && w === "門神" ? m : 0, t, me ? 2 : .4); tr(id + "S", `translate(${-44 * s} -10) scale(${s} 1) rotate(${me ? out * 74 + (w === "門神" ? Math.sin(t * 4) * 12 : 0) : 8})`); }
    }
  };
});
