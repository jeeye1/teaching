// 데이터 저장소 (회원가입·로그인·승인)
// js/firebase-config.js 에 Firebase 설정이 있으면 Firebase에 저장하고,
// 비어 있으면 이 브라우저 안(localStorage)에만 저장하는 시험 모드로 동작합니다.
const KEYS = { members: 'hp_members', admin: 'hp_admin', session: 'hp_session', notices: 'hp_notices' };

function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ':' + password);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatDateTime(iso) {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const APPROVAL_WAIT_MSG = '관리자 승인 대기 중입니다. 승인 후 로그인할 수 있습니다.';
const LOGIN_FAIL_MSG = '이메일 또는 비밀번호가 올바르지 않습니다.';

// 회원 정보 중 관리자가 수정할 수 있는 항목
function memberFields(data) {
  return {
    name: data.name.trim(),
    department: data.department.trim(),
    studentId: data.studentId.trim(),
    email: data.email.trim(),
    courses: data.courses,
  };
}

// ---------- 과목별 승인 ----------
// approvedCourses: 승인된 과목 목록. status는 승인된 과목이 하나라도 있으면 'approved'(로그인 가능).
// 예전 데이터(과목별 승인 전, status만 있는 회원)도 읽을 수 있게 처리합니다.
function approvedCoursesOf(m) {
  const list = Array.isArray(m.approvedCourses) ? m.approvedCourses : (m.status === 'approved' ? (m.courses || []) : []);
  return (m.courses || []).filter(c => list.includes(c));
}
function pendingCoursesOf(m) {
  const ok = approvedCoursesOf(m);
  return (m.courses || []).filter(c => !ok.includes(c));
}
function approvalFields(m, list) {
  const ok = (m.courses || []).filter(c => list.includes(c));
  return { approvedCourses: ok, status: ok.length ? 'approved' : 'pending', approvedAt: ok.length ? (m.approvedAt || new Date().toISOString()) : null };
}

// ---------- 시험 모드: 이 브라우저 안(localStorage)에만 저장 ----------
const LocalBackend = {
  mode: 'local',
  _all() { return JSON.parse(localStorage.getItem(KEYS.members) || '[]'); },
  _save(list) { localStorage.setItem(KEYS.members, JSON.stringify(list)); },
  _emailTaken(email, exceptId) {
    const e = email.trim().toLowerCase();
    return this._all().some(m => m.email.toLowerCase() === e && m.id !== exceptId);
  },
  async init() {
    const s = JSON.parse(sessionStorage.getItem(KEYS.session) || 'null');
    if (s && s.role === 'student') {
      const m = this._all().find(x => x.id === s.id);
      // 삭제되었거나 승인이 취소된 회원은 자동 로그아웃
      if (!m || m.status !== 'approved') { sessionStorage.removeItem(KEYS.session); return null; }
      return { ...s, member: m };
    }
    return s;
  },
  async register(data) {
    if (this._emailTaken(data.email)) throw new Error('이미 가입된 이메일입니다.');
    const salt = randomHex(16);
    const list = this._all();
    list.push({
      id: randomHex(8), createdAt: new Date().toISOString(), ...memberFields(data),
      approvedCourses: [], status: 'pending', approvedAt: null, salt, passwordHash: await hashPassword(data.password, salt),
    });
    this._save(list);
  },
  async loginStudent(email, password) {
    const e = email.trim().toLowerCase();
    const m = this._all().find(x => x.email.toLowerCase() === e);
    if (!m || (await hashPassword(password, m.salt)) !== m.passwordHash) throw new Error(LOGIN_FAIL_MSG);
    if (m.status !== 'approved') throw new Error(APPROVAL_WAIT_MSG);
    sessionStorage.setItem(KEYS.session, JSON.stringify({ role: 'student', id: m.id }));
  },
  adminNeedsSetup() { return !localStorage.getItem(KEYS.admin); },
  async createAdmin(password) {
    const salt = randomHex(16);
    localStorage.setItem(KEYS.admin, JSON.stringify({ salt, passwordHash: await hashPassword(password, salt) }));
  },
  async loginAdmin(_email, password) {
    const a = JSON.parse(localStorage.getItem(KEYS.admin) || 'null');
    if (!a || (await hashPassword(password, a.salt)) !== a.passwordHash) throw new Error('관리자 비밀번호가 올바르지 않습니다.');
    sessionStorage.setItem(KEYS.session, JSON.stringify({ role: 'admin' }));
  },
  async listMembers() { return this._all(); },
  async updateMember(id, fields) {
    const list = this._all();
    const i = list.findIndex(m => m.id === id);
    if (i < 0) throw new Error('회원을 찾을 수 없습니다.');
    if (fields.email && this._emailTaken(fields.email, id)) throw new Error('이미 사용 중인 이메일입니다.');
    list[i] = { ...list[i], ...fields };
    this._save(list);
  },
  async deleteMember(id) { this._save(this._all().filter(m => m.id !== id)); },
  async logout() { sessionStorage.removeItem(KEYS.session); },
  // 공지사항 (관리자 페이지에서 등록)
  _allNotices() { return JSON.parse(localStorage.getItem(KEYS.notices) || '[]'); },
  async listNotices(courseId) { return this._allNotices().filter(n => !courseId || n.course === courseId); },
  async saveNotice(n) {
    const list = this._allNotices();
    const fields = noticeFields(n);
    const i = n.id ? list.findIndex(x => x.id === n.id) : -1;
    if (i >= 0) list[i] = { ...list[i], ...fields, updatedAt: new Date().toISOString() };
    else list.push({ id: randomHex(8), createdAt: new Date().toISOString(), ...fields });
    localStorage.setItem(KEYS.notices, JSON.stringify(list));
  },
  async deleteNotice(id) { localStorage.setItem(KEYS.notices, JSON.stringify(this._allNotices().filter(n => n.id !== id))); },
};

// 공지사항에 저장하는 항목 (course: 과목 id)
function noticeFields(n) {
  return { course: n.course, date: n.date, title: n.title.trim(), text: (n.text || '').trim(), pinned: !!n.pinned };
}

// ---------- Firebase 모드: 로그인(Authentication) + 회원 정보(Firestore 'members') ----------
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Firebase를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.'));
    document.head.appendChild(s);
  });
}
function firebaseError(err) {
  const code = (err && err.code) || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(code)) return new Error(LOGIN_FAIL_MSG);
  if (code === 'auth/email-already-in-use') return new Error('이미 가입된 이메일입니다.');
  if (code === 'auth/invalid-email') return new Error('이메일 형식을 확인해 주세요.');
  if (code === 'auth/weak-password') return new Error('비밀번호가 너무 쉽습니다. 8자 이상으로 정해 주세요.');
  if (code === 'auth/too-many-requests') return new Error('로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.');
  if (code === 'permission-denied') return new Error('권한이 없습니다. 관리자 계정으로 로그인했는지 확인해 주세요.');
  return err instanceof Error ? err : new Error(String(err));
}
// 안내 메일 요청 (apps-script/mailer.gs). 실패해도 가입·승인에는 영향 없음
function sendMail(req) {
  if (typeof MAIL_URL === 'undefined' || !MAIL_URL) return Promise.resolve();
  return fetch(MAIL_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify(req) })
    .catch(err => console.warn('메일 요청 실패', err));
}
const isAdminEmail = email => !!email && (typeof ADMIN_EMAILS !== 'undefined' ? ADMIN_EMAILS : [])
  .some(a => a.trim().toLowerCase() === email.trim().toLowerCase());

const FirebaseBackend = {
  mode: 'firebase',
  _boot() {
    if (!this._booting) {
      this._booting = (async () => {
        await loadScript(FIREBASE_SDK + 'firebase-app-compat.js');
        await Promise.all([loadScript(FIREBASE_SDK + 'firebase-auth-compat.js'), loadScript(FIREBASE_SDK + 'firebase-firestore-compat.js')]);
        firebase.initializeApp(FIREBASE_CONFIG);
        this.auth = firebase.auth();
        this.members = firebase.firestore().collection('members');
        this.noticesCol = firebase.firestore().collection('notices');
        // 저장된 로그인 상태를 불러올 때까지 기다림
        await new Promise(r => { const off = this.auth.onAuthStateChanged(() => { off(); r(); }); });
      })();
    }
    return this._booting;
  },
  async init() {
    await this._boot();
    const u = this.auth.currentUser;
    if (!u) return null;
    if (isAdminEmail(u.email)) return { role: 'admin', email: u.email };
    const snap = await this.members.doc(u.uid).get().catch(() => null);
    // 삭제되었거나 승인이 취소된 회원은 자동 로그아웃
    if (!snap || !snap.exists || snap.data().status !== 'approved') { await this.auth.signOut(); return null; }
    return { role: 'student', id: u.uid, member: { id: u.uid, ...snap.data() } };
  },
  async register(data) {
    await this._boot();
    let cred;
    try { cred = await this.auth.createUserWithEmailAndPassword(data.email.trim(), data.password); }
    catch (e) { throw firebaseError(e); }
    try {
      await this.members.doc(cred.user.uid).set({
        createdAt: new Date().toISOString(), ...memberFields(data), approvedCourses: [], status: 'pending', approvedAt: null,
      });
    } catch (e) {
      await cred.user.delete().catch(() => {});
      throw firebaseError(e);
    }
    sendMail({ type: 'signup', idToken: await cred.user.getIdToken() });
    await this.auth.signOut();
  },
  async loginStudent(email, password) {
    await this._boot();
    let cred;
    try { cred = await this.auth.signInWithEmailAndPassword(email.trim(), password); }
    catch (e) { throw firebaseError(e); }
    if (isAdminEmail(cred.user.email)) return;
    const snap = await this.members.doc(cred.user.uid).get().catch(() => null);
    if (!snap || !snap.exists) { await this.auth.signOut(); throw new Error('회원 정보가 없습니다. 관리자에게 문의해 주세요.'); }
    if (snap.data().status !== 'approved') { await this.auth.signOut(); throw new Error(APPROVAL_WAIT_MSG); }
  },
  adminNeedsSetup() { return false; },
  async loginAdmin(email, password) {
    await this._boot();
    if (!isAdminEmail(email)) throw new Error('관리자 계정이 아닙니다.');
    try { await this.auth.signInWithEmailAndPassword(email.trim(), password); }
    catch (e) { throw firebaseError(e); }
  },
  async listMembers() {
    await this._boot();
    try { return (await this.members.get()).docs.map(d => ({ id: d.id, ...d.data() })); }
    catch (e) { throw firebaseError(e); }
  },
  async updateMember(id, fields) {
    await this._boot();
    // 로그인 이메일(Authentication)은 바뀌지 않으므로 이메일은 수정하지 않음
    const { email, ...rest } = fields;
    try { await this.members.doc(id).update(rest); }
    catch (e) { throw firebaseError(e); }
    // 승인된 과목이 있으면 안내 메일 (이미 안내한 과목은 메일 스크립트가 건너뜀)
    if (rest.approvedCourses && rest.approvedCourses.length && this.auth.currentUser) {
      sendMail({ type: 'approve', uid: id, idToken: await this.auth.currentUser.getIdToken() });
    }
  },
  async deleteMember(id) {
    await this._boot();
    try { await this.members.doc(id).delete(); }
    catch (e) { throw firebaseError(e); }
  },
  async logout() { await this._boot(); await this.auth.signOut(); },
  // 공지사항: 누구나 읽고, 관리자만 쓰기 (firestore.rules 참고)
  async listNotices(courseId) {
    await this._boot();
    const q = courseId ? this.noticesCol.where('course', '==', courseId) : this.noticesCol;
    try { return (await q.get()).docs.map(d => ({ id: d.id, ...d.data() })); }
    catch (e) { throw firebaseError(e); }
  },
  async saveNotice(n) {
    await this._boot();
    const fields = noticeFields(n);
    try {
      if (n.id) await this.noticesCol.doc(n.id).update({ ...fields, updatedAt: new Date().toISOString() });
      else await this.noticesCol.add({ ...fields, createdAt: new Date().toISOString() });
    } catch (e) { throw firebaseError(e); }
  },
  async deleteNotice(id) {
    await this._boot();
    try { await this.noticesCol.doc(id).delete(); }
    catch (e) { throw firebaseError(e); }
  },
};

const firebaseOn = typeof FIREBASE_CONFIG !== 'undefined' && !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey);
const Store = Object.assign(Object.create(firebaseOn ? FirebaseBackend : LocalBackend), {
  // 페이지마다 한 번만 로그인 상태를 확인
  session() {
    if (!this._session) this._session = this.init().catch(err => { console.error(err); return null; });
    return this._session;
  },
  // 회원의 모든 신청 과목을 승인하거나 모두 취소
  setApproval(m, approved) {
    return this.updateMember(m.id, approvalFields(m, approved ? (m.courses || []) : []));
  },
  // 과목 하나만 승인하거나 취소
  setCourseApproval(m, course, approved) {
    const now = approvedCoursesOf(m).filter(c => c !== course);
    return this.updateMember(m.id, approvalFields(m, approved ? now.concat(course) : now));
  },
});

// 오른쪽 아래 '맨 위로' 버튼 — 조금 내려가면 나타납니다.
function addToTopButton() {
  if (document.getElementById('toTop')) return;
  const b = document.createElement('button');
  b.id = 'toTop';
  b.type = 'button';
  b.className = 'to-top';
  b.setAttribute('aria-label', '맨 위로');
  b.title = '맨 위로';
  b.textContent = '↑';
  b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(b);
  const toggle = () => b.classList.toggle('show', window.scrollY > 300);
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

// 공통 상단 메뉴 렌더링 — 로그인 상태(세션)를 돌려줍니다.
async function renderNav() {
  const el = document.getElementById('nav');
  addToTopButton();
  // 사이트 이름 + '개설 교과목' 드롭다운 메뉴
  const here = new URLSearchParams(location.search).get('id');
  const onCourse = /course\.html$/.test(location.pathname);
  const menu = `<div class="nav-dd" id="navDd">
      <button type="button" class="nav-dd-btn" aria-haspopup="true" aria-expanded="false">개설 교과목 <span class="caret">▾</span></button>
      <div class="nav-dd-menu" role="menu">${SITE_CONFIG.courses.map(c => `
        <a role="menuitem" href="course.html?id=${encodeURIComponent(c.id)}" class="${onCourse && (here === c.id || (!here && c === SITE_CONFIG.courses[0])) ? 'current' : ''}">
          <span class="dd-name">${escapeHtml(c.name)}</span>${c.code ? `<span class="dd-code">${escapeHtml(c.code)}</span>` : ''}</a>`).join('')}
      </div></div>`;
  const brand = `<div class="nav-left"><a href="index.html" class="brand">${escapeHtml(SITE_CONFIG.siteName)}</a>${menu}</div>`;
  const wireMenu = () => {
    const dd = document.getElementById('navDd');
    if (!dd) return;
    const btn = dd.querySelector('.nav-dd-btn');
    const set = open => { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  };
  if (el) { el.innerHTML = `<div class="nav-inner">${brand}<nav></nav></div>`; wireMenu(); }
  const s = await Store.session();
  if (!el) return s;
  let right;
  if (s && s.role === 'student') {
    right = `<span class="who">${escapeHtml(s.member.name)}님</span><a href="#" id="logout">로그아웃</a>`;
  } else if (s && s.role === 'admin') {
    right = `<a href="admin.html">관리자</a><a href="#" id="logout">로그아웃</a>`;
  } else {
    right = `<a href="login.html">로그인</a><a href="signup.html">회원가입</a><a href="admin.html" class="muted">관리자</a>`;
  }
  el.querySelector('nav').innerHTML = right;
  const lo = document.getElementById('logout');
  if (lo) lo.addEventListener('click', async e => { e.preventDefault(); await Store.logout(); location.href = 'index.html'; });
  return s;
}

// ---------- 교과목 ----------
function courseNames() {
  return SITE_CONFIG.courses.map(c => c.name);
}
function courseById(id) {
  return SITE_CONFIG.courses.find(c => c.id === id) || null;
}
function courseByName(name) {
  return SITE_CONFIG.courses.find(c => c.name === name) || null;
}
// 교과목 태그 (교과목 페이지로 연결)
function courseTag(name) {
  const c = courseByName(name);
  return c
    ? `<a class="tag link" href="course.html?id=${encodeURIComponent(c.id)}">${escapeHtml(name)}</a>`
    : `<span class="tag">${escapeHtml(name)}</span>`;
}

function courseCheckboxes(container, selected = []) {
  container.innerHTML = courseNames().map(c => `
    <label class="chk"><input type="checkbox" name="courses" value="${escapeHtml(c)}" ${selected.includes(c) ? 'checked' : ''}>
    <span>${escapeHtml(c)}</span></label>`).join('');
}

function checkedCourses(container) {
  return Array.from(container.querySelectorAll('input[name=courses]:checked'), i => i.value);
}
