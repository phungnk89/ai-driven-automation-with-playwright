# File Downloader Test Plan

## Application Overview

Test the File Downloader page at https://the-internet.herokuapp.com/download. The page shows a "File Downloader" heading followed by a list of roughly 45 file links (text, PDF, image, audio, CSV, JSON, XML, and a 1 MB binary file). Each link points to a relative `download/<filename>` endpoint that responds with HTTP 200, `content-disposition: attachment; filename="<filename>"`, and a content type matching the file. The page is stateless: links are static, repeated visits show the same list, and a nonexistent file path responds with HTTP 404. Each scenario starts from a fresh page and performs its own setup.

## Test Scenarios

### 1. File Downloader

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/download-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The page heading "File Downloader" is visible.
  2. Inspect the file links in the main content area.
    - expect: At least one file link is visible.
    - expect: The link with text "sample.pdf" is visible.
    - expect: The link with text "1Mb.dat" is visible.
    - expect: The link with text "hello.txt" is visible.

#### 1.2. All file links are well-formed and unique

**File:** `e2e/download-links-well-formed.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Collect the href and visible text of every file link in the main content area.
    - expect: Every link's href starts with "download/".
    - expect: Every link has a non-empty visible label.
    - expect: Each link's visible label equals the file name portion of its href (text after "download/").
    - expect: No two links share the same href.

#### 1.3. Download a plain text file

**File:** `e2e/download-text-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "hello.txt".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "hello.txt".
  3. Save the download to a temporary directory and read it back.
    - expect: The saved file exists and is not empty.

#### 1.4. Download a PDF file

**File:** `e2e/download-pdf-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "sample.pdf".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "sample.pdf".
  3. Save the download to a temporary directory and inspect it.
    - expect: The saved file exists and is not empty.
    - expect: The download request response has content type "application/pdf".

#### 1.5. Download a 1 MB binary file (size boundary)

**File:** `e2e/download-1mb-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "1Mb.dat".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "1Mb.dat".
  3. Save the download to a temporary directory and measure it.
    - expect: The saved file exists.
    - expect: The saved file size is exactly 1,048,576 bytes (1 MB).

#### 1.6. Download an image file

**File:** `e2e/download-image-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "meera.png".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "meera.png".
  3. Save the download to a temporary directory and inspect it.
    - expect: The saved file exists and is not empty.

#### 1.7. Download an audio file

**File:** `e2e/download-audio-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "testing.mp3".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "testing.mp3".
  3. Save the download to a temporary directory and inspect it.
    - expect: The saved file exists and is not empty.

#### 1.8. Download a structured data file (JSON)

**File:** `e2e/download-json-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "sample.json".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "sample.json".
  3. Save the download to a temporary directory and read it back.
    - expect: The saved file exists and is not empty.
    - expect: The file content parses as valid JSON.

#### 1.9. Download a file with a very long file name (name boundary)

**File:** `e2e/download-long-filename.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "dummy_test_file_genl_PMOLGeneralNelson_TestFile_new_txt_45031009_GENNEL04_20250617015141173_39873245_20250617015423052.xml".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download exactly matches the link text.
  3. Save the download to a temporary directory and inspect it.
    - expect: The saved file exists and is not empty.

#### 1.10. Multiple sequential downloads of different files

**File:** `e2e/download-multiple-files.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "hello.txt".
    - expect: A download is initiated and completes.
    - expect: The suggested file name is "hello.txt".
  3. Click the link with text "sample.pdf".
    - expect: A second download is initiated and completes.
    - expect: The suggested file name is "sample.pdf".
  4. Click the link with text "sample.csv".
    - expect: A third download is initiated and completes.
    - expect: The suggested file name is "sample.csv".
  5. Inspect the page after all downloads.
    - expect: The page is still on the download page with the "File Downloader" heading visible.
    - expect: All file links remain visible and clickable.

#### 1.11. Repeated downloads of the same file are consistent

**File:** `e2e/download-repeat-same-file.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "hello.txt".
    - expect: A download is initiated and completes.
    - expect: The suggested file name is "hello.txt".
  3. Click the link with text "hello.txt" again.
    - expect: A second download is initiated and completes.
    - expect: The suggested file name is "hello.txt".
  4. Compare the two saved files.
    - expect: Both files have identical content (same size and bytes).

#### 1.12. Hostile HTML file is downloaded, not rendered

**File:** `e2e/download-hostile-html.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Click the link with text "hostile.html".
    - expect: A download is initiated (download event fires).
    - expect: The suggested file name of the download is "hostile.html".
  3. Inspect the page after the click.
    - expect: The page is still on the download page with the "File Downloader" heading visible (the HTML file is not rendered or executed in the browser).

#### 1.13. Nonexistent download URL returns 404 (negative)

**File:** `e2e/download-missing-file-404.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/download/this-file-does-not-exist.txt.
    - expect: The response status is 404.
  2. Inspect the resulting page.
    - expect: The page does not contain a working file download; the browser shows an error or empty content.

#### 1.14. Reload preserves the file list

**File:** `e2e/download-reload-list.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/download.
    - expect: The "File Downloader" heading is visible.
  2. Count the file links on the page and record the set of link labels.
    - expect: At least one file link is visible.
  3. Reload the page.
    - expect: The "File Downloader" heading is visible.
    - expect: The file link count is unchanged after reload.
    - expect: The set of link labels is identical to the pre-reload set.
