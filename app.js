/* PMA 官网交互 v2 · 原生 JS，无依赖 */
(function () {
  'use strict';
  var D = window.PMA_DATA || { units: [], featured: {}, gridded: { axes: [] }, counts: {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── NAV ───────── */
  var nav = $('#nav');
  var onScrollNav = function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  var navToggle = $('#navToggle'), navLinks = $('#navLinks');
  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () { navLinks.classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false'); });
  });

  var sections = ['film', 'how', 'units', 'product', 'evidence', 'team'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var linkFor = {};
  $$('#navLinks a').forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) Object.keys(linkFor).forEach(function (k) { linkFor[k].classList.toggle('is-active', k === e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ───────── REVEAL ───────── */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ───────── HERO MOSAIC + SPOT + PARALLAX ───────── */
  var covers = D.units.filter(function (u) { return u.cover; }).map(function (u) { return u.cover; });
  var mosaic = $('#heroMosaic');
  if (mosaic) {
    var picks = [];
    var step = Math.max(1, Math.floor(covers.length / 32));
    for (var i = 0; picks.length < 32 && i < covers.length * 2; i++) picks.push(covers[(i * step) % covers.length]);
    mosaic.innerHTML = picks.map(function (c) { return '<img src="assets/covers/' + esc(c) + '" alt="" loading="eager">'; }).join('');
  }
  var heroMosaic = $('.hero-mosaic'), heroSide = $('#heroSide'), heroSpot = $('#heroSpot');
  var hero = $('.hero');
  var mouseX = -999, mouseY = -999;
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', function () { mouseX = -999; });
  var spotX = 0, spotY = 0, rafHero = false;
  function heroFrame() {
    rafHero = false;
    if (reduceMotion) return;
    var sy = window.scrollY;
    if (sy < window.innerHeight * 1.3) {
      if (heroMosaic) heroMosaic.style.transform = 'translate3d(0,' + (sy * 0.22).toFixed(1) + 'px,0) scale(' + (1.08 + sy * 0.00012).toFixed(4) + ')';
      if (heroSide) heroSide.style.transform = 'translate3d(0,' + (sy * -0.08).toFixed(1) + 'px,0)';
    }
    if (mouseX > -900 && heroSpot) {
      spotX += (mouseX - spotX) * 0.12; spotY += (mouseY - spotY) * 0.12;
      heroSpot.style.transform = 'translate3d(' + spotX.toFixed(0) + 'px,' + spotY.toFixed(0) + 'px,0) translate(-50%,-50%)';
      if (!hero._looping) {
        hero._looping = true;
        var loop = function () {
          if (mouseX < -900) { hero._looping = false; return; }
          heroFrame(); requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }
  }
  window.addEventListener('scroll', function () { if (!rafHero) { rafHero = true; requestAnimationFrame(heroFrame); } }, { passive: true });
  hero.addEventListener('pointermove', function () { if (!rafHero) { rafHero = true; requestAnimationFrame(heroFrame); } });

  /* hero spec card */
  var g = D.featured['proper-gridded'];
  if (g && g.rules) {
    $('#heroRules').innerHTML = g.rules.map(function (r) {
      return '<li><span class="ax">' + esc(r.axis) + '</span><span class="rg">[' + fmt(r.lo) + ', ' + fmt(r.hi) + ']</span></li>';
    }).join('');
    $('#heroSha').textContent = (g.sha256 || '').slice(0, 12) + '…';
  }

  /* ───────── COUNTERS ───────── */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target) || reduceMotion) { el.textContent = el.dataset.count; return; }
    var t0 = null, dur = 1100;
    function tick(ts) {
      if (!t0) t0 = ts;
      var p = clamp((ts - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCount(e.target); cObs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { cObs.observe(el); });
  }

  /* ───────── FILM PLAYER ───────── */
  var film = $('#filmVideo'), filmToggle = $('#filmToggle'), filmMini = $('#filmMini');
  var filmProgress = $('#filmProgress'), filmBar = $('#filmProgress i'), filmTime = $('#filmTime');
  var filmSound = $('#filmSound'), filmSoundLabel = $('#filmSoundLabel');
  if (film) {
    var filmShell = film.parentElement;
    var soundOn = false;
    var applySound = function () {
      film.muted = !soundOn;
      if (filmSound) {
        filmSound.classList.toggle('is-on', soundOn);
        filmSound.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        filmSound.title = soundOn ? '关闭声音' : '开启声音';
        if (filmSoundLabel) filmSoundLabel.textContent = soundOn ? '声音已开' : '开启声音';
      }
    };
    if (filmSound) {
      filmSound.addEventListener('click', function (e) {
        e.stopPropagation();
        soundOn = !soundOn;
        applySound();
        if (soundOn && film.paused) film.play().catch(function () {});
      });
    }
    applySound();
    var fmtTime = function (s) { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
    var syncFilm = function () {
      filmShell.classList.toggle('is-playing', !film.paused);
      filmToggle.classList.toggle('is-hidden', !film.paused);
      if (film.duration) {
        filmBar.style.width = ((film.currentTime / film.duration) * 100).toFixed(2) + '%';
        filmTime.textContent = fmtTime(film.currentTime) + ' / ' + fmtTime(film.duration);
      }
    };
    var toggleFilm = function () {
      if (film.paused) { film.play().catch(function () {}); } else { film.pause(); }
    };
    filmToggle.addEventListener('click', toggleFilm);
    filmMini.addEventListener('click', toggleFilm);
    film.addEventListener('click', toggleFilm);
    film.addEventListener('timeupdate', syncFilm);
    film.addEventListener('loadedmetadata', syncFilm);
    film.addEventListener('play', syncFilm);
    film.addEventListener('pause', syncFilm);
    filmProgress.addEventListener('click', function (e) {
      var r = filmProgress.getBoundingClientRect();
      if (film.duration) film.currentTime = ((e.clientX - r.left) / r.width) * film.duration;
    });
    // autoplay muted when in view; pause when out of view
    if ('IntersectionObserver' in window) {
      var fObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { if (!reduceMotion) film.play().catch(function () {}); }
          else { if (!film.paused) film.pause(); }
        });
      }, { threshold: 0.45 });
      fObs.observe(film);
    }
    syncFilm();
  }

  /* ───────── SCROLLY (五步机制) ───────── */
  var scrolly = $('#how');
  var stage = $('#stage');
  var scenes = $$('.scene');
  var dots = $$('#sceneDots i');
  var codePres = $$('#stageCode pre');
  var scrollyFill = $('#scrollyFill');
  var stageSamples = $('#stageSamples');
  var stageRuler = $('#stageRuler');
  var currentScene = -1;

  if (stageSamples) {
    stageSamples.innerHTML = Array.from({ length: 10 }, function (_, i) {
      var n = String(i + 1).padStart(2, '0');
      return '<img src="assets/samples/gridded-' + n + '.svg" alt="样例 ' + n + '" loading="lazy">';
    }).join('');
  }
  if (stageRuler && D.gridded && D.gridded.axes && D.gridded.axes.length) {
    var axes = D.gridded.axes;
    var maxSpread = Math.max.apply(null, axes.map(function (a) { return a.spread || 0; })) || 1;
    stageRuler.innerHTML = axes.map(function (a, i) {
      var h = Math.max(5, Math.round((a.spread / maxSpread) * 100));
      return '<div class="rb' + (a.checkable ? ' on' : ' off') + '" style="--h:' + h + '%;--i:' + i + '" title="' + esc(a.k) + '"></div>';
    }).join('');
  }

  function setScene(i) {
    if (i === currentScene) return;
    currentScene = i;
    if (stage) stage.dataset.scene = String(i);
    scenes.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
    dots.forEach(function (d, j) { d.classList.toggle('is-on', j === i); });
    codePres.forEach(function (p, j) { p.classList.toggle('is-active', j === i); });
  }
  setScene(0);

  function scrollyFrame() {
    if (!scrolly) return;
    var r = scrolly.getBoundingClientRect();
    var vh = window.innerHeight;
    var total = r.height - vh;
    var p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    if (scrollyFill) scrollyFill.style.height = (p * 100).toFixed(1) + '%';
    var idx = Math.min(scenes.length - 1, Math.floor(p * scenes.length + 0.0001));
    setScene(idx);
    if (stage && !reduceMotion) {
      // subtle parallax of the stage
      var local = (p * scenes.length) % 1;
      stage.style.transform = 'translate3d(0,' + ((0.5 - local) * 14).toFixed(1) + 'px,0)';
    }
  }

  /* ───────── HSCROLL (件库横向) ───────── */
  var hsec = $('#units');
  var hTrack = $('#hTrack');
  var hSeen = $('#hSeen'), hTotal = $('#hTotal');
  var activeFilter = 'all';
  var carrierLabel = { visual: '视觉', text: '文本', code: '编程' };
  var groupLabel = { prior: '画风', proper: '版式', u: '模型生成' };
  var hscrollMobile = function () { return window.matchMedia('(max-width: 1080px)').matches; };

  function unitCard(u, idx) {
    var badge = u.carrier === 'visual' ? (groupLabel[u.group] || '视觉') : carrierLabel[u.carrier];
    var badgeCls = u.carrier === 'text' ? ' b-text' : (u.carrier === 'code' ? ' b-code' : '');
    var inner;
    if (u.cover) inner = '<img src="assets/covers/' + esc(u.cover) + '" alt="' + esc(u.name) + '" loading="lazy">';
    else inner = '<span class="unit-preview">' + esc(u.preview || '') + '</span>';
    var thumbCls = 'unit-thumb' + (!u.cover && u.carrier === 'text' ? ' is-text' : '') + (!u.cover && u.carrier === 'code' ? ' is-code' : '');
    var pct = Math.min(100, Math.round((u.rho || 0) * 100));
    return '<button class="unit-card" data-idx="' + idx + '" aria-label="查看 ' + esc(u.name) + '">' +
      '<span class="' + thumbCls + '"><span class="unit-badge' + badgeCls + '">' + esc(badge) + '</span>' + inner + '</span>' +
      '<span class="unit-body">' +
        '<span class="unit-name">' + esc(u.name) + '</span>' +
        '<span class="unit-id">' + esc(u.id) + '</span>' +
        '<span class="unit-metrics"><span>ρ ' + (u.rho || 0).toFixed(2) + '</span><span>' + (u.axes ? u.axes.length : 0) + ' 轴</span><span class="rho-bar"><i style="width:' + pct + '%"></i></span></span>' +
      '</span></button>';
  }

  function renderGrid() {
    var list = D.units.map(function (u, i) { return { u: u, i: i }; })
      .filter(function (x) { return activeFilter === 'all' || x.u.carrier === activeFilter; });
    hTrack.innerHTML = list.map(function (x) { return unitCard(x.u, x.i); }).join('');
    if (hTotal) hTotal.textContent = String(list.length);
    if (hSeen) hSeen.textContent = '01';
    hTrack._visible = list.length;
    layoutHscroll();
  }

  var hStart = 0, hWidth = 0;
  function measureHscroll() {
    if (hscrollMobile() || !hsec) return;
    var vh = window.innerHeight;
    // measure section top WITHOUT its current height affecting layout
    var top = hsec.getBoundingClientRect().top + window.scrollY;
    var vw = document.documentElement.clientWidth;
    var trackW = hTrack.scrollWidth;
    var pad = 28;
    hWidth = Math.max(0, trackW - vw + pad);
    hStart = top;
    // horizontal travel is faster than vertical scroll (0.55x) so the page stays short
    hsec.style.height = (vh + hWidth * 0.55 + vh * 0.25) + 'px';
  }

  function layoutHscroll() {
    if (!hsec || !hTrack) return;
    if (hscrollMobile()) {
      hsec.style.height = '';
      hTrack.style.transform = '';
      return;
    }
    // wait a frame for layout after filter change
    measureHscroll();
    updateHscroll();
  }

  function updateHscroll() {
    if (!hsec || hTrack.scrollWidth <= 0 || hscrollMobile()) return;
    var y = window.scrollY;
    var travel = Math.max(1, hWidth * 0.55);
    var p = clamp((y - hStart) / travel, 0, 1);
    hTrack.style.transform = 'translate3d(' + (-p * hWidth).toFixed(1) + 'px,0,0)';
    var n = hTrack._visible || 0;
    if (hSeen && n) hSeen.textContent = String(clamp(Math.round(p * (n - 1)) + 1, 1, n)).padStart(2, '0');
  }

  window.addEventListener('scroll', function () { updateHscroll(); scrollyFrame(); }, { passive: true });
  window.addEventListener('resize', function () { layoutHscroll(); scrollyFrame(); });
  renderGrid();
  scrollyFrame();
  // recalc after fonts/images settle
  window.addEventListener('load', function () { layoutHscroll(); scrollyFrame(); });

  $$('.filter-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      activeFilter = b.dataset.filter;
      $$('.filter-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      renderGrid();
    });
  });

  /* ───────── UNIT MODAL ───────── */
  var modal = $('#unitModal'), modalBody = $('#modalBody');
  var lastFocus = null;
  function openModal(idx) {
    var u = D.units[idx];
    if (!u) return;
    lastFocus = document.activeElement;
    var coverHtml;
    if (u.cover) coverHtml = '<div class="m-cover"><img src="assets/covers/' + esc(u.cover) + '" alt="' + esc(u.name) + '"></div>';
    else coverHtml = '<div class="m-cover ' + (u.carrier === 'code' ? 'is-code' : 'is-text') + '"><span class="unit-preview">' + esc(u.preview || '') + '</span></div>';
    var rules = (u.rules || []).map(function (r) {
      var lo = Math.min(r.lo, r.hi), hi = Math.max(r.lo, r.hi);
      var span = hi - lo || 1;
      var left = clamp(((lo + 1) / 2) * 100, 0, 100);
      var width = clamp((span / 2) * 100, 2, 100 - left);
      return '<div class="m-rule"><span class="ax">' + esc(r.axis) + '</span><span class="rg">[' + fmt(r.lo) + ', ' + fmt(r.hi) + ']</span>' +
        '<span class="bar"><i style="left:' + left.toFixed(1) + '%;width:' + width.toFixed(1) + '%"></i></span></div>';
    }).join('');
    modalBody.innerHTML =
      '<div class="m-head">' + coverHtml +
        '<div><h3 class="m-title" id="modalTitle">' + esc(u.name) + '</h3>' +
        '<div class="m-id">' + esc(u.id) + '</div>' +
        '<div class="m-stats">' +
          '<div class="m-stat"><b>' + (u.rho || 0).toFixed(3) + '</b><span>ρ 紧度</span></div>' +
          '<div class="m-stat"><b>' + (u.axes ? u.axes.length : 0) + '</b><span>可校验轴</span></div>' +
          '<div class="m-stat"><b>' + (u.n || 0) + '</b><span>样例数</span></div>' +
          '<div class="m-stat"><b>' + (u.rules ? u.rules.length : 0) + '</b><span>编译规则</span></div>' +
        '</div></div></div>' +
      '<div class="m-sec-title"><span>可校验轴</span><code>' + esc((u.axes || []).join(' · ')) + '</code></div>' +
      '<div class="m-sec-title"><span>编译出的规则（check.json）</span><code>' + (u.sha ? 'sha256 ' + esc(u.sha) + '…' : '') + '</code></div>' +
      (rules ? '<div class="m-rules">' + rules + '</div>' : '<p class="m-empty">这个件没有可校验的轴（ρ = 0）——它会被界面标为「判据不稳」。</p>') +
      '<p class="m-note">ρ = 可校验轴数 ÷ 总轴数。规则区间由样例算出、哈希钉死，手写不了。数据读自仓库 <code>data/units/' + esc(u.id) + '/</code>。</p>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  hTrack.addEventListener('click', function (e) {
    var card = e.target.closest('.unit-card');
    if (card) openModal(+card.dataset.idx);
  });
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ───────── SHOTS ───────── */
  var shotCaps = {
    home: '开始页：中间是输入框与任务卡，右侧给出视觉 / 文本 / 编程三类入口。输入框上方的状态条是空白会话里唯一能到达 PMA 操作台的路。',
    chat: '对话页：PMA 已开启 · 网格对齐。回复尾部是产物卡片与判定摘要，会话顶部的 PMA 胶囊圆点显示上一版过没过。',
    gallery: '右栏操作台 · 视觉风格：31 个视觉件，每格一张真实封面，角标说明它是版式还是画风。',
    galleryText: '右栏操作台 · 文本风格：16 个文本件，格子直接显示样例片段。',
    ask: '「问这件」：答案只依据件里的事实表，下面能展开看依据（4 / 14 个轴可校验），可以当场核对它有没有编。',
    console: '设置 → PMA 控制台 · 件库：53 个件全部在这里，可搜索、筛选、启用、删除。',
    models: '设置 → PMA 模型：DeepSeek 官方、Open Design、火山方舟 ARK 开箱即用，也可新增模型配置。界面只写入密钥，永不显示已保存的值。'
  };
  $$('.shot-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      var k = t.dataset.shot;
      $$('.shot-tab').forEach(function (x) { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      $$('.shot-img').forEach(function (img) { img.classList.toggle('is-active', img.dataset.shot === k); });
      $('#shotCap').textContent = shotCaps[k] || '';
    });
  });

  /* ───────── helpers ───────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(v) {
    if (v == null) return '';
    return (Math.round(v * 10000) / 10000).toString();
  }
})();
