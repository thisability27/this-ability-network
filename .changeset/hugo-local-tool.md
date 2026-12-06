---
"this-ability-network": patch
---

Hugo를 전역 설치 대신 `tools/go.mod`에 고정해 `pnpm hugo`와 빌드 스크립트가 같은 버전을 쓰게 합니다. CI의 Hugo 내려받기 단계를 없애고 Dependabot이 버전을 갱신하게 합니다.
