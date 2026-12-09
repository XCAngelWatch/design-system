/* project/i18n/en-US/wizard-page.js */
(function (root) {
  'use strict';
  root.__AW_I18N__.register('en-US', 'wizard-page', {
    "text.001": "Page Blueprints · WizardPage",
    "text.002": "Wizard Page",
    "text.003": "Back and Steps at the top → content in the middle → Previous / Next at the bottom. Back leaves the wizard. Previous only changes the step. Use for OTA pushes, bulk imports, and complex configuration. The flow determines draft saves and exit prompts.",
    "text.004": "WizardPage · OTA Push Wizard",
    "text.005": "Select Devices",
    "text.006": "1,284 devices",
    "text.007": "Select Firmware Package",
    "text.008": "Configure Policy",
    "text.009": "In progress",
    "text.010": "Confirm Submission",
    "text.011": "Not Started",
    "text.012": "Push Policy",
    "text.013": "Push Time",
    "text.014": "Push Now",
    "text.015": "Scheduled Push",
    "text.016": "Rollout Window",
    "text.017": "Run only within this window. Devices not completed before timeout are delayed to the same window on the next day",
    "text.018": "Concurrency Limit",
    "text.019": "devices / simultaneous push",
    "text.020": "Failure Retry",
    "text.021": "Retry automatically 3 times, 5 minutes apart",
    "text.022": "Low Battery Protection",
    "text.023": "Skip when battery is below 30%",
    "text.024": "← Previous",
    "text.025": "Save Draft",
    "text.026": "Cancel",
    "text.027": "Next ->",
    "navigation.back": "Back",
    "sharedWizardContract": "The page supplies the current step and actions to AWWizardSteps and AWWizardFooter; sticky footers remain visible across desktop and mobile so primary actions never fall below short laptop viewports. Each wizard keeps its existing validation, submission, estimation, draft, and exit behavior."
  });
})(typeof window !== 'undefined' ? window : globalThis);
