// Loaded by every app. Reports what gets used to the visit counter, and tells the home page about double-clicks and Esc.
(() => {
  const alone = window.parent === window;
  let siteJs;
  window.cathTrack = (name, title) => {
    if (!alone) { window.parent.postMessage({cath360: 'track', name, title}, '*'); return; }
    siteJs?.then(() => cathCount(name, title));
  };
  const app = ['news', 'quiz', 'thisday'].find(n => location.pathname.includes('/' + n + '/'));
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const opened = a => {
    if (app === 'news') { const t = a.querySelector('h3')?.textContent || a.hostname; cathTrack('news-click', 'News story opened'); cathTrack('news-click/' + slug(t), 'News: ' + t); }
    if (app === 'thisday') cathTrack(a.hostname.includes('wikipedia') ? 'history-wikipedia' : 'history-pubmed', 'History link opened');
  };
  if (app === 'thisday') document.addEventListener('click', e => { if (e.target.closest('button')) cathTrack('history-browse', 'History browsed'); }, true);
  if (alone) {
    // Opened on its own, for example from a shared quiz link: count it as its own page.
    siteJs = new Promise(r => { const t = document.createElement('script'); t.src = '../site.js'; t.onload = r; document.head.append(t); });
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="http"]'); if (a) opened(a); }, true);
    return;
  }
  const send = m => window.parent.postMessage({cath360: m}, '*');
  const CONTROL = 'button,input,select,textarea,label';
  let full = false, downs = [], timer = 0, passing = false;
  addEventListener('message', e => { if (e.source === window.parent && e.data && e.data.cath360 === 'state') full = e.data.full; });
  // Fast clicks on buttons (quiz answers, filters) must not trigger full screen.
  document.addEventListener('pointerdown', e => { send('used'); downs = [...downs.slice(-1), !!e.target.closest(CONTROL)]; }, true);
  document.addEventListener('dblclick', e => {
    if (full || downs.some(Boolean)) return;
    e.preventDefault();
    const s = getSelection(); if (s) s.removeAllRanges();
    send('open');
  });
  // Claude's preview ignores links inside a nested app, so there the home page opens them. A normal website uses the link itself.
  const follow = a => {
    opened(a);
    if (window.claude) window.parent.postMessage({cath360: 'link', url: a.href}, '*');
    else { passing = true; a.click(); passing = false; }
  };
  // A story card waits a moment, so a double-click opens full screen and a single click opens the story.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="http"]');
    if (!a || passing || e.target.closest(CONTROL)) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) { opened(a); return; }
    const wait = a.matches('.cell') && !full && e.detail > 0 && matchMedia('(hover:hover)').matches;
    if (!wait && !window.claude) { opened(a); return; }
    e.preventDefault(); e.stopPropagation();
    clearTimeout(timer);
    if (!wait) follow(a);
    else if (e.detail === 1) timer = setTimeout(() => follow(a), 320);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') send('close'); });
  send('ready');
})();
