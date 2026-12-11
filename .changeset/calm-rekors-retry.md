---
"@icebreakers/monorepo": patch
---

fix(release): 扩大 provenance 临时故障的重试窗口

Rekor 和其他 registry 短暂返回 5xx 时，发布会在注册表对账后执行五次有界尝试。
