---
'repoctl': patch
'@icebreakers/monorepo': patch
---

修复 npm staged 版本冲突被误判为延迟可见的问题。发布器现在会立即保存已接受的上传证据并给出 staged 记录处理与源恢复指引，避免无效等待 registry 可见性超时。
