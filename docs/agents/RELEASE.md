# Git／發布接手角色

目標 repo https://github.com/Nicolas19921107/Travel_Website_Template.git，正式站 https://shikoku-trip-2027.vercel.app 目前原生 V3.0。先檢查實際 repo、branch、工作樹、remote 及權限，不假設已有 commit。只有當次使用者授權才 commit/push，保留無關既有檔案。完整測試通過後可按授權建立 preview，驗證公開/私人存取、路由、手機及資料，再經使用者確認才更新 production。禁止提交 secrets/node_modules/dist；鎖定真實 lockfile。發布紀錄必須包含真實 commit SHA、branch、deployment ID/URL、狀態及未完成驗收；noindex不等於權限保護。
