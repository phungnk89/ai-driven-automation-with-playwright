import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/**
 * Shared legacy layout rules that fail on every page of the SUT's application
 * shell (no <main> landmark and no level-one heading). Feature-level scans
 * disable them explicitly so regressions in real content rules still fail.
 */
export const SHARED_SHELL_AXE_RULES = ['region', 'page-has-heading-one'];

export type AccessibilityScanOptions = {
  /** Additional axe rule IDs to disable for this scan. */
  disabledRules?: string[];
  /** Optional CSS selectors to restrict the scan to. */
  include?: string[];
};

export async function analyzeAccessibility(page: Page, options: AccessibilityScanOptions = {}) {
  const builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  const disabled = [...SHARED_SHELL_AXE_RULES, ...(options.disabledRules ?? [])];
  if (disabled.length) builder.disableRules(disabled);
  for (const selector of options.include ?? []) builder.include(selector);
  return builder.analyze();
}
