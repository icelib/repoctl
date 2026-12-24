---
"@icebreakers/monorepo": patch
"repoctl": patch
---

fix(release): 修复并发文档部署更新同一分支时，GitHub 返回 409 导致发布收尾中断的问题。仅在回读确认目标文件版本未变时重试，避免覆盖其他任务写入的进度。
