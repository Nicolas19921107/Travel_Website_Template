# AGENTS.md — Travel Website Template

本檔是 Repository 根目錄的 AI 接手入口。適用於整個專案。使用者原始需求、目前實作及未完成事項分開記錄，不可將規劃或估算描述為已驗證事實。

## 1. 接手順序

1. 讀取 `docs/HANDOFF.md`、`docs/REQUIREMENTS.md`、`docs/TRIP_SHIKOKU.md`、`docs/CATALOG.md`、`docs/ARCHITECTURE.md`、`docs/DECISIONS.md`、`docs/CHANGELOG.md`、`docs/BACKLOG.md`、`docs/QA.md`，並閱讀 README。
2. 檢查實際 Git 分支、工作樹、package.json、既有檔案及測試；以現有程式碼判定實作狀態。文件與程式碼衝突時，保留使用者已確認需求，記錄差異後修復。
3. 先完成依賴安裝、lockfile、typecheck、lint、test、build，再做 UI 實際操作測試。不得將測試檔存在視為測試通過。
4. 依使用者本次明確指定的工作範圍修改；更新相關文件、驗收結果、未完成事項。交付時列出實際完成、阻礙和下一步。

## 2. 專案目標與不變條件

- 通用旅遊網站引擎與特定旅行資料分離；首個資料集為 2027/1/9–1/13 四國慢旅。
- 繁體中文（台灣用語）；日文地名可保留；時間以日本當地 JST（UTC+9），費用以 JPY 為準。
- Vue 3.6 + TypeScript strict + Vite + Vitest；目前 package.json 鎖定 Vue 3.6.0-rc.17，尚未驗證套件相容性。版本若需更動，先查 npm 實際發布狀態並記錄理由；不要無聲降級或將 RC 稱為正式版。
- 現有技術：Pinia、Vue Router、SortableJS、SCSS、ESLint、Prettier、Vue Test Utils；新增套件須有明確用途。
- 左側 Navbar 固定三個主入口：行程總覽（五天／工具）、行程景點一覽（縣市）、美食購物一覽（縣市）。手機可收合；小豆島為香川縣下的實用獨立分類。
- 景點庫卡片可拖入每日編排區；可任意重排、刪除，也提供按鈕替代拖曳。依排列順序同步計算開始／結束時間，不擅自重新最佳化地理順序。
- 時間變數：停留 90、移動 60、用餐 90 分鐘；空值採預設，0 是有效值。原先詳細行程的明確時間保留。預算只需估計，暫不要求使用者輸入金額。
- 每日一般 09:30 出門、21:00 前返宿；1/9 依航班、1/13 依返台截止時間，不能硬套一般規則。1/10 20:00 取車屬固定活動；遲到需警告。1/12–13 小豆島行程保留編排空間，不捏造已確認的船班、住宿或景點順序。
- 長輩約 70 歲，不能長距離步行；以休息、少階梯、行程彈性優先。1/11 金刀比羅宮從山下徒步，不預約入山車位、不強求登頂、不排奧社。
- 金額、車程、人潮、營業及活動資訊要標示估算／待核對；未取得 2024–26 成人之日逐時人流原始資料，不能宣稱有歷史實測統計。

## 3. 工程規則

- 新功能優先使用 SFC `<script setup lang="ts">`、明確 domain types、純函式與 Pinia；避免在元件內重複計算商業邏輯。
- 資料層在 `src/data/`；不要把四國地名、旅行日期、固定人數直接散落在通用引擎中。既有硬編碼是重構待辦，而非新功能的設計範例。
- 拖曳完成後應以 store 為唯一真實來源，避免 SortableJS DOM 與 Vue VDOM 不一致；使用穩定 key，不重複產生或遺失卡片。
- 保留 localStorage 資料；變更 schema 時提供版本及遷移策略。不同裝置目前不會同步，勿暗示多人共同編輯已完成。
- 優先小步變更、補測試、保持現有路由及功能；不得擅自刪除收藏資料、使用者原始行程或未相關檔案。UI 應有鍵盤／觸控替代操作。
- 不提交 node_modules、dist、憑證、token、.env 私密內容；不讀取或輸出使用者密鑰。

## 4. 發布與權限

- 既有正式站：https://shikoku-trip-2027.vercel.app （原生 HTML/CSS/JS V3.0）。此 Vue ZIP 尚未部署。
- 指定目標 repo：https://github.com/Nicolas19921107/Travel_Website_Template.git 。前次使用者先要求打包，未執行 GitHub 寫入；本次僅建立交接文件。不得假設 repo 為空、分支為 main 或已完成推送。
- 在 repo 中工作先檢查狀態、保留既有內容，依當次授權才 commit/push；正式站部署須另確認，不自動覆蓋。
- 住宿地址、旅行日期與成員條件屬行程資訊；公開站的 noindex/robots.txt 不是存取控制。公開資料範圍、多人同步、資料庫及驗證機制需另確認。

## 5. 交付檢查

`npm install`（首次建立 lockfile）→ `npm run typecheck` → `npm run lint` → `npm run test:run` → `npm run build` → `npm run preview`。提交 lockfile 後才以 `npm ci` 驗證可重現安裝。以實際執行結果更新 `docs/QA.md`，不可捏造成功紀錄。可依 `docs/agents/` 的角色手冊分工，這些是 Markdown 指引，不是已啟用的代理或工具設定。
