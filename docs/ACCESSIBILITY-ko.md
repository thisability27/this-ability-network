# 접근성 검증

[English](ACCESSIBILITY-en.md) · **[한국어](ACCESSIBILITY-ko.md)**

## 자동 검사

저장소 루트에서 Go(고정된 Hugo를 실행합니다), Node.js, Python 3를 사용할 수 있는 상태로 실행합니다. Corepack 설정과 npm 대체 방법은 [패키지 관리](README-ko.md#패키지-관리)를 참고합니다.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test:accessibility
```

검사는 `scripts/build-pages.mjs`로 운영 빌드와 `/preview/` 미리보기를 만들어 8776 포트에서 제공합니다. 포트를 이미 쓰고 있으면 `TAO_TEST_PORT`로 바꿉니다. 한·영 홈·행사 목록·상세 페이지를 검사합니다. `tests/preview.spec.mjs`는 운영과 미리보기의 메가 메뉴, 메가 푸터, 국가 페이지와 미리보기의 로고 전환을, `tests/home.spec.mjs`는 홈의 링크 강조와 오선 애니메이션 정지, 동작 줄이기를 확인합니다. 모바일 320px와 어두운 테마의 홈·행사 목록도 확인합니다. CI에서는 자동으로 실행하지 않으며, 필요할 때 GitHub Actions의 `Accessibility checks`를 수동으로 실행합니다(`gh workflow run accessibility.yaml --ref <브랜치>`).

## WCAG 2.2 규칙 기반 검증

기준은 W3C 권고안 WCAG 2.2(2024-12-12)의 A와 AA 성공 기준입니다(4.1.1은 삭제되어 제외). WCAG 3.0은 초안이라 쓰지 않습니다.

```sh
pnpm test:wcag
```

`pnpm test:accessibility`와 수동으로 실행하는 접근성 CI도 같은 테스트를 포함합니다.

- `docs/wcag-coverage.json`은 55개 기준 각각의 처리 방식을 기록합니다. axe-core 규칙, 자체 규칙(`script`), 수동 점검(`manual`), 해당 없음(`na`) 중 하나 이상이 있어야 합니다.
- `scripts/wcag-rules.mjs`는 axe-core가 잡지 못하는 항목을 Playwright로 검사합니다. 포커스 링 대비(1.4.11, 2.4.7), 고정 내용에 가려진 포커스(2.4.11), 메뉴가 열린 상태의 터치 대상 크기(2.5.8), 320px 리플로(1.4.10), 글자 간격 조정 시 잘림(1.4.12)을 확인하고, 위반하면 기준 번호, selector, 측정값을 출력합니다.
- 입력 컨트롤, 드래그 요소, 영상과 음성이 생기면 `no-form-controls`, `no-drag-interaction`, `no-media`가 실패합니다. 3.3.7, 3.3.8, 2.5.7 등의 해당 없음 판단을 다시 해야 한다는 신호입니다.
- `tests/wcag-coverage.spec.mjs`는 매핑의 axe 규칙 id와 script id가 실제로 존재하는지, A와 AA 기준이 빠지지 않았는지, 설치된 axe-core에 매핑되지 않은 규칙이 없는지 확인합니다. axe-core를 올리면 이 테스트가 변경을 알려 줍니다.
- `.agents/skills/wcag22-check`가 이 순서를 안내합니다. AccessLint 스킬은 표본 점검과 탐색에, 이 검증은 기준별 회귀 확인에 씁니다.

### 한계

자동 검사는 WCAG 준수를 보증하지 않습니다. 매핑에서 `manual`로 남은 기준(대체 텍스트의 적절성, 읽기 순서, 키보드 트랩, 호버 콘텐츠 등)과 스크린리더 낭독은 아래 수동 검사로 사람이 확인해야 합니다. 자체 규칙은 대표 페이지와 UI 상태(모바일 메뉴, 드롭다운)만 다룹니다.

## 읽기 모드 자동 진단

실행 범위와 결과 해석은 [reading-mode-audit 스킬](../.agents/skills/reading-mode-audit/SKILL.md)을 따릅니다.

`pnpm test:reading-mode`로 영어와 한국어 사이트맵에 있는 모든 페이지와 한영 공용 404 페이지를 검사합니다. 전체 접근성 워크플로에도 포함됩니다.

- 제목, 본문 문단과 링크, 이미지와 대체 텍스트가 빠지거나 메뉴와 푸터가 본문에 섞이면 테스트가 실패합니다.
- 로그의 `candidate`는 Mozilla의 읽기 모드 후보 판정이고, `navigation`은 추출에 섞인 탐색 영역입니다. 브라우저별 버튼 표시나 실제 음성 낭독과는 별도 결과입니다.
- 페이지별 결과는 해당 테스트의 `readability.json` 첨부로도 남습니다. 도구에서 읽을 JSON 파일을 만들려면 `pnpm --silent test:reading-mode --reporter=json > reading-mode-results.json`을 실행합니다.

## 브라우저 인쇄 비교

`node scripts/audit-home-print.mjs http://127.0.0.1:8780/preview/ /tmp/tao-home-print-audit`로 실행 중인 한영 홈을 Chrome과 Edge에서 각각 인쇄합니다. Node.js, Playwright, Chrome, Edge와 Poppler의 `pdftotext`가 필요합니다. Edge 실행 파일을 따로 지정하려면 `TAO_EDGE_PATH`를 사용합니다.

PDF와 추출한 텍스트, 제목·연락처 보존 여부, 브라우저 간 텍스트 비교, 페이지 경계를 벗어난 글자의 위치를 JSON으로 저장합니다. A4 인쇄에는 사방 12mm 여백을 사용합니다. 애니메이션 타이밍에 따라 장식이 달라지는 것을 피하도록 동작 줄이기를 사용합니다. 본문 추출과 한영 홈 인쇄 4개 조합이 모두 통과해야 검증을 완료합니다. 브라우저 내장 읽기 모드와 화면 낭독은 필요할 때 수동으로 확인하고 별도로 기록합니다.

## 홈 탐색 항목

메가 메뉴와 메가 푸터의 홈 열은 실제로 렌더링되는 홈의 H2와 H3 제목을 본문 순서로 가져옵니다. H2는 기본 링크, H3는 들여쓴 하위 링크로 표시합니다. 한영 제목에 같은 명시적 앵커 ID를 지정하면 언어별 제목이 자동으로 반영됩니다. 이미 등록된 메뉴 이름은 짧은 표시 이름으로 우선 사용합니다. H4 이하의 행사 카드 제목 등은 홈 탐색에 표시하지 않습니다.

## 표준 컴포넌트 호환성

파비콘은 Hextra 기본 경로를 사용합니다. 푸터는 기본 템플릿과 문서화된 `custom/footer.html` 확장 지점을 사용하며, 언어·테마 전환이 탐색 링크보다 먼저 표시됩니다. 국가 상세는 기본 단일 페이지 레이아웃과 H1을 사용합니다.

상단 메뉴의 여러 열 동시 펼침, 루트 주소의 저장 언어·쿼리·앵커 복원, 히어로 확대 첫 프레임의 크롭은 사이트 동작을 보존하는 확장입니다. Hextra를 올릴 때는 한영 운영·미리보기에서 메뉴와 푸터 링크 일치, 언어 복원, PhotoSwipe 초기화와 크롭을 다시 확인합니다.

## 수동 검사

- Safari와 VoiceOver로 두 언어의 홈과 행사 상세에서 랜드마크, 제목, 이미지, 포스터 본문을 차례로 탐색합니다. 로고 링크가 단체명으로 읽히는지, 사진 확대 창의 제목과 버튼이 현재 언어로 읽히는지 확인합니다.
- Chrome 읽기 모드에서 네트워크 소개와 행사 주소를 찾고, 소리 내어 읽기로 한·영 본문과 제목의 읽기 순서를 확인합니다.
- 모바일 폭에서 닫힌 메뉴를 Tab으로 건너뛰는지 확인합니다. 메뉴와 확대 창을 Enter로 열고 Escape로 닫은 뒤 포커스가 원래 버튼 또는 사진으로 돌아오는지 확인합니다.
- 결과에는 브라우저와 낭독 도구, 언어, 확인한 경로, 실제 낭독 여부를 기록합니다. Mozilla Readability 검사는 본문 추출을 확인합니다.

## AccessLint 스킬

검토한 [AccessLint 소스 리비전](https://github.com/AccessLint/skills/tree/2e9d7336678302d0bc08848e92542560295b34d3)에서 세 스킬과 공통 방법론을 프로젝트의 `.agents/skills/`에 설치합니다. 이 체크아웃에서 다음 명령을 실행합니다.

```sh
source_dir=$(mktemp -d)
git clone https://github.com/AccessLint/skills "$source_dir"
git -C "$source_dir" checkout --detach 2e9d7336678302d0bc08848e92542560295b34d3
for skill in accessibility-audit accessibility-scan accessibility-inspect shared; do
  test ! -e ".agents/skills/$skill" || continue
  cp -R "$source_dir/plugins/accesslint/skills/$skill" .agents/skills/
done
```

정기 점검에는 `accessibility-audit`의 표본 선정 절차를, 특정 페이지의 키보드·포커스 점검에는 `accessibility-inspect`를 사용합니다. `accessibility-scan`은 AccessLint CLI로 별도 진단을 실행할 때 사용합니다.
