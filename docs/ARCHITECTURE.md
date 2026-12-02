# 實際架構與程式碼導航

## 版本基準

`package.json` version 3.0.0，Vue 3.6.0-rc.17（含 overrides）、Vue Router ^4.5、Pinia ^3、SortableJS ^1.15.6。Vite ^6.3、plugin-vue ^5.2、TS ~5.8.3、vue-tsc ^2.2.10、Vitest ^3.2、Vue Test Utils ^2.4.6、jsdom ^26.1、sass、ESLint9、Prettier3。Node >=22.12。以實際 package.json 為準；未生成 lockfile，範圍依賴的解析版本未驗證。`.npmrc` legacy-peer-deps=true 是 RC 相容性權宜設定，非已驗證解法。

## 模組責任

| 路徑 | 實際用途 |
|---|---|
| src/main.ts / App.vue | 初始化 Vue、Pinia、router 與 Layout |
| src/layouts/Sidebar.vue | 左側三大入口、手機選單 |
| src/router/index.ts | hash router：`/`、`/day/:id`、`/catalog/:kind/:region`、`/tools/:section` |
| src/views/Overview.vue | 五天總覽、摘要、住宿及租車資訊、連結 |
| src/views/DayView.vue | 日程說明、區域／類型／搜尋篩選，PlannerBoard、d11備案 |
| src/views/CatalogView.vue | 分區資料、目標日期、搜尋及自訂收藏 |
| src/components/PlaceCard.vue | 景點顯示、拖曳 handle、加入事件、地圖連結 |
| src/components/PlannerBoard.vue | SortableJS clone/reorder、時間欄位、預算、超時、固定活動 |
| src/components/BackupPlanner.vue | 琴平備案篩選、加入晚餐前 |
| src/views/ToolsView.vue | 國道試算與準備清單（國道試算不自動寫入每日交通） |
| src/data/places.ts | 60張內建卡片，推薦時間不等於編排預設90分 |
| src/data/trip.ts | Trip、五天、預設行程、links、tasks |
| src/types/travel.ts | Place、Entry、Day、Plan、Trip |
| src/utils/planner.ts | DEFAULTS、effective、clock、formatTime、estimatedPrice、calculate、reorder、parseMinutes |
| src/stores/travel.ts | Pinia plans/custom/checked、增刪重排更新、LocalStorage |
| src/styles/main.scss | 全站樣式與RWD |
| tests/*.test.ts | 引擎、store、PlaceCard 測試 |
| scripts/smoke.mjs | 不需 Vue 的 Node TS 引擎 smoke |
| vite.config.ts | Vite + Vitest 共用設定，jsdom 測試環境 |
| vercel.json / public/robots.txt | SPA rewrite、noindex、robots（非權限控制） |

## 資料流

`trip / places → Pinia store → DayView 或 CatalogView → PlannerBoard → calculate(plan,day,catalog) → 時間與費用 UI`。SortableJS onAdd 取得卡片 ID 並呼叫 store.add；onUpdate 還原 DOM 順序後交由 store.move 改變 reactive entries。PlaceCard 按鈕也走同一 store。Overview 使用同一 calculate 函式。新增／修改後 deep watch 儲存 plans、custom、checked。

型別要點：Entry 有唯一 key、可選 placeId/name、kind (`place|meal|activity|fixed`)、nullable stay/move、optional fixedStart；Plan 有 start/end、people、returnMinutes、entries。Day 有 transport、perPersonTransport、deadline、notes。Place 具有 price nullable、recommended、note、query；Maps URL 是搜尋連結，不是路線 API。

## 狀態遷移

Vue key `travel-template-shikoku-v3`，資料 version 1；舊原生站 key `shikoku-planner-v2` 與 `shikoku2027`。目前不會自動導入舊使用者修改。勿直接覆蓋；設計顯式備份、版本檢查、匯入及 schema 驗證再遷移。現有 restore 僅簡單檢查 entries/start，深層型別驗證待加強。

## 通用化尚未完成的地方（原始碼已觀察）

- Overview 住宿地址／航班、Sidebar 手機標題及日數字串、DayView d11、BackupPlanner d11／備案常數、ToolsView 香川通行費、store key 都仍帶特定旅行假設。將旅遊 metadata、固定活動、交通表、備案規則及 storage namespace 逐步抽至資料層；不應宣稱已完全可插拔。
- `CatalogView` spots 篩選排除美食但仍含購物（沿用 V3.0 行為）；若要互斥分類需確認或明確記錄產品決策。
- `BackupPlanner` 的候選試算依使用者輸入下山時間，但加入時保留原主行程的結束時間，可能與試算不同；加入後提醒核對，應補驗收及一致性設計。
- `Plan.people`、時間格式、restore schema、跨午夜與固定活動截止的輸入邊界需要驗證。空 plan 顯示出發時間及¥0，需確認 UX。
- 卡片庫與每日編排同頁，但目前不設跨日拖曳同步或多人協作；可透過各頁選擇目標日期重新加入。

## AI 匯入與地圖

`/#/create` 透過 `/api/import-trip` 取得 Gemini 的草稿資料；確認後由 Pinia 建立旅行與日期。自建旅行及啟用中的旅行 ID 放在 `travel-template-imports-v1`，四國資料沿用原 key。既有 PlannerBoard 以目前旅行的 catalog 與 plans 編排。`/#/map` 依日期或地區查詢 Google Places，僅在目前地圖頁的記憶體內快取定位結果。
