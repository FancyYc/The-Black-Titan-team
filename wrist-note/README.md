# 손목의기록 · 1분 시계 노트

1. **새 에피소드 추가** `data/watches.json` 의 `episodes` 에서 블록 하나를 복사해 `ep`·`slug`·내용을 바꾸면 끝 (배열 순서대로 노출되고 맨 위가 대표로 크게 보임, `케이스`·`두께` 숫자로 3D 크기 모형이 자동 생성, 사진은 세로 4:5 로 `public/images/ep04.jpg` 에 넣고 `"image": "images/ep04.jpg"`)
2. **링크 상태** `url` 이 비었거나 `status` 가 `draft` 면 카드는 보이고 버튼만 `링크 준비 중`, 링크가 생기면 `url` 을 넣고 `published` 로 변경
3. **댓글 DM 링크** `주소/?ep=01` 권장, `주소/?q=카시오` 도 가능 (같은 키워드가 여럿이면 목록에서 먼저 나오는 노트가 열림)
4. **Cloudflare Pages** 저장소 연결 → Build command `npm run build` → Output `dist` (다른 저장소의 하위 폴더면 Root directory 에 `wrist-note`) → 받은 주소를 `siteUrl` 에 입력해야 공유 미리보기 이미지가 안정적으로 표시
5. **GitHub Pages** 이 폴더를 단독 저장소로 올리고 Settings → Pages → Source 를 `GitHub Actions` 로 선택하면 `main` 푸시마다 자동 배포
