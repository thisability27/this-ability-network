# TAN 로고 시스템

기존 네이비, 검정, 흰색 본체마다 문구 없는 시안과 검정, 흰색, 금색 문구를 넣은 시안을 제공합니다. 모든 PNG는 2172 × 724px이며 투명 배경을 사용합니다.

- 배포용 PNG는 [assets/image/](../../assets/image/)에 `tan-logo-<본체색>-<문구색>.png` 형식으로 보관합니다. 본체색은 `navy`, `black`, `white`, 문구색은 `none`, `black`, `white`, `gold`입니다.
- 승인한 원본은 [tan-approved.png](../../assets/brand/tan-approved.png)에 보관합니다.
- 본체의 네이비 획과 하단 문구의 색을 각각 제어합니다. 금빛 리본, 나뭇잎, 아이들 심볼의 원본 픽셀과 투명도를 보존합니다.
- 금색 문구에 사용하는 `#D2932C`는 리본 중앙 색상 표본의 채널별 중앙값입니다.

## 사이트 미리보기

[디자인 시안 목록](https://this.ability-net.work/design/)에서 [TAN 로고 시스템](https://this.ability-net.work/design/logo/)을 엽니다.

## 로컬 미리보기

저장소 루트에서 아래 명령을 실행하고 [로고 미리보기](http://127.0.0.1:8776/)를 엽니다. 배경을 바꾸거나 각 조합의 PNG를 내려받을 수 있습니다. 브라우저에서 `brand/tan/index.html`을 직접 열어도 비교할 수 있습니다.

```sh
python3 -m http.server 8776 --bind 127.0.0.1 --directory brand/tan
```

PNG를 다시 만들려면 Node.js와 FFmpeg를 설치한 환경에서 실행합니다.

```sh
node brand/tan/generate.mjs
```

## 개발용 사이트 미리보기

운영본과 로고 검증본을 함께 빌드한 뒤 [영문 검증본](http://127.0.0.1:8774/preview/en/#network)이나 [한국어 검증본](http://127.0.0.1:8774/preview/ko/#network)을 엽니다.

```sh
node scripts/build-pages.mjs public http://127.0.0.1:8774/
python3 -m http.server 8774 --bind 127.0.0.1 --directory public
```
