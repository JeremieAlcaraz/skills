# CodePen Single HTML Checklist

- The output directory contains an `index.html` file.
- `index.html` includes the original pen HTML inside `<body>`.
- `index.html` includes CSS inside a `<style>` tag; prefer compiled preview CSS over preprocessor source.
- `index.html` includes the pen JavaScript inside a final inline `<script>` tag.
- External dependency scripts discovered from the CodePen preview are preserved before the inline pen script.
- CodePen runtime-only scripts such as `stopExecutionOnTimeout` are excluded.
- The file opens from `file://` without requiring a local dev server. Internet may still be required for CDN dependencies unless those dependencies are separately vendored.
- Validate by opening the generated file in Chrome and checking that core globals such as `window.gsap` or `window.jQuery` exist when the pen depends on them.
