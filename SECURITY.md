# 보안 정책 / Security Policy

**[한국어](#한국어)** · [English](#english)

## 한국어

### 지원 범위

| 대상 | 보안 업데이트 |
| --- | --- |
| [현재 운영 사이트](https://this.ability-net.work/)와 기본 브랜치 `main` | 지원 |
| 이전 배포본 및 릴리스 태그, 미리보기 전용 브랜치 | 별도 보안 패치 미제공 |

사이트 코드, 의존성 사용 방식, 빌드 및 배포 설정으로 인해 운영 사이트나 저장소에 영향이 생기는 취약점을 제보해 주세요. Hugo, Hextra 등 외부 프로젝트 자체에서 발생하는 취약점은 해당 프로젝트의 보안 제보 경로를 이용해 주세요.

### 취약점 제보

GitHub에서 [취약점 비공개 제보](https://github.com/thisability27/this-ability-network/security/advisories/new)를 열어 한국어 또는 영어로 작성해 주세요. GitHub로 제보하기 어려우면 [사이트 문의 이메일](mailto:info@thisabilitynetwork.com?subject=Security%20vulnerability%20report)로 간단한 개요만 보내고 민감한 세부 정보를 전달할 방법을 요청해 주세요. 공개 이슈, PR, 댓글에는 취약점 세부 정보를 올리지 말아 주세요.

- 영향받는 페이지 URL 또는 저장소 경로와 확인한 커밋이나 버전(아는 경우)
- 관찰한 동작과 예상한 동작, 예상되는 보안 영향
- 문제를 확인할 수 있는 최소 재현 절차와 필요한 환경 정보

첨부 자료에서 개인정보, 인증 정보, 토큰을 가려 주세요.

### 제보 처리

접수 후 7영업일 이내에 첫 회신을 드리는 것을 목표로 합니다. 검토 결과와 조치 진행 상황은 제보한 비공개 채널에서 안내합니다. 검토가 길어지면 다음 안내 예정 시점을 공유합니다.

취약점이 확인되면 수정 또는 완화 방법을 검토하고, 공개가 필요하면 제보자와 시점을 조율합니다. 중복이거나 지원 범위를 벗어나는 등 제보를 수용하기 어려운 경우에는 가능한 범위에서 이유를 안내합니다.

## English

### Supported versions

| Scope | Security updates |
| --- | --- |
| [Current production site](https://this.ability-net.work/) and the default branch, `main` | Supported |
| Previous deployments and release tags, and preview-only branches | No separate security patches |

Report vulnerabilities affecting the production site or this repository through site code, the way the site uses a dependency, or its build and deployment configuration. For vulnerabilities in upstream projects such as Hugo or Hextra, use the upstream project's security reporting channel.

### Reporting a vulnerability

Use GitHub to [report a vulnerability privately](https://github.com/thisability27/this-ability-network/security/advisories/new) in Korean or English. If you cannot report through GitHub, send a brief summary to the [site contact email](mailto:info@thisabilitynetwork.com?subject=Security%20vulnerability%20report) and ask how to share sensitive details securely. Keep vulnerability details out of public issues, pull requests, and comments.

- Affected page URL or repository path, with the commit or version if known
- Observed and expected behavior, and the potential security impact
- Minimal steps to reproduce the issue and any relevant environment details

Redact personal information, credentials, and tokens from attachments.

### What to expect

We aim to send an initial reply within seven business days. We'll share the review outcome and progress through the same private channel. If the review takes longer, we'll let you know when to expect the next update.

If we confirm the vulnerability, we'll look at fixes or mitigations and coordinate the disclosure timing with you when public disclosure is needed. If we close a report as a duplicate, out of scope, or otherwise decline it, we'll explain why where possible.
