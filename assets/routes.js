/* =====================================================================
   아라한의원 — 5대 진료 공통 라우트 데이터 (단일 출처)
   · 상단 메뉴, 모바일 메뉴, "어떤 진료가 필요하신가요" 카드, 상세페이지 하단 바로가기가
     모두 data-route="<id>" 로 이 배열만 참조한다 → 어디서 눌러도 같은 상세페이지.
   · path: 실제 서버 배포 시 쓸 경로(/chuna 등). 정적 미리보기에서는 #/chuna 해시로 동작.
   · consult: 상담 드로어 '희망 진료' 자동 선택 키 (main JS 의 상담 항목과 같은 키)
   · 문구 기준: 의료법 제56조 — 효과 단정·수치 보장·과장 표현 금지
   ===================================================================== */
window.ARA_ROUTES = [
  {
    id: 'about', path: '/about', kind: 'info', label: '병원소개', en: 'ABOUT ARA',
    lead: '한지의 결과 월넛의 온기를 닮은 공간에서, 한 분께 충분한 시간을 들여 진료합니다.',
    img: 'images/about/ab-lounge.webp', img640: 'images/about/ab-lounge-960.webp', demo: true,
    alt: '한지 창으로 아침 빛이 드는 대기 라운지와 월넛 벤치 (예시 이미지)'
  },
  {
    id: 'chuna', path: '/chuna', label: '통증·추나', en: 'PAIN & CHUNA',
    lead: '목·어깨·허리·무릎의 움직임을 먼저 살피고, 진단에 맞춰 손의 방향과 강도를 정합니다.',
    img: 'images/pain/pn-hero.webp', img640: 'images/pain/pn-hero-800.webp', demo: true,
    alt: '한의사가 치료 침대에 엎드린 환자의 등에 두 손을 얹은 모습 (예시 이미지)'
  },
  {
    id: 'traffic-accident', path: '/traffic-accident', label: '교통사고', en: 'TRAFFIC ACCIDENT CARE',
    lead: '사고 뒤 남은 불편함을 부위별로 확인하고, 자동차보험 접수 절차를 데스크에서 함께 안내합니다.',
    img: 'media/BR-06.webp', img640: 'media/BR-06-640.webp', demo: false,
    alt: '밝은 오크 창살 틀의 이음 모서리와 섬유 끈을 가까이에서 본 장면'
  },
  {
    id: 'constitution', path: '/constitution', label: '체질개선', en: 'CONSTITUTION',
    lead: '체질과 수면·식사 리듬을 살펴, 한 사람에게 맞는 생활 관리와 처방을 함께 정합니다.',
    img: 'media/BR-07.webp', img640: 'media/BR-07-640.webp', demo: false,
    alt: '회색 종이 위에 마른 잎과 뿌리, 계피 막대를 고르게 놓은 식물 표본 정물'
  },
  {
    id: 'women-kids', path: '/women-kids', label: '소아·여성', en: 'WOMEN & CHILDREN',
    lead: '성장기 아이와 여성의 몸, 시기마다 달라지는 흐름을 차분히 묻고 살핍니다.',
    img: 'images/cr/cr-women-kids.webp', img640: 'images/cr/cr-women-kids-640.webp', demo: true,
    alt: '월넛 테이블 위 대추차와 접은 리넨, 작은 나무 숟가락 (예시 이미지)'
  },
  {
    id: 'diet', path: '/diet', label: '다이어트', en: 'DIET',
    lead: '체질과 생활 습관을 먼저 살핀 뒤, 무리하지 않는 식사·생활 관리 계획을 함께 세웁니다.',
    img: 'images/cr/cr-diet.webp', img640: 'images/cr/cr-diet-640.webp', demo: true,
    alt: '월넛 트레이 위 잡곡밥과 나물 반찬, 옥수수수염차 (예시 이미지)'
  },
  {
    id: 'location', path: '/location', kind: 'info', label: '오시는 길', en: 'LOCATION',
    lead: '신분당선 광교중앙역에서 도보 약 5분. 평일 밤 9시까지, 주말과 공휴일에도 진료합니다.',
    img: 'images/cr/cr-16.webp', img640: 'images/cr/cr-16-640.webp', demo: true, hideFig: true,
    alt: '석회암 출입구와 월넛 루버가 있는 한의원 입구 (예시 이미지)'
  }
];
