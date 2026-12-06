/*
 * 「GKS융합전공 진로세미나」 교과목 페이지 내용
 * - 따옴표("...") 안의 글자만 바꾸면 됩니다.
 * - 항목을 늘리거나 줄일 때는 { ... } 덩어리를 통째로 복사/삭제하고, 덩어리 사이의 쉼표(,)를 잊지 마세요.
 * ※ "[ ]"로 표시된 값은 실제 정보로 바꿔 주세요.
 * ※ 내용 출처: 2026년 가을학기 강의계획서를 2027년 봄학기용으로 옮김
 *   (수업 요일: 금요일)
 */
window.COURSE_DETAILS = window.COURSE_DETAILS || {};
window.COURSE_DETAILS['gks-career'] = {
  /* ---------- 공지사항 (date: YYYY-MM-DD, pinned: true면 맨 위에 고정. 학습 목표 다음에 표시되며, 비어 있으면 "등록된 공지사항이 없습니다"로 나옵니다) ---------- */
  notices: [],

  /* ---------- 이 과목 수강생·관리자에게만 보이는 부분 ('calendar': 수업 달력) ---------- */
  membersOnly: ["calendar"],

  /* ---------- 첫 화면 ---------- */
  hero: {
    badge: "2027년 봄학기",
    title: "GKS융합전공 진로세미나",
    subtitle: "GKS Interdisciplinary Major Career Seminar",
    // 대표 이미지(images/courses/gks-career.jpg)가 잘릴 때 기준 위치 (위쪽 생각 풍선이 보이도록)
    imagePosition: "center 30%",
    description:
      "멘토링 중심의 교과목으로, 제1전공과 GKS 융합전공을 연계하여 자신의 진로를 체계적으로 탐색하도록 돕습니다. 강의를 통해 진로 탐색에 필요한 기초를 다지고, 이력서·CV(Curriculum Vitae)·자기소개서를 작성하면서 자신의 관심사와 진로를 구체적으로 연결합니다. 학기 후반에는 지도교수와의 개별 면담을 통해 진로 방향을 구체화합니다.",
    enrollButton: { label: "", url: "" },
    curriculumButton: { label: "주차별 강의 계획" },
    facts: [
      { icon: "calendar", label: "일정", value: "2027년 봄학기 · 15주 · 2학점" },
      { icon: "clock", label: "시간", value: "금요일 · 대면/온라인" },
      { icon: "place", label: "장소", value: "국제관 ○○○호" },
      { icon: "people", label: "수강 대상", value: "GKS 융합전공 학생" },
    ],
  },

  /* ---------- 학습 목표 ---------- */
  about: {
    title: "학습 목표",
    lead:
      "이 수업은 자기 이해를 바탕으로 자신이 중요하게 생각하는 가치와 연결하여 진로를 탐색하는 것을 목표로 합니다. 강의를 수강하는 것뿐 아니라, 자신의 생각을 깊이 성찰하고 이를 글로 정리하는 과정도 수업의 중요한 부분입니다.",
    stats: [],
    strengthsTitle: "수강생에게 기대하는 것",
    strengths: [
      {
        title: "진로 탐색의 준비 과정 익히기",
        text: "강의를 통해 진로 탐색에 필요한 준비 과정을 익힙니다.",
      },
      {
        title: "전공과 진로를 연결해 생각하기",
        text: "제1전공과 GKS 융합전공을 연계하여 나의 관심사와 진로를 구체적으로 연결합니다.",
      },
      {
        title: "성찰하고 글로 정리하기",
        text: "주별 과제로 '나는 누구이며 무엇을 하고 싶은가'를 깊이 생각하고 글로 정리합니다.",
      },
      {
        title: "이력서·CV·자기소개서 작성하기",
        text: "진로에 맞는 이력서 또는 CV와 자기소개서를 직접 작성합니다.",
      },
      {
        title: "특강에서 진로 정보 얻기",
        text: "대학원 진학, 인문계·이공계 취업 특강에 참석해 구체적인 진로 정보를 얻습니다.",
      },
      {
        title: "개별 면담으로 진로 구체화하기",
        text: "지도교수와의 개별 면담을 통해 한국에서의 대학생활을 점검하고 진로 방향을 구체화합니다.",
      },
    ],
  },

  /* ---------- 진로 관련 정보 (학습 목표와 강의 계획 사이에 표시, 모두에게 공개) ----------
   * links: 바로가기 버튼
   * items: 추천 공고. GSC 게시판에서 공고를 열고 주소창의 주소를 url에 붙여 넣으세요.
   *   { source: "고려대 GSC", category: "Job Openings", title: "공고 제목", url: "https://gsc.korea.ac.kr/...",
   *     posted: "2027.03.02", deadline: "2027.03.31", note: "한 줄 설명(선택)" },
   *   - source: 출처 ("고려대 GSC", "서울시글로벌센터" 등) / category: 분류 (Job Openings, 취업 등)
   *   - 서울시글로벌센터 프로그램은 상세 페이지 주소(prgmDetail.do?...)를 url에, 신청기간 끝나는 날을 deadline에 적습니다.
   *   - deadline(마감일)이 지나면 목록에서 자동으로 숨겨집니다. 마감일이 없으면 계속 보입니다.
   */
  jobs: {
    title: "진로 관련 정보",
    lead: "고려대학교 GSC(Global Service Center)의 Career 게시판에는 외국인 유학생을 위한 인턴십·채용 공고와 진로 프로그램이, 서울시글로벌센터에는 외국인을 위한 취업 교육 프로그램(직무역량 교육, 커리어 부트캠프 등)이 올라옵니다. 관심 있는 공고는 마감일과 지원 자격을 원문에서 꼭 확인하세요.",
    links: [
      { label: "GSC Career 게시판 바로가기", url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do" },
      { label: "서울시글로벌센터 취업 프로그램", url: "https://global.seoul.go.kr/hmpg/ecpr/prgm/prgmListPage.do?prgrm_se_cd=EM" },
    ],
    itemsTitle: "추천 공고",
    // ※ 아래는 2026년 12월 6일 GSC Career 게시판의 공고로 만든 예시입니다. 학기 중 공고로 바꿔 주세요.
    //   마감일이 본문 이미지에만 있는 공고는 deadline을 비워 두었습니다(목록에 계속 보임).
    items: [
      { source: "고려대 GSC", category: "Job Openings", title: "[유엔개발계획(UNDP) 서울정책센터] 2027년 상반기 인턴 모집 공고",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1589882",
        posted: "2026.12.01", deadline: "2027.01.01", note: "재무 행정 등 여러 분야의 인턴을 모집합니다. 지원 마감은 한국시간 1월 1일 오전 1시 59분입니다." },
      { source: "고려대 GSC", category: "Job Openings", title: "[엘리스그룹] 중국어권 채용 담당자 인턴 모집",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1590030",
        posted: "2026.12.03", note: "마감일은 원문에서 확인하세요." },
      { source: "고려대 GSC", category: "Job Openings", title: "[플랜핏] 미국 콘텐츠 마케팅 파트타이머 채용 공고",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1589967",
        posted: "2026.12.03", note: "마감일은 원문에서 확인하세요." },
      { source: "고려대 GSC", category: "Job Openings", title: "[레드브릭하우스] 외국인 유학생 채용공고",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1589881",
        posted: "2026.12.01", note: "마감일은 원문에서 확인하세요." },
      { source: "고려대 GSC", category: "Job Openings", title: "[충청북도교육청] 원어민 러시아어보조교사 모집 공고",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1589576",
        posted: "2026.11.25", deadline: "2026.12.11", note: "지원서는 12월 10일(목)까지 GSC 이메일로 보내야 합니다." },
      { source: "고려대 GSC", category: "Career-Related Programs", title: "한미일 미래협력 아이디어 챌린지 공모전 결선 참관 신청",
        url: "https://gsc.korea.ac.kr/gsc/Life/Career/Career.do?mode=view&articleNo=1589652",
        posted: "2026.11.27", deadline: "2026.12.09", note: "결선은 12월 9일(수) 14:00에 열립니다." },
    ],
    emptyText: "학기 중에 수업과 관련된 공고를 골라 이곳에 올립니다. 그 전에는 아래 최신 공고나 위 버튼으로 GSC 게시판을 확인하세요.",
    // 최신 공고(자동): GitHub Actions가 매일 아침 7시에 GSC·서울시글로벌센터 목록을 읽어 data/jobs-feed.json 에 저장합니다.
    // limit: 보여 줄 개수. 이 항목을 지우면 자동 목록이 숨겨집니다.
    feed: { url: "data/jobs-feed.json", title: "최신 공고 (자동 수집)", limit: 10 },
  },

  /* ---------- 강의 계획: 주차별 강의 계획 + 수업 달력 ----------
   * 수업 날짜는 schedule 설정으로 자동 계산됩니다.
   *  - firstMonday: 1주차 월요일 날짜 (YYYY-MM-DD)
   *  - classDays : 수업 요일
   * 각 주차(weeks)
   *  - refs: 참고 자료 [{ type: "서적", items: [..] }]
   *  - assignments: 과제 [{ title, desc, due: "YYYY-MM-DD HH:MM" }]
   */
  curriculum: {
    title: "강의 계획",
    lead: "1–2주차는 대면 강의, 3주차부터는 온라인 녹화 강의로 진행됩니다. 녹화 강의는 해당 요일 9시부터 자정 사이에 시청할 수 있습니다. 11–14주차에는 개별 진로 상담과 2회의 대면 특강(대학원 진학, 인문계·이공계 취업)이 있습니다. 각 주차를 누르면 날짜와 학습 내용, 과제를 볼 수 있습니다. 강의 계획은 수업 진행 상황에 따라 변경될 수 있으며, 변경 시 미리 공지합니다.",
    schedule: {
      firstMonday: "2027-03-01",
      startDate: "2027-03-03",
      classDays: ["금"],
      time: "[강의 시간]",
      location: "국제관 ○○○호",
      dayNotes: [
        { date: "2027-03-05", label: "개강" },
        { date: "2027-04-23", label: "중간 과제 마감", hideDue: true },
        { date: "2027-06-11", label: "기말 과제 마감", hideDue: true },
      ],
      redDays: [
        { date: "2027-03-01", name: "삼일절" },
        { date: "2027-05-05", name: "어린이날" },
      ],
      holidays: [],
    },
    calendarTitle: "수업 달력",
    weeklyTitle: "주차별 강의 계획",
    modules: [
      {
        name: "Part I",
        title: "전공과 연계한 진로 탐색",
        weeks: [
          {
            week: 1,
            topic: "강의 소개",
            content: "[대면 강의] 수업의 목표와 진행 방식, 평가 방법(Pass/Fail)을 안내합니다. 출석은 필수입니다.",
            refs: [
              { type: "서적", items: ["Katharine Brooks, What Color Is Your Parachute? For College: Pave Your Path from Major to Meaningful Work, 2021.", "Lee Hyung, 『자소서 바이블 3.0』, 얼라이브북스, 2025."] },
            ],
            assignments: [],
          },
          {
            week: 2,
            topic: "한국학(Korean Studies) 소개",
            content: "[대면 강의] 한국학이 무엇인지, GKS 융합전공에서 배우는 한국학이 제1전공 및 진로와 어떻게 이어질 수 있는지 살펴봅니다. 출석은 필수입니다.",
            assignments: [],
          },
          {
            week: 3,
            topic: "전공과 연계한 진로 탐색 1",
            content: "[온라인 녹화 강의] 나의 전공 선택을 돌아보며 진로 탐색을 시작합니다.",
            refs: [
              { type: "서적", items: ["Katharine Brooks, What Color Is Your Parachute? For College, 2021."] },
            ],
            assignments: [
              { title: "주별 과제 1. 나는 왜 OO전공을 선택했는가", desc: "LMS에 제출합니다(4%).", due: "2027-03-19 23:59" },
            ],
          },
          {
            week: 4,
            topic: "전공과 연계한 진로 탐색 2",
            content: "[온라인 녹화 강의] 나의 성격, 강점, 가치관을 살펴봅니다.",
            refs: [
              { type: "서적", items: ["Katharine Brooks, What Color Is Your Parachute? For College, 2021."] },
            ],
            assignments: [
              { title: "주별 과제 2. 나는 어떤 사람인가", desc: "LMS에 제출합니다(4%).", due: "2027-03-26 23:59" },
            ],
          },
          {
            week: 5,
            topic: "전공과 연계한 진로 탐색 3",
            content: "[온라인 녹화 강의] 나의 관심사와 가치를 진로 목표와 연결합니다.",
            refs: [
              { type: "서적", items: ["Katharine Brooks, What Color Is Your Parachute? For College, 2021."] },
            ],
            assignments: [
              { title: "주별 과제 3. 나는 무엇을 하고 싶은가", desc: "LMS에 제출합니다(4%).", due: "2027-04-02 23:59" },
            ],
          },
        ],
      },
      {
        name: "Part II",
        title: "이력서·CV·자기소개서 작성",
        weeks: [
          {
            week: 6,
            topic: "이력서 작성하기",
            content: "[온라인 녹화 강의] 이력서의 구성과 작성 방법을 익힙니다.",
            assignments: [],
          },
          {
            week: 7,
            topic: "CV(Curriculum Vitae) 작성하기",
            content: "[온라인 녹화 강의] 대학원 진학과 연구 경력에 쓰이는 CV의 구성과 작성 방법을 익힙니다.",
            assignments: [],
          },
          {
            week: 8,
            // sessions: 빈 배열이면 이 주에는 수업일을 표시하지 않습니다(4/23 수업 없음, 중간 과제 마감).
            sessions: [],
            topic: "중간 과제 제출",
            content: "이 주에는 강의가 없습니다. 이력서 또는 CV를 제출합니다. 진로 상담(면담) 일정을 안내합니다.",
            assignments: [
              { title: "중간 과제: 이력서 또는 CV", desc: "이력서 또는 CV 중 하나를 작성해 LMS에 제출합니다(15%). 개별 면담 때 인쇄해서 가져옵니다.", due: "2027-04-23 23:59" },
            ],
          },
          {
            week: 9,
            topic: "자기소개서 작성하기 1",
            content: "[온라인 녹화 강의] 자기소개서의 구성과 작성 방법을 익힙니다.",
            refs: [
              { type: "서적", items: ["Lee Hyung, 『자소서 바이블 3.0』, 얼라이브북스, 2025."] },
            ],
            assignments: [],
          },
          {
            week: 10,
            topic: "자기소개서 작성하기 2",
            content: "[온라인 녹화 강의] 나의 경험을 진로와 연결해 자기소개서를 다듬습니다.",
            refs: [
              { type: "서적", items: ["Lee Hyung, 『자소서 바이블 3.0』, 얼라이브북스, 2025."] },
            ],
            assignments: [],
          },
        ],
      },
      {
        name: "Part III",
        title: "진로 상담과 특강",
        weeks: [
          {
            week: 11,
            topic: "진로 상담",
            content: "[개별 면담 · 대면 특강] 정해진 일정에 지도교수와 개별 면담을 합니다. 11–14주차 중 2회의 대면 특강(대학원 진학, 인문계·이공계 취업)이 있으며, 특강 출석은 필수입니다.",
            assignments: [
              { title: "주별 과제 4. 선택한 진로에 대한 조사와 준비", desc: "LMS에 제출합니다(4%).", due: "2027-05-14 23:59" },
            ],
          },
          {
            week: 12,
            topic: "진로 상담",
            content: "[개별 면담 · 대면 특강] 정해진 일정에 지도교수와 개별 면담을 합니다.",
            assignments: [],
          },
          {
            week: 13,
            topic: "진로 상담",
            content: "[개별 면담 · 대면 특강] 정해진 일정에 지도교수와 개별 면담을 합니다.",
            assignments: [
              { title: "주별 과제 5. 졸업까지의 계획표", desc: "LMS에 제출합니다(4%).", due: "2027-05-28 23:59" },
            ],
          },
          {
            week: 14,
            topic: "진로 상담",
            content: "[개별 면담 · 대면 특강] 정해진 일정에 지도교수와 개별 면담을 합니다.",
            assignments: [],
          },
          {
            week: 15,
            // sessions: 빈 배열이면 이 주에는 수업일을 표시하지 않습니다(6/11 수업 없음).
            sessions: [],
            topic: "기말 과제 제출",
            content: "이 주에는 강의가 없습니다. 자기소개서를 제출합니다.",
            assignments: [
              { title: "기말 과제: 자기소개서", desc: "자기소개서를 작성해 LMS에 제출합니다(15%).", due: "2027-06-11 23:59" },
            ],
          },
        ],
      },
    ],
  },

  /* ---------- 수강 안내: 확인할 점 + 평가 ---------- */
  guide: {
    title: "수강 안내",
    lead: "이 수업은 강의(대면·온라인)와 개별 면담으로 구성되며, Pass/Fail 방식으로 성적이 산정됩니다.",
    preparationTitle: "확인할 점",
    preparation: [
      { title: "대면 수업 출석 필수", text: "1–2주차 대면 강의와 11–14주차 중 2회의 대면 특강은 출석이 필수입니다." },
      { title: "녹화 강의 시청", text: "3주차 이후 녹화 강의는 해당 요일 9시부터 자정 사이에 시청할 수 있으며, 시청 여부가 출석에 반영됩니다." },
      { title: "Pass/Fail", text: "총점 80점 이상이면 Pass입니다. 개별 면담을 하지 않거나 중간·기말 과제 중 하나라도 내지 않으면 성적이 부여되지 않습니다." },
      { title: "LMS를 통한 과제 제출", text: "과제 제출은 모두 LMS로 이루어집니다. 제출 후 오류가 있을 수 있으니 제출되었는지 꼭 확인 바랍니다." },
    ],
    gradingTitle: "평가 방법",
    grading: [
      {
        label: "출석", value: "10%",
        details: [
          "대면 강의, 대면 특강 참석과 녹화 강의 시청 여부로 평가합니다.",
          "1–2주차 대면 강의와 11–14주차 중 2회의 대면 특강(대학원 진학, 인문계·이공계 취업)은 출석이 필수입니다.",
          "녹화 강의는 해당 요일 9시부터 자정 사이에 시청할 수 있습니다.",
          "학칙에서 정한 출석인정사유는 절차에 따라 신청서와 증빙서류를 제출하면 출석이 인정됩니다.",
          "총 수업시간의 1/3 이상 결석하면 성적을 받을 수 없습니다.",
        ],
      },
      {
        label: "주별 과제 (5회 각 4%)", value: "20%",
        details: [
          "진로 계획과 관련한 과제를 총 5회 제출합니다.",
          "마감: 해당 주 금요일 23:59까지 LMS에 제출합니다.",
        ],
        rubric: {
          title: "주별 과제",
          head: ["주차", "과제", "비율"],
          rows: [
            { item: "3주차", score: "4%", text: "과제 1. 나는 왜 OO전공을 선택했는가" },
            { item: "4주차", score: "4%", text: "과제 2. 나는 어떤 사람인가" },
            { item: "5주차", score: "4%", text: "과제 3. 나는 무엇을 하고 싶은가" },
            { item: "11주차", score: "4%", text: "과제 4. 선택한 진로에 대한 조사와 준비" },
            { item: "13주차", score: "4%", text: "과제 5. 졸업까지의 계획표" },
          ],
          total: "20%",
        },
      },
      {
        label: "중간 과제", value: "15%",
        details: [
          "이력서 또는 CV(Curriculum Vitae) 중 하나를 작성해 제출합니다.",
          "개별 면담 때 인쇄해서 가져옵니다.",
          "마감: 2027년 4월 23일(금) 23:59",
        ],
      },
      {
        label: "기말 과제", value: "15%",
        details: [
          "자기소개서를 작성해 제출합니다.",
          "마감: 2027년 6월 11일(금) 23:59",
        ],
      },
      {
        label: "면담", value: "40%",
        details: [
          "11–14주차에 지도교수와 개별 면담(진로 상담)을 합니다. 면담 일정은 8주차에 안내합니다.",
          "면담 시 (1) 중간 과제로 제출한 이력서 또는 CV와 (2) '진로 세미나 면담 준비' 양식을 작성해 인쇄해서 가져옵니다.",
          "면담 때 여러분의 자기소개 영상을 촬영해 드릴 예정입니다. 촬영할 수 있는 휴대폰, 아이패드 등을 준비해 오시기 바랍니다.",
          "학교생활, 진로 계획, 자기소개서와 관련해 궁금한 점이나 상담하고 싶은 내용을 미리 정리해 오면 상담에 도움이 됩니다.",
          "개별 면담을 하지 않으면 성적이 부여되지 않습니다.",
        ],
        rubric: {
          title: "면담 평가기준",
          head: ["", "평가 기준", "점수"],
          compact: true,
          rows: [
            { item: "a", score: "5점", text: "면담 일정 참석" },
            { item: "b", score: "5점", text: "이력서 또는 CV 인쇄" },
            { item: "c", score: "5점", text: "'진로 세미나 면담 준비' 작성 및 인쇄" },
            { item: "d", score: "15점", text: "자기소개 5분" },
            { item: "e", score: "10점", text: "상담할 내용 준비" },
          ],
          total: "40점",
        },
      },
    ],
  },

  /* ---------- FAQ ---------- */
  faq: {
    title: "자주 묻는 질문",
    items: [
      {
        q: "성적은 어떻게 매겨지나요?",
        a: "Pass/Fail 방식입니다. 출석 10%, 주별 과제 20%, 중간 과제 15%, 기말 과제 15%, 면담 40%를 합한 총점이 80점 이상이면 Pass입니다.",
      },
      {
        q: "성적이 부여되지 않는 경우가 있나요?",
        a: "다음 중 하나라도 해당하면 성적이 부여되지 않습니다. (1) 개별 상담(면담)을 완료하지 않은 경우, (2) 중간 과제와 기말 과제 중 하나라도 제출하지 않은 경우, (3) 총 수업시간의 1/3 이상 결석한 경우.",
      },
      {
        q: "녹화 강의는 언제 보면 되나요?",
        a: "3주차부터는 온라인 녹화 강의로 진행되며, 해당 요일 9시부터 자정 사이에 시청할 수 있습니다. 시청 여부가 출석에 반영됩니다.",
      },
      {
        q: "면담에는 무엇을 가져가야 하나요?",
        a: "중간 과제로 제출한 이력서 또는 CV와 '진로 세미나 면담 준비' 양식을 작성해 인쇄해서 가져옵니다. 면담에서는 5분 동안 자기소개를 하므로 미리 준비해 주세요. 이 자기소개를 영상으로 촬영해 드릴 예정이니, 촬영할 수 있는 휴대폰이나 아이패드 등도 가져오세요.",
      },
    ],
  },
};
