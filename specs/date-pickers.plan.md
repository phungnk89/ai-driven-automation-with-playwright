# Date & Time Pickers Test Plan

## Application Overview

Test the Date & Time Pickers page at https://the-internet.herokuapp.com/date_pickers. The page has two sections: (1) 'Native inputs', a form with five browser-rendered inputs: Date (type=date, id=date, min=2000-01-01, max=2099-12-31), Time (type=time, id=time), Date and time (type=datetime-local, id=datetime), Month (type=month, id=month) and Week (type=week, id=week). A paragraph #native-result starts as 'No values yet' and is updated on every form 'input' event to list non-empty inputs in DOM order as 'name: value' joined by ', ' (e.g. 'date: 2026-04-15, time: 14:30'). There is no submit button and values are not persisted. (2) 'Calendar widget', a JavaScript-built picker: a read-only text field #widget-date (placeholder YYYY-MM-DD) plus a toggle button #open-calendar (aria-controls=calendar, aria-expanded=false, text 'Open calendar'; when open becomes 'Close calendar' with aria-expanded=true) and a hidden #calendar panel with header #calendar-month (e.g. 'December 2026'), Previous month (#previous-month, aria-label 'Previous month'), Next month (#next-month, aria-label 'Next month'), weekday headers Mo Tu We Th Fr Sa Su, and #calendar-days containing one button per day with data-date='YYYY-MM-DD'. The calendar opens on the current month, or on the month from the ?month=YYYY-MM query parameter (only accepted when it matches /^\d{4}-(0[1-9]|1[0-2])$/; anything else silently falls back to the current month). Clicking a day sets #widget-date to the zero-padded YYYY-MM-DD value (and highlights it with class 'selected' when that month is reopened) and closes the calendar. Month navigation wraps across year boundaries and keeps the calendar open. The widget value does not affect #native-result. The page also has a 'Skip to content' link (#content), a home link '/', and footer links to Elemental Selenium and Sauce Labs. Each scenario assumes a fresh page load; tests must be independent and should derive the current month dynamically (or use deterministic ?month=YYYY-MM URLs) so they remain stable over time. Native browser picker popups (OS/browser chrome) are outside the DOM and are not automated; native inputs are exercised via fill()/keyboard, and dates are asserted through input values, validity state and #native-result text.

## Test Scenarios

### 1. Native date and time inputs

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of native pickers

**File:** `e2e/date-pickers/native-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/date_pickers (baseURL + /date_pickers).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Date & Time Pickers' is visible.
    - expect: Heading level 4 'Native inputs' and heading level 4 'Calendar widget' are visible.
  2. Inspect the five native inputs by label: 'Date', 'Time', 'Date and time', 'Month', 'Week'.
    - expect: All five inputs are visible and enabled.
    - expect: All five inputs have empty values.
    - expect: Date input has type 'date', min '2000-01-01' and max '2099-12-31'.
    - expect: Time input has type 'time', Date and time has type 'datetime-local', Month has type 'month', Week has type 'week'.
  3. Read the text of #native-result.
    - expect: Text is exactly 'No values yet'.
  4. Inspect the Appointment field and #open-calendar button.
    - expect: Appointment field has placeholder 'YYYY-MM-DD', is empty, has type 'text' and is read-only.
    - expect: Open calendar button has aria-expanded='false' and text 'Open calendar'.
    - expect: #calendar is hidden.

#### 1.2. Entering a valid date updates the summary

**File:** `e2e/date-pickers/native-valid-date.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: #native-result shows 'No values yet'.
  2. Fill the Date input (#date) with '2026-04-15'.
    - expect: Date input value is '2026-04-15'.
    - expect: #native-result text becomes 'date: 2026-04-15'.
  3. Verify no navigation or form submission occurs.
    - expect: Page URL remains https://the-internet.herokuapp.com/date_pickers.
    - expect: Summary still shows 'date: 2026-04-15'.

#### 1.3. All five native picker types populate the summary in DOM order

**File:** `e2e/date-pickers/native-all-types.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: All inputs are empty and #native-result shows 'No values yet'.
  2. Fill the Week input (#week) with '2026-W16'.
    - expect: Week input value is '2026-W16'.
    - expect: #native-result shows 'week: 2026-W16'.
  3. Fill the Date input (#date) with '2026-04-15'.
    - expect: #native-result shows 'date: 2026-04-15, week: 2026-W16' (Date listed before Week regardless of entry order).
  4. Fill the Time input (#time) with '14:30'.
    - expect: Time input value is '14:30'.
    - expect: #native-result shows 'date: 2026-04-15, time: 14:30, week: 2026-W16'.
  5. Fill the Date and time input (#datetime) with '2026-04-15T09:45'.
    - expect: Date and time input value is '2026-04-15T09:45'.
    - expect: #native-result shows 'date: 2026-04-15, time: 14:30, datetime: 2026-04-15T09:45, week: 2026-W16'.
  6. Fill the Month input (#month) with '2026-04'.
    - expect: Month input value is '2026-04'.
    - expect: #native-result shows exactly 'date: 2026-04-15, time: 14:30, datetime: 2026-04-15T09:45, month: 2026-04, week: 2026-W16'.

#### 1.4. Updating a value replaces its summary entry

**File:** `e2e/date-pickers/native-update-value.spec.ts`

**Steps:**
  1. Navigate to /date_pickers and fill Date with '2026-04-15'.
    - expect: #native-result shows 'date: 2026-04-15'.
  2. Fill Date with '2027-12-31'.
    - expect: Date input value is '2027-12-31'.
    - expect: #native-result shows 'date: 2027-12-31' (the previous date is replaced, not appended).
  3. Fill Time with '08:05', then change Time to '23:59'.
    - expect: #native-result shows 'date: 2027-12-31, time: 23:59'.

#### 1.5. Clearing fields removes entries and restores the empty message

**File:** `e2e/date-pickers/native-clear-fields.spec.ts`

**Steps:**
  1. Navigate to /date_pickers and fill Date with '2026-04-15' and Time with '14:30'.
    - expect: #native-result shows 'date: 2026-04-15, time: 14:30'.
  2. Clear the Date input (fill with '').
    - expect: Date input value is empty.
    - expect: #native-result shows 'time: 14:30' only.
  3. Clear the Time input (fill with '').
    - expect: Time input value is empty.
    - expect: #native-result shows exactly 'No values yet'.

#### 1.6. Date boundary values at min and max are accepted as valid

**File:** `e2e/date-pickers/native-date-boundaries.spec.ts`

**Steps:**
  1. Navigate to /date_pickers and fill Date with '2000-01-01' (the min attribute).
    - expect: Date input value is '2000-01-01'.
    - expect: Input validity is valid (validity.valid is true, validity.rangeUnderflow is false).
    - expect: #native-result shows 'date: 2000-01-01'.
  2. Fill Date with '2099-12-31' (the max attribute).
    - expect: Date input value is '2099-12-31'.
    - expect: Input validity is valid (validity.valid is true, validity.rangeOverflow is false).
    - expect: #native-result shows 'date: 2099-12-31'.

#### 1.7. Out-of-range dates fail constraint validation

**File:** `e2e/date-pickers/native-date-out-of-range.spec.ts`

**Steps:**
  1. Navigate to /date_pickers and fill Date with '1999-12-31' (one day below min).
    - expect: Date input value is '1999-12-31'.
    - expect: validity.valid is false and validity.rangeUnderflow is true.
    - expect: validationMessage is non-empty (e.g. 'Value must be 01/01/2000 or later.').
    - expect: #native-result still displays 'date: 1999-12-31' because the page mirrors the input value even when invalid.
  2. Fill Date with '2100-01-01' (one day above max).
    - expect: Date input value is '2100-01-01'.
    - expect: validity.valid is false and validity.rangeOverflow is true.
    - expect: #native-result shows 'date: 2100-01-01'.
  3. Fill Date with '2000-01-01'.
    - expect: validity.valid returns to true and #native-result shows 'date: 2000-01-01'.

#### 1.8. Malformed and impossible values are rejected by native inputs

**File:** `e2e/date-pickers/native-invalid-format.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: #native-result shows 'No values yet'.
  2. Attempt to fill #date with '15/04/2026' (non-YYYY-MM-DD format).
    - expect: Date input value remains empty (the browser rejects the malformed value).
    - expect: #native-result remains 'No values yet'.
  3. Attempt to fill #time with '25:00' and #month with '2026-13'.
    - expect: Time and Month input values remain empty.
    - expect: #native-result remains 'No values yet'.
  4. Attempt to fill #date with '2026-02-30' (impossible calendar date).
    - expect: Date input value does not accept an impossible date (stays empty).
    - expect: No invalid entry appears in #native-result.

### 2. Calendar widget

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Opening the calendar shows the current month

**File:** `e2e/date-pickers/widget-open-current-month.spec.ts`

**Steps:**
  1. Navigate to /date_pickers without query parameters.
    - expect: #widget-date is empty with placeholder 'YYYY-MM-DD'.
    - expect: #calendar is hidden, #open-calendar has aria-expanded='false' and text 'Open calendar'.
  2. Click the 'Open calendar' button.
    - expect: #calendar becomes visible.
    - expect: #open-calendar has aria-expanded='true' and text 'Close calendar'.
    - expect: #calendar-month shows the current month and year computed dynamically (format 'MMMM YYYY', e.g. 'December 2026').
    - expect: Weekday header cells are exactly Mo, Tu, We, Th, Fr, Sa, Su.
    - expect: Day buttons count equals the number of days in the current month.
    - expect: First day button has data-date equal to YYYY-MM-01 and last day button equals the last day of the month.
    - expect: No day button has the 'selected' class.

#### 2.2. Valid ?month query parameter renders the requested month with correct weekday alignment

**File:** `e2e/date-pickers/widget-month-query-valid.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2026-04 and click 'Open calendar'.
    - expect: #calendar-month shows 'April 2026'.
    - expect: There are 30 day buttons from '2026-04-01' to '2026-04-30'.
    - expect: April 1, 2026 is a Wednesday, so the first week row has 2 empty leading cells (Monday and Tuesday) before the button for day 1.
  2. Click 'Next month' and then 'Previous month' twice.
    - expect: After 'Next month', heading is 'May 2026' with 31 day buttons.
    - expect: After the first 'Previous month', heading is 'April 2026' with 30 day buttons.
    - expect: After the second 'Previous month', heading is 'March 2026' with 31 day buttons.
    - expect: The calendar remains visible throughout.

#### 2.3. Month navigation crosses year boundaries

**File:** `e2e/date-pickers/widget-month-navigation-year.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2026-12 and open the calendar.
    - expect: Heading shows 'December 2026'.
  2. Click the 'Next month' button (#next-month).
    - expect: Heading shows 'January 2027'.
    - expect: Day buttons run from '2027-01-01' to '2027-01-31'.
    - expect: The calendar stays open and #open-calendar still reads 'Close calendar'.
  3. Navigate to /date_pickers?month=2026-01, open the calendar and click 'Previous month' (#previous-month).
    - expect: Heading shows 'January 2026' before clicking.
    - expect: After clicking, heading shows 'December 2025' with day buttons '2025-12-01' through '2025-12-31'.

#### 2.4. Selecting a day fills the appointment field and closes the calendar

**File:** `e2e/date-pickers/widget-select-day.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2026-02 and open the calendar.
    - expect: Heading shows 'February 2026'.
  2. Click the day button with text '5' (data-date='2026-02-05').
    - expect: #widget-date value becomes '2026-02-05' (zero-padded month and day).
    - expect: #calendar becomes hidden.
    - expect: #open-calendar has aria-expanded='false' and text 'Open calendar'.
    - expect: #native-result remains 'No values yet' (calendar selection does not affect the native inputs summary).
  3. Open the calendar again.
    - expect: Heading still shows 'February 2026' (the viewed month is preserved).
    - expect: The button for '2026-02-05' has class 'selected'; all other day buttons do not.

#### 2.5. Selecting a date after navigating to another month

**File:** `e2e/date-pickers/widget-select-after-navigation.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2026-04 and open the calendar.
    - expect: Heading shows 'April 2026'.
  2. Click 'Next month' twice, then click the day button with data-date='2026-06-15'.
    - expect: Heading shows 'June 2026' before selection.
    - expect: #widget-date value becomes '2026-06-15'.
    - expect: #calendar is hidden and #open-calendar reads 'Open calendar' with aria-expanded='false'.
  3. Reopen the calendar.
    - expect: Heading shows 'June 2026'.
    - expect: Day button '2026-06-15' has class 'selected'.

#### 2.6. Toggle button closes the calendar without changing the value

**File:** `e2e/date-pickers/widget-toggle-close.spec.ts`

**Steps:**
  1. Navigate to /date_pickers and click 'Open calendar'.
    - expect: Calendar is visible and button text is 'Close calendar' with aria-expanded='true'.
  2. Click the toggle button again ('Close calendar').
    - expect: #calendar is hidden.
    - expect: Button text returns to 'Open calendar' and aria-expanded='false'.
    - expect: #widget-date remains empty.
  3. Navigate with ?month=2026-04, open the calendar, click 'Next month' (heading 'May 2026'), close via the toggle, then reopen it.
    - expect: The calendar is hidden after the toggle click.
    - expect: After reopening, heading still shows 'May 2026' and #widget-date is still empty.

#### 2.7. Appointment field is read-only and rejects direct typing

**File:** `e2e/date-pickers/widget-readonly.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: #widget-date has the readonly attribute.
  2. Click #widget-date and type '2026-05-05' with the keyboard.
    - expect: #widget-date value remains empty (typed characters are not accepted).
    - expect: The calendar does not open as a result of typing.
  3. Open the calendar and select '2026-12-24' using the data-date selector (or locate the day dynamically for the current month), then click #widget-date and type '2027-01-01'.
    - expect: #widget-date keeps '2026-12-24' (typing does not overwrite the selected value).

#### 2.8. Calendar widget supports keyboard activation of day buttons

**File:** `e2e/date-pickers/widget-keyboard.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2026-04, focus the 'Open calendar' button and press Enter.
    - expect: #calendar becomes visible and #calendar-month shows 'April 2026'.
  2. Focus the day button for 2026-04-20 and press Enter.
    - expect: #widget-date value becomes '2026-04-20'.
    - expect: #calendar becomes hidden and focus/button label returns to 'Open calendar'.

#### 2.9. February grid handles leap years correctly

**File:** `e2e/date-pickers/widget-leap-year.spec.ts`

**Steps:**
  1. Navigate to /date_pickers?month=2024-02 and open the calendar.
    - expect: Heading shows 'February 2024'.
    - expect: There are 29 day buttons from '2024-02-01' to '2024-02-29'.
  2. Click day '29' (data-date='2024-02-29').
    - expect: #widget-date value becomes '2024-02-29'.
  3. Navigate to /date_pickers?month=2023-02 and open the calendar.
    - expect: Heading shows 'February 2023'.
    - expect: There are 28 day buttons from '2023-02-01' to '2023-02-28'; no '2023-02-29' button exists.

#### 2.10. Invalid ?month query parameters fall back to the current month

**File:** `e2e/date-pickers/widget-month-query-invalid.spec.ts`

**Steps:**
  1. Compute the current month label dynamically, e.g. using new Date() and Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).
    - expect: Expected label is available for comparison (e.g. 'December 2026' on 2026-12-17).
  2. For each value in ['2026-13', '2026-00', 'abc', '2026-1', '2026-04-01'], navigate to /date_pickers?month=<value> and click 'Open calendar'.
    - expect: For each value, #calendar-month equals the dynamically computed current month label.
    - expect: The calendar renders a valid day grid for the current month (day buttons count equals days in the current month).

### 3. Page behavior and navigation

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Reloading the page resets all picker state

**File:** `e2e/date-pickers/page-reload-reset.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: All native inputs are empty and #native-result shows 'No values yet'.
  2. Fill #date with '2026-04-15', fill #time with '14:30', then open the calendar and select a day in the current month.
    - expect: #native-result shows 'date: 2026-04-15, time: 14:30'.
    - expect: #widget-date contains the selected YYYY-MM-DD value and the calendar is closed.
  3. Reload the page (page.reload()).
    - expect: All native inputs are empty.
    - expect: #native-result shows 'No values yet'.
    - expect: #widget-date is empty.
    - expect: #calendar is hidden and #open-calendar reads 'Open calendar' with aria-expanded='false'.

#### 3.2. Header and footer links navigate correctly

**File:** `e2e/date-pickers/page-navigation-links.spec.ts`

**Steps:**
  1. Navigate to /date_pickers.
    - expect: 'Skip to content' link targets '#content'.
    - expect: Header link 'The Internet: home' points to '/'.
    - expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Click the header home link ('The Internet: home') and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: A list of available examples (including a 'Date & Time Pickers' link pointing to /date_pickers) is visible.
  3. Go back to the previous page.
    - expect: Page returns to /date_pickers with heading 'Date & Time Pickers'.
