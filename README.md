# JS Field Guide

A bilingual (English / Traditional Chinese), interactive static companion for an 11-module JavaScript course. It covers the full arc from the first `console.log` to error handling and validation.

![JS Field Guide — Traditional Chinese desktop preview](preview.png)

**Live pages**

- GitHub Pages: <https://flowingriverart.github.io/js-field-guide/>
- Google Sites: _to be added after publishing_

## What is inside

- A responsive, dependency-free landing page built with semantic HTML, modern CSS and vanilla JavaScript.
- An EN / 繁體中文 toggle that remembers the visitor's choice.
- An 11-module roadmap with a local progress tracker (`localStorage`); no account or backend is required.
- A five-question "Predict the output" quiz with instant explanations, scoring and a retry option.
- A study toolkit with three debugging habits.
- Accessible landmarks, keyboard focus styles, reduced-motion support and a print stylesheet.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page content in both languages |
| `styles.css` | Responsive editorial design |
| `app.js` | Language toggle, hero demo, progress tracker and quiz |
| `favicon.svg` | Inline SVG site icon |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is |

## Preview locally

Open `index.html` in any modern browser, or run a tiny local server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Publishing

This folder is the complete GitHub Pages site root. Pushing it to the `main` branch of `flowingriverart/js-field-guide` publishes it at <https://flowingriverart.github.io/js-field-guide/>.

No frameworks, build step, cookies, analytics or external assets are used. The only outbound links are to the class hub and this repository.
