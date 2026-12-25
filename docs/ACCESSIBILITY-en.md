# Accessibility testing

**[English](ACCESSIBILITY-en.md)** · [한국어](ACCESSIBILITY-ko.md)

## Automated checks

Run these commands from the repository root with Go (which runs the pinned Hugo), Node.js, and Python 3 available. See [package management](README-en.md#package-management) for Corepack setup and the npm fallback.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test:accessibility
```

The tests use `scripts/build-pages.mjs` to build and serve the production site and the `/preview/` site on port 8776. Set `TAO_TEST_PORT` if that port is in use. The tests cover the home page, event listing, and event detail pages in both languages. `tests/preview.spec.mjs` checks the mega menu, mega footer, and country pages in both builds, plus logo switching in the preview. `tests/home.spec.mjs` checks link emphasis, pausing the musical staff animation, and reduced motion on the home page. The checks also cover the home page and event listing at 320 px and in dark mode. CI runs these checks on demand through the **Accessibility checks** workflow (`gh workflow run accessibility.yaml --ref <branch>`).

## WCAG 2.2 rule-based checks

The checks use the Level A and AA success criteria in the W3C WCAG 2.2 Recommendation (2024-12-12). WCAG 2.2 removed criterion 4.1.1. WCAG 3.0 is still a draft.

```sh
pnpm test:wcag
```

The same checks run with `pnpm test:accessibility` and the manually triggered accessibility workflow.

- `docs/wcag-coverage.json` maps all 55 criteria to one or more approaches: an axe-core rule, a custom rule (`script`), a manual check (`manual`), or a finding that the criterion does not apply (`na`).
- `scripts/wcag-rules.mjs` uses Playwright to check behavior outside axe-core's coverage. It checks focus ring contrast (1.4.11, 2.4.7), focus obscured by fixed content (2.4.11), touch target size with menus open (2.5.8), reflow at 320 px (1.4.10), and clipping when text spacing changes (1.4.12). Failures report the criterion number, selector, and measured value.
- If the site introduces input controls, draggable elements, or audio or video, the corresponding `no-form-controls`, `no-drag-interaction`, or `no-media` checks fail. Revisit the applicability of criteria such as 3.3.7, 3.3.8, and 2.5.7 when these checks fail.
- `tests/wcag-coverage.spec.mjs` verifies that mapped axe and script rule IDs exist, all Level A and AA criteria are covered, and every rule in the installed axe-core version is mapped. This test flags coverage changes when axe-core is updated.
- The `.agents/skills/wcag22-check` skill guides this workflow. Use the AccessLint skills for sample-based and exploratory checks, and use this workflow to check for regressions against individual criteria.

### Limits

Automated checks cannot establish WCAG conformance on their own. Use the manual checks below to review the criteria marked `manual`, such as the quality of alternative text, reading order, keyboard traps, and hover content, and to verify screen reader output. Custom rules cover representative pages and interface states such as mobile menus and dropdowns.

## Automated reading mode checks

See the [reading-mode-audit skill](../.agents/skills/reading-mode-audit/SKILL.md) for the test scope and how to interpret results.

Run `pnpm test:reading-mode` to check every page in the English and Korean sitemaps and the bilingual 404 page. The full accessibility workflow includes these tests.

- A test fails if extraction omits a title, body paragraph, link, image, or alternative text, or includes menu or footer content in the article.
- In the logs, `candidate` records whether Mozilla considers a page eligible for reading mode. `navigation` records navigation content included in the extraction. These results concern text extraction, while browser controls and actual spoken output require manual checks.
- Each page attaches its results as `readability.json`. To save a JSON report for other tools, run `pnpm --silent test:reading-mode --reporter=json > reading-mode-results.json`.

## Compare browser print output

Run `node scripts/audit-home-print.mjs http://127.0.0.1:8780/preview/ /tmp/tao-home-print-audit` against a running preview to print the English and Korean home pages in Chrome and Edge. It requires Node.js, Playwright, Chrome, Edge, and Poppler's `pdftotext`. Use `TAO_EDGE_PATH` to specify a separate Edge executable.

The script saves PDFs, extracted text, and a JSON report with title and contact retention, text differences between browsers, and the positions of text outside page bounds. It prints on A4 with 12 mm margins on all sides and enables reduced motion to keep decorative elements consistent. Complete the audit only when both CLI checks pass, including all four browser and language combinations for printing. Record any manual browser reader mode or screen reader checks separately.

## Home navigation

The home column in the mega menu and mega footer uses the rendered H2 and H3 headings in page order. H2 headings appear as primary links and H3 headings as indented child links. Give corresponding English and Korean headings the same explicit anchor ID to pick up the localized title automatically. Existing menu entries keep their configured short labels. H4 and deeper headings, such as event card titles, stay out of the home navigation.

## Compatibility with standard components

The favicon uses Hextra's default path. The footer uses the default template and the documented `custom/footer.html` extension point, with language and theme controls before the navigation links. Country detail pages use the default single-page layout and H1.

Site extensions let multiple navbar columns open at once, restore the saved language and preserve the query string and fragment at the root URL, and retain the crop on the first frame of the hero zoom. When upgrading Hextra, recheck menu and footer consistency, language restoration, PhotoSwipe initialization, and cropping in English and Korean on both the production and preview sites.

## Manual checks

- Use Safari and VoiceOver to navigate landmarks, headings, images, and poster text on the home and event detail pages in both languages. Check that the logo link reads as the organization name and that the photo viewer title and buttons are read in the current language.
- In Chrome Reading mode, find the network introduction and event address. Use read aloud to check the order of the body text and headings in both languages.
- At a mobile viewport width, check that Tab skips the closed menu. Open the menu and photo viewer with Enter, close them with Escape, and check that focus returns to the original button or photo.
- Record the browser, screen reader, language, paths checked, and whether you verified spoken output. The Mozilla Readability check verifies text extraction.

## AccessLint skills

Install the three skills and shared methodology from the reviewed [AccessLint source revision](https://github.com/AccessLint/skills/tree/2e9d7336678302d0bc08848e92542560295b34d3) into the project's `.agents/skills/`. Run these commands from this checkout.

```sh
source_dir=$(mktemp -d)
git clone https://github.com/AccessLint/skills "$source_dir"
git -C "$source_dir" checkout --detach 2e9d7336678302d0bc08848e92542560295b34d3
for skill in accessibility-audit accessibility-scan accessibility-inspect shared; do
  test ! -e ".agents/skills/$skill" || continue
  cp -R "$source_dir/plugins/accesslint/skills/$skill" .agents/skills/
done
```

Use `accessibility-audit` to select samples for routine reviews and `accessibility-inspect` to check keyboard and focus behavior on a specific page. Use `accessibility-scan` when running a separate diagnosis with the AccessLint CLI.
