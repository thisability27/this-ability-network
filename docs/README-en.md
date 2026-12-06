<div align="center">

# This Ability Network

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/thisability27/this-ability-network/main/assets/image/network-logo-dark.png">
  <img width="220" src="https://raw.githubusercontent.com/thisability27/this-ability-network/main/assets/image/network-logo-light.png" alt="This Ability Network logo" />
</picture>

[![Hugo 0.170.1](https://img.shields.io/badge/Hugo-0.170.1-FF4088?logo=hugo&logoColor=white)](/tools/go.mod)
[![Hextra 0.13.0](https://img.shields.io/badge/Hextra-0.13.0-525DDC)](/go.mod)
[![Go 1.27.3](https://img.shields.io/badge/Go-1.27.3-007A96?logo=go&logoColor=white)](/go.mod)
[![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-222222?logo=githubpages&logoColor=white)](/tools/go.mod)

**[English](/docs/README-en.md)** · [한국어](/docs/README-ko.md)

This bilingual brand site introduces This Ability Network, a Los Angeles nonprofit, and its main program, This Ability Orchestra. It shares the orchestra’s performances, upcoming events, and ways to get involved.

</div>

## Run Locally

Hugo is pinned in `tools/go.mod` and runs through Go, so install Go 1.27.3 and no global Hugo. `pnpm hugo` runs the pinned version (`go tool -modfile=tools/go.mod hugo`), and the first run builds it. Start the development server from the repository root.

```sh
pnpm hugo server --bind 127.0.0.1 --port 8774
```

Open the [English](http://127.0.0.1:8774/en/) or [Korean](http://127.0.0.1:8774/ko/) site.

## Editing Content

Edit the English and Korean home pages in `content/_index.en.md` and `content/_index.ko.md`, respectively. The event archive and event pages are in `content/events/`, menu translations are in `i18n/`, and site settings are in `hugo.toml`. Update both languages when changing copy or image alt text.

Original images and web-ready variants are stored in `assets/image/`. The existing `/assets/image/` URLs continue to work after a Hugo build.

## Hosting

Run `hugo --panicOnWarning` to build the English and Korean pages into `public/`. When changes reach `main`, GitHub Actions runs the same command and deploys the output to GitHub Pages.

## Sustainability

We chose the `ubuntu-26.04-arm` GitHub Actions runner with energy efficiency in mind. It runs the site build, Pages deployment, release Lighthouse audits, and manually triggered accessibility checks. GitHub reports power-efficiency benefits for some cloud workloads on Arm servers. We have yet to measure this repository’s energy use or carbon emissions per job.

[GitHub’s ARM64 runner announcement](https://github.blog/news-insights/product-news/arm64-on-github-actions-powering-faster-more-efficient-build-systems/) · [GitHub-hosted runner specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [GitHub’s energy-efficiency research](https://github.blog/news-insights/research/developers-want-more-efficient-software-heres-what-over-1000-github-users-told-us-they-need/)

## Optimization

GitHub Actions measures the deployed English and Korean homepages after each release tag. The images and tables below show the latest published release audit. Full reports are available in the [deployment workflow artifacts](https://github.com/thisability27/this-ability-network/actions/workflows/pages.yaml). The `github-pages` environment must allow release tags matching `v*.*.*`.

### English

<!-- lighthouse:en -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse EN · Mobile" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-en-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse EN · Desktop" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-en-desktop.svg"></td>
  </tr>
</table>

| Device | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 100 | 2.16 s |
| Desktop | 100 | 100 | 100 | 100 | 0.44 s |

<!-- /lighthouse:en -->

### Korean

<!-- lighthouse:ko -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse KO · Mobile" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-ko-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse KO · Desktop" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-ko-desktop.svg"></td>
  </tr>
</table>

| Device | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 100 | 2.04 s |
| Desktop | 100 | 100 | 100 | 100 | 0.46 s |

<!-- /lighthouse:ko -->

## Package Management

Use Corepack and pnpm. The `packageManager` field in `package.json` pins the pnpm version, and `pnpm-lock.yaml` pins the dependencies.

```sh
npm install --global corepack@latest
corepack enable
pnpm install --frozen-lockfile
```

- Node.js 24 ships Corepack, but Node.js 25 and later do not. Installing the latest Corepack with the first command works on every version.
- Keep pnpm current with `corepack use pnpm@latest`. It updates `packageManager` and `pnpm-lock.yaml` together. Review and commit both.
- Run `pnpm add -D <package>@<version>` to add a dependency, and keep `package.json` versions exact.

If you cannot use Corepack or pnpm, such as in a locked-down environment, npm works for local checks.

```sh
npm install --no-package-lock
npx playwright install chromium
npm run test:accessibility
```

- npm ignores `pnpm-lock.yaml`, so transitive dependency versions can differ from CI. Treat results as a reference and rerun with pnpm before you report them.
- Do not commit `package-lock.json`. It is listed in `.gitignore`.
- Run releases (`release:version`) and dependency updates with pnpm only.

## Changelog and Versioning

Use Changesets to record changes in Korean. See [the changelog](/CHANGELOG.md) for release notes.

1. Install the versioning tools as described in [Package Management](#package-management).
2. For each change, run `pnpm changeset` and select the appropriate `patch`, `minor`, or `major` bump.
3. Run `pnpm changeset:status` to check the planned version.
4. At release time, run `pnpm release:version` to update the version, lockfile, and `CHANGELOG.md`. Review the generated changes, then create the release commit and version tag.

## Accessibility

See the [accessibility testing guide](/docs/ACCESSIBILITY-en.md) for local checks and the manual screen reader checklist.

## License

The site implementation and related technical documentation authored by This Ability Network are available under the [MIT License](../LICENSE.md). This includes Hugo templates, stylesheets, scripts, and build and CI configuration.

The MIT License excludes branding such as the organization name and logos, published site copy, concert photos, and posters. Those materials are subject to the terms of their respective rights holders. Third-party dependencies and materials, including Hextra and fonts, retain their own licenses.

`LICENSE.md` contains only the standard MIT text. This section defines what it covers and what it excludes, so please read both before reusing files from this repository.

These templates are modified from [Hextra](https://github.com/imfing/hextra) v0.13.0: [`layouts/_partials/navbar.html`](../layouts/_partials/navbar.html), [`layouts/hextra-home.html`](../layouts/hextra-home.html), [`preview-overrides/layouts/_partials/navbar.html`](../preview-overrides/layouts/_partials/navbar.html). The copyright and license notice below applies to the portions taken from Hextra.

<details>
<summary>Hextra license notice</summary>

```text
MIT License

Copyright (c) 2023 Xin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
