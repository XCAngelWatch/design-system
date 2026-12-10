const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const contractPath = path.join(root, 'contracts/tms-web-ui.json');
const contract = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
const tokenCss = fs.readFileSync(path.join(root, contract.tokens.sourceFile), 'utf8');
const responsivePage = fs.readFileSync(path.join(root, 'project/pages/responsive.js'), 'utf8');
const errors = [];

function same(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function tokenMap(body) {
  return Object.fromEntries(Array.from(body.matchAll(/(--aw-[a-z0-9-]+)\s*:\s*([^;]+);/gi), (match) => [match[1], match[2].trim()]));
}

const lightBlock = (tokenCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\}/) || [null, ''])[1];
const darkBlock = (tokenCss.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\}/) || [null, ''])[1];
const light = tokenMap(lightBlock);
const dark = tokenMap(darkBlock);

if (contract.schemaVersion !== 1 || contract.contractVersion !== '2026-10-21' ||
    contract.sourceRepository !== 'design-system' ||
    contract.decisionRecord !== 'docs/decisions/specs/2026-10-21-aw-table.md') {
  errors.push('contract: unexpected schema or decision version');
}
if (contract.consumerRepository !== 'tms2.5-web-ui' ||
    contract.consumerCopyPath !== 'docs/design-system/source-contract.json') {
  errors.push('contract: consumer repository or copy path drifted');
}

const chartMarkTokens = [
  '--aw-chart-primary', '--aw-chart-1', '--aw-chart-2', '--aw-chart-3', '--aw-chart-4',
  '--aw-chart-5', '--aw-chart-6', '--aw-chart-7', '--aw-chart-8', '--aw-chart-info',
  '--aw-chart-success', '--aw-chart-neutral', '--aw-chart-warning', '--aw-chart-danger'
];
const requiredTokens = [
  '--aw-primary', '--aw-primary-text', '--aw-primary-solid', '--aw-primary-solid-hover',
  '--aw-primary-solid-active', '--aw-primary-hover', '--aw-primary-active', '--aw-primary-bg',
  '--aw-primary-bg-hover', '--aw-primary-border', '--aw-success', '--aw-success-solid', '--aw-warning',
  '--aw-danger', '--aw-danger-hover', '--aw-danger-solid', '--aw-danger-solid-hover', '--aw-info',
  '--aw-text-1', '--aw-text-2', '--aw-text-3', '--aw-text-4', '--aw-text-disabled',
  '--aw-text-on-brand', '--aw-border-1', '--aw-border-2', '--aw-border-3',
  '--aw-fill-1', '--aw-fill-2', '--aw-fill-3', '--aw-fill-4', '--aw-switch-handle', '--aw-bg',
  '--aw-bg-page', '--aw-bg-elevated', ...chartMarkTokens,
  '--aw-chart-track', '--aw-chart-success-text', '--aw-login-ambient-accent'
];
if (contract.tokens.sourceFile !== 'project/styles/tokens.css' || contract.tokens.prefix !== '--aw-' ||
    !same(contract.tokens.required, requiredTokens) || !contract.tokens.consumerExtensions?.allowed ||
    !contract.tokens.consumerExtensions.rule.includes('must not redefine source token names')) {
  errors.push('tokens: source, required list, prefix, or consumer-extension policy drifted');
}

for (const name of requiredTokens) {
  if (!(name in light)) errors.push('tokens.light: missing ' + name);
  if (!(name in dark) && !(name in light)) errors.push('tokens.dark: missing or uninherited ' + name);
}

for (const [mode, expected] of Object.entries(contract.tokens.coreValues)) {
  const actual = mode === 'dark' ? { ...light, ...dark } : light;
  for (const [name, value] of Object.entries(expected)) {
    if (actual[name] !== value) errors.push('tokens.' + mode + ': ' + name + ' expected ' + value + ', got ' + actual[name]);
  }
}

function contrastRatio(foreground, background) {
  function luminance(color) {
    if (!/^#[\da-f]{6}$/i.test(color)) return NaN;
    const channels = color.slice(1).match(/../g).map(channel => {
      const value = parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const [mode, tokens] of [['light', light], ['dark', dark]]) {
  const backgrounds = ['--aw-bg-elevated', '--aw-chart-track'];
  for (const mark of chartMarkTokens) {
    for (const background of backgrounds) {
      if (!(contrastRatio(tokens[mark], tokens[background]) >= 3)) {
        errors.push(`tokens.${mode}: ${mark} requires 3:1 contrast against ${background}`);
      }
    }
  }
  if (!(contrastRatio(tokens['--aw-chart-success-text'], tokens['--aw-bg-elevated']) >= 4.5)) {
    errors.push(`tokens.${mode}: chart success text requires 4.5:1 contrast against the card surface`);
  }
}
const chartDecision = 'docs/decisions/specs/2026-12-10-vivid-chart-palette.md';
if (!contract.decisionRecords?.includes(chartDecision) || !fs.existsSync(path.join(root, chartDecision))) {
  errors.push('chart palette: missing decision record');
}

if (!same(contract.tokens.antdAliasMappings, {
  colorFill: '--aw-fill-3',
  colorFillSecondary: '--aw-fill-2',
  colorFillTertiary: '--aw-fill-1',
  colorFillQuaternary: '--aw-fill-4'
})) {
  errors.push('tokens: Ant Design fill aliases must follow strongest-to-weakest intensity');
}
if (!same(contract.tokens.antdComponentMappings, {
  'Button.colorPrimary': '--aw-primary-solid',
  'Button.colorPrimaryHover': '--aw-primary-solid-hover',
  'Button.colorPrimaryActive': '--aw-primary-solid-active',
  'Button.colorError': '--aw-danger-solid',
  'Button.colorErrorHover': '--aw-danger-solid-hover'
})) {
  errors.push('tokens: Ant Design solid Button colors must use accessible solid-surface tokens');
}

const canonicalBreakpoints = { xs: 480, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1600 };
if (!same(contract.breakpoints.canonical, canonicalBreakpoints)) {
  errors.push('breakpoints: canonical values must match Ant Design xs/sm/md/lg/xl/xxl');
}
const qaTargetWidths = [390, 480, 576, 768, 1024, 1280, 1366, 1440, 1920];
if (!same(contract.breakpoints.qaTargetWidths, qaTargetWidths)) errors.push('breakpoints: QA target widths drifted');
if (!contract.breakpoints.narrowScreen.supported || contract.breakpoints.narrowScreen.resolutionGuard) {
  errors.push('breakpoints: narrow screens must be supported without ResolutionGuard');
}
if (contract.breakpoints.strategy !== 'desktop-first-with-narrow-screen-support' ||
    contract.breakpoints.narrowScreen.navigation !== 'mobile-tab-bar-below-md' ||
    contract.breakpoints.narrowScreen.table !== 'preserve-primary-columns-and-use-horizontal-scroll') {
  errors.push('breakpoints: desktop-first narrow-screen behavior drifted');
}
if (!same(contract.authShell, {
  component: 'AWAuthShell',
  shortViewport: {
    minWidthExclusivePx: 480,
    maxWidthInclusivePx: 992,
    maxHeightInclusivePx: 720,
    routes: ['login', 'forgot-password'],
    brand: 'compact-and-hide-decoration',
    primaryActions: 'in-view-for-default-forms',
    overflow: 'allow-vertical-scroll'
  }
})) {
  errors.push('authShell: expected short-window login and password recovery behavior');
}
for (const width of Object.values(canonicalBreakpoints).filter(Boolean)) {
  if (!responsivePage.includes(width + 'px')) errors.push('responsive page: missing canonical width ' + width + 'px');
}
for (const forbidden of ['<ResolutionGuard', '不支持手机', '请使用桌面浏览器']) {
  if (responsivePage.includes(forbidden)) errors.push('responsive page: obsolete narrow-screen guard remains: ' + forbidden);
}
if (contract.density.smallControlHeight !== 24 || contract.density.compactControlHeight !== 28 ||
    contract.density.defaultControlHeight !== 32 || contract.density.largeControlHeight !== 40 ||
    !same(contract.density.tableRowPaddingBlock, { compact: 5, middle: 9, comfortable: 13 }) ||
    contract.density.userSwitchEntry !== 'shell-user-menu' ||
    contract.density.shortViewportMaxHeightPx !== 800 ||
    contract.density.shortViewportInitialDefault !== 'compact' ||
    !contract.density.compactRule.includes('must not be implemented by Ant Design compactAlgorithm')) {
  errors.push('density: expected small/compact/default/large = 24/28/32/40 with table padding and short-viewport defaults');
}
if (contract.pagination.defaultPageSize !== 20 ||
    !same(contract.pagination.pageSizeOptions, [20, 50, 100, 200])) {
  errors.push('pagination: expected default 20 and options [20,50,100,200]');
}
if (!same(contract.i18n?.locales, ['zh_CN', 'en', 'es', 'pt', 'fr', 'ru']) ||
    !same(contract.i18n?.requiredAllLocaleKeys, ['common.scrollableTable', 'common.dangerZone', 'common.moreFor', 'common.actionProcessing']) ||
    !same(contract.i18n?.defaultValueLiteralRequiredLocales, ['zh_CN', 'en'])) {
  errors.push('i18n: expected six locales, shared a11y/danger keys, and zh_CN/en defaultValue literal catalogs');
}
if (contract.dateTime?.transport !== 'RFC3339-or-ISO-8601-instant' ||
    contract.dateTime?.displayApi !== 'Intl.DateTimeFormat' ||
    !same(contract.dateTime?.timeZonePriority, ['user-or-tenant-iana', 'runtime-resolved-iana', 'UTC']) ||
    contract.dateTime?.fixedOffsetAsZoneAllowed !== false) {
  errors.push('dateTime: expected instant transport, Intl display, IANA priority, and no fixed-offset zones');
}
if (!same(contract.visualPresentation, {
  table: {
    defaultAlign: 'left', numberAlign: 'left', dateTimeAlign: 'left', actionsAlign: 'left',
    amountAlign: 'right', cellPaddingInline: 16, numericFontVariant: 'tabular-nums',
    bodySurface: '--aw-bg-elevated', recessedContainerSurface: '--aw-fill-4'
  },
  controls: {
    buttonWhiteSpace: 'nowrap', buttonFlexShrink: 0,
    singleSelectValueOverflow: 'ellipsis', switchHandleAlignment: 'center'
  },
  icons: {
    documentationSvgViewBox: [0, 0, 24, 24], documentationSvgStrokeWidth: 1.5,
    consumerSource: 'antd-exports-or-reviewed-local-svg'
  },
  staticStatusMatrixAnimation: false, decorativeTreeNodeIcons: false,
  preserveLoadingAndInteractiveIndicators: true
})) {
  errors.push('visualPresentation: approved OpenDesign table, control, icon, or decoration policy drifted');
}
if (contract.rowActions.table.visiblePrimaryCount !== 1 ||
    contract.rowActions.table.maxVisibleCount !== 3 ||
    contract.rowActions.table.visibleEntryLimit !== 3 ||
    contract.rowActions.table.moreCountsAsEntry !== true ||
    contract.rowActions.table.overflowInlineLimit !== 2 ||
    contract.rowActions.table.collapseFrom !== 4 ||
    contract.rowActions.table.inlinePresentation !== 'text-only' ||
    contract.rowActions.table.menuPresentation !== 'text-only' ||
    contract.rowActions.table.minimumVisibleCount !== 1 ||
    contract.rowActions.table.collapseOnlyFor !== 'count-danger-or-insufficient-width' ||
    contract.rowActions.compactCard.maxVisibleCount !== 2 ||
    contract.rowActions.compactCard.collapseFrom !== 3 ||
    contract.rowActions.toolbar.maxVisibleCount !== 3 ||
    !same(contract.rowActions.placement, ['primary', 'secondary', 'menu']) ||
    contract.rowActions.responsive.structuralBreakpoint !== 'md' ||
    !contract.rowActions.singleSafeActionInline || contract.rowActions.dangerInlineDefault ||
    !same(contract.rowActions.dangerInlineExceptions, ['group-membership-removal']) ||
    contract.rowActions.confirmation !== 'single-modal-independent-of-placement' ||
    contract.rowActions.confirmationPreflight !== 'sync-or-async-nullable-under-action-lock' ||
    !contract.rowActions.menuKeyboardFocus || !contract.rowActions.pendingPreventsRepeat ||
    !contract.rowActions.dangerLast || contract.rowActions.dangerConfirmationDefaultFocus !== 'cancel') {
  errors.push('rowActions: normal max 3, collapse from 4, responsive fit, safe danger placement and one confirmation required');
}
if (!contract.decisionRecords?.includes('docs/decisions/specs/2026-10-21-aw-table.md') ||
    !contract.decisionRecords?.includes('docs/decisions/specs/2026-12-09-aw-table-dark-surface-and-preflight-confirmation.md') ||
    contract.awTable?.name !== 'AWTable' || contract.awTable.engine !== 'antd-native-table' ||
    contract.awTable.actions.normalInlineLimit !== 3 || contract.awTable.actions.collapseFrom !== 4 ||
    contract.awTable.actions.overflowInlineLimit !== 2 ||
    contract.awTable.actions.visibleEntryLimit !== 3 ||
    contract.awTable.actions.moreCountsAsEntry !== true || contract.awTable.actions.businessIcons !== false ||
    contract.awTable.actions.confirmationPreflight !== 'sync-or-async-nullable-under-action-lock' ||
    !same(contract.awTable.actions.exceptions, ['danger', 'insufficient-container-width']) ||
    contract.awTable.layout.cellPaddingInline !== 16 || contract.awTable.layout.selectionWidth !== 40 ||
    !same(contract.awTable.layout.densityMinRowHeights, [32, 40, 48]) ||
    contract.awTable.layout.stickyDefault !== 'viewport-header-and-bottom-scrollbar-when-unbounded' ||
    !same(contract.awTable.layout.stickyDisabledWhen, ['explicit-scrollY', 'overlay-dialog', 'explicit-false']) ||
    contract.awTable.layout.stickyOffsets !== 'auto-measured-sticky-headers-and-fixed-bottom-nav-with-mobile-header-cap' ||
    contract.awTable.layout.stickyStacking !== 'root-isolate-below-app-sticky-bars' ||
    contract.awTable.layout.stickyPageChangeScroll !== 'reset-above-table-body-when-scrolled-past-header' ||
    contract.awTable.query.event !== 'onQueryChange' || !contract.awTable.query.oneCommitPerInteraction ||
    contract.awTable.query.remoteDataResliced !== false ||
    !same(contract.awTable.query.localRowPipeline, ['localFilter', 'localCompare-including-hidden-sort-column', 'external-pagination-clamp-and-slice']) ||
    contract.awTable.standaloneRefreshControl !== false ||
    contract.awTable.composition.includes('column-settings') ||
    contract.awTable.query.search !== 'always-request-once-with-validated-draft' ||
    contract.awTable.query.unchangedSearch !== 'reload-current-page' ||
    contract.awTable.query.searchRetainsPageSize !== true ||
    contract.awTable.query.unchangedPagination !== 'no-event' ||
    contract.awTable.query.remotePageCorrection !== 'one-follow-up-after-success' ||
    contract.awTable.query.localPagination !== 'same-effective-page-for-render-and-selection' ||
    !same(contract.awTable.layout.numericMeasurement, {
      semantics: ['number', 'dateTime', 'amount', 'size'],
      input: 'declared-measureValues',
      method: 'rendered-tabular-glyph-width',
      cellPadding: 'once'
    }) ||
    contract.awTable.selection.defaultSelectAll !== 'current-page' ||
    !fs.existsSync(path.join(root, contract.awTable.specification))) {
  errors.push('AWTable: unified component, layout, query, and action contract drifted');
}
if (!same(contract.awTable?.columnSettings, {
  enabled: 'opt-in-visibility-only',
  api: ['schemaVersion', 'scopeKey', 'defaultHiddenIds'],
  entry: 'results-toolbar-right',
  trigger: 'icon-button-with-tooltip',
  triggerSize: 32,
  triggerIcon: 'ControlOutlined',
  triggerLabel: 'localized-title',
  tooltipTriggers: ['hover', 'focus'],
  tooltipWhileOpen: false,
  triggerOpenState: 'primary-background-and-text',
  groupedWith: 'view-switch',
  headerWidthReservation: false,
  standaloneToolbar: false,
  addsHeaderRow: false,
  requiredColumns: ['first-identity-or-first-business', 'actions'],
  identityHideableDefault: false,
  columnOverride: 'hideable',
  defaultVisibility: 'configured-hidden-ids-or-all-columns',
  savedPreference: 'valid-saved-list-including-empty-takes-precedence',
  commit: 'apply-draft-once',
  cancel: 'discard-draft-on-cancel-escape-outside',
  reset: 'configured-default-in-draft-until-apply',
  queryEffect: 'none',
  storage: 'local',
  storagePayload: ['schemaVersion', 'hiddenIds'],
  storageScope: ['application', 'user', 'tenant', 'tableId', 'schemaVersion'],
  newColumns: 'visible',
  legacyOtaCache: 'ignored',
  contextChange: 'close-and-discard-draft-preserve-same-identity-preferences',
  dragReorder: 'deferred',
  resize: 'deferred'
}) || !same(contract.awTable?.paginationLayout, {
  total: 'left',
  controls: 'right',
  narrow: 'wrap-without-clipping',
  tableAndCard: 'shared-presentation-single-event-owner',
  placement: 'below-results-separate-from-horizontal-scrollbar',
  pagedTableDefault: 'internal',
  externalComponent: 'AppPagination',
  externalUseCases: ['cards', 'operation-records-with-pending-navigation', 'compact-overlays'],
  viewSwitchPreserves: ['page', 'pageSize', 'appliedFilters'],
  standard: {
    showPageSize: true,
    quickJumpMinPageCount: 5
  },
  compact: {
    showQuickJump: false,
    showPageSizeAboveTotal: 50
  }
})) {
  errors.push('AWTable: right-toolbar icon visibility, protected columns, isolated draft preferences and shared pagination required');
}
if (contract.awTable?.filters?.name !== 'AWTableFilters' || !contract.awTable.filters.standalone ||
    contract.awTable.filters.referencePattern !== 'resource-package-panel' ||
    !same(contract.awTable.filters.structure, ['primary-fields', 'advanced-fields', 'divider', 'applied-count-left-expand-reset-submit-right']) ||
    contract.awTable.filters.visibleTitle !== false ||
    contract.awTable.filters.accessibleName !== 'localized-title' ||
    !same(contract.awTable.filters.layoutModes, ['auto', 'inline', 'stacked']) ||
    contract.awTable.filters.defaultLayoutMode !== 'auto' ||
    contract.awTable.filters.inlineMaxBasicSpan !== 3 ||
    contract.awTable.filters.activeCountPlacement !== 'footer-left-or-inline-end' ||
    contract.awTable.filters.actionsPlacement !== 'footer-right-or-inline-end' ||
    !same(contract.awTable.filters.actionOrder, ['expand', 'reset', 'submit']) ||
    contract.awTable.filters.narrowFooter !== 'count-left-actions-wrap-right-reset-submit-together' ||
    contract.awTable.filters.zeroCountVisible !== true ||
    contract.awTable.filters.panelPadding !== 16 ||
    contract.awTable.filters.fieldGap !== 16 ||
    contract.awTable.filters.sharedColumnTracks !== 'primary-and-advanced' ||
    contract.awTable.filters.columnTrackSizing !== 'equal-width-start-aligned' ||
    contract.awTable.filters.columnTrackMinWidth !== 184 ||
    contract.awTable.filters.columnTrackMaxWidth !== 320 ||
    contract.awTable.filters.maxColumns !== 4 ||
    contract.awTable.filters.columnCount !== 'both-groups-span-demand-within-container' ||
    contract.awTable.filters.fieldMinWidth !== 'span-aware-shared-track-minimum-raises-cap' ||
    contract.awTable.filters.fieldFlex !== 'deprecated-ignored' ||
    contract.awTable.filters.narrowTrack !== 'shrink-single-column-to-container' ||
    contract.awTable.filters.mobileTrack !== 'fill-single-column-at-container-max-575px' ||
    contract.awTable.filters.fullSpan !== 'all-shared-tracks-within-track-cap' ||
    !same(contract.awTable.filters.fieldSpans, [1, 2, 'full']) ||
    !same(contract.awTable.filters.compositionExamples, ['standard', 'context', 'compact']) ||
    contract.awTable.filters.contextScope !== 'business-adapter' ||
    contract.awTable.filters.controlHeight !== 32 ||
    contract.awTable.filters.controlHeightFollowsDensity !== true ||
    contract.awTable.filters.touchTargetMinHeight !== 44 ||
    !same(contract.awTable.filters.touchTargetWhen, ['coarse-pointer', 'container-max-575px']) ||
    contract.awTable.filters.defaultSubmitMode !== 'explicit' ||
    !same(contract.awTable.filters.submitModes, ['explicit', 'immediate']) ||
    contract.awTable.filters.imeEnter !== 'does-not-submit-while-composing' ||
    !same(contract.awTable.filters.immediate, {
      trigger: 'effective-normalized-draft-change',
      textComposition: 'apply-after-composition-end',
      debounce: 'caller-policy-for-text',
      submitButton: false
    }) ||
    contract.awTable.filters.activeCountSource !== 'normalized-applied' ||
    contract.awTable.filters.rangeCountsAs !== 1 || !contract.awTable.filters.zeroAndFalseAreValues ||
    !contract.awTable.filters.collapsePreservesDraftAndApplied || !contract.awTable.filters.submitIncludesCollapsedFields ||
    contract.awTable.filters.collapseEmitsQuery !== false || contract.awTable.filters.externalContextReset !== false ||
    contract.awTable.filters.businessIcons !== false) {
  errors.push('AWTableFilters: shared layout and count, explicit/immediate submission, and IME protection required');
}
if (contract.awTable?.interactionSpecification !== 'docs/components/aw-table-interactions.md' ||
    contract.awTable?.consumerReuseEvidence !== 'docs/decisions/audits/2026-10-21-awtable-consumer-reuse.md' ||
    !fs.existsSync(path.join(root, contract.awTable.interactionSpecification)) ||
    !fs.existsSync(path.join(root, contract.awTable.consumerReuseEvidence)) ||
    contract.awTable.query.coordinator !== 'one-synchronous-admission-and-request-owner' ||
    contract.awTable.query.resetAtDefaultQuery !== 'no-read-clear-selection-and-draft' ||
    !same(contract.awTable.request?.gate, ['ready', 'waiting', 'blocked']) ||
    contract.awTable.request.unreadyScopeReads !== false ||
    contract.awTable.request.refreshPresentation !== 'in-table-loading-without-visible-status-row' ||
    contract.awTable.request.refreshAnnouncement !== 'screen-reader-only' ||
    contract.awTable.request.preserveResultLayoutWhilePending !== true ||
    contract.awTable.request.refreshErrorPresentation !== 'persistent-stale-result-warning-and-retry' ||
    !same(contract.awTable.request.staleResultIsolation, ['success', 'error', 'finally']) ||
    contract.awTable.request.mutationInvalidation !== 'coalesce-one-read-in-origin-context' ||
    contract.awTable.request.writeAutoRetry !== false ||
    contract.awTable.selection.batchSnapshot !== 'freeze-at-confirmation-or-direct-trigger' ||
    contract.awTable.selection.unknownOutcome !== 'verify-before-retry' ||
    contract.awTable.accessibility.ellipsisFullValueWhen !== 'actual-clip' ||
    !same(contract.awTable.accessibility.ellipsisFullValueTriggers, ['hover', 'focus', 'click']) ||
    contract.awTable.accessibility.scrollFocusWhen !== 'actual-overflow') {
  errors.push('AWTable: documented reuse, request ownership, context isolation, and interaction boundaries required');
}
const orgTree = contract.awOrganizationTree;
if (!same(orgTree, {
  sidebar: 'AWOrgTree',
  field: 'AWOrgTreeSelect',
  specification: 'docs/components/aw-org-tree.md',
  desktopColumnWidth: 240,
  mobileDrawerMaxWidthBreakpoint: canonicalBreakpoints.md,
  longName: 'middle-ellipsis-with-full-name',
  scopeOwner: 'calling-page',
  searchTriggersListQuery: false,
  fieldPresentation: {
    defaultSearch: 'full-display-name',
    initialExpansion: 'all-loaded-branches',
    guideLines: 'branches-without-leaf-icons',
    popupWidth: 'match-field-capped-by-viewport',
    popupScroll: 'native-internal',
    feedback: ['loading', 'empty', 'no-match'],
    failureOwner: 'calling-page',
    presetAndClearOwner: 'calling-page'
  },
  scopePicker: {
    name: 'AWOrgScopePicker',
    modeControl: 'AWOrgScopeMode',
    popupOrder: ['scope-mode', 'organization-tree'],
    selection: 'one-organization-or-all-authorized',
    allKeepsMode: true,
    modeDisabledForAll: true,
    validChange: 'single-atomic-event-and-close',
    noQueryFor: ['search', 'expand', 'dismiss', 'same-value'],
    explicitFilters: 'atomic-draft-update-existing-search-submits'
  },
  sidebarScope: {
    modeControl: 'AWOrgScopeMode',
    valueKeys: ['deptId', 'dataScopeType'],
    position: 'before-search',
    allAuthorized: true,
    modeRequiresOrganization: true,
    desktopApply: 'immediate',
    mobileApply: 'explicit',
    mobileTriggerSummary: true,
    preservesOtherConsumers: true
  }
}) || !fs.existsSync(path.join(root, orgTree.specification))) {
  errors.push('AWOrgTree: component entry points, layout, long-name presentation or scope ownership drifted');
}
const cards = contract.awCards;
if (cards?.specification !== 'docs/components/aw-card.md' ||
    !fs.existsSync(path.join(root, cards.specification)) ||
    !same(cards.components, ['AWCard', 'AWCardGrid', 'AWCardHeader', 'AWCardFooter', 'AWCardIcon', 'AWCardFacts']) ||
    cards.defaultVariant !== 'catalog' || !same(cards.variants, ['catalog', 'inspection']) ||
    !same(cards.grid, { preferredTrackWidth: 280, gap: 16, fixedCardHeight: false }) ||
    !same(cards.statusStrip, { variant: 'inspection', height: 4, tones: ['success', 'neutral'], textStatusRequired: true }) ||
    !same(cards.viewSwitcher, {
      name: 'AWViewSwitcher',
      engine: 'antd-native-segmented',
      values: ['table', 'card'],
      controlled: true,
      placement: 'results-toolbar-right',
      preserves: ['query', 'page', 'pageSize', 'selection', 'keyboardFocus'],
      extraReads: 0,
      preferenceOwner: 'calling-page'
    })) {
  errors.push('AWCard: variants, responsive grid, semantic status, or controlled view-switch contract drifted');
}
if (!same(contract.pageHeader.backNavigation, {
  presentation: 'arrow-left-and-text',
  requiredFor: ['nested-detail', 'form', 'immersive-flow'],
  hiddenFor: ['top-level-list', 'top-level-dashboard'],
  detailBreadcrumbsAllowed: true,
  formBreadcrumbsAllowed: false,
  immersiveBreadcrumbsAllowed: false,
  targetPriority: ['explicit-target', 'validated-in-app-source', 'business-parent'],
  externalHistoryFallbackAllowed: false,
  preserveListState: true,
  preserveUnsavedChangesGuard: true,
  placement: 'content',
  detailPlacement: 'before-title-same-row',
  outsideHeading: true,
  visibleWhenSticky: true,
  visibleWhenMobile: true,
  visibleDuring: ['loading', 'empty', 'error', 'forbidden']
}) || contract.pageHeader.freeTextSubtitle || !contract.pageHeader.keyFieldsOnly ||
    contract.pageHeader.maxPrimaryActions !== 1 ||
    contract.pageHeader.structuredActionsProp !== 'actions' ||
    !same(contract.pageHeader.actionOrder, ['secondary', 'primary']) ||
    contract.pageHeader.dangerActionsAllowed ||
    !same(contract.pageHeader.dangerActionsPlacement, ['separated-overflow-menu', 'danger-zone']) ||
    contract.pageHeader.collapseActionsFrom !== 4 ||
    !same(contract.pageHeader.longPageSticky, ['detail', 'form', 'dashboard']) ||
    contract.pageHeader.listPageSticky || contract.pageHeader.compactAfterScrollPx !== 60) {
  errors.push('pageHeader: back navigation/subtitle/danger/sticky contract drifted');
}
if (!same(contract.pageLayout, {
  specification: 'docs/components/aw-page-layout.md',
  components: ['AWPageLayout', 'AWPageBody', 'AWTreeListLayout'],
  pageTypes: ['list', 'detail', 'form', 'wizard', 'dashboard'],
  headerToBody: { owner: 'PageHeader', standard: 20, compact: 12 },
  bodySpacing: { standard: 16, sections: 24 },
  shellOwnsContentInsetsAndPageScroll: true,
  widths: ['full', 'form'],
  formMaxWidthPx: 1120,
  treeList: {
    desktopSidebarWidthPx: 240,
    compactSidebarWidthPx: 200,
    collapseAtPx: { tablet: 992, mobile: 768 },
    orgDrawerAtMostPx: 768,
    mainTrack: 'minmax(0, 1fr)',
    preservePagePreset: true,
    collapsibleDesktop: true
  }
}) || !fs.existsSync(path.join(root, contract.pageLayout.specification))) {
  errors.push('pageLayout: expected shared shell, page header spacing, body, form width and tree-list variants');
}
if (!same(contract.asyncFormModal, {
  specification: 'docs/components/aw-form-modal.md',
  component: 'AWFormModal',
  submitTrigger: 'confirm-button',
  blockDismissWhilePending: ['cancel', 'close-icon', 'mask', 'escape'],
  viewportMarginTotalPx: 32,
  scrollArea: 'body',
  prefill: 'untouched-fields-in-current-instance',
  focusReturn: 'trigger-or-page-fallback',
  slots: ['intro', 'afterForm'],
  columns: [1, 2]
}) || !fs.existsSync(path.join(root, contract.asyncFormModal.specification))) {
  errors.push('asyncFormModal: expected confirm, pending dismissal, short-screen, slot and column contracts');
}
if (!same(contract.taskWorkflow, {
  specification: 'docs/components/aw-task-workflow.md',
  components: ['AWTaskExecutionSummary', 'AWWizardSteps', 'AWWizardFooter'],
  summaryVariants: ['counts', 'status-only'],
  sharedExecutionSummaryStyles: true,
  stickyFooterAcrossDesktopAndMobile: true,
  countOwner: 'consumer',
  wizardStateOwner: 'consumer',
  preserveConsumerSubmit: true,
  detail: {
    kinds: ['app-install', 'ota-push', 'resource-package-push'],
    summaryOrder: 'before-basic-info',
    detailsDestination: 'device-execution',
    activate: 'scroll-and-focus-with-sticky-header-clearance',
    queryEffect: 'none'
  }
}) || !fs.existsSync(path.join(root, contract.taskWorkflow.specification))) {
  errors.push('taskWorkflow: expected summary-first details, focusable execution jump, sticky wizard footer and consumer state');
}
if (!same(contract.detailAndFormPrimitives, {
  components: ['AWDescriptions', 'AWDetailSection', 'AWFormSection', 'AWSummaryGrid'],
  copyableIdentifiers: true,
  sectionHeadingLevel: 2
})) {
  errors.push('detailAndFormPrimitives: expected shared detail/form section and copyable descriptions primitives');
}
if (!same(contract.permissionDrawer, {
  specification: 'docs/components/aw-permission-drawer.md',
  component: 'AWPermissionDrawer',
  maxWidthPx: 520,
  viewportMarginTotalPx: 32,
  readOnlyTreeCanExpand: true,
  scope: 'menu-permissions'
}) || !fs.existsSync(path.join(root, contract.permissionDrawer.specification))) {
  errors.push('permissionDrawer: expected menu-only scope, responsive width and read-only expansion');
}
if (!same(contract.feedback.providerOrder, ['ConfigProvider', 'App']) ||
    contract.feedback.api !== 'App.useApp()' || contract.feedback.staticApiAllowed ||
    contract.feedback.notification.placement !== 'topRight' ||
    contract.feedback.notification.maxCount !== 3 ||
    contract.feedback.failurePresentation?.initialOrRefreshLoad?.toastOnlyAllowed !== false ||
    !same(contract.feedback.failurePresentation?.initialOrRefreshLoad?.persistentInlineComponents, ['Alert', 'Result']) ||
    contract.feedback.failurePresentation?.initialOrRefreshLoad?.retryRequired !== true ||
    contract.feedback.failurePresentation?.singleOperationOnPresentedContent?.messageAllowed !== true) {
  errors.push('feedback: App context, notification, or persistent load-failure contract drifted');
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Consumer contract valid: ' + path.relative(root, contractPath));
