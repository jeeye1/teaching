// 교과목 상세 페이지 렌더러 — js/courses/<id>.js 의 내용을 화면으로 그립니다.
(function () {
  const DAY_OFFSET = { 월: 0, 화: 1, 수: 2, 목: 3, 금: 4, 토: 5, 일: 6 };
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const ICONS = {
    calendar: '<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mode: '<path d="M4 6h16v10H4zM9 20h6M12 16v4"/>',
    place: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.8 0 5 2.2 5 5"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.calendar}</svg>`;
  const e = escapeHtml;
  // 본문 안 링크: [보이는 글자](https://주소) 형식을 링크로 바꿈
  const rich = s => e(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, text, url) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`);

  const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const parseDue = s => { const [d, t = '23:59'] = s.trim().split(/\s+/); const x = parseDate(d); const [h, mi] = t.split(':').map(Number); x.setHours(h, mi); return x; };
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const md = d => `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAYS[d.getDay()]})`;

  function dueLabel(due) {
    const diff = parseDue(due) - new Date();
    if (diff < 0) return '<span class="due-chip over">마감</span>';
    const days = Math.floor(diff / 86400000);
    if (days === 0) return '<span class="due-chip soon">오늘 마감</span>';
    return `<span class="due-chip ${days <= 3 ? 'soon' : ''}">D-${days}</span>`;
  }

  function weekDates(sch, w) {
    const mon = addDays(parseDate(sch.firstMonday), (w.week - 1) * 7);
    const hol = Object.fromEntries((sch.holidays || []).map(h => [h.date, h.name || '']));
    if (w.sessions) {
      return w.sessions.map(s => ({ date: addDays(mon, DAY_OFFSET[s.day]), holiday: null, present: null, special: s.label, short: s.short || s.label }));
    }
    return sch.classDays.map(day => {
      const d = addDays(mon, DAY_OFFSET[day]);
      const k = key(d);
      const holiday = k in hol ? hol[k] : null;
      // classes: 수업별 내용이 있으면 그 요일의 수업을 함께 돌려줌 (present: true 이면 학생 발표)
      const c = holiday === null ? (w.classes || []).find(x => x.day === day) || null : null;
      const present = holiday === null && w.presentation && w.presentation.day === day ? w.presentation.topic
        : c && c.present ? c.topic : null;
      return { date: d, holiday, present, cls: c };
    }).filter(x => !sch.startDate || key(x.date) >= sch.startDate); // 개강일(startDate) 이전 날짜는 표시하지 않음
  }

  function calendarHtml(cur) {
    const sch = cur.schedule;
    const marks = {}; // key -> {cls, label}
    const allWeeks = cur.modules.flatMap(m => m.weeks);
    allWeeks.forEach(w => weekDates(sch, w).forEach(({ date, holiday, present, special, short, cls }) => {
      marks[key(date)] = holiday !== null
        ? { type: 'holiday', label: `${w.week}주차 · 휴강${holiday ? ` (${holiday})` : ''}` }
        : special
          ? { type: 'class special', label: `${w.week}주차 · ${special}`, week: w.week, short }
        : present
          ? { type: 'class present', label: `${w.week}주차 · 학생 발표: ${present}`, week: w.week }
          : { type: 'class', label: `${w.week}주차 · ${cls ? cls.topic : w.topic}`, week: w.week };
    }));
    const notes = Object.fromEntries((sch.dayNotes || []).map(n => [n.date, n.label]));
    // hideDue: true 인 dayNote 날짜에는 달력에 '마감' 글자를 표시하지 않음
    const quiet = new Set((sch.dayNotes || []).filter(n => n.hideDue).map(n => n.date));
    // 공휴일(빨간날): 날짜만 빨갛게 표시 (휴강·수업일과 별개)
    const reds = Object.fromEntries((sch.redDays || []).map(r => [r.date, r.name || '']));
    const dues = {};
    allWeeks.forEach(w => (w.assignments || []).forEach(a => {
      if (!a.due) return;
      const k = a.due.trim().split(/\s+/)[0];
      (dues[k] = dues[k] || []).push(a.title);
    }));
    const keys = [...Object.keys(marks), ...Object.keys(dues)].sort();
    if (!keys.length) return '';
    let m = parseDate(keys[0]); m = new Date(m.getFullYear(), m.getMonth(), 1);
    const last = parseDate(keys[keys.length - 1]);
    const todayKey = key(new Date());
    const months = [];
    while (m <= last) {
      const first = (m.getDay() + 6) % 7; // 월요일 시작: 월=0 … 일=6
      const daysIn = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      let cells = '';
      for (let i = 0; i < first; i++) cells += '<div class="cal-cell empty"></div>';
      for (let d = 1; d <= daysIn; d++) {
        const k = key(new Date(m.getFullYear(), m.getMonth(), d));
        const mk = marks[k];
        const du = dues[k];
        const note = notes[k];
        const red = k in reds;
        const title = [reds[k], note, mk && mk.label, du && `마감: ${du.join(', ')}`].filter(Boolean).join('\n');
        const cls = ['cal-cell', mk ? mk.type : '', du ? 'due' : '', note ? 'noted' : '', k === todayKey ? 'today' : '', red ? 'red' : '', ['sun', '', '', '', '', '', 'sat'][new Date(m.getFullYear(), m.getMonth(), d).getDay()]].join(' ');
        const isClass = mk && mk.type.startsWith('class');
        const inner = `<span class="n">${d}</span>${red && reds[k] && !mk && !note ? `<span class="wk red-txt">${e(reds[k])}</span>` : ''}${isClass ? `<span class="wk">${mk.type === 'class present' ? '발표' : mk.short ? e(mk.short) : `${mk.week}주`}</span>` : ''}${note ? `<span class="wk note${du && !mk && !quiet.has(k) ? ' due-txt' : ''}">${e(note)}</span>` : ''}${mk && mk.type === 'holiday' ? '<span class="wk">휴강</span>' : ''}${du && !mk && !quiet.has(k) ? '<span class="wk due-txt">마감</span>' : ''}`;
        cells += isClass
          ? `<a href="#week-${mk.week}" class="${cls}" title="${e(title)}" data-week="${mk.week}">${inner}</a>`
          : `<div class="${cls}" ${title ? `title="${e(title)}"` : ''}>${inner}</div>`;
      }
      months.push(`<div class="cal-month" data-ym="${m.getFullYear()}-${m.getMonth()}" data-title="${m.getFullYear()}년 ${m.getMonth() + 1}월">
        <div class="cal-grid">${['월', '화', '수', '목', '금', '토', '일'].map(w => `<div class="cal-wd${w === '일' ? ' sun' : w === '토' ? ' sat' : ''}">${w}</div>`).join('')}${cells}</div></div>`);
      m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    }
    return `<div class="cal">
      <div class="cal-nav">
        <button type="button" class="cal-btn" data-dir="-1" aria-label="이전 달">‹</button>
        <div class="cal-title"></div>
        <button type="button" class="cal-btn" data-dir="1" aria-label="다음 달">›</button>
      </div>
      <div class="cal-months">${months.join('')}</div>
      <div class="cal-legend"><span><i class="lg class"></i>수업일</span><span><i class="lg present"></i>학생 발표</span>${allWeeks.some(w => w.sessions && w.sessions.length) ? '<span><i class="lg special"></i>면담</span>' : ''}<span><i class="lg holiday"></i>휴강</span><span><i class="lg due"></i>과제 마감</span></div>
    </div>`;
  }

  // 참고 자료: 종류별로 묶어 표시. 영상 종류(영화·다큐멘터리·드라마·K-pop·음악·예능·애니메이션)는 유튜브 검색 링크
  const VIDEO_TYPES = ['영화', '다큐멘터리', '드라마', 'K-pop', '음악', '예능', '애니메이션'];
  // 참고 자료 종류별 이름표 색 (css/style.css 의 .rt-… 참고)
  const REF_CLS = { '서적': 'book', '논문': 'paper', '소설': 'novel', '만화': 'comic', '웹툰': 'comic', '유네스코 유산': 'unesco', '영화': 'film', '드라마': 'drama', '다큐멘터리': 'docu', 'K-pop': 'kpop', '음악': 'music', '예능': 'variety', '애니메이션': 'anim', '게임·e스포츠': 'game' };
  function refsHtml(list) {
    return (list || []).length ? `<div class="wk-block"><h4>참고 자료</h4><div class="refs">${list.map(g => `
      <div class="ref-g"><span class="ref-t${VIDEO_TYPES.includes(g.type) ? ' vid' : ''}${REF_CLS[g.type] ? ` rt-${REF_CLS[g.type]}` : ''}">${e(g.type)}</span><ul>${g.items.map(it => VIDEO_TYPES.includes(g.type)
        ? `<li><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(it)}" target="_blank" rel="noopener">▶ ${e(it)}</a></li>`
        : `<li>${rich(it)}</li>`).join('')}</ul></div>`).join('')}</div></div>` : '';
  }

  function weekHtml(cur, w) {
    const notes = Object.fromEntries((cur.schedule.dayNotes || []).map(n => [n.date, n.label]));
    // 수업별 내용(classes)이 있는 주차: 수업마다 날짜·회차·주제·내용을 따로 표시
    const classList = (w.classes || []).length ? (() => {
      return `<div class="cls-list">${weekDates(cur.schedule, w).map(({ date, holiday, cls }) => {
        const note = notes[key(date)] ? ` <b class="note-tag">${e(notes[key(date)])}</b>` : '';
        if (holiday !== null) return `<div class="cls"><span class="wd holiday">${md(date)} 휴강${holiday ? ` · ${e(holiday)}` : ''}</span>${note}</div>`;
        if (!cls) return '';
        return `<div class="cls${cls.present ? ' pres' : ''}">
          <div class="cls-head"><span class="wd${cls.present ? ' present' : ''}">${md(date)}</span>${note}<strong>${e(cls.topic)}</strong></div>
          ${cls.content ? `<p>${rich(cls.content)}</p>` : ''}${refsHtml(cls.refs)}</div>`;
      }).join('')}</div>`;
    })() : '';
    const dates = weekDates(cur.schedule, w).map(({ date, holiday, present, special }) => {
      const note = notes[key(date)] ? ` <b class="note-tag">${e(notes[key(date)])}</b>` : '';
      return holiday !== null ? `<span class="wd holiday">${md(date)} 휴강${holiday ? ` · ${e(holiday)}` : ''}${note}</span>`
        : special ? `<span class="wd special">${md(date)} ${e(special)}${note}</span>`
        : present ? `<span class="wd present">${md(date)} 학생 발표 · ${e(present)}${note}</span>`
        : `<span class="wd">${md(date)}${note}</span>`;
    }).join('');
    const videos = (w.videos || []).length ? `<div class="wk-block"><h4>참고 영상</h4><ul class="vids">${w.videos.map(v => {
      const url = v.url || `https://www.youtube.com/results?search_query=${encodeURIComponent(v.title)}`;
      return `<li><a href="${e(url)}" target="_blank" rel="noopener">▶ ${e(v.title)}</a></li>`;
    }).join('')}</ul></div>` : '';
    const refs = refsHtml(w.refs);
    const asg = (w.assignments || []).length ? `<div class="wk-block"><h4>과제</h4>${w.assignments.map(a => `
      <div class="asg"><div class="asg-top"><strong>${e(a.title)}</strong>${a.due ? `<span class="asg-due">마감 ${e(a.due)} ${dueLabel(a.due)}</span>` : ''}</div>
      <p>${rich(a.desc)}</p></div>`).join('')}</div>` : '';
    const badges = `${w.presentation || (w.classes || []).some(c => c.present) ? '<span class="mini pres-mini">발표</span>' : ''}${(w.videos || []).length ? `<span class="mini">영상 ${w.videos.length}</span>` : ''}`;
    return `<details class="week" id="week-${w.week}">
      <summary><span class="wnum">${w.week}주차</span><span class="wtopic">${e(w.topic || (() => { const cs = w.classes || [], lec = cs.filter(c => !c.present); return (lec.length ? lec : cs).map(c => c.topic).join(' · '); })())}</span><span class="wbadges">${badges}</span></summary>
      <div class="week-body">${classList || `<div class="wdates">${dates}</div><p>${e(w.content)}</p>`}${refs}${videos}${asg}</div>
    </details>`;
  }

  // 빈칸 양식 표 (___ 는 빈칸)
  function templateHtml(tp) {
    const fill = s => e(s).split('___').join('<span class="blank"></span>');
    return `<div class="tpl">
      ${tp.title ? `<h4>${e(tp.title)}</h4>` : ''}
      <div class="tpl-table"><table><tbody>${tp.rows.map(r => `<tr>
        <th>${e(r.step)}</th>
        <td>${fill(r.text)}${r.hint ? ` <span class="tpl-hint">(${e(r.hint)})</span>` : ''}</td></tr>`).join('')}
      </tbody></table></div></div>`;
  }

  // 평가기준 표 (평가 방법 항목을 펼치면 표시)
  function rubricHtml(r) {
    const head = r.head || ['평가 기준', '내용', '점수'];
    // 목록 항목: 문자열, 또는 { text, list } (list는 한 단계 들여쓴 하위 목록)
    const ul = list => (list || []).length ? `<ul>${list.map(t => typeof t === 'string'
      ? `<li>${rich(t)}</li>`
      : `<li>${rich(t.text)}${ul(t.list)}</li>`).join('')}</ul>` : '';
    const rows = r.rows.map(row => `<tr>
      <th${r.compact ? ' class="rb-key"' : ''}>${e(row.item)}</th>
      <td>${row.text ? `<p>${rich(row.text)}</p>` : ''}${ul(row.list)}
        ${(row.sub || []).map(s => `<div class="rb-sub"><strong>${e(s.title)}</strong>${s.text ? `<p>${rich(s.text)}</p>` : ''}${ul(s.list)}${s.note ? `<p class="rb-note">${rich(s.note)}</p>` : ''}</div>`).join('')}
        ${row.warn ? `<p class="rb-warn">${rich(row.warn)}</p>` : ''}${row.note ? `<p class="rb-note">${rich(row.note)}</p>` : ''}</td>
      <td class="rb-score">${e(row.score)}</td></tr>`).join('');
    const notes = (r.notes || []).map(n => typeof n === 'string'
      ? `<li>${rich(n)}</li>`
      : `<li${n.warn ? ' class="rb-x"' : ''}>${rich(n.text)}${(n.list || []).length ? `<ol>${n.list.map(t => `<li>${rich(t)}</li>`).join('')}</ol>` : ''}</li>`).join('');
    return `<div class="rubric">
      ${r.title ? `<h4>${e(r.title)}</h4>` : ''}
      <div class="rb-table"><table>
        <colgroup><col class="rb-c1${r.compact ? ' rb-cs' : ''}"><col><col class="rb-c3"></colgroup>
        <thead><tr><th>${e(head[0])}</th><th>${e(head[1])}</th><th class="rb-score">${e(head[2])}</th></tr></thead>
        <tbody>${rows}</tbody>
        ${r.total ? `<tfoot><tr><th colspan="2">합계</th><td class="rb-score">${e(r.total)}</td></tr></tfoot>` : ''}
      </table></div>
      ${notes ? `<div class="rb-notes"><strong>유의 사항</strong><ul>${notes}</ul></div>` : ''}
    </div>`;
  }

  // 인턴십·채용 공고 (과목 파일의 jobs). 마감일(deadline)이 지난 공고는 자동으로 숨김
  // 마감까지 남은 날 배지: 3일 이내 빨강, 7일 이내 주황, 그 외 초록
  function ddayBadge(n) {
    const cls = n <= 3 ? ' urgent' : n <= 7 ? ' soon' : '';
    return `<span class="jb-dl${cls}">${n === 0 ? '오늘 마감' : `D-${n}`}</span>`;
  }

  function jobsHtml(jb) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = s => { const m = String(s || '').match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
    const items = (jb.items || []).filter(x => { const dl = day(x.deadline); return !dl || dl >= today; });
    const dleft = s => { const dl = day(s); return dl ? ddayBadge(Math.round((dl - today) / 864e5)) : ''; };
    return `<section class="card c-sec" id="jobs"><h2>${e(jb.title)}</h2>${jb.lead ? `<p class="c-lead">${e(jb.lead)}</p>` : ''}
      <div class="jb-links">${(jb.links || []).map(l => `<a class="btn outline jb-link" href="${e(l.url)}" target="_blank" rel="noopener">${e(l.label)} <span class="ext">↗</span></a>`).join('')}</div>
      ${items.length ? `<h3>${e(jb.itemsTitle || '추천 공고')}</h3><ul class="jb-list">${items.map(x => `<li>
          <div class="jb-top">${x.source ? `<span class="jb-src">${e(x.source)}</span>` : ''}${x.category ? `<span class="jb-cat">${e(x.category)}</span>` : ''}${x.deadline ? dleft(x.deadline) : ''}</div>
          <a class="jb-title" href="${e(x.url)}" target="_blank" rel="noopener">${e(x.title)} <span class="ext">↗</span></a>
          <div class="jb-meta">${[x.posted && `게시 ${e(x.posted)}`, x.deadline && `마감 ${e(x.deadline)}`].filter(Boolean).join(' · ')}</div>
          ${x.note ? `<p class="jb-note">${e(x.note)}</p>` : ''}</li>`).join('')}</ul>`
        : jb.feed ? '' : `<p class="jb-empty">${e(jb.emptyText || '지금 올라온 추천 공고가 없습니다. 위 버튼으로 최신 공고를 확인하세요.')}</p>`}
      ${jb.feed ? `<div class="jb-feed" data-url="${e(jb.feed.url)}" data-limit="${Number(jb.feed.limit) || 10}" data-exclude="${e((jb.items || []).map(x => x.url).join(' '))}"><h3>${e(jb.feed.title || '최신 공고')}</h3><p class="jb-empty">불러오는 중…</p></div>` : ''}
    </section>`;
  }

  // 최신 공고(자동 수집): data/jobs-feed.json 을 읽어 목록으로 표시 (GitHub Actions가 매일 갱신)
  function loadJobsFeed(root) {
    const box = root.querySelector('.jb-feed');
    if (!box) return;
    const limit = Number(box.dataset.limit) || 10;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dleft = s => ddayBadge(Math.round((new Date(s + 'T00:00:00') - today) / 864e5));
    const li = x => `<li>
      <div class="jb-top"><span class="jb-src">${e(x.source)}</span>${x.category ? `<span class="jb-cat">${e(x.category)}</span>` : ''}${x.deadline ? dleft(x.deadline) : ''}</div>
      <a class="jb-title" href="${e(x.url)}" target="_blank" rel="noopener">${e(x.title)} <span class="ext">↗</span></a>
      <div class="jb-meta">${[x.posted && `게시 ${e(x.posted)}`, x.deadline && `마감 ${e(x.deadline)}`].filter(Boolean).join(' · ')}</div></li>`;
    fetch(box.dataset.url, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(feed => {
        // 마감일이 지난 공고는 숨김 (수집 후 하루가 지나도 바로 반영)
        // 추천 공고에 이미 있는 공고는 빼고 보여 줌
        const skip = new Set((box.dataset.exclude || '').split(' ').filter(Boolean));
        const items = (feed.items || []).filter(x => !skip.has(x.url) && (!x.deadline || new Date(x.deadline + 'T00:00:00') >= today));
        const title = box.querySelector('h3').outerHTML;
        const upd = feed.updated ? `<p class="jb-upd">GSC Career·서울시글로벌센터 목록에서 자동으로 가져온 공고입니다. 마지막 갱신 ${e(feed.updated)}</p>` : '';
        if (!items.length) { box.innerHTML = `${title}${upd}<p class="jb-empty">지금 올라온 공고가 없습니다.</p>`; return; }
        box.innerHTML = `${title}${upd}<ul class="jb-list">${items.map((x, i) => li(x).replace('<li>', i < limit ? '<li>' : '<li hidden>')).join('')}</ul>
          ${items.length > limit ? `<button type="button" class="btn small gray jb-more">전체 ${items.length}개 보기</button>` : ''}`;
        const more = box.querySelector('.jb-more');
        if (more) more.addEventListener('click', () => { box.querySelectorAll('.jb-list li[hidden]').forEach(x => { x.hidden = false; }); more.remove(); });
      })
      .catch(() => { box.querySelector('.jb-empty').textContent = '최신 공고를 불러오지 못했습니다. 위 버튼으로 게시판을 확인하세요.'; });
  }

  // 공지사항 목록: 고정 공지 먼저, 그다음 최신 날짜 순
  function noticesHtml(list) {
    const sorted = (list || []).slice().sort((a, b) => (!!b.pinned - !!a.pinned) || String(b.date).localeCompare(String(a.date)));
    return sorted.length ? `<ul class="notices">${sorted.map(n => `<li>${n.pinned ? '<span class="pin">고정</span>' : ''}
      <span class="n-date">${e(n.date)}</span><div><strong>${e(n.title)}</strong>${n.text ? `<p>${rich(n.text)}</p>` : ''}</div></li>`).join('')}</ul>`
      : '<p class="n-empty">등록된 공지사항이 없습니다.</p>';
  }
  // 관리자 페이지에서 등록한 공지를 과목 파일의 공지와 합쳐 다시 그림 (course.html에서 호출)
  window.renderCourseNotices = function (root, d, extra) {
    const body = root.querySelector('#notices .n-body');
    if (body) body.innerHTML = noticesHtml((d.notices || []).concat(extra || []));
  };

  window.renderCourseDetail = function (root, course, d) {
    const h = d.hero, ab = d.about, jb = d.jobs, cur = d.curriculum, ft = d.fieldTrip, g = d.guide, fq = d.faq;
    const notices = d.notices || [];
    // 공지사항: 과목 파일에 notices가 있으면(비어 있어도) 학습 목표 바로 다음에 표시
    const hasNotices = Array.isArray(d.notices);
    const sections = [
      ab && ['about', ab.title],
      hasNotices && ['notices', '공지사항'],
      jb && ['jobs', jb.title],
      cur && ['curriculum', cur.title],
      ft && ['fieldtrip', ft.title],
      g && ['guide', g.title],
      fq && ['faq', fq.title],
    ].filter(Boolean);
    // 비회원 안내: 주차별 내용·평가 기준은 이 과목 수강생만 펼쳐 볼 수 있음 (잠금 해제는 course.html)
    const lockNote = `<p class="lock-note">🔒 각 항목의 자세한 내용은 이 과목 수강생만 볼 수 있습니다. <a href="login.html">로그인</a> · <a href="signup.html">회원가입</a></p>`;

    // 처음에는 잠근 상태로 그리고, 로그인 확인 후 course.html에서 풀어 줌
    root.classList.add('c-locked');
    // membersOnly: 이 과목 수강생·관리자에게만 보일 부분 (과목 파일에서 지정: 'calendar' 수업 달력, 'routes' 조별 답사 표)
    const mo = k => (d.membersOnly || []).includes(k) ? 'members-only' : '';
    root.innerHTML = `
      <section class="card c-hero">
        <div class="c-hero-top">
          ${h.badge ? `<span class="c-badge">${e(h.badge)}</span>` : ''}
        </div>
        <h1>${e(h.title)}</h1>
        ${h.subtitle || course.code ? `<p class="c-subtitle">${[h.subtitle, course.code].filter(Boolean).map(e).join(' · ')}</p>` : ''}
        <p class="c-desc">${e(h.description)}</p>
        <div class="c-btns">
          ${h.curriculumButton && h.curriculumButton.label ? `<a class="btn" href="#curriculum">${e(h.curriculumButton.label)}</a>` : ''}
          ${h.enrollButton && h.enrollButton.label ? `<a class="btn outline" href="${e(h.enrollButton.url)}" target="_blank" rel="noopener">${e(h.enrollButton.label)}</a>` : ''}
        </div>
        ${(h.facts || []).length ? `<div class="c-facts">${h.facts.map(f => `
          <div class="c-fact"><span class="ic">${icon(f.icon)}</span><div><div class="fl">${e(f.label)}</div><div class="fv">${e(f.value)}</div></div></div>`).join('')}</div>` : ''}
      </section>

      <nav class="c-subnav">${sections.map(([id, t]) => `<a href="#${id}">${e(t)}</a>`).join('')}</nav>

      ${ab ? `<section class="card c-sec" id="about"><h2>${e(ab.title)}</h2><p class="c-lead">${e(ab.lead)}</p>
        ${(ab.stats || []).length ? `<div class="stats">${ab.stats.map(s => `<div class="stat"><div class="sv">${e(s.value)}<small>${e(s.suffix)}</small></div><div class="sl">${e(s.label)}</div></div>`).join('')}</div>` : ''}
        <h3>${e(ab.strengthsTitle)}</h3>
        <div class="strengths">${(ab.strengths || []).map((s, i) => `<div class="strength"><span class="snum">${String(i + 1).padStart(2, '0')}</span><strong>${e(s.title)}</strong><p>${e(s.text)}</p></div>`).join('')}</div>
      </section>` : ''}

      ${hasNotices ? `<section class="card c-sec" id="notices"><h2>공지사항</h2>
        <div class="n-body">${noticesHtml(notices)}</div></section>` : ''}

      ${jb ? jobsHtml(jb) : ''}

      ${cur ? `<section class="card c-sec" id="curriculum"><h2>${e(cur.title)}</h2><p class="c-lead">${e(cur.lead)}</p>
        <div class="sched-info">
          <span><b>수업 요일</b> ${e(cur.schedule.classDays.join('·'))}</span>
          <span><b>시간</b> ${e(cur.schedule.time)}</span>
          <span><b>장소</b> ${e(cur.schedule.location)}</span>
        </div>
        <div class="${mo('calendar')}"><h3>${e(cur.calendarTitle)}</h3>
        ${calendarHtml(cur)}</div>
        <h3>${e(cur.weeklyTitle)}</h3>
        ${lockNote}
        ${cur.modules.map(m => `<div class="module">${m.name || m.title ? `<div class="mod-head">${m.name ? `<span class="mod-name">${e(m.name)}</span>` : ''}${e(m.title)}</div>` : ''}
          ${m.weeks.map(w => weekHtml(cur, w)).join('')}</div>`).join('')}
      </section>` : ''}

      ${ft ? `<section class="card c-sec" id="fieldtrip"><h2>${e(ft.title)}</h2><p class="c-lead">${e(ft.lead)}</p>
        ${(ft.routes || []).length ? (() => {
          // 장소 이름 → 표 번호·홈페이지 (아래 장소 표와 같은 번호)
          const idx = n => ft.places.findIndex(p => p.name === n);
          const cell = n => { const i = idx(n), p = ft.places[i];
            return `<span class="ft-num">${i + 1}</span>${p && p.url ? `<a href="${e(p.url)}" target="_blank" rel="noopener">${e(n)}</a>` : e(n)}`; };
          // 장소 표의 요금(fee)을 조별 표에도 표시
          const fee = n => { const p = ft.places[idx(n)]; return p && p.fee ? `<div class="ft-pfee">요금 ${e(p.fee)}</div>` : ''; };
          // 답사 주제가 하나도 없으면 주제 칸을 숨김. routeLabels: 두 장소 칸의 제목 (기본: 1차 답사 / 2차 답사)
          const hasTheme = ft.routes.some(r => r.theme);
          const [l1, l2] = ft.routeLabels || ['1차 답사', '2차 답사'];
          return `<div class="${mo('routes')}"><h3 class="ft-sub">${e(ft.routesTitle || '조별 답사 코스')}</h3>
            ${ft.routesNote ? `<p class="ft-routes-note">${e(ft.routesNote)}</p>` : ''}
            ${ft.routesWarn ? `<p class="ft-routes-note ft-warn">${e(ft.routesWarn)}</p>` : ''}
            <div class="ft-table ft-routes"><table>
              <colgroup><col class="w-team">${hasTheme ? '<col class="w-theme">' : ''}<col class="w-people"><col><col></colgroup>
              <thead><tr><th class="ft-c">조</th>${hasTheme ? '<th>답사 주제</th>' : ''}<th class="ft-c">인원</th><th>${e(l1)}</th><th>${e(l2)}</th></tr></thead>
              <tbody>${ft.routes.map(r => { const ppl = r.people ?? (ft.places[idx(r.part1)] || {}).people;
                return `<tr><td class="ft-c rt-team"><b>${e(String(r.team))}조</b></td>
                ${hasTheme ? `<td class="rt-theme">${e(r.theme || '')}</td>` : ''}
                <td class="ft-c rt-ppl">${ppl ? `${e(String(ppl))}명` : ''}</td>
                <td class="rt-p" data-label="${e(l1)}"><div class="ft-nm">${cell(r.part1)}</div>${fee(r.part1)}${r.date1 ? `<div class="ft-pdate">발표 ${e(r.date1)}</div>` : ''}</td><td class="rt-p" data-label="${e(l2)}"><div class="ft-nm">${cell(r.part2)}</div>${fee(r.part2)}${r.date2 ? `<div class="ft-pdate">발표 ${e(r.date2)}</div>` : ''}</td></tr>`; }).join('')}</tbody>
            </table></div></div>
            <h3 class="ft-sub">${e(ft.placesTitle || '장소 정보')}</h3>`;
        })() : ''}
        ${ft.mapUrl ? `<a class="ft-mapbtn" href="${e(ft.mapUrl)}" target="_blank" rel="noopener"><span class="ft-mapico">📍</span>${e(ft.mapLabel || '네이버 지도에서 답사 장소 모두 보기')}<span class="ext">↗</span></a>` : ''}
        <div class="ft-table ft-places"><table>
          <colgroup><col class="w-name"><col class="w-m"><col class="w-m"><col></colgroup>
          <thead><tr><th>장소</th><th class="ft-c">위치</th><th class="ft-c">요금</th><th>필수 확인 사항</th></tr></thead>
          <tbody>${ft.places.map((p, i) => `${p.part && (i === 0 || ft.places[i - 1].part !== p.part)
              ? `<tr class="ft-part"><th colspan="4">${e((ft.partTitles || {})[p.part] || `${p.part}차 답사`)}</th></tr>` : ''}<tr>
            <td class="ft-name"><div class="ft-nm"><span class="ft-num">${i + 1}</span><div>${p.url
              ? `<a href="${e(p.url)}" target="_blank" rel="noopener">${e(p.name)}&nbsp;<span class="ext">↗</span></a>`
              : `<span>${e(p.name)}</span>`}</div></div></td>
            <td class="ft-c ft-area" data-label="위치">${e(p.area)}</td>
            <td class="ft-c ft-fee" data-label="요금">${e(p.fee)}</td>
            <td class="ft-check">${e(p.check)}</td></tr>`).join('')}</tbody>
        </table></div>
        ${(ft.notes || []).length ? `<ul class="ft-notes">${ft.notes.map(n => `<li>${e(n)}</li>`).join('')}</ul>` : ''}
      </section>` : ''}

      ${g ? `<section class="card c-sec" id="guide"><h2>${e(g.title)}</h2><p class="c-lead">${e(g.lead)}</p>
        <h3>${e(g.preparationTitle)}</h3>
        <div class="prep">${g.preparation.map(p => `<div class="prep-item"><strong>${e(p.title)}</strong><p>${e(p.text)}</p></div>`).join('')}</div>
        <h3>${e(g.gradingTitle)}</h3>
        ${g.grading.some(x => (x.details || []).length) ? '<p class="gr-hint">항목을 누르면 자세한 기준을 볼 수 있습니다.</p>' + lockNote : ''}
        <div class="grading">${g.grading.map(x => {
          const head = `<div class="gr-top"><span>${e(x.label)}</span><b>${e(x.value)}</b></div>
            <div class="gr-bar"><i style="width:${parseFloat(x.value) || 0}%"></i></div>
            ${x.desc ? `<p>${e(x.desc)}</p>` : ''}`;
          return (x.details || []).length || x.rubric || x.template
            ? `<details class="gr gr-x" name="grading"><summary>${head}</summary>
                ${(x.details || []).length ? `<ul class="gr-more">${x.details.map(t => typeof t === 'string'
                  ? `<li${t.startsWith('마감:') ? ' class="gr-due"' : ''}>${rich(t)}</li>`
                  : `<li>${rich(t.text)}<ol class="gr-sub">${(t.list || []).map(s => `<li${s.startsWith('마감:') ? ' class="gr-due"' : ''}>${rich(s)}</li>`).join('')}</ol></li>`).join('')}</ul>` : ''}
                ${x.template ? [].concat(x.template).map(templateHtml).join('') : ''}${x.rubric ? [].concat(x.rubric).map(rubricHtml).join('') : ''}${x.templateAfter ? [].concat(x.templateAfter).map(templateHtml).join('') : ''}</details>`
            : `<div class="gr">${head}</div>`;
        }).join('')}</div>
      </section>` : ''}

      ${fq ? `<section class="card c-sec" id="faq"><h2>${e(fq.title)}</h2>
        ${fq.items.map(it => `<details class="faq"><summary>${e(it.q)}</summary><p>${rich(it.a)}</p>${(it.list || []).length ? `<ol class="faq-list">${it.list.map(s => `<li>${rich(s)}</li>`).join('')}</ol>` : ''}${it.template ? templateHtml(it.template) : ''}${it.table ? `
          <div class="faq-table"><table>
            <thead><tr>${it.table.head.map(c => `<th>${e(c)}</th>`).join('')}</tr></thead>
            <tbody>${it.table.rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${e(c)}</th>` : `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div>` : ''}</details>`).join('')}
      </section>` : ''}

      <p class="foot"><a href="index.html">← 홈으로</a></p>`;

    loadJobsFeed(root);

    // 달력: 한 달씩 보기 (이번 달이 학기 중이면 이번 달, 아니면 학기 첫 달부터)
    const cal = root.querySelector('.cal');
    if (cal) {
      const months = [...cal.querySelectorAll('.cal-month')];
      const now = new Date();
      let idx = Math.max(0, months.findIndex(x => x.dataset.ym === `${now.getFullYear()}-${now.getMonth()}`));
      const prev = cal.querySelector('[data-dir="-1"]'), next = cal.querySelector('[data-dir="1"]');
      const show = i => {
        idx = Math.min(Math.max(i, 0), months.length - 1);
        months.forEach((x, j) => { x.hidden = j !== idx; });
        cal.querySelector('.cal-title').textContent = months[idx].dataset.title;
        prev.disabled = idx === 0;
        next.disabled = idx === months.length - 1;
      };
      prev.addEventListener('click', () => show(idx - 1));
      next.addEventListener('click', () => show(idx + 1));
      show(idx);
    }

    // 비회원 잠금: 항목을 누르면 열지 않고 가까운 안내 문구를 강조
    const LOCKED_SEL = 'details.week, details.gr-x, details.faq';
    const flashLock = d => {
      const sec = d.closest('section');
      const note = sec && sec.querySelector('.lock-note');
      if (!note) return;
      note.classList.remove('flash'); void note.offsetWidth; note.classList.add('flash');
    };
    root.addEventListener('click', ev => {
      const s = ev.target.closest('summary');
      if (!s || !root.classList.contains('c-locked') || !s.parentElement.matches(LOCKED_SEL)) return;
      ev.preventDefault();
      flashLock(s.parentElement);
    });

    // 주차별 강의 계획·평가 방법·자주 묻는 질문: 한 항목을 열면 같은 묶음의 나머지는 닫힘
    ['details.week', '.gr-x', 'details.faq'].forEach(sel => {
      const group = [...root.querySelectorAll(sel)];
      group.forEach(d => d.addEventListener('toggle', () => {
        // 비회원이면 주차·평가 항목은 열리지 않음 (주소의 #week-N, 인쇄용 모두 펼치기 포함)
        if (d.open && root.classList.contains('c-locked') && d.matches(LOCKED_SEL)) { d.open = false; flashLock(d); return; }
        if (window.__printAll) return; // 인쇄·PDF용으로 모두 펼칠 때는 닫지 않음
        if (d.open) group.forEach(o => { if (o !== d) o.open = false; });
      }));
    });

    // 달력의 수업일을 누르면 해당 주차를 펼침
    const openWeek = () => {
      const m = location.hash.match(/^#week-(\d+)$/);
      if (!m) return;
      const el = document.getElementById(`week-${m[1]}`);
      if (el) { el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    window.addEventListener('hashchange', openWeek);
    openWeek();
  };
})();
