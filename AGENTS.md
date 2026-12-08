# AGENTS.md

仓库：`react-liveManage-project`。

这是新协作者和新 AI 会话的**唯一冷启动入口**。  
本项目 harness 的中心思想是：

- **主 3 · Handoff（可交接）**：只读本文件（外加仓库内脚本），约 30 分钟内应能安全新增一个字段或同类模块；路径靠配方，不靠口述。
- **副 4 · Spec-Trace（规格追溯）**：可验收行为必须有稳定 `REQ-*`，且被测试引用；`pnpm check-spec`（经 `pnpm verify`）拦住「改了行为却对不上需求 / 孤儿 ID」。

业务（主播 / 场次）只是载体，用来验证门禁；不要把时间花在堆 CRUD 表面上。

## 1. 先跑起来（前 5 分钟）

```bash
pnpm install
pnpm dev                 # http://localhost:5173，默认 MSW mock
pnpm verify              # 提交前唯一总门禁（含 check-spec）
```

演示账号：

- 管理员：`admin@live-ops.test` / `Admin#Live01`
- 观察员：`viewer@live-ops.test` / `View#Only02`

常用命令：`pnpm test`、`pnpm typecheck`、`pnpm lint`、`pnpm check:layers`、`pnpm check-spec -- --strict`、`pnpm new-module -- <name>`、`pnpm add-field -- <module> <field> <type>`。

## 2. 怎么放代码（第 5–10 分钟）

三句话即可：

1. **页面组合，ops 承载业务，core 放可复用能力**——`pages` 不要堆规则；`ops/<name>` 之间不要互相 import；`core` 不认识任何 ops。
2. **网络只有一个出口**：`src/core/http/request.ts`。页面 / hook / 组件里直接 `fetch` 算违规（`verify` 会拦）。
3. **契约是唯一真相**：字段与错误码写在 `src/core/http/contracts.ts`；MSW handler 必须按契约校验，mock 不能用来绕过状态机、权限或冲突规则。

`pnpm check:layers` 会用负向探针确认分层没被静默绕过。

## 3. 硬红线

**Handoff 相关**

- 禁止靠删测试、跳过测试或放宽断言「糊弄」门禁变绿。
- 禁止在组件或 hook 中直接请求网络（破坏唯一出口与可交接约定）。
- 修 bug 必须先补能复现的失败测试。

**Spec-Trace 相关**

- 新增或修改可验收行为时，必须更新 `specs/requirements.md`，并在测试中引用对应 `REQ-*`。
- 禁止留下未被引用的需求 ID，也禁止测试里出现规格不存在的孤儿 ID（`check-spec --strict`）。

**其余**

- 禁止 `any`、`@ts-ignore`、无理由 `eslint-disable`。
- 禁止跨 ops 模块 import、core 依赖 ops、pages 依赖 app、ops 依赖 app。
- 禁止直接改内存数据绕过 handler 的权限、状态机或冲突校验。

## 4. 新模块配方（主 Handoff · 第 10–25 分钟）

每一步都要让 **副 Spec-Trace** 同时成立（先有 REQ，测试钉住）。

1. 在 `specs/requirements.md` 定义稳定需求 ID 与可验收行为（**副**）。
2. 运行 `pnpm new-module -- <name>`（**主**）。
3. 先在 `core/http/contracts.ts` 增加 schema，再写**会失败**的契约测试，测试字符串含 `REQ-*`（**副**）。
4. 增加 seed/db 与 handler，并从 `handlers/index.ts` 注册。
5. 在 `ops/<name>/api.ts` 只通过 `request` 暴露类型安全接口。
6. 页面只依赖该 ops 公共入口；禁止依赖其他 ops。
7. 跑 `pnpm verify`：分层负向探针 + **check-spec** 都必须过。

## 5. 加字段配方：`streamers.tier`（主 Handoff）

1. `pnpm add-field -- streamers tier "S|A|B"` 获取检查单（**主**）。
2. 修改 `core/http/contracts.ts` 的 `streamerSchema`，先决定必填、可选、默认值与兼容策略。
3. 在契约测试引用对应需求 ID，先验证非法值失败、合法值成功（**副**）。
4. 更新 seed 和 handler；不得在 handler 另写一份字段校验。
5. 更新 `ops/streamers` 的表单/列定义和用户文案。
6. 若需求变化，同步 `specs/requirements.md`，运行 `pnpm check-spec -- --strict`（**副**）。
7. 最后运行 `pnpm verify`。若改坏 `tier` 枚举，契约测试应当失败。

## 6. 交付前检查

- `pnpm verify` 全绿（必须看到 spec 步骤通过）。
- 新逻辑有真实错误分支测试；全部 `REQ-*` 可追溯且无孤儿 ID（**副 4**）。
- 另一个人只读 `AGENTS.md` 能复述加字段 / 新模块步骤（**主 3**）。
- viewer 写操作在接口层为 403。
- 状态机、单直播、停用主播、时间冲突与删除限制仍由 handler 强制执行。
- diff 中没有生成物、调试日志或无关改动。
