# TinyMCE WYSIWYG Editor Test Plan

## Application Overview

Test the TinyMCE page at https://the-internet.herokuapp.com/tinymce. The page has title "The Internet" and heading level 3 "An iFrame containing the TinyMCE WYSIWYG Editor". TinyMCE (v6, silver theme, tinymce-5 skin, promotion disabled) is loaded from `/js/vendor/tinymce/tinymce.min.js` and initializes inline on the page's only `textarea` (`#mce_0`), replacing it with a `.tox.tinymce` editor (`role="application"`, `aria-disabled="false"`). Initialization is asynchronous: wait for `.tox-tinymce` to be visible and for the editor iframe body to contain `<p>Your content goes here.</p>` before interacting. The original `textarea#mce_0` remains in the DOM with `aria-hidden="true"` and computed `display: none`, and its initial `value` is the plain text "Your content goes here.". The editable content lives in the iframe `iframe#mce_0_ifr` (class `tox-edit-area__iframe`, title "Rich Text Area", URL about:srcdoc); its body is `body#tinymce.mce-content-body[contenteditable="true"]` and initially contains `<p>Your content goes here.</p>`. Use `page.frameLocator('iframe.tox-edit-area__iframe').locator('body')` to read and edit content. The hidden textarea is NOT updated while typing or after blurring the editor (observed still "Your content goes here." after replacing the content and clicking outside). `tinymce.triggerSave()` copies the current editor HTML into the textarea (observed `<p>...</p>`, with `data-mce-style` attributes stripped) and `tinymce.get('mce_0').getContent()` returns the editor HTML — these are TinyMCE JavaScript API calls and should be treated as API-only guidance for syncing/asserting the textarea; primary assertions should use the iframe body DOM. The toolbar (`button.tox-toolbar__primary button`) initially exposes, in order: "Undo" and "Redo" (both `aria-disabled="true"`), a format dropdown button (initially `aria-label="Format Paragraph"` and `title="Format Paragraph"`, label text "Paragraph"; its aria-label changes with context to e.g. "Format Heading 1" inside a heading or "Format Bold" with a bold selection, so locate it via `.tox-toolbar__primary button.tox-tbtn--select` or a title/label prefix rather than assuming a fixed aria-label), "Bold", "Italic" (toggle state in `aria-pressed`, initially "false"), "Align left", "Align center", "Align right", "Justify", "Decrease indent" (`aria-disabled="true"` initially) and "Increase indent". The format dropdown opens submenus: Headings (Heading 1 through Heading 6), Inline (Bold, Italic, Underline, Strikethrough, Superscript, Subscript, Code), Blocks (Paragraph, Blockquote, Div, Pre) and Align (Left, Center, Right, Justify). The menubar has File, Edit, View, Insert and Format menus: File -> "New document", "Print..."; Edit -> Undo, Redo, Cut, Copy, Paste, Paste as text, Select all (Undo/Redo disabled initially); View -> only "Visual aids" (there is no source-code or preview view); Insert -> "Horizontal line"; Format -> Bold, Italic, Underline, Strikethrough, Superscript, Subscript, Code, Formats, Blocks, Fonts, Font sizes, Align, Line height, Text color, Background color, Clear formatting. Menu shortcut hints use the platform primary modifier symbol (⌘ on macOS in headless Chromium); use `ControlOrMeta` in Playwright. The status bar shows the current block path (`.tox-statusbar__path` starts as "P"; becomes "H1" in a heading). A resize handle `.tox-statusbar__resize-handle` (aria-label "Press the Up and Down arrow keys to resize the editor.") can be dragged; dragging it down ~80px increased the editor container height from 400px to about 458px while width stayed 968px at the default viewport. Editing behavior observed: clicking the body, pressing ControlOrMeta+A and typing replaces the selected content (typing "Hello TinyMCE world" yields `<p>Hello TinyMCE world</p>`); toolbar Bold on selected text yields `<p><strong>Hello TinyMCE world</strong></p>` and sets Bold `aria-pressed="true"`; Italic adds `<em>` around the selection (`<p><em><strong>Hello TinyMCE world</strong></em></p>`); Align center adds `style="text-align: center;" data-mce-style="text-align: center;"` to the paragraph and sets Align center `aria-pressed="true"`; Undo removes the last alignment while keeping inline formatting and Redo restores it. Keyboard shortcuts observed: ControlOrMeta+B toggles bold off when the selected text is bold (`<p><strong>...</strong></p>` -> `<p>...</p>`), ControlOrMeta+U wraps the selection in `<span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">...</span>`, ControlOrMeta+Z undoes and ControlOrMeta+Y redoes. Selecting Heading 1 from the format dropdown changes the existing paragraph to `<h1>Your content goes here.</h1>` (status path "H1", format button label "Heading 1"), typing then produces `<h1>Title text</h1>`, and choosing Blocks > Paragraph converts it back to `<p>Title text</p>` (status path "P", label "Paragraph"). Selecting all and pressing Backspace clears content to `<p><br data-mce-bogus="1"></p>` (status path "P", Bold aria-pressed false); Insert > Horizontal line produces `<hr><p><br data-mce-bogus="1"></p>`; File > New document resets content to `<p><br data-mce-bogus="1"></p>` with no dialog. Enter creates separate paragraphs (`<p>Line one</p><p>Line two</p>`); selecting all and clicking Increase indent adds `style="padding-left: 40px;" data-mce-style="padding-left: 40px;"` to both paragraphs and enables Decrease indent; Decrease indent removes the padding. Format > Underline wraps selection in the underline span; Format > Clear formatting reduces it back to `<p>Format me</p>`. There is no save button, form submission or persistence: reloading resets the editor to `<p>Your content goes here.</p>` and the textarea value to "Your content goes here.". The page also has the standard "Skip to content" link (#content), home link "/", footer links Elemental Selenium / Sauce Labs, and an unused `#flash-messages` region. Do not automate File > Print... (native print dialog is outside the DOM and was not tested). Each scenario starts from a fresh navigation to /tinymce and waits for TinyMCE to finish initializing.

## Test Scenarios

### 1. Initialization and editor structure

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial editor state and hidden textarea

**File:** `e2e/tinymce/initial-editor-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/tinymce and wait for `.tox-tinymce` to be visible.
    - expect: Page title is "The Internet" and heading level 3 "An iFrame containing the TinyMCE WYSIWYG Editor" is visible.
    - expect: The `.tox.tinymce` editor is visible with role "application" and aria-disabled "false".
    - expect: Menubar buttons "File", "Edit", "View", "Insert" and "Format" are visible.
  2. Inspect the hidden source textarea `#mce_0`.
    - expect: `#mce_0` exists with aria-hidden "true" and computed display "none".
    - expect: `#mce_0` value is "Your content goes here.".
  3. Inspect the editor iframe and body.
    - expect: `iframe#mce_0_ifr` (class "tox-edit-area__iframe") has title "Rich Text Area".
    - expect: The iframe body (`body#tinymce`) has contenteditable "true" and innerHTML exactly `<p>Your content goes here.</p>`.
    - expect: The iframe body is visible and its text is "Your content goes here.".
  4. Inspect initial toolbar and status bar state.
    - expect: `.tox-statusbar__path` text is "P".
    - expect: "Undo", "Redo" and "Decrease indent" buttons have aria-disabled "true".
    - expect: "Bold", "Italic", "Align left", "Align center", "Align right" and "Justify" have aria-pressed "false" and aria-disabled "false".
    - expect: The format dropdown button has label text "Paragraph" (aria-label "Format Paragraph").

#### 1.2. Toolbar buttons and menu structure

**File:** `e2e/tinymce/toolbar-and-menus.spec.ts`

**Steps:**
  1. Navigate to /tinymce and wait for the editor to be visible.
    - expect: `.tox-toolbar__primary` button aria-labels in order are: "Undo", "Redo", "Format Paragraph", "Bold", "Italic", "Align left", "Align center", "Align right", "Justify", "Decrease indent", "Increase indent".
  2. Open the format dropdown button (`.tox-toolbar__primary button.tox-tbtn--select`).
    - expect: Top-level menu items are "Headings", "Inline", "Blocks" and "Align".
    - expect: Hovering "Headings" shows "Heading 1" through "Heading 6".
    - expect: Hovering "Blocks" shows "Paragraph", "Blockquote", "Div" and "Pre".
    - expect: Hovering "Inline" shows "Bold", "Italic", "Underline", "Strikethrough", "Superscript", "Subscript" and "Code".
    - expect: Hovering "Align" shows "Left", "Center", "Right" and "Justify".
  3. Close the dropdown with Escape and inspect each menubar menu.
    - expect: File menu contains "New document" and "Print...".
    - expect: Edit menu contains Undo, Redo, Cut, Copy, Paste, "Paste as text" and "Select all".
    - expect: View menu contains only "Visual aids" (no source code or preview item).
    - expect: Insert menu contains "Horizontal line".
    - expect: Format menu contains Bold, Italic, Underline, Strikethrough, Superscript, Subscript, Code, Formats, Blocks, Fonts, "Font sizes", Align, "Line height", "Text color", "Background color" and "Clear formatting".

### 2. Editing and formatting

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Replace content by typing and sync the hidden textarea (API guidance)

**File:** `e2e/tinymce/replace-content.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, click the iframe body, press ControlOrMeta+A and type "Hello TinyMCE world".
    - expect: The iframe body innerHTML is exactly `<p>Hello TinyMCE world</p>`.
    - expect: The original text "Your content goes here." is no longer present in the iframe body.
    - expect: `.tox-statusbar__path` text is "P".
    - expect: The "Undo" button is enabled (aria-disabled "false").
  2. Check the hidden textarea before any API sync.
    - expect: `#mce_0` value is still "Your content goes here." (TinyMCE does not update the textarea during typing).
  3. Click the page heading to blur the editor and re-check the textarea.
    - expect: The iframe body still contains `<p>Hello TinyMCE world</p>`.
    - expect: `#mce_0` value is still "Your content goes here." (observed no auto-sync on blur).
  4. API-only guidance: invoke `tinymce.triggerSave()` in the page and read the textarea (or call `tinymce.get('mce_0').getContent()`).
    - expect: After `tinymce.triggerSave()`, `#mce_0` value becomes `<p>Hello TinyMCE world</p>`.
    - expect: `tinymce.get('mce_0').getContent()` returns the same HTML `<p>Hello TinyMCE world</p>`.

#### 2.2. Bold, italic, and center alignment with undo and redo

**File:** `e2e/tinymce/bold-italic-align-undo-redo.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, replace the content with "Hello TinyMCE world" (body click, ControlOrMeta+A, type) and select all text with ControlOrMeta+A.
    - expect: Iframe body innerHTML is `<p>Hello TinyMCE world</p>`.
  2. Click the "Bold" toolbar button.
    - expect: Iframe body innerHTML is `<p><strong>Hello TinyMCE world</strong></p>`.
    - expect: The "Bold" button has aria-pressed "true".
    - expect: The "Undo" button has aria-disabled "false".
  3. Click the "Italic" toolbar button.
    - expect: Iframe body innerHTML is `<p><em><strong>Hello TinyMCE world</strong></em></p>`.
    - expect: The "Italic" button has aria-pressed "true".
  4. Click the "Align center" toolbar button.
    - expect: Iframe body innerHTML is `<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>`.
    - expect: The "Align center" button has aria-pressed "true".
  5. Click "Undo".
    - expect: Iframe body innerHTML returns to `<p><em><strong>Hello TinyMCE world</strong></em></p>` (center alignment removed, bold and italic preserved).
  6. Click "Redo".
    - expect: Iframe body innerHTML returns to `<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>`.

#### 2.3. Keyboard shortcuts toggle bold and control undo and redo

**File:** `e2e/tinymce/keyboard-shortcuts.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, replace the content with "Hello TinyMCE world", select all and click the "Bold" toolbar button.
    - expect: Iframe body innerHTML is `<p><strong>Hello TinyMCE world</strong></p>`.
  2. Blur the editor by clicking the page heading, then click back into the body, select all with ControlOrMeta+A and press ControlOrMeta+B.
    - expect: Bold is toggled off: iframe body innerHTML is `<p>Hello TinyMCE world</p>`.
  3. With the text still selected, press ControlOrMeta+U.
    - expect: Iframe body innerHTML is `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world</span></p>`.
  4. Press ControlOrMeta+Z (undo).
    - expect: Iframe body innerHTML returns to `<p>Hello TinyMCE world</p>`.
  5. Press ControlOrMeta+Y (redo).
    - expect: Iframe body innerHTML returns to `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world</span></p>`.

#### 2.4. Switch block format to Heading 1 and back to Paragraph

**File:** `e2e/tinymce/heading-block-format.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, click the format dropdown (`.tox-toolbar__primary button.tox-tbtn--select`), hover "Headings" and click "Heading 1".
    - expect: Iframe body innerHTML is `<h1>Your content goes here.</h1>`.
    - expect: `.tox-statusbar__path` text is "H1".
    - expect: The format dropdown button label text is "Heading 1" and its aria-label is "Format Heading 1".
  2. Click into the iframe body, select all with ControlOrMeta+A and type "Title text".
    - expect: Iframe body innerHTML is `<h1>Title text</h1>`.
  3. Open the format dropdown, hover "Blocks" and click "Paragraph".
    - expect: Iframe body innerHTML is `<p>Title text</p>`.
    - expect: `.tox-statusbar__path` text is "P".
    - expect: The format dropdown button label text is "Paragraph".

#### 2.5. Clear content, insert a horizontal line, and start a new document

**File:** `e2e/tinymce/clear-hr-new-document.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, click into the iframe body, press ControlOrMeta+A and press Backspace.
    - expect: Iframe body innerHTML is exactly `<p><br data-mce-bogus="1"></p>`.
    - expect: `.tox-statusbar__path` text is "P".
    - expect: The "Bold" button has aria-pressed "false".
  2. Open the Insert menu and click "Horizontal line".
    - expect: Iframe body innerHTML is `<hr><p><br data-mce-bogus="1"></p>`.
    - expect: `.tox-statusbar__path` text is "P".
  3. Open the File menu and click "New document".
    - expect: Iframe body innerHTML is reset to `<p><br data-mce-bogus="1"></p>`.
    - expect: No confirmation or other `.tox-dialog` is shown (count 0).
    - expect: The page URL remains https://the-internet.herokuapp.com/tinymce.

#### 2.6. Indent and outdent multiple paragraphs

**File:** `e2e/tinymce/indent-outdent-paragraphs.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, click into the iframe body, select all and type "Line one", press Enter, then type "Line two".
    - expect: Iframe body innerHTML is `<p>Line one</p><p>Line two</p>`.
  2. Select all with ControlOrMeta+A and click the "Increase indent" toolbar button.
    - expect: Iframe body innerHTML is `<p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line one</p><p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line two</p>`.
    - expect: The "Decrease indent" button has aria-disabled "false".
  3. Click the "Decrease indent" toolbar button.
    - expect: Iframe body innerHTML returns to `<p>Line one</p><p>Line two</p>`.

#### 2.7. Underline and clear formatting via the Format menu

**File:** `e2e/tinymce/underline-clear-formatting.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, replace the content with "Format me" and select all with ControlOrMeta+A.
    - expect: Iframe body innerHTML is `<p>Format me</p>`.
  2. Open the Format menu and click "Underline".
    - expect: Iframe body innerHTML is `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Format me</span></p>`.
  3. Open the Format menu and click "Clear formatting".
    - expect: Iframe body innerHTML is `<p>Format me</p>`.

### 3. Persistence and boundaries

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Reload discards edits and resets the editor

**File:** `e2e/tinymce/reload-discards-edits.spec.ts`

**Steps:**
  1. Navigate to /tinymce, wait for the editor, click into the iframe body, select all with ControlOrMeta+A and type "Persist?".
    - expect: Iframe body innerHTML is `<p>Persist?</p>`.
    - expect: The hidden `#mce_0` value is still "Your content goes here." (no save/persistence mechanism).
  2. Reload the page and wait for `.tox-tinymce` to be visible again.
    - expect: Iframe body innerHTML is reset to `<p>Your content goes here.</p>`.
    - expect: `#mce_0` value is reset to "Your content goes here.".
    - expect: The edited text "Persist?" is not present anywhere in the iframe body.
