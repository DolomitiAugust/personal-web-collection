// Keep the gallery's live module binding in sync with the other archives.
const preferences = window.ArchiveLang;
export let language = preferences.current;
export const t = preferences.t;
export const count = value => value.toLocaleString(t('zh-CN', 'en'));

window.addEventListener('archive-language', () => {
  language = preferences.current;
});

// A bird record may be restored from history with a different language query.
export function syncLanguageUrl() {
  const url = new URL(location.href);
  if (!url.searchParams.has('lang') && language === 'en') return;
  if (url.searchParams.get('lang') !== language) {
    history.replaceState(history.state, '', preferences.url(url));
  }
}
