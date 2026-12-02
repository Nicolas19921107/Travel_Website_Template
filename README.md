# Travel Website Template · 四國慢旅

Vue SFC + TypeScript 重構版，資料來源為已上線 V3.0（60 張收藏卡片，包括小豆島 36 張）。使用者已授權先交付 ZIP，不推送 GitHub、不變更 Vercel。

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

首次 npm install 會生成 package-lock.json，請提交後再用 npm ci。交付環境 npm registry DNS 失敗，尚無法安裝依賴、產生真正的 lockfile 或執行 Vue/Vitest/build，切勿視為已通過驗收。

## 架構
- `src/data`: 旅行資料、景點、預設行程與連結；可替換為其他旅行。
- `src/types`: 通用旅遊型別。
- `src/utils/planner.ts`: 無 Vue 依賴的時間、金額、排序計算。
- `src/stores`: Pinia 與本機儲存。
- `src/components`: 卡片、SortableJS 拖曳編排器、琴平備案。
- `src/views` / `src/router` / `src/layouts`: 獨立頁面、hash router、左側導覽。
- `tests`: Vitest 邏輯、store、元件測試。

## 行程規則
新卡片停留、用餐預設 90 分、移動預設 60 分，空值套用預設，0 有效。既有討論的明確時間保留；20:00 取車為固定時間，遲到警告。返程單獨設定；1/13 截止時間由使用者填寫。費用採 V3.0 暫估，非實際票價，不含住宿、租車、渡輪。備案以回到車旁且已用午餐為前提。沒有實際地圖路徑最佳化或多人同步。資料仍待確認。現有網站的 localStorage 與新版使用不同 key，不會自動遷移個人修改。

## 部署
`vercel.json` 已備妥；先本機測試，再由使用者確認發布。網站包含旅行日期及住宿地址，noindex 不是存取保護。

## 驗證紀錄
- 獨立資料與規劃引擎 TypeScript strict 編譯通過（全域 tsc 5.8.3）。
- Node 原生 TypeScript 執行的 smoke checks 通過：60 張卡片、36 張小豆島卡片、預設時間、零值、排序與金額。
- 完整 Vue SFC、SortableJS 實機操作、Vitest、ESLint、Vite build 尚未執行；npm registry 無法連線。
