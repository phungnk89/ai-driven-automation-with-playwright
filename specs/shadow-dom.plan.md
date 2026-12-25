# Test Scenarios: Shadow DOM Component

**URL:** `https://the-internet.herokuapp.com/shadowdom`
**Component Under Test:** `<my-paragraph>` (Custom Element using Shadow DOM)

## Overview
The `<my-paragraph>` element encapsulates a paragraph style using a Shadow Root and uses a `<slot>` named `my-text` to allow content injection from the Light DOM.

---

## 1. Happy Path Scenarios
*These scenarios verify that the component works as intended under normal conditions.*

| Test ID | Test Case | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **HP-01** | **Heading Verification** | Verify the presence of the main page heading. | `<h1>` element with text "Simple template" is visible. |
| **HP-02** | **Shadow Root Existence** | Verify that the `<my-paragraph>` element has an attached shadow root. | The element has a non-null `shadowRoot` property (mode: 'open'). |
| **HP-03** | **Text Injection (Span)** | Verify that content passed via a `<span>` in a slot is rendered. | The shadow DOM contains a `<p>` with text "Let's have some different text!". |
| **HP-04** | **Text Injection (List)** | Verify that complex HTML (a `<ul>`) passed via a slot is rendered correctly. | The shadow DOM contains a `<p>` containing a `<ul>` with items "Let's have some different text!" and "In a list!". |
| **HP-05** | **CSS Encapsulation (Inward)** | Verify that styles defined inside the Shadow DOM are applied to the slotted content. | The `<p>` inside the shadow DOM has `color: white` and `background-color: #666`. |

## 2. Edge Case Scenarios
*These scenarios test the boundaries and various content types within the slots.*

| Test ID | Test Case | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **EC-01** | **Default Slot Content** | Provide no children to `<my-paragraph>`. | The shadow DOM displays the default text: "My default text". |
| **EC-02** | **Complex Nested HTML** | Provide deeply nested HTML elements in the slot. | The shadow DOM correctly renders the nested structure without breaking the layout. |
| **EC-03** | **Empty Slot Content** | Provide an empty element (e.g., `<span></span>`) in the slot. | The shadow DOM displays the default text "My default text" (or nothing, depending on browser implementation of empty slots). |
| **EC-04** | **Large Content Volume** | Inject a very large block of text into the slot. | The component handles long text without breaking the encapsulation or page layout. |

## 3. Negative & Robustness Scenarios
*These scenarios test the component's resilience and strictness of encapsulation.*

| Test ID | Test Case | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **NS-01** | **CSS Leakage (Outward)** | Attempt to change the style of `p` in the Light DOM. | The styles applied to `p` in the main document do **not** affect the `p` inside the Shadow DOM. |
| **NS-02** | **CSS Leakage (Inward)** | Apply a conflicting style to `p` in the Light DOM. | The shadow DOM `p` retains its encapsulated styles regardless of Light DOM `p` styles. |
| **NS-03** | **Malformed HTML** | Inject unclosed or broken HTML tags into the slot. | The browser handles the recovery gracefully without breaking the Shadow Root structure. |
| **NS-04** | **Shadow Root Mode** | Verify that the shadow root is accessible if set to `mode: 'closed'`. | If the implementation were changed to `closed`, `element.shadowRoot` should return `null`. |

---

## 4. Automation Implementation Notes (Playwright/Selenium)
*Guidance for testers implementing these scenarios.*

- **Selecting Shadow Elements:** Standard selectors (e.g., `page.locator('p')`) might fail if they don't penetrate the Shadow DOM. 
    - In **Playwright**, `locator()` handles shadow DOM piercing automatically for many selectors.
    - In **Selenium**, use `getShadowRoot()` (in supported versions) or execute JavaScript via `driver.execute_script()`.
- **Verifying Slots:** To verify slotted content, it is often most reliable to check the content of the Shadow DOM's internal elements or check the visibility of the elements in the Light DOM that are assigned to the slot.
