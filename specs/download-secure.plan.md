# Secure File Downloader Test Plan

## Application Overview

Test the Secure File Downloader page at https://the-internet.herokuapp.com/download_secure (a different page from /download and /download_modern). The whole path is protected by HTTP Basic Authentication: without credentials the server responds HTTP 401 with header 'WWW-Authenticate: Basic realm="Restricted Area"' and a body of 'Not authorized\n' (15 bytes). The same 401 is returned for wrong credentials (e.g. admin/wrong), for direct file URLs such as /download_secure/sample.txt and for the listing page itself. With credentials admin/admin the listing returns HTTP 200 and shows a level-3 heading 'Secure File Downloader' followed by a simple list of file links (30 links at exploration time), each rendered as <a href="download_secure/<filename>"><filename></a> separated by <br> tags. Hrefs are relative without a leading slash and resolve to https://the-internet.herokuapp.com/download_secure/<filename>; every link's visible label equals its file name, and links are unique. The list appears to be driven by files present on the server (it includes user-uploaded names like upload-test.txt and probe-upload.txt), so tests must not assert an exact count or full set; they should assert the structural invariants (all hrefs start with 'download_secure/', labels match file names, hrefs unique, at least one link) and may rely on the long-standing sample files sample.txt, sample.pdf, sample.csv and sample.json which were present and downloadable at exploration time. Downloads also require authentication: with auth, GET /download_secure/sample.txt returns 200 with Content-Type application/octet-stream, 'Content-Disposition: attachment; filename="sample.txt"' and 16 bytes; sample.pdf returns 200, application/pdf, 616 bytes; sample.csv returns 200, text/csv;charset=utf-8, 96 bytes; sample.json downloads as sample.json with 95 bytes; the first listed file 1102__________.png downloads as 322035 bytes; clicking a link fires a download event with suggestedFilename() equal to the link's file name and the page stays on /download_secure. An authenticated request for a nonexistent file (/download_secure/does-not-exist.txt) returns HTTP 404 with 'Content-Disposition: attachment; filename="does-not-exist.txt"' and a 0-byte body. A page reload keeps the session authenticated, the link count unchanged and downloads working. Playwright notes: supply the credentials via browser context options (test.use({ httpCredentials: { username: 'admin', password: 'admin' } })) or via the request fixture (request.newContext({ httpCredentials })); Playwright does not hang on the Basic Auth prompt and page.goto resolves with the 401 response whose body is 'Not authorized'. Use const downloadPromise = page.waitForEvent('download'); await page.click(...); const download = await downloadPromise; then assert download.suggestedFilename() and read download.path()/saveAs(). Each scenario starts from a fresh context/page and is independent.

## Test Scenarios

### 1. Authentication

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Unauthenticated access is rejected with 401 and a Basic challenge

**File:** `e2e/download-secure/unauthenticated-401.spec.ts`

**Steps:**
  1. In a fresh browser context without httpCredentials, navigate to https://the-internet.herokuapp.com/download_secure.
    - expect: page.goto resolves (no hang on the authentication prompt) with HTTP response status 401.
    - expect: The page body shows 'Not authorized' and the heading 'Secure File Downloader' is NOT present.
    - expect: No file links are visible.
  2. Using the Playwright request fixture without credentials, GET https://the-internet.herokuapp.com/download_secure.
    - expect: The response status is 401.
    - expect: The WWW-Authenticate response header is exactly 'Basic realm="Restricted Area"'.
    - expect: The response body is 'Not authorized\n' (15 bytes).

#### 1.2. Wrong credentials are rejected

**File:** `e2e/download-secure/wrong-credentials-401.spec.ts`

**Steps:**
  1. Create a browser context with httpCredentials { username: 'admin', password: 'wrong' } and navigate to /download_secure.
    - expect: The response status is 401.
    - expect: The page body shows 'Not authorized'; heading 'Secure File Downloader' is not visible and no file links are present.
  2. Using the request fixture with the same wrong credentials, GET /download_secure/sample.txt.
    - expect: The response status is 401 and the body is 'Not authorized\n' (the file content is not leaked).

#### 1.3. Correct credentials admin/admin open the file list

**File:** `e2e/download-secure/valid-credentials-access.spec.ts`

**Steps:**
  1. Create a browser context with httpCredentials { username: 'admin', password: 'admin' } and navigate to /download_secure.
    - expect: The response status is 200.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Secure File Downloader' is visible.
    - expect: At least one file link is visible inside #content (30 links were listed at exploration time).
    - expect: Header/home and footer links are present ('The Internet: home' -> '/', footer 'Elemental Selenium' and 'Sauce Labs').

### 2. File list and downloads

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Authorized page lists well-formed unique file links

**File:** `e2e/download-secure/file-links-well-formed.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure.
    - expect: Heading 'Secure File Downloader' is visible.
  2. Collect every file link in #content (href attribute and visible text).
    - expect: At least one file link exists.
    - expect: Every link's href starts with 'download_secure/' and has no leading slash.
    - expect: Every link's visible label equals the file name portion of its href (text after 'download_secure/') and is non-empty.
    - expect: No two links share the same href.
    - expect: The scripts sample.txt, sample.pdf, sample.csv and sample.json are present (they were present at exploration time).

#### 2.2. Download a plain text file (sample.txt)

**File:** `e2e/download-secure/download-text-file.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clicking the link 'sample.txt'.
    - expect: Heading 'Secure File Downloader' and the 'sample.txt' link are visible.
  2. Click the 'sample.txt' link and await the download event.
    - expect: A download event fires.
    - expect: download.suggestedFilename() is 'sample.txt'.
    - expect: The page URL remains https://the-internet.herokuapp.com/download_secure.
  3. Save the download to a temporary directory and inspect it.
    - expect: The saved file exists, is non-empty (16 bytes at exploration time) and its contents are readable text.

#### 2.3. Download a PDF file (sample.pdf)

**File:** `e2e/download-secure/download-pdf-file.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clicking the link 'sample.pdf'.
    - expect: The 'sample.pdf' link is visible.
  2. Click the 'sample.pdf' link and await the download event.
    - expect: A download event fires with suggestedFilename() 'sample.pdf'.
  3. Save the download and inspect its bytes.
    - expect: The saved file exists and is non-empty (616 bytes at exploration time).
    - expect: The file begins with the PDF magic bytes '%PDF'.
    - expect: A request with the same credentials to /download_secure/sample.pdf returns 200 with content-type 'application/pdf' and Content-Disposition 'attachment; filename="sample.pdf"'.

#### 2.4. Download structured data files (sample.csv and sample.json)

**File:** `e2e/download-secure/download-data-files.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure and click 'sample.csv' while awaiting the download event.
    - expect: A download event fires with suggestedFilename() 'sample.csv'.
    - expect: The saved file is non-empty (96 bytes at exploration time) and contains at least one comma and a newline (CSV text).
  2. Click 'sample.json' while awaiting a second download event.
    - expect: A second download event fires with suggestedFilename() 'sample.json'.
    - expect: The saved file is non-empty (95 bytes at exploration time) and its content parses as valid JSON.
    - expect: The page is still at /download_secure with heading 'Secure File Downloader' visible.

#### 2.5. Download files chosen dynamically from the list

**File:** `e2e/download-secure/download-dynamic-links.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure and read the first three file links' labels (at exploration time the first is '1102__________.png', a 322035-byte PNG).
    - expect: At least three file links are listed with non-empty labels.
  2. For each of the three labels, register page.waitForEvent('download'), click the link, await the download event and save the file.
    - expect: Each click fires a download event whose suggestedFilename() equals the clicked link's label exactly (including punctuation/underscores and long names).
    - expect: Each saved file exists and is non-empty.
    - expect: All three downloads succeed from the same page without navigation.

### 3. Edge cases and error handling

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Direct file URLs also require authentication

**File:** `e2e/download-secure/direct-file-requires-auth.spec.ts`

**Steps:**
  1. In a fresh browser context without httpCredentials, navigate directly to https://the-internet.herokuapp.com/download_secure/sample.txt.
    - expect: The response status is 401.
    - expect: The page shows 'Not authorized' and does NOT show the file content.
  2. With the request fixture without credentials, GET /download_secure/sample.txt and /download_secure/sample.pdf.
    - expect: Both responses have status 401 and body 'Not authorized\n' (15 bytes).
    - expect: Neither response has a Content-Disposition header or file payload.

#### 3.2. Nonexistent file returns 404 after authentication

**File:** `e2e/download-secure/missing-file-404.spec.ts`

**Steps:**
  1. Using the request fixture with httpCredentials admin/admin, GET https://the-internet.herokuapp.com/download_secure/does-not-exist.txt.
    - expect: The response status is 404.
    - expect: The Content-Disposition header is 'attachment; filename="does-not-exist.txt"'.
    - expect: The response body is empty (0 bytes).
  2. Navigate to /download_secure with the same credentials.
    - expect: The page still loads with status 200 and heading 'Secure File Downloader' visible; the missing-file request does not affect the listing.

#### 3.3. Reload preserves authentication and downloads keep working

**File:** `e2e/download-secure/reload-preserves-session.spec.ts`

**Steps:**
  1. With httpCredentials admin/admin, navigate to /download_secure and record the number of file links inside #content.
    - expect: Status is 200, heading 'Secure File Downloader' is visible and at least one file link is listed.
  2. Reload the page (page.reload()).
    - expect: The reload succeeds without another 401 challenge (heading and file list remain visible).
    - expect: The number of file links is unchanged from before the reload.
  3. After the reload, register page.waitForEvent('download') and click 'sample.txt'.
    - expect: A download event fires with suggestedFilename() 'sample.txt' and the saved file is non-empty.
    - expect: The page remains at /download_secure.
