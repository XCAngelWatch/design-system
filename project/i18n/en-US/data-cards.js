/* project/i18n/en-US/data-cards.js */
(function (root) {
  'use strict';
  root.__AW_I18N__.register('en-US', 'data-cards', {
    "title": "Business Cards and View Switching",
    "intro": "Switch between table and card views of the same results. Use catalog cards to find and compare packages, and inspection cards to identify devices and their status at a glance.",
    "switch.label": "View mode",
    "switch.table": "Table view",
    "switch.card": "Card view",
    "catalog.title": "Catalog cards",
    "catalog.total": "2 results",
    "catalog.table": "Firmware and resource packages",
    "catalog.firmware": "K1352 system update package",
    "catalog.resource": "P8 terminal resource package",
    "catalog.firmwareBlueprint": "View the firmware blueprint",
    "catalog.detailPattern": "View the detail page pattern",
    "inspection.title": "Inspection cards",
    "inspection.deviceOne": "Front desk terminal",
    "inspection.deviceTwo": "Warehouse spare terminal",
    "inspection.organization": "East China service center",
    "inspection.blueprint": "View the device blueprint",
    "fields.name": "Name",
    "fields.version": "Version",
    "fields.model": "Model",
    "fields.size": "File size",
    "fields.status": "Status",
    "fields.deviceName": "Device name",
    "fields.organization": "Organization",
    "states.published": "Published",
    "states.online": "Online",
    "states.offline": "Offline",
    "rules.title": "Layout and interaction",
    "rules.grid": "Cards follow the result container, with 280px preferred tracks and 16px gaps. Narrow containers use a single column. Cards in each row stretch naturally and align their footers.",
    "rules.status": "Catalog cards show status tags in the footer. Inspection cards can add a 4px top strip when explicit status text is visible.",
    "rules.state": "Switching views preserves filters, sort order, page, page size, and selection with zero data reads. Both views share data and actions, with one pager for the results.",
    "rules.preference": "Each page owns its view preference. Firmware keeps the view URL parameter. The device ledger and resource packages keep separate local preferences."
  });
})(typeof window !== 'undefined' ? window : globalThis);
