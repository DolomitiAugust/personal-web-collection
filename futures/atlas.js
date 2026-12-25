(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const { t } = window.ArchiveLang;
  const root = document.documentElement;
  const gallery = $('#gallery');
  const topics = $('#topics');
  const themeBtn = $('#themeBtn');
  const search = $('#siteSearch');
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

  // Keep all original captions in the HTML. Index both languages even when only one is visible.
  for (const card of cards) {
    const english = [...card.querySelectorAll('[data-en]')].map(node => node.dataset.en);
    const image = card.querySelector('img');
    const extra = card.dataset.kind === 'ai' ? 'AI 补绘 非历史原图' : '';
    matches.set(card, [card.dataset.search, image.dataset.enAlt, extra, ...english].join(' ').toLowerCase());
    const short = document.createElement('span');
    short.className = 'short-year';
    card.querySelector('.year').after(short);
    function fit() {
      const ratio = image.naturalWidth / image.naturalHeight;
      image.parentElement.classList.toggle('fit', ratio < 1.32 || ratio > 1.98);
    }
    if (image.complete) fit();
    else image.addEventListener('load', fit, { once: true });
  }

  function readLocation() {
    const params = new URL(location.href).searchParams;
    theme = chapters.has(params.get('theme')) ? params.get('theme') : 'ALL';
    search.value = params.get('q') || '';
  }

  function updateLocation(push = false) {
    const url = new URL(location.href);
    url.hash = '';
    if (theme === 'ALL') url.searchParams.delete('theme');
    else url.searchParams.set('theme', theme);
    const query = search.value.trim();
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    if (url.href !== location.href) {
      history[push ? 'pushState' : 'replaceState'](null, '', url);
    }
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    // Search spans the whole atlas. Clearing it restores the previous section.
    const active = query ? 'ALL' : theme;
    const section = chapters.get(active);
    visible = cards.filter(card => {
      card.hidden = section ? !section.contains(card) : !matches.get(card).includes(query);
      return !card.hidden;
    });
    for (const link of topicLinks) {
      if (link.dataset.nav === active) {
        link.setAttribute('aria-current', 'true');
        $('#themeLabel').textContent = (link.querySelector('b') || link).textContent;
      } else link.removeAttribute('aria-current');
    }
    const count = visible.length;
    $('#resultText').textContent = t(count + ' 幅', count + (count === 1 ? ' image' : ' images'));
    $('#empty').hidden = !!count;
    $('#clearSearch').hidden = !search.value;
    $('#context').hidden = !section;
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
  $('#clearSearch').addEventListener('click', () => {
    search.value = '';
    if (matchMedia('(max-width: 700px)').matches) document.activeElement.blur();
    else search.focus();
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
    night.title = root.dataset.theme === 'dark'
      ? t('切换浅色模式', 'Switch to light mode') : t('切换深色模式', 'Switch to dark mode');
    night.setAttribute('aria-label', night.title);
  }
  night.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    labelNight();
    try { localStorage.setItem('atlas-night', dark ? '1' : '0'); } catch {}
  });

  function showImage(card) {
    selected = card;
    const image = card.querySelector('img');
    $('#lbimg').src = image.src;
    $('#lbimg').alt = image.alt;
    const copy = card.querySelector('figcaption').cloneNode(true);
    copy.querySelector('.short-year').remove();
    copy.querySelector('h3').id = 'lbTitle';
    $('#lbcap').replaceChildren(...copy.children);
    $('#position').textContent = (visible.indexOf(card) + 1) + ' / ' + visible.length;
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
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  viewer.addEventListener('close', () => {
    $('#lbcap').replaceChildren();
    $('#lbimg').removeAttribute('src');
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

  function syncLanguage() {
    labelNight();
    for (const link of topicLinks) {
      const target = link.dataset.nav === 'ALL' ? './' : '?theme=' + link.dataset.nav;
      link.href = window.ArchiveLang.url(target);
    }
    for (const card of cards) {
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
