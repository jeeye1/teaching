// Firebase 설정 — 회원가입·로그인·승인 정보를 Firebase에 저장합니다.
// 설정 방법은 FIREBASE_SETUP.md 를 보세요.
//
// apiKey 가 비어 있으면 '시험 모드'로 동작합니다: 회원 정보가 지금 쓰는 브라우저 안에만 저장되어
// 다른 컴퓨터에서는 보이지 않습니다.
// (Firebase 웹 설정값은 공개되어도 괜찮은 값입니다. 보안은 firestore.rules 가 지킵니다.)
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBRmef5c_mpsLpMg5dKZmomo_WeIOF2lK8',
  authDomain: 'lecture-homepage-e9ca2.firebaseapp.com',
  projectId: 'lecture-homepage-e9ca2',
  storageBucket: 'lecture-homepage-e9ca2.firebasestorage.app',
  messagingSenderId: '216698867329',
  appId: '1:216698867329:web:c2be80a07688e52633c780',
};

// 관리자 이메일 — Firebase 콘솔에서 이 이메일로 관리자 계정을 만들고,
// firestore.rules 에도 같은 이메일을 적어 주세요.
const ADMIN_EMAILS = [
  'jeeyesong@gmail.com',
];

// 가입·승인 안내 메일을 보내는 Google Apps Script 웹 앱 주소 (apps-script/README.md 참고)
// 비워 두면 메일을 보내지 않습니다.
const MAIL_URL = 'https://script.google.com/macros/s/AKfycbwR11LX1N9EYFAULaxkFYleml06wdspHZWitItzXNATZkDNcASCTXag1kSABd__RJsS/exec';
