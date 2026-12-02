# Travel Website Template

Vue 與 TypeScript 的空白旅行規劃網站。旅行、收藏和每日編排儲存在使用中的瀏覽器。

## 啟動

Node.js 22.12+ / npm。Vue 3.6 尚為預發行版本，依需求鎖定 3.6.0-rc.17（2026-12-02 npm 版本頁查得）；正式版上線後請重新驗證再升級。`.npmrc` 允許 RC 版與穩定 peer ranges 共存，仍須驗證相容性。

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run test:run
npm run build
npm run preview
```

專案保留 `package-lock.json`，可用 `npm ci` 安裝鎖定版本。

## 建立旅行、拖曳與地圖

- 在「行程總覽 → 建立旅行」貼公開網址，或貼上／上傳 PNG、JPG、WebP 截圖（3 MB 內）。確認 AI 擷取出的景點、旅行名稱與日期後建立。來源是動態分享清單且讀取失敗時，可以改用顯示地點名稱的截圖。
- 在日期頁用 ⠿ 把景點拖進編排區，或按「加入」。用 ⠿ 或上下箭頭調整順序，時間隨之重算。新旅行從空的每日編排開始，可從側欄切換自己建立的旅行。景點一覽和美食購物一覽提供「自訂卡片」。
- 在「行程總覽 → 景點分布地圖」按日期或區域篩選，再按「在 Google 地圖定位」。地圖會顯示可查到的圖釘；清單保留每個景點的 Google 地圖搜尋連結。

本機在 `.env.local` 設定，部署環境則使用 Vercel 環境變數：

| 變數 | 用途 |
|---|---|
| `GEMINI_API_KEY` | 後端 Gemini API 金鑰，供 `/api/import-trip` 使用。啟用公開部署的解析端點前，應由部署端限制存取或用量。 |
| `VITE_GOOGLE_MAPS_API_KEY` | 瀏覽器用金鑰，依網站來源限制，啟用 Maps JavaScript API 和 Places API (New)。 |
| `VITE_GOOGLE_MAPS_MAP_ID` | JavaScript 地圖 ID。本機測試可省略，預設使用 Google 範例 ID。 |

`npm run dev` 和 `npm run preview` 都提供本機解析端點。修改 `VITE_` 變數後須重啟開發伺服器，預覽則須重新建置。來源資料會傳送給 Gemini，搜尋用地點名稱會傳送給 Google Maps。

## 架構

### Claude 與 ChatGPT 的 MCP 草稿

在「建立旅行 → 查看 MCP 端點」複製網址。本機 Codex 使用 Streamable HTTP 連到本機網站的 `/api/mcp`。雲端連接器的端點格式為 `https://你的網域/api/mcp`。Claude 可在「Customize → Connectors」新增自訂連接器。ChatGPT 則在支援自訂 MCP 的帳號中新增伺服器，驗證方式選「No authentication」；實際可用性依帳號及工作區設定。

在 AI 聊天中貼網址或截圖，請它辨識景點後呼叫 `prepare_trip_draft`。點開回傳的連結，在網站確認並建立旅行。端點本身不需要網站帳號或模型 API 金鑰，並由聊天產品使用原有登入。工具僅組合草稿連結，最多 30 個景點，網站會在點擊「建立旅行」後儲存到該瀏覽器。草稿放在網址 fragment，持有草稿連結的人可讀取其中資料。

本機也可測試 `/api/mcp`，Claude 雲端連接器及 ChatGPT 遠端連線則需可連線的 HTTPS 端點。
- `src/data`: 旅行資料、景點、預設行程與連結；依使用者建立的旅行產生日期與預設編排。
- `src/types`: 通用旅遊型別。
- `src/utils/planner.ts`: 無 Vue 依賴的時間、金額、排序計算。
- `src/stores`: Pinia 與本機儲存。
- `src/components`: 卡片與 SortableJS 拖曳編排器。
- `src/views` / `src/router` / `src/layouts`: 獨立頁面、hash router、左側導覽。
- `tests`: Vitest 邏輯、store、元件測試。

## 行程規則
卡片停留與用餐預設 90 分鐘，移動預設 60 分鐘。欄位留空採用預設，0 是有效值。依編排順序計算時間，費用以 JPY 暫估。各旅行的日期、收藏與編排各自儲存。

## 部署

使用 `npm run dev` 開發，或執行 `npm run build` 後用 `npm run preview` 預覽建置結果。

## 驗證紀錄

最新驗證結果見 `docs/QA.md`。
