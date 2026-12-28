/* 魚往上游，鳥逆著風 */
TOON.add("niliu", K => {
  const { INK, cl, ez, sp, mix, g, P, S, O, R, T, man, HAT, hills, arc } = K, pl = (id, w, s, f, z = 44) => g(id, R(-w / 2, -36, w, 70, f, 35, S(5)) + T(0, 15, z, s, "#fff"));
  const fish = g("nlf", g("nlT", P("M74 0C110 -40 150 -54 168 -46C150 -20 150 20 168 46C150 54 110 40 74 0Z", "#E0552F", S(6))) + P("M-130 6C-90 -62 20 -70 92 0C20 70 -90 66 -130 6Z", "#F07C46", S(7)) + P("M-40 -50C-20 -96 40 -92 52 -46Z", "#E0552F", S(6)) + P("M-54 -44Q-32 4 -54 50", "none", S(5)) + [[-20, -20], [14, -20], [48, -14], [-4, 6], [30, 6], [62, 6], [-20, 30], [14, 30]].map(([x, y]) => P(`M${x} ${y - 12}q-18 12 0 24`, "none", S(5, "#FFD9A8"))).join("") + g("nlF", P("M-20 22C-10 66 26 70 40 56C24 44 16 30 10 18Z", "#E0552F", S(5))) + O(-88, -12, 13, 14, "#fff", S(4)) + `<circle cx="-92" cy="-12" r="7" fill="${INK}"/>` + P("M-74 -34L-104 -30", "none", S(6)) + P("M-124 14q12 10 24 4", "none", S(5)));
  const bird = g("nlb", P("M92 6L170 -22L160 6L174 30Z", "#355E86", S(6)) + P("M-86 0C-60 -48 40 -52 100 4C40 50 -50 46 -86 0Z", "#5B8FBF", S(7)) + P("M-70 14C-30 46 30 42 70 20C20 26 -30 24 -70 14Z", "#F3EBDC", S(4)) + O(-84, -16, 42, 38, "#5B8FBF", S(7)) + P("M-122 -18L-162 -6L-120 4Z", "#F0A93A", S(5)) + O(-94, -22, 11, 12, "#fff", S(4)) + `<circle cx="-98" cy="-22" r="6" fill="${INK}"/>` + P("M-80 -42L-108 -38", "none", S(6)) + g("nlW", P("M-30 -14C-40 -120 10 -210 96 -262C86 -232 104 -228 120 -236C106 -206 124 -198 140 -200C120 -172 132 -162 146 -160C122 -138 126 -124 134 -118C106 -100 90 -60 50 -10Z", "#4678A6", S(7)) + P("M10 -40C24 -110 60 -170 100 -214M36 -36C54 -90 84 -134 118 -172M56 -30C74 -66 94 -96 118 -128", "none", S(5, "#A9CBE8"))));
  const wave = "M-300 0Q-250 -70 -190 -20Q-140 -80 -80 -20Q-30 -80 30 -20Q80 -80 140 -20Q190 -70 250 0", rock = P("M-110 0C-130 -70 -80 -150 -10 -146C70 -150 126 -80 108 0Z", "#9AA09A", S(7)) + P("M-60 -40Q-40 -100 10 -110M40 -30q24 -20 24 -50", "none", S(5, "#7B827C")), flag = c => P("M0 0V-190", "none", S(12)) + P("M0 -190H110L84 -152L110 -114H0Z", c, S(6));
  return {
    off: 321, cue: [[.16, "thud"], [.3, "rattle"], [.44, "chime"], [.62, "pop"], [.86, "thud"], [1.12, "thud"], [1.4, "thud"], [1.66, "thud"], [1.84, "chime"], [2.1, "pop"], [2.4, "rattle"], [2.8, "chime"]],
    svg: () => g("nl0", R(0, 0, 1600, 900, "#DCE9E0") + hills("#BBD5B4", "#A2C493") + P("M0 640H1600V900H0Z", "#D3B888", S(6)) + P("M800 0V900", "none", S(12)) + g("nlr", rock, 'transform="translate(510 764) scale(.9)"') + g("nlg", flag("#33684F") + T(48, -138, 46, "成"), 'transform="translate(684 764)"') + g("nlh", P("M-16 -10H280L300 30H-16Z", "#8FB7C9", S(5)), 'transform="translate(870 746)"') + g("nlg2", flag("#A8A8A0"), 'transform="translate(1210 760)"')) +
      g("nl1", R(0, 0, 1600, 900, "#7FB9CF") + P(Array.from({ length: 9 }, (_, i) => `M${i * 190} 0C${i * 190 + 60} 300 ${i * 190 - 40} 600 ${i * 190 + 30} 900`).join(""), "none", S(9, "#A9D5E4")) + P("M0 0H250C300 260 230 560 290 900H0Z", "#7D8F74", S(7)) + P("M1600 0H1350C1300 240 1390 560 1310 900H1600Z", "#7D8F74", S(7))) + g("nl2", R(0, 0, 1600, 900, "#BFDDEE") + P("M-90 30C-150 26 -146 -36 -90 -38C-80 -84 0 -92 22 -52C64 -80 130 -48 112 -6C150 0 144 34 104 32Z", "#fff", `transform="translate(420 700) scale(1.5)" ${S(5, "#9CBFD2")}`) + P("M-90 30C-150 26 -146 -36 -90 -38C-80 -84 0 -92 22 -52C64 -80 130 -48 112 -6C150 0 144 34 104 32Z", "#fff", `transform="translate(1180 180) scale(1.2)" ${S(5, "#9CBFD2")}`)) +
      man("nla", { robe: "#4F7DAE", dark: "#325680", belt: "#E9B949", hat: HAT.bun }) + man("nlc", { robe: "#B98A8A", dark: "#8A5C5C", belt: "#5B4A3A", hat: HAT.scarf }) + g("nlz", T(0, 0, 64, "Ｚ", "#5C7486") + T(46, -46, 48, "Ｚ", "#5C7486")) +
      [0, 1, 2, 3, 4].map(i => g("nlw" + i, P(wave, "none", S(26, "#4F93B2")) + P(wave, "none", S(12, "#F2FAFC")))).join("") + fish + bird + [0, 1, 2, 3, 4, 5, 6].map(i => g("nli" + i, P("M0 0H-190q-46 0 -46 -34q0 -26 26 -26q24 0 22 24", "none", S(12, "#fff")))).join("") + [0, 1, 2, 3, 4, 5].map(i => P("M0 -16Q15 6 0 14Q-15 6 0 -16Z", "#fff", `id="nld${i}" ${S(4, "#4F93B2")}`)).join("") +
      pl("nlp0", 200, "翻過去！", "#325680") + pl("nlp1", 230, "真是順利", "#8A5C5C") + pl("nlp2", 250, "鱗片都在", "#C0492A") + pl("nlp3", 340, "每根羽毛都用上", "#355E86", 42) + pl("nlp4", 210, "咦？停了", "#8A5C5C", 42),
    tick(u, k, t, m, w) {
      const { pose, put, op, tr } = u, sg = Math.min(2, Math.floor(k)), p = k - sg, sw = Math.sin(t * 2.6), H = id => put(id, -900, 0, .001), pop1 = (a, z = 9) => p > a && p < z ? sp((p - a) * 7) : .001;
      op("nl0", sg === 0 ? 1 : 0); op("nl1", sg === 1 ? 1 : 0); op("nl2", sg === 2 ? 1 : 0);
      if (sg === 0) {
        /* 左邊：撞到石頭，爬過去；右邊：一路滑，滑到一半睡著了 */
        const a = p < .16 ? mix(370, 400, p / .16) : p < .3 ? 400 - arc((p - .16) / .14) * 20 : p < .44 ? mix(400, 610, ez((p - .3) / .14)) : 610, y = p < .3 ? 800 : p < .44 ? 800 - arc((p - .3) / .14) * 190 : 800, won = p > .46;
        pose("nla", t, { x: a, y, s: .9, lx: .6, ly: 0, mood: won ? -1 : p > .16 ? .8 : 0, m: won && p < .56 ? .7 : 0, A: won ? 140 + sw * 12 : p > .16 ? 90 : 20, B: won ? -140 - sw * 12 : p > .16 ? -90 : -20, tilt: sw * 3, hop: won ? Math.abs(Math.sin(t * 6)) * 14 : 0, lean: p > .16 && p < .3 ? -9 : p >= .3 && p < .44 ? 14 : 0 });
        const f = ez((p - .5) / .3), sl = p > .8; pose("nlc", t, { x: mix(880, 1050, f), y: 806, s: .9, lx: .5, ly: sl ? .8 : 0, mood: sl ? .1 : -1, m: p > .56 && p < .7 ? .5 : 0, A: 40, B: -40, tilt: sl ? 18 + sw * 3 : sw * 4, lean: f > 0 && f < 1 ? -10 : sl ? 12 : 0 }); put("nlz", 1110, 440 - (t * 26 % 40), sl ? .9 : .001);
        put("nlp0", 480, 420, pop1(.2, .5)); put("nlp1", 1040, 420, pop1(.58, .8)); put("nlp4", 1040, 330, pop1(.86));
      } else ["nla", "nlc", "nlz", "nlp0", "nlp1", "nlp4"].forEach(H);
      /* 魚：迎著浪一段一段往上衝 */
      const hits = [.12, .4, .66];
      if (sg === 1) {
        const st = hits.filter(h => p > h).length, last = st ? hits[st - 1] : 0, z = cl((p - last) / .16), y = 720 - st * 150 + (st ? (1 - ez(z)) * 150 : 0) + (st ? Math.sin(z * 3.14) * -26 : 0) + Math.sin(t * 5) * 8;
        put("nlf", 800 + Math.sin(t * 2.2) * 40, y, 1.35, 62 + Math.sin(t * 6) * 7); tr("nlT", `rotate(${Math.sin(t * 15) * 20} 74 0)`); tr("nlF", `rotate(${Math.sin(t * 9) * 16} 0 20)`);
        for (let i = 0; i < 5; i++) { const q = ((t * .22 + i / 5) % 1); put("nlw" + i, 800 + Math.sin(i * 2 + t) * 60, q * 1080 - 90, 1.35, Math.sin(i + t * 2) * 4); op("nlw" + i, .92); }
        for (let i = 0; i < 6; i++) { const q = cl((p - last) / .2), a = -2.8 + i * .5; put("nld" + i, 800 + Math.cos(a) * q * 240, y - 90 + Math.sin(a) * q * 180 + q * q * 160, st && q < 1 ? 1.5 - q * .6 : .001, i * 40); }
        put("nlp2", 800, y > 480 ? 700 : y + 330, pop1(.78));
      } else { ["nlf", "nlp2"].forEach(H); for (let i = 0; i < 5; i++) H("nlw" + i); for (let i = 0; i < 6; i++) H("nld" + i); }
      /* 鳥：迎著風，翅膀張到最大 */
      if (sg === 2) {
        const f = ez(p / .9), sh = Math.sin(t * 26) * 3 * (1 - f * .6); put("nlb", mix(1120, 760, f) + sh, mix(660, 460, f) + Math.sin(t * 2.4) * 16, 1.5, 6 + Math.sin(t * 3) * 4); tr("nlW", `rotate(${Math.sin(t * 5) * 20 - 6} 10 -10) scale(1 ${.84 + .22 * Math.abs(Math.sin(t * 5))})`);
        for (let i = 0; i < 7; i++) { const q = (t * .5 + i * .37) % 1; put("nli" + i, mix(-60, 1800, q), 110 + i * 118 + Math.sin(i * 4) * 20, i % 2 ? .8 : 1.1, 0); op("nli" + i, .85); }
        put("nlp3", 800, 800, pop1(.62));
      } else { ["nlb", "nlp3"].forEach(H); for (let i = 0; i < 7; i++) H("nli" + i); }
    }
  };
});
