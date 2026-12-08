# 树与结果区布局及异步表单弹窗

2026-12-08，TMS Web UI 组件封装 Spec 的 A1 与 A2 获准按现有交互落地。

- `AWTreeListLayout` 保留现有平板布局，分别提供 `tablet` 与 `mobile` 两个预设。机构抽屉仍以 768px 为边界。台账在平板尺寸保留 200px 紧凑栏。[布局规范](../../components/aw-page-layout.md)
- `AWFormModal` 统一确认按钮、异步等待、关闭拦截、短屏滚动、按实例回填与回焦。Enter 提交需另行评审。[异步表单弹窗](../../components/aw-form-modal.md)
