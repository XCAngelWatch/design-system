# AngelWatch TMS 设计系统 AI 编程参考

本文件给未来 AI 编程使用。它汇总从 Figma 与既有实现整理的业务观察，以及 Design System 的视觉和交互规则。业务观察是带来源的设计快照，不是后端/OpenAPI 或产品决策的替代品。

## AI 读取入口

优先读取：

1. `AI_DESIGN_SYSTEM.md`：最短路径入口，说明分域权威边界、页面范式、外部参考边界和提交前校验。
2. `project/index.html#/ai-reference`：网页端 AI 开发入口，适合从浏览器直接跳到列表、统计、账户权限、地图、推送和 i18n 范式。
3. `docs/evidence/angelwatch-business-capabilities.json`：带来源的机器可读设计快照；记录能力观察与设计映射，但不是业务契约。
4. `docs/evidence/figma-frame-manifest.json`：Figma canvas 映射与排除结论。
5. `brand-spec.md`：品牌 token、字体、布局姿态和证据摘要。
6. `docs/decisions/audits/2026-07-11-figma-legacy-gap-audit.md`：Figma / 旧系统证据治理和 TMS 1.0 隔离决定。

## 一句话定位

AngelWatch TMS 是面向 Android 终端管理的后台系统，核心是设备全生命周期管理、安全可控的应用 / 固件 / 策略分发，以及数据驱动的运营监控。

## 分域权威边界

| 问题域 | 权威来源 | 本文件的角色 |
| --- | --- | --- |
| 视觉 token、组件交互、无障碍、布局 | 当前 Design System 规范与 `contracts/` | 给出可复用设计规则 |
| 业务字段、状态、权限、API | 后端实现、OpenAPI 与后端领域契约 | 保存待核验观察，不裁决业务冲突 |
| 信息架构、页面范围、用户流程 | 已批准产品需求与 Figma / OpenDesign | 映射页面蓝图，不把 mock 提升为产品决定 |
| 消费者实现事实 | `tms2.5-web-ui` 当前源码与测试 | 记录真实落点，不虚构尚不存在的包、目录或生成链 |

来源缺失或冲突时保持待核验，禁止让本文件、`project/pages/` 和 evidence manifest 互相引用完成自证。Figma 中标记为废案、临时方案、占位图层或测试数据的内容不得进入最终规范；旧 Vue 2 / Element UI 只能作为历史参考。

## design-system-angelwatch 合并边界

外部目录 `/Users/david/Documents/workspaces/xctech/tms25/code/design-system-angelwatch` 是旧站抽取出的品牌包、token 包和界面 kit。它可以帮助校准视觉姿态，但不能替代当前设计系统。

| 外部内容 | 可合并规则 | 不可合并内容 |
| --- | --- | --- |
| `customertest-brand/DESIGN.md` | 页面背景、文本层级、4px 网格、32px 控件、60px 顶栏、67px / 220px 侧栏、表格和表单密度 | 旧 Vue 2 / Element UI 实现细节 |
| `customertest-brand/system/theme.json` | Ant Design token 对照：主色、字体、控件高度、圆角、动效、链接色 | 直接覆盖当前 `project/styles/tokens.css` |
| `customertest-brand/colors_and_type.css` | 旧站变量命名、Light / Dark 对照和工具类语义 | 复制旧变量体系到当前项目 |
| `customertest-brand/ui_kits/app` | 侧边栏、顶部工具栏、筛选栏、表格、分页的应用范式 | 旧 HTML / JS 交互代码 |
| `customertest-brand/system/artifacts/*` | 可作为品牌包生成能力的背景证据 | 营销页、海报、邮件等不作为 TMS 后台页面依据 |

处理原则：

- 当前项目继续以 `--aw-*` token、AntD v6 和静态 SPA 为准。
- 外部品牌包只补充尺寸、密度、布局姿态和旧站来源说明。
- 旧 Vue 2 / Element UI 代码、旧 Figma 排除页面、临时方案和废案不进入当前设计系统。
- 如果外部品牌包与现行来源冲突，视觉 token、组件交互、无障碍和布局以当前 Design System 为准；字段、状态、权限与 API 以后端/OpenAPI 为准；信息架构与流程以已批准产品需求/Figma 为准；消费者实现事实以当前应用仓源码与测试为准。

## 视觉系统

| Token | 值 | 用途 |
| --- | --- | --- |
| 页面背景 | `#F7F8FA` | 应用主背景、设计系统内容区 |
| 面板背景 | `#FFFFFF` | 卡片、表格、抽屉、Modal |
| 主文字 | `#1D2129` | 标题、正文主信息 |
| 次级文字 | `#4E5969` / `#86909C` | 描述、辅助信息、占位提示 |
| 边框 | `#E5E6EB` / `#C9CDD4` | 表格线、卡片线、分割线 |
| 主色 | `#165DFF` | 主按钮、选中态、链接、sidebar indicator |
| 辅助强调 | `#0FC6C2` | 少量状态、图表或业务强调 |
| 暗色主色 | `#4080FF` | 暗色主题主操作和选中态 |

> 上表 hex 为旧站 / Figma 溯源值。**运行时实现以 `project/styles/tokens.css` 的 `--aw-*` 为唯一值**（如页面底色 `--aw-bg-page: #F5F7FA`、主文字 `--aw-text-1: #1F2937`，与上表略有差异）。落地时一律 `var(--aw-*)`，不硬编码上表 hex。证据 token 到 `--aw-*` 的映射见 `brand-spec.md`。

规则：

- 业务 CSS 不硬编码 hex，使用 `var(--aw-*)`。
- 主色是高信号颜色，不做大面积蓝色铺底。
- 圆角以 4px、6px、8px 为主；不要做 16px 以上的营销卡片感。
- 默认信息密度偏高：表格、筛选栏、分页、批量操作、抽屉、详情页是主要结构。

## 产品信息架构设计快照

以下导航词汇来自已记录的 Figma 产品观察。是否属于当前产品、如何分组以及流程如何衔接，仍由已批准产品需求/Figma 决定：

| 产品模块 | 设计系统落点 | 页面 / 组件参考 |
| --- | --- | --- |
| 主页 | Dashboard / Shell | `dash-page`, `shell`, `charts`, `data-cards` |
| 应用市场 | 应用、广告、分类、版本、审核、安装明细 | `market-page`, `table`, `data-cards`, `feedback`, `upload` |
| OTA升级管理 | 升级文件、基线版本、适配机型、更新推送 | `ota-page`, `upload`, `feedback`, `progress` |
| 推送任务 | 批次号、推送方式、目标设备、结果统计 | `push-page`, `status-matrix`, `avatar-result`, `toast` |
| 数据中心 | 设备管理、设备分组、型号、参数、联机方案、远程控制 | `device-center-page`, `drawer`, `table`, `data-cards` |
| 设备地图 | 设备查询、定位查询、轨迹查询、围栏管理、围栏警告 | `map-page`, `tech-stack`, `datepicker` |
| 账户信息 | 机构、运营商、角色、账号、配置权限、重置密码 | `user-mgmt-page`, `ops-page`, `tree-comp`, `cascader` |
| 数据统计 | 活跃设备、激活设备、固件统计、统计详情 | `dash-page`, `charts`, `ops-page` |
| 增值服务 | 日志、锁定解锁、流量、密码、恢复出厂、文件、APN、WIFI、黑白名单 | `service-page`, `push-page`, `feedback`, `drawer` |
| 系统管理 | OSS 节点、操作日志、字典、菜单 | `ops-page`, `user-mgmt-page`, `table`, `tree-comp` |

## 组件选择规则

| 场景 | 首选组件 | 说明 |
| --- | --- | --- |
| 长列表、筛选、分页 | `AWTableFilters` + `AWTable` | 表头浅灰、40px 默认行高、操作列左对齐，分页放在结果区底部 |
| 目录浏览 / 小屏巡检 | [AWCard](components/aw-card.md) | 与表格共享数据与操作，目录卡片在页脚呈现状态，巡检可用顶部色条辅助可见文字 |
| 创建 / 编辑 8 个字段以内 | `Modal + Form` | 阻塞式、短流程 |
| 创建 / 编辑超过 8 个字段 | `Drawer + Form` | 保留列表上下文，适合设备、分组、参数、应用分类 |
| 高风险业务操作（删除、启停、重置、批量等） | `App.useApp().modal.confirm` | 一次确认，明示数量、对象和后果，默认焦点在取消；禁止静态 Modal API |
| 低风险本地界面确认 | `Popconfirm` | 仅用于恢复未保存视图等不改变业务数据或设备状态的动作 |
| 异步批量终态 | `Result` | 必须给失败项、重试、下载失败清单、查看日志 |
| 远程任务详情 | `Drawer` 或任务详情页 | 进行中任务关闭后必须能从任务列表继续追踪 |
| 组织 / 权限 / 设备分配 | `Tree`, `Transfer`, `Cascader` | 支持搜索、懒加载、半选态、冲突说明 |
| 地图 / 轨迹 / 围栏 | 成熟地图库 | 不自建地图；瓦片和资源必须自托管 |

## Ant Design v6 工程契约

- 当前唯一已验证消费者是 sibling 单应用仓库 `tms2.5-web-ui`；实现事实以其 `src/App.tsx`、`src/styles/tokens.css`、`src/theme/antd.ts`、`src/theme/components.ts` 与测试为准。
- 根节点结构固定为 `ConfigProvider > App > application`；Message、Notification、Modal 从 `App.useApp()` 获取，禁止静态 API 绕过 locale、theme 和 context。
- Light / Dark 使用显式 `--aw-*` 与 ConfigProvider theme token 协同切换；当前应用从活动 CSS 变量构建 AntD theme，不存在可假定使用的 `tokens.json` 生成链或 tenant theme。未来扩展必须先更新 Design System 决策与消费者契约。
- `scrollToFirstError` 属于具体 `Form`；自建表单控件必须透传 `value/onChange/id/ref/disabled/status`。
- `AWTable` 基于 AntD Table。固定行高的大数据场景按性能测试结果启用原生 `virtual`，并提供数值型 `scroll.x` 与 `scroll.y`。
- 包装 AntD v6 组件时透传 `classNames/styles` Semantic DOM API，禁止依赖内部 DOM 层级选择器。
- 二三级详情页、表单与沉浸式子流程统一显示带 `arrow-left` 和文字的返回按钮。详情页可同时保留面包屑说明位置，表单与沉浸式流程不重复展示面包屑，顶级列表与仪表盘不显示返回。显式目标优先，其次返回已验证的站内访问来源；没有来源时配置稳定的业务父路由，保留列表状态和未保存表单拦截，禁止无条件使用浏览器历史退出应用。应用 Shell 仅将面包屑挂载到顶栏，返回入口留在内容区并在紧凑页头中保留。
- 统一表格使用 `AWTable`，完整内容见 [组件契约](components/aw-table.md)。列显隐可选启用，入口位于结果工具栏。筛选区通过独立 `AWTableFilters` 统一 schema、草稿与已应用计数、更多筛选保值、搜索和重置及容器布局。默认显式搜索，可为指定列表选择即时筛选。表格默认内置分页，卡片和独立分页场景复用 `AppPagination`。标准分页达到 5 页显示跳页，内外置沿用同一事件归一化与布局规则。无菜单时普通操作 1–3 项直显；有菜单时最多 2 项加更多，总入口不超过 3；行内、菜单与表格工具栏业务动作纯文字，宽度不足与危险项允许例外。整表操作宽度按当前语言计算，危险动作最后与一次确认保持一致，不改变操作权限或副作用。
- 普通数值（数量、百分比、文件大小）、时间与操作列左对齐，金额列右对齐；数字使用 `tabular-nums`，状态列与操作列禁止换行。
- 表格采用固定列布局，常规单元格左右各 16px，选择列按控件宽度单独设置；长文本单行省略并支持完整值查看，窄容器局部横向滚动。
- 按钮保持单行且不压缩；操作区可换行，行操作按主次收纳到更多。Select 标签单行省略，选项保留完整名称。
- 机构树隐藏重复装饰图标，保留 caret、勾选、加载与权限提示；状态矩阵不使用脉冲、闪烁或持续旋转。

## 跨模块流程设计快照（实现前核验）

以下阶段与规则用于表达已观察到的页面交互。流程范围以已批准产品需求/Figma 为准，字段、状态、权限与 API 以后端/OpenAPI 为准。

| 流程 | 已观察阶段 | 设计参考 | 页面参考 |
| --- | --- | --- | --- |
| 配置资产 | 上传解析 → 字段校验 → 目标范围 → 影响确认 → 提交追踪 | 解析字段只读；前端不解析 APK 签名或证书；终态进入 Result | `advanced-form`, `upload`, `avatar-result` |
| 批量分配 | 筛选 → 勾选/导入 → 冲突检查 → 跳过/覆盖 → 结果 | 冲突展示来源；覆盖需要独立权限；结果区分失败、冲突和跳过 | `tree-list`, `cascader`, `user-mgmt-page` |
| 远程会话 | 等待设备 → 连接中 → 进行中 → 结束/失败 → 日志 | 会话状态独立于推送批次；关闭页面后仍可追踪；禁止旧 iframe 和隐藏凭据 | `device-center-page`, `progress`, `feedback` |
| 告警处置 | 告警 → 定位 → 修复 → 记录 → 复核 | 操作日志与处置记录互链但不合并；保留处理人、时间、动作和结果 | `map-page`, `device-center-page`, `ops-page` |

旧 MDM、Resource Package、Watch System、Focus、Kiosk 和 Launcher 只在 evidence 快照中保留 `pending/exclude` 设计结论，不是当前产品导航或核心蓝图。是否启用必须由已批准产品需求/Figma 决定，并由后端/OpenAPI 确认相应业务能力。

## 模块业务观察（非业务契约）

本节字段、状态、动作、权限 key 和枚举均来自历史设计观察。实现前必须逐项核对现行后端/OpenAPI；页面范围与操作流必须核对已批准产品需求/Figma。下文的交互提示只在业务事实确认后生效。

### 应用市场

当前设计快照记录：应用管理、广告管理、应用分类、版本管理、包名、版本号、安装包、下载数、审核、上架、下架、安装明细、所属机构、操作人、更新时间、版本总数、下载总数、禁止卸载、禁止清除数据、签名方式、适配机型、可见范围、自动安装、自动更新、应用排序。

实现提示：

- 应用列表列:应用名(logo) / 机构 / 包名 / **版本总数 versionCount** / **下载总数 downloadCount** / 操作。区分字段为版本总数与下载总数。支持表格/卡片视图切换、列设置、数据范围切换(本级及子级)。
- 设计快照中的版本包状态(含签名子态):草稿 / kpp签名中 / kpp签名错误 / APK签名中 / APK签名错误 / 审核中 / 已上架 / 已拒绝 / 取消上架 / 已下架。签名类型观察包括谷歌签名 / AW签名 / 证书链签名；现行状态、编码与可用性须由后端/OpenAPI 确认。
- 添加应用四段表单:① 基础信息(APK 包上传后自动解析 packageName+versionCode+versionName / logo / 9:16 截图 / 分类 / 开发者 / 简介) ② 权限配置(禁止卸载 uninstallFlag / 禁止清除数据 clearDataFlag) ③ 签名配置(needSigner / certificateType:1 谷歌 /2 AW /3 证书链 / certificateId / usingDeptId) ④ 规则信息(适配机型多选 / 可见范围 ruleType 0-7)。
- 应用分类有 **ordinal 排序**字段;**自动安装 / 自动更新**开关开启需二次确认。
- 上架审核走 `Modal`;安装结果走 `Result`;APK 签名解析应在后端完成,不在前端。
- 术语:已上架 = **Published**;已下架 = **Unpublished**。

### OTA升级管理

当前设计快照记录：升级文件、版本号、基线版本、适配机型、安卓版本、大小、是否强制、可见范围、更新推送、配置文件、推送固件包。

实现提示：

- 升级文件详情必须展示基线版本、适配机型、安卓版本和大小。
- 更新推送前必须说明目标范围和风险。
- OTA 文件生命周期:草稿 / 审核中 / 已上架 / 已拒绝 / 驳回 / 已下架 / 定期上架;草稿与已下架允许编辑/删除/申请上架,已上架允许下架与推送,上下架均二次确认。OTA 推送结果走"推送任务"状态族,不在 OTA 文件状态内。

### 推送任务

当前设计快照记录：批次号、推送时间、推送方式、消息类型、指定设备编号、推送目标、设备推送结果统计、推送设备详情、成功、失败、总数。

实现提示：

- 批次状态:执行中 / 成功 / 部分成功 / 失败(无草稿态);设备级追加 已过期 / 已终止。
- 统计必须给总数、执行中、成功、失败、已过期、已终止六态 + 比例环;批量重新推送(仅失败/已过期生效,需 push_task_rePush 权限)、终止推送(仅执行中生效,需 push_task_terminate 权限);已终止设备不可重试。
- 任务详情包含目标设备明细、状态和失败原因。
- 部分失败必须支持重试失败项。

### 数据中心

当前设计快照记录：设备管理、设备详情、设备分组、型号管理、参数管理、参数模板、联机方案、设备型号、系统版本、固件版本、电池电量、IP地址、SN、IMEI-IMSI-icc_id、位置上报、欠费设备、基带版本、内核版本、编译信息、KSN、到期时间、客户名、资源包版本、MDM配置版本、主/子SDK版本、经纬度、wifi SSID、蓝牙地址、备注、上线时间、锁屏状态、信息上报间隔、位置自动上报。

实现提示：

- 设备列表列:selection → SN(logo+sn,fixed,点击进详情) → 备注 → 在线状态 → 机构 → 型号 → 系统版本 → 上线时间(可排序) → 锁屏状态 → IMEI-IMSI-icc_id → 操作。电量与心跳不在列表,在详情页展示。支持表格/卡片视图、列设置、数据范围切换(本级及子级)。
- 设备详情 35 字段(基本信息):SN / 基带版本 modemVersion / 备注 / 添加时间 / 激活时间 / 到期时间 expireTime / 型号 / 客户名 tenantName / 硬件版本 / 机构 / 存储状态 / 子SDK版本 / 主SDK版本 / 厂商 / KSN / IMEI-IMSI-icc_id / 内核版本 / 系统版本 / 内部版本 / 固件版本 / 编译信息 buildInfo / 安卓版本 / 网络类型 / 平台 / wifi地址 / 蓝牙地址 / 内网IP / wifi SSID / 经度 / 纬度 / KPP支持 / MDM配置版本 / 资源包版本。
- 详情 Tab 结构:状态信息 / 基本信息 / 应用信息 / 位置信息(地图,lazy) / 用户证书信息(lazy) / 硬件告警(lazy)。
- 设备状态是三字段组合(非单枚举):`onlineFlag`(在线/离线,在线判定"在线({0}h内)")+ `state`(0 解锁 / 1 锁定,标签"屏幕状态/Screen Lock")+ `registeredFlag`(已激活/未激活)。
- 远程控制快捷指令(在线才开放,离线禁用):软件信息 / 流量控制 / 设备日志 / 应用安装 / 应用卸载 / 设备密码 / 设备锁定 / 全部刷新 / 恢复出厂 / WIFI设置 / 调试开关 / 清警告 / 蓝牙开关 / 修改型号 / 消息通知 / 查找设备 / logcat。每项复用推送引擎生成推送任务；以完整动作 key 清单为准，不维护易漂移的数量标签。
- 参数模板字段:名称 / 备注 / **version 版本** / **operator 操作人** / createTime / updateTime / 操作(设置设备/修改/**复制**/导入设备/删除)+ 顶部 **唯一参数配置开关**(开启二次确认)。
- 在线设备开放远程控制；离线设备禁用即时推送、实时定位和远程控制。
- 参数模板和联机方案属于配置资产，需支持分配设备和导入设备。

### 增值服务

当前设计快照记录：获取设备日志、锁定解锁设备、数据流量控制、重置设备密码、恢复出厂设置、推送文件到设备、APN设置、WIFI设置、应用黑白名单、推送记录、推送设备详情、operationType 词汇表、扫码授权、壁纸、热点、电源模式、GPS开关、电源键开关、logcat配置、清除应用数据、消息通知、查找设备、调试开关、蓝牙开关、修改型号、设备名称。

实现提示：

- 增值服务按 `operationType` 组织(同一推送引擎的不同实例),共 27+ 种:1 设备日志 / 2 设备锁定 / 3 设备密码 / 5 流量控制 / 6 恢复出厂 / 7 文件推送 / 12 清警告 / 13 全部刷新 / 14 OTA日志 / 15 软件信息 / 17 应用安装 / 19 应用卸载 / 20 蓝牙开关 / 24 修改型号 / 25 消息通知 / 29 调试开关 / 30 查找设备 / 31 logcat / 33 扫码授权 / 38 壁纸 / 40 热点 / 43 上报用户证书 / 48 清除应用数据 / 49 电源模式 / 51 设备名称 / 52 GPS开关 / 53 电源键开关 / 54 logcat配置;另有复合型 apnSetting / wifiSetting / appHidden / bootInterface / desktopShortcut / screenSaver / userCert / focus。
- 扫码授权(operationType=33)有独立子状态机:0 未激活 / 1 正在激活 / 2 已激活 / 3 无效 / 4 网络不通 / 5 已过期 / 6 服务器异常 / -1 未知。
- 所有服务动作都要说明"推送到设备"或"从设备删除"。
- 恢复出厂、锁定、解锁、删除配置属于强副作用操作，必须二次确认。
- 推送记录和推送设备详情复用 `push-page` 的结果结构(批次列表按 operationType 过滤,设备详情按 operationType 动态追加列,如 17/19 追加 appName+appVersion,33 追加 scanCodeLicenseState)。

### 设备地图

当前设计快照记录：设备查询、定位查询、轨迹查询、围栏管理、围栏警告、开始时间、结束时间、起点、终点、围栏类型、事件类型、关联设备数、告警计数、门店管理、经度、纬度、围栏半径。

实现提示：

- 地图页不是普通表格页，主视图应是地图 + 右侧/底部结果面板。
- 时间范围用 `DatePicker / TimePicker`。
- 围栏列表列:名称 / **shape 围栏类型(circle 圆形 / polygon 多边形)** / **eventType(enter 进 / leave 出 / enter_leave 进出)** / 机构 / 备注 / **deviceCount 关联设备数** / 操作(设置权限/修改/删除)。顶部有**告警数 badge**跳转告警日志。
- 围栏数据结构:circle = `{radius, center:{longitude, latitude}}`;polygon = `{vertices:[{latitude, longitude}]}`。绘制表单:shape radio → eventType radio → radius(circle 时) → name(必填,≤50) → remark(≤200)。
- 围栏绘制必须有保存、取消、编辑、删除和警告详情;关联设备在独立页面配置。
- 门店管理(map/store)有 add/change/log,新系统 map-page 应覆盖。
- 术语:围栏 = **Geofence / Geocerca**。

### 国外版翻译 / i18n

Figma 证据来源于“国外版翻译” canvas，包含设备地图轨迹查询、围栏绘制、应用管理、数据中心设备管理、设备详情和国外版侧边栏。当前静态设计系统运行时支持 zh-CN / en-US 双语言；es-419 / pt-BR 等更多 locale 属于业务 React 仓库可扩展范围，术语证据可继续复用本节。

当前设计快照记录：

- 轨迹查询：Track Query、Start Time、End Time、Start Point、End Point、Device Location。
- 围栏绘制：Fence Management、Fence Alert、Add / Save / Cancel / Edit / Delete。
- 应用管理状态：Draft、**Published**(已上架)、**Unpublished**(已下架)。见 `copywriting.js` 术语锁定表。
- 数据中心：Device Management、Device Grouping、Model Management、Parameter Management、Online Scheme、Overdue Devices。
- 导航：Home、Application Management、OTA Management、Push Task、Data Center、Account Information、Device Map、Statistics、Value-added Services、System Management。

实现提示：

- 静态设计系统页面变更必须至少做 zh-CN / en-US 双语回归；业务 React 仓库扩展 es-419 / pt-BR 时，再生成对应多列截图。
- 日期、数字、货币、坐标、百分比必须走 `Intl.*Format`，不得字符串拼接。
- 设备详情字段拆成 label key 与 value formatter；不要把“固件版本 vX / 电量 20%”写成一个翻译字符串。
- 英文可将 Figma 的 `WIFI设置` 翻译为 Wi-Fi Settings，但中文业务词继续保留 WIFI。
- 静态站每个 route 只维护一套 HTML：中文 fallback 在 `project/pages/<id>.js`，英文词典在 `project/i18n/en-US/<id>.js`；普通业务文案不得用 `data-i18n-ignore` 绕过翻译。

### 数据统计

当前设计快照记录：数据统计、设备活跃数据、活跃设备、活跃设备数、设备激活数据、激活设备、设备激活数、固件统计、统计详情、升级文件统计详情、近7日、当日活跃、七天内活跃、30天内活跃、当日激活、七天内激活、30天内激活。

实现提示：

- 首页 `dash-page` 只展示概览和异常入口；统计详情页负责筛选、趋势、明细、导出。
- 活跃设备详情包含设备编号、机构、最后活跃时间、活跃天数、在线时长、位置上报状态。
- 激活设备详情包含设备编号、激活时间、所属机构、设备型号、系统版本、激活来源。
- 固件统计详情包含固件版本、升级文件、适配机型、目标设备、成功、失败、升级中、失败原因。
- 点击图表点位或柱条后，详情表必须同步筛选，并显示当前筛选条件。
- 导出报表必须写入统计口径、时间范围、机构、操作者和导出时间。

### 系统 / 运营

当前设计快照记录：机构管理、运营商管理、角色管理、账号管理、配置权限、OSS节点、操作日志、字典管理、菜单管理。

实现提示：

- 机构 / 角色 / 菜单适合树结构，配置权限必须支持半选态和冲突提示。
- 机构管理字段:机构名称、上级机构、登录账号。机构编码 / 所属运营商 / 设备数量 为可选扩展字段,按需启用。自身机构禁用所有操作;新增机构后弹密码对话框展示自动生成密码+一键复制。
- 运营商管理字段：运营商名称、运营商别名、网络定位类型、定位应用SHA1值、定位Key值、显示地图Key值。
- 账号管理字段：登录账号(5-30,数字字母+含字母) / 角色(多选) / **timeZone 时区**(zone select) / 姓名 / 邮箱(编辑掩码跳过校验) / **mfaSecretKey 谷歌验证器 MFA**(可解绑,二次确认) / 备注 / 状态('0' 正常 / '9' 禁用)。新增账号后自动生成密码+复制。
- 角色数据权限:**dsType 数据权限范围**(0 全部 / 1 自定义 / 2 本级及子级 / 3 本级 / 4 本人) + dsScope 机构树多选。
- 重置密码、停用账号、删除角色、解绑 MFA 必须二次确认；默认焦点不得落在确认按钮。
- 分配设备支持筛选、批量勾选、导入和冲突设备提示。
- 操作日志必须包含类型(正常/异常)、机构、操作人、标题、请求地址(IP)、创建时间;支持按类型、操作人、标题、时间范围筛选与导出。
- 字典管理需要字典类型、字典名称、字典标签、字典键值、字典排序。

## Figma 词汇设计快照

以下规范化用于保持设计示例一致；最终产品术语仍须经产品/Figma 确认，字段值和枚举值仍须经后端/OpenAPI 确认。

| Figma 原词 | 最终规范用词 | 说明 |
| --- | --- | --- |
| 登陆页 | 登录页 | 产品 UI 统一用“登录” |
| 记住登陆状态 | 记住登录状态 | 修正常用字 |
| 参数模版 | 参数模板 | UI 和文档统一为“模板” |
| OTA升级管理 | OTA升级管理 / OTA 升级 | 产品导航可无空格，设计系统说明可加空格 |
| WIFI设置 | WIFI设置 | 按 Figma 业务词保留；英文 i18n 可转 Wi-Fi |
| mock 文件名 / 包名 / 技术 ID | 不进入最终文案 | 只作为结构证据 |
| `❌ 废案` | 排除 | 明确标记废案，不迁移 |

## AI 编程提示词模板

实现新页面时可使用：

```text
按 AngelWatch TMS 设计系统实现 [模块名] 页面。先用后端/OpenAPI 核验字段、状态、权限与 API，用已批准产品需求/Figma 核验信息架构、页面范围、流程与术语；docs/ai-coding-design-reference.md、evidence manifest 和 project/pages 只作为带来源的设计快照。视觉 token、组件交互、无障碍和布局遵循当前 Design System，消费者实现事实以 tms2.5-web-ui 当前源码与测试为准。不得复制废案、临时方案或占位图层，不硬编码业务颜色，不使用 Pro Components，并通过现有校验。
```

实现组件时可使用：

```text
按 AngelWatch TMS 组件规范实现 [组件名]。API 需支持 className/style/classNames/styles/data-*/aria-* 透传，受控/非受控模式清晰，文案走 i18n，主题走 --aw-* token 和 ConfigProvider。反馈 API 从 App.useApp() 获取；表单控件透传 id/ref。状态必须用颜色 + 文案 + 形状，不只靠颜色。破坏性操作默认焦点不得落在确认按钮。
```

## 提交前验收

先运行：

```bash
node scripts/check-i18n.js
node scripts/i18n-runtime.test.js
node scripts/i18n-contract.test.js
node scripts/row-actions-runtime.test.js
node scripts/router-runtime.test.js
node scripts/table-layout-runtime.test.js
node scripts/check-consistency.js
node scripts/check-consumer-contract.js
node scripts/check-evidence.js
```

发布前和部署后还需使用真实浏览器验证。以下脚本复用独立 QA 环境的 Playwright 与 axe，不改变本站无 npm 依赖的部署方式：

```bash
# 设置为已安装模块与脚本的绝对路径；Chromium 需由 QA 环境预先安装。
export PLAYWRIGHT_MODULE=/path/to/qa/node_modules/@playwright/test
export AXE_SCRIPT=/path/to/qa/node_modules/axe-core/axe.min.js

# 默认 file://；66 路由 × 2 语言 × 2 主题 × 2 视口，包含 axe 与截图。
node scripts/browser-audit.js --output /tmp/aw-local-audit
node scripts/browser-interaction-audit.js --output /tmp/aw-local-interactions.json

# 部署成功后对真实地址执行相同检查，不以本地通过代替线上验收。
node scripts/browser-audit.js --url https://xcangelwatch.github.io/design-system/ --output /tmp/aw-live-audit
node scripts/browser-interaction-audit.js --url https://xcangelwatch.github.io/design-system/ --output /tmp/aw-live-interactions.json
```

浏览器脚本退出码非零表示失败；报告记录 URL、执行时间与覆盖组合。人工检查生成截图，核对 Actions 的提交 SHA 与线上资源哈希；自动化 axe 不等于读屏或完整 WCAG 合规证明。当前 Pages CI 仍运行静态与 Node 检查，浏览器脚本需要显式执行。

必须运行：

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
m = re.search(r'var ROUTES = \[([\s\S]*?)\];', js)
ids_in_js = set(re.findall(r\"\['([^']+)',\", m.group(1)))
files = {p.split('/')[-1].rsplit('.',1)[0] for p in glob.glob('project/pages/*.js') if not p.endswith('_router.js')}
print('only in router:', ids_in_js - files)
print('only on disk:  ', files - ids_in_js)
print('match ✓' if ids_in_js == files else 'MISMATCH ✗')
"
```

必须扫描：

```bash
python3 - <<'PY'
from pathlib import Path
import re, sys
bad = []
for path in Path('project').rglob('*'):
    if not path.is_file() or path.suffix not in {'.html', '.js', '.css', '.md'}:
        continue
    text = path.read_text(encoding='utf-8', errors='ignore')
    for term in ['state-machine', 'sm-graph', 'sm-legend', 'sm-rules', '撤回 v1', '（同 v1']:
        if term in text:
            bad.append((str(path), term))
    for label, pattern in [
        ('class new-tag', re.compile(r"class=[\"'][^\"']*\bnew-tag\b[^\"']*[\"']")),
        ('class="v">vX.X</span>', re.compile(r'class="v">v[0-9]+\.[0-9]+ *</span>')),
    ]:
        if pattern.search(text):
            bad.append((str(path), label))
if bad:
    for path, term in bad:
        print(f'{path}: forbidden pattern {term}')
    sys.exit(1)
print('forbidden patterns clear ✓')
PY
```

```bash
python3 - <<'PY'
from pathlib import Path
import re
placeholder = re.compile(r'2rd-level-title|Button Text|>\s*title\s*<|>\s*text\s*<|>\s*input\s*<')
legacy = []
placeholders = []
for path in list(Path('project/pages').glob('*.js')) + list(Path('project/styles').glob('*.css')):
    text = path.read_text(encoding='utf-8', errors='ignore')
    if '#0052CC' in text:
        legacy.append(str(path))
    if path.suffix == '.js' and placeholder.search(text):
        placeholders.append(str(path))
if legacy:
    print('legacy #0052CC found:')
    print('\n'.join(legacy))
    raise SystemExit(1)
if placeholders:
    print('figma placeholders found:')
    print('\n'.join(placeholders))
    raise SystemExit(1)
print('legacy primary and figma placeholder scans clear ✓')
PY
```
