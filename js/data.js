/* ============================================================
   ARTCHOI-AI — Sanitized Portfolio & Archive Data
   Security Hardening:
   - Zero exposed private (*.chatgpt.site) URLs
   - Zero exposed personal phone-number subdomains
   - Runtime-assembled contact address (anti-harvesting)
   ============================================================ */

(function (global) {
  'use strict';

  var PICKLE_NOTE =
    '피클(Pickle) 앱 안에서 여는 내부 앱입니다. 외부 공개 시 피클 앱 보기 전용 링크 또는 정적 HTML 번들로 연결합니다.';

  var PRIVATE_SECURITY_NOTE =
    '비공개 프로젝트입니다. 보안 강화를 위해 내부 스테이징 URL을 클라이언트에 노출하지 않으며, 협업·열람 요청 시 개별 안내해 드립니다.';

  var DOMAIN_MIGRATION_NOTE =
    '개인 식별 정보가 포함된 임시 주소를 보안 감사 기준에 따라 비노출 처리했습니다. 전용 커스텀 도메인 연결 후 외부 링크를 활성화하세요.';

  var CATEGORIES = [
    { key: 'all', label: '전체' },
    { key: 'creative', label: '창작 도구' },
    { key: 'space', label: '공간·전시' },
    { key: 'info', label: '정보 서비스' },
    { key: 'service', label: '운영 도구' },
    { key: 'ai', label: 'AI·미니앱' }
  ];

  var CATEGORY_LABELS = {
    all: '전체',
    creative: '창작 도구',
    space: '공간·전시',
    info: '정보 서비스',
    service: '운영 도구',
    ai: 'AI·미니앱'
  };

  var PROJECTS = [
    {
      id: 'moa-eraser-grida',
      num: '01',
      title: 'MOA지우개',
      desc: '가입과 크레딧 없이 사용하는 비상업용 AI 사진 편집실',
      cat: 'creative',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/moa-eraser-grida.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'my-vehicle-manual-guide',
      num: '02',
      title: '내 차량 사용 설명서 쉽게 찾아보기',
      desc: '11개 자동차 브랜드의 모델별 공식 사용 설명서 안내',
      cat: 'info',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/my-vehicle-manual-guide.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'hansang-korean-reservation',
      num: '03',
      title: '한상 · 한식 예약과 단체 도시락',
      desc: '왕갈비쌈밥·꼬막정식 매장 예약, 대량 도시락 주문 및 회원·운영 관리',
      cat: 'service',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/hansang-korean-reservation.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'artchoi-fieldbook',
      num: '04',
      title: 'ARTCHOI 현장기록',
      desc: '확정 데코보드·촬영일 스케줄·씬별 9개 파트 기록과 사진·코멘트·펜 필기',
      cat: 'service',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/artchoi-fieldbook.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'moa-paint-studio',
      num: '05',
      title: '모아 그림판',
      desc: '그림판 기본 편집 기능과 브라우저에서 처리하는 AI 배경 제거를 제공하는 한국어 이미지 편집 앱.',
      cat: 'creative',
      access: 'public',
      year: '2026',
      img: 'assets/images/work/moa-paint-studio.webp',
      url: 'https://moa-paint-studio.artchoimoa.chatgpt.site',
      note: null
    },
    {
      id: 'choiart-korea-constituency',
      num: '06',
      title: '대한민국 국회의원 지역구 현황 | CHOIART',
      desc: 'CHOIART가 제작한 비영리 국회의원 지역구 지도. 민주당·국민의힘·기타 정당별 현황과 당선 당시 지역구 투표율을 확인합니다.',
      cat: 'info',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/choiart-korea-constituency.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'arc-private-vault',
      num: '07',
      title: 'ARC · 나의 지갑',
      desc: '최초 개발자의 비공개 ARC 지갑. 실자산 시장 가동 전 준비 화면.',
      cat: 'service',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/arc-private-vault.svg',
      alt: 'ARC 프로젝트 대표 이미지',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'setcraft-studio',
      num: '08',
      title: 'SETCRAFT — 미술·공간 작업실',
      desc: '컨셉 보드, 치수 도면, 3D 인테리어와 촬영 컷을 만드는 개인용 로컬 작업실',
      cat: 'creative',
      access: 'protected',
      year: '2026',
      img: 'assets/images/work/setcraft-studio.webp',
      url: null,
      note: DOMAIN_MIGRATION_NOTE
    },
    {
      id: 'theme-studio',
      num: '09',
      title: '테마 스튜디오',
      desc: '사진 한 장으로 만드는 100가지 테마의 이미지 스튜디오',
      cat: 'creative',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/theme-studio.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'luma-depth-studio',
      num: '10',
      title: 'LUMA — 4D 배경화면 스튜디오',
      desc: '사진에 깊이와 움직임을 더하는 배경화면 제작 앱',
      cat: 'creative',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/luma-depth-studio.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'asrai-hanok38',
      num: '11',
      title: '아스라이 한옥38채',
      desc: '전경에서 객실과 밤의 풍경으로 이어지는 아스라이 한옥38채 공간 체험',
      cat: 'space',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/asrai-hanok38.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'matchgrid-sports-data',
      num: '12',
      title: 'MATCHGRID',
      desc: '경기 일정, 결과, 배당 흐름, 구매율, 상대 전적, 순위, 라인업과 결장 정보를 한눈에 보는 스포츠 데이터 허브',
      cat: 'info',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/matchgrid-sports-data.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    },
    {
      id: 'paju-cultural-tourism',
      num: '13',
      title: '파주복합문화관광단지',
      desc: '프로젝트 소개 사이트',
      cat: 'space',
      access: 'private',
      year: '2026',
      img: 'assets/images/work/paju-cultural-tourism.webp',
      url: null,
      note: PRIVATE_SECURITY_NOTE
    }
  ];

  var PICKLE_APPS = [
    {
      id: 'pickle-motion-studio',
      num: '14',
      kind: 'app',
      title: '모션그래픽 홈페이지 스튜디오',
      desc: 'WebGL2·Canvas 기반 25종 인터랙티브 풀 홈페이지 제작 스튜디오',
      cat: 'ai',
      access: 'pickle',
      year: '2026',
      badge: 'Pickle AI Studio · 공개 준비',
      img: 'assets/images/work/pickle-motion-studio.webp',
      tags: ['WEBGL2', 'CANVAS', '25 TEMPLATES', 'SINGLE HTML'],
      detail:
        '브랜드와 업종을 고르면 25종의 모션 템플릿 중에서 골라 문구와 구성을 바꾸고, 데스크톱·모바일 미리보기를 거쳐 하나의 독립 HTML로 내보내는 홈페이지 제작 스튜디오입니다. 오리지널 창작 5종을 포함한 모션그래픽 25종, 업종 프리셋 7종, 대문과 세부 6섹션의 풀 홈페이지, 외부 라이브러리 0개의 단일 HTML을 갖췄습니다.',
      url: null,
      note: PICKLE_NOTE
    },
    {
      id: 'pickle-naksan-3d',
      num: '15',
      kind: 'app',
      title: '낙산장터 3D 카메라 뷰어',
      desc: '「도깨비가 되겠다」 세계관 세트장의 3D 카메라 구도·조명 프리비즈 뷰어',
      cat: 'ai',
      access: 'pickle',
      year: '2026',
      badge: 'Pickle AI Studio · 공개 준비',
      img: 'assets/images/work/pickle-naksan-3d.webp',
      tags: ['3D', 'CAMERA PREVIZ', '16:9', 'DOKKAEBIDAN'],
      detail:
        '「도깨비가 되겠다」의 낙산장터 세트장을 3D로 세워 두고, 카메라 프리셋과 16:9 프레이밍, 조명·배경·보행 모드를 바꿔가며 씬의 구도를 미리 확인하는 프리비즈 뷰어입니다.',
      url: null,
      note: PICKLE_NOTE
    },
    {
      id: 'liquid-light-showcase',
      num: '16',
      kind: 'app',
      title: 'LIQUID LIGHT — 3D 리퀴드 조각 홈페이지',
      desc: 'WebGL2 3D 리퀴드 메타볼 조각(백자·고려청자·흑요석·크롬 4종 재질)과 4종 라이브 모션 전시, 인터랙티브 벡터 랩이 포함된 신규 풀 홈페이지 템플릿 No. 26.',
      cat: 'ai',
      access: 'public',
      year: '2026',
      badge: 'NEW LIVE DEMO · TEMPLATE NO. 26',
      img: 'assets/images/work/liquid-light-showcase.svg',
      tags: ['WEBGL2 RAYMARCH', '4 MATERIALS', 'LIVE MOTION LAB', 'ZERO LIBS'],
      detail:
        'ARTCHOI—AI 모션그래픽 홈페이지 스튜디오에 새롭게 추가된 26번째 오리지널 에디션입니다. 외부 라이브러리 0개의 순수 WebGL2 3D 유체 조각 셰이더, 백자·고려청자·흑요석·액체 크롬 실시간 재질 전환, 4종 제너레이티브 60fps 모션 전시관, 900개 자기장 벡터 랩, 라이브 브랜드 문구 테스트 기능을 지금 바로 직접 체험할 수 있습니다.',
      url: 'showcase/liquid-light/index.html',
      note: null
    }
  ];

  var MUSE_ITEMS = [
    {
      title: '씬메이커 스튜디오',
      sub: 'MUSE APP · 가스케줄 · 의상분장헤어 · 콘티 통합',
      desc: '대본 PDF를 불러와 씬을 나누고, 현장에서 쓰는 11열 가스케줄로 정리하는 제작 통합 도구.',
      img: 'assets/images/muse/muse-01.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: '가스케줄 메이커',
      sub: 'MUSE APP · 대본에서 씬 표로',
      desc: '대본 텍스트를 씬 단위로 나누어 장소·등장인물·소품·의상·차량 연결을 체크하는 표로 바꾼다.',
      img: 'assets/images/muse/muse-02.webp',
      url: 'https://muse.ai/s/gaseukejul-saengseong-aeb-gongyuyong-xzxe7cx0xxzx0xg9l/b0Fx6XDx0uOY1sDxd0ZslLZhySEEoCoKScaWwFU9VxI',
      cta: '앱 열기 →'
    },
    {
      title: '컨티뉴이티 체크',
      sub: 'MUSE APP · 씬마다 이어지는 얼굴과 옷',
      desc: '씬별 의상·분장·헤어 상태를 기록하고 사진과 함께 연결을 확인하는 현장 체크 도구.',
      img: 'assets/images/muse/muse-03.webp',
      url: 'https://muse.ai/s/yisang-bunjang-heeo-yeongyeol-bbcf2e91-xbxn7d0o641h9/YCyqrRM9Wi7mfo8oHLQ3ZfZClUdid0YBLS2ElgEjF-4',
      cta: '앱 열기 →'
    },
    {
      title: '콘티보드',
      sub: 'MUSE APP · 장면을 나눠 보는 콘티 보드',
      desc: '콘티 컷을 정리하고 스탭과 공유해 촬영 전 장면의 흐름을 맞추는 도구.',
      img: 'assets/images/muse/muse-04.webp',
      url: 'https://muse.ai/s/konti-seutaeb-gongyu-aeb-xpxu7d0gixrjil/meO6tbY2AgOXLgUWlFZORMTGBGJQrH8lr2omUNjhJsM',
      cta: '앱 열기 →'
    },
    {
      title: '본트레이서',
      sub: 'MUSE APP · 영상에서 동작의 뼈대를',
      desc: '댄스·동작 영상에서 관절 뼈대를 추출해 원본과 겹쳐 비교하고 내보내는 분석 도구.',
      img: 'assets/images/muse/muse-05.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: '본 스테이지',
      sub: 'MUSE APP · 뼈대에 캐릭터를 입히다',
      desc: '추출한 뼈대 동작을 2D 캐릭터에 적용해 움직임을 확인하고 스프라이트로 내보내는 도구.',
      img: 'assets/images/muse/muse-06.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: 'IP 출원 노트',
      sub: 'MUSE APP · 내 IP를 지키는 첫 정리',
      desc: '상표 후보와 저작물을 정리하고 출원 비용과 체크리스트를 한곳에서 관리하는 준비 도구.',
      img: 'assets/images/muse/muse-07.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: '딱 3분 영상공방',
      sub: 'MUSE APP · 주제에서 3분 영상으로',
      desc: '주제 맥락을 확인한 뒤 대본·장면·자막·음성까지 이어지는 정보 영상 제작 도구.',
      img: 'assets/images/muse/muse-08.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: '감독의 스케치노트',
      sub: 'MUSE APP · 스케치로 지시하고 결과로 확인',
      desc: '손그림 콘티와 메모를 남기면 결과물을 같은 노트에 붙여 체크하는 감독 소통 도구.',
      img: 'assets/images/muse/muse-09.webp',
      url: null,
      status: '개인 작업용 · 소개만 공개'
    },
    {
      title: '도깨비가 되겠다',
      sub: 'WEB NOVEL · 네이버 웹소설 챌린지리그 · 작가 소천지',
      desc: '숨죽여 지내왔던 도깨비 왕녀 단, 왜 하필 지금일까. 사람 곁에 머물며 장난치고, 돕고, 기억하는 존재의 이야기.',
      img: 'assets/images/muse/muse-10.webp',
      url: 'https://naver.me/GCJrQFTY',
      cta: '작품 보러 가기 →'
    }
  ];

  var FILMS = [
    { num: '01', frame: '01A', title: '구해줘', img: 'assets/images/film/film-01.webp', pos: '50% 25%' },
    { num: '02', frame: '02A', title: '안내견', img: 'assets/images/film/film-02.webp', pos: '50% 6%' },
    { num: '03', frame: '03A', title: '로열패밀리', img: 'assets/images/film/film-03.webp', pos: '50% 25%' },
    { num: '04', frame: '04A', title: '김수로', img: 'assets/images/film/film-04.webp', pos: '62% 32%' },
    { num: '05', frame: '05A', title: '민들레 가족', img: 'assets/images/film/film-05.webp', pos: '0% 32%' },
    { num: '06', frame: '06A', title: '즐거운 나의 집', img: 'assets/images/film/film-06.webp', pos: '50% 25%' },
    { num: '07', frame: '07A', title: '28개의 달', img: 'assets/images/film/film-07.webp', pos: '50% 25%' },
    { num: '08', frame: '08A', title: '프린스의 왕자', img: 'assets/images/film/film-08.webp', pos: '50% 25%' }
  ];

  var EXTRA_CREDITS = [
    '아이리스 2',
    '계백',
    '백년의 신부',
    '아홉수 소년',
    '신의 퀴즈: 리부트',
    '평일 오후 세시의 연인',
    '날씨가 좋으면 찾아가겠어요',
    '낮과 밤',
    '블랙의 신부',
    '우리가 사랑했던 모든 것'
  ];

  var LIGHTING_MODES = [
    {
      id: 0,
      code: 'NOIR KEY',
      desc: '깊은 암실 사운드스테이지에 따뜻한 텅스텐 키라이트와 3D 보케 먼지가 가로지릅니다.'
    },
    {
      id: 1,
      code: 'ANAMORPHIC',
      desc: '2.39:1 시네마스코프 광학 렌즈 플레어와 수평 광선이 카메라 움직임에 반응합니다.'
    },
    {
      id: 2,
      code: 'HOLOGRAM',
      desc: '3D 건축 세트 프레임과 스캔라인 펄스가 공간의 투시와 깊이감을 강조합니다.'
    },
    {
      id: 3,
      code: 'ECLIPSE',
      desc: '터널 끝 강렬한 림 백라이트와 볼류메트릭 헤이즈로 극적인 실루엣을 연출합니다.'
    }
  ];

  /* Runtime-assembled contact address to reduce static HTML email harvesting */
  function getContactEmail() {
    var user = ['oh', 'yes78'].join('-');
    var domain = ['hanmail', 'net'].join('.');
    return user + '@' + domain;
  }

  global.ARTCHOI_DATA = {
    CATEGORIES: CATEGORIES,
    CATEGORY_LABELS: CATEGORY_LABELS,
    WORKS: PROJECTS.concat(PICKLE_APPS),
    PICKLE_APPS: PICKLE_APPS,
    MUSE_ITEMS: MUSE_ITEMS,
    FILMS: FILMS,
    EXTRA_CREDITS: EXTRA_CREDITS,
    LIGHTING_MODES: LIGHTING_MODES,
    getContactEmail: getContactEmail
  };
})(window);
