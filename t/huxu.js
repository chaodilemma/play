/* 鬍子和臉皮，誰比較硬 */
TOON.add("huxu", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, face, man, HAT, coin, cloud, note, table, hills, arc } = K;
  const spikes = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (.06 + .88 * i / 16), r = i % 2 ? 78 : 92; return `M${Math.cos(a) * 46} ${10 + Math.sin(a) * 46}L${Math.cos(a) * r} ${10 + Math.sin(a) * r}`; }).join("");
  return {
    off: 322, cue: [[1.1, "pop"], [3.05, "thud"], [3.45, "ding"], [5.12, "rattle"], [5.3, "rattle"], [5.7, "ding"], [7.3, "pop"], [7.5, "pop"], [9.3, "thud"], [9.5, "thud"], [9.7, "thud"]],
    svg: () => R(0, 0, 1600, 900, "#E9C58D") + P("M0 0H1600V110H0Z", "#8A4B2E") + P("M0 110H1600", "none", S(8)) + [150, 1330].map(x => R(x, 170, 150, 250, "#F6E8C4", 6, S(7)) + P(`M${x + 50} 170v250M${x + 100} 170v250M${x} 232h150M${x} 295h150M${x} 358h150`, "none", S(5, "#8A4B2E"))).join("") + [420, 1180].map(x => P(`M${x} 0v70`, "none", S(5)) + O(x, 118, 54, 48, "#D8452F", S(6)) + P(`M${x - 20} 74q-22 44 0 88M${x + 20} 74q22 44 0 88`, "none", S(3, "#8E2A1C")) + R(x - 22, 62, 44, 14, "#E9B949", 2, S(4)) + P(`M${x} 166v34`, "none", S(7, "#E9B949"))).join("") + R(0, 700, 1600, 200, "#A8683C") + P("M0 700H1600M0 780H1600M0 850H1600", "none", S(4, "#8A4F2A")) +
      man("yo", { robe: "#5E9C93", dark: "#3C756D", belt: "#E9B949", hat: HAT.bun }) + man("hu", { robe: "#9A5A7C", dark: "#713B58", belt: "#2A2F45", hat: HAT.scarf, fat: 14, beard: g("bd", P(spikes, "none", S(9, "#2B2320")) + P("M-40 26Q0 66 40 26Q0 44 -40 26Z", "#2B2320")) }) +
      g("tiny", P([-30, -15, 0, 15, 30].map((x, i) => `M${x} 0l${x * .12} ${16 - Math.abs(x) * .2}`).join(""), "none", S(7, "#2B2320"))) + table(400, 650, 800, 200) +
      g("cup", P("M-34 -40H34L24 0H-24Z", "#F4F1E4", S(5)) + P("M-30 -26H30", "none", S(5, "#5E8FB0"))) + g("cup2", P("M-34 -40H34L24 0H-24Z", "#F4F1E4", S(5)) + P("M-30 -26H30", "none", S(5, "#5E8FB0"))) +
      cloud("cl", T(0, 50, 190, "？", "#C0563B", 'id="qq"') + g("st", P("M-92 60L-108 0L-70 -58L10 -72L82 -40L104 20L80 62Z", "#A7ADB0", S(7)) + P("M-70 -58L-30 -8L-108 0M-30 -8L10 62M-30 -8L82 -40", "none", S(4, "#7C8488")) + g("ck", P("M-14 -74L10 -30L-16 6L14 62", "none", S(11, "#4A4F52"))), 'data-x="1"') + g("ir", P("M-96 40L-70 -34H76L100 40Z", "#6F8797", S(7)) + P("M-70 -34L-54 4H84L76 -34M-54 4L-60 40", "none", S(4, "#4C6272")) + g("hl", O(6, 14, 20, 15, "#22303A", S(5)))) + g("bb", P(spikes, "none", S(11, "#2B2320")) + P("M-60 6Q0 86 60 6Q0 44 -60 6Z", "#2B2320"))) +
      g("spk", P("M-46 0h-28M-32 -32l-20 -20M0 -46v-28M32 -32l20 -20M46 0h28", "none", S(9, "#C0563B"))),
    tick(u, k, t, m, w) {
      const { pose, put, op, tr } = u, sg = Math.floor(k), p = k - sg, a = w === "無鬚者", b = w === "鬚者", win = k >= 9;
      pose("yo", t, { x: 560, y: 830, s: 1.36, lx: .8, ly: sg < 2 ? -.4 : 0, mood: win && p > .3 ? 0 : sg >= 4 ? -.9 : -.2, m: a ? m : win && p > .5 ? .7 : 0, B: a ? -70 + Math.sin(t * 5) * 14 : 0, tilt: a ? Math.sin(t * 3) * 4 : win && p > .3 ? Math.sin(t * 24) * 2 : 0 });
      pose("hu", t, { x: 1050, y: 830, s: 1.36, lx: -.8, ly: sg === 3 ? -.3 : 0, mood: sg === 7 || sg === 8 ? 1 : win ? -.9 : sg === 5 ? .3 : -.1, m: b ? m : 0, A: b ? 74 + Math.sin(t * 5) * 14 : 0, tilt: b ? Math.sin(t * 3) * 4 : 0, ph: 1.4 });
      const gr = sg >= 7 ? 1 + .35 * sp((k - 7.25) / .5) : 1; tr("bd", `scale(${gr + (b ? Math.sin(t * 12) * .03 : 0)})`);
      put("cup", 640, 648, 1); put("cup2", 960, 648, 1); put("cl", 805, 262 + Math.sin(t * 1.3) * 6, sg < 6 && k > .1 ? sp(k * 3) * .92 : 1 - ez((k - 6) / .3), 0);
      put("st", sg >= 3 && k < 5.62 ? 0 : 0, 0, 1); u.at("qq", { opacity: k < 3 ? 1 : 0 }); const s1 = k >= 3 ? sp((k - 3) * 4) * (1 - ez((k - 5.52) / .1)) : 0, s2 = k >= 3 ? sp((k - 3.45) * 4) * (k > 3.45 ? 1 : 0) * (1 - ez((k - 5.52) / .1)) : 0; tr("st", `translate(-122 14) scale(${Math.max(.001, s1 * .92)})`); tr("ir", `translate(118 14) scale(${Math.max(.001, s2 * .92)})`); op("ck", k > 5.1 ? 1 : 0); op("hl", k > 5.28 ? 1 : 0); tr("bb", `translate(0 -40) scale(${k > 5.6 && k < 6.5 ? 1.1 * sp((k - 5.6) * 5) : .001})`);
      put("spk", 1050, 262, sg === 5 && p > .66 || sg === 7 && p > .3 ? .8 + Math.abs(Math.sin(t * 7)) * .5 : .001);
      const poke = win ? Math.abs(Math.sin(t * 6)) : 0; put("tiny", 560, 526 - hyo(poke), win ? .5 + poke * .6 : .001);
      function hyo(v) { return (1 - v) * 8; }
    }
  };
});
