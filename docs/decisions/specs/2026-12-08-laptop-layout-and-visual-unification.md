# 2026-12-08 笔记本视口适配、视觉统一与公共原语规范决策

## 背景

管理后台高频运行在 1280×800、1366×768 与 1440×900 笔记本屏幕上，扣除系统与浏览器界面后可视高度通常仅 620–790px。此前规范虽要求短视口优先呈现常用操作与首条结果，但存在以下瓶颈：

1. `AWTableFilters` 即使只有 1–3 个基础条件且无高级条件，也固定生成带分隔线的独立底栏（约 155px 高）；同时普通列轨道最小宽度 `224px` 在“240px 侧栏 + 240px 机构栏”的 1280–1366px 笔记本上只能排下 2 列，导致 3–4 个基础筛选被迫拆成两行（约 230px 高）。
2. 全局密度 `uiStore.density` 缺少用户切换入口，短屏首次访问未自动采用紧凑档，且表格行内边距未分别映射 Ant Design v6 的 `small` / `middle` / `large` 三档 token。
3. `AWWizardFooter` 仅在移动端吸底，桌面短视口下向导主操作落入首屏之外，与表单页吸底操作栏不一致。
4. 带机构树的宽表页面在桌面端缺少收起机构栏的入口；表单与向导缺少统一的 `1120px` 内容宽度契约；`PageHeader` 操作区缺少统一的主次动作与窄屏收纳接口；详情与表单分区的标题层级、字段复制与执行汇总样式尚未统一。

## 决策

1. **筛选紧凑单行模式与列宽下限（`AWTableFilters`）**
   - 普通列轨道默认最小可读宽度调整为 `184px`（4px 网格对齐），上限保持 `320px`，最多 4 列：在 1366px 展开侧栏与机构栏时仍可单行容纳 4 列（`4 × 184 + 3 × 16 = 784px`），在 1280px 展开侧栏与机构栏时可单行容纳 3 列（`584px`）。显式 `field.layout.minWidth` 仍按跨度提高面板下限。
   - 新增 `layout: 'auto' | 'inline' | 'stacked'`（默认 `'auto'`）：当无高级筛选、基础字段总跨度不超过 3，且当前容器轨道有剩余空间（桌面精细指针且容器宽度 `> 575px`）时，将已应用计数、重置与搜索并入字段行尾并底部对齐，省去独立分隔线底栏；空间不足或存在高级筛选时自动回退为标准底栏。`expanded` 与 `onExpandedChange` 在无高级筛选时为可选。
   - 筛选控件高度在精细指针桌面端跟随全局密度 `controlHeight`（28 / 32 / 40px）；粗指针或容器 `≤ 575px` 仍保持至少 `44px` 触控目标。

2. **全局密度入口与短屏初始默认值**
   - 在应用外壳用户菜单提供密度切换（紧凑 28px / 默认 32px / 宽松 40px），持久化至 `uiStore.density`。
   - 当本地尚未保存显式密度偏好且初始视口高度 `≤ 800px` 时，初始密度默认取 `compact`；已保存用户或测试会话偏好时保持原值。
   - Ant Design `Table` 组件 token 显式对齐三档纵向内边距（紧凑 `5px`、默认 `9px`、宽松 `13px`），对应 32 / 40 / 48px 单行基准。

3. **桌面可折叠机构栏、向导全视口吸底与表单统一宽度**
   - `AWTreeListLayout` 在桌面端支持可选折叠机构栏（默认展开 240px），收起后释放横向空间并在结果区保留当前机构上下文提示与展开入口；`< 1200px` 窗口在未手动固定侧栏时允许主导航侧栏自动折叠为 `64px`。
   - `AWWizardFooter` 的吸底布局在桌面与移动端均保持 `position: sticky`，移动端 `< 768px` 避让 `56px` 底部导航与安全区，与上传表单底栏共享统一表面、边框与阴影。
   - `AWPageLayout` 新增 `width: 'full' | 'form'`（表单/向导正文最大宽度 `1120px`），吸顶 `PageHeader` 保持与内容区边缘对齐。

4. **页头结构化动作与详情/表单展示原语**
   - `PageHeader` 支持结构化 `actions`（`secondary` 在前、`primary` 在最后，窄容器自动收纳次要动作至更多菜单，危险动作保持分隔收纳且不在页头平铺）。
   - `AWTaskExecutionSummary` 提供内置统一卡片/列表样式与状态语义色映射。
   - 详情与表单共享 `AWDescriptions`（容器自适应列数、统一空值占位、长标识一键复制）、`AWDetailSection`（统一 `h2` 分区标题与局部加载/错误重试）、`AWFormSection` 与 `AWSummaryGrid`；`AWFormModal` 支持 `intro` 前置说明槽位与双列栅格。

## 同步范围

- 源契约：`contracts/tms-web-ui.json` 及 `scripts/check-consumer-contract.js`
- 组件规范：`docs/components/aw-table.md`、`aw-page-layout.md`、`aw-task-workflow.md`、`aw-form-modal.md`
- 静态站与双语词典：`project/demos/aw-table-filters.js`、`project/pages/{table,layout,wizard-page,page-header,i18n}.js` 及 `project/i18n/en-US/*.js`
- 消费者同步：`tms2.5-web-ui/docs/design-system/source-contract.json`、摘要文档、组件实现与 Playwright 视口回归
