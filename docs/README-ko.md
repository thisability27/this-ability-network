<div align="center">

# This Ability Network

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/thisability27/this-ability-network/main/assets/image/network-logo-dark.png">
  <img width="220" src="https://raw.githubusercontent.com/thisability27/this-ability-network/main/assets/image/network-logo-light.png" alt="This Ability Network 로고" />
</picture>

[![Hugo 0.170.1](https://img.shields.io/badge/Hugo-0.170.1-FF4088?logo=hugo&logoColor=white)](/tools/go.mod)
[![Hextra 0.13.0](https://img.shields.io/badge/Hextra-0.13.0-525DDC)](/go.mod)
[![Go 1.27.3](https://img.shields.io/badge/Go-1.27.3-007A96?logo=go&logoColor=white)](/go.mod)
[![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-222222?logo=githubpages&logoColor=white)](/tools/go.mod)

[English](/docs/README-en.md) · **[한국어](/docs/README-ko.md)**

로스앤젤레스 비영리단체 This Ability Network와 주요 프로그램인 This Ability Orchestra를 소개하는 한·영 브랜드 페이지입니다. 오케스트라의 공연 기록과 예정 행사, 참여 방법을 안내합니다.

</div>

## 로컬 실행

Hugo는 `tools/go.mod`에 고정되어 Go로 실행하므로 Go 1.27.3만 준비하고 Hugo는 전역에 설치하지 않습니다. `pnpm hugo`가 고정된 버전(`go tool -modfile=tools/go.mod hugo`)을 실행하며, 처음 실행할 때 빌드합니다. 저장소 루트에서 개발 서버를 실행합니다.

```sh
pnpm hugo server --bind 127.0.0.1 --port 8774
```

[영어](http://127.0.0.1:8774/en/)와 [한국어](http://127.0.0.1:8774/ko/) 페이지에서 확인할 수 있습니다.

## 콘텐츠 편집

영어와 한국어 홈은 각각 `content/_index.en.md`와 `content/_index.ko.md`에서 관리합니다. 행사 목록과 상세 페이지는 `content/events/`에, 메뉴 번역은 `i18n/`에, 사이트 설정은 `hugo.toml`에 있습니다. 문구와 이미지 대체 텍스트를 변경할 때는 두 언어를 함께 수정합니다.

이미지 원본과 웹용 파생 이미지는 `assets/image/`에 보관합니다. Hugo 빌드 후에도 기존 `/assets/image/` 주소에서 이미지를 열 수 있습니다.

## 호스팅

`hugo --panicOnWarning`으로 영어와 한국어 페이지를 `public/`에 빌드합니다. 변경이 `main`에 반영되면 GitHub Actions에서 같은 명령으로 빌드해 GitHub Pages에 배포합니다.

## 지속성

CI의 전력 효율을 고려해 GitHub Actions의 `ubuntu-26.04-arm` 러너를 선택했습니다. 사이트 빌드, Pages 게시, 릴리스 Lighthouse 측정, 수동 접근성 검사에 이 ARM64 러너를 사용합니다. GitHub는 일부 클라우드 작업에서 ARM 서버의 전력 효율 이점을 소개합니다. 이 저장소의 작업별 에너지 소비량과 탄소 배출량은 아직 측정하지 않았습니다.

[GitHub ARM64 러너 발표](https://github.blog/news-insights/product-news/arm64-on-github-actions-powering-faster-more-efficient-build-systems/) · [GitHub 호스팅 러너 사양](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [GitHub 에너지 효율 연구](https://github.blog/news-insights/research/developers-want-more-efficient-software-heres-what-over-1000-github-users-told-us-they-need/)

## Optimization

릴리스 태그 배포 후 GitHub Actions가 한영 홈페이지를 측정합니다. 아래 이미지와 표는 최근에 게시한 릴리스 측정값입니다. 전체 보고서는 [배포 워크플로 아티팩트](https://github.com/thisability27/this-ability-network/actions/workflows/pages.yaml)에서 받을 수 있습니다. `github-pages` 환경에서 `v*.*.*` 릴리스 태그의 배포를 허용해야 합니다.

### 영어

<!-- lighthouse:en -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse EN · 모바일" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-en-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse EN · 데스크톱" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-en-desktop.svg"></td>
  </tr>
</table>

| 기기 | 성능 | 접근성 | 권장사항 | 검색엔진 최적화 | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| 모바일 | 98 | 100 | 100 | 100 | 2.16초 |
| 데스크톱 | 100 | 100 | 100 | 100 | 0.44초 |

<!-- /lighthouse:en -->

### 한국어

<!-- lighthouse:ko -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse KO · 모바일" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-ko-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse KO · 데스크톱" src="https://raw.githubusercontent.com/thisability27/this-ability-network/9945c4337e154c7d4de6f82afdbd1da490027130/lighthouse-ko-desktop.svg"></td>
  </tr>
</table>

| 기기 | 성능 | 접근성 | 권장사항 | 검색엔진 최적화 | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| 모바일 | 98 | 100 | 100 | 100 | 2.04초 |
| 데스크톱 | 100 | 100 | 100 | 100 | 0.46초 |

<!-- /lighthouse:ko -->

## 패키지 관리

Corepack과 pnpm을 사용합니다. `package.json`의 `packageManager`가 pnpm 버전을 고정하고, `pnpm-lock.yaml`이 의존성을 고정합니다.

```sh
npm install --global corepack@latest
corepack enable
pnpm install --frozen-lockfile
```

- Node.js 24에는 Corepack이 들어 있지만 Node.js 25 이상에는 없습니다. 첫 명령으로 최신 Corepack을 설치하면 어느 버전에서든 같게 동작합니다.
- pnpm은 `corepack use pnpm@latest`로 최신으로 올립니다. `packageManager`와 `pnpm-lock.yaml`이 함께 바뀌므로 둘 다 검토해 커밋합니다.
- 의존성은 `pnpm add -D <패키지>@<버전>`으로 추가하고, `package.json`의 버전은 고정합니다.

잠긴 환경처럼 Corepack이나 pnpm을 쓸 수 없는 부득이한 경우에는 로컬 검사에 한해 npm을 쓸 수 있습니다.

```sh
npm install --no-package-lock
npx playwright install chromium
npm run test:accessibility
```

- npm은 `pnpm-lock.yaml`을 읽지 않아 하위 의존성 버전이 CI와 다를 수 있습니다. 결과는 참고용으로 보고, 보고하기 전에 pnpm으로 다시 실행합니다.
- `package-lock.json`은 커밋하지 않습니다. `.gitignore`에 들어 있습니다.
- 릴리스(`release:version`)와 의존성 갱신은 pnpm으로만 실행합니다.

## 변경 기록과 버전

Changesets를 사용해 변경 내용을 한글로 기록합니다. 버전별 변경 사항은 [변경 기록](/CHANGELOG.md)에서 확인할 수 있습니다.

1. [패키지 관리](#패키지-관리)에 따라 버전 관리에 필요한 개발 도구를 설치합니다.
2. 변경이 있을 때 `pnpm changeset`을 실행하고 변경에 맞는 `patch`, `minor`, `major`를 선택합니다.
3. `pnpm changeset:status`로 예정된 버전을 확인합니다.
4. 릴리스할 때만 `pnpm release:version`을 실행해 버전, 잠금 파일, `CHANGELOG.md`를 갱신합니다. 생성된 변경을 검토한 뒤 릴리스 커밋과 버전 태그를 만듭니다.

## 접근성

로컬 검사 명령과 화면 낭독 검증 항목은 [접근성 검증 안내](/docs/ACCESSIBILITY-ko.md)에서 확인할 수 있습니다.

## 라이선스

This Ability Network가 작성한 사이트 구현 코드와 관련 기술 문서에는 [MIT 라이선스](../LICENSE.md)를 적용합니다. Hugo 템플릿, 스타일시트, 스크립트, 빌드 및 CI 설정이 포함됩니다.

기관명과 로고 등 브랜드 자산, 사이트에 게시하는 글, 공연 사진과 포스터는 MIT 적용 범위에서 제외합니다. 해당 자료의 이용 조건은 각 권리자의 고지를 따릅니다. Hextra와 글꼴을 포함한 외부 의존성 및 자료에는 각자의 라이선스가 적용됩니다.

`LICENSE.md`에는 표준 MIT 문구만 둡니다. 적용 범위와 제외 자료는 이 절의 설명을 따르므로, 저장소의 파일을 다시 사용할 때는 함께 확인해 주세요.

다음 템플릿은 [Hextra](https://github.com/imfing/hextra) v0.13.0을 바탕으로 수정했습니다: [`layouts/_partials/navbar.html`](../layouts/_partials/navbar.html), [`layouts/hextra-home.html`](../layouts/hextra-home.html), [`preview-overrides/layouts/_partials/navbar.html`](../preview-overrides/layouts/_partials/navbar.html). Hextra에서 가져온 부분에는 아래 저작권 및 라이선스 고지가 적용됩니다.

<details>
<summary>Hextra 라이선스 고지</summary>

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
