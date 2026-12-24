TOON.add("qiezi", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, face, man, HAT, coin, cloud, note, table, hills, arc } = K;
  const plant = i => g("pl" + i, g(`r${i}`, P("M0 0Q-8 40 -34 66M0 0Q4 44 2 84M0 0Q12 36 38 58", "none", S(5, "#E8D3A8"))) + g(`st${i}`, P("M0 0Q-4 -60 0 -122", "none", S(11, "#4E6B3A")) + P("M0 -56Q-60 -92 -92 -52Q-50 -26 0 -52ZM0 -76Q62 -112 92 -66Q48 -44 0 -72ZM0 -116Q-46 -168 -72 -128Q-46 -102 0 -112ZM0 -118Q50 -172 78 -130Q46 -104 0 -114Z", "#7DA557", S(5) + ` id="lf${i}"`) + g(`fr${i}`, [[-44, -58], [44, -76]].map(([x, y]) => P(`M${x - 11} ${y}C${x - 34} ${y + 34} ${x - 26} ${y + 76} ${x} ${y + 78}C${x + 26} ${y + 76} ${x + 34} ${y + 34} ${x + 11} ${y}Z`, "#6A3F8C", S(5)) + P(`M${x - 13} ${y + 22}Q${x - 18} ${y + 42} ${x - 10} ${y + 54}`, "none", S(5, "#A98AC6")) + P(`M${x - 20} ${y + 4}Q${x} ${y - 18} ${x + 20} ${y + 4}L${x + 8} ${y + 10}L${x} ${y + 4}L${x - 8} ${y + 10}Z`, "#4E6B3A", S(4))).join(""))));
  return {
    off: 342, cue: [[2.48, "thud"], [2.62, "thud"], [2.76, "thud"], [2.82, "pop"], [2.92, "pop"], [3.05, "pop"], [4.45, "ding"], [4.52, "ding"], [4.68, "ding"]],
    svg: () => R(0, 0, 1600, 900, "#F7E3B0") + O(600, 150, 74, 74, "#F09B5B") + P("M0 420Q220 300 460 400T940 380T1600 400V700H0Z", "#C9CF8A") + P("M0 500Q300 420 640 486T1600 470V700H0Z", "#A9BC6C") +
      R(0, 640, 1600, 270, "#8A5E3B") + P("M0 640h1600", "none", S(9)) + P(Array.from({ length: 34 }, (_, i) => `M${(i * 173) % 1600} ${690 + (i * 67) % 190}h.1`).join(""), "none", S(13, "#6F4828")) + P(Array.from({ length: 40 }, (_, i) => `M${i * 41} 640l8 -20l8 20`).join(""), "#7DA557", S(3)) +
      /* 農務司 */ g("", P("M944 268L1250 190L1560 268L1530 304H974Z", "#4A5B66", S(7)) + R(996, 304, 512, 336, "#E9D3A0", 0, S(6)) + R(1012, 304, 26, 336, "#A4442E", 0, S(5)) + R(1466, 304, 26, 336, "#A4442E", 0, S(5)) + P("M1080 150V240M1240 150V210", "none", S(8)) + R(1040, 96, 240, 84, "#2A2F45", 6, S(6)) + T(1160, 157, 58, "農務司", "#F6DE9C")) +
      plant(0) + plant(1) + plant(2) + [0, 1, 2].map(i => coin("cn" + i, 27)).join("") +
      man("of", { robe: "#A8324A", dark: "#7B2034", belt: "#E9B949", hat: HAT.gauze, beard: P("M-20 26Q-34 34 -42 28M20 26Q34 34 42 28M-8 46Q0 78 8 46", "#23262B", S(6, "#23262B")), fat: 24 }) +
      g("", P("M1006 548H1330V640H1006Z", "#7B3F26", S(6)) + R(986, 526, 364, 28, "#94502F", 5, S(6)) + P("M1040 580H1296M1040 606H1296", "none", S(4, "#5E2C18"))) + g("hand", P("M70 -26C30 -36 6 -30 -10 -16L4 26C26 34 50 30 74 30Z", "#A8324A", S(6)) + P("M-10 -14Q-34 -8 -58 -12Q-70 -10 -58 0L-30 8L-52 16Q-50 28 -34 24L4 24Z", "#F3CFA6", S(5))) + coin("bg", 34) + g("sl", P("M-26 -12L-44 -28M0 -20V-46M26 -12L44 -28", "none", S(7, "#FFE07A"))) +
      man("fm", { robe: "#C2A06A", dark: "#94753F", belt: "#4F7A8A", hat: HAT.straw }) + g("qm", T(0, 0, 92, "？", "#A8324A")),
    tick(u, k, t, m, w) {
      const { tr, at, op, look, q } = u, sg = Math.floor(k), p = k - sg, go = ez((k - .35) / .5), X = [400, 550, 700];
      const fx = mix(600, 872, go), wk = go > 0 && go < 1 ? 1 : 0; tr("fm", `translate(${fx} ${640 - Math.abs(Math.sin(t * 9)) * 14 * wk}) rotate(${wk ? Math.sin(t * 9) * 3 : k < .3 ? 5 : 0})`);
      const bow = k > .85 && k < 1.6 ? Math.sin(cl((k - .85) / .75) * 3.14) : 0, sad = k < .4 ? 1 : 0, wow = sg === 4 && p > .55; tr("fmH", `translate(0 ${-262 + bow * 20 + sad * 8}) rotate(${bow * 16 + (sg === 3 ? Math.sin(t * 3) * 7 : 0)})`); look("fmf", 54, sad ? -.3 : .9, sad ? 1 : wow ? .4 : -.1, sad || sg === 3 ? -.8 : wow ? -1 : 0, wow ? .8 : w === "農夫" ? m : 0, t);
      tr("fmA", `translate(-48 -196) rotate(${sad ? -8 : 0})`); tr("fmB", `translate(46 -196) rotate(${sg === 3 ? -142 + Math.sin(t * 10) * 7 : bow ? -60 * bow : 0})`); tr("qm", `translate(${fx - 10} ${236 + Math.sin(t * 4) * 7}) scale(${sg === 3 ? sp(p * 2.4) : .001})`);
      const sly = sg === 4 ? 1 : 0; tr("of", "translate(1180 640)"); tr("ofH", `translate(0 -262) rotate(${w === "司吏" ? Math.sin(t * 3) * 5 : 0})`); look("off", 54, sly && p > .5 ? .2 : -.8, sly ? .3 : .1, sg >= 2 ? -.8 : 0, w === "司吏" ? m : 0, t, 1); tr("ofA", `translate(-60 -196) rotate(${sg === 2 ? 78 + Math.sin(t * 5) * 10 : 10})`); tr("ofB", `translate(58 -196) rotate(-6)`);
      /* 茄子：原本垂著；說到埋錢，一枚一枚落進土裡，苗站起來；最後沒錢的倒下 */
      X.forEach((x, i) => {
        const dr = sg === 2 ? cl((p - .3 - i * .14) / .2) : k >= 3 ? 1 : 0, dead = i === 1 ? 0 : 1, away = i === 1 ? 0 : ez((k - 4.42 - i * .06) / .2), gr = sg >= 2 ? sp((k - 2.5 - i * .14) / .5) * (dead ? 1 - ez((k - 4.55) / .25) : 1) : 0, y = 640;
        tr("pl" + i, `translate(${x} ${y})`); tr("st" + i, `rotate(${mix(64, Math.sin(t * 2 + i) * 3, gr)}) scale(${mix(.72, i === 1 && k > 4 ? 1.16 : 1, gr)})`); at("lf" + i, { fill: gr > .6 ? "#7DA557" : gr > .3 ? "#A3AE5C" : "#B39A5C" }); tr("fr" + i, `scale(${gr > .5 ? sp((gr - .5) * 2) : .001})`);
        const cy = mix(120, 740, dr * dr), fly = away, cx = mix(x, 1080, fly), Y = cy - Math.sin(fly * 3.14) * 300 - fly * 214; tr("cn" + i, `translate(${cx} ${Y}) scale(${dr > 0 && fly < 1 ? Math.cos(dr * 9 * (1 - dr)) || .2 : .001} ${dr > 0 && fly < 1 ? 1 : .001})`);
      });
      /* 說到「有錢者生，無錢者死」，手心朝上，銅錢自己跳進去 */
      const h = ez((k - 4.1) / .25); tr("hand", `translate(${mix(1150, 1086, h)} ${mix(560, 508, h)}) scale(${h > 0 ? .4 + h * .75 : .001})`); const c = cl((k - 4.66) / .1); tr("bg", `translate(1052 ${486 + Math.sin(t * 6) * 3}) scale(${c ? sp(c) : .001})`); tr("sl", `translate(1052 442) scale(${c && k < 5 ? .7 + Math.abs(Math.sin(t * 6)) * .5 : .001})`);
    }
  };
});
