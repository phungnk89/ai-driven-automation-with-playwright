# Modern File Download Test Plan

## Application Overview

Test the Modern File Download page at https://the-internet.herokuapp.com/download_modern (distinct from /download). The page has a level-3 heading 'Modern File Download' and the text 'Downloads that don't come from a plain link to a file on the server.'. Section 'Made in the browser' (h4) contains three controls: button #blob-download 'Download a CSV made with a Blob', button #fetch-download 'Fetch JSON, then save it', and anchor #data-url-download 'Download from a data URL' (href data:text/plain;charset=utf-8,Hello%20from%20a%20data%20URL%0A, download=hello.txt). A status paragraph #download-status (role=status) starts as 'Nothing downloaded yet'. Verified behavior in Chromium: #blob-download creates a Blob of 'name,count\napple,3\nbanana,5\n' (28 bytes, type text/csv), triggers a download named 'report.csv' and sets #download-status to 'Saved report.csv (28 bytes, text/csv)'. #fetch-download sets the status to 'Fetching...', fetches /download_modern/file/report.json (application/json, 28 bytes, Content-Disposition attachment; filename="report.json"), triggers a download named 'report.json' and sets the status to 'Saved report.json (28 bytes, application/json)'. #data-url-download triggers a download named 'hello.txt' containing 'Hello from a data URL\n' (22 bytes) and sets the status to 'Saved hello.txt from a data URL'. None of these three controls navigate away from the page. Section 'Content-Disposition from the server' (h4) contains a list #disposition-links with four links: 'inline.txt' -> /download_modern/file/inline (200, text/plain;charset=utf-8, 'Content-Disposition: inline; filename="inline.txt"', 55 bytes - clicking opens the text in the browser and does NOT fire a download event); 'résumé.txt' -> /download_modern/file/utf8 (200, 'attachment; filename="resume.txt"; filename*=UTF-8''r%C3%A9sum%C3%A9.txt', 44 bytes - Chromium saves it as 'résumé.txt'); 'my report 2026.txt' -> /download_modern/file/spaces (200, 'attachment; filename="my report 2026.txt"', 30 bytes); 'no name' -> /download_modern/file/no_name (200, 'Content-Disposition: attachment' with no filename, text/plain, 59 bytes - Chromium derives 'no_name.txt' from the URL plus the text/plain extension). An unknown endpoint such as /download_modern/file/does-not-exist returns HTTP 404 with an empty body. The page is stateless: a reload restores #download-status to 'Nothing downloaded yet' and the data URL href is static. The page also has 'Skip to content' (#content), a home link '/', and footer links Elemental Selenium and Sauce Labs. Playwright notes: register the download event before clicking using const downloadPromise = page.waitForEvent('download'); await page.click(...); const download = await downloadPromise; then assert download.suggestedFilename(), save with download.path()/saveAs() and read the file to verify name, size and content. Do not use a download wait for the inline link (it navigates to the inline URL instead). For the fetch-driven button the download event fires asynchronously after the fetch resolves, so always await the promise previously registered. Each scenario starts from a fresh page load and is independent.

## Test Scenarios

### 1. Made in the browser

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/download-modern/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download_modern (baseURL + /download_modern).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Modern File Download' is visible.
    - expect: Paragraph 'Downloads that don't come from a plain link to a file on the server.' is visible.
    - expect: Heading level 4 'Made in the browser' and heading level 4 'Content-Disposition from the server' are visible.
  2. Inspect the browser-made download controls and the status text.
    - expect: Button 'Download a CSV made with a Blob' (#blob-download) is visible and enabled.
    - expect: Button 'Fetch JSON, then save it' (#fetch-download) is visible and enabled.
    - expect: Link 'Download from a data URL' (#data-url-download) is visible with href starting 'data:text/plain' and download attribute 'hello.txt'.
    - expect: The status element (role=status, #download-status) shows exactly 'Nothing downloaded yet'.
  3. Inspect the Content-Disposition list (#disposition-links).
    - expect: Four links are visible: 'inline.txt' (href /download_modern/file/inline), 'résumé.txt' (href /download_modern/file/utf8), 'my report 2026.txt' (href /download_modern/file/spaces) and 'no name' (href /download_modern/file/no_name).
    - expect: Header, footer and skip links are present (home link '/', footer 'Elemental Selenium' and 'Sauce Labs').

#### 1.2. Download a CSV made with a Blob

**File:** `e2e/download-modern/blob-csv-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Download a CSV made with a Blob' (#blob-download).
    - expect: #download-status shows 'Nothing downloaded yet' before clicking.
  2. Click #blob-download and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'report.csv'.
  3. Save the download (download.path() or saveAs) and read the file bytes.
    - expect: The file exists and contains exactly 'name,count\napple,3\nbanana,5\n'.
    - expect: The file size is 28 bytes.
    - expect: #download-status updates to exactly 'Saved report.csv (28 bytes, text/csv)'.
    - expect: The page URL remains https://the-internet.herokuapp.com/download_modern (no navigation).

#### 1.3. Fetch JSON then save it

**File:** `e2e/download-modern/fetch-json-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Fetch JSON, then save it' (#fetch-download).
    - expect: #download-status shows 'Nothing downloaded yet'.
  2. Click #fetch-download and await the download event (it fires after the fetch of /download_modern/file/report.json completes).
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'report.json' (derived from the response Content-Disposition filename="report.json").
  3. Save the download and read the file bytes; also assert the network request to /download_modern/file/report.json was made.
    - expect: The saved file is 28 bytes.
    - expect: The file content parses as JSON equal to {"fruit":"apple","count":3}.
    - expect: #download-status updates to exactly 'Saved report.json (28 bytes, application/json)'.
    - expect: The page URL is still /download_modern.

#### 1.4. Download from a data URL

**File:** `e2e/download-modern/data-url-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the link 'Download from a data URL' (#data-url-download).
    - expect: The link is visible with href starting 'data:text/plain;charset=utf-8' and download attribute 'hello.txt'.
    - expect: #download-status shows 'Nothing downloaded yet'.
  2. Click #data-url-download and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'hello.txt'.
  3. Save the download, read its bytes and inspect the status text.
    - expect: The saved file content is exactly 'Hello from a data URL\n' (22 bytes).
    - expect: #download-status updates to exactly 'Saved hello.txt from a data URL'.
    - expect: The page URL remains /download_modern.

### 2. Content-Disposition from the server

**Seed:** `e2e/seed.spec.ts`

#### 2.1. inline.txt opens in the browser and does not download

**File:** `e2e/download-modern/inline-opens-in-browser.spec.ts`

**Steps:**
  1. Navigate to /download_modern, attach a download listener that records any download event, then click the 'inline.txt' link in #disposition-links.
    - expect: No download event fires (the Content-Disposition value is 'inline; filename="inline.txt"').
  2. Wait for the navigation to settle and inspect the resulting page.
    - expect: The URL becomes https://the-internet.herokuapp.com/download_modern/file/inline.
    - expect: The document response status is 200 with content type 'text/plain;charset=utf-8'.
    - expect: The page body displays the text 'This file opens in the browser instead of downloading.'.
    - expect: The download status element of the original page is no longer shown (the browser navigated).

#### 2.2. UTF-8 filename from filename* is used for the saved file

**File:** `e2e/download-modern/utf8-filename-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'résumé.txt' link (href /download_modern/file/utf8).
    - expect: The link 'résumé.txt' is visible.
  2. Click the link and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'résumé.txt' on Chromium (decoded from filename*=UTF-8''r%C3%A9sum%C3%A9.txt; the plain fallback value is 'resume.txt').
  3. Save the download and read its bytes.
    - expect: The saved file is 44 bytes and contains the text 'A file whose name has accents: résumé.txt\n'.
    - expect: The page remains at /download_modern (attachment downloads do not navigate).

#### 2.3. Filename containing spaces is preserved

**File:** `e2e/download-modern/spaces-filename-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'my report 2026.txt' link (href /download_modern/file/spaces).
    - expect: The link 'my report 2026.txt' is visible.
  2. Click the link and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is exactly 'my report 2026.txt' (spaces preserved, no URL encoding).
  3. Save the download and read its bytes.
    - expect: The saved file is 30 bytes and contains 'A file whose name has spaces.\n'.
    - expect: The page URL remains /download_modern.

#### 2.4. attachment without a filename derives a name from the URL

**File:** `e2e/download-modern/no-name-attachment-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'no name' link (href /download_modern/file/no_name).
    - expect: The link 'no name' is visible.
  2. Click the link and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'no_name.txt' in Chromium (the server sends 'Content-Disposition: attachment' with no filename, so the browser derives the base name from the URL path 'no_name' and adds the .txt extension from the text/plain content type).
  3. Save the download and read its bytes.
    - expect: The saved file is 59 bytes and contains 'A file without a name; the browser picks one from the URL.\n'.
    - expect: The page URL remains /download_modern.

#### 2.5. Server responses advertise the documented Content-Disposition headers

**File:** `e2e/download-modern/disposition-response-headers.spec.ts`

**Steps:**
  1. Using the Playwright request fixture, GET https://the-internet.herokuapp.com/download_modern/file/inline.
    - expect: Status is 200, content-type contains 'text/plain'.
    - expect: The Content-Disposition header value equals 'inline; filename="inline.txt"'.
  2. GET /download_modern/file/utf8, /download_modern/file/spaces, /download_modern/file/no_name and /download_modern/file/report.json.
    - expect: /download_modern/file/utf8 returns 200 with Content-Disposition 'attachment; filename="resume.txt"; filename*=UTF-8''r%C3%A9sum%C3%A9.txt' and body length 44.
    - expect: /download_modern/file/spaces returns 200 with Content-Disposition 'attachment; filename="my report 2026.txt"' and body length 30.
    - expect: /download_modern/file/no_name returns 200 with Content-Disposition exactly 'attachment' and body length 59.
    - expect: /download_modern/file/report.json returns 200 with content-type 'application/json', Content-Disposition 'attachment; filename="report.json"' and body length 28.

### 3. State, repeated downloads and errors

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Sequential browser-made downloads each fire and update the status

**File:** `e2e/download-modern/sequential-downloads.spec.ts`

**Steps:**
  1. Navigate to /download_modern and click #blob-download while awaiting the download event.
    - expect: A download named 'report.csv' fires.
    - expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
  2. Click #fetch-download while awaiting the download event.
    - expect: A second download named 'report.json' fires.
    - expect: #download-status shows 'Saved report.json (28 bytes, application/json)' (replaced, not appended).
  3. Click #data-url-download while awaiting the download event.
    - expect: A third download named 'hello.txt' fires.
    - expect: #download-status shows 'Saved hello.txt from a data URL'.
    - expect: The page is still at /download_modern with heading 'Modern File Download' visible and all three controls still enabled.

#### 3.2. Reload resets the status text and downloads still work

**File:** `e2e/download-modern/reload-resets-status.spec.ts`

**Steps:**
  1. Navigate to /download_modern, download the Blob CSV and verify the status is no longer the initial message.
    - expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
  2. Reload the page (page.reload()).
    - expect: Heading 'Modern File Download' is visible.
    - expect: #download-status is reset to exactly 'Nothing downloaded yet'.
    - expect: The data URL link still has download attribute 'hello.txt' and all four Content-Disposition links are visible.
  3. After the reload, register page.waitForEvent('download') and click #blob-download again.
    - expect: A download event fires with suggested filename 'report.csv'.
    - expect: #download-status again shows 'Saved report.csv (28 bytes, text/csv)'.

#### 3.3. Repeated downloads of the same Blob produce identical files

**File:** `e2e/download-modern/repeat-blob-download.spec.ts`

**Steps:**
  1. Navigate to /download_modern and perform two consecutive Blob CSV downloads (click #blob-download twice, each time awaiting a new download event and saving the file).
    - expect: Two separate download events fire, both with suggested filename 'report.csv'.
    - expect: Both saved files exist, are 28 bytes and have byte-identical content 'name,count\napple,3\nbanana,5\n'.
    - expect: #download-status still shows 'Saved report.csv (28 bytes, text/csv)'.

#### 3.4. Unknown file endpoint returns 404 (negative)

**File:** `e2e/download-modern/unknown-endpoint-404.spec.ts`

**Steps:**
  1. Using the request fixture (or page.goto), request https://the-internet.herokuapp.com/download_modern/file/does-not-exist.
    - expect: The response status is 404.
    - expect: The response body is empty (0 bytes) and has no Content-Disposition header.
  2. Navigate to the page /download_modern again.
    - expect: Heading 'Modern File Download' is visible and #download-status shows 'Nothing downloaded yet' (the failed request does not affect the page).
