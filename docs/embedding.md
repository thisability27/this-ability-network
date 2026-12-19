# 공유 이미지와 URL 임베딩

기본 공유 이미지는 오케스트라 공연 사진입니다. 다른 공유 이미지가 필요한 페이지에는 front matter의 `images`를 지정합니다.

## 외부 주소를 콘텐츠에 넣기

한글과 영어 콘텐츠에 각각 의미가 분명한 링크 제목을 작성합니다.

```go-html-template
{{< tao-embed url="https://www.youtube.com/watch?v=0RKpf3rK57I" title="공연 영상 제목" >}}
{{< tao-embed url="https://example.org/event" title="행사 안내" >}}
```

임베딩을 허용한 YouTube와 Vimeo 영상은 플레이어와 원본 링크를 함께 표시합니다. 다른 HTTPS 주소는 제목과 사이트 도메인이 있는 링크로 표시합니다. 영상 게시자는 자막을 제공하고, 영상에만 있는 날짜나 프로그램 정보는 페이지 본문에도 적습니다.
