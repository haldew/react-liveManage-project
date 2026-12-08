# react-liveManage-project

直播运营控制台样板。业务只是薄载体（主播 + 排期开播场次）。

## 中心思想：主 3 Handoff + 副 4 Spec-Trace

本仓库的 harness 选择很明确：

| 优先级 | 哲学                       | 一句话                                                                    | 仓库里对应什么                                                                                         |
| ------ | -------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **主** | **Handoff（可交接）**      | 换人或换一个新 AI 会话，只读仓库也能在约 30 分钟内安全加字段 / 加同类模块 | [`AGENTS.md`](./AGENTS.md)、`pnpm new-module`、`pnpm add-field`、冷启动配方                            |
| **副** | **Spec-Trace（规格追溯）** | 没有被测试引用的需求 ID 不准进主线；改行为不改 REQ 会红                   | [`specs/requirements.md`](./specs/requirements.md)、测试里的 `REQ-*`、`pnpm check-spec`（进 `verify`） |

**主哲学管「能不能接手」**：文档与脚本必须让下一个人（或下一个会话）按配方改，而不是靠口述。  
**副哲学管「改得对不对得上需求」**：每条可验收行为有稳定 `REQ-*`，且至少被一条测试钉住。

二者合在一起才是交付物：Handoff 负责路径，Spec-Trace 负责证据。直播业务只用来证明门禁拦得住真实冲突（状态机、并行 live、排期重叠等），**不是**再做一个厚 CRUD 后台。

> 不要把它当成「又一个完整运营后台功能展示」。评分锚点是交接成本、追溯门禁与证据，不是功能清单。

## 项目特点

| 点             | 说明                                                                 |
| -------------- | -------------------------------------------------------------------- |
| 主：Handoff    | 只读 `AGENTS.md` 应能完成加字段 / 新模块；脚本给出检查单与下一步     |
| 副：Spec-Trace | `REQ-*` 必须出现在测试或 e2e 中；孤儿 ID / 未引用 ID → `verify` 失败 |
| 契约先于 UI    | Zod 在 `core/http/contracts.ts`；MSW 按契约校验；异常码可测          |
| 业务故意薄     | 两实体够演示硬规则即可；不做礼物、弹幕、推流、大盘                   |
| 证据可核对     | `docs/iteration-log.md`、git log、`pnpm verify` 一次跑完             |

硬规则（接口层强制，不只藏按钮）：

- 同主播同时最多一场 `live` → `STREAMER_ALREADY_LIVE`
- 场次状态机非法边 → `INVALID_TRANSITION`
- 非终态不可删 → `AIRTIME_NOT_TERMINAL`
- 停用主播不可建场 / 开播 → `STREAMER_INACTIVE`（422）
- 同主播非终态时间窗重叠 → `SCHEDULE_CONFLICT`
- viewer 写操作 → 403（UI 无写入口）

## 上手

需要 **Node.js 22+** 与 **pnpm 12+**。

```bash
pnpm install
pnpm dev          # http://localhost:5173 ，默认 MSW mock
pnpm verify       # 提交前唯一总门禁（含 check-spec）
```

| 角色   | 邮箱                   | 密码           | 能力                  |
| ------ | ---------------------- | -------------- | --------------------- |
| 管理员 | `admin@live-ops.test`  | `Admin#Live01` | 读写、开播/强制结束等 |
| 观察员 | `viewer@live-ops.test` | `View#Only02`  | 只读；写接口 403      |

登录页有快捷按钮。刷新后会话从 `sessionStorage` 恢复。

### 常用命令

```bash
pnpm verify                 # lint + layers + typecheck + format + test + check-spec + build
pnpm test                   # Vitest（测试中应出现 REQ-*）
pnpm check-spec -- --strict # 副哲学硬门禁：追溯 / 孤儿检测
pnpm check:layers
pnpm new-module -- <name>   # 主哲学：新模块骨架
pnpm add-field -- <module> <field> <type>  # 主哲学：加字段检查单
```

可选 e2e（**不进** `verify`）：

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

## 重点：面试 / 验收怎么走

### 5 分钟路径（先讲哲学，再点业务）

1. **主 3**：打开 [`AGENTS.md`](./AGENTS.md)，说明冷启动目标；跑 `pnpm add-field -- streamers tier "S|A|B"` 展示配方产物。
2. **副 4**：打开 [`specs/requirements.md`](./specs/requirements.md)，指出测试文件中的 `REQ-*`；说明 `check-spec` 在 `verify` 里。
3. 跑 `pnpm verify` 建立绿基线。
4. **破坏实验（各打一枪）**
   - Handoff：页面里临时 `fetch` → lint / 门禁红
   - Spec-Trace：删掉某测试里的 `REQ-*` 字符串 → `check-spec` 红  
     再恢复，证明拦的是「接手路径」和「追溯」而不是业务 UI。
5. 业务约 90 秒即可：同主播第二场 `live`、viewer 无写入口、停用主播开播失败。

### 仓库怎么读（按哲学对照）

```text
# 主：Handoff
AGENTS.md                 冷启动唯一入口 + 配方
scripts/new-module.mjs
scripts/add-field.mjs

# 副：Spec-Trace
specs/requirements.md     REQ 源
scripts/check-spec.mjs    追溯门禁
src/**/*.test.*           必须引用 REQ-*

# 共用执行面
scripts/verify.mjs        总门禁（含 check-spec）
src/ops/*                 薄业务载体
src/core/http             契约与 MSW
docs/iteration-log.md     过程证据
docs/adr/                 取舍记录
```

### 加同类模块时（主副同时满足）

1. **副**：在 `specs/requirements.md` 登记 `REQ-*`
2. **主**：`pnpm new-module -- <name>`，按 `AGENTS.md` 配方做完
3. 契约 → 失败测试（带 REQ）→ MSW → `ops/*/api` → 页面
4. `pnpm verify` 全绿（含追溯）

## 技术栈

React 19 · Vite · Ant Design 6 · TypeScript strict · TanStack Query · Zod · MSW · Vitest · pnpm。

取舍见 [docs/adr/0001-stack-and-handoff.md](./docs/adr/0001-stack-and-handoff.md)；列表晚抽见 [docs/adr/0002-second-call-site.md](./docs/adr/0002-second-call-site.md)。

## 明确不做

礼物 / 弹幕 / 连麦 / 真实推流、图表大盘、多租户、OpenAPI 导出、视觉精修。
