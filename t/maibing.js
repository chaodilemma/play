/* 賣餅的人不唱歌了 */
TOON.add("maibing", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, face, man, HAT, coin, cloud, note, table, hills, arc } = K;
  const bing = (x, y, r = 34) => O(x, y, r, r * .36, "#D99A4A", S(4)) + O(x, y - 3, r * .7, r * .2, "#F0BE72");
  return {
    off: 326, cue: [[.1, "ding"], [.45, "ding"], [.8, "ding"], [2.25, "ding"], [2.4, "ding"], [2.7, "pop"], [3.2, "chime"], [7.2, "rattle"], [7.55, "rattle"]],
    svg: () => R(0, 0, 1600, 900, "#BFD9E0") + O(420, 140, 60, 60, "#F7D98A") + P("M0 300L190 220L400 300V700H0ZM1240 260L1440 180L1640 260V700H1240Z", "#8CA0A6", S(6)) + P("M0 330H400V700H0ZM1240 290H1600V700H1240Z", "#E7D3AE", S(6)) + R(90, 440, 150, 260, "#7E4A34", 4, S(6)) + P("M165 440V700", "none", S(5)) + R(1400, 420, 150, 280, "#7E4A34", 4, S(6)) + P("M400 380H1240V700H400Z", "#D9C6A0") + P("M400 380H1240", "none", S(14, "#6A7C83")) + P(Array.from({ length: 14 }, (_, i) => `M${420 + i * 60} 440h40M${450 + i * 60} 500h40M${420 + i * 60} 560h40`).join(""), "none", S(4, "#BFA87E")) + R(0, 700, 1600, 200, "#B7A07A") + P("M0 700H1600", "none", S(7)) + P("M60 790h120M320 840h150M640 780h110M900 850h160M1240 790h130", "none", S(5, "#98825E")) +
      g("shop", P("M-250 -330H250V-316H-250ZM-230 -316V0M230 -316V0", "#8A5230", S(9)) + P("M-280 -330L-240 -420H240L280 -330Z", "#C9523C", S(7)) + P("M-160 -420L-186 -330M-56 -420L-64 -330M56 -420L64 -330M160 -420L186 -330", "none", S(5, "#F6E3C0"))) +
      g("big", [-1, 1].map(s => P(`M${s * 330 - 70} -180h140l14 180h-168Z`, "#C9A877", S(6)) + T(s * 330, -70, 76, "麵", "#7A5530") + P(`M${s * 330 - 40} -180q40 -40 80 0`, "none", S(7))).join("")) +
      man("se", { robe: "#C98B4C", dark: "#99622B", belt: "#EFE3C8", hat: P("M-56 -18Q-60 -78 0 -80Q60 -78 56 -18Q0 -38 -56 -18Z", "#F3EBD8", S(5)) }) + g("pat", R(-22, -20, 44, 40, "#7E9BA8", 3, S(4)) + P("M-22 -8l-8 -4M22 6l8 4M-6 -20l-4 -8M8 20l4 8", "none", S(4, "#F6E3C0"))) +
      g("ctr", R(-210, -150, 420, 150, "#9A5D38", 5, S(7)) + R(-228, -168, 456, 30, "#B87545", 5, S(6)) + P("M-170 -104h340M-170 -60h340", "none", S(4, "#7A4425")) + R(-86, -98, 172, 72, "#F6E3C0", 4, S(5)) + T(0, -42, 58, "餅", "#A8324A")) + g("b1", bing(-120, -176) + bing(-120, -194) + bing(-34, -176)) + g("b2", [0, 1, 2, 3, 4, 5].map(i => bing(-150, -176 - i * 17) + bing(-66, -176 - i * 17) + bing(150, -176 - i * 17)).join("")) +
      man("me", { robe: "#4F7A9A", dark: "#325B78", belt: "#E9B949", hat: HAT.gauze }) + g("str", [0, 1, 2, 3, 4].map(i => coin("", 24).replace("<g", `<g transform="translate(${i * 30 - 60} ${Math.sin(i) * 8})"`)).join("") + P("M-92 0Q0 30 92 0", "none", S(5, "#A8324A"))) + g("by", bing(0, 0, 40)) +
      [0, 1, 2, 3, 4].map(i => note("n" + i, ["#A8324A", "#2F6F8F", "#C47A1E", "#4D8246", "#7A4A8C"][i])).join("") + g("dots", [0, 1, 2].map(i => O(i * 40 - 40, 0, 10, 10, INK)).join("")) + [0, 1, 2].map(i => g("sw" + i, P("M0 -16Q14 6 0 12Q-14 6 0 -16Z", "#6FB4D6", S(4)))).join(""),
    tick(u, k, t, m, w) {
      const { pose, put, op, tr } = u, sg = Math.floor(k), p = k - sg, X = 905, rich = ez((k - 3.5) / .2), sing = k < 1 || (k >= 3 && k < 3.3), busy = k > 3.6;
      put("shop", X, 700, 1); put("ctr", X, 760, 1); tr("big", `translate(${X} 706) scale(${Math.max(.001, sp((k - 3.55) * 3) * (k > 3.55 ? .82 : 0))})`); op("b1", 1 - rich); op("b2", rich); put("b1", X, 760, 1); put("b2", X, 760, 1);
      const joy = k > 3 && k < 3.45 ? Math.abs(Math.sin(t * 7)) * 34 : 0, talk = w === "賣餅者";
      pose("se", t, { x: X, y: 716, s: 1.06, hop: joy, lx: busy && !talk && sg !== 5 ? .3 * Math.sin(t * 5) : sg >= 1 && sg !== 3 ? -.8 : 0, ly: busy && !talk && sg !== 5 ? .8 : 0, mood: k < 1 ? -.7 : sg === 1 ? -.8 : joy ? -1 : busy ? .3 : -.3, m: talk ? m : sing ? .35 + .5 * Math.abs(Math.sin(t * 5)) : 0, A: joy ? 140 : busy ? 30 + Math.sin(t * 16) * 30 : k < 1 ? 40 + Math.sin(t * 4) * 16 : 8, B: joy ? -140 : busy ? -30 + Math.sin(t * 16 + 2) * 30 : k < 1 ? -40 - Math.sin(t * 4) * 16 : -8, tilt: k < 1 ? Math.sin(t * 3) * 8 : talk ? Math.sin(t * 9) * 4 : 0, ph: 1 });
      put("pat", X + 30, 566 - joy, k < 3.5 ? 1 : .001, 6);
      const wx = k < 1 ? mix(380, 520, ez(k * 1.2)) : sg === 3 ? mix(520, 470, arc(p)) : 530, wk = k > .05 && k < .85 || sg === 3 && p > .4; pose("me", t, { x: wx, y: 800, s: 1.1, hop: wk ? Math.abs(Math.sin(t * 8)) * 10 : 0, lx: .8, ly: 0, mood: k < 1 ? -.7 : sg === 3 && p > .5 || sg >= 4 ? -.5 : -.3, m: w === "我" ? m : sg === 4 ? .5 * Math.abs(Math.sin(t * 6)) : 0, B: sg === 1 ? -70 + Math.sin(t * 6) * 12 : sg === 2 ? -80 : sg >= 4 && sg < 6 ? -100 + Math.sin(t * 5) * 14 : 0, tilt: sg === 3 && p > .5 ? 10 : 0 });
      /* 唱歌的音符；錢變多以後，一個都沒有了 */
      for (let i = 0; i < 5; i++) { const z = (t * .28 + i * .2) % 1; put("n" + i, X + Math.sin(z * 7 + i) * 60 + (i - 2) * 46 * z * 2, 420 - z * 330, sing || k < 1 ? arc(z) * .95 : .001, Math.sin(t * 2 + i) * 14); }
      const c = cl((p - .15) / .35); put("str", mix(600, X, c), 520 - arc(c) * 170, sg === 2 && c < 1 ? 1 : .001, c * 200); const d = cl((p - .6) / .35); put("by", mix(X, 560, d), 560 - arc(d) * 150, sg === 2 && d > 0 && d < 1 ? 1 : .001);
      put("dots", X, 268, sg === 3 && p > .68 ? 1 : .001); for (let i = 0; i < 3; i++) { const z = (t * 1.3 + i * .33) % 1; put("sw" + i, X + [-84, 84, 62][i], 400 + z * 60, busy ? arc(z) * 1.1 : .001); }
    }
  };
});
