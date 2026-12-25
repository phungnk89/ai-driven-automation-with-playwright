# Axe Accessibility Test Plan

## Application Overview

Automated accessibility scans using `@axe-core/playwright` against WCAG 2 A/AA and WCAG 2.1 A/AA rules. The SUT's shared application shell is excluded for two known legacy layout rules (`region` and `page-has-heading-one`) so scans focus on feature content. Account and static pages must have no serious or critical violations, clean static pages must report no violations at all under the scoped rules, and legacy pages with known critical defects are checked to ensure axe still detects the expected rule categories.

## Test Scenarios

### 1. Axe accessibility scans

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Account pages have no serious or critical axe violations

**File:** `e2e/axe-accessibility/axe-accessibility.spec.ts`

**Steps:**
  1. Scan `/login` and `/forgot_password` with the shared axe configuration.
  2. Assert that no violation has serious or critical impact.

#### 1.2. Clean static pages pass axe with shared-shell rules excluded

**File:** `e2e/axe-accessibility/axe-accessibility.spec.ts`

**Steps:**
  1. Navigate to `/status_codes`, `/tables`, `/hovers`, `/javascript_alerts`, `/windows`, `/typos`, and `/redirector`.
  2. Run the shared axe scan and assert the violations list is empty for each page.

#### 1.3. Axe detects known critical defects on legacy pages

**File:** `e2e/axe-accessibility/axe-accessibility.spec.ts`

**Steps:**
  1. Scan `/checkboxes` and assert the `label` rule is reported.
  2. Scan `/broken_images` and assert the `image-alt` rule is reported.
