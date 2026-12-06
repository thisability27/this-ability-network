# 방문 통계 설정 기록

Google Analytics와 Google Tag Manager의 설정 중 개인정보 처리방침과 연결된 값을 기록합니다. 이 문서는 기록일 뿐이며, 고쳐도 Google 설정은 바뀌지 않습니다.

## 식별자

| 항목 | 값 |
| --- | --- |
| GA4 속성 | This Ability Network |
| GA4 측정 ID | `G-FV4YS9HRB9` |
| GTM 컨테이너 ID | `GTM-KCN4WHFF` |
| 컨테이너 ID 주입 | GitHub Actions 저장소 변수 `GTM_CONTAINER_ID`, 빌드 환경 변수 `HUGO_GTM_CONTAINER_ID` |

## 데이터 보관

위치: 관리(Admin) > Data collection and modification > Data retention

| 설정 | 값 |
| --- | --- |
| Event data retention | 14 months |
| User data retention | 14 months |
| Reset on new user activity | 켜짐 |

확인일: 2026-12-06, 관리 화면에서 확인.

초기화가 켜져 있으므로 이용자 데이터의 14개월은 마지막 활동부터 계산합니다.

## 사이트 코드의 동의 설정

- 동의한 경우에만 GTM을 불러옵니다.
- `analytics_storage`는 허용, `ad_storage`, `ad_user_data`, `ad_personalization`은 거부로 설정합니다.
- 동의와 거부는 180일 동안 유지합니다. 동의 버전은 `hugo.toml`의 `params.taoConsent.version`입니다.

## 아직 확인하지 않은 항목

- Google signals, 데이터 공유, 광고 제품 연결 설정
- GTM 컨테이너의 태그 구성. 관리 화면에서 JSON으로 내보내 보관할 수 있으며, 아직 내보내지 않았습니다.

## 값이 바뀌면

1. 이 문서의 값과 확인일을 갱신합니다.
2. 한영 개인정보 처리방침(`content/about/privacy/`)을 맞춥니다.
3. 수집 항목, 목적, 받는 곳이 늘거나 보관 기간이 길어지면 `params.taoConsent.version`을 올립니다.

API 인증 키 파일은 저장소에 커밋하지 않습니다.

## 개인정보 처리방침 갱신일

한영 처리방침의 최종 갱신일은 GitHub Actions 저장소 변수 `PRIVACY_UPDATED_DATE`로 관리합니다.
날짜(`YYYY-MM-DD`) 또는 UTC 오프셋을 포함한 RFC 3339 시각을 설정합니다. 시각은 `America/Los_Angeles`의 날짜로 표시되며 겨울에는 UTC-08:00, 여름에는 UTC-07:00입니다. 변경한 뒤 GitHub Pages 배포 워크플로를 다시 실행하면 일반 사이트와 미리보기에 함께 반영됩니다.
로컬에서는 `scripts/build-pages.mjs`를 실행할 때 `HUGO_PRIVACY_UPDATED_DATE`를 설정합니다. 값이 없으면 최초 시행일인 2026년 12월 6일을 표시합니다.
최종 갱신일은 시행일과 동의 재요청 버전과 별개입니다.
