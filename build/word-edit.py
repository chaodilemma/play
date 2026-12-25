# 把單字接進網站其他頁。每一處都先確認原文只出現一次，對不上就停下來，不會改壞別人剛改過的檔案。
# 用法（在儲存庫根目錄）：python3 build/word-edit.py　可以重複執行，做過的會跳過
import re, json, hashlib, glob
def ed(f, pairs):
    s = open(f, encoding="utf8").read(); o = s
    for a, b in pairs:
        if b in s or ('words.js' in b and 'words.js' in s): continue
        assert s.count(a) == 1, f"{f}：找不到（或不只一處）要改的地方：{a[:70]}"
        s = s.replace(a, b)
    if s != o: open(f, "w", encoding="utf8", newline="\n").write(s); print("改了", f)
s = open("data/site.json", encoding="utf8").read()
if '"words"' not in s:
    w = [{"id": "wd001", "t": "出門問路", "sub": "21 個單字，從走路到問路", "img": "img/g10.webp", "at": "2026-12-25", "in": ["zs001", "dp001", "dp003", "ps001"]}]
    assert s.rstrip().endswith("]}"); s = s.rstrip()[:-1] + ', "words": ' + json.dumps(w, ensure_ascii=False) + "}"; json.loads(s); open("data/site.json", "w", encoding="utf8", newline="\n").write(s); print("改了 data/site.json")
ed("home.html", [
  ('<section class="w sec" id="listen">', '<section class="w sec" id="words" hidden><h2>單字</h2><p class="mut">手寫、打字、用說的都可以，再把單字放進讀過的作品裡。</p><div class="new"></div></section>\n<section class="w sec" id="listen">'),
  ('["#find", "選一篇"],', '["#find", "選一篇"], ["#words", "單字"],'),
  ('const s = await site(); $("#sp").src = s.spotify;', 'const s = await site(); $("#sp").src = s.spotify; wordHome($("#words"));'),
  ('<script src="dcard.js', '<script src="words.js"></script>\n<script src="dcard.js')])
ed("lesson.html", [('<script src="lesson.js', '<script src="words.js"></script>\n<script src="lesson.js')])
ed("lesson.js", [
  ('<section class="w" id="tz"></section>`;', '<section class="w" id="tz"></section>`; wordIn(M, id);'),
  ('  if (who() !== "s") return; const c = await api("/c/get"', '  wordIn(M, id);\n  if (who() !== "s") return; const c = await api("/c/get"')])
ed("mark.js", [("return l === \"day\" ?", "return /^wd/.test(l) ? `word.html?id=${l}&m=r` : l === \"day\" ?")])
ed("my.html", [('sum = a => a.reduce((x, c) => x + Math.abs(c.n), 0);', 'sum = a => a.reduce((x, c) => x + Math.abs(c.n), 0), wd = r.coin.filter(c => /^wd\\w*:/.test(c.k));'),
  ("${use.map(c => `<tr>", "<tr><th scope=\"row\"><a href=\"home.html#words\">單字</a></th><td>學會一個單字 5 枚，一題造句寫對 10 枚</td><td>${COINSVG}${sum(wd)}</td></tr>${use.map(c => `<tr>")])
ed("wrong.html", [('重練答對，就會拿掉。</p>', '重練答對，就會拿掉。單字的錯題，到<a href="home.html#words">單字</a>那裡練。</p>')])
ed("teacher.html", [('<a href="https://chaodilemma.github.io/mulin/tiku/" target="_blank" rel="noopener">國中國文資料庫</a><a href="home.html">回網站</a>', '<a href="word-admin.html">單字</a><a href="https://chaodilemma.github.io/mulin/tiku/" target="_blank" rel="noopener">國中國文資料庫</a><a href="home.html">回網站</a>')])
# 重新蓋版本編號：檔案內容 SHA-256 的前八碼
H = {}
def h(f): H.setdefault(f, hashlib.sha256(open(f, "rb").read()).hexdigest()[:8]); return H[f]
for f in glob.glob("*.html"):
    s = open(f, encoding="utf8").read(); o = s
    s = re.sub(r'(src|href)="((?:app|mark|lesson|word|words|word-admin)\.(?:js|css))(?:\?v=[0-9a-f]+)?"', lambda m: f'{m[1]}="{m[2]}?v={h(m[2])}"', s)
    if s != o: open(f, "w", encoding="utf8", newline="\n").write(s); print("版本", f)
