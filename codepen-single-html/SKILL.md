---
name: codepen-single-html
description: Extracts a CodePen pen into a local standalone index.html by using browser automation to capture the editor HTML, compiled CSS, JavaScript, and external dependencies. Use when the user asks to récupérer, clone, export, save, or convert a CodePen into one directly openable HTML file. Do not use for general scraping unrelated to CodePen or for rebuilding designs from screenshots.
---

# CodePen Single HTML Export

## Goal

Produce a local folder containing a single `index.html` that can be opened directly in a browser. The file must inline the pen's HTML, compiled CSS, and JavaScript, while preserving external dependency script tags required by the CodePen preview.

## Procedure

**Step 1: Prepare the target**
1. Extract the CodePen URL from the user request.
2. Choose an output directory. Prefer a descriptive directory under the current working directory or `~/Downloads`, such as `codepen-<slug>`.
3. If the user requested a specific directory, use that directory.

**Step 2: Run the extractor**
1. Execute:
   ```bash
   node ~/code/agents/skills/codepen-single-html/scripts/extract-codepen-single-html.mjs "<codepen-url>" "<output-dir>"
   ```
2. The script starts/reuses Chrome through the browser-tools skill, opens the CodePen editor, reads the three CodeMirror panes, reads the preview iframe for compiled CSS and dependency scripts, then writes `<output-dir>/index.html`.
3. Treat the path printed on stdout as the generated file.

**Step 3: Validate the result**
1. Open the generated file in Chrome with browser-tools or another browser command.
2. Check that `document.title` is correct and the visible page content is not the CodePen editor shell.
3. For pens with dependencies, verify expected globals when obvious, for example `!!window.gsap` or `!!window.jQuery`.
4. Read `references/checklist.md` if the export seems incomplete or if the user needs assurance about what is included.

**Step 4: Report concisely**
1. Return only the output folder and `index.html` path unless the user asked for details.
2. Mention that CDN dependencies still require internet if external scripts were preserved.

## Error Handling

* If CodePen blocks plain HTTP requests, do not scrape with `curl`; use the extractor/browser automation flow.
* If `.CodeMirror` is not found, start Chrome with `~/code/agents/skills/browser-tools/start.js`, navigate to the URL, wait for the editor to finish loading, and retry.
* If the preview iframe is unavailable, still write `index.html` with the editor CSS, then warn that CSS preprocessors may not have been compiled.
* If the local file opens but animation is missing, inspect missing CDN scripts in the browser console and verify the generated dependency script tags.
