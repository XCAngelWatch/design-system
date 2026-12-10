# AngelWatch TMS AI 设计系统入口

本文件是未来 AI 编程、页面设计和组件实现的首读入口。目标是让 AI 不需要猜测项目约束，直接按当前设计系统范式开发。

## 先读顺序

> `CLAUDE.md` 与 `AGENTS.md` 是仓库操作规则权威，分别供 Claude Code / Codex 等 agent 自动加载；本文件是设计意图首读入口，三者互补。

1. `AI_DESIGN_SYSTEM.md`：当前入口，说明分域权威边界、页面范式和验收命令。
2. `CLAUDE.md` / `AGENTS.md`：仓库架构、静态 SPA 规则、禁用模式、运行校验、落地链接三体职责。
3. `docs/ai-coding-design-reference.md`：从既有设计与实现整理出的业务观察和组件选择参考；字段、状态、权限与 API 仍须回到后端/OpenAPI 核验。
4. `docs/evidence/angelwatch-business-capabilities.json`：带来源的机器可读设计快照；记录观察到的字段、状态、动作、权限及其设计映射，但不是业务契约。
5. `docs/evidence/figma-frame-manifest.json`：Figma canvas 覆盖、路由映射和 adopt / adapt / exclude / pending 结论。
6. `brand-spec.md`：品牌 token、字体、布局姿态和证据摘要（含证据 token → `--aw-*` 运行时映射）。
7. `docs/decisions/audits/2026-07-11-figma-legacy-gap-audit.md`：Figma 与旧系统的业务缺口、可借鉴流程和 TMS 1.0 隔离决定。

网页入口：

- `project/index.html#/ai-reference`：AI 开发入口页。
- `project/index.html#/overview`：设计系统概览。
- `project/index.html#/cases`：Figma / OpenDesign 证据到页面蓝图的映射。
- `project/index.html#/color`、`#/dark`、`#/i18n`：视觉 token、暗色主题、多语言规则。
- `project/index.html#/table`、`#/data-cards`、`#/drawer`、`#/feedback`、`#/tree-comp`：高频组件范式。
- `project/index.html#/dash-page`、`#/charts`、`#/user-mgmt-page`、`#/map-page`、`#/service-page`、`#/ops-page`：业务页面范式。

## 分域权威边界

不存在一条可覆盖所有问题的“仓库最高”全局排序，先判断正在解决哪类问题：

| 问题域 | 权威来源 | 本仓库的角色 |
| --- | --- | --- |
| 视觉 token、组件交互、无障碍、布局 | 当前 Design System 规范与 `contracts/` | 制定并检查设计契约 |
| 业务字段、状态、权限、API | 后端实现、OpenAPI 与后端领域契约 | 只保存带来源的设计观察；冲突时不得自行裁决 |
| 产品信息架构、页面范围、用户流程 | 已批准产品需求与 Figma / OpenDesign | 映射为页面蓝图；不把 mock 反向提升为产品决定 |
| 当前消费者实现事实 | `tms2.5-web-ui` 当前源码与测试 | 记录同步目标，不虚构尚不存在的包、目录或能力 |
| 历史背景 | `design-system-angelwatch` 与旧 Vue 2 / Element UI | 仅作历史证据，不能覆盖以上现行来源 |

后端/OpenAPI 或产品来源暂缺时，必须标记“待核验”并停止固化对应业务决定，不能用本仓 `project/pages/`、说明文档或 evidence manifest 互相引用完成自证。Figma 中标记为旧系统、废案、临时方案、占位图层、测试数据的内容不得进入最终规范。

## 当前产品定位

AngelWatch TMS 是面向 Android 终端管理的后台系统。核心场景是设备全生命周期管理、安全可控的应用 / 固件 / 策略分发，以及数据驱动的运营监控。

界面气质：专业、可信赖、清晰、高效、现代。不要做营销化大卡片、装饰插画或低密度展示页。

## 页面开发范式

| 场景 | 首选页面 | 必看参考 |
| --- | --- | --- |
| 数据列表 | 筛选栏 + 表格 + 批量条 + 分页 | `project/index.html#/list-page`, `#/table`, `#/row-actions` |
| 设备 / 应用详情 | 详情页或抽屉，保留列表上下文 | `#/detail-page`, `#/drawer`, `#/data-cards` |
| 统计分析 | 概览卡 + 图表 + 详情表 + 导出 | `#/dash-page`, `#/charts`, `#/ops-page` |
| 账户权限 | 树结构、角色、账号、权限矩阵、半选态 | `#/user-mgmt-page`, `#/tree-comp`, `#/cascader` |
| 推送 / OTA / 增值服务 | 任务列表 + 结果统计 + 失败明细 + 重试 | `#/push-page`, `#/ota-page`, `#/service-page`, `#/avatar-result` |
| 地图 / 围栏 / 轨迹 | 地图主视图 + 条件查询 + 结果面板 | `#/map-page`, `#/datepicker`, `#/tech-stack` |
| 国际化 | 静态站 zh-CN / en-US 双语言、一套页面结构、Intl.*Format 与 React/AntD 落地约束 | `#/i18n`, `docs/ai-coding-design-reference.md` |

登录后的业务页面使用 `AWPageLayout` 组织页头与正文。机构树与结果区使用 `AWTreeListLayout`，页面显式选择对应的平板预设。新增与编辑类异步弹窗可使用 `AWFormModal`。[页面布局](docs/components/aw-page-layout.md) · [布局蓝图](project/index.html#/layout) · [异步表单弹窗](docs/components/aw-form-modal.md)

登录和找回密码共用 `AWAuthShell`。视口宽度超过 480px 且不超过 992px、高度不超过 720px 时，压缩品牌区域并收起装饰，让默认表单的主要操作在首屏可见，较长的表单仍可纵向滚动。[认证页面蓝图](project/index.html#/login-page)

应用安装、OTA 和资源包任务详情先展示执行摘要，再展示基本信息。摘要内的设备明细入口滚动并聚焦到明细区，明细区避开吸顶页头，原查询保持有效。任务详情和向导共享呈现，业务保留统计、筛选和提交流程。角色与机构的菜单权限使用同一抽屉，角色自定义机构范围仍按业务处理。[任务执行汇总与向导](docs/components/aw-task-workflow.md) · [菜单权限抽屉](docs/components/aw-permission-drawer.md)

## Ant Design v6 落地边界

当前唯一已验证消费者是 sibling 单应用仓库 `tms2.5-web-ui`。源契约为 `contracts/tms-web-ui.json`；消费者将其原样镜像到 `docs/design-system/source-contract.json`，实现入口分别是 `src/styles/tokens.css`、`src/theme/antd.ts`、`src/theme/components.ts` 与 `src/App.tsx`。不要假设存在 monorepo、`packages/web` 或已发布 token 包。

- 应用根结构使用 `ConfigProvider > App`，反馈实例从 `App.useApp()` 获取；禁止静态 Message / Notification / Modal API 绕过上下文。
- `--aw-*` 与 AntD Light/Dark theme token 必须遵循同一 consumer contract；当前 AntD theme 从活动 CSS 变量构建并同步切换。未来若加入 tenant 或生成器，必须先扩展机器契约；TMS 暗色不使用 `darkAlgorithm` 自动派生。
- `scrollToFirstError` 配置在具体 Form；自建表单控件透传 `value/onChange/id/ref/disabled/status`。
- 大数据表格优先使用 AntD 原生 `virtual`；同时设置数值型 `scroll.x` 与 `scroll.y`，不按固定行数切换第二套表格内核。
- 包装 AntD v6 组件需透传 `classNames/styles` Semantic DOM API；禁止依赖内部 DOM 层级选择器。
- 二三级详情页、表单与沉浸式流程统一显示带 `arrow-left` 和文字的返回按钮。独立详情采用 OTA 包详情的页头导航结构：内容区同一 `header` 内先放“返回”按钮，再放标题，二者同一行，按钮不嵌入 `h1`；顶栏只承载面包屑。详情页可保留面包屑说明位置，表单与沉浸式流程不重复展示面包屑。顶级列表页与仪表盘不显示返回。显式目标优先，其次返回已验证的站内来源，无来源时回到业务父路由，保留列表状态与未保存表单拦截，禁止无条件退出应用。加载、空数据、错误、403、紧凑页头和移动端均保留返回，标题可换行但返回按钮不截断。统一页头导航不改变业务正文结构；抽屉详情保留关闭与焦点恢复。文档站工具栏的返回仅用于文档访问历史，不代表业务页面层级。
- 统一表格入口命名为 `AWTable`，组件内容与目标 API 见 `docs/components/aw-table.md`，可交互示例见 `#/table`。未显式配置 `layout.scrollY` 且不在模态/抽屉弹层内的页面级 `AWTable` 默认开启视口吸顶表头与视口底部吸底横向滚动条（自动测量顶栏/吸顶页头与移动端底栏偏移，超 40% 视口高的窄屏堆叠头回退主顶栏，根容器 `isolation: isolate` 隔离层叠，表体单元格与滚动条统一消费 `--aw-bg-elevated`，承载卡片的内陷托盘消费 `--aw-fill-4`），解决多行分页将横向滚动条推离屏幕底部及暗色镶嵌表格双色断层的问题；显式 `scrollY` 或 `sticky: false` 分别使用盒内滚动或关闭吸底。筛选区统一为独立 `AWTableFilters`：共享面板、已应用计数、主要/高级分组、折叠保值、显式提交或即时筛选、单次重置与容器适配；领域字段和日期传输交给适配器。行内最多 3 个可见入口，包含“更多”；无菜单时普通操作 1–3 项直接显示，4 项起或存在危险菜单项时最多 2 项＋更多；空间不足可继续收纳，危险直接展示例外也占入口名额，危险确认支持在同一行动作锁内执行异步预检并在阻断时返回 `null` 中止弹窗。行内、更多菜单和表格工具栏业务动作使用纯文字，保留下拉、排序、选择与加载指示；紧凑卡片保留既有独立契约。列宽按当前语言完整文案及左右各 16px 留白计算，整表稳定，主操作仍放不下时扩列、解除固定并局部横滚。普通数值、时间、操作左对齐，金额右对齐，数字使用 `tabular-nums`。源规范先更新；消费者按已确认范围同步文档与 React 实现，不得将示例当成已发布运行时组件。筛选底栏左侧为已启用计数，右侧为更多筛选、重置和显式模式的搜索，窄容器自然换行且保持信息/操作分组。列设置可选启用显隐：在表格上方结果工具栏右侧放32×32px 浅底“显示列”图标按钮（悬停/聚焦提示本地化名称，展开高亮），与视图切换并排成组，无视图切换时仍保持右侧，不重复表头入口；卡片视图隐藏仅作用于表格的列设置；拖拽列序与手动调宽继续延后。显隐草稿经应用生效，取消丢弃，恢复默认仍需应用；按用户/租户、表格、版本保存隐藏列，新列可见，不读取旧 OTA 缓存。

- `columnSettings.defaultHiddenIds` 可指定默认隐藏的可选列。有效的用户保存偏好（包括空列表）优先。「恢复默认」将草稿恢复为该表配置，未配置则恢复全列，点击「应用」才生效。必选列始终可见，列设置不会改变业务查询。
- 业务卡片使用 [AWCard](docs/components/aw-card.md)。固件和资源包用目录卡片，设备台账用巡检卡片。网格跟随容器换列，同排自然等高。巡检色条须搭配可见状态文字。受控 `AWViewSwitcher` 放在结果工具栏右侧，切换保留查询、页码、页大小、选择和键盘焦点，触发 0 次读取；默认视图和保存方式由页面负责。设备台账的跨视图字段设置可在卡片视图保留。交互示例见 `#/data-cards`。
- AWTableFilters 的基础/高级字段共享等宽列轨道，跨行左右边界对齐；普通字段占 1 列，日期段等由 schema 显式声明跨 2 列或整行，不因关键词身份或旧 `flex` 权重自动加宽。每条普通轨道默认可读下限 184px、宽屏上限 320px，最多 4 列；按两个分组各自的 span 占用及实际容器决定列数，字段较少时靠左排列，不放大到铺满面板。无高级字段且基础字段总跨度不超过 3 时，桌面容器空间足够可自动将已启用计数、重置与搜索并入字段行尾底部对齐（`inline`），空间不足或存在高级字段时回退为标准底栏（`stacked`）。`full` 只跨满共享轨道，不突破轨道上限；不超过 575px 的窄容器改为单列填满可用空间。显式 `minWidth` 按字段跨度折算后提高所有轨道共同的可读下限，必要时相应提高上限；不足一列时优先适应容器，避免整页横向溢出。`layout.flex` 仅保留类型兼容，已弃用且不再改变列比例。320px 是针对宽屏过度伸展制定的适配规则，不是审核附件已有尺寸。标准、上下文、紧凑三种布局组合复用同一组件；机构范围属于业务适配器，提交模式独立于布局选择。面板四边内边距、字段网格横纵及基础/高级区间距统一 16px；精细指针桌面控件跟随全局密度 `controlHeight`（28 / 32 / 40px），粗指针或筛选容器不超过 575px 时输入、选择、日期、展开/重置/搜索与上下文标签点击区高度至少 44px。公共组件与设计系统示例遵循相同规则；标题继续仅供辅助技术识别，底栏或行尾统计 applied、排列展开与重置，显式模式在最右显示搜索。即时文本在输入法组合结束后提交，按需要由页面合并请求。
- 按钮保持单行且不压缩；空间不足时由操作区换行或收纳辅助操作，不截断操作名称。Select 单行省略，展开后可读完整选项。
- 分页放在结果下方，总数在左、分页控件在右，与视口吸底横向滚动条分开。普通表格使用内置分页；卡片、允许加载期间切页的操作记录和紧凑弹层可使用共享 `AppPagination`。标准每页 20 / 50 / 100 / 200，达到 5 页显示跳页。切换表格/卡片保留页码、页大小和已应用条件；同条件显式搜索重取当前页，条件改变回第 1 页并保留页大小。
- AWTable 的逐事件开发规则见 `docs/components/aw-table-interactions.md`，消费者复用证据见 `docs/decisions/audits/2026-10-21-awtable-consumer-reuse.md`。请求准入由领域适配器提供，同步协调器统一搜索/分页/排序/重试防重；操作完成仅在原上下文重取最新 applied 查询。机构、状态/全文单元格、表单弹窗、导出与恢复作为配套能力组合，不扩为表格业务开关。源静态示例与消费者待实现能力必须分别验收。
- 表格使用固定列布局，常规单元格左右各 16px；长文本单行省略并仅在实测发生截断时启用键盘聚焦与完整值 Tooltip（`hover` / `focus` / `click`），窄容器保留局部横向滚动。
- 页面机构侧栏使用 `AWOrgTree`，设备台账启用 `queryScope` 将范围与机构放在同一处，桌面即时应用，窄屏在抽屉内应用。仅选择机构 ID 的字段使用 `AWOrgTreeSelect`。需要表单字段或列表弹层选择机构和范围时可用 `AWOrgScopePicker` 一次更新两个值。布局、移动抽屉、长名称和数据边界见 [机构树组件规范](docs/components/aw-org-tree.md)。状态矩阵标记保持静态，实时进度使用独立进度组件。

## 国际化边界

当前静态文档站支持 `zh-CN` / `en-US`，并且只维护一套 `project/pages/<id>.js` 页面结构。中文 HTML 是默认 fallback；英文通过 `project/i18n/en-US/<id>.js` route catalog 覆盖。新增页面或文案时必须：

- 为普通可见文本使用 leaf-only `data-i18n="<route>:<key>"`，不得把 `data-i18n` 放在含子元素的容器上。
- 为 `placeholder` / `title` / `aria-label` / `alt` / `value` 使用对应 `data-i18n-*` 属性。
- 同步维护 `project/i18n/en-US/<route>.js`，namespace 与 route id 一致。
- 运行 `node scripts/check-i18n.js --routes=<route>`；完成前运行 `node scripts/check-i18n.js`。
- 业务 React / AntD 应用将产品确认的术语落地到 `ConfigProvider locale` + i18next / react-i18next，可扩展更多 locale，但不得复制第二套页面；本仓只约束其多语言呈现与无障碍方式。

## 业务设计快照索引（非业务契约）

以下内容用于快速定位已有设计观察和交互示例。实现业务页面前，先用索引找到相关快照，再以现行后端/OpenAPI 核验字段、状态、权限与 API，以已批准产品需求/Figma 核验信息架构与流程；有冲突或缺少来源时不要自行臆造。

| 模块 | 已记录的设计观察（实现前需核验） | 文件 |
| --- | --- | --- |
| 设备 / 数据中心 | 设备列表列、详情 35 字段、详情 Tab、设备状态三字段(onlineFlag/state/registeredFlag)、远程控制快捷指令、参数模板字段 | `docs/ai-coding-design-reference.md` 数据中心段 + `pages/device-center-page.js` |
| 应用市场 | 应用列表列(版本总数/下载总数)、版本包状态(含签名子态)、添加应用四段表单、自动安装/更新、应用分类排序 | `docs/ai-coding-design-reference.md` 应用市场段 + `pages/market-page.js` |
| OTA | OTA 文件生命周期(草稿/审核中/已上架/已拒绝/驳回/已下架/定期上架)、推送弹窗三段(code/force/dataHint/delayPush)、targetValue 校验 | `docs/ai-coding-design-reference.md` OTA 段 + `pages/ota-page.js` |
| 推送任务 | 批次状态(执行中/成功/部分成功/失败)、设备级状态(追加已过期/已终止)、六态统计+比例环、批量重试/终止权限 | `docs/ai-coding-design-reference.md` 推送段 + `pages/push-page.js` + `pages/status-matrix.js` |
| 增值服务 | 27+ operationType 词汇表、扫码授权 8 态子状态机 | `docs/ai-coding-design-reference.md` 增值服务段 + `pages/service-page.js` |
| 设备地图 | 围栏 shape/eventType/deviceCount、circle/polygon 数据结构、门店管理 | `docs/ai-coding-design-reference.md` 设备地图段 + `pages/map-page.js` |
| 账户 / 权限 | 账号字段(含时区 timeZone + MFA mfaSecretKey + 自动生成密码)、角色数据权限 dsType、账号状态 code('0'/'9') | `docs/ai-coding-design-reference.md` 系统段 + `pages/user-mgmt-page.js` |
| 系统 / 运营 | 操作日志列(类型/机构/操作人/标题/IP/时间)、机构可选扩展字段 | `docs/ai-coding-design-reference.md` 系统段 + `pages/ops-page.js` |
| 远程会话 | 等待设备/连接/进行/拒绝/超时/中断/结束、操作者、会话日志和安全边界 | `docs/evidence/angelwatch-business-capabilities.json` + `pages/device-center-page.js` + `pages/progress.js` |
| 分配与告警 | 设备/机构/权限分配冲突、覆盖权限、围栏/硬件告警处置和审计链 | `docs/evidence/angelwatch-business-capabilities.json` + `pages/tree-list.js` + `pages/ops-page.js` |
| 状态枚举四语 | 推送/告警/电池健康/监控触发时机枚举的 zh/en/es/pt | `pages/copywriting.js` 术语锁定补充 + 状态枚举四语 |
| 领域字典 | 时区保存 IANA 标识符；可用时由 `Intl.supportedValuesOf('timeZone')` 提供候选，否则使用产品明确支持的 fallback 集，并由 `Intl.DateTimeFormat` 显示；禁止固化固定数量的 UTC offset 清单。错误码与国家等业务值仍由后端/OpenAPI 核验 | `pages/data-format.js` 设计展示参考 |
| 术语锁定 | Geofence / Published / Unpublished / Original Version / Build Number 等四语锁定 | `pages/copywriting.js` |
| 布局姿态 | spacing scale(4px base)、shell 尺寸、表头底色、tab strip 克制 | `brand-spec.md` Spacing & shell |

## 外部参考合并边界

> 以下 `/Users/david/...`、`.fig`、OpenDesign app 数据目录路径是**本机本地源**,不在本仓库内,线上 / 其他机器 / 仅拿到 GitHub 链接的 AI **无法访问**。已提炼到本文件、`docs/ai-coding-design-reference.md`、evidence manifest 与 `pages/*.js` 的内容只是可追溯设计快照；它可以离线指导视觉与交互，但不能替代后端/OpenAPI 的业务契约或产品/Figma 的信息架构与流程决定。`brand-spec.md` 同样含本地源路径,其 `--aw-*` 运行时映射已在该文件给出。

`/Users/david/Documents/workspaces/xctech/tms25/code/design-system-angelwatch` 里可使用的内容：

- `customertest-brand/DESIGN.md`：颜色、字体、4px 网格、32px 控件、60px 顶栏、67px / 220px 侧栏、表格和表单密度。
- `customertest-brand/system/theme.json`：旧站抽取的 Ant Design token 草案，映射到当前 `--aw-*` 和 AntD v6。
- `customertest-brand/colors_and_type.css`：旧站变量命名和视觉姿态，只作为对照，不直接复制到当前项目。
- `customertest-brand/ui_kits/app/README.md`：固定侧栏、顶部工具栏、筛选栏、表格、分页的应用范式。

不要使用的内容：

- 不复制旧 Vue 2 / Element UI 代码。
- 不恢复 Figma 中排除的旧系统、废案和临时方案。
- 不使用 `design-system-angelwatch` 的营销页面、海报、邮件等生成物作为 TMS 后台实现依据。
- 不新增运行时 CDN、构建步骤或 HTTP server 依赖。

## 实现新页面时的提示词

```text
按 AngelWatch TMS 设计系统实现 [模块名] 页面。先读取 AI_DESIGN_SYSTEM.md、AGENTS.md、docs/ai-coding-design-reference.md 和 docs/evidence/angelwatch-business-capabilities.json；再用后端/OpenAPI 核验字段、状态、权限与 API，用已批准产品需求/Figma 核验信息架构与流程。使用当前 project/pages 的页面范式和 project/styles 的 --aw-* token，不复制旧 Vue/Element 代码，不使用 Pro Components，不硬编码业务颜色。页面按已确认流程覆盖需要的空 / 加载 / 错误 / 部分成功状态，并通过静态 SPA 校验。
```

实现组件时的提示词：

```text
按 AngelWatch TMS 组件规范实现 [组件名]。API 支持 className / style / classNames / styles / data-* / aria-* 透传，受控与非受控模式清晰，文案走 i18n，主题走 --aw-* token 和 ConfigProvider，反馈 API 从 App.useApp() 获取。状态表达必须同时使用颜色、文案和形状。破坏性操作默认焦点不得落在确认按钮。
```

## 提交前校验

在当前仓库运行：

```bash
node scripts/check-i18n.js
node scripts/i18n-runtime.test.js
node scripts/i18n-contract.test.js
node scripts/row-actions-runtime.test.js
node scripts/router-runtime.test.js
node scripts/table-layout-runtime.test.js
node scripts/aw-table-runtime.test.js
node scripts/aw-table-filters-runtime.test.js
node scripts/check-consistency.js
node scripts/check-consumer-contract.js
node scripts/check-evidence.js
```

```bash
node -e "
global.window = {};
const fs = require('fs');
const files = fs.readdirSync('project/pages').filter(f => f.endsWith('.js') && f !== '_router.js');
let ok = 0;
for (const f of files) {
  delete require.cache[require.resolve('./project/pages/' + f)];
  require('./project/pages/' + f);
  if (window.__AW_PAGES__[f.slice(0,-3)]) ok++;
}
console.log(ok + ' / ' + files.length + ' pages registered ✓');
"
```

```bash
python3 -c "
import re, glob
js = open('project/pages/_router.js').read()
m = re.search(r'var ROUTES = \\[([\\s\\S]*?)\\];', js)
ids_in_js = set(re.findall(r\"\\['([^']+)',\", m.group(1)))
files = {p.split('/')[-1].rsplit('.',1)[0] for p in glob.glob('project/pages/*.js') if not p.endswith('_router.js')}
print('only in router:', ids_in_js - files)
print('only on disk:  ', files - ids_in_js)
print('match ✓' if ids_in_js == files else 'MISMATCH ✗')
"
```

再确认：

- `project/` 不出现版本徽章、状态机图、旧 TMS 1.0 回归内容。
- `project/pages` 与 `project/styles` 不重新引入旧主色作为主色依据。
- 新页面只链接到已有组件 / 页面范式，不复制一套独立规则。
- 新业务能力必须先取得可追溯的后端/OpenAPI 业务契约与已批准产品/Figma 流程来源，再把必要观察更新为 `angelwatch-business-capabilities.json` 的设计快照；该快照不能反过来批准业务能力。
- `pending` / `exclude` 的旧系统候选不得进入核心页面或产品导航。
- 新页面文案必须同步 `data-i18n` 与 `project/i18n/en-US/<id>.js`，并通过 `check-i18n`。
- 新文案不得包含 Figma 的占位词、测试 ID、废案名或临时方案名。
