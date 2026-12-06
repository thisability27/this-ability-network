---
"this-ability-network": patch
---

패키지 관리를 npm에서 Corepack과 pnpm으로 옮깁니다. `packageManager`에 pnpm 버전을 고정하고 `pnpm-lock.yaml`로 잠금 파일을 바꿉니다. CI는 pnpm 저장소와 Playwright 브라우저를 캐시하고 `--frozen-lockfile`로 설치합니다.
