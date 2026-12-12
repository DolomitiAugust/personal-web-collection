// Shared by the public archive pages, including the two piano players.
(() => {
  'use strict';
  const key = 'personal-web-collection.language';
  const known = v => v === 'en' || v === 'zh' ? v : '';
  function saved() {
    try {
      return known(localStorage.getItem(key)) || known(localStorage.getItem('bird-archive-language'));
    } catch { return ''; }
  }
  const requested = () => known(new URL(location.href).searchParams.get('lang'));
  let current = requested() || saved() || 'en';
  const t = (zh, en) => current === 'en' ? en : zh;
  const fields = {
    'data-en': null, 'data-en-aria':'aria-label', 'data-en-title':'title',
    'data-en-alt':'alt', 'data-en-placeholder':'placeholder', 'data-en-content':'content'
  };
  const originals = new WeakMap();
  function url(href) {
    const target = new URL(href, document.baseURI);
    if (target.origin === location.origin) target.searchParams.set('lang', current);
    return target.href;
  }
  function paint() {
    document.documentElement.lang = t('zh-CN','en');
    for (const [key, attr] of Object.entries(fields)) {
      for (const node of document.querySelectorAll('['+key+']')) {
        if (!originals.has(node)) originals.set(node, {});
        const original = originals.get(node);
        if (!(key in original)) original[key] = attr ? node.getAttribute(attr) : node.textContent;
        const value = t(original[key], node.getAttribute(key));
        if (attr) node.setAttribute(attr, value ?? '');
        else node.textContent = value;
      }
    }
    for (const control of document.querySelectorAll('select[data-language]')) {
      control.value = current;
      control.setAttribute('aria-label', t('界面语言','Language'));
    }
    for (const link of document.querySelectorAll('a[data-lang-link]')) link.href=url(link.href);
  }
  function update(value) {
    if (!known(value) || value === current) return;
    current = value;
    paint();
    window.dispatchEvent(new CustomEvent('archive-language', {detail:current}));
  }
  function set(value) {
    if (!known(value)) return;
    try { localStorage.setItem(key, value); } catch { /* Keep using the URL. */ }
    try {
      const target = new URL(location.href);
      target.searchParams.set('lang', value);
      history.replaceState(history.state, '', target);
    } catch { /* Embedded or local view. */ }
    update(value);
  }
  window.ArchiveLang = Object.freeze({get current(){return current}, t, set, url, paint});
  document.documentElement.lang = t('zh-CN','en');
  document.addEventListener('change', event => {
    if (event.target.matches('select[data-language]')) set(event.target.value);
  });
  // Apply copy as soon as markup is ready, before deferred scores and 3D assets.
  if (document.readyState === 'loading') document.addEventListener('readystatechange', paint, {once:true});
  else paint();
  window.addEventListener('pageshow', e => {
    if (e.persisted) update(saved() || requested() || current);
  });
})();
