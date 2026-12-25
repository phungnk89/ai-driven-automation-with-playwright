# File Upload Test Plan

## Application Overview

Test the File Upload page at https://the-internet.herokuapp.com/upload. Page title is 'The Internet'. The main .example block contains h3 'File Uploader', paragraph 'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.', and a form with no action attribute (posts to the current /upload URL), method='POST', enctype='multipart/form-data'. Inside the form: <input id='file-upload' type='file' name='file'> with no accept attribute and multiple=false, a <br>, and <input class='button' id='file-submit' type='submit' value='Upload'>. After the form (a sibling of .example appended under the outer #content) there is <div class='dz-success-mark' id='drag-drop-upload'> styled 400x400 px with a 5px dashed red border; Dropzone initializes it (class becomes 'dz-success-mark dz-clickable') using url:'/upload' and previewTemplate from hidden #preview-template (preview contains .dz-filename span[data-dz-name] and a .dz-success-mark with ✔). Dropzone also injects a hidden multiple file input .dz-hidden-input (visibility:hidden, 0x0). Selecting a file in #file-upload shows the browser-standard 'C:\fakepath\<name>' value. Submitting the form navigates to the server's response HTML, which has the same URL path /upload and page title 'The Internet': success page has h3 'File Uploaded!' and <div id='uploaded-files' class='panel text-center'> containing the ORIGINAL client filename HTML-escaped (not the sanitized stored name); there is no form on the result page. Error pages have an .example with h3 = error title, <p id='upload-error'> message and a link 'Back to the File Uploader' (href='/upload'). Live-verified status codes and messages: (1) no file selected -> POST /upload 500, h3 'Internal Server Error', #upload-error 'No file was chosen. Please choose a file to upload.'. (2) Blocked extension (case-insensitive; .apk .app .bat .cmd .com .cpl .dll .dmg .exe .hta .jar .js .lnk .msi .ps1 .scr .sh .vbs .wsf) -> 422, h3 'File type not allowed', #upload-error '<lowercased-ext> files can't be uploaded.' (e.g. uploading malware.EXE and script.js both showed '.exe files can't be uploaded.' / '.js files can't be uploaded.'; foo.js.txt is allowed because the final extension is .txt). (3) Non-allowed filename -> 422, h3 'File name not allowed', #upload-error 'The file name needs at least one letter or digit.'; server sanitizes names via File.basename + gsub of characters outside [A-Za-z0-9._-] to '_', and validates that the FULL sanitized name contains a letter or digit — verified '-._-' is rejected (422) while '---.txt', '!!!.txt' and '.txt' pass because the 'txt' extension contains letters. (4) Size: 0-byte file is accepted (200); exact 2 MB (2*1024*1024 bytes) is accepted (200); 2 MB + 1 byte -> 413, h3 'File too large', #upload-error 'Files can be up to 2 MB.'. (5) Filenames with spaces/parentheses ('space name (1).txt') are accepted and displayed verbatim in #uploaded-files; angle brackets ('angle<name>.txt') are HTML-escaped and rendered as literal text. Server stores accepted uploads to public/uploads (max 100 kept, deleted after 1h) and listed on /download, but scrolling tests do not need to depend on that. Dropzone behavior: dropping a file (e.g. dispatching dragover+drop DragEvent with DataTransfer containing File on #drag-drop-upload, or using the .dz-hidden-input) sends an XHR POST /upload (multipart, field 'file'); on HTTP 200 the page stays at /upload (no navigation), the .dz-preview shows the dropped filename and '✔' and gains classes dz-processing dz-success dz-complete. Playwright notes: setInputFiles('#file-upload', { name, mimeType, buffer }) avoids creating repo fixture files, or use a temporary file in the approved OS temp dir and delete it afterward; use waitForResponse for POST /upload when asserting status codes; the error-page link returns to the form via GET /upload; header/footer include 'Skip to content' (#content), home link '/', footer 'Elemental Selenium' and 'Sauce Labs'. Every scenario starts from a fresh navigation to /upload and is independent.

## Test Scenarios

### 1. File upload behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page layout, form and dropzone

**File:** `e2e/upload/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/upload.
    - expect: Page title is 'The Internet' and heading 'File Uploader' is visible.
    - expect: Instruction paragraph 'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.' is visible.
    - expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Inspect the upload form and file input.
    - expect: Form has method 'POST' and enctype 'multipart/form-data' and no action attribute.
    - expect: #file-upload is a visible input[type=file] with name 'file', no accept attribute, and multiple=false.
    - expect: #file-submit is an input[type=submit] with value 'Upload' and is visible.
  3. Inspect the drag-and-drop area.
    - expect: #drag-drop-upload is visible, 400x400 px, with a 5px dashed red border and class including 'dz-clickable'.
    - expect: A hidden multiple input .dz-hidden-input exists.
    - expect: Hidden #preview-template contains the .dz-filename span and .dz-success-mark markup.

#### 1.2. Upload a valid text file through the form

**File:** `e2e/upload/upload-valid-file.spec.ts`

**Steps:**
  1. Prepare a temp file 'upload-test.txt' containing 'Hello from Playwright upload test' (or use a buffer with that name/mimeType text/plain). Navigate to /upload and set it on #file-upload.
    - expect: #file-upload has one selected file (input value ends with 'upload-test.txt', shown as C:\fakepath\upload-test.txt).
  2. Click #file-submit while capturing the POST /upload response.
    - expect: POST /upload returns HTTP 200.
    - expect: The page shows heading 'File Uploaded!'.
    - expect: #uploaded-files contains exactly 'upload-test.txt'.
    - expect: URL pathname remains /upload and no upload form/dropzone is present on the result page.

#### 1.3. Original filenames with spaces and HTML characters are displayed safely

**File:** `e2e/upload/filename-display.spec.ts`

**Steps:**
  1. Navigate to /upload and upload a file named 'space name (1).txt' via #file-upload and #file-submit.
    - expect: Response is HTTP 200 and heading 'File Uploaded!' is visible.
    - expect: #uploaded-files displays the original name 'space name (1).txt' verbatim (including spaces and parentheses).
  2. Navigate to /upload again and upload a file named 'angle<name>.txt'.
    - expect: Response is HTTP 200 with heading 'File Uploaded!'.
    - expect: #uploaded-files textContent is exactly 'angle<name>.txt'.
    - expect: The innerHTML escapes the angle brackets (contains &lt; and &gt;, no actual <name> element is injected).

#### 1.4. Boundary sizes: empty file and exactly 2 MB are accepted

**File:** `e2e/upload/size-boundaries-accepted.spec.ts`

**Steps:**
  1. Navigate to /upload and upload a 0-byte file named 'empty-file.txt'.
    - expect: POST /upload returns HTTP 200.
    - expect: Heading 'File Uploaded!' and #uploaded-files 'empty-file.txt' are shown.
  2. Navigate to /upload and upload a file named 'exact-2mb.bin' whose buffer is exactly 2*1024*1024 bytes.
    - expect: POST /upload returns HTTP 200.
    - expect: Heading 'File Uploaded!' and #uploaded-files 'exact-2mb.bin' are shown.

#### 1.5. File larger than 2 MB is rejected with 413

**File:** `e2e/upload/size-limit-exceeded.spec.ts`

**Steps:**
  1. Navigate to /upload and submit a file named 'too-big.bin' with buffer size 2*1024*1024 + 1 bytes.
    - expect: POST /upload returns HTTP 413.
    - expect: Heading 'File too large' is visible.
    - expect: #upload-error shows 'Files can be up to 2 MB.'
    - expect: Link 'Back to the File Uploader' points to /upload and no #uploaded-files element is present.

#### 1.6. Blocked extensions are rejected case-insensitively

**File:** `e2e/upload/blocked-extensions.spec.ts`

**Steps:**
  1. Navigate to /upload and submit a file named 'malware.EXE'.
    - expect: POST /upload returns HTTP 422.
    - expect: Heading 'File type not allowed' is visible.
    - expect: #upload-error reads '.exe files can't be uploaded.' (extension lowercased).
    - expect: 'Back to the File Uploader' link to /upload is visible.
  2. Navigate to /upload and submit a file named 'script.js', then another named 'foo.js.txt'.
    - expect: 'script.js' returns HTTP 422 with heading 'File type not allowed' and #upload-error '.js files can't be uploaded.'.
    - expect: 'foo.js.txt' is allowed: HTTP 200 with heading 'File Uploaded!' and #uploaded-files 'foo.js.txt'.

#### 1.7. Submitting with no file returns a 500 error page and recovery link

**File:** `e2e/upload/no-file-selected.spec.ts`

**Steps:**
  1. Navigate to /upload, leave #file-upload empty, and click #file-submit while capturing the POST response.
    - expect: POST /upload returns HTTP 500.
    - expect: Heading 'Internal Server Error' is visible.
    - expect: #upload-error shows 'No file was chosen. Please choose a file to upload.'
    - expect: Link 'Back to the File Uploader' points to /upload.
  2. Click the 'Back to the File Uploader' link.
    - expect: URL is /upload and heading 'File Uploader' with the form and dropzone are visible again.

#### 1.8. Filename without any letter or digit is rejected

**File:** `e2e/upload/invalid-filename.spec.ts`

**Steps:**
  1. Navigate to /upload and submit a file named '-._-' (only dots, dashes and underscores).
    - expect: POST /upload returns HTTP 422.
    - expect: Heading 'File name not allowed' is visible.
    - expect: #upload-error shows 'The file name needs at least one letter or digit.'.
    - expect: 'Back to the File Uploader' link is visible.
  2. Navigate to /upload and submit a file named '---.txt'.
    - expect: The sanitized name still contains letters from the .txt extension, so the server accepts it: HTTP 200 with heading 'File Uploaded!' and #uploaded-files '---.txt'.
    - expect: This documents the live validation behavior on the full sanitized filename including extension.

#### 1.9. Drag-and-drop area uploads via Dropzone without navigating

**File:** `e2e/upload/drag-drop-upload.spec.ts`

**Steps:**
  1. Navigate to /upload and trigger a drop on #drag-drop-upload by dispatching dragover and drop DragEvents with a DataTransfer containing new File(['dropped content'], 'dropped-file.txt', { type: 'text/plain' }) (or set the file on .dz-hidden-input) while listening for POST /upload.
    - expect: A POST /upload XHR is sent with multipart data and returns HTTP 200.
  2. Wait for the Dropzone preview to finish processing.
    - expect: Page URL remains https://the-internet.herokuapp.com/upload (no navigation to the File Uploaded results page).
    - expect: A .dz-preview element is rendered inside #drag-drop-upload showing the filename 'dropped-file.txt' and a '✔' success mark.
    - expect: The preview has classes dz-processing, dz-success and dz-complete.
    - expect: The original form with #file-upload and #file-submit is still visible on the page.
