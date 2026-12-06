// 홈페이지 기본 설정 — 수강 교과목 목록은 여기서 수정하세요.
const SITE_CONFIG = {
  siteName: '강의 홈페이지',
  // 과목 페이지 맨 위 대표 이미지(images/courses/과목id.jpg) 표시 여부. 다시 보이게 하려면 true
  showCourseImages: false,
  instructor: {
    name: '송지예',
    affiliation: '고려대학교 국제대학 GKS 융합전공 · 초빙교수',
    research: '동아시아 국제관계사, 탈식민주의, 한국, 베트남',
    email: 'jeeyesong@korea.ac.kr',
    office: '국제관 #432',
    officeHours: '이메일로 연락 바랍니다.',
    photo: 'images/profile.jpg',   // 첫 화면 소개 카드의 원형 사진 (비워 두면 숨김)
  },
  // 교과목: id는 페이지 주소(course.html?id=...)에 쓰입니다. 영문·숫자·하이픈만 사용하세요.
  // description(강의 소개)은 비워 두면 '준비 중'으로 표시됩니다.
  // semester·credits·time·place·target: 첫 화면(강의 홈페이지)의 과목 카드에 표시됩니다. 비워 두면 그 줄이 숨겨집니다.
  courses: [
    // 상세 내용은 js/courses/korean-culture.js 에서 수정합니다.
    {
      id: 'korean-culture', name: '세계속의 한국문화', code: 'GLKS206', description: '',
      semester: '2027년 봄', credits: '3학점', time: '월·수 5교시 (15:00–16:15)',
      place: '국제관 ○○○호', target: 'GKS 융합전공 학생',
    },
    // 상세 내용은 js/courses/korean-society.js 에서 수정합니다.
    {
      id: 'korean-society', name: '한국사회의 이해', code: 'GLKS208', description: '',
      semester: '2027년 봄', credits: '3학점', time: '월·수 6교시 (16:30–17:45)',
      place: '국제관 ○○○호', target: 'GKS 융합전공 학생',
    },
    // 상세 내용은 js/courses/gks-career.js 에서 수정합니다.
    {
      id: 'gks-career', name: 'GKS융합전공 진로세미나', subtitle: 'GKS Interdisciplinary Major Career Seminar', code: 'GLKS401', description: '',
      semester: '2027년 봄', credits: '2학점', time: '금요일 (대면/온라인)',
      place: '국제관 ○○○호', target: 'GKS 융합전공 학생',
    },
  ],
};
