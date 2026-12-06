/**
 * 강의 홈페이지 안내 메일 (Google Apps Script)
 * - 회원가입하면: 가입 확인 메일
 * - 관리자가 과목을 승인하면: 승인 안내 메일
 * 메일은 이 스크립트를 만든 Gmail 계정에서 보내집니다 (하루 100통까지 무료).
 *
 * 보안: 홈페이지가 보내는 Firebase 로그인 토큰을 Google에 확인하고,
 *       받는 사람·이름·과목은 Firestore 회원 정보에서 직접 읽습니다.
 *       그래서 이 주소를 아는 사람이 아무 이메일로나 메일을 보내게 할 수 없습니다.
 *
 * 설치·수정 방법은 apps-script/README.md 를 보세요.
 */

// ---- 바꿔도 되는 값 ----
const SITE_URL = 'https://jeeyesong.up.railway.app/';   // 메일에 넣을 홈페이지 주소
const SENDER_NAME = '송지예';                           // 받는 사람에게 보이는 보낸 사람 이름

// ---- Firebase 설정 (js/firebase-config.js 와 같은 값) ----
const FIREBASE_API_KEY = 'AIzaSyBRmef5c_mpsLpMg5dKZmomo_WeIOF2lK8';
const FIREBASE_PROJECT = 'lecture-homepage-e9ca2';
const ADMIN_EMAILS = ['jeeyesong@gmail.com'];

function doPost(e) {
  let result;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const user = lookupUser_(req.idToken);  // 토큰이 가짜면 여기서 실패
    if (req.type === 'signup') result = sendSignup_(user, req.idToken);
    else if (req.type === 'approve') result = sendApproval_(user, req.idToken, String(req.uid || ''));
    else result = 'unknown type';
  } catch (err) {
    result = 'error: ' + err.message;
    console.error(result);
  }
  return ContentService.createTextOutput(result);
}

// 회원가입 확인 메일: 가입한 본인에게, 한 번만
function sendSignup_(user, token) {
  const m = readMember_(user.localId, token);
  if (!m) return 'no member';
  return once_('signup:' + user.localId, () => {
    send_(user.email, '[강의 홈페이지] 회원가입 신청이 접수되었습니다',
      `<p>${esc_(m.name)} 님, 안녕하세요.</p>
       <p>강의 홈페이지 회원가입 신청이 접수되었습니다.<br>
       담당 교수가 수강 여부를 확인한 뒤 승인하면 다시 메일로 알려 드립니다. 승인 후에 로그인할 수 있습니다.</p>
       <p><b>신청 과목</b><br>${m.courses.map(esc_).join('<br>')}</p>
       <hr><p style="color:#666">Your sign-up request has been received. You will get another email when it is approved.</p>`);
  });
}

// 승인 안내 메일: 관리자가 승인했을 때, 아직 안내하지 않은 과목만
function sendApproval_(admin, token, uid) {
  if (ADMIN_EMAILS.map(a => a.toLowerCase()).indexOf(String(admin.email).toLowerCase()) < 0) return 'not admin';
  if (!uid) return 'no uid';
  const m = readMember_(uid, token);
  if (!m || !m.email) return 'no member';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const key = 'approved:' + uid;
    const sent = JSON.parse(props.getProperty(key) || '[]');
    const fresh = m.approvedCourses.filter(c => sent.indexOf(c) < 0);
    if (!fresh.length) return 'nothing new';
    send_(m.email, '[강의 홈페이지] 수강 승인 안내',
      `<p>${esc_(m.name)} 님, 안녕하세요.</p>
       <p>다음 과목의 수강이 승인되었습니다.</p>
       <p><b>${fresh.map(esc_).join('<br>')}</b></p>
       <p>이제 가입한 이메일과 비밀번호로 로그인하면 과목의 자세한 내용을 볼 수 있습니다.<br>
       <a href="${SITE_URL}login.html">${SITE_URL}login.html</a></p>
       <hr><p style="color:#666">Your enrollment has been approved. You can now log in to the course homepage.</p>`);
    props.setProperty(key, JSON.stringify(sent.concat(fresh)));
    return 'sent';
  } finally { lock.releaseLock(); }
}

// ---------- 도우미 ----------
function once_(key, fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty(key)) return 'already sent';
    fn();
    props.setProperty(key, new Date().toISOString());
    return 'sent';
  } finally { lock.releaseLock(); }
}

function send_(to, subject, body) {
  MailApp.sendEmail({
    to: to, subject: subject, name: SENDER_NAME,
    htmlBody: `<div style="font-family:sans-serif;font-size:15px;line-height:1.6">${body}
      <p style="margin-top:24px">${SENDER_NAME} 드림<br><a href="${SITE_URL}">${SITE_URL}</a></p></div>`,
  });
}

// Firebase 로그인 토큰을 Google에 확인 → { localId, email }
function lookupUser_(idToken) {
  if (!idToken) throw new Error('no token');
  const r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FIREBASE_API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true,
  });
  const u = r.getResponseCode() === 200 && JSON.parse(r.getContentText()).users;
  if (!u || !u[0]) throw new Error('invalid token');
  return u[0];
}

// Firestore 회원 정보 읽기 (토큰 주인의 권한으로: 본인 또는 관리자만 읽힘)
function readMember_(uid, idToken) {
  const r = UrlFetchApp.fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/(default)/documents/members/${encodeURIComponent(uid)}`, {
    headers: { Authorization: 'Bearer ' + idToken }, muteHttpExceptions: true,
  });
  if (r.getResponseCode() !== 200) return null;
  const f = JSON.parse(r.getContentText()).fields || {};
  const str = k => (f[k] && f[k].stringValue) || '';
  const arr = k => ((f[k] && f[k].arrayValue && f[k].arrayValue.values) || []).map(v => v.stringValue).filter(Boolean);
  return { name: str('name'), email: str('email'), courses: arr('courses'), approvedCourses: arr('approvedCourses') };
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 처음 설치할 때 한 번 실행해서 메일 보내기 권한을 허용합니다 (편집기에서 이 함수를 골라 ▶ 실행).
function authorize() {
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true });
  console.log('권한 확인 완료. 오늘 보낼 수 있는 메일: ' + MailApp.getRemainingDailyQuota() + '통');
}
