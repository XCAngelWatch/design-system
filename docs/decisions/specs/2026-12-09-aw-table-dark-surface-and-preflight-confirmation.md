# 2026-12-09 AWTable 暗色镶嵌表面与危险动作异步预检确认决策

## 背景

1. **暗色模式下卡片镶嵌表格与卡片列表底板的表面层级**：在 Light 模式下，`--aw-bg` 与 `--aw-bg-elevated` 同为 `#FFFFFF`，表格放入 `.framed` / `.tableWrap` 卡片容器时视觉浑然一体；而在 Dark 模式下，`--aw-bg-elevated` 为 `#1B1F27`、`--aw-bg` 为 `#14171D`、`--aw-fill-1` 为 `#1B1F27`、`--aw-fill-4` 为 `#171A20`。若 `AWTable` 表体单元格使用 `--aw-bg`（`#14171D`），放入 `--aw-bg-elevated`（`#1B1F27`）容器时会与表头、外框和吸底滚动条形成双色内陷断层；同时，承载独立卡片的凹陷列表托盘（如消息中心卡片流）若使用 `--aw-fill-1`（暗色 `#1B1F27`），在暗色下会与卡片表面撞色。
2. **危险行动作的前置异步校验与确认闭环**：`AWTable` 强制要求所有 `danger: true` 动作必须提供 `confirmation` 并进入统一确认框（默认焦点落在 `cancel`）。部分管理领域（如角色删除前先查询关联账号数量 `getRoleUserCount`）需要先执行一次只读异步预检：当存在关联资源时仅弹出阻断提示并中止流程，不应打开危险确认框；仅当预检通过时才弹出单一危险确认框。此前同步签名迫使业务页降级为普通非 `danger` 动作以自行串联预检与弹窗，导致危险动作失去菜单底部分隔区与危险色语义。

## 决策

1. **表面色分工（不改动现有核心 Token 色值）**
   - `AWTable` 容器、表体单元格（含左右冻结列与空状态占位单元格）及吸底滚动条统一消费 `--aw-bg-elevated`（Light `#FFFFFF` / Dark `#1B1F27`），与卡片容器及表头保持同一抬升平面；悬停态继续使用 `--aw-table-row-hover`（Dark `#21262F`），选中态使用 `--aw-primary-bg`。
   - 需要承载 `--aw-bg-elevated` 卡片的内陷底板容器（如消息列表托盘、抽屉摘要底板）统一消费 `--aw-fill-4`（Light `#FCFCFC` / Dark `#171A20`），避免在暗色下与 `--aw-bg-elevated` 同色。

2. **行动作确认支持同步或受锁保护的异步预检（`confirmationPreflight`）**
   - 保持“所有 `danger: true` 行动作不得无确认直发写入、每次操作最多出现一次确认框、默认聚焦取消按钮”的安全不变量。
   - `AWActionDefinition<T>.confirmation` 签名扩展为 `(record: T) => AWActionConfirmation | null | Promise<AWActionConfirmation | null>`（其中 `description` 支持 `ReactNode`）：
     - 点击触发瞬间同步获取同一把 `rowKey + actionId` 防重锁，异步预检期间同样阻止重复触发并展示行忙碌态；
     - 返回 `null`（或解析为 `null`）表示领域预检已给出阻断反馈（如角色仍有关联账号不可删除），执行器立即释放锁并按焦点恢复策略归还焦点，不打开确认框、也不调用 `onExecute`；
     - 解析为确认配置且表格上下文仍有效时，进入标准单一确认框；若等待期间 `contextKey` 变化、组件卸载或该动作已变为不可用，静默丢弃预检结果并释放锁。

## 同步范围

- 源契约：`contracts/tms-web-ui.json` 及 `scripts/check-consumer-contract.js`
- 组件规范：`docs/components/aw-table.md`、`docs/components/aw-table-interactions.md`、`AI_DESIGN_SYSTEM.md`
- 消费者同步：`tms2.5-web-ui/docs/design-system/source-contract.json`、`docs/design-system/aw-table.md`、`src/components/AWTable/`、`src/theme/components.ts`、`src/pages/roles/RolesPage.tsx` 与 `src/pages/messages/MessageCenterPage.module.css`
