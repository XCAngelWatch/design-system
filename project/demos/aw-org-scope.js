/* Local example of the organization and scope selection flow. */
(function (global) {
  'use strict';

  function mount(slot) {
    slot.querySelectorAll('[data-org-scope-demo]').forEach(mountDemo);
  }

  function mountDemo(demo) {
    var trigger = demo.querySelector('[data-org-scope-trigger]');
    var summary = demo.querySelector('[data-org-scope-summary]');
    var summaryMode = demo.querySelector('[data-org-scope-summary-mode]');
    var search = demo.querySelector('[data-org-scope-search]');
    var orgs = Array.from(demo.querySelectorAll('[data-org-scope-org]'));
    var modes = Array.from(demo.querySelectorAll('[data-org-scope-mode]'));
    var empty = demo.querySelector('[data-org-scope-empty]');
    var selectedOrg = orgs[0];
    var selectedMode = modes[0];

    function update() {
      var all = selectedOrg === orgs[0];
      if (summary) {
        summary.textContent = selectedOrg.textContent;
        summaryMode.textContent = all ? '' : selectedMode.textContent;
      }
      orgs.forEach(function (option) {
        if (option === selectedOrg) option.setAttribute('aria-current', 'true');
        else option.removeAttribute('aria-current');
      });
      modes.forEach(function (option) {
        option.disabled = all;
        option.setAttribute('aria-pressed', String(option === selectedMode));
      });
    }

    function filter() {
      var keyword = search.value.trim().toLowerCase();
      var matches = orgs.slice(1).filter(function (option) {
        return option.textContent.toLowerCase().includes(keyword);
      });
      var parents = matches.map(function (option) { return option.dataset.orgScopeChild; });
      orgs.slice(1).forEach(function (option) {
        option.hidden = !matches.includes(option) && !parents.includes(option.dataset.orgScopeOrg);
      });
      empty.hidden = matches.length > 0;
    }

    function close() {
      demo.open = false;
      trigger.focus({ preventScroll: true });
    }

    demo.addEventListener('click', function (event) {
      var option = event.target.closest('[data-org-scope-org], [data-org-scope-mode]');
      if (!option || option.disabled) return;
      event.stopPropagation();
      if (option.hasAttribute('data-org-scope-org')) selectedOrg = option;
      else selectedMode = option;
      update();
      if (trigger) close();
    });

    demo.addEventListener('toggle', function () {
      if (demo.open) search.focus({ preventScroll: true });
      else {
        search.value = '';
        filter();
      }
    });
    demo.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && demo.open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    });
    search.addEventListener('input', filter);
  }

  global.AWOrgScopeDemo = { mount: mount };
})(window);
