/* AngelWatch Design System — SPA 路由器
 *
 * 单页面应用控制器。负责:
 *   1. 主题持久化 (localStorage 'aw-theme')
 *   2. 渲染品牌区 / 侧边栏 / toolbar (面包屑 + 主题切换)
 *   3. hash 路由 (#/color → 动态 <script> 加载 pages/color.js → inject into <main>)
 *   4. 跨视图保持 active 状态 / 滚动顶部 / 文档标题
 *
 * **完全静态,file:// 直接打开就能用。**
 * 每个 page fragment 都是 JS 文件,通过 `<script>` 动态注入而非 fetch(),
 * 避开浏览器对 file:// 协议下 fetch 的限制。
 */
(function () {
  'use strict';

  var demoControlId = 0;

  // === 66 routes (id → label, group) across 6 navigation groups ===
  var ROUTES = [
    ['overview',              '设计系统概览',                        '导览'],
    ['ai-reference',          'AI 开发入口',                       '导览'],
    ['cases',                 '终端管理实践案例',                      '导览'],
    ['color',                 '色彩 Token',                      '设计基础'],
    ['dark',                  '暗色主题',                          '设计基础'],
    ['i18n',                  '多语言',                           '设计基础'],
    ['type',                  '字体与字号',                         '设计基础'],
    ['space',                 '间距',                            '设计基础'],
    ['radius',                '圆角与阴影',                         '设计基础'],
    ['motion',                '动效',                            '设计基础'],
    ['layout',                '布局栅格',                          '设计基础'],
    ['responsive',            '响应式断点',                         '设计基础'],
    ['palette',               '扩展色板',                          '设计基础'],
    ['icons',                 '图标',                            '设计基础'],
    ['illustration',          '图形化规则',                         '设计基础'],
    ['a11y',                  '无障碍',                           '设计基础'],
    ['buttons',               '按钮 Button',                     '通用组件'],
    ['inputs',                '输入与表单 Input',                   '通用组件'],
    ['menu',                  '菜单 Menu',                       '通用组件'],
    ['nav-comp',              '导航与标签页',                        '通用组件'],
    ['table',                 '统一表格 AWTable',                      '通用组件'],
    ['tags',                  '标签与状态 Tag',                     '通用组件'],
    ['feedback',              '反馈 Feedback',                   '通用组件'],
    ['progress',              '进度与步骤',                         '通用组件'],
    ['datepicker',            '日期选择',                          '通用组件'],
    ['upload',                '上传 Upload',                     '通用组件'],
    ['tree-comp',             '树 Tree',                        '通用组件'],
    ['drawer',                '抽屉 Drawer',                     '通用组件'],
    ['toast',                 '消息与通知',                         '通用组件'],
    ['skeleton',              '骨架屏 Skeleton',                  '通用组件'],
    ['status-matrix',         '终端状态矩阵',                        '业务模式'],
    ['data-cards',            '业务卡片与视图切换',                 '业务模式'],
    ['row-actions',           '行操作 RowActions',                '业务模式'],
    ['charts',                '数据图表 Charts',                   '业务模式'],
    ['cascader',              '级联与穿梭',                         '业务模式'],
    ['advanced-form',         '数字输入与校验',                       '业务模式'],
    ['tab-variants',          'Tabs 与操作确认',             '业务模式'],
    ['avatar-result',         '头像 / 结果 / 描述',                  '业务模式'],
    ['empty-state',           '空状态 Empty',                     '业务模式'],
    ['error-page',            '错误页 ErrorPage',                 '业务模式'],
    ['loading-levels',        '加载层次 Loading',                  '业务模式'],
    ['page-header',           '页头 PageHeader',                 '业务模式'],
    ['shell',                 '应用外壳 Shell',                    '页面蓝图'],
    ['login-page',            '登录页 LoginPage',                 '页面蓝图'],
    ['list-page',             '列表页 ListPage',                  '页面蓝图'],
    ['detail-page',           '详情页 DetailPage',                '页面蓝图'],
    ['form-page',             '表单页 FormPage',                  '页面蓝图'],
    ['tree-list',             '树列表 TreeListLayout',            '页面蓝图'],
    ['wizard-page',           '向导页 WizardPage',                '页面蓝图'],
    ['dash-page',             '首页仪表盘 Dashboard',               '页面蓝图'],
    ['device-center-page',    '数据中心 DeviceCenterPage',         '页面蓝图'],
    ['market-page',           '应用市场 MarketPage',               '页面蓝图'],
    ['ota-page',              'OTA 升级 OtaPage',                '页面蓝图'],
    ['push-page',             '推送任务 PushPage',                 '页面蓝图'],
    ['user-mgmt-page',        '账户权限 UserMgmtPage',             '页面蓝图'],
    ['map-page',              '设备地图 MapPage',                  '页面蓝图'],
    ['service-page',          '增值服务 ServicePage',              '页面蓝图'],
    ['ops-page',              '运营与系统管理 OpsPage',               '页面蓝图'],
    ['ecosystem',             '生态库集成',                         '工程落地'],
    ['tech-stack',            '技术栈速查',                         '工程落地'],
    ['config-provider',       '全局配置 ConfigProvider',           '工程落地'],
    ['api',                   '组件 API 约定',                     '工程落地'],
    ['data-format',           '数据格式',                          '工程落地'],
    ['copywriting',           '文案规范',                          '工程落地'],
    ['whitelabel',            '白标与租户主题',                       '工程落地'],
    ['do-dont',               '规范红线',                          '工程落地']
  ];
  var ROUTE_MAP = {};
  ROUTES.forEach(function (r) { ROUTE_MAP[r[0]] = { label: r[1], group: r[2] }; });
  var DEFAULT_ROUTE = 'overview';
  var GROUP_KEYS = {
    '导览': 'guide',
    '设计基础': 'foundations',
    '通用组件': 'components',
    '业务模式': 'patterns',
    '页面蓝图': 'blueprints',
    '工程落地': 'implementation'
  };

  var BRAND_LOGO = 'favicon.ico';
  var SUN_SVG  = '<svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-sun"></use></svg>';
  var MOON_SVG = '<svg class="aw-icon" aria-hidden="true"><use href="#aw-icon-moon"></use></svg>';
  var BACK_SVG = '<svg class="aw-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#aw-icon-arrow-left"></use></svg>';

  function createFallbackI18n() {
    var locale = 'zh-CN';
    return {
      setLocale: function (value) {
        locale = value === 'en-US' || value === 'en' ? 'en-US' : 'zh-CN';
        return locale;
      },
      getLocale: function () { return locale; },
      register: function () {},
      t: function (_, params, fallback) {
        return String(fallback == null ? '' : fallback).replace(/\{([A-Za-z0-9_]+)\}/g, function (placeholder, key) {
          return params && params[key] != null ? String(params[key]) : placeholder;
        });
      },
      apply: function () {},
      getCatalogs: function () { return {}; }
    };
  }

  window.__AW_I18N__ = window.__AW_I18N__ || createFallbackI18n();

  function tCommon(key, params, fallback) {
    return window.__AW_I18N__.t('common:' + key, params, fallback);
  }

  function getGroupLabel(group) {
    return tCommon('group.' + GROUP_KEYS[group], null, group);
  }

  function getRouteLabel(routeId) {
    return tCommon('route.' + routeId, null, ROUTE_MAP[routeId].label);
  }

  function getCurrentLocale() {
    return window.__AW_I18N__.getLocale();
  }

  function formatMonth(date, locale) {
    return new Intl.DateTimeFormat(locale || getCurrentLocale(), { year: 'numeric', month: 'long' }).format(date);
  }

  function formatNumber(value, locale) {
    return new Intl.NumberFormat(locale || getCurrentLocale()).format(value);
  }

  function padDatePart(value) {
    return String(value).padStart(2, '0');
  }

  function formatDateValue(year, month, day) {
    return year + '-' + padDatePart(month + 1) + '-' + padDatePart(day);
  }

  function renderCalendarMonth(root, monthDate) {
    var calendar = root.querySelector('.calendar');
    var grid = calendar && calendar.querySelector('.grid');
    var label = calendar && calendar.querySelector('[data-demo-output="month-label"]');
    if (!grid || !label) return;

    var year = monthDate.getFullYear();
    var month = monthDate.getMonth();
    var firstWeekday = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var daysInPreviousMonth = new Date(year, month, 0).getDate();
    var cellCount = Math.max(35, Math.ceil((firstWeekday + daysInMonth) / 7) * 7);
    var selectedDate = getOutput(root, 'date', '');
    var rangeStart = getOutput(root, 'range-start', '');
    var rangeEnd = getOutput(root, 'range-end', '');

    grid.querySelectorAll('.day').forEach(function (day) { day.remove(); });
    for (var cell = 0; cell < cellCount; cell++) {
      var dayNumber = cell - firstWeekday + 1;
      if (dayNumber < 1 || dayNumber > daysInMonth) {
        var muted = document.createElement('div');
        muted.className = 'day muted';
        muted.textContent = dayNumber < 1 ? daysInPreviousMonth + dayNumber : dayNumber - daysInMonth;
        grid.appendChild(muted);
        continue;
      }

      var dateValue = formatDateValue(year, month, dayNumber);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'day';
      button.setAttribute('data-demo-action', 'date-select');
      button.setAttribute('data-date', dateValue);
      button.setAttribute('aria-label', new Intl.DateTimeFormat(getCurrentLocale(), {
        year: 'numeric', month: 'long', day: 'numeric'
      }).format(new Date(year, month, dayNumber)));
      if (dateValue >= rangeStart && dateValue <= rangeEnd) button.classList.add('in-range');
      if (dateValue === selectedDate) button.classList.add('selected');
      if (dateValue === '2026-04-27') button.classList.add('today');
      button.textContent = String(dayNumber);
      grid.appendChild(button);
    }

    label.textContent = formatMonth(monthDate, getCurrentLocale());
    label.setAttribute('data-calendar-month', year + '-' + padDatePart(month + 1));
  }

  // === sidebar grouping ===
  function groupRoutes() {
    var groups = {};
    ROUTES.forEach(function (r) {
      (groups[r[2]] = groups[r[2]] || []).push({ id: r[0], label: r[1] });
    });
    // Menu order follows the reading path: orient → foundations → components → business patterns → pages → implementation.
    var order = ['导览', '设计基础', '通用组件', '业务模式', '页面蓝图', '工程落地'];
    return order.map(function (name) { return [name, groups[name] || []]; });
  }

  function buildSidebar(activeId) {
    var html = [
      '<div class="brand">',
      '  <div class="brand-logo"><img src="' + BRAND_LOGO + '" alt="AngelWatch" /></div>',
      '  <div class="brand-name">AngelWatch<small>Design System</small></div>',
      '</div>'
    ];
    groupRoutes().forEach(function (g) {
      var name = g[0], items = g[1];
      if (!items.length) return;
      var groupLabelId = 'nav-group-' + GROUP_KEYS[name];
      html.push('');
      html.push('<div class="nav-section" id="' + groupLabelId + '">' + getGroupLabel(name) + '</div>');
      html.push('<nav class="nav" aria-labelledby="' + groupLabelId + '">');
      items.forEach(function (it) {
        var cls = it.id === activeId ? ' class="active"' : '';
        var current = it.id === activeId ? ' aria-current="page"' : '';
        html.push('  <a href="#/' + it.id + '"' + cls + current + '><span class="dot"></span>' + getRouteLabel(it.id) + '</a>');
      });
      html.push('</nav>');
    });
    return html.join('\n');
  }

  function buildLocaleToggle() {
    var current = getCurrentLocale();
    return '<div class="locale-toggle-fixed" role="group" aria-label="' + tCommon('language.switch', null, '语言切换') + '">' +
      '<button class="tt-btn' + (current === 'zh-CN' ? ' is-active' : '') + '" data-locale-set="zh-CN" aria-pressed="' + (current === 'zh-CN' ? 'true' : 'false') + '" aria-label="' + tCommon('language.zh', null, '中文') + '">' + tCommon('language.zh', null, '中文') + '</button>' +
      '<button class="tt-btn' + (current === 'en-US' ? ' is-active' : '') + '" data-locale-set="en-US" aria-pressed="' + (current === 'en-US' ? 'true' : 'false') + '" aria-label="' + tCommon('language.en', null, 'English') + '">' + tCommon('language.en', null, 'English') + '</button>' +
      '</div>';
  }

  function buildThemeToggle() {
    return '<div class="theme-toggle-fixed" role="group" aria-label="' + tCommon('theme.switch', null, '主题切换') + '">' +
      '<button class="tt-btn" data-theme-set="light" aria-label="' + tCommon('theme.light', null, 'Light 主题') + '">' + SUN_SVG + tCommon('theme.light', null, 'Light') + '</button>' +
      '<button class="tt-btn" data-theme-set="dark" aria-label="' + tCommon('theme.dark', null, 'Dark 主题') + '">' + MOON_SVG + tCommon('theme.dark', null, 'Dark') + '</button>' +
      '</div>';
  }

  function buildToolbar(routeId) {
    var meta = ROUTE_MAP[routeId];
    var bcLeaf, bcGroup;
    if (routeId === 'overview') {
      bcGroup = getGroupLabel('导览');
      bcLeaf = tCommon('breadcrumb.overview', null, '概览');
    } else {
      bcGroup = getGroupLabel(meta.group);
      bcLeaf = getRouteLabel(routeId);
    }
    var back = routeId === DEFAULT_ROUTE ? '' :
      '<button class="btn btn-back comp-back" type="button" data-route-back aria-label="' +
      tCommon('navigation.backToPreviousPage', null, '返回上一访问页') + '">' + BACK_SVG +
      '<span>' + tCommon('navigation.back', null, '返回') + '</span></button>';
    var bc = '<div class="comp-bc">' + back + '<div class="comp-bc-path">' +
             (routeId === 'overview' ? '<span class="leaf">' + bcLeaf + '</span>' :
              '<a href="#/overview">' + tCommon('breadcrumb.home', null, '概览') + '</a>' +
              '<span class="sep">/</span>' +
              '<span class="group">' + bcGroup + '</span>' +
              '<span class="sep">/</span>' +
              '<span class="leaf">' + bcLeaf + '</span>') +
             '</div></div>';
    var navToggle = '<button type="button" class="doc-nav-toggle" data-doc-nav-toggle aria-controls="app-side" aria-expanded="false" aria-label="' +
      tCommon('navigation.open', null, '打开导航') + '">' +
      '<span aria-hidden="true"><i></i><i></i><i></i></span></button>';
    var navBackdrop = '<button type="button" class="doc-nav-backdrop" data-doc-nav-close tabindex="-1" aria-hidden="true" aria-label="' +
      tCommon('navigation.close', null, '关闭导航') + '"></button>';
    return navToggle + bc + '<div class="toolbar-controls">' + buildLocaleToggle() + buildThemeToggle() + '</div>' + navBackdrop;
  }

  function isDrawerNavigation() {
    return window.matchMedia('(max-width: 1100px)').matches;
  }

  function getNavToggle() {
    return document.querySelector('[data-doc-nav-toggle]');
  }

  function syncNavigationDrawer(open, options) {
    options = options || {};
    var sidebar = document.getElementById('app-side');
    var toggle = getNavToggle();
    if (!sidebar || !toggle) return;
    var drawerMode = isDrawerNavigation();
    var nextOpen = drawerMode && Boolean(open);
    document.body.classList.toggle('doc-nav-open', nextOpen);
    toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', nextOpen ?
      tCommon('navigation.close', null, '关闭导航') :
      tCommon('navigation.open', null, '打开导航'));
    if (drawerMode && !nextOpen) {
      sidebar.setAttribute('aria-hidden', 'true');
      sidebar.setAttribute('inert', '');
    } else {
      sidebar.removeAttribute('aria-hidden');
      sidebar.removeAttribute('inert');
    }
    if (nextOpen && options.focusActive !== false) {
      var active = sidebar.querySelector('.nav a.active');
      var navFocusTarget = active || sidebar.querySelector('a[href]');
      window.setTimeout(function () {
        if (navFocusTarget) navFocusTarget.focus({ preventScroll: true });
      }, 220);
    } else if (options.restoreFocus) {
      toggle.focus({ preventScroll: true });
    }
  }

  function revealActiveNavigation() {
    var sidebar = document.getElementById('app-side');
    var active = sidebar && sidebar.querySelector('.nav a.active');
    if (!sidebar || !active) return;
    window.requestAnimationFrame(function () {
      var desiredTop = active.offsetTop - Math.max(24, (sidebar.clientHeight - active.offsetHeight) / 2);
      sidebar.scrollTop = Math.max(0, desiredTop);
    });
  }

  function wireNavigationDrawer() {
    var sidebar = document.getElementById('app-side');
    var toggle = getNavToggle();
    var backdrop = document.querySelector('[data-doc-nav-close]');
    if (!sidebar || !toggle) return;
    toggle.onclick = function () {
      syncNavigationDrawer(!document.body.classList.contains('doc-nav-open'));
    };
    if (backdrop) backdrop.onclick = function () {
      syncNavigationDrawer(false, { restoreFocus: true });
    };
    sidebar.onclick = function (event) {
      var link = event.target.closest && event.target.closest('a[href^="#/"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
      syncNavigationDrawer(false, { focusActive: false });
      if (link.getAttribute('href') === location.hash) {
        event.preventDefault();
        loadRoute(getRouteFromHash(), { focusHeading: true });
      }
    };
    syncNavigationDrawer(document.body.classList.contains('doc-nav-open'), { focusActive: false });
    revealActiveNavigation();
  }

  // === theme handling ===
  function getSavedTheme() {
    try {
      var t = localStorage.getItem('aw-theme');
      return (t === 'dark' || t === 'light') ? t : null;
    } catch (e) { return null; }
  }

  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('aw-theme', t); } catch (e) {}
    syncThemeButtons();
  }

  function syncThemeButtons() {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    document.querySelectorAll('[data-theme-set]').forEach(function (b) {
      var active = b.getAttribute('data-theme-set') === current;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function wireThemeToggle() {
    syncThemeButtons();
    document.querySelectorAll('[data-theme-set]').forEach(function (b) {
      // Avoid double-binding by replacing the listener
      b.onclick = function () { setTheme(b.getAttribute('data-theme-set')); };
    });
  }

  function setLocale(locale) {
    var scrollY = window.scrollY || 0;
    var normalized = window.__AW_I18N__.setLocale(locale);
    document.documentElement.setAttribute('lang', normalized);
    try { localStorage.setItem('aw-locale', normalized); } catch (e) {}
    loadRoute(getRouteFromHash() || DEFAULT_ROUTE, { preserveScroll: true, scrollY: scrollY, focusLocale: normalized });
  }

  function syncLocaleButtons() {
    var current = getCurrentLocale();
    document.querySelectorAll('[data-locale-set]').forEach(function (b) {
      var active = b.getAttribute('data-locale-set') === current;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function wireLocaleToggle() {
    syncLocaleButtons();
    document.querySelectorAll('[data-locale-set]').forEach(function (b) {
      b.onclick = function () { setLocale(b.getAttribute('data-locale-set')); };
    });
  }

  function wireToolbarBack() {
    var button = document.querySelector('#app-toolbar [data-route-back]');
    if (button) button.onclick = function () { navigateBack(button); };
  }

  // === demo interactions ===
  function setSingleActive(el, selector, cls) {
    var scope = el.parentElement || document;
    scope.querySelectorAll(selector).forEach(function (item) {
      item.classList.remove(cls);
      item.classList.remove('is-active');
      if (item.matches('button, .chip')) item.setAttribute('aria-pressed', 'false');
    });
    el.classList.add(cls);
    el.classList.add('is-active');
    if (el.matches('button, .chip')) el.setAttribute('aria-pressed', 'true');
  }

  function setOutput(root, name, value) {
    root.querySelectorAll('[data-demo-output="' + name + '"]').forEach(function (el) {
      el.textContent = value;
    });
  }

  function getOutput(root, name, fallback) {
    var el = root.querySelector('[data-demo-output="' + name + '"]');
    return el ? el.textContent : fallback;
  }

  function pulse(el) {
    el.classList.add('demo-pressed');
    window.setTimeout(function () { el.classList.remove('demo-pressed'); }, 180);
  }

  function showDemoToast(root, message) {
    var toast = root.querySelector('.demo-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'demo-toast';
      toast.setAttribute('role', 'status');
      root.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showDemoToast.timer);
    showDemoToast.timer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 1400);
  }

  function updateDateTimeStart(root) {
    var emptyDate = tCommon('picker.dateEmpty', null, '未选择日期');
    var emptyTime = tCommon('picker.timeEmpty', null, '未选择时间');
    var date = getOutput(root, 'date', '2026-04-20');
    var time = getOutput(root, 'time', '02:00');
    if (date === emptyDate || time === emptyTime) return;
    setOutput(root, 'datetime-start', date + ' ' + time);
  }

  function handleDemoAction(root, el, action, event) {
    event.preventDefault();
    pulse(el);

    if (action === 'copy-trace') {
      copyDemoText(el.getAttribute('data-copy-text')).then(function () {
        if (root.contains(el)) showDemoToast(root, tCommon('demo.traceCopied', null, '已复制示例 Trace ID'));
      }).catch(function () {
        if (root.contains(el)) showDemoToast(root, tCommon('demo.copyFailed', null, '无法自动复制，请手动选择并复制 Trace ID'));
      });
      return;
    }

    if (action === 'retry-error') {
      var card = el.closest('.errorpage-card');
      if (!card) return;
      card.querySelector('.ep-illust').hidden = true;
      card.querySelector('.ep-code').textContent = 'DEMO · OK';
      var heading = card.querySelector('h3');
      heading.textContent = tCommon('demo.retryRecovered', null, '示例已恢复');
      heading.setAttribute('tabindex', '-1');
      var description = card.querySelector('.ep-sub');
      description.textContent = tCommon('demo.retryExplanation', null, '已演示安全重试后的恢复状态；没有发送服务请求。重新进入本页可再次查看错误示例。');
      description.setAttribute('role', 'status');
      card.querySelector('.ep-actions').hidden = true;
      heading.focus();
      return;
    }

    if (action === 'quick-range') {
      setSingleActive(el, '.chip', 'active');
      setOutput(root, 'range-start', el.getAttribute('data-range-start'));
      setOutput(root, 'range-end', el.getAttribute('data-range-end'));
      setOutput(root, 'date', el.getAttribute('data-range-end'));
      updateDateTimeStart(root);
      showDemoToast(root, tCommon('demo.quickRange', { label: el.textContent.trim() }, '已切换到「{label}」'));
      return;
    }

    if (action === 'date-select') {
      var calendar = el.closest('.calendar');
      if (calendar) {
        calendar.querySelectorAll('.day.selected').forEach(function (day) {
          day.classList.remove('selected');
        });
      }
      el.classList.add('selected');
      setOutput(root, 'date', el.getAttribute('data-date'));
      setOutput(root, 'range-end', el.getAttribute('data-date'));
      updateDateTimeStart(root);
      showDemoToast(root, tCommon('demo.dateSelected', { date: el.getAttribute('data-date') }, '已选择日期 {date}'));
      return;
    }

    if (action === 'time-select') {
      setSingleActive(el, '.time-option', 'active');
      var time = el.getAttribute('data-time');
      var endMap = { '02:00': '06:00', '06:00': '10:00', '12:30': '16:30', '22:00': '02:00(+1)' };
      setOutput(root, 'time', time);
      setOutput(root, 'datetime-end', endMap[time] || '06:00');
      updateDateTimeStart(root);
      showDemoToast(root, tCommon('demo.timeSelected', { time: time }, '已选择时间 {time}'));
      return;
    }

    if (action === 'time-part') {
      setSingleActive(el, 'button', 'active');
      var picker = el.closest('.time-picker');
      if (picker) {
        var cols = picker.querySelectorAll('.time-col');
        var hEl = cols[0].querySelector('.active,.is-active') || cols[0].querySelector('button');
        var mEl = cols[1].querySelector('.active,.is-active') || cols[1].querySelector('button');
        var sEl = cols[2].querySelector('.active,.is-active') || cols[2].querySelector('button');
        var h = hEl ? hEl.textContent.trim() : '00';
        var m = mEl ? mEl.textContent.trim() : '00';
        var s = sEl ? sEl.textContent.trim() : '00';
        var value = h + ':' + m + (s === '00' ? '' : ':' + s);
        setOutput(root, 'time', value);
        updateDateTimeStart(root);
        showDemoToast(root, tCommon('demo.timeSet', { time: value }, '已设置时间 {time}'));
      }
      return;
    }

    if (action === 'month-prev' || action === 'month-next') {
      var label = root.querySelector('[data-demo-output="month-label"]');
      var monthValue = label && label.getAttribute('data-calendar-month') || '2026-04';
      var monthParts = monthValue.split('-');
      var monthDate = new Date(Number(monthParts[0]), Number(monthParts[1]) - 1, 1);
      monthDate.setMonth(monthDate.getMonth() + (action === 'month-prev' ? -1 : 1));
      renderCalendarMonth(root, monthDate);
      var monthLabel = formatMonth(monthDate, getCurrentLocale());
      showDemoToast(root, tCommon('demo.monthChanged', { month: monthLabel }, '切换到 {month}'));
      return;
    }

    if (action === 'clear-picker') {
      setOutput(root, 'date', tCommon('picker.dateEmpty', null, '未选择日期'));
      setOutput(root, 'time', tCommon('picker.timeEmpty', null, '未选择时间'));
      setOutput(root, 'range-start', tCommon('picker.rangeStart', null, '开始日期'));
      setOutput(root, 'range-end', tCommon('picker.rangeEnd', null, '结束日期'));
      setOutput(root, 'datetime-start', tCommon('picker.dateTimeStart', null, '开始时间'));
      setOutput(root, 'datetime-end', tCommon('picker.dateTimeEnd', null, '结束时间'));
      root.querySelectorAll('.selected,.active,.is-active').forEach(function (item) {
        if (!item.hasAttribute('data-theme-set')) {
          item.classList.remove('selected', 'active', 'is-active');
        }
      });
      showDemoToast(root, tCommon('demo.selectionCleared', null, '已清空选择'));
      return;
    }

    if (action === 'confirm-picker') {
      showDemoToast(root, tCommon('demo.selectionConfirmed', null, '已确认当前日期时间'));
      return;
    }
  }

  function copyDemoText(value) {
    if (!value) return Promise.reject(new Error('Missing copy value'));
    function legacyCopy() {
      var input = document.createElement('textarea');
      input.value = value;
      input.setAttribute('readonly', '');
      input.className = 'demo-tab-panel-sr';
      var active = document.activeElement;
      document.body.appendChild(input);
      input.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Copy unavailable');
      } finally {
        input.remove();
        if (active && active.isConnected) active.focus({ preventScroll: true });
      }
    }
    return Promise.resolve().then(function () {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(value);
      throw new Error('Clipboard API unavailable');
    }).catch(legacyCopy);
  }

  function getDemoSelectPopup(select) {
    var popupId = select.getAttribute('data-demo-options');
    return popupId ? document.getElementById(popupId) : null;
  }

  function setDemoSelectExpanded(select, expanded) {
    var popup = getDemoSelectPopup(select);
    var restoreFocus = !expanded && popup && popup.contains(document.activeElement);
    select.classList.toggle('is-open', expanded);
    select.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    if (popup) popup.hidden = !expanded;
    if (restoreFocus) select.focus({ preventScroll: true });
  }

  function enhanceDemoSemantics(root) {
    root.querySelectorAll('.bp-toolbar').forEach(function (toolbar) {
      if (!toolbar.querySelector('input, .select[data-demo-options]') || toolbar.querySelector('[data-demo-reset-filters]')) return;
      var reset = document.createElement('button');
      reset.className = 'btn';
      reset.setAttribute('data-demo-reset-filters', '');
      reset.textContent = tCommon('reset', null, '重置');
      toolbar.appendChild(reset);
    });
    root.querySelectorAll('.select[data-demo-options]').forEach(function (select) {
      if (select.tagName !== 'BUTTON') {
        select.setAttribute('role', 'button');
        select.setAttribute('tabindex', '0');
      }
      setDemoSelectExpanded(select, select.getAttribute('aria-expanded') === 'true');
    });
    root.querySelectorAll('.tabs, .tabs-card, .tabs-route').forEach(function (tabs) {
      var tabItems = getTabItems(tabs);
      if (!tabItems.length) return;
      tabs.setAttribute('role', 'tablist');
      if (!tabs.id) tabs.id = 'demo-tabs-' + (++demoControlId);
      var panel = tabs.nextElementSibling;
      var hasVisiblePanel = panel && !panel.matches('.tabs, .tabs-card, .tabs-route') &&
        (panel.classList.contains('surface') || panel.hasAttribute('data-demo-tab-panel') || /内容|content/i.test(panel.textContent));
      if (!hasVisiblePanel) {
        panel = document.createElement('div');
        panel.className = 'demo-tab-panel-sr';
        panel.setAttribute('data-demo-tab-panel-generated', '');
        tabs.insertAdjacentElement('afterend', panel);
      }
      if (!panel.id) panel.id = 'demo-tab-panel-' + demoControlId;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('tabindex', '0');
      var queryView = null;
      if (tabs.classList.contains('tabs-route')) {
        queryView = new URLSearchParams((location.hash.split('?')[1] || '')).get('view');
      }
      var activeTab = null;
      tabItems.forEach(function (tab) {
        var active = queryView ? tab.getAttribute('data-demo-query') === queryView :
          (tab.classList.contains('active') || tab.classList.contains('is-active'));
        tab.classList.toggle('active', active);
        tab.classList.toggle('is-active', active);
        if (!tab.id) tab.id = 'demo-tab-' + (++demoControlId);
        tab.setAttribute('role', 'tab');
        tab.setAttribute('tabindex', active ? '0' : '-1');
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('aria-controls', panel.id);
        if (active) activeTab = tab;
      });
      if (!activeTab) activeTab = tabItems[0];
      if (activeTab) {
        activeTab.classList.add('active', 'is-active');
        activeTab.setAttribute('tabindex', '0');
        activeTab.setAttribute('aria-selected', 'true');
        panel.setAttribute('aria-labelledby', activeTab.id);
        if (panel.hasAttribute('data-demo-tab-panel-generated')) {
          panel.textContent = tCommon('demo.tabPanel', { label: activeTab.textContent.trim() }, '当前视图：{label}');
        }
      }
    });
    root.querySelectorAll('.chip, .viewtoggle button, [data-demo-action="time-select"], [data-demo-action="time-part"]').forEach(function (button) {
      button.setAttribute('aria-pressed', button.classList.contains('active') || button.classList.contains('is-active') ? 'true' : 'false');
    });
    root.querySelectorAll('button[aria-expanded]').forEach(function (button) {
      var popup = button.nextElementSibling;
      if (!popup || !popup.classList.contains('popover')) return;
      if (!popup.id) popup.id = 'demo-popover-' + (++demoControlId);
      button.setAttribute('aria-controls', popup.id);
      popup.hidden = button.getAttribute('aria-expanded') !== 'true';
    });
    var pagers = root.querySelectorAll('.pager');
    pagers.forEach(function (pager, pagerIndex) {
      pager.setAttribute('role', 'navigation');
      var paginationLabel = tCommon('pagination', null, '分页');
      pager.setAttribute(
        'aria-label',
        pagers.length > 1 ? paginationLabel + ' ' + (pagerIndex + 1) : paginationLabel
      );
      pager.querySelectorAll('.page').forEach(function (page) {
        var pageText = page.textContent.trim();
        if (pageText === '‹') page.setAttribute('aria-label', tCommon('paginationPrevious', null, '上一页'));
        if (pageText === '›') page.setAttribute('aria-label', tCommon('paginationNext', null, '下一页'));
        if (page.classList.contains('is-active') || page.classList.contains('active')) {
          page.setAttribute('aria-current', 'page');
        }
      });
      syncPagerState(pager);
    });
    root.querySelectorAll('.switch').forEach(function (toggle) {
      toggle.setAttribute('role', 'switch');
      if (toggle.tagName !== 'BUTTON') toggle.setAttribute('tabindex', '0');
      if (toggle.disabled || toggle.classList.contains('is-disabled')) toggle.setAttribute('aria-disabled', 'true');
      toggle.setAttribute('aria-checked', toggle.classList.contains('is-on') ? 'true' : 'false');
    });
    root.querySelectorAll('.tree-comp .body').forEach(function (tree) {
      tree.setAttribute('role', 'tree');
      tree.setAttribute('aria-label', tree.getAttribute('aria-label') || tCommon('demo.tree', null, '层级树'));
      var nodes = Array.prototype.filter.call(tree.children, function (item) { return item.classList.contains('tnode'); });
      nodes.forEach(function (node) {
        var depthClass = Array.prototype.find.call(node.classList, function (name) { return /^depth-\d+$/.test(name); });
        var level = depthClass ? Number(depthClass.split('-')[1]) + 1 : 1;
        node.setAttribute('role', 'treeitem');
        node.setAttribute('aria-level', String(level));
        node.setAttribute('tabindex', '-1');
        node.querySelectorAll('svg').forEach(function (icon) { icon.setAttribute('aria-hidden', 'true'); });
      });
      nodes.forEach(syncTreeNodeState);
      syncTreeVisibility(tree);
      var activeNode = nodes.find(function (node) { return node.classList.contains('selected') && !node.hidden; }) ||
        nodes.find(function (node) { return !node.hidden; });
      if (activeNode) activeNode.setAttribute('tabindex', '0');
    });
    root.querySelectorAll('button[title]').forEach(function (button) {
      if (!button.getAttribute('aria-label')) {
        button.setAttribute('aria-label', button.getAttribute('title'));
      }
    });
    root.querySelectorAll('button:not([aria-label])').forEach(function (button) {
      var buttonText = button.textContent.trim();
      var demoAction = button.getAttribute('data-demo-action');
      if (demoAction === 'month-prev') button.setAttribute('aria-label', tCommon('previousMonth', null, '上个月'));
      else if (demoAction === 'month-next') button.setAttribute('aria-label', tCommon('nextMonth', null, '下个月'));
      else if (buttonText === '▲') button.setAttribute('aria-label', tCommon('increaseValue', null, '增加数值'));
      else if (buttonText === '▼') button.setAttribute('aria-label', tCommon('decreaseValue', null, '减少数值'));
    });
    root.querySelectorAll('label:not([for])').forEach(function (label) {
      if (label.querySelector('input, textarea, select')) return;
      var parent = label.parentElement;
      var controls = parent ? parent.querySelectorAll('input, textarea, select') : [];
      if (controls.length !== 1) return;
      var control = controls[0];
      if (!control.id) control.id = 'demo-control-' + (++demoControlId);
      label.setAttribute('for', control.id);
    });
    root.querySelectorAll('.form-row').forEach(function (row) {
      var label = row.querySelector('.lbl');
      var control = row.querySelector('input, textarea, select');
      if (!label || !control || control.closest('label')) return;
      if (!label.id) label.id = 'demo-label-' + (++demoControlId);
      if (!control.getAttribute('aria-labelledby') && !control.getAttribute('aria-label')) {
        control.setAttribute('aria-labelledby', label.id);
      }
    });
    root.querySelectorAll('input, textarea, select').forEach(function (control) {
      if (control.getAttribute('aria-label') || control.getAttribute('aria-labelledby') || control.closest('label')) return;
      if (control.id && root.querySelector('label[for="' + control.id + '"]')) return;
      var placeholder = control.getAttribute('placeholder');
      if (placeholder) control.setAttribute('aria-label', placeholder);
    });
    root.querySelectorAll('table input[type="checkbox"]').forEach(function (checkbox) {
      if (checkbox.getAttribute('aria-label')) return;
      var row = checkbox.closest('tr');
      if (!row || row.closest('thead')) {
        checkbox.setAttribute('aria-label', tCommon('selectAll', null, '选择全部行'));
        return;
      }
      var cells = row.querySelectorAll('td');
      var label = cells.length > 1 ? cells[1].textContent.trim() : '';
      checkbox.setAttribute('aria-label', label ?
        tCommon('selectRow', { label: label }, '选择行：{label}') :
        tCommon('selectItem', null, '选择项目'));
    });
    root.querySelectorAll('.ccp-it input[type="checkbox"]').forEach(function (checkbox) {
      if (checkbox.getAttribute('aria-label')) return;
      var item = checkbox.closest('.ccp-it');
      var name = item && item.querySelector('.nm');
      checkbox.setAttribute('aria-label', name ? name.textContent.trim() : tCommon('selectItem', null, '选择项目'));
    });
    var loadingRegions = [];
    root.querySelectorAll('.skel, .skeleton').forEach(function (skeleton) {
      skeleton.setAttribute('aria-hidden', 'true');
      var container = skeleton.closest('[data-loading-region], .table-wrap, .surface') || skeleton.parentElement;
      if (container && loadingRegions.indexOf(container) === -1) loadingRegions.push(container);
    });
    loadingRegions.forEach(function (container) {
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-busy', 'true');
      container.setAttribute('aria-label', container.getAttribute('aria-label') || tCommon('loading', null, '加载中...'));
    });
    root.querySelectorAll('.toast').forEach(function (toast) {
      var urgent = toast.classList.contains('error') || toast.classList.contains('warning');
      toast.setAttribute('role', urgent ? 'alert' : 'status');
      toast.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
    });
    root.querySelectorAll('a:not([href])').forEach(function (link) {
      if (link.closest('.tabs, .tabs-card, .tabs-route, .crumbs')) return;
      link.setAttribute('role', 'button');
      link.setAttribute('tabindex', link.getAttribute('aria-disabled') === 'true' ? '-1' : '0');
    });
    root.querySelectorAll('table').forEach(function (table) {
      var firstRowCheckbox = table.querySelector('tbody input[type="checkbox"]');
      if (firstRowCheckbox) syncTableSelection(firstRowCheckbox);
    });
    function refreshScrollableRegions() {
      root.querySelectorAll('[data-demo-scroll-tabstop]').forEach(function (container) {
        container.removeAttribute('data-demo-scroll-tabstop');
        container.removeAttribute('tabindex');
      });
      root.querySelectorAll('[data-demo-scroll-region]').forEach(function (container) {
        container.removeAttribute('data-demo-scroll-region');
        container.removeAttribute('tabindex');
        container.removeAttribute('role');
        container.removeAttribute('aria-label');
      });
      var focusableSelector = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        'summary',
        'iframe',
        '[contenteditable="true"]',
        '[tabindex]:not([tabindex="-1"])'
      ].join(',');
      function isRenderedFocusable(element) {
        if (element.matches('[disabled], [aria-hidden="true"]')) return false;
        var style = window.getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
      }
      function hasRenderedFocusableDescendant(container) {
        return Array.prototype.some.call(container.querySelectorAll(focusableSelector), isRenderedFocusable);
      }
      var scrollRegions = [];
      Array.prototype.slice.call(root.querySelectorAll('*')).reverse().forEach(function (container) {
        if ((container.matches(focusableSelector) && isRenderedFocusable(container)) || hasRenderedFocusableDescendant(container)) return;
        var loadingStatus = container.getAttribute('role') === 'status' && container.getAttribute('aria-busy') === 'true';
        if (!loadingStatus && (container.hasAttribute('role') || container.hasAttribute('aria-label') || container.hasAttribute('aria-labelledby'))) return;
        var style = window.getComputedStyle(container);
        var scrollsHorizontally = /^(auto|scroll)$/.test(style.overflowX) && container.scrollWidth > container.clientWidth + 1;
        var scrollsVertically = /^(auto|scroll)$/.test(style.overflowY) && container.scrollHeight > container.clientHeight + 1;
        if (!scrollsHorizontally && !scrollsVertically) return;
        if (loadingStatus) {
          container.setAttribute('data-demo-scroll-tabstop', '');
          container.setAttribute('tabindex', '0');
          return;
        }
        container.setAttribute('data-demo-scroll-region', '');
        container.setAttribute('tabindex', '0');
        container.setAttribute('role', 'region');
        scrollRegions.push(container);
      });
      scrollRegions.reverse().forEach(function (container, index) {
        container.setAttribute(
          'aria-label',
          tCommon('scrollRegion', { index: index + 1 }, '可滚动区域 {index}')
        );
      });
    }
    root._refreshDemoScrollableRegions = refreshScrollableRegions;
    refreshScrollableRegions();
    window.requestAnimationFrame(refreshScrollableRegions);
  }

  function syncTreeNodeState(node) {
    var check = node.querySelector('.check');
    var expandable = isTreeNodeExpandable(node);
    node.setAttribute('aria-selected', node.classList.contains('selected') ? 'true' : 'false');
    node.classList.toggle('tree-terminal', !expandable);
    if (expandable) {
      node.setAttribute('aria-expanded', node.classList.contains('expanded') ? 'true' : 'false');
    } else {
      node.classList.remove('expanded');
      node.removeAttribute('aria-expanded');
    }
    if (check) {
      node.setAttribute('aria-checked', check.classList.contains('partial') ? 'mixed' : (check.classList.contains('checked') ? 'true' : 'false'));
    } else {
      node.removeAttribute('aria-checked');
    }
  }

  function getTreeLevel(node) {
    return Number(node.getAttribute('aria-level')) || 1;
  }

  function getAllTreeNodes(tree) {
    return tree ? Array.prototype.filter.call(tree.children, function (item) { return item.classList.contains('tnode'); }) : [];
  }

  function getTreeParent(node) {
    var nodes = getAllTreeNodes(node.closest('[role="tree"]'));
    var index = nodes.indexOf(node);
    var level = getTreeLevel(node);
    for (var i = index - 1; i >= 0; i--) {
      if (getTreeLevel(nodes[i]) < level) return nodes[i];
    }
    return null;
  }

  function getTreeDescendants(node) {
    var nodes = getAllTreeNodes(node.closest('[role="tree"]'));
    var index = nodes.indexOf(node);
    var level = getTreeLevel(node);
    var descendants = [];
    for (var i = index + 1; i < nodes.length; i++) {
      if (getTreeLevel(nodes[i]) <= level) break;
      descendants.push(nodes[i]);
    }
    return descendants;
  }

  function getImmediateTreeChildren(node) {
    var childLevel = getTreeLevel(node) + 1;
    return getTreeDescendants(node).filter(function (item) { return getTreeLevel(item) === childLevel; });
  }

  function isTreeNodeExpandable(node) {
    if (node.classList.contains('leaf')) return false;
    return node.hasAttribute('data-tree-expandable') || getImmediateTreeChildren(node).length > 0;
  }

  function syncTreeVisibility(tree) {
    var collapsedLevels = [];
    getAllTreeNodes(tree).forEach(function (node) {
      var level = getTreeLevel(node);
      while (collapsedLevels.length && collapsedLevels[collapsedLevels.length - 1] >= level) {
        collapsedLevels.pop();
      }
      node.hidden = collapsedLevels.length > 0;
      if (node.hidden) node.setAttribute('aria-hidden', 'true');
      else node.removeAttribute('aria-hidden');
      if (isTreeNodeExpandable(node) && !node.classList.contains('expanded')) {
        collapsedLevels.push(level);
      }
    });
  }

  function getTreeNodes(node) {
    var tree = node.closest('[role="tree"]');
    return getAllTreeNodes(tree).filter(function (item) { return !item.hidden; });
  }

  function focusTreeNode(node) {
    getAllTreeNodes(node.closest('[role="tree"]')).forEach(function (item) {
      item.setAttribute('tabindex', item === node ? '0' : '-1');
    });
    node.focus();
  }

  function selectTreeNode(node) {
    getAllTreeNodes(node.closest('[role="tree"]')).forEach(function (item) {
      item.classList.toggle('selected', item === node);
      syncTreeNodeState(item);
    });
    focusTreeNode(node);
  }

  function setTreeCheckState(node, checked, partial) {
    var check = node.querySelector('.check');
    if (!check) return false;
    check.classList.toggle('checked', checked && !partial);
    check.classList.toggle('partial', partial);
    syncTreeNodeState(node);
    return true;
  }

  function updateTreeAncestors(node) {
    var parent = getTreeParent(node);
    while (parent) {
      var children = getImmediateTreeChildren(parent).filter(function (item) { return item.querySelector('.check'); });
      if (children.length && parent.querySelector('.check')) {
        var allChecked = children.every(function (item) { return item.querySelector('.check').classList.contains('checked'); });
        var someChecked = children.some(function (item) {
          var check = item.querySelector('.check');
          return check.classList.contains('checked') || check.classList.contains('partial');
        });
        setTreeCheckState(parent, allChecked, !allChecked && someChecked);
      }
      parent = getTreeParent(parent);
    }
  }

  function toggleTreeCheck(node) {
    var check = node.querySelector('.check');
    if (!check) return false;
    var nextChecked = check.classList.contains('partial') || !check.classList.contains('checked');
    setTreeCheckState(node, nextChecked, false);
    var tree = node.closest('[role="tree"]');
    if (!tree.hasAttribute('data-check-strictly')) {
      getTreeDescendants(node).forEach(function (item) { setTreeCheckState(item, nextChecked, false); });
      updateTreeAncestors(node);
    }
    return true;
  }

  function activateTreeNode(node) {
    var tree = node.closest('[role="tree"]');
    if (tree && tree.hasAttribute('data-check-on-select') && toggleTreeCheck(node)) {
      focusTreeNode(node);
      return;
    }
    selectTreeNode(node);
  }

  function getTabItems(group) {
    return Array.prototype.filter.call(group.children, function (item) {
      return item.matches('a, [data-demo-tab]');
    });
  }

  function syncTabs(tab) {
    var group = tab.closest('.tabs, .tabs-card, .tabs-route');
    if (!group) return;
    getTabItems(group).forEach(function (item) {
      var active = item === tab;
      item.classList.toggle('active', active);
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      item.setAttribute('tabindex', active ? '0' : '-1');
    });
    var panelId = tab.getAttribute('aria-controls');
    var panel = panelId && document.getElementById(panelId);
    if (panel) {
      panel.setAttribute('aria-labelledby', tab.id);
      panel.textContent = tCommon('demo.tabPanel', { label: tab.textContent.trim() }, '当前视图：{label}');
    }
    if (group.classList.contains('tabs-route') && tab.getAttribute('data-demo-query')) {
      var routeId = getRouteFromHash() || DEFAULT_ROUTE;
      history.replaceState(history.state, '', '#/' + routeId + '?view=' + encodeURIComponent(tab.getAttribute('data-demo-query')));
      recordRouteVisit();
    }
  }

  function syncTableSelection(input) {
    var table = input.closest('table');
    if (!table) return;
    var header = table.querySelector('thead input[type="checkbox"]');
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody input[type="checkbox"]'));
    if (input === header) {
      rows.forEach(function (item) {
        item.checked = header.checked;
        var row = item.closest('tr');
        if (row) row.classList.toggle('is-selected', item.checked);
      });
    }
    if (header && rows.length) {
      var selected = rows.filter(function (item) { return item.checked; }).length;
      header.checked = selected === rows.length;
      header.indeterminate = selected > 0 && selected < rows.length;
    }
  }

  function getPagerModel(pager) {
    var numeric = Array.prototype.slice.call(pager.querySelectorAll('.page')).filter(function (item) {
      return /^\d+$/.test(item.textContent.trim());
    });
    var active = numeric.find(function (item) {
      return item.classList.contains('is-active') || item.classList.contains('active');
    });
    var simpleLabel = pager.querySelector('.cur');
    var simpleMatch = simpleLabel && simpleLabel.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    if (!pager.dataset.totalPages) {
      pager.dataset.totalPages = simpleMatch ? simpleMatch[2] : String(numeric.reduce(function (max, item) {
          return Math.max(max, Number(item.textContent.trim()));
        }, 1));
    }
    if (!pager.dataset.currentPage) {
      pager.dataset.currentPage = simpleMatch ? simpleMatch[1] : (active ? active.textContent.trim() : '1');
    }
    if (!pager.dataset.windowed) {
      pager.dataset.windowed = Array.prototype.some.call(pager.querySelectorAll('.page'), function (item) {
        return item.textContent.trim() === '…';
      }) ? 'true' : 'false';
    }
    return {
      current: Number(pager.dataset.currentPage),
      total: Number(pager.dataset.totalPages),
      windowed: pager.dataset.windowed === 'true'
    };
  }

  function getPagerItems(current, total) {
    if (total <= 5) {
      return Array.from({ length: total }, function (_, index) { return index + 1; });
    }
    if (current <= 3) return [1, 2, 3, '…', total];
    if (current >= total - 2) return [1, '…', total - 2, total - 1, total];
    return [1, '…', current, '…', total];
  }

  function renderPager(pager, requestedPage) {
    var model = getPagerModel(pager);
    var current = Math.max(1, Math.min(model.total, requestedPage));
    var focused = document.activeElement;
    var restorePageFocus = model.windowed && focused && pager.contains(focused) &&
      focused.matches('.page') && /^\d+$/.test(focused.textContent.trim());
    pager.dataset.currentPage = String(current);

    var simpleLabel = pager.querySelector('.cur');
    if (simpleLabel && !pager.querySelector('.page.is-active, .page.active')) {
      simpleLabel.textContent = current + ' / ' + model.total;
    } else if (model.windowed) {
      var next = Array.prototype.find.call(pager.querySelectorAll('.page'), function (item) {
        return item.textContent.trim() === '›';
      });
      var anchor = next || pager.querySelector('.select');
      Array.prototype.slice.call(pager.querySelectorAll('.page')).forEach(function (item) {
        var text = item.textContent.trim();
        if (text !== '‹' && text !== '›') item.remove();
      });
      getPagerItems(current, model.total).forEach(function (value) {
        var item = document.createElement(value === '…' ? 'span' : 'button');
        item.className = 'page';
        item.textContent = String(value);
        if (value === '…') {
          item.setAttribute('aria-hidden', 'true');
        } else if (value === current) {
          item.classList.add('is-active');
          item.setAttribute('aria-current', 'page');
        }
        pager.insertBefore(item, anchor || null);
      });
    } else {
      pager.querySelectorAll('.page').forEach(function (item) {
        var isCurrent = Number(item.textContent.trim()) === current;
        item.classList.toggle('is-active', isCurrent);
        item.classList.remove('active');
        if (isCurrent) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
    }
    syncPagerState(pager);
    if (restorePageFocus) {
      var currentButton = pager.querySelector('.page[aria-current="page"]');
      if (currentButton) currentButton.focus({ preventScroll: true });
    }
  }

  function syncPagerState(pager) {
    var model = getPagerModel(pager);
    var previous = Array.prototype.find.call(pager.querySelectorAll('.page'), function (item) { return item.textContent.trim() === '‹'; });
    var next = Array.prototype.find.call(pager.querySelectorAll('.page'), function (item) { return item.textContent.trim() === '›'; });
    if (previous) previous.disabled = model.current <= 1;
    if (next) next.disabled = model.current >= model.total;
  }

  function handleDemoFiles(root, dropzone, files) {
    if (!dropzone || !files || !files.length) return;
    var fileName = files[0].name;
    var title = dropzone.querySelector('.title');
    if (title) title.textContent = fileName;
    dropzone.classList.remove('dragover');
    showDemoToast(root, tCommon('demo.fileSelected', { file: fileName }, '已选择文件：{file}'));
  }

  function parseIconCatalogItems(value) {
    return String(value || '').split(',').map(function (entry) {
      var separator = entry.indexOf(':');
      if (separator < 1) return null;
      return {
        name: entry.slice(0, separator).trim(),
        symbol: entry.slice(separator + 1).trim()
      };
    }).filter(function (item) {
      return item && item.name && item.symbol;
    });
  }

  function filterIconCatalog(root) {
    var catalog = root.querySelector('[data-icon-catalog]');
    if (!catalog) return;

    var input = catalog.querySelector('[data-icon-search]');
    var activeFilter = catalog.querySelector('[data-icon-filter].active');
    var query = input ? input.value.trim().toLowerCase() : '';
    var category = activeFilter ? activeFilter.getAttribute('data-icon-filter') : 'all';
    var visibleCount = 0;

    catalog.querySelectorAll('.ilib[data-icon-name]').forEach(function (item) {
      var section = item.closest('[data-icon-category-section]');
      var categoryMatch = category === 'all' || section.getAttribute('data-icon-category-section') === category;
      var queryMatch = !query || item.getAttribute('data-icon-name').indexOf(query) !== -1;
      item.hidden = !(categoryMatch && queryMatch);
      if (!item.hidden) visibleCount++;
    });

    catalog.querySelectorAll('[data-icon-category-section]').forEach(function (section) {
      section.hidden = !Array.prototype.some.call(section.querySelectorAll('.ilib'), function (item) {
        return !item.hidden;
      });
    });

    var visibleOutput = catalog.querySelector('[data-icon-visible-count]');
    if (visibleOutput) visibleOutput.textContent = formatNumber(visibleCount, getCurrentLocale());
    var empty = catalog.querySelector('[data-icon-empty]');
    if (empty) empty.hidden = visibleCount > 0;
  }

  function renderIconCatalog(root) {
    var catalog = root.querySelector('[data-icon-catalog]');
    if (!catalog) return;

    var totalCount = 0;
    catalog.querySelectorAll('[data-icon-category-section]').forEach(function (section) {
      if (section.querySelector('.icon-catalog-grid')) {
        totalCount += section.querySelectorAll('.ilib[data-icon-name]').length;
        return;
      }
      var category = section.getAttribute('data-icon-category-section');
      var grid = document.createElement('div');
      grid.className = 'icon-lib-grid icon-catalog-grid';

      parseIconCatalogItems(section.getAttribute('data-icons')).forEach(function (definition) {
        var item = document.createElement('div');
        item.className = 'ilib';
        item.setAttribute('data-icon-name', definition.name.toLowerCase());
        item.setAttribute('data-icon-category', category);

        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.5');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#aw-icon-' + definition.symbol);
        svg.appendChild(use);

        var label = document.createElement('span');
        label.textContent = definition.name;
        item.appendChild(svg);
        item.appendChild(label);
        grid.appendChild(item);
        totalCount++;
      });
      section.appendChild(grid);
    });

    var totalOutput = catalog.querySelector('[data-icon-total-count]');
    if (totalOutput) totalOutput.textContent = formatNumber(totalCount, getCurrentLocale());
    filterIconCatalog(root);
  }

  var openRowActionMenu = null;
  var rowActionConfirmation = null;

  function closeRowActionMenu(restoreFocus) {
    if (!openRowActionMenu) return;
    var current = openRowActionMenu;
    openRowActionMenu = null;
    if (typeof current.menu.hidePopover === 'function' && current.menu.matches(':popover-open')) current.menu.hidePopover();
    current.menu.classList.remove('is-open');
    current.menu.hidden = true;
    current.trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus && current.trigger.isConnected) current.trigger.focus({ preventScroll: true });
  }

  function positionRowActionMenu() {
    if (!openRowActionMenu) return;
    var menu = openRowActionMenu.menu;
    var anchor = openRowActionMenu.trigger.getBoundingClientRect();
    var bounds = menu.getBoundingClientRect();
    var viewportWidth = document.documentElement.clientWidth;
    var viewportHeight = document.documentElement.clientHeight;
    var top = anchor.bottom + 6;
    if (top + bounds.height > viewportHeight - 8) top = anchor.top - bounds.height - 6;
    menu.style.top = Math.max(8, top) + 'px';
    menu.style.left = Math.max(8, Math.min(anchor.right - bounds.width, viewportWidth - bounds.width - 8)) + 'px';
    openRowActionMenu.anchor = { top: anchor.top, right: anchor.right, bottom: anchor.bottom, left: anchor.left };
  }

  function handleRowActionScroll(event) {
    if (!openRowActionMenu || openRowActionMenu.menu.contains(event.target)) return;
    var previous = openRowActionMenu.anchor;
    var current = openRowActionMenu.trigger.getBoundingClientRect();
    // Focusing an offscreen trigger scrolls its container synchronously, but
    // the scroll event may arrive after keyboard opening. Only close if the
    // anchor actually moved since positioning; stale events cannot close it.
    if (previous && (current.top !== previous.top || current.left !== previous.left ||
        current.right !== previous.right || current.bottom !== previous.bottom)) closeRowActionMenu(true);
  }

  function getRowMenuItems(menu) {
    return Array.prototype.filter.call(menu.querySelectorAll('[role="menuitem"]'), function (item) {
      return !item.disabled && item.getAttribute('aria-disabled') !== 'true' && !item.hidden;
    });
  }

  function openRowMenu(trigger, last) {
    var menu = trigger.parentElement.querySelector('.ra-menu');
    if (!menu) return;
    closeRowActionMenu(false);
    menu.hidden = false;
    menu.classList.add('is-open');
    openRowActionMenu = { trigger: trigger, menu: menu };
    trigger.setAttribute('aria-expanded', 'true');
    // The top layer keeps the popup outside clipped table and demo containers.
    if (typeof menu.showPopover === 'function') menu.showPopover();
    positionRowActionMenu();
    var items = getRowMenuItems(menu);
    if (items.length) items[last ? items.length - 1 : 0].focus({ preventScroll: true });
  }

  function getRowActionIcon(button) {
    var explicit = button.getAttribute('data-row-icon');
    if (explicit) return explicit;
    var label = button.hasAttribute('data-i18n') ? button : button.querySelector('[data-i18n]');
    var key = label && label.getAttribute('data-i18n');
    // Stable catalog keys survive translated wording and locale changes. New
    // authored actions should use data-row-icon rather than extending text rules.
    var keys = {
      'eye': ['row-actions:text.005', 'device-center-page:text.046', 'market-page:text.039', 'service-page:text.066'],
      'edit': ['row-actions:text.006', 'market-page:text.044', 'user-mgmt-page:text.035', 'user-mgmt-page:text.042', 'user-mgmt-page:text.050', 'user-mgmt-page:text.058', 'user-mgmt-page:text.066'],
      'monitor': ['device-center-page:text.047', 'device-center-page:text.063'],
      'warning': ['device-center-page:text.054'],
      'file-text': ['row-actions:text.010', 'row-actions:text.058', 'device-center-page:text.048', 'device-center-page:text.055'],
      'clock': ['device-center-page:text.062'],
      'package': ['market-page:text.040'],
      'send': ['row-actions:text.008', 'service-page:text.064'],
      'key': ['user-mgmt-page:text.036', 'user-mgmt-page:text.043', 'user-mgmt-page:text.051', 'user-mgmt-page:text.059'],
      'power': ['row-actions:text.012', 'row-actions:text.061', 'user-mgmt-page:text.037', 'user-mgmt-page:text.044', 'user-mgmt-page:text.052', 'user-mgmt-page:text.060', 'user-mgmt-page:text.067'],
      'arrow-down': ['market-page:text.041'],
      'check': ['market-page:text.043'],
      'close': ['market-page:text.045'],
      'trash': ['row-actions:text.007', 'row-actions:text.063', 'service-page:text.065', 'user-mgmt-page:text.068'],
      'copy': ['row-actions:text.011', 'row-actions:text.059'],
      'cloud-download': ['row-actions:text.014', 'row-actions:text.060'],
      'refresh': ['row-actions:text.013', 'row-actions:text.062']
    };
    return Object.keys(keys).filter(function (symbol) {
      return keys[symbol].indexOf(key) !== -1;
    })[0] || null;
  }

  function makeRowActionTextOnly(button) {
    if (!button.textContent.trim()) {
      var label = button.getAttribute('aria-label') || button.getAttribute('title');
      if (label) {
        var text = document.createElement('span');
        text.setAttribute('data-row-action-label', '');
        text.textContent = label;
        button.appendChild(text);
      }
    }
    button.querySelectorAll('svg').forEach(function (icon) {
      if (!icon.hasAttribute('data-action-indicator')) icon.remove();
    });
    if (button.classList.contains('ra-btn')) {
      button.classList.remove('ra-btn');
      button.classList.add('btn');
      button.classList.add('btn-link');
    }
  }

  function decorateRowMenuItem(item) {
    item.setAttribute('role', 'menuitem');
    item.setAttribute('tabindex', '-1');
    if (!item.closest('.datacard') && !item.closest('[data-row-actions-compact]')) {
      makeRowActionTextOnly(item);
      return;
    }
    if (item.querySelector('svg')) return;
    var symbol = getRowActionIcon(item);
    if (!symbol || !document.getElementById('aw-icon-' + symbol)) return;
    var icon = createSystemIcon(symbol);
    icon.setAttribute('data-row-menu-icon', '');
    item.insertBefore(icon, item.firstChild);
  }

  function normalizeRowActionMenus(root) {
    root.querySelectorAll('td.colactions, .ra-row').forEach(function (container) {
      var row = container.querySelector('.ra-row') || container.querySelector('.table-actions') || container;
      if (row._rowActionsNormalized) return;
      var compact = Boolean(row.closest('.datacard') || row.closest('[data-row-actions-compact]'));
      var existingMenu = row.querySelector('.ra-menu');
      var buttons = Array.prototype.filter.call(row.children, function (child) { return child.tagName === 'BUTTON'; });
      var trigger = row.querySelector('.ra-more-trigger') || buttons.filter(function (button) {
        return /^(更多|more|…|⋯|\.\.\.)$/i.test(button.textContent.trim());
      })[0];
      var actions = buttons.filter(function (button) { return button !== trigger; });
      if (existingMenu) actions = actions.concat(Array.prototype.filter.call(existingMenu.children, function (child) {
        return child.tagName === 'BUTTON';
      }));
      if (!actions.length) {
        if (trigger) trigger.remove();
        return;
      }
      var risky = actions.filter(function (button) {
        var exception = button.getAttribute('data-row-danger-exception') === 'group-membership-removal';
        return !exception && (button.matches('.danger, .warn, .btn-danger, .btn-danger-link, .btn-ghost-danger') || button.hasAttribute('data-demo-confirm'));
      });
      var ordinary = actions.filter(function (button) { return risky.indexOf(button) === -1; });
      var primary = ordinary.filter(function (button) {
        return button.hasAttribute('data-row-primary') || button.getAttribute('data-row-placement') === 'primary';
      })[0] || ordinary.filter(function (button) { return button.getAttribute('data-row-placement') !== 'menu'; })[0] || ordinary[0];
      var secondary = ordinary.filter(function (button) {
        return button !== primary && (button.hasAttribute('data-row-secondary') || button.getAttribute('data-row-placement') === 'secondary');
      });
      var ordered = [primary].filter(Boolean).concat(secondary);
      ordinary.forEach(function (button) { if (ordered.indexOf(button) === -1) ordered.push(button); });
      // Tables allow three entries total; More consumes one even for a danger-only menu.
      var limit = compact ? 2 : (ordered.length > 3 || risky.length ? 2 : 3);
      var visible = ordered.slice(0, limit);
      var collapsed = ordered.slice(limit);
      if (row === container && container.tagName === 'TD') {
        row = document.createElement('div');
        container.appendChild(row);
      }
      row.classList.add('ra-row');
      row._rowActionsNormalized = true;
      var oldWrap = row.querySelector('.ra-more-wrap');
      if (oldWrap) oldWrap.remove();
      visible.forEach(function (button, index) {
        button.classList.remove('ra-menu-action');
        button.classList.remove('ra-mit');
        button.removeAttribute('role');
        button.removeAttribute('tabindex');
        button.removeAttribute('data-row-secondary');
        if (!compact) {
          makeRowActionTextOnly(button);
          button.classList.add('btn');
          button.classList.add('btn-link');
        }
        row.appendChild(button);
        if (index > 0) button.setAttribute('data-row-secondary', '');
      });
      // Even a wide 2/3-action row needs an initially hidden menu so it can
      // fold by measured container width and restore without recreating actions.
      if (!collapsed.length && !risky.length && visible.length < 2) {
        if (trigger) trigger.remove();
        return;
      }
      var wrap = document.createElement('span');
      wrap.className = 'ra-more-wrap';
      if (!trigger) {
        trigger = document.createElement('button');
        trigger.className = 'btn btn-link';
        trigger.textContent = tCommon('more', null, '更多');
      }
      trigger.type = 'button';
      trigger.classList.add('ra-more-trigger');
      wrap.appendChild(trigger);
      var menu = document.createElement('div');
      menu.className = 'ra-menu';
      wrap.appendChild(menu);
      row.appendChild(wrap);
      collapsed.concat(risky).forEach(function (button, index) {
        if (risky.length && collapsed.length && index === collapsed.length) {
          var divider = document.createElement('div');
          divider.className = 'ra-mdiv';
          divider.setAttribute('role', 'separator');
          menu.appendChild(divider);
        }
        button.removeAttribute('data-row-secondary');
        button.classList.add('ra-menu-action');
        if (risky.indexOf(button) !== -1) button.setAttribute('data-demo-confirm', '');
        menu.appendChild(button);
        decorateRowMenuItem(button);
      });
      wrap.hidden = !collapsed.length && !risky.length;
    });
  }

  function syncRowMenuDivider(menu) {
    menu.querySelectorAll('.ra-mdiv').forEach(function (divider) { divider.remove(); });
    var items = Array.prototype.filter.call(menu.children, function (child) { return child.tagName === 'BUTTON'; });
    var firstDanger = items.filter(function (button) { return button.hasAttribute('data-demo-confirm'); })[0];
    if (firstDanger && items.indexOf(firstDanger) > 0) {
      var divider = document.createElement('div');
      divider.className = 'ra-mdiv';
      divider.setAttribute('role', 'separator');
      menu.insertBefore(divider, firstDanger);
    }
  }

  function fitRowActionMenus(root) {
    root.querySelectorAll('.ra-row').forEach(function (row) {
      var secondary = Array.prototype.slice.call(row.querySelectorAll('[data-row-secondary]'));
      var menu = row.querySelector('.ra-menu');
      if (!secondary.length || !menu) return;
      var wrap = row.querySelector('.ra-more-wrap');
      var compact = Boolean(row.closest('.datacard') || row.closest('[data-row-actions-compact]'));
      var focused = secondary.filter(function (button) { return button.contains(document.activeElement); })[0];
      secondary.forEach(function (button) {
        if (!button._rowHome) {
          button._rowHome = document.createComment('secondary action position');
          button.before(button._rowHome);
        }
        button._rowHome.after(button);
        button.classList.remove('ra-menu-action');
        button.removeAttribute('role');
        button.removeAttribute('tabindex');
        var menuLabel = button.querySelector('[data-row-menu-label]');
        if (menuLabel) menuLabel.remove();
        var menuIcon = button.querySelector('[data-row-menu-icon]');
        if (menuIcon) menuIcon.remove();
        if (!compact) makeRowActionTextOnly(button);
      });
      wrap.hidden = !menu.querySelector('button');
      secondary.slice().reverse().forEach(function (button) {
        if (!(compact && window.innerWidth < 768) && row.scrollWidth <= row.clientWidth + 1) return;
        if (!button.textContent.trim()) {
          var label = button.getAttribute('aria-label') || button.getAttribute('title');
          if (label) {
            var menuLabel = document.createElement('span');
            menuLabel.setAttribute('data-row-menu-label', '');
            menuLabel.textContent = label;
            button.appendChild(menuLabel);
          }
        }
        button.classList.add('ra-menu-action');
        menu.insertBefore(button, menu.firstChild);
        decorateRowMenuItem(button);
        wrap.hidden = false;
      });
      syncRowMenuDivider(menu);
      // The table width planner must grow/unpin the column if the primary and
      // More still cannot fit. Never hide/truncate the last primary action.
      if (row.scrollWidth > row.clientWidth + 1) row.setAttribute('data-row-actions-overflow', '');
      else row.removeAttribute('data-row-actions-overflow');
      if (focused) {
        var focusTarget = menu.contains(focused) && menu.hidden ? row.querySelector('.ra-more-trigger') : focused;
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }
    });
  }

  function measureActionCell(cell) {
    // Measure in the original table's style context without disturbing focus.
    var probe = cell.cloneNode(true);
    probe.removeAttribute('id');
    probe.setAttribute('aria-hidden', 'true');
    probe.setAttribute('inert', '');
    probe.style.cssText += ';position:fixed;left:-100000px;top:0;display:block;width:max-content!important;min-width:0;max-width:none;visibility:hidden;white-space:nowrap;transition:none';
    probe.querySelectorAll('[id]').forEach(function (node) { node.removeAttribute('id'); });
    probe.querySelectorAll('.btn, button, a[role="button"]').forEach(function (button) {
      button.style.maxWidth = 'none';
      button.style.width = 'max-content';
      button.style.flexShrink = '0';
      button.style.transition = 'none';
    });
    cell.parentElement.appendChild(probe);
    var width = Math.ceil(probe.getBoundingClientRect().width);
    probe.remove();
    return width;
  }

  function planDemoTableColumns(columns) {
    var growth = 0;
    var widths = columns.map(function (column) {
      var width = Math.max(column.width, column.minimum, column.content || 0);
      growth += width - column.width;
      return width;
    });
    return { widths: widths, growth: growth };
  }

  function getUnpinnedTableColumns(cells, widths, availableWidth) {
    var left = [], right = [], unpinned = [];
    cells.forEach(function (cell, index) {
      if (cell.classList.contains('freeze-l')) left.push(index);
      if (cell.classList.contains('freeze-r')) right.push(index);
    });
    function crowded() {
      return left.concat(right).reduce(function (sum, index) { return sum + widths[index]; }, 64) > availableWidth;
    }
    // Keep a usable scrolling window. Release secondary left columns first;
    // in extremely narrow demos, actions remain reachable by horizontal scroll.
    while (left.length > 1 && crowded()) unpinned.push(left.pop());
    while (right.length && crowded()) unpinned.push(right.pop());
    while (left.length && crowded()) unpinned.push(left.pop());
    return unpinned;
  }

  function fitDemoTableColumns(root) {
    root.querySelectorAll('table.dt, table.ra-table').forEach(function (table) {
      var header = table.tHead && table.tHead.rows[0];
      if (!header) return;
      var cells = Array.prototype.slice.call(header.cells);
      if (cells.some(function (cell) { return cell.colSpan !== 1 || cell.rowSpan !== 1; })) return;
      var state = table._demoTableSizing;
      if (!state) {
        var columns = Array.prototype.slice.call(table.querySelectorAll(':scope > colgroup > col'));
        if (columns.length && (columns.length !== cells.length || columns.some(function (col) { return col.span !== 1; }))) return;
        state = table._demoTableSizing = {
          minWidth: table.style.getPropertyValue('min-width'),
          minPriority: table.style.getPropertyPriority('min-width'),
          columns: columns.map(function (col) {
            return { node: col, width: col.style.getPropertyValue('width'), priority: col.style.getPropertyPriority('width') };
          })
        };
        var parent = table.parentElement;
        if (!parent.matches('.table-wrap, .bp-table-scroll, .frozen-table-wrap, .responsive-table, .i18n-table-scroll, .demo-table-scroll')) {
          var wrapper = document.createElement('div');
          wrapper.className = 'demo-table-scroll';
          var minimum = getComputedStyle(table).minWidth;
          wrapper.style.setProperty('--aw-demo-table-min-width', parseFloat(minimum) > 0 ? minimum : '0px');
          parent.insertBefore(wrapper, table);
          wrapper.appendChild(table);
        }
      }
      // Always return to the authored layout before measuring: resize and locale
      // changes must never add another increment to an already enlarged table.
      table.style.setProperty('min-width', state.minWidth, state.minPriority);
      if (state.generatedColumns) { state.generatedColumns.remove(); state.generatedColumns = null; }
      state.columns.forEach(function (entry) { entry.node.style.setProperty('width', entry.width, entry.priority); });
      if (!table.getClientRects().length) return;
      var baseWidth = table.getBoundingClientRect().width;
      var columns = cells.map(function (cell, index) {
        var authoredColumn = state.columns[index] && state.columns[index].node;
        var configuredWidth = (authoredColumn && (authoredColumn.style.width || authoredColumn.getAttribute('width'))) || cell.style.width || cell.getAttribute('width');
        var compact = cell.matches('.colselect, .colexpand, .col-expand') || Boolean(cell.querySelector('.check, input[type="checkbox"]'));
        // 120px is a readable fallback for documentation demos, not a business
        // column contract. Authored widths and compact control columns win.
        var minimum = configuredWidth && configuredWidth !== 'auto'
          ? (/^\d+(?:\.\d+)?(?:px)?$/.test(configuredWidth) ? parseFloat(configuredWidth) : 0)
          : (compact ? 36 : (cell.classList.contains('colactions') ? 0 : 120));
        return { width: cell.getBoundingClientRect().width, minimum: minimum, content: 0 };
      });
      cells.forEach(function (cell, index) {
        if (!cell.classList.contains('colactions')) return;
        var required = measureActionCell(cell);
        Array.prototype.forEach.call(table.rows, function (row) {
          var action = row.cells[index];
          if (action && action.colSpan === 1 && action.classList.contains('colactions') && action.getClientRects().length) {
            required = Math.max(required, measureActionCell(action));
          }
        });
        columns[index].content = required + 1;
      });
      var plan = planDemoTableColumns(columns);
      if (plan.growth) {
        var targetColumns = state.columns.map(function (entry) { return entry.node; });
        if (!targetColumns.length) {
          state.generatedColumns = document.createElement('colgroup');
          state.generatedColumns.setAttribute('data-demo-table-columns', '');
          targetColumns = plan.widths.map(function () {
            var col = document.createElement('col');
            state.generatedColumns.appendChild(col);
            return col;
          });
          table.insertBefore(state.generatedColumns, table.tHead);
        }
        targetColumns.forEach(function (col, index) { col.style.width = plan.widths[index] + 'px'; });
        table.style.minWidth = Math.ceil(baseWidth + plan.growth) + 'px';
      }
      var unpinned = getUnpinnedTableColumns(cells, plan.widths, table.parentElement.clientWidth);
      Array.prototype.forEach.call(table.rows, function (row) {
        Array.prototype.forEach.call(row.cells, function (cell, index) {
          cell.classList.toggle('demo-freeze-scroll', unpinned.indexOf(index) !== -1);
        });
      });
    });
  }

  var tableLayoutFrame = 0;
  function scheduleTableLayout(root) {
    if (!root || tableLayoutFrame) return;
    tableLayoutFrame = requestAnimationFrame(function () {
      tableLayoutFrame = 0;
      if (!root.isConnected) return;
      fitDemoTableColumns(root);
      updateTableOverflowTitles(root);
      if (root._refreshDemoScrollableRegions) root._refreshDemoScrollableRegions();
    });
  }

  function updateTableOverflowTitles(root) {
    root.querySelectorAll('table.dt th, table.dt td, .ra-table th, .ra-table td').forEach(function (cell) {
      if (cell.classList.contains('colactions') || cell.classList.contains('colselect')) return;
      if (cell.hasAttribute('title') && !cell.hasAttribute('data-demo-overflow-title')) return;
      if (cell.scrollWidth > cell.clientWidth + 1) {
        cell.title = cell.textContent.trim();
        cell.setAttribute('data-demo-overflow-title', '');
      } else if (cell.hasAttribute('data-demo-overflow-title')) {
        cell.removeAttribute('title');
        cell.removeAttribute('data-demo-overflow-title');
      }
    });
  }

  function prepareRowActionMenus(root) {
    root.querySelectorAll('.ra-more-wrap').forEach(function (wrap) {
      var trigger = wrap.querySelector('.ra-more-trigger');
      var menu = wrap.querySelector('.ra-menu');
      if (!trigger || !menu) return;
      if (!trigger.id) trigger.id = 'row-more-' + (++demoControlId);
      if (!menu.id) menu.id = 'row-menu-' + (++demoControlId);
      trigger.setAttribute('aria-controls', menu.id);
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', tCommon('moreFor', { label: getDemoActionLabel(trigger) }, '{label}的更多操作'));
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-labelledby', trigger.id);
      if (typeof menu.showPopover === 'function') menu.setAttribute('popover', 'manual');
      menu.hidden = true;
      menu.querySelectorAll('[role="menuitem"]').forEach(decorateRowMenuItem);
    });
    fitRowActionMenus(root);
  }

  function closeRowActionConfirmation() {
    if (!rowActionConfirmation) return;
    var dialog = rowActionConfirmation;
    rowActionConfirmation = null;
    dialog.onclose = null;
    dialog.close();
    dialog.remove();
  }

  function getDemoActionLabel(trigger) {
    var labeled = trigger.closest('[data-row-label]');
    if (labeled) return labeled.getAttribute('data-row-label');
    var card = trigger.closest('.datacard');
    if (card) return card.querySelector('.nm').textContent.trim() + ' · ' + card.querySelector('.sn').textContent.trim();
    var row = trigger.closest('tr');
    return row ? row.cells[0].textContent.trim() : tCommon('demo.exampleDevice', null, '示例设备');
  }

  function confirmRowAction(root, action, trigger) {
    if (rowActionConfirmation) return;
    var dialog = document.createElement('dialog');
    dialog.className = 'modal-demo ra-confirm';
    var titleId = 'row-confirm-' + (++demoControlId);
    dialog.setAttribute('aria-labelledby', titleId);
    dialog.innerHTML = '<div class="head"><h4></h4></div><div class="body"></div><div class="foot"><button type="button" class="btn" autofocus></button><button type="button" class="btn btn-danger"></button></div>';
    var title = dialog.querySelector('h4');
    title.id = titleId;
    title.textContent = tCommon('demo.confirmAction', { action: action }, '确认{action}');
    var label = getDemoActionLabel(trigger);
    var body = dialog.querySelector('.body');
    body.id = titleId + '-body';
    body.textContent = tCommon('demo.confirmActionBody', { action: action, label: label }, '将对“{label}”执行“{action}”。此处仅演示确认流程，不会修改真实设备。');
    dialog.setAttribute('aria-describedby', body.id);
    var buttons = dialog.querySelectorAll('button');
    buttons[0].textContent = tCommon('cancel', null, '取消');
    buttons[1].textContent = tCommon('icon.confirm', null, '确认');
    buttons[0].onclick = function () { dialog.close(); };
    buttons[1].onclick = function () {
      buttons[1].disabled = true;
      dialog.close();
      showDemoToast(root, tCommon('demo.buttonClicked', { action: action }, '已点击：{action}'));
    };
    dialog.onclose = function () {
      rowActionConfirmation = null;
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
    rowActionConfirmation = dialog;
    document.body.appendChild(dialog);
    dialog.showModal();
    buttons[0].focus();
  }

  function wireDemoInteractions(root) {
    if (!root) return;
    renderIconCatalog(root);
    enhanceDemoSemantics(root);
    normalizeComponentIcons(root);
    normalizeBackButtons(root);
    normalizeSelectLabels(root);
    normalizeRowActionMenus(root);
    prepareRowActionMenus(root);

    root.onclick = function (event) {
      var target = event.target;
      if (target.closest && target.closest('[data-aw-table-demo], [data-aw-filter-example]')) return;
      var backButton = target.closest && target.closest('[data-route-back]');
      if (backButton && root.contains(backButton)) {
        event.preventDefault();
        if (!backButton.disabled) navigateBack(backButton);
        return;
      }
      var demoLink = target.closest && target.closest('[data-demo-route]');
      if (demoLink && root.contains(demoLink)) {
        var demoRoute = parseRouteTarget(demoLink.getAttribute('data-demo-route'));
        if (demoRoute && !demoLink.disabled && demoLink.getAttribute('aria-disabled') !== 'true') {
          event.preventDefault();
          location.hash = '#/' + demoRoute;
        }
        return;
      }
      var menuTrigger = target.closest && target.closest('.ra-more-trigger');
      if (menuTrigger && root.contains(menuTrigger)) {
        event.preventDefault();
        if (openRowActionMenu && openRowActionMenu.trigger === menuTrigger) closeRowActionMenu(true);
        else openRowMenu(menuTrigger, false);
        return;
      }
      var menuItem = target.closest && target.closest('.ra-menu [role="menuitem"]');
      if (menuItem && root.contains(menuItem)) {
        event.preventDefault();
        if (menuItem.disabled || menuItem.getAttribute('aria-disabled') === 'true') return;
        var trigger = openRowActionMenu && openRowActionMenu.trigger;
        var action = menuItem.textContent.trim() || menuItem.getAttribute('aria-label');
        closeRowActionMenu(true);
        if (menuItem.hasAttribute('data-demo-confirm') && trigger) confirmRowAction(root, action, trigger);
        else showDemoToast(root, tCommon('demo.buttonClicked', { action: action }, '已点击：{action}'));
        return;
      }
      var confirmedAction = target.closest && target.closest('[data-demo-confirm]');
      if (confirmedAction && root.contains(confirmedAction)) {
        event.preventDefault();
        if (!confirmedAction.disabled && confirmedAction.getAttribute('aria-disabled') !== 'true') {
          confirmRowAction(root, confirmedAction.textContent.trim() || confirmedAction.getAttribute('aria-label'), confirmedAction);
        }
        return;
      }
      var actionEl = target.closest && target.closest('[data-demo-action]');
      if (actionEl && root.contains(actionEl)) {
        handleDemoAction(root, actionEl, actionEl.getAttribute('data-demo-action'), event);
        return;
      }

      var routeLink = target.closest && target.closest('a[href^="#/"]');
      if (routeLink) return;

      var iconFilter = target.closest && target.closest('[data-icon-filter]');
      if (iconFilter && root.contains(iconFilter)) {
        event.preventDefault();
        var catalog = iconFilter.closest('[data-icon-catalog]');
        catalog.querySelectorAll('[data-icon-filter]').forEach(function (button) {
          var active = button === iconFilter;
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        filterIconCatalog(root);
        return;
      }

      var passwordToggle = target.closest && target.closest('[data-demo-toggle-password]');
      if (passwordToggle && root.contains(passwordToggle)) {
        var passwordInput = passwordToggle.parentElement.querySelector('input');
        passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
        var passwordVisible = passwordInput.type === 'text';
        passwordToggle.setAttribute('aria-pressed', passwordVisible ? 'true' : 'false');
        passwordToggle.setAttribute('aria-label', passwordVisible ?
          tCommon('hidePassword', null, '隐藏密码') :
          tCommon('showPassword', null, '显示密码'));
        return;
      }

      var retry = target.closest && target.closest('[data-demo-retry]');
      if (retry && root.contains(retry)) {
        location.reload();
        return;
      }

      var resetFilters = target.closest && target.closest('[data-demo-reset-filters]');
      if (resetFilters && root.contains(resetFilters)) {
        var toolbar = resetFilters.closest('.bp-toolbar');
        toolbar.querySelectorAll('input').forEach(function (input) { input.value = ''; });
        toolbar.querySelectorAll('.select.is-open').forEach(function (select) {
          setDemoSelectExpanded(select, false);
        });
        showDemoToast(root, tCommon('demo.filtersReset', null, '筛选条件已重置'));
        return;
      }

      var select = target.closest && target.closest('.select[data-demo-options]');
      if (select && root.contains(select)) {
        event.preventDefault();
        var selectExpanded = select.getAttribute('aria-expanded') !== 'true';
        setDemoSelectExpanded(select, selectExpanded);
        showDemoToast(root, selectExpanded ?
          tCommon('demo.selectExpanded', null, '已展开选择器') :
          tCommon('demo.selectCollapsed', null, '已收起选择器'));
        return;
      }

      var page = target.closest && target.closest('.pager .page');
      if (page && root.contains(page)) {
        event.preventDefault();
        var text = page.textContent.trim();
        var pager = page.closest('.pager');
        var pagerModel = getPagerModel(pager);
        var targetPageNumber;
        if (text === '‹' || text === '›') {
          targetPageNumber = pagerModel.current + (text === '‹' ? -1 : 1);
        } else if (/^\d+$/.test(text)) {
          targetPageNumber = Number(text);
        } else {
          return;
        }
        if (targetPageNumber < 1 || targetPageNumber > pagerModel.total) return;
        renderPager(pager, targetPageNumber);
        var pageLabel = formatNumber(targetPageNumber, getCurrentLocale());
        showDemoToast(root, tCommon('demo.pageClicked', { page: pageLabel }, '分页点击：{page}'));
        return;
      }

      var stepButton = target.closest && target.closest('.num-input .step button');
      if (stepButton && root.contains(stepButton)) {
        var numberInput = stepButton.closest('.num-input').querySelector('input');
        if (!numberInput || numberInput.disabled) return;
        var currentValue = Number(numberInput.value);
        if (!Number.isFinite(currentValue)) return;
        var nextValue = currentValue + (stepButton.textContent.trim() === '▲' ? 1 : -1);
        numberInput.value = String(nextValue);
        pulse(stepButton);
        showDemoToast(root, tCommon('demo.valueChanged', { value: formatNumber(nextValue, getCurrentLocale()) }, '数值已调整为 {value}'));
        return;
      }

      var disclosure = target.closest && target.closest('button[aria-expanded]');
      if (disclosure && root.contains(disclosure)) {
        var popup = disclosure.nextElementSibling;
        if (popup && popup.classList.contains('popover')) {
          var expanded = disclosure.getAttribute('aria-expanded') !== 'true';
          disclosure.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          popup.hidden = !expanded;
          return;
        }
      }

      var tab = target.closest && target.closest('[role="tab"], .viewtoggle button, .seg button, .chip');
      if (tab && root.contains(tab)) {
        event.preventDefault();
        if (tab.getAttribute('role') === 'tab') syncTabs(tab);
        else setSingleActive(tab, tab.classList.contains('chip') ? '.chip' : 'button', 'active');
        showDemoToast(root, tCommon('demo.viewChanged', { label: tab.textContent.trim() }, '已切换：{label}'));
        return;
      }

      var toggle = target.closest && target.closest('.switch');
      if (toggle && root.contains(toggle)) {
        if (toggle.disabled || toggle.getAttribute('aria-disabled') === 'true') return;
        toggle.classList.toggle('is-on');
        toggle.setAttribute('aria-checked', toggle.classList.contains('is-on') ? 'true' : 'false');
        showDemoToast(root, toggle.classList.contains('is-on') ? tCommon('enabled', null, '已启用') : tCommon('disabled', null, '已停用'));
        return;
      }

      var treeRetry = target.closest && target.closest('[data-demo-tree-retry]');
      if (treeRetry && root.contains(treeRetry)) {
        event.preventDefault();
        pulse(treeRetry);
        showDemoToast(root, tCommon('demo.treeRetry', null, '正在重试加载节点'));
        return;
      }

      var treeClear = target.closest && target.closest('[data-demo-tree-clear]');
      if (treeClear && root.contains(treeClear)) {
        event.preventDefault();
        var treeSearch = treeClear.closest('.tree-comp').querySelector('.search input');
        if (treeSearch) treeSearch.value = '';
        showDemoToast(root, tCommon('demo.treeSearchCleared', null, '已清空树搜索条件'));
        return;
      }

      var treeNode = target.closest && target.closest('.tnode[role="treeitem"]');
      if (treeNode && root.contains(treeNode)) {
        if (target.closest('.caret') && isTreeNodeExpandable(treeNode)) {
          treeNode.classList.toggle('expanded');
          syncTreeNodeState(treeNode);
          syncTreeVisibility(treeNode.closest('[role="tree"]'));
          focusTreeNode(treeNode);
          return;
        }
        if (target.closest('.check')) {
          toggleTreeCheck(treeNode);
          focusTreeNode(treeNode);
          return;
        }
        activateTreeNode(treeNode);
        return;
      }

      var button = target.closest && target.closest('button, .btn, a[role="button"]');
      if (button && root.contains(button) && !button.disabled && button.getAttribute('aria-disabled') !== 'true') {
        event.preventDefault();
        pulse(button);
        showDemoToast(root, tCommon('demo.buttonClicked', {
          action: button.textContent.trim() || tCommon('demo.defaultAction', null, '操作')
        }, '已点击：{action}'));
      }
    };

    root.oninput = function (event) {
      if (event.target.matches && event.target.matches('[data-icon-search]')) filterIconCatalog(root);
    };

    root.onchange = function (event) {
      var input = event.target;
      if (input.closest && input.closest('[data-aw-table-demo], [data-aw-filter-example]')) return;
      if (input.matches && input.matches('[data-demo-file-input]')) {
        handleDemoFiles(root, input.closest('[data-demo-upload]'), input.files);
        return;
      }
      if (!input.matches || !input.matches('input[type="checkbox"]')) return;
      syncTableSelection(input);
      var row = input.closest('tr');
      var label = input.closest('label');
      if (row) row.classList.toggle('is-selected', input.checked);
      if (label) label.classList.toggle('is-checked', input.checked);
      showDemoToast(root, input.checked ? tCommon('demo.checked', null, '已选中') : tCommon('demo.unchecked', null, '已取消选中'));
    };

    root.ondragover = function (event) {
      var dropzone = event.target.closest && event.target.closest('[data-demo-upload]');
      if (!dropzone || !root.contains(dropzone)) return;
      event.preventDefault();
      dropzone.classList.add('dragover');
    };

    root.ondragleave = function (event) {
      var dropzone = event.target.closest && event.target.closest('[data-demo-upload]');
      if (!dropzone || !root.contains(dropzone)) return;
      if (!event.relatedTarget || !dropzone.contains(event.relatedTarget)) {
        dropzone.classList.remove('dragover');
      }
    };

    root.ondrop = function (event) {
      var dropzone = event.target.closest && event.target.closest('[data-demo-upload]');
      if (!dropzone || !root.contains(dropzone)) return;
      event.preventDefault();
      handleDemoFiles(root, dropzone, event.dataTransfer && event.dataTransfer.files);
    };

    root.onkeydown = function (event) {
      if (event.target.closest && event.target.closest('[data-aw-table-demo], [data-aw-filter-example]')) return;
      var menuTrigger = event.target.closest && event.target.closest('.ra-more-trigger');
      if (menuTrigger && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        openRowMenu(menuTrigger, event.key === 'ArrowUp');
        return;
      }
      if (openRowActionMenu && openRowActionMenu.menu.contains(event.target)) {
        var items = getRowMenuItems(openRowActionMenu.menu);
        var index = items.indexOf(event.target);
        var next = null;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        if (next !== null && items.length) {
          event.preventDefault();
          items[next].focus();
          return;
        }
        if (event.key === 'Tab') closeRowActionMenu(true);
      }
      if (event.key === 'Escape') {
        if (openRowActionMenu) {
          event.preventDefault();
          closeRowActionMenu(true);
        }
        root.querySelectorAll('.select.is-open').forEach(function (select) {
          setDemoSelectExpanded(select, false);
        });
        return;
      }
      if (event.target.getAttribute('role') === 'treeitem') {
        var treeNode = event.target;
        var treeNodes = getTreeNodes(treeNode);
        var treeIndex = treeNodes.indexOf(treeNode);
        var targetNode = null;
        if (event.key === 'ArrowUp') targetNode = treeNodes[Math.max(0, treeIndex - 1)];
        if (event.key === 'ArrowDown') targetNode = treeNodes[Math.min(treeNodes.length - 1, treeIndex + 1)];
        if (event.key === 'Home') targetNode = treeNodes[0];
        if (event.key === 'End') targetNode = treeNodes[treeNodes.length - 1];
        if (targetNode) {
          event.preventDefault();
          focusTreeNode(targetNode);
          return;
        }
        if (event.key === 'ArrowLeft' && treeNode.classList.contains('expanded')) {
          event.preventDefault();
          treeNode.classList.remove('expanded');
          syncTreeNodeState(treeNode);
          syncTreeVisibility(treeNode.closest('[role="tree"]'));
          return;
        }
        if (event.key === 'ArrowLeft') {
          var parentNode = getTreeParent(treeNode);
          if (parentNode) {
            event.preventDefault();
            focusTreeNode(parentNode);
            return;
          }
        }
        if (event.key === 'ArrowRight' && isTreeNodeExpandable(treeNode) && !treeNode.classList.contains('expanded')) {
          event.preventDefault();
          treeNode.classList.add('expanded');
          syncTreeNodeState(treeNode);
          syncTreeVisibility(treeNode.closest('[role="tree"]'));
          return;
        }
        if (event.key === 'ArrowRight' && treeNode.classList.contains('expanded')) {
          var firstChild = getImmediateTreeChildren(treeNode).find(function (item) { return !item.hidden; });
          if (firstChild) {
            event.preventDefault();
            focusTreeNode(firstChild);
            return;
          }
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          activateTreeNode(treeNode);
          return;
        }
        if (event.key === ' ') {
          event.preventDefault();
          if (!toggleTreeCheck(treeNode)) selectTreeNode(treeNode);
          return;
        }
      }
      if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target.getAttribute('role') === 'tab') {
        var group = event.target.closest('[role="tablist"]');
        var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
        var current = tabs.indexOf(event.target);
        var next = event.key === 'ArrowLeft' ? (current - 1 + tabs.length) % tabs.length : (current + 1) % tabs.length;
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
        return;
      }
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var control = event.target.closest && event.target.closest('.select[data-demo-options], .switch, [role="tab"], a[role="button"]');
      if (!control || !root.contains(control)) return;
      event.preventDefault();
      control.click();
    };
  }

  // === routing ===
  var currentReqId = 0;
  var routeHistory = [];
  var routeHistoryIndex = -1;
  var routeHistorySession = String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  var routeHistoryAvailable = false;
  var routeBackPending = false;

  function parseRouteTarget(value) {
    var match = String(value || '').match(/^(?:#\/)?([\w-]+)$/);
    return match && ROUTE_MAP[match[1]] ? match[1] : null;
  }

  function recordRouteVisit() {
    var route = getRouteFromHash() || DEFAULT_ROUTE;
    var marker = history.state && history.state.awDocRoute;
    // Browser Back/Forward restores the entry's position instead of adding a
    // second visit. Keep this document's history separate from external pages.
    if (marker && marker.session === routeHistorySession &&
        routeHistory[marker.index] && routeHistory[marker.index].route === route) {
      routeHistoryIndex = marker.index;
    } else {
      if (marker) {
        // A stale or unknown entry may be reached by browser Back after a
        // reload. Its predecessor is not verified: start a new history segment
        // instead of treating that traversal as a newly pushed route.
        routeHistory = [];
        routeHistoryIndex = -1;
        routeHistorySession = String(Date.now()) + '-' + Math.random().toString(36).slice(2);
      }
      routeHistory = routeHistory.slice(0, routeHistoryIndex + 1);
      routeHistoryIndex = routeHistory.length;
      routeHistory.push({ route: route, hash: location.hash });
    }
    routeHistory[routeHistoryIndex].hash = location.hash;
    routeBackPending = false;
    var state = Object.assign({}, history.state || {});
    state.awDocRoute = { session: routeHistorySession, index: routeHistoryIndex };
    try {
      history.replaceState(state, '');
      routeHistoryAvailable = true;
    } catch (error) {
      // Some file viewers restrict the History API; the explicit fallback still
      // stays inside the documentation site.
      routeHistoryAvailable = false;
    }
  }

  function navigateBack(button) {
    if (routeBackPending) return;
    var target = parseRouteTarget(button && button.getAttribute('data-back-target'));
    var fallback = parseRouteTarget(button && button.getAttribute('data-back-fallback')) || DEFAULT_ROUTE;
    if (!target && routeHistoryAvailable && routeHistoryIndex > 0) {
      routeBackPending = true;
      history.back();
      return;
    }
    target = target || fallback;
    if (target === getRouteFromHash()) {
      loadRoute(target, { focusHeading: true });
    } else {
      location.hash = '#/' + target;
    }
  }

  function normalizeBackButtons(root) {
    root.querySelectorAll('.btn-back').forEach(function (button) {
      button.setAttribute('type', 'button');
      button.setAttribute('data-route-back', '');
      if (!button.querySelector('.aw-icon')) button.insertBefore(createSystemIcon('arrow-left'), button.firstChild);
    });
  }

  function getRouteFromHash() {
    var h = location.hash || '';
    var m = h.match(/^#\/?([\w-]+)/);
    if (m && ROUTE_MAP[m[1]]) return m[1];
    return null;  // null means: invalid or empty hash
  }

  function showError(routeId) {
    return '<div class="content"><div class="surface" style="padding:48px;text-align:center;max-width:680px;margin:48px auto">' +
           '<h2 style="margin:0 0 12px;color:var(--aw-danger)">' + tCommon('loadFailed', null, '加载失败') + '</h2>' +
           '<p style="color:var(--aw-text-2);margin:0 0 16px">' + tCommon('loadFailedBody', { route: routeId }, '无法加载 pages/{route}.js') + '</p>' +
           '<p style="color:var(--aw-text-3);font-size:13px;line-height:1.7">' + tCommon('checkFile', null, '检查文件是否存在,或刷新页面重试。') + '</p>' +
           '<button class="btn" data-demo-retry>' + tCommon('retry', null, '重试') + '</button>' +
           '</div></div>';
  }

  // page 注册表(由 pages/<id>.js 注入到 window.__AW_PAGES__)
  window.__AW_PAGES__ = window.__AW_PAGES__ || {};
  // 已经发起加载的 script 缓存,避免重复 inject
  var loadedScripts = {};
  var loadedLocaleScripts = {};
  var iconSymbolsPromise = null;

  function loadPageScript(routeId) {
    return new Promise(function (resolve, reject) {
      // 已注册:同步返回
      if (window.__AW_PAGES__[routeId]) {
        resolve(window.__AW_PAGES__[routeId]);
        return;
      }
      // 已发起加载但未完成:挂等待
      if (loadedScripts[routeId]) {
        loadedScripts[routeId].push({ resolve: resolve, reject: reject });
        return;
      }
      loadedScripts[routeId] = [{ resolve: resolve, reject: reject }];
      var s = document.createElement('script');
      s.src = 'pages/' + routeId + '.js';
      s.onload = function () {
        var waiters = loadedScripts[routeId] || [];
        var html = window.__AW_PAGES__[routeId];
        if (html != null) {
          waiters.forEach(function (w) { w.resolve(html); });
        } else {
          delete loadedScripts[routeId];
          waiters.forEach(function (w) {
            w.reject(new Error('script loaded but no page registered: ' + routeId));
          });
        }
      };
      s.onerror = function () {
        var waiters = loadedScripts[routeId] || [];
        delete loadedScripts[routeId];
        waiters.forEach(function (w) {
          w.reject(new Error('failed to load pages/' + routeId + '.js'));
        });
      };
      document.head.appendChild(s);
    });
  }

  function ensureGlobalIconSymbols() {
    if (document.getElementById('aw-global-icon-symbols')) return Promise.resolve(true);
    if (iconSymbolsPromise) return iconSymbolsPromise;

    iconSymbolsPromise = loadPageScript('icons').then(function (html) {
      if (document.getElementById('aw-global-icon-symbols')) return true;
      var source = document.createElement('div');
      source.innerHTML = html;
      var symbols = source.querySelector('.icon-symbols');
      if (!symbols) return false;
      symbols.id = 'aw-global-icon-symbols';
      symbols.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(symbols, document.body.firstChild);
      return true;
    }).catch(function (error) {
      iconSymbolsPromise = null;
      console.error('[icons]', error);
      return false;
    });
    return iconSymbolsPromise;
  }

  function createSystemIcon(symbol) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'aw-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#aw-icon-' + symbol);
    svg.appendChild(use);
    return svg;
  }

  function replaceIconCarrier(element, symbol) {
    if (!element || element.querySelector(':scope > .aw-icon')) return;
    if (element.matches('button, [role="button"]') && !element.hasAttribute('aria-label')) {
      var labels = {
        close: tCommon('close', null, '关闭'),
        more: tCommon('more', null, '更多'),
        plus: tCommon('increaseValue', null, '增加数值'),
        minus: tCommon('decreaseValue', null, '减少数值'),
        refresh: tCommon('retry', null, '重试'),
        play: tCommon('icon.play', null, '播放'),
        success: tCommon('icon.confirm', null, '确认')
      };
      element.setAttribute('aria-label', element.getAttribute('title') || labels[symbol] || element.textContent.trim());
    }
    element.textContent = '';
    element.appendChild(createSystemIcon(symbol));
  }

  function normalizeComponentIcons(root) {
    if (!root || !document.getElementById('aw-global-icon-symbols')) return;

    var carrierRules = [
      { selector: '.alert.info > .ico, .toast.info .ico', symbol: 'info' },
      { selector: '.alert.success > .ico, .toast.success .ico', symbol: 'success' },
      { selector: '.alert.warning > .ico, .toast.warning .ico', symbol: 'warning' },
      { selector: '.alert.error > .ico, .toast.error .ico', symbol: 'error' }
    ];
    carrierRules.forEach(function (rule) {
      root.querySelectorAll(rule.selector).forEach(function (element) {
        var progress = /^(⟳|↻)$/.test(element.textContent.trim());
        replaceIconCarrier(element, progress ? 'refresh' : rule.symbol);
      });
    });

    root.querySelectorAll('.dialog-close, .toast .close, .notification .close, .up-inline .x').forEach(function (element) {
      var collapse = element.getAttribute('data-i18n-aria-label') === 'common:collapse' || element.textContent.trim() === '−';
      replaceIconCarrier(element, collapse ? 'minus' : 'close');
    });

    root.querySelectorAll('.nav-btn, .caret').forEach(function (element) {
      var text = element.textContent.trim();
      if (text === '‹' || text === '←') replaceIconCarrier(element, 'arrow-left');
      if (text === '›' || text === '→') replaceIconCarrier(element, 'arrow-right');
    });

    var glyphIcons = {
      '×': 'close',
      '✕': 'close',
      '✓': 'success',
      '✔': 'success',
      '!': 'warning',
      'i': 'info',
      '⟳': 'refresh',
      '↻': 'refresh',
      '▶': 'play',
      '−': 'minus',
      '+': 'plus',
      '…': 'more',
      '⋯': 'more'
    };
    root.querySelectorAll('.ico, .pct, .upp-play, button.icon-btn').forEach(function (element) {
      if (element.children.length) return;
      var symbol = glyphIcons[element.textContent.trim()];
      if (element.matches('.up-ring.done .pct, .up-ring.err .pct')) {
        var done = element.parentElement.classList.contains('done');
        element.setAttribute('role', 'img');
        element.setAttribute('aria-label', done ?
          tCommon('uploadComplete', null, '上传完成') : tCommon('uploadFailed', null, '上传失败'));
        symbol = done ? 'success' : 'error';
      }
      if (symbol) replaceIconCarrier(element, symbol);
    });

    root.querySelectorAll('button, a[role="button"]').forEach(function (element) {
      if (element.closest('.num-input, .pager')) return;
      var symbol = glyphIcons[element.textContent.trim()];
      if (symbol) replaceIconCarrier(element, symbol);
    });

    var inlineGlyphs = {
      '+': 'plus',
      '＋': 'plus',
      '⚙': 'setting',
      '←': 'arrow-left',
      '→': 'arrow-right',
      '✓': 'success',
      '✕': 'error'
    };
    root.querySelectorAll('button span[data-i18n], a[role="button"] span[data-i18n], h3 > span[data-i18n], th.colactions > span[data-i18n]').forEach(function (label) {
      var control = label.closest('button, a[role="button"]') || label.parentElement;
      if (!control || control.querySelector('.aw-icon')) return;
      var text = label.textContent.trim();
      var leading = text.match(/^([+＋⚙←✓✕])\s*/);
      var trailing = text.match(/\s*(→)$/);
      if (leading) {
        label.textContent = text.slice(leading[0].length);
        control.insertBefore(createSystemIcon(inlineGlyphs[leading[1]]), label);
      } else if (trailing) {
        label.textContent = text.slice(0, text.length - trailing[0].length);
        control.appendChild(createSystemIcon(inlineGlyphs[trailing[1]]));
        control.classList.add('icon-trailing');
      }
    });

    root.querySelectorAll('button svg, .btn svg, .icon-btn svg, .dp svg, .tree-comp .ico, .tnode .ico, .upload-drop .ico svg, .upload-item .actions svg').forEach(function (svg) {
      if (svg.classList.contains('aw-icon')) return;
      if (svg.getAttribute('fill') === 'none' || svg.hasAttribute('stroke')) {
        svg.setAttribute('stroke-width', '1.5');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
      }
    });
  }

  function normalizeSelectLabels(root) {
    root.querySelectorAll('.select > span').forEach(function (label) {
      var walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
      var lastText = null;
      while (walker.nextNode()) lastText = walker.currentNode;
      if (lastText) lastText.nodeValue = lastText.nodeValue.replace(/\s*[▾▼]\s*$/, '');
    });
  }

  function loadLocaleScript(routeId) {
    return new Promise(function (resolve, reject) {
      if (loadedLocaleScripts[routeId] === true) {
        resolve(true);
        return;
      }
      if (loadedLocaleScripts[routeId]) {
        loadedLocaleScripts[routeId].push({ resolve: resolve, reject: reject });
        return;
      }
      loadedLocaleScripts[routeId] = [{ resolve: resolve, reject: reject }];
      var script = document.createElement('script');
      script.src = 'i18n/en-US/' + routeId + '.js';
      script.onload = function () {
        var waiters = loadedLocaleScripts[routeId] || [];
        loadedLocaleScripts[routeId] = true;
        waiters.forEach(function (w) { w.resolve(true); });
      };
      script.onerror = function () {
        var waiters = loadedLocaleScripts[routeId] || [];
        delete loadedLocaleScripts[routeId];
        waiters.forEach(function (w) {
          w.reject(new Error('failed to load i18n/en-US/' + routeId + '.js'));
        });
      };
      document.head.appendChild(script);
    });
  }

  function loadEnglishCatalogOrFallback(routeId) {
    if (getCurrentLocale() !== 'en-US') return Promise.resolve(false);
    return loadLocaleScript(routeId).catch(function (error) {
      console.error('[i18n]', error);
      return false;
    });
  }

  function finishRouteRender(slot, options, reqId) {
    var visibleHeading = slot.querySelector('.section h2, h2');
    if (visibleHeading) {
      visibleHeading.removeAttribute('role');
      visibleHeading.removeAttribute('aria-level');
      if (!slot.querySelector('h1')) {
        var routeHeading = document.createElement('h1');
        routeHeading.className = 'route-heading-sr';
        routeHeading.textContent = visibleHeading.textContent.trim();
        slot.insertBefore(routeHeading, slot.firstChild);
      }
    }
    wireDemoInteractions(slot);
    if (window.AWTableDemo) window.AWTableDemo.mount(slot);
    if (window.AWTableFiltersDemo) window.AWTableFiltersDemo.mountExamples(slot);
    if (window.AWTableGuide) window.AWTableGuide.mount(slot);
    if (window.AWOrgScopeDemo) window.AWOrgScopeDemo.mount(slot);
    scheduleTableLayout(slot);
    slot.setAttribute('aria-busy', 'false');
    if (options.preserveScroll) {
      requestAnimationFrame(function () {
        if (reqId !== currentReqId) return;
        window.scrollTo(0, options.scrollY || 0);
        if (options.focusLocale) {
          var button = document.querySelector('[data-locale-set="' + options.focusLocale + '"]');
          if (button) button.focus({ preventScroll: true });
        }
      });
      return;
    }
    window.scrollTo(0, 0);
    if (options.focusHeading) {
      requestAnimationFrame(function () {
        if (reqId !== currentReqId) return;
        var heading = slot.querySelector('h1, .section h2, h2');
        if (!heading) return;
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      });
    }
  }

  function loadRoute(routeId, options) {
    options = options || {};
    if (!ROUTE_MAP[routeId]) routeId = DEFAULT_ROUTE;
    var reqId = ++currentReqId;
    closeRowActionMenu(false);
    closeRowActionConfirmation();

    var slot = document.getElementById('app-slot');
    var sidebar = document.getElementById('app-side');
    var toolbar = document.getElementById('app-toolbar');

    slot.setAttribute('aria-busy', 'true');

    // Update sidebar + toolbar synchronously (no flicker)
    if (sidebar) sidebar.innerHTML = buildSidebar(routeId);
    if (toolbar) toolbar.innerHTML = buildToolbar(routeId);
    wireThemeToggle();
    wireLocaleToggle();
    wireToolbarBack();
    wireNavigationDrawer();

    // Update title
    document.title = (routeId === 'overview' ? '' : (getRouteLabel(routeId) + ' · ')) +
                     'AngelWatch Design System';

    if (!window.__AW_PAGES__[routeId]) {
      slot.innerHTML = '<div class="content"><div style="padding:64px;text-align:center;color:var(--aw-text-3);font-size:13px">' + tCommon('loading', null, '加载中…') + '</div></div>';
    }

    var pagePromise = loadPageScript(routeId);
    var localePromise = loadEnglishCatalogOrFallback(routeId);
    var iconPromise = ensureGlobalIconSymbols();

    Promise.all([pagePromise, localePromise, iconPromise]).then(function (result) {
      if (reqId !== currentReqId) return;
      var html = result[0];
      slot.innerHTML = html;
      if (document.getElementById('aw-global-icon-symbols')) {
        var localSymbols = slot.querySelector('.icon-symbols');
        if (localSymbols) localSymbols.remove();
      }
      window.__AW_I18N__.apply(slot);
      finishRouteRender(slot, options, reqId);
    }).catch(function (err) {
      if (reqId !== currentReqId) return;
      slot.innerHTML = showError(routeId);
      finishRouteRender(slot, options, reqId);
      console.error('[router]', err);
    });
  }

  function navigate(event) {
    var route = getRouteFromHash();
    recordRouteVisit();
    loadRoute(route || DEFAULT_ROUTE, { focusHeading: Boolean(event && event.type === 'hashchange') });
  }

  function init() {
    window.addEventListener('hashchange', navigate);
    window.addEventListener('resize', function () {
      closeRowActionMenu(openRowActionMenu && openRowActionMenu.menu.contains(document.activeElement));
      fitRowActionMenus(document.getElementById('app-slot'));
      scheduleTableLayout(document.getElementById('app-slot'));
      syncNavigationDrawer(false, { focusActive: false });
      revealActiveNavigation();
    });
    document.addEventListener('pointerdown', function (event) {
      if (openRowActionMenu && !openRowActionMenu.menu.contains(event.target) &&
          !openRowActionMenu.trigger.contains(event.target)) closeRowActionMenu(false);
    });
    window.addEventListener('scroll', handleRowActionScroll, true);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('doc-nav-open')) {
        syncNavigationDrawer(false, { restoreFocus: true });
      }
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { scheduleTableLayout(document.getElementById('app-slot')); });
    }
    navigate();
  }

  // === bootstrap ===
  var initialLocale = window.__AW_I18N__.setLocale(document.documentElement.getAttribute('lang'));
  document.documentElement.setAttribute('lang', initialLocale);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
