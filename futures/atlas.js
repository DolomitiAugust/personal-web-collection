(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const { t } = window.ArchiveLang;
  const root = document.documentElement;
  const gallery = $('#gallery');
  const topics = $('#topics');
  const themeBtn = $('#themeBtn');
  const search = $('#siteSearch');
  const scope = $('#scope');
  const night = $('#nightBtn');
  const about = $('#about');
  const viewer = $('#lb');
  const chapters = new Map([...gallery.querySelectorAll('.chapter')].map(el => [el.id, el]));
  const cards = [...gallery.querySelectorAll('.card')];
  const topicLinks = [...topics.querySelectorAll('[data-nav]')];
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const matches = new Map();
  let visible = [];
  let theme = 'ALL';
  let selected;

  // Start the slow-load timer only near the viewport, never for deferred off-screen images.
  const pending = new WeakMap();
  const near = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      clearTimeout(pending.get(target));
      if (isIntersecting) {
        const image = target.querySelector('img');
        if (!image.hasAttribute('src')) image.src = image.dataset.preview;
        pending.set(target, setTimeout(() => {
          if (target.dataset.state === 'loading') setThumbnailState(target, 'slow');
        }, 12000));
      }
    }
  }, { rootMargin: '200px 0px' });

  function setThumbnailState(button, state) {
    button.dataset.state = state;
    const retry = button.nextElementSibling;
    const message = button.querySelector('.load-label');
    const title = button.querySelector('img').alt;
    message.textContent = {
      loading: t('加载中…', 'Loading…'),
      slow: t('加载较慢', 'Still loading…'),
      failed: t('预览加载失败', 'Preview unavailable'),
      ready: ''
    }[state];
    retry.textContent = t('重试预览', 'Retry preview');
    retry.setAttribute('aria-label', retry.textContent + ' · ' + title);
    if (state === 'loading' || state === 'ready') {
      if (document.activeElement === retry) button.focus({ preventScroll: true });
      retry.hidden = true;
    } else retry.hidden = false;
    if (state === 'ready' || state === 'failed') {
      near.unobserve(button);
      clearTimeout(pending.get(button));
    }
  }

  function setupThumbnail(card, index) {
    const button = card.querySelector('.imgbtn');
    const image = button.querySelector('img');
    const label = document.createElement('span');
    label.className = 'load-label';
    label.id = 'preview-' + index;
    button.setAttribute('aria-describedby', label.id);
    button.setAttribute('aria-haspopup', 'dialog');
    button.append(label);
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'retry retry-preview';
    retry.hidden = true;
    const frame = document.createElement('div');
    frame.className = 'thumbnail';
    button.before(frame);
    frame.append(button, retry);

    function finish() {
      if (!image.complete) return;
      const ratio = image.naturalWidth / image.naturalHeight;
      button.classList.toggle('fit', ratio < 1.32 || ratio > 1.98);
      setThumbnailState(button, image.naturalWidth ? 'ready' : 'failed');
    }
    function begin() {
      setThumbnailState(button, 'loading');
      near.observe(button);
    }
    image.addEventListener('load', finish);
    image.addEventListener('error', finish);
    retry.addEventListener('click', () => {
      begin();
      const url = new URL(image.src);
      url.searchParams.set('retry', Date.now());
      image.src = url.href;
    });
    if (image.hasAttribute('src') && image.complete) finish();
    else begin();
  }

  // Keep all original captions in the HTML. Index both languages even when only one is visible.
  for (const [index, card] of cards.entries()) {
    const english = [...card.querySelectorAll('[data-en]')].map(node => node.dataset.en);
    const image = card.querySelector('img');
    const extra = card.dataset.kind === 'ai' ? 'AI 补绘 非历史原图' : '';
    matches.set(card, [card.dataset.search, image.dataset.enAlt, extra, ...english].join(' ').toLowerCase());
    const short = document.createElement('span');
    short.className = 'short-year';
    card.querySelector('.year').after(short);
    setupThumbnail(card, index);
  }

  function readLocation() {
    const params = new URL(location.href).searchParams;
    theme = chapters.has(params.get('theme')) ? params.get('theme') : 'ALL';
    search.value = params.get('q') || '';
    // Old links containing both theme and q used to search the whole collection.
    scope.value = params.get('scope') || (search.value ? 'all' : 'theme');
    if (!scope.value) scope.value = 'theme';
  }

  function updateLocation(push = false) {
    const url = new URL(location.href);
    url.hash = '';
    if (theme === 'ALL') url.searchParams.delete('theme');
    else url.searchParams.set('theme', theme);
    const query = search.value.trim();
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    if (theme !== 'ALL' && (query || scope.value === 'all')) url.searchParams.set('scope', scope.value);
    else url.searchParams.delete('scope');
    if (url.href !== location.href) {
      history[push ? 'pushState' : 'replaceState'](null, '', url);
    }
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const section = chapters.get(theme);
    const within = section && scope.value === 'theme';
    const filterSection = section && (!query || within);
    visible = cards.filter(card => {
      card.hidden = (filterSection && !section.contains(card)) || !matches.get(card).includes(query);
      return !card.hidden;
    });
    for (const link of topicLinks) {
      if (link.dataset.nav === theme) {
        link.setAttribute('aria-current', 'true');
        $('#themeLabel').textContent = (link.querySelector('b') || link).textContent;
      } else link.removeAttribute('aria-current');
    }
    const count = visible.length;
    const name = $('#themeLabel').textContent;
    const range = within ? name : t('全部主题', 'all themes');
    $('.scope').hidden = !section;
    search.placeholder = within ? t('搜索当前主题', 'Search this theme') : t('搜索全部作品', 'Search all images');
    $('#scopeHint').textContent = t('搜索范围为' + range, 'Searching ' + range);
    const note = query ? t('，搜索范围为' + range, ' in ' + range) : '';
    const countText = t(count + ' 幅', count + (count === 1 ? ' image' : ' images'));
    $('#resultText').textContent = countText;
    const extra = document.createElement('span');
    extra.className = 'sr-only';
    extra.textContent = note;
    $('#resultText').append(extra);
    $('#empty').hidden = !!count;
    $('#clearSearch').hidden = !search.value;
    $('#context').hidden = !filterSection;
    if (section) {
      $('#intro summary span').textContent = section.querySelector('h2').textContent;
      $('#intro .story').textContent = section.querySelector('.lead').textContent;
      $('#intro .origins').textContent = section.querySelector('.count').textContent;
    }
  }

  function firstRow() {
    // Preserve the masthead if it is still on screen.
    if ($('#toolbar').getBoundingClientRect().top <= 1) {
      document.querySelector('main').scrollIntoView({ block: 'start' });
    }
  }

  function toggleTopics(show) {
    topics.hidden = !show;
    themeBtn.setAttribute('aria-expanded', String(show));
    if (show) {
      const bottom = $('#toolbar').getBoundingClientRect().bottom;
      if (window.innerHeight - bottom < Math.min(420, window.innerHeight * 0.62)) {
        window.scrollTo(0, document.querySelector('main').offsetTop);
      }
      topics.scrollTop = 0;
    }
  }
  function choose(id) {
    theme = id;
    scope.value = 'theme';
    search.value = '';
    $('#intro').open = false;
    toggleTopics(false);
    themeBtn.focus({ preventScroll: true });
    updateLocation(true);
    render();
    firstRow();
  }

  themeBtn.addEventListener('click', () => toggleTopics(topics.hidden));
  topics.addEventListener('click', event => {
    const link = event.target.closest('[data-nav]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(link.dataset.nav);
  });
  $('#resetBtn').addEventListener('click', () => choose('ALL'));
  document.addEventListener('click', event => {
    if (!event.target.closest('.themes')) toggleTopics(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.themes')) toggleTopics(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.tool:focus, .tool:hover').forEach(button => button.classList.add('dismissed'));
    }
    if (event.key === 'Escape' && !topics.hidden) {
      toggleTopics(false);
      themeBtn.focus();
    }
  });
  function onSearch() {
    updateLocation();
    render();
    firstRow();
  }
  search.addEventListener('input', onSearch);
  scope.addEventListener('change', () => {
    updateLocation(true);
    render();
    firstRow();
  });
  $('#clearSearch').addEventListener('click', () => {
    search.value = '';
    search.focus({ preventScroll: true });
    onSearch();
  });

  function showView(view) {
    gallery.classList.toggle('list', view === 'list');
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }
  for (const button of viewButtons) {
    button.addEventListener('click', () => {
      const toolbarHeight = $('#toolbar').offsetHeight;
      const current = visible.find(el => el.getBoundingClientRect().bottom > toolbarHeight);
      const scrolled = $('#toolbar').getBoundingClientRect().top <= 1;
      showView(button.dataset.view);
      if (scrolled) current?.scrollIntoView({ block: 'start' });
    });
  }

  function labelNight() {
    night.dataset.tip = root.dataset.theme === 'dark'
      ? t('切换浅色模式', 'Switch to light mode') : t('切换深色模式', 'Switch to dark mode');
    night.setAttribute('aria-label', night.dataset.tip);
  }
  night.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    labelNight();
    try { localStorage.setItem('atlas-night', dark ? '1' : '0'); } catch {}
  });

  // Keep the preview visible until this specific request succeeds. Replacing the
  // pending image when paging prevents late responses from updating another record.
  const artwork = $('#artwork');
  const reload = $('#reloadImage');
  let originalTimer;
  function loadOriginal(card, retry = false) {
    clearTimeout(originalTimer);
    const button = card.querySelector('.imgbtn');
    const thumb = button.querySelector('img');
    const preview = new Image();
    preview.alt = '';
    preview.className = 'preview';
    preview.hidden = true;
    preview.onload = () => { preview.hidden = false; };
    if (button.dataset.state !== 'failed') preview.src = thumb.src || thumb.dataset.preview;
    const original = new Image();
    original.id = 'lbimg';
    original.alt = thumb.alt;
    original.hidden = true;
    original.fetchPriority = 'high';
    artwork.replaceChildren(preview, original);
    if (document.activeElement === reload) viewer.querySelector('.close').focus({ preventScroll: true });
    reload.hidden = true;
    $('#imageStatus').textContent = t('正在加载原图…', 'Loading original…');
    function report(message) {
      if (!artwork.contains(original)) return;
      clearTimeout(originalTimer);
      $('#imageStatus').textContent = message;
      reload.hidden = false;
    }
    originalTimer = setTimeout(() => report(t('原图加载较慢', 'Original still loading…')), 12000);
    original.onerror = () => report(t('原图加载失败，可查看来源链接', 'Original unavailable. See the source link.'));
    original.onload = () => {
      if (!artwork.contains(original)) return;
      clearTimeout(originalTimer);
      original.hidden = false;
      preview.remove();
      $('#imageStatus').textContent = '';
      if (document.activeElement === reload) viewer.querySelector('.close').focus({ preventScroll: true });
      reload.hidden = true;
    };
    const url = new URL(button.dataset.src, document.baseURI);
    if (retry) url.searchParams.set('retry', Date.now());
    original.src = url.href;
  }
  reload.addEventListener('click', () => loadOriginal(selected, true));

  function showImage(card) {
    selected = card;
    loadOriginal(card);
    const copy = card.querySelector('figcaption').cloneNode(true);
    copy.querySelector('.short-year').remove();
    copy.querySelector('h3').id = 'lbTitle';
    $('#lbcap').replaceChildren(...copy.children);
    const position = visible.indexOf(card) + 1;
    $('#position').textContent = position + ' / ' + visible.length;
    $('#viewerStatus').textContent = t('第 ' + position + ' 幅，共 ' + visible.length + ' 幅，',
      'Image ' + position + ' of ' + visible.length + ', ') + card.querySelector('img').alt;
    $('#prev').hidden = $('#next').hidden = visible.length < 2;
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
  }
  function step(direction) {
    const i = (visible.indexOf(selected) + direction + visible.length) % visible.length;
    if (visible.length > 1) showImage(visible[i]);
  }
  gallery.addEventListener('click', event => {
    const button = event.target.closest('.imgbtn, h3');
    if (!button) return;
    const card = button.closest('.card');
    card.querySelector('.imgbtn').focus({ preventScroll: true });
    showImage(card);
  });
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    clearTimeout(originalTimer);
    $('#lbcap').replaceChildren();
    artwork.replaceChildren();
    $('#imageStatus').textContent = '';
    $('#viewerStatus').textContent = '';
  });
  $('#aboutBtn').addEventListener('click', () => {
    about.showModal();
    about.scrollTop = 0;
  });
  $('#sourceBtn').addEventListener('click', () => {
    about.showModal();
    about.scrollTop = about.querySelector('h3').offsetTop - $('.about-heading').offsetHeight - 15;
  });
  for (const dialog of [viewer, about]) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  for (const button of document.querySelectorAll('.tool')) {
    button.addEventListener('pointerenter', () => button.classList.remove('dismissed'));
    button.addEventListener('focus', () => button.classList.remove('dismissed'));
  }
  function syncLanguage() {
    labelNight();
    for (const button of document.querySelectorAll('button.tool[aria-label]:not(#backTop)')) {
      const key = button.getAttribute('aria-keyshortcuts');
      const hint = key ? (key === 'ArrowLeft' ? '←' : '→') : button.matches('.close') ? 'Esc' : '';
      button.dataset.tip = button.getAttribute('aria-label') + (hint ? ' (' + hint + ')' : '');
      button.removeAttribute('title');
    }
    for (const link of topicLinks) {
      const target = link.dataset.nav === 'ALL' ? './' : '?theme=' + link.dataset.nav;
      link.href = window.ArchiveLang.url(target);
    }
    for (const card of cards) {
      const button = card.querySelector('.imgbtn');
      setThumbnailState(button, button.dataset.state);
      const source = card.querySelector('.src');
      source.setAttribute('aria-label', source.textContent + ' · ' + card.querySelector('h3').textContent);
      card.querySelector('.short-year').textContent = card.querySelector('.year').textContent.split('·')[0].trim();
    }
    render();
    if (viewer.open) showImage(selected);
  }
  function jumpToAnchor() {
    const section = chapters.get(location.hash.slice(1));
    if (!section) return;
    const first = section.querySelector('.card:not([hidden])');
    first?.scrollIntoView({ block: 'start' });
  }
  const backTop = $('#backTop');
  function showTop() { backTop.hidden = window.scrollY <= 650; }
  backTop.addEventListener('click', () => window.scrollTo({ top: 0 }));
  window.addEventListener('scroll', showTop, { passive: true });
  window.addEventListener('archive-language', syncLanguage);
  window.addEventListener('hashchange', jumpToAnchor);
  window.addEventListener('popstate', () => {
    if (viewer.open) viewer.close();
    toggleTopics(false);
    readLocation();
    render();
    jumpToAnchor();
  });
  readLocation();
  window.ArchiveLang.paint();
  syncLanguage();
  showTop();
  if (location.hash) document.fonts.ready.then(jumpToAnchor);
})();
