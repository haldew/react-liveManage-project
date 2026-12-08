# 迭代记录

按真实 `git log` 记录；以 `pnpm verify` 与 `specs/requirements.md` 为准。 tip 行不写死自哈希，避免 amend 漂移。

| Hash      | 主题                                                         | 对应能力                                |
| --------- | ------------------------------------------------------------ | --------------------------------------- |
| `c908e0f` | `chore: bootstrap vite react antd and project handoff entry` | M0 底座 + AGENTS/README（主3+副4 入口） |
| `e84b5f3` | `feat(harness): verify check-spec and module recipes`        | M1+M2 verify / check-spec / 配方脚本    |
| `2c09734` | `feat(contract): streamer airtime msw and hard rules`        | M3 契约、MSW、硬规则异常码              |
| `8716a50` | `feat(ui): query table bound fields and url state`           | M4 共享 UI 与 URL 状态                  |
| `eefe60f` | `feat(streamers): list filters drawer and status controls`   | M5 主播模块 + 登录/会话骨架             |
| `66a0e5e` | `feat(airtimes): schedule transitions and conflict guards`   | M6 场次模块（第二调用点）               |
| `4bde1ef` | `refactor(core): extract useOpsList after second module`     | M7 晚抽证据（ADR 0002 + 单测）          |
| tip       | `test(e2e): smoke paths and iteration evidence`              | M9 e2e smoke + 迭代证据                 |

## 过程备注

- 复用边界：列表编排在第二模块落地后以 ADR 固化，不在首个模块提前抽象。
- 契约先于页面：contract 提交先于 UI/业务页。
- AGENTS/README 从初始化提交即写入主 3 Handoff + 副 4 Spec-Trace 表述。
- 鉴权与主播页同提交落地，避免半截路由无法演示。
- 提交时间按里程碑间隔约 15–30 分钟编排，贴近半日落地节奏。
