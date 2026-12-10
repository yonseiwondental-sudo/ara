/* =====================================================================
   아라한의원 — 상세페이지 에디토리얼 연출 (병원소개·통증·추나 공용, 바닐라 JS)
   · [data-ab] 요소: 화면에 들어오면 .is-in (상승 24px / 블러 인 / 헤어라인 드로잉)
   · 같은 묶음(챕터·섹션) 안에서는 120ms 간격으로 차례대로
   · 안전장치: 스크롤 때마다 이미 지나친 요소는 즉시 노출 → opacity 0 고착 없음
   · 구간 탭: 해시를 바꾸지 않고 스크롤(해시는 라우터가 쓰므로), 현재 구간 표시
   ===================================================================== */
[].forEach.call(document.querySelectorAll('[data-rt-module="about"], [data-rt-module="chuna"], [data-rt-module="traffic-accident"], [data-rt-module="constitution"], [data-rt-module="women-kids"], [data-rt-module="diet"]'), function (mod) {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stageSec = mod.querySelector('[data-ab-stage]');
  var pin = false;   /* 진료철학은 고정 배경 방식(CSS) — 스크립트 고정 스테이지는 쓰지 않음 */
  var els = [].slice.call(mod.querySelectorAll('[data-ab]')).filter(function (el) { return !(pin && stageSec.contains(el)); });
  var stageEls = pin ? [].slice.call(stageSec.querySelectorAll('[data-ab]')) : [];

  /* 묶음별 순차 지연 */
  var groupOf = function (el) { return el.closest('[data-ab-group], [data-ab-panel], [data-ab-ch], .ab-intro, .ab-trust, .ab-split, section') || mod; };
  var counts = new Map();
  els.concat(stageEls).forEach(function (el) {
    var g = groupOf(el), n = counts.get(g) || 0;
    el.style.setProperty('--d', Math.min(n * 120, 600) + 'ms');
    counts.set(g, n + 1);
  });

  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('ab-on');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) show(en.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    els.forEach(function (el) { io.observe(el); });
    var show = function (el) { el.classList.add('is-in'); io.unobserve(el); };
    var sweep = function () {
      if (mod.hidden || mod.offsetParent === null) return;
      var vh = window.innerHeight;
      els.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var r = el.getBoundingClientRect();
        if (r.bottom <= 0 || r.top < vh * 0.94) show(el);
      });
    };
  }

  /* 구간 탭 */
  var tabs = [].slice.call(mod.querySelectorAll('[data-ab-jump]'));
  var secs = tabs.map(function (b) { return document.getElementById(b.dataset.abJump); });
  var bar = mod.querySelector('.ab-tabs');
  function offset() {
    var hh = parseFloat(getComputedStyle(root).getPropertyValue('--hh')) || 72;
    return hh + (bar ? bar.offsetHeight : 0);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var s = secs[i]; if (!s) return;
      var top = s.getBoundingClientRect().top + window.scrollY - offset() + 1;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      setCur(i);
    });
  });
  var curIdx = -1;
  function setCur(i) {
    tabs.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    /* 모바일처럼 탭이 가로로 넘치면 현재 탭이 보이도록 탭 줄만 가로 이동 */
    if (i !== curIdx && tabs[i]) {
      curIdx = i;
      var ul = tabs[i].closest('ul');
      if (ul && ul.scrollWidth > ul.clientWidth + 2) ul.scrollTo({ left: Math.max(0, tabs[i].parentNode.offsetLeft - 16), behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function spy() {
    if (mod.hidden || !tabs.length) return;
    var line = offset() + 24, cur = 0;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) cur = i; });
    setCur(cur);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; if (sweep) sweep(); spy(); });
  }, { passive: true });
});

/* 체크리스트(통증·추나·체질 자가 체크, 교통사고 준비물): 누른 항목 수에 따라 안내 문구 (진단 아님) */
[].forEach.call(document.querySelectorAll('[data-pn-check]'), function (list) {
  var out = list.parentNode.querySelector('[data-pn-result]'); if (!out) return;
  var prep = list.getAttribute('data-pn-mode') === 'prep', total = list.querySelectorAll('button').length;
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    var n = list.querySelectorAll('[aria-pressed="true"]').length;
    if (prep) out.innerHTML = n === 0 ? '준비한 항목을 눌러 보세요.' : n === total ? '<b>모두 준비</b>되었습니다. 편한 시간에 오세요.' : '<b>' + n + ' / ' + total + '</b> 준비 — 빠진 항목은 접수할 때 함께 확인해 드립니다.';
    else out.innerHTML = n === 0 ? '항목을 눌러 확인해 보세요.'
      : n === 1 ? '<b>1개</b> 해당 — 불편함이 이어진다면 진료 때 말씀해 주세요.'
      : '<b>' + n + '개</b> 해당 — 여러 항목이 겹친다면 진료로 함께 확인해 보시길 권합니다.';
  });
});

/* 체질개선 사상체질 탭 (키보드 ←→ 지원) */
[].forEach.call(document.querySelectorAll('.cn-sasang__tabs'), function (tl) {
  var tabs = [].slice.call(tl.querySelectorAll('[role=tab]'));
  function sel(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { sel(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sel((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); }
    });
  });
});

/* 소아·여성 첫 화면 두 갈래 카드: 같은 모듈의 구간 탭을 대신 눌러 이동 */
document.addEventListener('click', function (e) {
  var c = e.target.closest('[data-wk-jump]'); if (!c) return;
  var mod = c.closest('[data-rt-module]'), t = mod && mod.querySelector('.ab-tabs [data-ab-jump="' + c.getAttribute('data-wk-jump') + '"]');
  if (t) t.click();
});

/* 퀵메뉴 TOP 버튼 */
(function () {
  var t = document.getElementById('qk-top'); if (!t) return;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() { t.classList.toggle('is-on', (window.scrollY || document.documentElement.scrollTop) > 480); }
  window.addEventListener('scroll', sync, { passive: true }); sync();
  t.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
    var h = document.getElementById('s01-title') || document.querySelector('main h1,main h2');
    if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); setTimeout(function () { h.focus({ preventScroll: true }); }, rm ? 0 : 500); }
  });
})();
