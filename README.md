# ARTCHOI—AI | Motion Graphics Portfolio (2026)

아트인 **최동민(ARTCHOI—AI)**의 35mm 시네마 뷰파인더 · 모션그래픽 업그레이드 포트폴리오입니다.

## 주요 업그레이드
- **WebGL2 볼류메트릭 스테이지 (`js/webgl-stage.js`)**: `KEY LIGHT` · `SILHOUETTE` · `BLUEPRINT` · `ANAMORPHIC` 4종 라이팅 모드, 35mm 필름 그레인, 커서·스크롤 연동 돌리 카메라, Canvas2D 폴백
- **시네마 모션 안무 (`js/motion-engine.js`, `css/motion.css`)**: 35mm 어퍼처 프리로더, 실시간 24fps 타임코드 & `SCENE 00..07` HUD, 스크롤 속도 반응형 마키, 클립패스 셔터 리빌, 3D 원근 틸트 + 스페큘러 라이트 스윕, 뷰파인더 레티클, `MOTION / CALM` 토글
- **`#work` FLIP 애니메이션 그리드 (`js/app.js`)**: 카테고리 필터·검색 시 부드러운 FLIP 레이아웃 전환, `←/→/Esc` 키보드 탐색·포커스 트랩 지원 시네마 모달 & 35mm 필모그래피 라이트박스
- **보안 · 성능 전면 강화 (`_headers`)**:
  - 단일 `1.80 MB` HTML → 모듈형 정적 아키텍처(`index.html` `33 KB`, 98.2% 경량화)
  - 개인 휴대전화 번호 포함 서브도메인 및 비공개 URL 100% 제거
  - 순수 DOM API 렌더링(DOM 문자열 주입 0건), 외부 링크 `rel="noopener noreferrer"` 일괄 적용
  - `'unsafe-inline'` 없는 Strict CSP, HSTS, `X-Frame-Options: DENY`, `Permissions-Policy`, `/assets/*` 1년 불변 캐싱(`_headers`)

## Cloudflare Pages 배포 방법
1. [Cloudflare 대시보드](https://dash.cloudflare.com/) → **Workers 및 Pages** → **Pages** → **Git에 연결(Connect to Git)**
2. 이 저장소(`artchoi-78/artchoi-motion-portfolio`) 선택
3. 빌드 설정:
   - **프레임워크 프리셋**: `없음(None)`
   - **빌드 명령어**: *(비워둠)*
   - **빌드 출력 디렉터리**: `/` *(또는 비워둠)*
4. **저장 및 배포** 클릭 → 자동으로 `_headers` 보안 헤더가 적용되며 `*.pages.dev` 주소가 생성됩니다.
5. 기존 도메인(`seouldb.dokkaebidan.com`) 연결은 배포 완료 후 **사용자 지정 도메인(Custom domains)** 탭에서 설정하세요.
