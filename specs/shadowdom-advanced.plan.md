# Advanced Shadow DOM Test Plan

## Application Overview

Test https://the-internet.herokuapp.com/shadowdom_advanced. The page title is 'The Internet'; the content has an H3 'Advanced Shadow DOM' and four H4 sections. Nested open shadow roots: outer-card#outer-card has an open shadow root containing a bordered div with p 'Outer shadow root' and inner-card#inner-card, whose own open shadow root contains p 'Inner shadow root' and button#inner-button 'Click me'. Clicking that button sets p#nested-result to 'You clicked the button in the inner shadow root'; it starts as 'The button has not been clicked'. document.querySelector('#inner-button') is null because the button lives in a shadow tree, but Playwright locators pierce both open roots. Closed shadow root: closed-card#closed-card attaches a closed shadow root containing p#closed-text 'This text is in a closed shadow root' and input#closed-input with placeholder 'Closed input'. For page scripts and Playwright the host's shadowRoot is null, the host innerHTML and textContent are empty, and the inner nodes are absent from the document, from locators and from the accessibility snapshot; WebDriver can reach closed roots but Playwright cannot. Slots: slot-card#slot-card has an open root with three named slots. The title slot has fallback 'Default title' and receives the light-DOM span[slot=title] 'Title from the light DOM'; the body slot has fallback 'Default body' and receives span[slot=body] 'Body from the light DOM'; the footer slot has no assigned node and renders its fallback 'Default footer (nothing is slotted here)'. Form-associated custom element: form#rating-form has novalidate, label[for=name] 'Name', input#name, a 'Rating' paragraph, star-rating#rating with name 'rating' and a submit button; p#form-result starts empty. star-rating is form-associated (static formAssociated true, attachInternals) with an open root of five buttons #star-1 to #star-5 whose aria-labels are '1 star', '2 stars', '3 stars', '4 stars' and '5 stars' and whose glyphs are hollow stars. Its rate(n) method sets value to String(n) or '', calls internals.setFormValue, sets validity valueMissing with message 'Pick a rating' when nothing is selected, and fills the first n stars. Initially value is '', the control is invalid and all five glyphs are hollow. Clicking the 3-star button sets value '3', makes the control valid and fills three glyphs; FormData then contains rating '3'. Clicking 5 stars sets '5'; clicking 3 again sets '3' (there is no toggle-off). The buttons are native buttons, so Enter and Space activate a focused star. The submit handler prevents default navigation: when the rating is invalid it writes 'Error: Pick a rating' to #form-result, otherwise it writes 'Submitted name: <name>, rating: <rating>' (an empty name is allowed). Calling form.reset() clears the name and the rating (formResetCallback), restores the invalid state and hollow stars, but leaves the last #form-result text. Reload resets all shadow DOM and form state. The trailing-slash URL /shadowdom_advanced/ returns HTTP 404. Shared chrome is the skip link, home link and footer.

## Test Scenarios

### 1. Nested open shadow roots

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and shadow host inventory

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced.
    - expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/shadowdom_advanced.
    - expect: The content has an H3 'Advanced Shadow DOM' and four H4 headings: 'Nested open shadow roots', 'Closed shadow root', 'Slots' and 'Form-associated custom element'.
    - expect: There are no iframes on the page.
  2. Inspect the custom element hosts.
    - expect: outer-card#outer-card has an open shadow root.
    - expect: closed-card#closed-card has no accessible shadow root (shadowRoot is null).
    - expect: slot-card#slot-card has an open shadow root.
    - expect: star-rating#rating has an open shadow root.
    - expect: #nested-result reads 'The button has not been clicked'.
  3. Inspect the form controls.
    - expect: #rating-form exists with the novalidate attribute.
    - expect: label[for=name] has text 'Name' and input#name is empty.
    - expect: star-rating#rating has name 'rating' and value ''.
    - expect: The submit button has text 'Submit' and #form-result is empty.

#### 1.2. Clicking the nested inner shadow button updates the result

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and click the 'Click me' button in the inner shadow root.
    - expect: #nested-result text becomes 'You clicked the button in the inner shadow root'.
    - expect: The button text remains 'Click me'.
    - expect: document.querySelector('#inner-button') is still null at the document level, proving the button lives in a shadow tree.
  2. Traverse both open shadow roots explicitly.
    - expect: document.getElementById('outer-card').shadowRoot is non-null.
    - expect: outer-card.shadowRoot.querySelector('inner-card').shadowRoot.querySelector('#inner-button') is the clicked button.
    - expect: The outer shadow root text contains 'Outer shadow root' and the inner root text contains 'Inner shadow root'.

### 2. Closed shadow root

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Closed shadow root is inaccessible

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and inspect closed-card#closed-card.
    - expect: closed-card.shadowRoot is null.
    - expect: The host innerHTML and textContent are empty.
    - expect: The host element is attached to the DOM (document.getElementById('closed-card') returns it).
  2. Try to reach the closed root content from the document and with Playwright locators.
    - expect: document.querySelector('#closed-text') and document.querySelector('#closed-input') both return null.
    - expect: getByPlaceholder('Closed input') matches 0 elements.
    - expect: The text 'This text is in a closed shadow root' is not visible anywhere on the page or in the accessibility snapshot.

### 3. Slots

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Slots render light DOM content and fallback content

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and inspect the slot-card shadow root.
    - expect: The shadow root contains exactly three slot elements with names 'title', 'body' and 'footer'.
    - expect: The title slot has one assigned node with text 'Title from the light DOM' and fallback 'Default title'.
    - expect: The body slot has one assigned node with text 'Body from the light DOM' and fallback 'Default body'.
    - expect: The footer slot has no assigned nodes and fallback 'Default footer (nothing is slotted here)'.
  2. Read the rendered text of the slot card.
    - expect: The rendered card shows 'Title from the light DOM', 'Body from the light DOM' and 'Default footer (nothing is slotted here)'.
    - expect: The light-DOM spans with slot='title' and slot='body' are still present as children of slot-card.
    - expect: No 'Default title' or 'Default body' fallback text is visible.

### 4. Form-associated star rating

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Initial rating state and empty submit error

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and inspect star-rating#rating.
    - expect: The rating value is '' and internals.checkValidity() is false.
    - expect: The validation message is 'Pick a rating'.
    - expect: The shadow root has exactly five buttons with aria-labels '1 star', '2 stars', '3 stars', '4 stars' and '5 stars'.
    - expect: All five buttons show the hollow star glyph and none shows a filled star.
    - expect: new FormData(#rating-form) contains name '' and rating ''.
  2. Click Submit without choosing a rating.
    - expect: #form-result text becomes 'Error: Pick a rating'.
    - expect: The URL stays /shadowdom_advanced and no navigation occurs.
    - expect: The rating value is still '' and the form control is still invalid.

#### 4.2. Selecting and changing a rating updates value, stars, and FormData

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and click the '3 stars' button.
    - expect: The rating value becomes '3'.
    - expect: internals.checkValidity() becomes true and the validation message is empty.
    - expect: The first three buttons show filled stars and the last two show hollow stars.
    - expect: FormData rating is '3'.
  2. Click the '5 stars' button.
    - expect: The rating value becomes '5'.
    - expect: All five buttons show filled stars.
    - expect: FormData rating is '5'.
  3. Click the '3 stars' button again.
    - expect: The rating value becomes '3' (clicking the current rating does not clear it).
    - expect: The first three stars are filled and the last two are hollow.
    - expect: FormData rating is '3'.

#### 4.3. Valid submit reports name and rating, including an empty name

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced, type 'Ada' into the Name field, click '3 stars' and click Submit.
    - expect: #form-result text becomes 'Submitted name: Ada, rating: 3'.
    - expect: The URL stays /shadowdom_advanced and no navigation occurs.
    - expect: The name input still contains 'Ada' and the rating is still '3'.
  2. Clear the Name field, click '2 stars' and click Submit again.
    - expect: #form-result text becomes 'Submitted name: , rating: 2' (an empty name is accepted).
    - expect: The rating value is '2' and two stars are filled.
    - expect: No validation error is shown.

#### 4.4. Keyboard activation selects a rating

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced and focus the '4 stars' button with getByRole('button', { name: '4 stars' }).focus().
    - expect: The '4 stars' button has focus inside the shadow root.
    - expect: The rating value is still ''.
  2. Press Enter.
    - expect: The rating value becomes '4'.
    - expect: The first four stars are filled and the fifth is hollow.
    - expect: FormData rating is '4'.
  3. Focus the '2 stars' button and press Space.
    - expect: The rating value becomes '2'.
    - expect: The first two stars are filled and the last three are hollow.

#### 4.5. Form reset clears rating and name

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced, type 'Ada', select '4 stars', click Submit and then call form.reset().
    - expect: Before reset, #form-result is 'Submitted name: Ada, rating: 4'.
    - expect: After reset, the name input is empty.
    - expect: After reset, the rating value is '' and internals.checkValidity() is false with message 'Pick a rating'.
    - expect: All five stars are hollow again.
    - expect: #form-result keeps the previous 'Submitted name: Ada, rating: 4' text (reset does not clear it).
  2. Click Submit after the reset.
    - expect: #form-result becomes 'Error: Pick a rating'.
    - expect: No navigation occurs.

#### 4.6. Reload resets shadow DOM and form state

**File:** `e2e/shadowdom-advanced/shadowdom-advanced.spec.ts`

**Steps:**
  1. Navigate to /shadowdom_advanced, click the inner shadow button, select '3 stars', type 'Ada' and submit.
    - expect: #nested-result shows the clicked message and #form-result shows 'Submitted name: Ada, rating: 3'.
  2. Reload the page.
    - expect: #nested-result is back to 'The button has not been clicked'.
    - expect: The rating value is '', all stars are hollow and #form-result is empty.
    - expect: The name input is empty.
    - expect: closed-card.shadowRoot is still null and outer-card.shadowRoot is still open.
