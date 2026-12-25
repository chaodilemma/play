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
# 第二版（分關、遊戲、考卷、封面）。第一版已經上線，這裡只改有變的地方
S = json.loads(open("data/site.json", encoding="utf8").read()); w1 = next(w for w in S["words"] if w["id"] == "wd001")
if "cov" not in w1:
    s = open("data/site.json", encoding="utf8").read(); a = '"id": "wd001", '; assert s.count(a) == 1
    cov = {"w": [{"id": "metro", "en": "metro", "zh": "捷運", "em": "🚇"}, {"id": "map", "en": "map", "zh": "地圖", "em": "🗺️"}, {"id": "supermarket", "en": "supermarket", "zh": "超市", "em": "🛒"}], "c": 1}
    s = s.replace(a, a + '"cov": ' + json.dumps(cov, ensure_ascii=False) + ", "); json.loads(s); open("data/site.json", "w", encoding="utf8", newline="\n").write(s); print("改了 data/site.json")
EN = [{'id': 'dp001', 't': 'What Is the Sun Like?', 'zh': '太陽像什麼？', 'of': '日喻', 'img': 'dp001.webp'}]
# 英文朗讀：只補 english 這一段，別的內容不動
s = open("data/site.json", encoding="utf8").read()
if "english" not in json.loads(s):
    a = '"words": ['; assert s.count(a) == 1, "data/site.json：找不到 words"
    s = s.replace(a, '"english": ' + json.dumps(EN, ensure_ascii=False) + ", " + a); json.loads(s); open("data/site.json", "w", encoding="utf8", newline="\n").write(s); print("改了 data/site.json：英文朗讀")
ed("home.html", [("手寫、打字、用說的都可以，再把單字放進讀過的作品裡。", "一關最多六個字：先會唸，再玩遊戲記住，最後考一張考卷。")])
ed("my.html", [("學會一個單字 5 枚，一題造句寫對 10 枚", "玩完一關 2 枚，考卷寫對一個單字 5 枚，寫對一句造句 10 枚")])
# 重新蓋版本編號：檔案內容 SHA-256 的前八碼
H = {}
def h(f): H.setdefault(f, hashlib.sha256(open(f, "rb").read()).hexdigest()[:8]); return H[f]
for f in glob.glob("*.html"):
    s = open(f, encoding="utf8").read(); o = s
    s = re.sub(r'(src|href)="((?:app|mark|lesson|word|words|word-admin|english|english-admin)\.(?:js|css))(?:\?v=[0-9a-f]+)?"', lambda m: f'{m[1]}="{m[2]}?v={h(m[2])}"', s)
    if s != o: open(f, "w", encoding="utf8", newline="\n").write(s); print("版本", f)
