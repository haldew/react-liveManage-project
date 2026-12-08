# Live Ops Console 可验收需求

> **副 4 Spec-Trace 的源文件。** 主哲学仍是 Handoff（见 `AGENTS.md` / README）；本文件只承载可追溯需求。  
> 每条 `REQ-*` 必须被测试或 e2e 引用；`pnpm check-spec -- --strict`（经 `pnpm verify`）为硬门禁。

## 主播

- **REQ-STR-001**：主播由统一 Zod 契约描述（含可选 `tier`）；房间码为 `LIVE-####` 或字母数字；列表支持关键词/状态筛选与分页（条件写入 URL）。
- **REQ-STR-002**：管理员可创建与编辑主播；入参出参均经契约校验。
- **REQ-STR-003**：`inactive` 主播不得创建场次或开播，接口返回 `422 STREAMER_INACTIVE`。

## 场次（排期 + 直播生命周期）

- **REQ-AIR-001**：可为 active 主播创建待开播场次；须含主播、标题、起止时间；结束时间晚于开始；列表可按状态筛选分页。
- **REQ-AIR-002**：状态机仅允许 `scheduled→live|cancelled`、`live→ended|dropped`、`dropped→ended`；`forceEnd` 记 `forceEnded=true`；非法边返回 `409 INVALID_TRANSITION`。
- **REQ-AIR-003**：同一主播任意时刻最多一场 `live`；重复开播返回 `409 STREAMER_ALREADY_LIVE`。
- **REQ-AIR-004**：仅 `ended` / `cancelled` 可删；其余返回 `409 AIRTIME_NOT_TERMINAL`。
- **REQ-AIR-005**：同主播非终态场次时间窗不得重叠；冲突返回 `409 SCHEDULE_CONFLICT`。

## 鉴权与交接

- **REQ-AUTH-001**：admin / viewer 两档；viewer 无写入口，写接口返回 `403`。
- **REQ-HANDOFF-001**：只读 `AGENTS.md` 可按配方加字段/新模块；`new-module` / `add-field` 给出骨架、追溯提示与 `verify` 命令。
