/* AngelWatch Design System — page: data-cards */
(window.__AW_PAGES__ = window.__AW_PAGES__ || {})["data-cards"] = `
<div class="content">
<section class="section" id="data-cards">
  <h2 data-i18n="data-cards:title">业务卡片与视图切换</h2>
  <p class="lede" data-i18n="data-cards:intro">同一组结果可以在表格和卡片间切换。目录卡片适合查找和比较包，巡检卡片适合快速识别设备与状态。</p>

  <div class="subsection aw-card-reference-demo" data-aw-card-demo>
    <h3 data-i18n="data-cards:catalog.title">目录卡片</h3>
    <div class="aw-card-reference-toolbar">
      <span data-i18n="data-cards:catalog.total">共 2 条</span>
      <div class="aw-card-reference-switch" role="radiogroup" aria-label="显示方式" data-i18n-aria-label="data-cards:switch.label">
        <label><input class="visually-hidden" type="radio" name="aw-card-view" value="table"><svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-table"></use></svg><span data-i18n="data-cards:switch.table">表格视图</span></label>
        <label><input class="visually-hidden" type="radio" name="aw-card-view" value="card" checked><svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-grid"></use></svg><span data-i18n="data-cards:switch.card">卡片视图</span></label>
      </div>
    </div>
    <div class="table-wrap aw-card-reference-table" data-aw-card-table>
      <table class="dt">
        <caption class="visually-hidden" data-i18n="data-cards:catalog.table">固件与资源包</caption>
        <thead><tr><th scope="col" data-i18n="data-cards:fields.name">名称</th><th scope="col" data-i18n="data-cards:fields.version">版本</th><th scope="col" data-i18n="data-cards:fields.model">机型</th><th scope="col" data-i18n="data-cards:fields.size">文件大小</th><th scope="col" data-i18n="data-cards:fields.status">状态</th></tr></thead>
        <tbody>
          <tr><td><a href="#/ota-page" data-i18n="data-cards:catalog.firmware">K1352 系统升级包</a></td><td>OS26E_20261208</td><td>K1352</td><td>245 MB</td><td><span class="tag tag-success" data-i18n="data-cards:states.published">已上架</span></td></tr>
          <tr><td><a href="#/detail-page" data-i18n="data-cards:catalog.resource">P8 终端资源包</a></td><td>P8_Dual_R2351_1.1.51</td><td>K1352</td><td>65.67 MB</td><td><span class="tag tag-success" data-i18n="data-cards:states.published">已上架</span></td></tr>
        </tbody>
      </table>
    </div>
    <div class="aw-card-reference-grid" data-aw-card-grid>
      <article class="aw-card-reference" data-aw-card="catalog">
        <header class="aw-card-reference-header">
          <span class="aw-card-reference-icon" aria-hidden="true"><svg class="aw-icon"><use href="#aw-icon-file-text"></use></svg></span>
          <h4><a href="#/ota-page" data-i18n="data-cards:catalog.firmware">K1352 系统升级包</a></h4>
          <p>OS26E_20261208</p>
        </header>
        <dl class="aw-card-reference-facts">
          <div><dt data-i18n="data-cards:fields.model">机型</dt><dd>K1352</dd></div>
          <div><dt data-i18n="data-cards:fields.size">文件大小</dt><dd>245 MB</dd></div>
        </dl>
        <footer class="aw-card-reference-footer"><span class="tag tag-success" data-i18n="data-cards:states.published">已上架</span><a class="aw-card-reference-action" href="#/ota-page" aria-label="查看固件蓝图" title="查看固件蓝图" data-i18n-aria-label="data-cards:catalog.firmwareBlueprint" data-i18n-title="data-cards:catalog.firmwareBlueprint"><svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-eye"></use></svg></a></footer>
      </article>
      <article class="aw-card-reference" data-aw-card="catalog">
        <header class="aw-card-reference-header">
          <span class="aw-card-reference-icon" aria-hidden="true"><svg class="aw-icon"><use href="#aw-icon-file-text"></use></svg></span>
          <h4><a href="#/detail-page" data-i18n="data-cards:catalog.resource">P8 终端资源包</a></h4>
          <p>P8_Dual_R2351_1.1.51</p>
        </header>
        <dl class="aw-card-reference-facts">
          <div><dt data-i18n="data-cards:fields.model">机型</dt><dd>K1352</dd></div>
          <div><dt data-i18n="data-cards:fields.size">文件大小</dt><dd>65.67 MB</dd></div>
        </dl>
        <footer class="aw-card-reference-footer"><span class="tag tag-success" data-i18n="data-cards:states.published">已上架</span><a class="aw-card-reference-action" href="#/detail-page" aria-label="查看详情页范式" title="查看详情页范式" data-i18n-aria-label="data-cards:catalog.detailPattern" data-i18n-title="data-cards:catalog.detailPattern"><svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-eye"></use></svg></a></footer>
      </article>
    </div>
  </div>

  <div class="subsection">
    <h3 data-i18n="data-cards:inspection.title">巡检卡片</h3>
    <div class="aw-card-reference-grid" data-aw-card-grid>
      <article class="aw-card-reference" data-aw-card="inspection" data-aw-card-status="success">
        <header class="aw-card-reference-header">
          <h4><a href="#/detail-page">DEV-86420075</a></h4>
          <span class="tag tag-success" data-i18n="data-cards:states.online">在线</span>
        </header>
        <dl class="aw-card-reference-facts aw-card-reference-facts-inline">
          <div><dt data-i18n="data-cards:fields.deviceName">设备名称</dt><dd data-i18n="data-cards:inspection.deviceOne">前台终端</dd></div>
          <div><dt data-i18n="data-cards:fields.organization">所属机构</dt><dd data-i18n="data-cards:inspection.organization">华东服务中心</dd></div>
          <div><dt data-i18n="data-cards:fields.model">机型</dt><dd>K1352</dd></div>
        </dl>
        <footer class="aw-card-reference-footer"><a class="aw-card-reference-action" href="#/device-center-page" data-i18n="data-cards:inspection.blueprint">查看设备蓝图</a></footer>
      </article>
      <article class="aw-card-reference" data-aw-card="inspection" data-aw-card-status="neutral">
        <header class="aw-card-reference-header">
          <h4><a href="#/detail-page">DEV-86420222</a></h4>
          <span class="tag tag-neutral" data-i18n="data-cards:states.offline">离线</span>
        </header>
        <dl class="aw-card-reference-facts aw-card-reference-facts-inline">
          <div><dt data-i18n="data-cards:fields.deviceName">设备名称</dt><dd data-i18n="data-cards:inspection.deviceTwo">仓库备用终端</dd></div>
          <div><dt data-i18n="data-cards:fields.organization">所属机构</dt><dd data-i18n="data-cards:inspection.organization">华东服务中心</dd></div>
          <div><dt data-i18n="data-cards:fields.model">机型</dt><dd>K1352</dd></div>
        </dl>
        <footer class="aw-card-reference-footer"><a class="aw-card-reference-action" href="#/device-center-page" data-i18n="data-cards:inspection.blueprint">查看设备蓝图</a></footer>
      </article>
    </div>
  </div>

  <div class="subsection">
    <h3 data-i18n="data-cards:rules.title">布局与交互</h3>
    <ul>
      <li data-i18n="data-cards:rules.grid">卡片按结果容器排布，首选列宽 280px、间距 16px，窄容器使用单列。同排自然等高，页脚对齐。</li>
      <li data-i18n="data-cards:rules.status">目录卡片的状态标签放在页脚。巡检卡片有明确状态文字时，可加 4px 顶部色条。</li>
      <li data-i18n="data-cards:rules.state">切换视图保留筛选、排序、当前页、页大小及选择，不触发读取。两个视图共享数据和动作定义，结果区只有一份分页。</li>
      <li data-i18n="data-cards:rules.preference">视图偏好由页面保存。固件保留 URL 的 view 参数，设备台账和资源包各自保留本地偏好。</li>
    </ul>
    <div class="blueprint-notes"><span><a href="#/table">AWTable</a></span><span><a href="#/ota-page" data-i18n="data-cards:catalog.firmwareBlueprint">查看固件蓝图</a></span><span><a href="#/device-center-page" data-i18n="data-cards:inspection.blueprint">查看设备蓝图</a></span></div>
  </div>
</section>
</div>
`;
