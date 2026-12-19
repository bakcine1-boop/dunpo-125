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

  /* 남은 날: 한국 시간 자정 기준 날짜 차이 */
  const kst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
  const today0 = Date.UTC(kst[0], kst[1] - 1, kst[2]);
  const left = (y, m, d) => Math.max(0, Math.round((Date.UTC(y, m - 1, d) - today0) / 864e5));
  const fmt = n => n.toLocaleString('ko-KR');
  $('#d125').textContent = fmt(left(2027, 3, 1));
  $('#d2052').textContent = fmt(left(2052, 3, 3));

  /* 연도 짝 맞추기 */
  const P = [
    { y: '1912', e: '사애리시 선교사가 여자매일학교인 진명학교를 세웠습니다', n: '진명학교는 1916년 일본 경찰에 의해 강제로 문을 닫았습니다.' },
    { y: '1938', e: '둔포리 257-1번지에 목조 37평 예배당을 지었습니다', n: '교회는 그해 4월 기공식과 5월 봉헌이 동아일보에 실렸다고 소개합니다. 이 자리에서 80년을 예배했습니다.' },
    { y: '1951', e: '교인들이 성미 15가마를 팔아 가난한 아이들의 학교를 세웠습니다', n: '같은 해 남창교회와 성곡교회도 세웠습니다.' },
    { y: '2018', e: '아산테크노밸리 새 성전에서 첫 예배를 드렸습니다', n: '봉헌예배는 코로나로 미뤄져 2022년 3월 12일에 드렸습니다.' },
    { y: '2052', e: '봉헌 기념 타임캡슐을 열기로 한 해입니다', n: '여는 날은 3월 3일. 지금의 어린이들이 어른이 되어 엽니다.' }
  ];
  const mev = $('#mev'), myr = $('#myr'), mf = $('#mf'), mre = $('#mre');
  let pick = null, got = 0;
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  function build() {
    pick = null; got = 0; mf.textContent = ''; mre.hidden = true; mev.innerHTML = ''; myr.innerHTML = '';
    shuffle(P).forEach(it => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = it.e; b.dataset.y = it.y;
      b.addEventListener('click', () => { if (b.classList.contains('done')) return; $$('button', mev).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = b; mf.textContent = '이제 오른쪽에서 해를 고르세요.'; });
      li.appendChild(b); mev.appendChild(li);
    });
    [...P].sort((a, b) => a.y - b.y).forEach(it => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = it.y;
      b.addEventListener('click', () => {
        if (b.classList.contains('done')) return;
        if (!pick) { mf.textContent = '먼저 왼쪽에서 일을 하나 고르세요.'; return; }
        if (pick.dataset.y === it.y) {
          pick.classList.remove('sel'); pick.classList.add('done'); b.classList.add('done'); b.disabled = true; got++;
          mf.textContent = '맞습니다. ' + it.n; pick = null;
          if (got === P.length) { mf.textContent += ' 다섯 쌍을 모두 맞혔습니다.'; mre.hidden = false; }
        } else { b.classList.add('miss'); setTimeout(() => b.classList.remove('miss'), 700); mf.textContent = it.y + '년은 아닙니다. 다시 골라 보세요.'; }
      });
      li.appendChild(b); myr.appendChild(li);
    });
  }
  mre.addEventListener('click', build);
  build();
})();
