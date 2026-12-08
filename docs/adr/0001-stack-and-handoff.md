# ADR 0001：可交接优先，需求追溯配套，业务为载体

状态：已采纳

## 决策

Harness 以 **可交接（Handoff）** 为首要目标，以 **需求追溯（Spec-Trace）** 为配套约束：

- 可交接：`AGENTS.md` + `new-module` / `add-field` 配方，使新会话可在约 30 分钟内安全改动。
- 需求追溯：`specs/requirements.md` 的 `REQ-*` 必须被测试引用；`check-spec` 进入 `pnpm verify`。

技术栈采用 React、TypeScript、Ant Design、TanStack Query、Zod 与 MSW。页面只做组合，业务进 `ops/*`，可复用能力进 `core`；HTTP 契约集中在 `core/http`。直播主播 / 场次仅作薄载体，用来演示可拦截的硬规则，不追求运营后台功能厚度。

## 理由

面试与协作真正要证明的是「接手成本」和「改错会被拦住」，不是又一份 CRUD 清单。可交接保证路径可复制；需求追溯保证行为与规格可核对。二者缺一都会退化成「文档好看」或「测试很多但无人能接手」。

## 后果

- 任何行为变更：先有 / 先改 `REQ-*`，再改契约与失败测试，最后才是 UI。
- 交付演示优先跑冷启动配方与 `check-spec` 破坏实验，业务操作只作短举证。
- 便利性抽象（如列表 hook）必须服从第二调用点与可验证边界，见 ADR 0002。
