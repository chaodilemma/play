# Play經典！生活實驗室

網址（上線後）：https://chaodilemma.github.io/play/

- `index.html` 門口、登入；`home.html` 登入後的首頁；`lesson.html` 一篇；`teacher.html` 老師後台
- `data/site.json` 全站清單與每週實驗題；`data/ps001.json` 詩篇第一篇的內容
- `cf/worker.js` 是 Cloudflare 小程式 play-lab，資料庫 play-lab（變數名 DB），管理者密碼是秘密變數 ADMIN_PW
- `learn.html` 線上講義；內容加密放在 `c/`，只有小程式解得開（`build/seal.mjs` 用 `/key` 給的公開鑰匙上鎖），含答案和教法的原稿不放進儲存庫
- 學生資料、講義檔案和影片網址都在 Cloudflare，不放進這個儲存庫

加一篇新的：在 `data/` 放一個內容檔，圖和聲音放進 `img/`、`audio/`，再到 `site.json` 的 `lessons` 加一行，星星就會亮。講義和影片網址從老師後台放。
