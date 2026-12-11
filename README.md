# VALSHOP — 仿 DailyVal 特戰英豪每日商店查詢器

輕量、零外部依賴的 Windows 本機網頁版工具，專為快速查看《特戰英豪》（VALORANT）**今日每日商店 4 把造型**、**夜市（Night Market）折扣**與**錢包餘額（VP / RP / KC）**打造。

## 特色功能
- **零安裝依賴**：直接透過 Windows 內建 PowerShell + .NET 啟動本機伺服器，不需要安裝 Node.js 或 Python。
- **仿 DailyVal 質感介面**：依造型稀有度（精選 / 奢華 / 尊爵 / 限定 / 究極）顯示對應發光色調與官方圖示，並自動標示目前 VP 是否足夠購買。
- **即時刷新倒數**：自動倒數今日商店與夜市剩餘時間。
- **夜市翻牌互動**：開放夜市時自動載入 6 張專屬折扣卡，支援單張翻牌與一鍵全部翻開。
- **造型詳情檢視**：點擊任一造型卡片，可切換**炫彩（Chroma）**並觀看**升級特效預覽影片**。
- **雙語切換**：內建繁體中文（`zh-TW`）與英文（`en-US`）即時切換。
- **安全性優先**：帳號密碼僅輸入在 Riot 官方頁面（`auth.riotgames.com`），支援二階段驗證（2FA），本工具僅在本機記憶體解析約 1 小時後失效的暫時 Token，不儲存任何密碼或憑證。

## 快速啟動

1. 雙擊資料夾中的 `start.bat`（或在終端機執行 `powershell -ExecutionPolicy Bypass -File .\server.ps1 -OpenBrowser`）。
2. 瀏覽器會自動開啟 `http://localhost:3847`。
3. 點擊 **「開啟 Riot 官方登入頁」** 完成登入，將跳轉後的完整網址（包含 `#access_token=...`）複製並貼回頁面，點擊 **「查詢今日商店」** 即可！
4. 若想先體驗畫面，可直接點擊 **「預覽示範（Demo）」**。

## 讓同一個 Wi-Fi 下的手機瀏覽器也能開啟（選用）

若希望用手機瀏覽器連到電腦上的 VALSHOP：
1. 以「系統管理員身分」開啟 PowerShell，切到本專案資料夾並執行：
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\server.ps1 -BindHost "+" -Port 3847
   ```
2. 查詢電腦的區域網路 IP（`ipconfig` 中的 IPv4 位址，例如 `192.168.1.100`）。
3. 在手機瀏覽器輸入 `http://192.168.1.100:3847` 即可使用。

## GitHub Pages 部署與手機隨時查詢（選用）

本專案已內建 `.github/workflows/deploy-pages.yml`，推送至 GitHub 後於專案 `Settings -> Pages -> Source` 選擇 **GitHub Actions** 即可自動發佈靜態網頁：
- **Demo 預覽模式**：在 GitHub Pages 上可直接於瀏覽器運作（即時讀取 `valorant-api.com`）。
- **查詢真實 Riot 帳號**：因 Riot API 阻擋瀏覽器跨網域（CORS）請求，若想直接從 GitHub Pages（含手機 4G/5G）查詢真實帳號商店，可將專案內的 `cloudflare-worker/worker.js` 貼到免費的 [Cloudflare Workers](https://workers.cloudflare.com/) 部署，並把得到的 Worker 網址貼到網頁上的「遠端查詢代理網址」即可；或者直接於 Windows 電腦雙擊 `start.bat` 在本機執行。

> 注意：因 Riot Games 未提供官方公開的每日商店 API，本工具採用與社群商店查詢器相同的 Riot 客戶端 API 端點（僅讀取商店與錢包資訊），請僅供個人查詢使用。
