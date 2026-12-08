/* AngelWatch Design System — page: ota-page */
(window.__AW_PAGES__ = window.__AW_PAGES__ || {})["ota-page"] = `
<div class="content">
<section class="section" id="ota-page">
  <p class="section-eyebrow"><span data-i18n="ota-page:text.001">页面蓝图 · OTA 升级</span></p>
  <h2><span data-i18n="ota-page:text.002">OTA 升级 OtaPage</span></h2>
  <p class="lede"><span data-i18n="ota-page:text.003">OTA 升级页管理升级文件、基线版本、适配机型、更新推送和推送固件包。所有文案必须前置版本、机型、范围和风险，避免只写“更新”或“执行”。</span></p>

  <div class="surface blueprint-shell-surface" style="padding:0">
    <div class="blueprint-split-shell">
      <!-- 左:机构树(对应旧 simpleTree, store_list) -->
      <div class="ota-tree">
        <div class="ot-h">
          <strong><span data-i18n="ota-page:text.004">机构列表</span></strong>
          <button class="btn btn-text btn-sm" style="padding:0 4px">⟳</button>
        </div>
        <div class="ot-search"><input class="input" placeholder="搜索机构" data-i18n-placeholder="ota-page:text.005" /></div>
        <div class="ot-list">
          <div class="ot-row"><span class="ot-arrow">▾</span><span><span data-i18n="ota-page:text.006">集团总部</span></span><span class="ot-count">128</span></div>
          <div class="ot-row sub"><span class="ot-arrow">▾</span><span><span data-i18n="ota-page:text.007">华东大区</span></span><span class="ot-count">42</span></div>
          <div class="ot-row sub2 act"><span><span data-i18n="ota-page:text.008">上海运营中心</span></span><span class="ot-count">12</span></div>
          <div class="ot-row sub2"><span><span data-i18n="ota-page:text.009">杭州分中心</span></span><span class="ot-count">8</span></div>
          <div class="ot-row sub2"><span><span data-i18n="ota-page:text.010">南京营业厅</span></span><span class="ot-count">6</span></div>
          <div class="ot-row sub"><span class="ot-arrow">▸</span><span><span data-i18n="ota-page:text.011">华北大区</span></span><span class="ot-count">38</span></div>
          <div class="ot-row sub"><span class="ot-arrow">▸</span><span><span data-i18n="ota-page:text.012">华南大区</span></span><span class="ot-count">30</span></div>
          <div class="ot-row sub"><span class="ot-arrow">▸</span><span><span data-i18n="ota-page:text.013">西南大区</span></span><span class="ot-count">18</span></div>
        </div>
      </div>

      <!-- 右:OTA 包列表 -->
      <div class="ota-main">
        <!-- 搜索表单 -->
        <div class="lp-toolbar">
          <div class="row" style="gap:12px;flex:1;min-width:0">
            <div class="filter-field"><label><span data-i18n="ota-page:text.014">名称</span></label><input class="input" placeholder="OTA 包名称" data-i18n-placeholder="ota-page:text.015" /></div>
            <div class="filter-field"><label><span data-i18n="ota-page:text.016">新版本</span></label><input class="input" placeholder="如 v3.5.0" data-i18n-placeholder="ota-page:text.017" /></div>
            <div class="filter-field"><label><span data-i18n="ota-page:text.018">基线版本</span></label><input class="input" placeholder="如 v3.4.2" data-i18n-placeholder="ota-page:text.019" /></div>
            <button class="btn btn-primary btn-sm"><span data-i18n="ota-page:text.020">查询</span></button>
            <button class="btn btn-sm"><span data-i18n="ota-page:text.021">重置</span></button>
          </div>
        </div>

        <!-- 工具栏 -->
        <div class="lp-actions">
          <div class="row" style="gap:6px">
            <button class="btn btn-primary btn-sm"><span data-i18n="ota-page:text.022">+ 添加升级包</span></button>
            <button class="btn btn-sm"><span data-i18n="ota-page:text.023">推送固件包</span></button>
            <button class="btn btn-sm"><span data-i18n="ota-page:text.024">推送日志</span></button>
          </div>
          <div class="row" style="gap:6px">
            <button class="btn-icn" title="刷新" data-i18n-title="ota-page:text.025">⟳</button>
            <button class="btn-icn act" title="表格视图" data-i18n-title="ota-page:text.026">☰</button>
            <button class="btn-icn" title="卡片视图" data-i18n-title="ota-page:text.027">⊞</button>
            <button class="btn-icn" title="列设置" data-i18n-title="ota-page:text.028">⚙</button>
          </div>
        </div>

        <!-- 列:name / store / new_version / base_version / size / adapter_model / create_time / state / operate -->
        <div class="table-wrap" style="border:0;border-radius:0;flex:1;overflow:auto">
          <table class="dt">
            <thead>
              <tr>
                <th><span data-i18n="ota-page:text.029">名称</span></th>
                <th style="width:120px"><span data-i18n="ota-page:text.030">机构</span></th>
                <th style="width:120px"><span data-i18n="ota-page:text.031">新版本</span></th>
                <th style="width:120px"><span data-i18n="ota-page:text.032">基线版本</span></th>
                <th class="colnum" style="width:80px"><span data-i18n="ota-page:text.033">大小</span></th>
                <th style="width:120px"><span data-i18n="ota-page:text.034">适配机型</span></th>
                <th style="width:140px"><span data-i18n="ota-page:text.035">创建时间</span></th>
                <th style="width:180px"><span data-i18n="ota-page:text.036">状态</span></th>
                <th style="width:140px" class="colactions"><span data-i18n="ota-page:text.037">操作</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><span data-i18n="ota-page:text.038">v3.5.0 灰度包</span></strong></td>
                <td><span data-i18n="ota-page:text.039">上海运营中心</span></td>
                <td><code style="color: var(--aw-primary-text)">v3.5.0</code></td>
                <td><code>v3.4.2</code></td>
                <td class="colnum">245 MB</td>
                <td>AW-Pro 5</td>
                <td>2026-04-27 09:12</td>
                <td><span class="status-dot is-processing"><span data-i18n="ota-page:text.040">审核中</span></span></td>
                <td class="colactions"><button class="btn btn-link"><span data-i18n="ota-page:text.041">详情</span></button><button class="btn btn-link btn-danger-link"><span data-i18n="ota-page:text.042">撤回</span></button></td>
              </tr>
              <tr>
                <td><strong><span data-i18n="ota-page:text.043">v3.4.2 全量包</span></strong></td>
                <td><span data-i18n="ota-page:text.044">集团总部</span></td>
                <td><code>v3.4.2</code></td>
                <td><code>v3.4.1</code></td>
                <td class="colnum">198 MB</td>
                <td>AW-Pro 5/7</td>
                <td>2026-04-26 02:00</td>
                <td><span class="status-dot is-success"><span data-i18n="ota-page:text.045">已上架</span></span></td>
                <td class="colactions"><button class="btn btn-link"><span data-i18n="ota-page:text.046">详情</span></button><button class="btn btn-link"><span data-i18n="ota-page:text.047">推送</span></button></td>
              </tr>
              <tr>
                <td><strong><span data-i18n="ota-page:text.048">v3.5.0 定期上架包</span></strong></td>
                <td><span data-i18n="ota-page:text.049">上海运营中心</span></td>
                <td><code>v3.5.0</code></td>
                <td><code>v3.4.2</code></td>
                <td class="colnum">245 MB</td>
                <td>AW-Pro 5</td>
                <td>2026-04-25 18:30</td>
                <td><span class="status-dot is-processing"><span data-i18n="ota-page:text.050">定期上架</span></span></td>
                <td class="colactions"><button class="btn btn-link"><span data-i18n="ota-page:text.051">详情</span></button><button class="btn btn-link"><span data-i18n="ota-page:text.052">编辑</span></button></td>
              </tr>
              <tr>
                <td><strong><span data-i18n="ota-page:text.053">v3.4.0 回滚包</span></strong></td>
                <td><span data-i18n="ota-page:text.054">华南大区</span></td>
                <td><code style="color:var(--aw-danger)">v3.4.0</code></td>
                <td><code>v3.4.1</code></td>
                <td class="colnum">195 MB</td>
                <td>AW-Pro 7</td>
                <td>2026-04-24 21:55</td>
                <td><span class="status-dot is-error"><span data-i18n="ota-page:text.055">已拒绝</span></span></td>
                <td class="colactions"><button class="btn btn-link"><span data-i18n="ota-page:text.056">详情</span></button><button class="btn btn-link"><span data-i18n="ota-page:text.057">重新提交</span></button></td>
              </tr>
              <tr>
                <td><strong><span data-i18n="ota-page:text.058">AW-Mini 适配包</span></strong></td>
                <td><span data-i18n="ota-page:text.059">集团总部</span></td>
                <td><code>v2.8.5</code></td>
                <td><code>v2.8.4</code></td>
                <td class="colnum">134 MB</td>
                <td>AW-Mini</td>
                <td>2026-04-23 11:08</td>
                <td><span class="status-dot is-neutral"><span data-i18n="ota-page:text.060">已下架</span></span></td>
                <td class="colactions"><button class="btn btn-link"><span data-i18n="ota-page:text.061">详情</span></button><button class="btn btn-link"><span data-i18n="ota-page:text.062">推送</span></button></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="lp-pager">
          <span class="meta"><span data-i18n="ota-page:text.063">共 38 条</span></span>
          <div class="pager" data-total-pages="2"><button class="page">‹</button><button class="page is-active">1</button><button class="page">2</button><button class="page">›</button></div>
        </div>
      </div>
    </div>
  </div>

  <div class="subsection">
    <h3 data-i18n="ota-page:text.064">视图切换 · 表格 / 卡片</h3>
    <p><span data-i18n="ota-page:text.066">在结果工具栏右侧切换表格与目录卡片。固件页面用 URL 的 view 参数恢复视图，切换保留当前筛选、排序与页码，不重新读取数据。</span> <a href="#/data-cards" data-i18n="ota-page:text.065">查看卡片与切换示例</a></p>
  </div>
  <div class="subsection">
    <h3><span data-i18n="ota-page:preflight.title">推送前检查 · Preflight</span></h3>
    <table class="map-table">
      <thead><tr><th><span data-i18n="ota-page:preflight.item">检查项</span></th><th><span data-i18n="ota-page:preflight.pass">通过条件</span></th><th><span data-i18n="ota-page:preflight.block">阻断反馈</span></th></tr></thead>
      <tbody>
        <tr><td><span data-i18n="ota-page:preflight.package">升级包</span></td><td><span data-i18n="ota-page:preflight.packagePass">签名、校验值、基线版本和安卓版本有效</span></td><td><span data-i18n="ota-page:preflight.packageBlock">Alert 展示错误码并返回文件处理</span></td></tr>
        <tr><td><span data-i18n="ota-page:preflight.models">适配机型</span></td><td><span data-i18n="ota-page:preflight.modelsPass">目标设备与适配机型、基线版本匹配</span></td><td><span data-i18n="ota-page:preflight.modelsBlock">列出不匹配设备和跳过数量</span></td></tr>
        <tr><td><span data-i18n="ota-page:preflight.scope">推送范围</span></td><td><span data-i18n="ota-page:preflight.scopePass">无重复、非法范围或无权限机构</span></td><td><span data-i18n="ota-page:preflight.scopeBlock">聚焦首个错误并保留已选范围</span></td></tr>
        <tr><td><span data-i18n="ota-page:preflight.risk">风险确认</span></td><td><span data-i18n="ota-page:preflight.riskPass">展示强制、数据初始化、延迟时间和预计设备数</span></td><td><span data-i18n="ota-page:preflight.riskBlock">权限不足时禁用并说明原因</span></td></tr>
      </tbody>
    </table>
  </div>

  <div class="subsection" data-component-contract>
    <h3><span data-i18n="common:component.contract">组件契约</span></h3>
    <div class="blueprint-notes"><span><a href="#/table">Table</a></span><span><a href="#/data-cards">AWCard</a></span><span><a href="#/upload">Upload</a></span><span><a href="#/progress">Progress</a></span><span><a href="#/feedback">Feedback</a></span></div>
    <div class="blueprint-notes" data-page-dependency><span><a href="#/push-page">PushPage</a></span></div>
  </div>
</section>
</div>
`;
