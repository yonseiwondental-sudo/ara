/* =====================================================================
   아라한의원 — 에디토리얼 스크롤 모션 (바닐라 JS, IntersectionObserver + rAF)
   ===================================================================== */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canIO = 'IntersectionObserver' in window;
  var on = root.classList.contains('m-on') && !reduce && canIO;
  if (!on) root.classList.remove('m-on');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia && matchMedia(q).matches; };

  /* ---------- FAQ 아코디언 (모션 여부와 무관하게 동작) ---------- */
  $$('.faq details').forEach(function (d) {
    d.removeAttribute('name');
    var p = $(':scope > p', d);
    if (p) {
      var a = document.createElement('div'); a.className = 'faq__a';
      var i = document.createElement('div'); i.className = 'faq__in';
      p.parentNode.insertBefore(a, p); i.appendChild(p); a.appendChild(i);
    }
    if (d.open) d.classList.add('is-open');
    $('summary', d).addEventListener('click', function (e) {
      e.preventDefault();
      if (d.open) close(d);
      else {
        $$('.faq details[open]').forEach(close);
        d.open = true;
        requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('is-open'); }); });
      }
    });
  });
  function close(d) {
    d.classList.remove('is-open');
    var t = setTimeout(done, reduce ? 0 : 420);
    function done() { clearTimeout(t); if (!d.classList.contains('is-open')) d.open = false; }
  }

  /* ---------- S05 스티키 이미지: 첫 장 활성 (모션 여부 무관) ---------- */
  var figs = $$('.item--figs > figure');
  if (figs[0]) figs[0].classList.add('is-active');


  /* =====================================================================
     v2 — 에이전시급 인터랙션 (헤더·깊이감·롤링은 항상, 관성·마그네틱·커서는 PC + 모션 허용 시)
     ===================================================================== */
  var header = $('#header'), heroSec = $('.s01'), menuBtn = $('#menu-toggle'), layer = $('.page-depth-layer');
  var fine = mq('(hover: hover) and (pointer: fine)') && !reduce;

  /* ② 스마트 변신 헤더 */
  function menuOpen() { return !!menuBtn && menuBtn.getAttribute('aria-expanded') === 'true'; }
  function headerState() {
    var m = menuOpen();
    if (header) header.classList.toggle('is-top', !!heroSec && !root.classList.contains('is-route') && window.scrollY <= 80 && !m);
    root.classList.toggle('is-menu', m);
  }
  headerState();
  addEventListener('scroll', headerState, { passive: true });
  if (menuBtn) new MutationObserver(headerState).observe(menuBtn, { attributes: true, attributeFilter: ['aria-expanded'] });

  /* ① 관성 스무스 스크롤 — 네이티브 스크롤 위치를 rAF lerp 로 움직임 (sticky·IO·앵커와 그대로 호환) */
  var ss = { stop: function () {} };
  if (fine) (function () {
    var target = 0, pos = 0, running = false, expect = -1, LERP = 0.09;
    function max() { return document.documentElement.scrollHeight - window.innerHeight; }
    function stop() { running = false; expect = -1; }
    ss.stop = stop;
    function loop() {
      if (!running) return;
      pos += (target - pos) * LERP;
      if (Math.abs(target - pos) < 0.5) { pos = target; running = false; }
      window.scrollTo({ top: pos, left: 0, behavior: 'instant' });
      expect = window.scrollY;
      if (running) requestAnimationFrame(loop); else expect = -1;
    }
    function scrollable(n) {
      for (; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1) { var o = getComputedStyle(n).overflowY; if (o === 'auto' || o === 'scroll') return true; }
      }
      return false;
    }
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || root.classList.contains('is-locked')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollable(e.target)) return;
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!running) { pos = target = window.scrollY; }
      target = Math.max(0, Math.min(max(), target + d));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: false });
    /* 외부 스크롤(앵커 애니메이션·키보드·스크롤바 드래그)이 끼어들면 즉시 양보 */
    addEventListener('scroll', function () { if (running && expect >= 0 && Math.abs(window.scrollY - expect) > 2) stop(); }, { passive: true });
    addEventListener('keydown', stop);
    addEventListener('mousedown', stop);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href^="#"],[data-anchor]')) stop(); }, true);
    addEventListener('hashchange', stop);
  })();

  /* ⑥ 깊이감 레이어 — 드로어·모바일 메뉴가 스크롤을 잠글 때만 물러남.
        닫히면 is-depth 가 빠져 transform 규칙 자체가 사라짐(→ none) → S05·S06 sticky 복구 */
  var dim = document.createElement('div');
  dim.className = 'depth-dim'; dim.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dim);
  dim.addEventListener('click', function () { if (menuOpen()) menuBtn.click(); });
  function depth() {
    var lock = root.classList.contains('is-locked');
    if (lock === root.classList.contains('is-depth')) return;
    if (lock && layer) layer.style.transformOrigin = '50% ' + Math.round(window.scrollY + window.innerHeight / 2) + 'px';
    root.classList.toggle('is-depth', lock);
    if (lock) ss.stop();
  }
  new MutationObserver(depth).observe(root, { attributes: true, attributeFilter: ['class'] });

  /* ⑤ 텍스트 롤링 (듀얼 스팬) — 버튼이 링크로 교체돼도 innerHTML 째 복사됨 */
  $$('[data-link=naver],[data-link=kakao],[data-open-consult]:not(.btn--text),.tile__link').forEach(function (el) {
    if (el.querySelector('.roll')) return;
    var n = [].filter.call(el.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); })[0];
    if (!n) return;
    var t = n.nodeValue.trim(), r = document.createElement('span');
    r.className = 'roll';
    r.innerHTML = '<span class="roll__a"></span><span class="roll__b" aria-hidden="true"></span>';
    r.firstChild.textContent = t; r.lastChild.textContent = t;
    el.replaceChild(r, n);
  });

  if (fine) {
    /* ⑤ 미세 마그네틱 — 주 CTA 만, 최대 4px */
    var magSel = '[data-link=naver]:not(.btn--block),[data-open-consult]', magEl = null;
    var magOff = function () { if (magEl) { magEl.style.translate = ''; magEl = null; } };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var el = e.target.closest ? e.target.closest(magSel) : null;
      if (magEl && magEl !== el) magOff();
      if (!el) return;
      magEl = el; el.classList.add('is-mag');
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      var len = Math.sqrt(dx * dx + dy * dy), k = len > 1 ? 1 / len : 1;
      el.style.translate = (dx * k * 4).toFixed(2) + 'px ' + (dy * k * 4).toFixed(2) + 'px';
    }, { passive: true });
    document.addEventListener('pointerleave', magOff);
    addEventListener('blur', magOff);

    /* ⑦ 화보 전용 커스텀 커서 */
    [['.s04 .tile', 'VIEW'], ['.s08 figure', 'VIEW'], ['.s10 .mapslot', '↗'], ['.s10__photo', 'VIEW']].forEach(function (z) {
      $$(z[0]).forEach(function (el) { el.classList.add('c-zone'); el.dataset.cursor = z[1]; });
    });
    var cu = document.createElement('div');
    cu.className = 'mcursor'; cu.setAttribute('aria-hidden', 'true');
    cu.innerHTML = '<span class="mcursor__in"></span>';
    document.body.appendChild(cu);
    root.classList.add('c-on');
    var cin = cu.firstChild, mx = -100, my = -100, cx = -100, cy = -100, shown = false, raf = 0;
    var place = function () { cu.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; };
    var tick = function () {
      raf = 0;
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; place();
      if (shown && (Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3)) raf = requestAnimationFrame(tick);
    };
    var evalAt = function (el) {
      var z = el && el.closest ? el.closest('.c-zone') : null;
      var show = !!z && !el.closest('button,a.btn,.mapslot__bar') && !root.classList.contains('is-locked');
      if (show) {
        if (!shown) { cx = mx; cy = my; place(); }
        if (cin.dataset.k !== z.dataset.cursor) { cin.dataset.k = z.dataset.cursor; cin.textContent = z.dataset.cursor; }
        shown = true; cu.classList.add('is-show');
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (shown) { shown = false; cu.classList.remove('is-show'); }
    };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; evalAt(e.target);
    }, { passive: true });
    document.addEventListener('pointerout', function (e) { if (!e.relatedTarget) evalAt(null); });
    addEventListener('scroll', function () { if (mx >= 0) evalAt(document.elementFromPoint(mx, my)); }, { passive: true });
  }

  $$('.mapslot--real').forEach(function (el) {
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && el.tagName !== 'A') { e.preventDefault(); el.click(); } });
  });
  /* S09-R 후기 레일: 무한 루프 자동 넘김
     · 3초마다 카드 1장, 900ms 감속 곡선으로 미끄러짐 (rAF 트윈 — 스냅이 끊지 않도록 이동 중엔 스냅 해제)
     · 카드 묶음을 한 번 복제해 끝에서 되감지 않고 이어서 돌아감
     · 처음부터 자동 재생. 멈춤: 마우스 올림·키보드 포커스·터치(5초 뒤 재개)·화면 밖·탭 숨김·정지 버튼 */
  $$('.s09r__rail').forEach(function (rail) {
    var tr = $('.s09r__track', rail), pv = $('.s09r__nav--prev', rail), nx = $('.s09r__nav--next', rail), tg = $('.s09r__auto', rail.parentNode);
    if (!tr || !pv || !nx) return;
    var orig = $$('.rv', tr);
    if (!orig.length) return;
    orig.forEach(function (c) {
      var k = c.cloneNode(true);
      k.setAttribute('aria-hidden', 'true'); k.setAttribute('inert', ''); k.classList.add('rv--clone');
      tr.appendChild(k);
    });
    var setW = function () { return tr.children[orig.length].offsetLeft - orig[0].offsetLeft; };
    var step = function () { return orig.length > 1 ? orig[1].offsetLeft - orig[0].offsetLeft : orig[0].offsetWidth + 20; };
    var anim = 0, DUR = 900;
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };   // easeInOutCubic
    function jump(x) { tr.style.scrollSnapType = 'none'; tr.scrollLeft = x; }
    function wrap() {                                  // 복제 구간에 들어서면 같은 위치의 원본으로 조용히 이동
      var w = setW(), x = tr.scrollLeft;
      if (x >= w - 2) jump(x - w); else if (x < 0) jump(x + w);
    }
    function slide(dir) {
      cancelAnimationFrame(anim);
      var w = setW(), s = step();
      if (dir < 0 && tr.scrollLeft < s - 2) jump(tr.scrollLeft + w);
      var from = tr.scrollLeft, to = Math.round((from + dir * s) / s) * s, t0 = 0;
      tr.style.scrollSnapType = 'none';
      anim = requestAnimationFrame(function f(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / DUR);
        tr.scrollLeft = from + (to - from) * ease(p);
        if (p < 1) anim = requestAnimationFrame(f);
        else { anim = 0; wrap(); tr.style.scrollSnapType = ''; }
      });
    }
    pv.addEventListener('click', function () { slide(-1); kick(); });
    nx.addEventListener('click', function () { slide(1); kick(); });
    pv.disabled = nx.disabled = false;
    var idle;
    tr.addEventListener('scroll', function () {        // 손으로 넘긴 뒤 멈추면 루프 위치 정리
      if (anim) return;
      clearTimeout(idle); idle = setTimeout(function () { if (!anim) { wrap(); tr.style.scrollSnapType = ''; } }, 180);
    }, { passive: true });

    var DELAY = 3000, timer = 0, visible = false, hover = false, focus = false, touchHold = 0, stopped = false;
    function canRun() { return !stopped && visible && !hover && !focus && !touchHold && !document.hidden; }
    function tick() { timer = 0; if (!canRun()) return; slide(1); kick(); }
    function kick() { clearTimeout(timer); timer = 0; if (canRun()) timer = setTimeout(tick, DELAY); }
    function setStopped(v) {
      stopped = v;
      if (tg) {
        tg.setAttribute('aria-pressed', v ? 'true' : 'false');
        tg.setAttribute('aria-label', v ? '후기 자동 넘김 재생' : '후기 자동 넘김 정지');
        tg.dataset.state = v ? 'paused' : 'playing';
      }
      kick();
    }
    if (tg) tg.addEventListener('click', function () { setStopped(!stopped); });
    setStopped(false);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { threshold: 0.25 }).observe(tr);
    } else { visible = true; kick(); }
    rail.addEventListener('mouseenter', function () { hover = true; kick(); });
    rail.addEventListener('mouseleave', function () { hover = false; kick(); });
    rail.addEventListener('focusin', function (e) { if (e.target === tr || tr.contains(e.target)) { focus = true; kick(); } });
    rail.addEventListener('focusout', function (e) { if (!tr.contains(e.relatedTarget) && e.relatedTarget !== tr) { focus = false; kick(); } });
    tr.addEventListener('touchstart', function () {
      cancelAnimationFrame(anim); anim = 0; tr.style.scrollSnapType = '';
      clearTimeout(touchHold); touchHold = setTimeout(function () { touchHold = 0; kick(); }, 5000); kick();
    }, { passive: true });
    document.addEventListener('visibilitychange', kick);
  });
  window.__motionReady = true;
  if (!on) return;

  /* ---------- 라인 분할 ---------- */
  function splitLines(el) {
    if (el.querySelector('.m-line')) return;
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map(function (h, i) {
      return '<span class="m-line"><span class="m-line__in" style="--ld:' + (i * 110) + 'ms">' + h.trim() + '</span></span>';
    }).join('');
  }

  /* ---------- 코레오그래피 정의 ----------
     t: 트리거(각 매치 = 1그룹) / items: [대상(':scope'=트리거 자신), 기법, 시작ms, 순차ms] */
  var C = [
    // S02 정체성 — 5:7 비대칭 커튼
    { t: '.s02', items: [['.s02__text h2', 'line', 0], ['.s02__text > p, .s02__text .textlink', 'fade', 220, 100], ['.s02__fig', 'curtain', 120]] },
    // S03 핵심 가치 — 영상 커튼 → 제목 → 문단·CR-02 110ms
    { t: '.s03', items: [['.s03__media .media', 'curtain', 0], ['.s03__band', 'curtain', 260], ['.s03__text h2', 'line', 150],
      ['.s03__p1 > p, .s03__p1 > .slot-fig, .s03__text > p', 'fade', 380, 110]] },
    // S04 진료 탐색 — 매거진 그리드 리듬
    { t: '.s04 h2', items: [[':scope', 'line', 0]] },
    { t: '.s04__grid', items: [['.tile--lg', 'curtain', 0], ['.tile--r1, .tile--r2', 'curtain', 90, 90],
      ['.tile--cr1, .tile--cr3', 'curtain', 270, 90], ['.s04__note', 'fade', 450]] },
    // S05 진료 항목 — 헤어라인 드로잉 후 번호·제목·설명
    { t: '.s05 h2', items: [[':scope', 'line', 0]] },
    { t: '.items > .item:not(.item--figs)', items: [[':scope', 'rule', 0], ['h3', 'fade', 240], ['p', 'fade', 330]] },
    { t: '.item--figs', items: [[':scope', 'curtain', 80]] },
    { t: '.s05__cta', items: [[':scope', 'fade', 0]] },
    // S06 이용 절차
    { t: '.s06', items: [['.s06__text h2', 'line', 0], ['.steps li', 'fade', 200, 100], ['.steps', 'flag', 0], ['.s06__cta', 'fade', 620], ['.s06__fig', 'curtain', 150]] },
    // S07 공진단 컷 + 실증
    { t: '.s07__cut', items: [[':scope', 'flag', 0], ['.s07__cuttext h2', 'line', 0], ['.s07__cuttext p', 'fade', 260]] },
    { t: '.s07__proof', items: [['.slot-fig', 'curtain', 0, 130]] },
    // S08 공간
    { t: '.s08__head', items: [['h2', 'line', 0], ['p', 'fade', 200]] },
    { t: '.s08__grid', items: [['.s08__lg', 'curtain', 0], ['.s08__ed, .s08__s1, .s08__s2', 'curtain', 220, 100]] },
    // S09 의료진
    { t: '.s09__head', items: [['h2', 'line', 0], ['.cap', 'fade', 200]] },
    { t: '.doc', items: [['.doc__fig', 'curtain', 0], ['.doc__body > *', 'fade', 260, 90]] },
    // S09-R 후기 — 헤드 라인 마스크 → 카드 커튼 90ms
    { t: '.s09r__head', items: [['h2', 'line', 0], ['.s09r__eyebrow', 'still', 0], ['.s09r__lead, .cap', 'fade', 220, 100]] },
    { t: '.s09r__track', items: [['.rv', 'curtain', 0, 90]] },
    // S10 방문 — 정보 → 약도 → 외관 3단
    { t: '.s10 .wrap > h2', items: [[':scope', 'line', 0]] },
    { t: '.s10__lead', items: [[':scope', 'fade', 0]], extra: ['.s10__sub'] },
    { t: '.s10__visit', items: [['.s10__photo', 'curtain', 0], ['.s10__name', 'fade', 160], ['.pills > div', 'fade', 240, 90],
      ['.s10__hours', 'fade', 620], ['.s10__maps', 'fade', 720]] },
    { t: '.s10__mapwrap', items: [[':scope', 'curtain', 0]] },  // 지도 링크는 main JS가 <a>로 교체하므로 래퍼에 연출
    // S11 FAQ
    { t: '.s11__head', items: [['h2', 'line', 0]] },
    { t: '.faq', items: [['details', 'rule', 0, 90]] },
    { t: '.s11__cta', items: [[':scope', 'fade', 0]] },
    // S13 마감
    { t: '.s13', items: [['.s13__band', 'still', 0], ['.s13__act h2', 'line', 180], ['.s13__btns', 'fade', 420], ['.s13__panel', 'curtain', 260]] }
  ];

  var groups = [], byTrigger = new Map();
  function mark(el, type, d) {
    if (el.hasAttribute('data-m')) return null;
    el.setAttribute('data-m', type);
    el.style.setProperty('--d', d + 'ms');
    if (type === 'line') splitLines(el);
    if (type === 'curtain') {
      var targets = el.matches('img,video') ? [el] : $$('img,video', el);
      targets.forEach(function (t) { t.classList.add('m-scale'); t.style.setProperty('--d', d + 'ms'); });
    }
    return el;
  }
  C.forEach(function (c) {
    $$(c.t).forEach(function (trig) {
      var els = [];
      c.items.forEach(function (it) {
        var list = it[0] === ':scope' ? [trig] : $$(it[0], trig);
        list.forEach(function (el, i) { var m = mark(el, it[1], it[2] + i * (it[3] || 0)); if (m) els.push(m); });
      });
      (c.extra || []).forEach(function (s) { $$(s).forEach(function (el) { var m = mark(el, 'fade', 0); if (m) els.push(m); }); });
      if (!els.length) return;
      var g = { trig: trig, els: els, done: false };
      groups.push(g); byTrigger.set(trig, g);
    });
  });

  /* 전이 종료 후 클리핑 해제 (포커스 링·그림자 보호) */
  document.addEventListener('transitionend', function (e) {
    var el = e.target;
    if (e.propertyName === 'clip-path' && el.getAttribute('data-m') === 'curtain') el.classList.add('m-done');
    if (e.propertyName === 'transform' && el.classList.contains('m-line__in')) {
      var h = el.closest('[data-m=line]');
      if (h && el.parentNode === h.lastElementChild) h.classList.add('m-done');
    }
  });

  var mobile = mq('(max-width: 639px)');
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) reveal(byTrigger.get(en.target)); });
  }, { rootMargin: mobile ? '0px 0px -5% 0px' : '0px 0px -10% 0px', threshold: 0 });

  function reveal(g) {
    if (!g || g.done) return;
    g.done = true;
    g.els.forEach(function (el) { el.classList.add('is-in'); });
    io.unobserve(g.trig);
  }
  groups.forEach(function (g) { io.observe(g.trig); });

  /* 빠른 스크롤·앵커 점프 안전장치: 지나쳤거나(위) 화면 안에 있는 그룹은 즉시 노출 */
  function sweep(all) {
    var vh = window.innerHeight;
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i]; if (g.done) continue;
      var r = g.trig.getBoundingClientRect();
      if ((r.width === 0 && r.height === 0) || r.bottom <= 0 || (all && r.top < vh)) reveal(g);
    }
  }

  /* ---------- S01 최초 로드 시퀀스 ---------- */
  var hero = $('.s01');
  if (hero) {
    var hEls = [];
    $$('.hero__copy h1, .hero__copy .hero__h', hero).forEach(function (h) { hEls.push(mark(h, 'line', 0)); });
    [['.chips', 'fade', 200], ['.hero__copy .s01__lead', 'fade', 200], ['.s01__body > .actions', 'fade', 350], ['.hero__dots', 'still', 350]]
      .forEach(function (it) { $$(it[0], hero).forEach(function (el) { hEls.push(mark(el, it[1], it[2])); }); });
    setTimeout(function () { hEls.forEach(function (el) { el && el.classList.add('is-in'); }); }, 100);
  }

  /* ---------- 스크롤 연동 (rAF 1회/프레임) ---------- */
  var heroMedia = $('.s01__media'), cutImg = $('.s07__cut img'), cut = $('.s07__cut');
  var items = $$('.items > .item:not(.item--figs)'), steps = $('.steps'), stepLis = $$('.steps li');

  /* ④ S05 리스트 호버 이미지 스위칭 — 7개 항목 ↔ 7장 프레임 (PC 전용, 기존 3장 + 사이트 내 화보·실사 4장 재사용) */
  var itemsEl = $('.items'), figsBox = $('.item--figs'), hoverItem = null, capEl = null;
  var FIGMAP = ['images/cr/cr-01.webp', 'images/cr/cr-10.webp', 0, 1, 'media/BR-07.webp', 'images/cr/cr-03.webp', 2];
  if (itemsEl && figsBox && figs.length === 3 && items.length === 7) {
    itemsEl.classList.add('is-pc');
    figs.forEach(function (fg) {
      var sl = fg.querySelector(':scope > .slot');
      if (sl) { sl.classList.add('m-frame'); return; }
      var im = fg.querySelector(':scope > img');
      if (im) { var w = document.createElement('div'); w.className = 'm-frame'; im.parentNode.insertBefore(w, im); w.appendChild(im); }
    });
    var allFigs = figs.slice();
    items.forEach(function (it, i) {
      var m = FIGMAP[i], fg;
      if (typeof m === 'number') fg = figs[m];
      else {
        var src = document.querySelector('img[src="' + m + '"]');
        var im = src ? src.cloneNode(false) : new Image();
        if (!src) im.src = m;
        ['style', 'data-m', 'class', 'id', 'width', 'height'].forEach(function (a) { im.removeAttribute(a); });
        im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.sizes = '30vw';
        fg = document.createElement('figure'); fg.className = 'item__fig m-extra'; fg.setAttribute('aria-hidden', 'true');
        var box = document.createElement('div'); box.className = 'm-frame'; box.appendChild(im);
        if (m.indexOf('images/cr/') === 0) {
          box.classList.add('slot'); box.setAttribute('data-cr-demo', '');
          var tag = document.createElement('span'); tag.className = 'cr-demo-tag'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = '예시 이미지';
          box.appendChild(tag);
        }
        fg.appendChild(box); figsBox.appendChild(fg); allFigs.push(fg);
      }
      it._fig = fg;
    });
    figs = allFigs;
    capEl = document.createElement('p'); capEl.className = 'figs__cap'; capEl.setAttribute('aria-hidden', 'true');
    figsBox.appendChild(capEl);

    var setHover = function (it) { hoverItem = it; itemsEl.classList.toggle('is-hovering', !!it); req(); };
    items.forEach(function (it) {
      if (fine) it.tabIndex = 0;
      it.addEventListener('mouseenter', function () { setHover(it); });
      it.addEventListener('focusin', function () { setHover(it); });
      it.addEventListener('focusout', function (e) { if (!it.contains(e.relatedTarget) && hoverItem === it) setHover(null); });
    });
    itemsEl.addEventListener('mouseleave', function () { if (!itemsEl.contains(document.activeElement)) setHover(null); else req(); });
  }
  var capTimer;
  function setCap(it) {
    if (!capEl || capEl._for === it) return;
    var first = !capEl._for; capEl._for = it;
    var html = '<b>' + ($('.item__no', it) || {}).textContent + '</b>' + ($('h3', it) || {}).textContent;
    clearTimeout(capTimer);
    if (first) { capEl.innerHTML = html; return; }
    capEl.classList.add('is-swap');
    capTimer = setTimeout(function () { capEl.innerHTML = html; capEl.classList.remove('is-swap'); }, 220);
  }
  var lastY = window.scrollY, ticking = false;

  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, pc = mq('(min-width: 1024px)'), tab = mq('(min-width: 640px)');
    var jumped = Math.abs(y - lastY) > vh * 0.9; lastY = y;
    sweep(jumped);

    if (heroMedia) {
      var hh = hero.offsetHeight;
      heroMedia.style.transform = pc && y < hh ? 'translate3d(0,' + (Math.min(1, y / hh) * 24).toFixed(2) + 'px,0)' : '';
    }
    if (cutImg && cut) {
      if (tab) {
        var r = cut.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          var p = (vh - r.top) / (vh + r.height);
          cutImg.style.transform = 'translate3d(0,' + (-16 + 32 * p).toFixed(2) + 'px,0) scale(' + (1.07 - 0.07 * p).toFixed(4) + ')';
        }
      } else cutImg.style.transform = '';
    }
    if (pc && items.length) {
      var mid = vh * 0.5, cur = null;
      for (var i = 0; i < items.length; i++) {
        var b = items[i].getBoundingClientRect();
        if (b.top <= mid && b.bottom > mid) { cur = items[i]; break; }
      }
      if (!cur) {
        var f = items[0].getBoundingClientRect(), l = items[items.length - 1].getBoundingClientRect();
        cur = f.top > mid ? items[0] : (l.bottom <= mid ? items[items.length - 1] : null);
      }
      if (hoverItem) cur = hoverItem;
      if (cur) {
        items.forEach(function (it) { it.classList.toggle('is-current', it === cur); });
        var af = cur._fig || figs[0];
        figs.forEach(function (fg) { fg.classList.toggle('is-active', fg === af); fg.classList.toggle('is-off', fg !== af); });
        setCap(cur);
      }
    }
    if (steps) {
      if (pc) {
        var s = steps.getBoundingClientRect(), line = vh * 0.55;
        var sp = Math.max(0, Math.min(1, (line - s.top) / s.height));
        steps.style.setProperty('--sp-live', sp.toFixed(4));
        stepLis.forEach(function (li) { li.classList.toggle('is-reached', li.getBoundingClientRect().top < line); });
      } else steps.style.removeProperty('--sp-live');
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  var idle;
  addEventListener('scroll', function () { req(); clearTimeout(idle); idle = setTimeout(function () { sweep(true); }, 160); }, { passive: true });
  addEventListener('resize', req);
  addEventListener('hashchange', function () { requestAnimationFrame(function () { sweep(true); frame(); }); });
  addEventListener('load', function () { sweep(true); req(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) setTimeout(function () { sweep(true); }, 60);
  });
  frame();
})();
