(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 메뉴 색, 진행 막대, 현재 위치 */
  const nav = $('#nav'), bar = $('.progress');
  const darkSecs = $$('.hero, .dark, .epi');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const probe = 34;
    const inHero = $('.hero').getBoundingClientRect().bottom > probe;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    nav.classList.toggle('solid', !overDark);
    nav.classList.toggle('dark', overDark && !inHero);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 휴대폰 메뉴 */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* 나타나기 */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rvs.forEach(el => io.observe(el));
  }

  /* 영상: 누르면 유튜브 재생 */
  const modal = $('#ytm'), frame = $('#ytf');
  const closeYt = () => { modal.hidden = true; frame.innerHTML = ''; document.body.style.overflow = ''; };
  $$('.yt').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${b.getAttribute('aria-label') || '영상'}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    $('.yt-x', modal).focus();
  }));
  $('.yt-x', modal).addEventListener('click', closeYt);
  modal.addEventListener('click', e => { if (e.target === modal) closeYt(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeYt(); setMenu(false); } });

  /* 남은 날 (한국 시간 기준) */
  const kstToday = () => { const n = new Date(Date.now() + 9 * 3600e3); return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()); };
  const left = (y, m, d) => Math.max(0, Math.round((Date.UTC(y, m - 1, d) - kstToday()) / 864e5));
  const fmt = n => n.toLocaleString('ko-KR');
  $('#d125').textContent = fmt(left(2027, 3, 1));
  $('#d2052').textContent = fmt(left(2052, 3, 3));

  /* 퀴즈 */
  const Q = [
    { q: '1902년 3월 1일, 일곱 성도가 처음 예배드린 곳은 어디였을까요?', a: ['둔포리의 초가 15평 기도처', '함석지붕 예배당', '목조 37평 예배당'], c: 0, e: '이연일 성도 가족을 중심으로 초가집 15평을 고쳐 기도처로 삼았습니다.' },
    { q: '1912년 사애리시 선교사가 둔포교회에 세운 학교의 이름은?', a: ['에덴유치원', '진명학교(여자매일학교)', '모성고등공민학교'], c: 1, e: '여자매일학교인 진명학교는 1916년 일본 경찰에 의해 강제로 문을 닫았습니다.' },
    { q: '1951년 교인들은 무엇을 팔아 모성고등공민학교를 세웠을까요?', a: ['교회 종', '성미 15가마', '교회 땅 일부'], c: 1, e: '교인들이 바친 성미 15가마를 팔아 가난한 아이들의 학교를 세웠습니다.' },
    { q: '새 성전에서 첫 예배를 드린 날은 언제일까요?', a: ['2017년 4월 9일', '2018년 12월 2일', '2022년 3월 12일'], c: 1, e: '2017년 4월 9일은 기공예배, 2022년 3월 12일은 봉헌예배였습니다.' },
    { q: '2022년에 묻은 타임캡슐은 언제 열기로 했을까요?', a: ['2027년 3월 1일', '2042년 3월 12일', '2052년 3월 3일'], c: 2, e: '2052년 3월 3일, 지금의 어린이들이 어른이 되어 함께 열게 됩니다.' }
  ];
  let qi = 0, score = 0;
  const qq = $('#qq'), qa = $('#qa'), qf = $('#qf'), qn = $('#qn'), qnext = $('#qnext');
  function show() {
    const it = Q[qi]; qn.textContent = qi + 1; qq.textContent = it.q; qf.textContent = ''; qnext.hidden = true;
    qa.innerHTML = '';
    it.a.forEach((t, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.addEventListener('click', () => {
        $$('button', qa).forEach((x, j) => { x.disabled = true; x.classList.add(j === it.c ? 'ok' : 'no'); });
        if (i === it.c) score++;
        qf.textContent = (i === it.c ? '맞았습니다. ' : '정답은 “' + it.a[it.c] + '”입니다. ') + it.e;
        if (qi === Q.length - 1) qf.textContent += ' 다섯 문제 중 ' + score + '개를 맞혔습니다.';
        qnext.hidden = false; qnext.textContent = qi < Q.length - 1 ? '다음 문제' : '처음부터 다시';
        qnext.focus();
      });
      qa.appendChild(b);
    });
  }
  qnext.addEventListener('click', () => {
    if (qi < Q.length - 1) { qi++; show(); }
    else { qi = 0; score = 0; show(); }
  });
  show();
})();
