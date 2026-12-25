# Visual Differences Test Plan

## Application Overview

Test the Visual Differences page at https://the-internet.herokuapp.com/visual_diff. The page is server-rendered (no page-specific JavaScript) and has page title "The Internet", heading level 3 "Visual Differences", a description paragraph stating that without parameters the card is the baseline, each parameter turns on one small change, and changes are drawn by the server so the same URL always looks the same, followed by a variant list `#variants` and a newsletter card `#card`, then a status line `#active-changes`. `#variants` is a `ul` of six links: "Baseline" -> `/visual_diff` (no code hint); "Button moved 10px" -> `/visual_diff?shift=10` (hint `?shift=0..50`); "Button colour changed" -> `/visual_diff?color=red` (hint `?color=green|red|blue`); "Larger text" -> `/visual_diff?font=large` (hint `?font=large`); "Logo missing" -> `/visual_diff?hide_logo=true` (hint `?hide_logo=true`); "Typo in the heading" -> `/visual_diff?typo=true` (hint `?typo=true`). The card contains `img#card-logo` (src `/img/avatar-blank.jpg`, alt "Logo", 64x64, display block), `h4#card-title` ("Sign up for our newsletter"), `p#card-text` ("One email a month with new examples. No spam."), `label[for="card-email"]` ("Email"), `input#card-email` (type email) and `button#card-button.button` (type "button", text "Subscribe", inline style `background-color: #043423; border-color: #043423; left: 0px;`). Baseline computed values at 1280x720: card width 352px (CSS `#card { width: 22em; border: 1px solid #c8c8be; border-radius: 1rem; padding: 1.5em; background: white; }`), button background rgb(4, 52, 35) (#043423) and text rgb(240, 240, 236), button text colour unchanged by variants, title font-size 23px / weight 600, paragraph font-size 16px, button's left edge 25px from the card's left edge. `#active-changes` starts as "Changes: none". Verified parameter behavior (all responses HTTP 200): `shift=N` accepts integers 1..50 and applies inline `left: Npx` plus "Changes: shift Npx" (N=1 -> left 1px, button left edge 26px from card; N=10 -> left 10px, edge 35px; N=25 -> left 25px, edge 50px; N=50 -> left 50px, edge 75px); values above 50 are clamped to 50 (`shift=51` and `shift=100` -> "Changes: shift 50px", left 50px); `shift=0`, negative (`-5`), non-numeric (`abc`) or empty are ignored -> "Changes: none", left 0px; decimal `10.5` and leading-zero `010` yield shift 10px, `1e1` yields shift 1px. `color=red` -> inline `#961001`, computed rgb(150, 16, 1), "Changes: color red"; `color=blue` -> inline `#334bc3`, computed rgb(51, 75, 195), "Changes: color blue"; `color=green` produces the same colour as the baseline `#043423` and reports "Changes: none" (green is already the baseline); invalid values (`purple`, uppercase `RED`/`Red`, `#ff0000`, empty) report "Changes: none" and keep baseline colour. `font=large` sets inline `style="font-size: 1.15em;"` on `#card`, yielding title 26.45px, paragraph 18.4px, card width ~404.8px and "Changes: large font"; other values (`small`, uppercase `LARGE`, `huge`, `true`, empty) are ignored -> "Changes: none" and baseline sizes. `hide_logo=true` keeps `img#card-logo` in the DOM but adds inline `style="visibility: hidden;"` and reports "Changes: logo hidden"; other values (`false`, `1`, `yes`, `TRUE`) leave the logo visible with "Changes: none". `typo=true` changes `#card-title` text to "Sign up for our newsleter" (missing the "t" in "newsletter") and reports "Changes: typo"; other values (`false`, `1`, `yes`, `TRUE`) keep the baseline headline and "Changes: none". Unknown parameters (e.g. `unknown=1`) are ignored -> "Changes: none". Multiple valid parameters combine and are always listed in the fixed order shift, colour, font, logo, typo regardless of query-string order: `?shift=10&color=red` and `?color=red&shift=10` both give "Changes: shift 10px, color red"; `?hide_logo=true&typo=true&font=large&color=blue&shift=50` gives "Changes: shift 50px, color blue, large font, logo hidden, typo"; invalid parameters in a combination are simply omitted (`?shift=abc&color=red` -> "Changes: color red"; `?shift=51&typo=true&color=purple` -> "Changes: shift 50px, typo"). Duplicate parameters use the last occurrence (`?shift=10&shift=20` -> "Changes: shift 20px", left 20px; `?color=red&color=blue` -> "Changes: color blue"). Clicking any variant link performs a normal GET navigation and updates URL, card and `#active-changes`. The email input is editable, but the Subscribe button is `type="button"` with no handler: clicking it does not submit a form, navigate, or change the URL, and typed email text remains in the field (and resets on reload). The same URL renders identical card markup and identical screenshot bytes on repeated loads (observed identical md5 for `#card` screenshots). Every page has "Skip to content" (#content), a home link "/" and footer links Elemental Selenium and Sauce Labs. Each scenario starts from a fresh navigation; baseline-vs-variant geometry comparisons can load the baseline and the variant URL in the same scenario.

## Test Scenarios

### 1. Variant controls and single-change variants

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Baseline page state and controls

**File:** `e2e/visual-diff/initial-baseline.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff (no query parameters).
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Visual Differences" is visible.
    - expect: The description paragraph mentions the baseline, that each parameter turns on one change, and that the same URL always looks the same.
  2. Inspect the variant list `#variants`.
    - expect: It has exactly 6 links in order: "Baseline" (/visual_diff), "Button moved 10px" (/visual_diff?shift=10, code hint "?shift=0..50"), "Button colour changed" (/visual_diff?color=red, code hint "?color=green|red|blue"), "Larger text" (/visual_diff?font=large, code hint "?font=large"), "Logo missing" (/visual_diff?hide_logo=true, code hint "?hide_logo=true"), "Typo in the heading" (/visual_diff?typo=true, code hint "?typo=true").
  3. Inspect the baseline card `#card`.
    - expect: `#card-logo` is visible with src "/img/avatar-blank.jpg", alt "Logo" and rendered size 64x64.
    - expect: `#card-title` is an H4 with text "Sign up for our newsletter" and computed font-size 23px.
    - expect: `#card-text` has text "One email a month with new examples. No spam." and computed font-size 16px.
    - expect: Label "Email" is associated with `#card-email`, which has type "email" and is empty and editable.
    - expect: `#card-button` is a button with type "button" and text "Subscribe", inline style background-color "#043423", border-color "#043423" and left "0px"; computed background rgb(4, 52, 35), color rgb(240, 240, 236), computed left "0px".
    - expect: The card's computed width is 352px and the button's left edge is 25px from the card's left edge.
    - expect: `#active-changes` text is exactly "Changes: none".

#### 1.2. Shift variant moves the button horizontally by the requested pixels

**File:** `e2e/visual-diff/shift-variant.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff and record the button's left offset relative to `#card` (25px) and card width (352px).
    - expect: `#active-changes` text is "Changes: none" and button inline left is "0px".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10.
    - expect: `#active-changes` text is "Changes: shift 10px".
    - expect: `#card-button` inline style left is "10px" and computed left is "10px".
    - expect: The button's left edge is 35px from the card's left edge (10px further right than baseline).
    - expect: The button's computed background is still rgb(4, 52, 35), card width is still 352px, title is "Sign up for our newsletter" and the logo is visible (only the shift changed).

#### 1.3. Shift boundaries, clamping, and invalid values

**File:** `e2e/visual-diff/shift-boundaries.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=1.
    - expect: `#active-changes` text is "Changes: shift 1px" and `#card-button` left is "1px".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=50.
    - expect: `#active-changes` text is "Changes: shift 50px" and `#card-button` left is "50px" (button left edge 75px from card edge).
  3. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51 and then https://the-internet.herokuapp.com/visual_diff?shift=100.
    - expect: For both values, `#active-changes` text is "Changes: shift 50px" and `#card-button` inline left is "50px" (values above 50 are clamped).
  4. For each value in ["0", "-5", "abc", ""], navigate to `https://the-internet.herokuapp.com/visual_diff?shift=<value>`.
    - expect: For each, `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
  5. Navigate to `?shift=10.5`, `?shift=010` and `?shift=1e1`.
    - expect: `?shift=10.5` and `?shift=010` report "Changes: shift 10px" with left "10px".
    - expect: `?shift=1e1` reports "Changes: shift 1px" with left "1px".

#### 1.4. Colour variants including green baseline edge case

**File:** `e2e/visual-diff/colour-variants.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff?color=red.
    - expect: `#active-changes` text is "Changes: color red".
    - expect: `#card-button` inline style background-color and border-color are "#961001"; computed background-color is rgb(150, 16, 1).
    - expect: Button text colour remains rgb(240, 240, 236) and inline left remains "0px".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?color=blue.
    - expect: `#active-changes` text is "Changes: color blue".
    - expect: `#card-button` inline background-color and border-color are "#334bc3"; computed background-color is rgb(51, 75, 195).
  3. Navigate to https://the-internet.herokuapp.com/visual_diff?color=green.
    - expect: `#active-changes` text is "Changes: none" (green is the baseline button colour).
    - expect: Computed background-color is rgb(4, 52, 35) with inline background-color "#043423", identical to baseline.
  4. For each value in ["purple", "RED", "Red", "#ff0000", ""], navigate to `https://the-internet.herokuapp.com/visual_diff?color=<value>`.
    - expect: For each invalid value, `#active-changes` text is "Changes: none" and computed background-color remains rgb(4, 52, 35).

#### 1.5. Larger text variant and invalid font values

**File:** `e2e/visual-diff/font-large.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff and record baseline title font-size (23px), paragraph font-size (16px) and card width (352px).
    - expect: `#active-changes` text is "Changes: none".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?font=large.
    - expect: `#active-changes` text is "Changes: large font".
    - expect: `#card` has inline style font-size "1.15em".
    - expect: `#card-title` computed font-size is 26.45px and `#card-text` computed font-size is 18.4px.
    - expect: The card's computed width is larger than baseline (~404.8px vs 352px).
    - expect: Button colour remains rgb(4, 52, 35) and left remains "0px".
  3. For each value in ["small", "LARGE", "huge", "true", ""], navigate to `https://the-internet.herokuapp.com/visual_diff?font=<value>`.
    - expect: For each, `#active-changes` text is "Changes: none".
    - expect: Title font-size is 23px, paragraph font-size is 16px, card width is 352px and `#card` has no inline font-size.

#### 1.6. Logo hidden variant and invalid values

**File:** `e2e/visual-diff/logo-hidden.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff.
    - expect: `#card-logo` is visible and `#active-changes` text is "Changes: none".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true.
    - expect: `#active-changes` text is "Changes: logo hidden".
    - expect: `#card-logo` is still present in the DOM (count 1) but has inline style visibility "hidden" and is not visible.
    - expect: `#card-title`, `#card-text`, `#card-email` and `#card-button` remain visible and unchanged.
  3. For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?hide_logo=<value>`.
    - expect: For each, `#active-changes` text is "Changes: none" and `#card-logo` is visible with no inline visibility hidden style.

#### 1.7. Typo in heading variant and invalid values

**File:** `e2e/visual-diff/typo-heading.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff.
    - expect: `#card-title` text is "Sign up for our newsletter".
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?typo=true.
    - expect: `#active-changes` text is "Changes: typo".
    - expect: `#card-title` (still an H4) text is "Sign up for our newsleter" (missing the "t" in "newsletter").
    - expect: Page heading level 3 remains "Visual Differences" (only the card heading is affected).
    - expect: `#card-text` remains "One email a month with new examples. No spam.".
  3. For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?typo=<value>`.
    - expect: For each, `#active-changes` text is "Changes: none" and `#card-title` text is "Sign up for our newsletter".

### 2. Combinations, navigation, and determinism

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Multiple parameters combine and are reported in fixed order

**File:** `e2e/visual-diff/combined-parameters.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red.
    - expect: `#active-changes` text is "Changes: shift 10px, color red".
    - expect: `#card-button` inline left is "10px" and computed background is rgb(150, 16, 1).
  2. Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&shift=10 (reversed query order).
    - expect: `#active-changes` text is still "Changes: shift 10px, color red" (fixed canonical order: shift, color, font, logo, typo).
  3. Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true&typo=true&font=large&color=blue&shift=50.
    - expect: `#active-changes` text is "Changes: shift 50px, color blue, large font, logo hidden, typo".
    - expect: `#card` inline font-size is "1.15em"; `#card-title` text is "Sign up for our newsleter"; `#card-logo` is hidden; `#card-button` background is rgb(51, 75, 195) and left is "50px".
  4. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=abc&color=red.
    - expect: `#active-changes` text is "Changes: color red" with button left "0px" and background rgb(150, 16, 1).
  5. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51&typo=true&color=purple.
    - expect: `#active-changes` text is "Changes: shift 50px, typo" with button left "50px", background rgb(4, 52, 35) and title "Sign up for our newsleter".
  6. Navigate to https://the-internet.herokuapp.com/visual_diff?unknown=1.
    - expect: `#active-changes` text is "Changes: none" and the card matches baseline.

#### 2.2. Variant links navigate and re-render the card

**File:** `e2e/visual-diff/variant-link-navigation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff.
    - expect: `#active-changes` text is "Changes: none".
  2. Click the "Button moved 10px" link in `#variants` and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/visual_diff?shift=10.
    - expect: `#active-changes` text is "Changes: shift 10px" and `#card-button` inline left is "10px".
  3. Click the "Baseline" link in `#variants` and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/visual_diff.
    - expect: `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
  4. Click the "Logo missing" link and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/visual_diff?hide_logo=true.
    - expect: `#active-changes` text is "Changes: logo hidden" and `#card-logo` is hidden.
  5. Click the "Typo in the heading" link and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/visual_diff?typo=true.
    - expect: `#active-changes` text is "Changes: typo" and `#card-title` text is "Sign up for our newsleter".

#### 2.3. Same URL renders identically; duplicate parameters use the last value; card controls are inert

**File:** `e2e/visual-diff/determinism-and-inert-controls.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red and capture `#card` innerHTML and `#active-changes` text.
    - expect: Captured text is "Changes: shift 10px, color red".
  2. Reload the same URL and compare.
    - expect: `#card` innerHTML is identical to the captured markup.
    - expect: `#active-changes` text is still "Changes: shift 10px, color red".
    - expect: Computed button left is "10px" and background is rgb(150, 16, 1).
  3. Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&shift=20.
    - expect: `#active-changes` text is "Changes: shift 20px" and button left is "20px" (last duplicate wins).
  4. Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&color=blue.
    - expect: `#active-changes` text is "Changes: color blue" and button background is rgb(51, 75, 195) (last duplicate wins).
  5. Navigate to https://the-internet.herokuapp.com/visual_diff, fill `#card-email` with "test@example.com" and click `#card-button` ("Subscribe").
    - expect: URL remains https://the-internet.herokuapp.com/visual_diff (no navigation or form submission).
    - expect: `#card-email` still has value "test@example.com".
    - expect: No `#flash` message appears.
  6. Reload the page.
    - expect: `#card-email` value is empty again (nothing is persisted).
