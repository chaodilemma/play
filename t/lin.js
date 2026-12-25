TOON.add("lin", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, face, man, HAT, coin, cloud, note, table, hills, arc } = K;
  return {
    off: 330, cue: [[.05, "pop"], [3.03, "pop"], [5.05, "rattle"], [7.31, "pop"], [7.49, "pop"], [7.67, "pop"], [7.87, "pop"], [8.1, "chime"]],
    svg: () => { const D = `stroke-dasharray="4 16"`; return R(0, 0, 1600, 900, "#DDE9E4") + P("M0 560Q160 330 330 470Q470 250 640 470Q820 330 960 500Q1180 270 1330 480Q1470 380 1600 520V900H0Z", "#B5CFC9") + P("M0 640Q260 500 560 620T1100 600T1600 640V900H0Z", "#8FB5A6") + P("M0 764Q400 720 800 752T1600 744V900H0Z", "#D9C48E", S(7)) + P("M120 760q10 -40 26 -4q14 -46 24 2M1420 750q10 -40 26 -4q14 -46 24 2", "#6E9A6C", S(4)) +
      g("tree", P("M1500 760Q1470 560 1512 380", "none", S(30, "#6B4A33")) + O(1500, 330, 130, 84, "#5E8F77", S(6)) + O(1420, 392, 84, 56, "#6FA288", S(6)) + O(1580, 400, 90, 58, "#6FA288", S(6))) +
      g("cloud", P("M-250 60C-330 50 -330 -60 -246 -76C-250 -160 -130 -200 -76 -152C-30 -214 90 -214 122 -150C200 -190 290 -130 262 -60C340 -30 320 70 240 74C200 134 80 140 36 104C-20 150 -150 140 -176 96C-200 110 -240 96 -250 60Z", "#FFFDF4", S(7)) + g("dots", O(-250, 150, 24, 17, "#FFFDF4", S(6)) + O(-300, 196, 14, 10, "#FFFDF4", S(5)))) +
      g("same", T(-138, 40, 150, "麟", "#2F5D6E") + T(0, 26, 96, "＝", INK) + T(138, 40, 150, "麟", "#2F5D6E")) + g("huh", T(0, 44, 180, "？", "#C0563B")) +
      g("bea", P("M-108 -2Q-100 -52 -20 -46Q70 -56 104 -14Q112 30 80 40Q0 58 -76 44Q-110 36 -108 -2Z", "none", S(5, "#A7B6B4") + D + ' id="bg0"') +
        g("p2", P("M98 -10Q150 -16 154 44Q150 62 142 70", "none", S(13, "#5B4334")) + P("M142 60Q122 88 138 112Q146 100 150 114Q168 92 154 62Z", "#5B4334", S(4))) +
        g("p3", [[-78, 26], [-44, 34], [48, 34], [84, 22]].map(([x, y], i) => P(`M${x - 12} ${y}L${x - 8} 108h16L${x + 14} ${y}Z`, "#D39A5C", S(5)) + P(`M${x - 11} 106h22l4 20h-12l-3 -8l-3 8h-12Z`, "#3A2C24", S(4))).join("")) +
        g("p1", P("M-108 -2Q-100 -52 -20 -46Q70 -56 104 -14Q112 30 80 40Q0 58 -76 44Q-110 36 -108 -2Z", "#D9A263", S(6)) + P("M-104 14Q-140 -20 -146 -62L-100 -84Q-92 -50 -66 -36Z", "#D9A263", S(6)) + P("M-94 -96Q-122 -120 -158 -104Q-196 -88 -204 -66Q-196 -46 -164 -52Q-120 -54 -94 -96Z", "#D9A263", S(6)) + P("M-102 -104Q-84 -136 -70 -134Q-72 -104 -92 -92Z", "#D9A263", S(5)) + O(-142, -86, 8, 9, INK) + O(-196, -70, 5, 4, INK) + P("M-133 -108Q-136 -150 -112 -172Q-120 -140 -114 -106Z", "#F7E7BC", S(4)) + [[-40, 4], [0, 16], [40, 2], [70, 14], [-62, 22]].map(([x, y]) => O(x, y, 9, 7, "#F4DDB2")).join("")) +
        g("p4", P("M-62 -42Q-30 -66 24 -58Q74 -56 98 -20Q60 -16 16 -20Q-30 -16 -62 -42Z", "#8A5A3A", S(5)) + P("M-98 -88Q-70 -70 -58 -44Q-44 -56 -52 -74Q-66 -100 -90 -106Z", "#5B4334", S(4)))) +
      g("lab", R(-92, -34, 184, 68, "#2F5D6E", 34) + `<text id="lt" y="17" font-size="46" fill="#fff" text-anchor="middle" font-family="KaiFix,LXGW WenKai TC,DFKai-SB,BiauKai,serif" font-weight="700"></text>`) +
      man("ask", { robe: "#6FA7B5", dark: "#467D8C", belt: "#E3C16F", hat: HAT.bun }) + man("see", { robe: "#D98A4E", dark: "#A9602A", belt: "#5B4A8A", hat: HAT.scarf, beard: P("M-26 34Q0 104 26 34Q0 48 -26 34Z", "#4A3B34", S(5)) }) + g("bulb", P("M-60 0L-92 -14M-44 -44L-66 -70M0 -62V-98M44 -44L66 -70M60 0L92 -14", "none", S(9, "#F4A833"))); },
    tick(u, k, t, m, w) {
      const { tr, at, op, look, q } = u, sg = Math.floor(k), p = k - sg, got = k >= 8 ? sp((k - 8) * 2.2) : 0, cross = sg === 5 ? 1 : 0, fin = k >= 8;
      const hop = cross && p < .5 ? Math.abs(Math.sin(t * 8)) * 16 : fin ? Math.abs(Math.sin(t * 6)) * 26 : 0; tr("ask", `translate(${460} ${776 - hop})`); tr("askH", `translate(0 -262) rotate(${sg === 1 || k < 1 ? Math.sin(t * 2) * 5 : cross ? Math.sin(t * 9) * 4 : 0})`); look("askf", 54, .7, fin ? -.7 : k < 1 ? -.6 : 0, cross ? 1 : -.6, w === "問者" ? m : fin ? .7 : 0, t);
      tr("askA", `translate(-48 -196) rotate(${fin ? 150 : cross ? 60 + Math.sin(t * 12) * 14 : 0})`); tr("askB", `translate(48 -196) rotate(${fin ? -150 : cross ? -70 + Math.sin(t * 12) * 14 : w === "問者" ? -62 : 0})`);
      const prou = sg === 3 ? 1 : 0; tr("see", `translate(1140 780)`); tr("seeH", `translate(0 ${-262 - prou * 6}) rotate(${prou ? 8 : sg === 7 ? Math.sin(t * 2.4) * 4 : 0})`); look("seef", 54, -.8, prou ? .5 : sg === 7 ? -.6 : 0, cross ? -1 : prou ? -.5 : 0, w === "見者" ? m : 0, t, 1.7); tr("seeA", `translate(-48 -196) rotate(${sg === 7 ? 122 + Math.sin(t * 5) * 9 : prou ? 26 : 0})`); tr("seeB", `translate(48 -196) rotate(${prou ? -26 : 0})`);
      const mine = sg < 3 ? 1 : 0, cs = k < .25 ? sp(k * 4) : 1; tr("cloud", `translate(800 ${292 + Math.sin(t * 1.2) * 6}) scale(${mine || sg === 5 || sg === 4 || fin ? 1 : -1} 1) scale(${cs * 1.12})`);
      tr("huh", `translate(800 ${284 + Math.sin(t * 3) * 7}) scale(${k < 3 || (cross && p > .3) ? cs : .001}) rotate(${Math.sin(t * 2) * 7})`);
      const sm = k >= 3 && (k < 5 || (cross && p <= .3)) ? 1 : 0; tr("same", `translate(800 ${288}) scale(${sm ? sp((k - 3) * 2.5) : .001}) rotate(${cross ? Math.sin(t * 30) * 3 : 0})`);
      /* 一樣一樣拼上去：麇身、牛尾、鹿蹄、馬背 */
      const on = k >= 6 ? 1 : 0, th = [.3, .48, .66, .86]; let c = -1; tr("bea", `translate(${816 + (fin ? Math.sin(t * 3) * 12 : 0)} ${302 - (fin ? Math.abs(Math.sin(t * 4)) * 22 : 0)}) scale(${on ? 1.02 : .001})`); at("bg0", { opacity: k < 7.2 ? 1 : 0 });
      th.forEach((h, i) => { const z = k - 7 - h, v = k < 7 ? 0 : cl(z / .12), y = (1 - sp(v)) * -90; if (z >= 0) c = i; tr("p" + (i + 1), `translate(0 ${y})`); op("p" + (i + 1), cl(v * 3)); });
      const lt = ["麇身", "牛尾", "鹿蹄", "馬背"][c]; tr("lab", `translate(${[770, 1010, 800, 850][c] || 800} ${[432, 330, 470, 146][c] || 0}) scale(${sg === 7 && c >= 0 ? sp((k - 7 - th[c]) * 9) : .001})`); if (lt && u.lt !== lt) q("lt").textContent = u.lt = lt;
      tr("bulb", `translate(460 ${392 - hop}) scale(${got ? .7 + got * .4 : .001})`);
    }
  };
});
