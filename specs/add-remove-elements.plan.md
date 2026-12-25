# Add/Remove Elements Test Plan

## Application Overview

Test the Add/Remove Elements page at https://the-internet.herokuapp.com/add_remove_elements/. The page starts with an Add Element button; each activation appends a Delete button, and each Delete removes one generated button. Added elements are transient and return to the initial state after page reload. Each scenario starts from a fresh page and performs its own setup.

## Test Scenarios

### 1. Add/Remove Elements

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The page heading "Add/Remove Elements" is visible.
    - expect: The "Add Element" button is visible.
    - expect: No "Delete" buttons are present.

#### 1.2. Add one element

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The "Add Element" button is visible.
  2. Click "Add Element" once.
    - expect: Exactly one "Delete" button is visible.
    - expect: The "Add Element" button remains visible.

#### 1.3. Add multiple elements

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The "Add Element" button is visible.
    - expect: No "Delete" buttons are present.
  2. Click "Add Element" three times.
    - expect: Exactly three "Delete" buttons are visible.
    - expect: The "Add Element" button remains visible.

#### 1.4. Delete one of several elements

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The page is in its initial state with no "Delete" buttons.
  2. Click "Add Element" three times.
    - expect: Exactly three "Delete" buttons are visible.
  3. Click one "Delete" button.
    - expect: Exactly two "Delete" buttons remain.
    - expect: The "Add Element" button remains visible.

#### 1.5. Delete all added elements

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The page is in its initial state with no "Delete" buttons.
  2. Click "Add Element" three times.
    - expect: Exactly three "Delete" buttons are visible.
  3. Click the remaining "Delete" buttons one at a time until none remain.
    - expect: No "Delete" buttons are present.
    - expect: The "Add Element" button remains visible.

#### 1.6. Add again after deleting all elements

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The "Add Element" button is visible.
    - expect: No "Delete" buttons are present.
  2. Click "Add Element" once, then click the resulting "Delete" button.
    - expect: No "Delete" buttons are present.
  3. Click "Add Element" again.
    - expect: Exactly one new "Delete" button is visible.
    - expect: The "Add Element" button remains available.

#### 1.7. Reload clears generated elements

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The page is in its initial state with no "Delete" buttons.
  2. Click "Add Element" twice.
    - expect: Exactly two "Delete" buttons are visible.
  3. Reload the page.
    - expect: The heading and "Add Element" button are visible.
    - expect: No "Delete" buttons remain after reload.

#### 1.8. Repeated add and delete operations

**File:** `e2e/add-remove-elements/add-remove-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    - expect: The "Add Element" button is visible.
    - expect: No "Delete" buttons are present.
  2. Click "Add Element" ten times.
    - expect: Exactly ten "Delete" buttons are visible.
    - expect: The page remains responsive and the "Add Element" button remains available.
  3. Click "Delete" ten times, removing each generated button.
    - expect: No "Delete" buttons are present.
    - expect: The page remains usable and the "Add Element" button remains available.
