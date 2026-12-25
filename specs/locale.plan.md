# Locale & Time Zone Test Plan

## Application Overview

Test the Locale & Time Zone page at https://the-internet.herokuapp.com/locale. The page contains `<h3>Locale & Time Zone</h3>`, an explanatory paragraph, a 'From the server' section and a 'From the browser' section. Server-side behavior: the greeting in `#greeting` (which also carries a `lang` attribute) and the language code in `#server-language` followed by a native-language name are selected from the browser's `Accept-Language` header, supporting English (`en`), Spanish (`es`), German (`de`), French (`fr`) and Japanese (`ja`). A `?lang=` query parameter overrides the header. Below the greeting is a summary 'Language: <span id="server-language">xx</span> (Name)' and a list of five `.language-link` anchors pointing to `/locale?lang=en|es|de|fr|ja`. The response status is 200 and includes `Vary: Accept-Language`.

Live-verified server-side values:
- `?lang=en`: greeting 'Hello!', `#greeting[lang="en"]`, server-language `en`, suffix `(English)`.
- `?lang=es`: greeting '¡Hola!', `lang="es"`, server-language `es`, suffix `(Español)`.
- `?lang=de`: greeting 'Hallo!', `lang="de"`, server-language `de`, suffix `(Deutsch)`.
- `?lang=fr`: greeting 'Bonjour !' (space before exclamation mark), `lang="fr"`, server-language `fr`, suffix `(Français)`.
- `?lang=ja`: greeting 'こんにちは！', `lang="ja"`, server-language `ja`, suffix `(日本語)`.
- The document root `<html lang="en">` stays 'en' even when the greeting language changes.
- Unsupported/malformed values fall back to `Accept-Language`: with an en-US context, `?lang=zz`, `?lang=EN` (uppercase), `?lang=es-MX` (region-qualified), `?lang=` (empty), `?foo=bar` and no query all produce 'Hello!' / `en`. With a de-DE context, `?lang=zz` falls back to German 'Hallo!' / `de`. Repeated query params: `?lang=es&lang=fr` produced French 'Bonjour !' / `fr` (last value wins).
- Raw `Accept-Language` negotiation verified via curl (API-only guidance, not directly reproducible by setting browser navigation headers in Playwright while a context locale is set): highest-q supported language wins. Observed: `de-DE,de;q=0.9,en;q=0.8` -> de 'Hallo!'; `fr-CA,fr;q=0.9,en;q=0.5` -> fr 'Bonjour !'; `ja;q=0.9,en;q=0.1` -> ja 'こんにちは！'; `es;q=0.1,de;q=0.9` -> de 'Hallo!'; `de;q=0.5,fr;q=0.9` -> fr 'Bonjour !'; `es-ES,es;q=0.9` -> es '¡Hola!'; `zz-ZZ`, `*`, empty header -> en 'Hello!'.

Browser-side behavior: a fixed instant `2026-04-15T12:00:00Z` (`new Date(Date.UTC(2026, 3, 15, 12, 0, 0))`) is formatted with `navigator.language` using `Intl.DateTimeFormat(language, { dateStyle: 'full', timeStyle: 'short' })`. `#browser-language` shows `navigator.language`, `#browser-timezone` shows `Intl.DateTimeFormat().resolvedOptions().timeZone`, `#formatted-date` shows the formatted date in the browser's time zone, `#formatted-number` formats `1234567.891` with `Intl.NumberFormat(language)`, and `#formatted-price` formats `1234.5` as EUR currency (`style: 'currency', currency: 'EUR'`). These cells live in `table#browser-locale`.

Live-verified context matrix (locale / timezoneId -> greeting, server-language, browser-language, browser-timezone, formatted-date, formatted-number, formatted-price):
- `en-US` / `UTC`: 'Hello!', `en`, `en-US`, `UTC`, 'Wednesday, April 15, 2026 at 12:00 PM', '1,234,567.891', '€1,234.50'.
- `en-US` / `America/New_York`: 'Hello!', `en`, date 'Wednesday, April 15, 2026 at 8:00 AM', number/price same as en-US.
- `en-GB` / `Europe/London`: 'Hello!', `en`, `en-GB`, `Europe/London`, date 'Wednesday, 15 April 2026 at 13:00', number '1,234,567.891', price '€1,234.50'.
- `es-ES` / `Europe/Madrid`: '¡Hola!', `es`, `es-ES`, `Europe/Madrid`, date 'miércoles, 15 de abril de 2026, 14:00', number '1.234.567,891', price '1234,50 €' (non-breaking space before €).
- `de-DE` / `Europe/Berlin`: 'Hallo!', `de`, `de-DE`, `Europe/Berlin`, date 'Mittwoch, 15. April 2026 um 14:00', number '1.234.567,891', price '1.234,50 €' (non-breaking space before €).
- `fr-FR` / `Europe/Paris`: 'Bonjour !', `fr`, `fr-FR`, `Europe/Paris`, date 'mercredi 15 avril 2026 à 14:00', number with narrow no-break spaces '1 234 567,891', price '1 234,50 €' (narrow no-break space before €).
- `ja-JP` / `Asia/Tokyo`: 'こんにちは！', `ja`, `ja-JP`, `Asia/Tokyo`, date '2026年4月15日水曜日 21:00', number '1,234,567.891', price '€1,234.50'.
- Override with different browser locale/time zone: `es-ES` / `America/Los_Angeles` at `?lang=fr` -> greeting 'Bonjour !' / `fr`, browser language `es-ES`, timezone `America/Los_Angeles`, date 'miércoles, 15 de abril de 2026, 5:00', Spanish number/price. `fr-FR` / `Europe/Paris` at `?lang=ja` -> greeting Japanese, browser date French at 14:00. `en-US` / `UTC` at `?lang=de` -> greeting 'Hallo!' / `de` while browser cells remain English/UTC. `de-DE` / `Europe/Berlin` at `?lang=zz` -> greeting 'Hallo!' / `de` (fallback to header, not English).

Persistence/navigation: clicking a language link navigates to `/locale?lang=<code>` (e.g. `de` -> 'Hallo!', `de`), reload keeps that language because it is in the URL, and browser history Back to `/locale` reverts to the browser-language greeting ('Hello!' in an en-US context). There is no app-specific cookie or localStorage/sessionStorage entry for the chosen language (both storages were empty in all observed runs; unrelated analytics cookies may appear on the page). Language selection is URL-only and browser formatting is never changed by `?lang=`.

Playwright notes: configure locale and time zone per scenario with `test.use({ locale, timezoneId })` or `browser.newContext({ locale, timezoneId })` before page creation, because `navigator.language`, `Intl` defaults and the `Accept-Language` request header come from the browser context. Note that `context.setExtraHTTPHeaders({ 'Accept-Language': ... })` did not change the greeting while the context locale was `en-US`; use the API request fixture for raw header tests. Formatting strings for `fr-FR` and prices contain Unicode no-break/narrow no-break spaces; compute expected strings with the same `Intl` options in the test or normalize whitespace when asserting.

## Test Scenarios

### 1. Baseline page and server translations

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state in en-US/UTC shows English greeting and formatted browser values

**File:** `e2e/locale/initial-state.spec.ts`

**Steps:**
  1. Create the test context with locale 'en-US' and timezoneId 'UTC', then navigate to https://the-internet.herokuapp.com/locale.
    - expect: Page title is 'The Internet' and response status is 200.
    - expect: Heading level 3 'Locale & Time Zone', heading level 4 'From the server' and heading level 4 'From the browser' are visible.
  2. Inspect the server section.
    - expect: `#greeting` shows 'Hello!' and has `lang="en"`.
    - expect: `#server-language` shows 'en' and its paragraph reads 'Language: en (English)'.
    - expect: Five `.language-link` links are visible: en -> /locale?lang=en, es -> /locale?lang=es, de -> /locale?lang=de, fr -> /locale?lang=fr, ja -> /locale?lang=ja.
  3. Inspect the browser table `#browser-locale`.
    - expect: `#browser-language` shows 'en-US'.
    - expect: `#browser-timezone` shows 'UTC'.
    - expect: `#formatted-date` shows 'Wednesday, April 15, 2026 at 12:00 PM'.
    - expect: `#formatted-number` shows '1,234,567.891'.
    - expect: `#formatted-price` shows '€1,234.50'.

#### 1.2. Every supported ?lang value renders its greeting, lang attribute and label

**File:** `e2e/locale/server-supported-languages.spec.ts`

**Steps:**
  1. With context locale 'en-US' and timezoneId 'UTC', navigate to `/locale?lang=en`.
    - expect: `#greeting` text is 'Hello!' and `lang="en"`.
    - expect: `#server-language` is 'en' and paragraph reads 'Language: en (English)'.
  2. Navigate to `/locale?lang=es`.
    - expect: `#greeting` text is '¡Hola!' and `lang="es"`.
    - expect: `#server-language` is 'es' and paragraph reads 'Language: es (Español)'.
  3. Navigate to `/locale?lang=de`.
    - expect: `#greeting` text is 'Hallo!' and `lang="de"`.
    - expect: `#server-language` is 'de' and paragraph reads 'Language: de (Deutsch)'.
  4. Navigate to `/locale?lang=fr`.
    - expect: `#greeting` text is 'Bonjour !' and `lang="fr"`.
    - expect: `#server-language` is 'fr' and paragraph reads 'Language: fr (Français)'.
  5. Navigate to `/locale?lang=ja`.
    - expect: `#greeting` text is 'こんにちは！' and `lang="ja"`.
    - expect: `#server-language` is 'ja' and paragraph reads 'Language: ja (日本語)'.
    - expect: Document root `html[lang]` remains 'en'.
  6. On the Japanese page, check the browser table.
    - expect: `#browser-language` is still 'en-US', `#browser-timezone` is 'UTC' and `#formatted-date` is 'Wednesday, April 15, 2026 at 12:00 PM' (the `?lang` override never changes browser formatting).

### 2. Browser locale and time zone formatting

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Spanish browser context localizes greeting, date, number and price

**File:** `e2e/locale/context-spanish.spec.ts`

**Steps:**
  1. Create a context with locale 'es-ES' and timezoneId 'Europe/Madrid' and navigate to /locale (no query).
    - expect: `#greeting` text is '¡Hola!' with `lang="es"`.
    - expect: `#server-language` is 'es' and paragraph reads 'Language: es (Español)'.
  2. Inspect the browser table.
    - expect: `#browser-language` is 'es-ES' and `#browser-timezone` is 'Europe/Madrid'.
    - expect: `#formatted-date` matches Spanish full/short formatting for 2026-04-15T12:00Z at Europe/Madrid: 'miércoles, 15 de abril de 2026, 14:00'.
    - expect: `#formatted-number` is '1.234.567,891'.
    - expect: `#formatted-price` is '1234,50 €' (with a non-breaking space before €).

#### 2.2. German, French and Japanese contexts each localize the whole page

**File:** `e2e/locale/context-de-fr-ja.spec.ts`

**Steps:**
  1. Create a context with locale 'de-DE' and timezoneId 'Europe/Berlin', navigate to /locale, then close the context.
    - expect: `#greeting` is 'Hallo!' with `lang="de"`; `#server-language` is 'de' and paragraph reads 'Language: de (Deutsch)'.
    - expect: `#browser-language` is 'de-DE' and `#browser-timezone` is 'Europe/Berlin'.
    - expect: `#formatted-date` is 'Mittwoch, 15. April 2026 um 14:00'.
    - expect: `#formatted-number` is '1.234.567,891' and `#formatted-price` is '1.234,50 €' (non-breaking space before €).
  2. Create a context with locale 'fr-FR' and timezoneId 'Europe/Paris', navigate to /locale, then close the context.
    - expect: `#greeting` is 'Bonjour !' with `lang="fr"`; `#server-language` is 'fr' and paragraph reads 'Language: fr (Français)'.
    - expect: `#browser-language` is 'fr-FR' and `#browser-timezone` is 'Europe/Paris'.
    - expect: `#formatted-date` is 'mercredi 15 avril 2026 à 14:00'.
    - expect: `#formatted-number` equals the French grouping of 1234567.891 ('1 234 567,891' with narrow no-break spaces).
    - expect: `#formatted-price` equals '1 234,50 €' (narrow no-break space before €).
  3. Create a context with locale 'ja-JP' and timezoneId 'Asia/Tokyo', navigate to /locale, then close the context.
    - expect: `#greeting` is 'こんにちは！' with `lang="ja"`; `#server-language` is 'ja' and paragraph reads 'Language: ja (日本語)'.
    - expect: `#browser-language` is 'ja-JP' and `#browser-timezone` is 'Asia/Tokyo'.
    - expect: `#formatted-date` is '2026年4月15日水曜日 21:00' (UTC noon is 21:00 in Tokyo).
    - expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.

#### 2.3. Time zone changes the displayed hour while locale controls format style

**File:** `e2e/locale/timezone-and-regional-variants.spec.ts`

**Steps:**
  1. Create a context with locale 'en-US' and timezoneId 'America/New_York', navigate to /locale, then close the context.
    - expect: `#browser-language` is 'en-US', `#browser-timezone` is 'America/New_York'.
    - expect: `#formatted-date` is 'Wednesday, April 15, 2026 at 8:00 AM' (UTC noon minus 4 hours in April).
    - expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
    - expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
  2. Create a context with locale 'en-GB' and timezoneId 'Europe/London', navigate to /locale, then close the context.
    - expect: `#browser-language` is 'en-GB', `#browser-timezone` is 'Europe/London'.
    - expect: `#formatted-date` is 'Wednesday, 15 April 2026 at 13:00' (24-hour clock and day-before-month ordering, UTC+1 in April).
    - expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
    - expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.

### 3. Overrides and invalid parameters

**Seed:** `e2e/seed.spec.ts`

#### 3.1. ?lang overrides greeting only, leaving browser locale and time zone intact

**File:** `e2e/locale/query-overrides-browser-context.spec.ts`

**Steps:**
  1. Create a context with locale 'en-US' and timezoneId 'UTC' and navigate to `/locale?lang=de`.
    - expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de'.
    - expect: `#browser-language` remains 'en-US', `#browser-timezone` remains 'UTC'.
    - expect: `#formatted-date` remains 'Wednesday, April 15, 2026 at 12:00 PM', number '1,234,567.891', price '€1,234.50'. Close the context.
  2. Create a context with locale 'es-ES' and timezoneId 'America/Los_Angeles' and navigate to `/locale?lang=fr`.
    - expect: `#greeting` is 'Bonjour !' with `lang="fr"` and `#server-language` is 'fr'.
    - expect: `#browser-language` is 'es-ES' and `#browser-timezone` is 'America/Los_Angeles'.
    - expect: `#formatted-date` is 'miércoles, 15 de abril de 2026, 5:00' (UTC noon minus 7 hours in April).
    - expect: `#formatted-number` is '1.234.567,891' and `#formatted-price` '1234,50 €'. Close the context.
  3. Create a context with locale 'fr-FR' and timezoneId 'Europe/Paris' and navigate to `/locale?lang=ja`.
    - expect: `#greeting` is 'こんにちは！' with `lang="ja"`; `#server-language` is 'ja'.
    - expect: `#browser-language` is 'fr-FR', `#browser-timezone` is 'Europe/Paris', `#formatted-date` is 'mercredi 15 avril 2026 à 14:00'.

#### 3.2. Invalid or unsupported ?lang values fall back to browser language

**File:** `e2e/locale/invalid-lang-fallback.spec.ts`

**Steps:**
  1. In a context with locale 'en-US' and timezoneId 'UTC', verify each of `/locale?lang=zz`, `/locale?lang=EN`, `/locale?lang=es-MX`, `/locale?lang=` and `/locale?foo=bar` (navigate fresh for each).
    - expect: For every URL, response status is 200 and no error page appears.
    - expect: `#greeting` is 'Hello!' with `lang="en"` and `#server-language` is 'en' for all five URLs.
  2. In a context with locale 'de-DE' and timezoneId 'Europe/Berlin', navigate to `/locale?lang=zz`.
    - expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de' (falls back to the German Accept-Language, not to English).
    - expect: `#browser-language` is 'de-DE' and `#formatted-date` is 'Mittwoch, 15. April 2026 um 14:00'.
  3. In an 'en-US' / 'UTC' context, navigate to `/locale?lang=es&lang=fr`.
    - expect: `#greeting` is 'Bonjour !' with `lang="fr"` and `#server-language` is 'fr' (the last supported occurrence wins).

### 4. Navigation, persistence and raw header negotiation

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Language links navigate by URL and clicking Back reverts to browser language

**File:** `e2e/locale/language-link-navigation.spec.ts`

**Steps:**
  1. In a context with locale 'en-US' and timezoneId 'UTC', navigate to /locale.
    - expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
  2. Click the German language link (`a.language-link` with text 'de').
    - expect: URL becomes https://the-internet.herokuapp.com/locale?lang=de.
    - expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de'.
    - expect: `#browser-language` is still 'en-US', `#browser-timezone` is 'UTC' and `#formatted-date` is still 'Wednesday, April 15, 2026 at 12:00 PM'.
  3. Reload the page.
    - expect: URL still contains `?lang=de` and `#greeting` remains 'Hallo!' / `de` (language comes from the URL).
  4. Go back in browser history to `/locale`.
    - expect: URL is https://the-internet.herokuapp.com/locale.
    - expect: `#greeting` returns to 'Hello!' and `#server-language` returns to 'en'.
  5. Check client storage for an app-specific language preference.
    - expect: `localStorage` and `sessionStorage` contain no language/locale key (both were empty in observed runs).

#### 4.2. Raw Accept-Language header negotiation (API-only guidance)

**File:** `e2e/locale/accept-language-negotiation.api.spec.ts`

**Steps:**
  1. Using Playwright's API request context (not a browser page), send `GET https://the-internet.herokuapp.com/locale` with header `Accept-Language: de-DE,de;q=0.9,en;q=0.8`.
    - expect: Status is 200 and the HTML contains `id="greeting" lang="de"` with 'Hallo!' and `id="server-language">de`.
  2. Repeat the request with `Accept-Language: fr-CA,fr;q=0.9,en;q=0.5`.
    - expect: HTML contains French `lang="fr"` / 'Bonjour !' / `>fr<`.
  3. Repeat with `Accept-Language: ja;q=0.9,en;q=0.1`.
    - expect: HTML contains Japanese `lang="ja"` / 'こんにちは！' / `>ja<`.
  4. Repeat with `Accept-Language: es;q=0.1,de;q=0.9` (German has higher quality) and then `Accept-Language: de;q=0.5,fr;q=0.9` (French has higher quality).
    - expect: First request returns German 'Hallo!' / `de`; second returns French 'Bonjour !' / `fr`.
  5. Repeat with `Accept-Language: es-ES,es;q=0.9`, then `zz-ZZ`, then `*`.
    - expect: `es-ES,es;q=0.9` returns Spanish '¡Hola!' / `es`.
    - expect: `zz-ZZ` and `*` both fall back to English 'Hello!' / `en`.
  6. Repeat with header `Accept-Language: de;q=0.5,fr;q=0.9` together with query `?lang=es`.
    - expect: The `?lang=es` query overrides the header and the response contains Spanish '¡Hola!' / `es`.
