# 接手摘要（2026-12-02）

目前版本已移除網站內建範例，首次開啟可建立空白旅行。下列內容為原交接紀錄。現況以 README 與 QA 最新條目為準。

## 現況

使用者由四國旅行規劃延伸出可重複使用的旅遊網站專案。網站原生 V3.0 已部署到 Vercel；後續交付 Vue 3.6 RC + TS 重構 ZIP（32 個檔案，未安裝依賴），尚未完成完整驗收或 GitHub 推送。這份交接包以實際 ZIP 原始碼為基礎，新增文件，不改動功能邏輯；保留原始 README 內容。

| 項目 | 狀態 |
|---|---|
| 正式站 | 原生 V3.0；前次部署 READY、HTTP 200，非本次重新查驗 |
| Vue 遷移 | SFC、router、Pinia、資料層、工具函式、測試檔已存在 |
| 內建資料 | 60 張收藏（原 24＋小豆島 36）；60 張為實際程式碼內建筆數，不代表全部地圖收藏均已辨識 |
| 測試 | 之前核心 strict 編譯與 Node smoke 通過；完整 Vitest、SFC typecheck、lint、build、瀏覽器拖曳未執行 |
| 依賴 | npm registry DNS 阻礙；無 package-lock.json；Vue RC peer 相容性待驗證 |
| GitHub | 目標 Travel_Website_Template，沒有已確認 commit、branch 或推送 |
| 正式部署 | Vue 版尚未部署；保持原生 V3.0 不受影響 |

來源網址：<https://shikoku-trip-2027.vercel.app>；目標 repo：<https://github.com/Nicolas19921107/Travel_Website_Template.git>。

## 最重要的下一步

先安裝並驗證依賴，修正測試／型別／建置問題；再做瀏覽器 DnD、固定時間、空值與零值、行動版、資料持久化驗收。不要先增加大型功能。特別檢查 `BackupPlanner.vue` 加入備案後是否與目前行程的實際時間一致。使用者並未確認小豆島渡輪、住宿、還車或餐廳時段，不應自行填死。

## 文件索引

- `../AGENTS.md`：所有 AI 必讀工作規範。
- `REQUIREMENTS.md`：已確認產品需求、估算約定與範圍。
- `TRIP_SHIKOKU.md`：旅行討論的結果、備案、來源限制。
- `CATALOG.md`：從 Vue 資料層抽出的完整卡片清單。
- `ARCHITECTURE.md`：實際程式結構、資料流與待解耦位置。
- `DECISIONS.md`：決策紀錄（使用者確認 vs 實作預設）。
- `CHANGELOG.md`：規劃、部署及重構的歷程。
- `BACKLOG.md`、`QA.md`：優先級與驗收標準。
- `agents/`：前端、QA、資料與發布角色手冊；可選擇性委派，不代表實際有多代理執行。

## 續接提示詞

> 請先讀 AGENTS.md 與 docs/HANDOFF.md，依 README 安裝套件並逐項完成 docs/QA.md 的待驗證項目。先回報實際 repo 狀態及版本，再修正錯誤、更新文件。保留既有旅遊資料、V3.0 正式站與使用者需求。不要捏造驗證結果，也不要未經授權推送或發布。
