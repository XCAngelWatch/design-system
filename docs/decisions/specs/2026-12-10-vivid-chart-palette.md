# 2026-12-10 报表图形配色决策

设备状态、在线状态、证书和任务结果在图表与界面中沿用同一业务语义。环形扇区、折线和条形用独立图表色阶，便于在连续色块中辨别数据。表格、普通可见标签、状态 Tag、按钮和通用进度组件继续使用各自的界面色阶。

## 图表色阶

| 用途 | Token |
| --- | --- |
| 主蓝，单序列趋势线及同色浅填充 | `--aw-chart-primary` |
| 蓝色，待激活或进行中的图形标记 | `--aw-chart-info` |
| 绿色，在用、在线、正常或成功的图形标记 | `--aw-chart-success` |
| 灰色，停用、离线、未上报及其他已有中性状态的图形标记 | `--aw-chart-neutral` |
| 琥珀色，不匹配及其他已有警告状态的图形标记 | `--aw-chart-warning` |
| 红色，异常和失败的图形标记 | `--aw-chart-danger` |
| 中性轨道，用于数据条和分段条的未填充区域 | `--aw-chart-track` |
| 绿色文字，仅用于在线率等需要 AA 文字对比度的图内重点读数 | `--aw-chart-success-text` |

图例色标跟随所指扇区或序列。图例文字、常规数字和轴标使用主题文字 token，选中及焦点沿用界面交互 token。每个图形色阶提供 Light / Dark 对应值，主题切换同步更新图形、图例和轨道。ECharts 由消费者解析当前主题 token 后传入图表选项。

型号等无好坏含义的类别使用 `--aw-chart-1` 至 `--aw-chart-8`。首四位按紫、青、品红、橙排列。型号 A、B、C、D 分别演示前四个位置，实际类别仍按报表顺序取色。应用版本的安装占比条统一用第一位紫色，实际比例由条长和可读数字共同表达。具体色值以[源 token](../../../project/styles/tokens.css)和 [TMS Web UI 消费契约](../../../contracts/tms-web-ui.json)为准。

登录页保留原环境光颜色，改由 `--aw-login-ambient-accent` 提供值。分类图表的第二色独立于登录插画。

## 消费范围

| 区域 | 图形 | 配色 |
| --- | --- | --- |
| 首页 | 设备活跃趋势 | 主蓝折线，辅以同色浅填充 |
| 首页 | 型号占比 | 分类色板，图例与扇区一致 |
| 首页 | 设备状态结构 | 语义色数据条与中性轨道 |
| 设备总览 | 设备状态分布环 | 待激活用信息蓝，在用用成功绿，停用用中性灰 |
| 设备总览 | 在用设备在线分布环 | 在线用成功绿，离线用中性灰。在线率用图内重点读数色 |
| 设备总览 | 证书状态分布环 | 未上报用中性灰，正常用成功绿，更新中用信息蓝，不匹配用警告色，异常用危险色 |
| 应用安装任务 | 执行结果分段条 | 按已有任务状态语义取图表色 |
| 固件推送任务 | 执行结果分段条 | 按已有任务状态语义取图表色 |
| 资源包推送任务 | 执行结果分段条 | 按已有任务状态语义取图表色 |
| 应用版本分发统计 | 表内安装占比条 | 统一紫色填充，使用中性轨道并保留占比文字 |

任务分段条沿用[任务执行汇总](../../components/aw-task-workflow.md)定义的状态映射。普通推送的状态筛选采用既有控件样式。各报表的数据范围、统计分母、状态映射及下钻行为沿用消费者的现行领域契约。

## 图形可读性与验证

- 图形与图例同时提供可见类别和精确数值或比例。相邻扇区采用清晰的边界，并为极小扇区缩放间隙。零值按现有报表口径显示在图例或空态。
- 图例显隐保留可读文字、键盘操作和选中反馈。重点读数在两种主题下按 AA 文字对比度核对。依赖图形区分的内容还需核对相邻边界的对比度。
- 消费者分别检查 Light / Dark、桌面和窄屏。覆盖主题切换、图例与图形同色、缺失与零值、小扇区、键盘显隐及表格内占比文字。合成示例用于视觉验收。
- 先更新 Design System 源 token、图表规范和机器契约，再同步消费者文档、实现及测试。

## 设计参考

- 分类、趋势及告警场景的配色分工与明暗主题示例。[Carbon Design System 色板](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes)
- 分类与状态用色、相邻图形间隔及标签的对比度。[Atlassian 图表配色](https://atlassian.design/foundations/color/data-visualization-color/)
- 趋势线下方的同色透明度渐层。[Grafana 时间序列样式](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/time-series/#graph-styles-options)
- 分类配色与按类别映射固定色的做法。[Ant Design Charts 颜色配置](https://charts.ant.design/en/options/plots/color/)
- 颜色之外的可见信息及相邻图形边界的对比做法。[WCAG 2.2 颜色使用](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [W3C 相邻颜色边界技术 G209](https://www.w3.org/WAI/WCAG22/Techniques/general/G209)
- 图表的辅助技术描述。[Apache ECharts 无障碍指南](https://echarts.apache.org/handbook/en/best-practices/aria/)
