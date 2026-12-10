/* =====================================================================
   아라한의원 — 공통 상세페이지 라우터 (바닐라 JS)
   · #/<id> (정적 미리보기) 또는 /<id> (SPA 폴백이 있는 실서버) 를 같은 상세 뼈대로 렌더
   · 진입 시 스크롤 top:0, 뒤로 가기 → 메인 + 직전 스크롤 위치 복귀(main JS 의 history.state.y)
   · 상세페이지에서 병원소개·오시는 길·로고·홈 → 메인으로 돌아간 뒤 해당 구간으로 스크롤
   ===================================================================== */
(function () {
  var R = window.ARA_ROUTES || [], byId = {};
  R.forEach(function (r) { r.href = '#' + r.path; byId[r.id] = r; });
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, main = $('#main'), view = $('#route-view'), menuBtn = $('#menu-toggle');
  if (!main || !view) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var baseTitle = document.title, cur = null;

  /* 모든 진입점의 href 를 같은 데이터에서 생성 */
  function wire(scope) {
    $$('[data-route]', scope).forEach(function (a) {
      var r = byId[a.dataset.route]; if (!r) return;
      if (a.tagName === 'A') a.setAttribute('href', r.href);
      if (a.hasAttribute('data-route-label')) a.textContent = r.label;
    });
  }
  wire(document);

  function fromLocation() {
    var h = location.hash;
    if (h.indexOf('#/') === 0) return byId[decodeURIComponent(h.slice(2)).split(/[?#/]/)[0]] || null;
    var seg = location.pathname.replace(/\/+$/, '').split('/').pop();
    return byId[seg] || null;
  }
  function setAll(key, val) { $$('[data-rt="' + key + '"]', view).forEach(function (el) { el.textContent = val; }); }
  function closeMenu() { if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') menuBtn.click(); }
  function markMenu(id) {
    $$('.gnb a, .mnav a').forEach(function (a) {
      var on = !!id && a.dataset.route === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function nudge() { window.dispatchEvent(new Event('scroll')); }

  function render(r) {
    setAll('label', r.label); setAll('others-title', r.kind === 'info' ? '진료 과목 보기' : '다른 진료 보기'); setAll('en', r.en); setAll('title', r.label); setAll('lead', r.lead);
    var img = $('[data-rt="img"]', view), slot = img && img.parentNode;
    if (img) {
      img.src = r.img; img.srcset = r.img640 + ' 640w, ' + r.img + ' 1600w'; img.alt = r.alt;
      if (slot) { if (r.demo) slot.setAttribute('data-cr-demo', ''); else slot.removeAttribute('data-cr-demo'); }
    }
    var tag = $('.rt__fig .cr-demo-tag', view); if (tag) tag.hidden = !r.demo;
    var fig = $('.rt__fig', view); if (fig) fig.hidden = !!r.hideFig;
    var hasMod = false;
    $$('[data-rt-module]', view).forEach(function (m) { var on = m.dataset.rtModule === r.id; m.hidden = !on; if (on) hasMod = true; });
    var ph = $('[data-rt-placeholder]', view); if (ph) ph.hidden = hasMod;
    view.classList.toggle('rt--info', r.kind === 'info');
    view.dataset.route = r.id;
    var others = $('[data-rt-others]', view);
    if (others) {
      others.innerHTML = R.filter(function (o) { return o.id !== r.id && o.kind !== 'info'; }).map(function (o) {
        return '<li><a data-route="' + o.id + '" href="' + o.href + '"><span class="rt__o-label">' + o.label +
          '</span><span class="rt__o-en">' + o.en + '</span><span class="rt__o-arrow" aria-hidden="true">→</span></a></li>';
      }).join('');
    }
    var cb = $('#consult-open-route'); if (cb) { if (r.kind === 'info') delete cb.dataset.consultTreatment; else cb.dataset.consultTreatment = r.id; }
    main.hidden = true; view.hidden = false;
    root.classList.add('is-route');
    document.title = r.label + ' | ' + baseTitle;
    markMenu(r.id);
    view.classList.remove('is-enter'); void view.offsetWidth; view.classList.add('is-enter');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    var h = $('#rt-title'); if (h) h.focus({ preventScroll: true });
    nudge();
  }
  function showMain() {
    view.hidden = true; main.hidden = false;
    root.classList.remove('is-route');
    document.title = baseTitle; markMenu(null); delete view.dataset.route;
    nudge();
  }
  function sync() {
    var r = fromLocation();
    if (r) { if (r !== cur) render(r); }
    else if (cur) showMain();
    cur = r;
  }

  /* 클릭: 상세 진입 전 메인 스크롤 위치 저장 / 상세에서 메인 앵커로 복귀 */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.hasAttribute('data-route')) {
      if (!cur) history.replaceState(Object.assign({}, history.state, { y: window.scrollY }), '');
      closeMenu();
      return;                                    // 기본 해시 이동 → hashchange 에서 렌더
    }
    if (cur && a.hasAttribute('data-anchor')) {
      var id = a.getAttribute('href').slice(1);
      e.preventDefault(); e.stopImmediatePropagation();
      closeMenu();
      showMain(); cur = null;
      history.pushState({ y: 0 }, '', id && id !== 's01' ? '#' + id : location.pathname + location.search);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      requestAnimationFrame(function () {
        var el = id && id !== 's01' ? document.getElementById(id) : null;
        if (el) {
          var m = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
          window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - m), behavior: reduce ? 'auto' : 'smooth' });
          var hd = el.matches('h1,h2,h3') ? el : el.querySelector('h1,h2,h3');
          if (hd) { if (!hd.hasAttribute('tabindex')) hd.setAttribute('tabindex', '-1'); hd.focus({ preventScroll: true }); }
        }
        nudge();
      });
    }
  }, true);

  addEventListener('hashchange', sync);
  addEventListener('popstate', sync);
  sync();
  window.__araRouter = { routes: R, go: function (id) { if (byId[id]) location.hash = '/' + id; } };
})();
