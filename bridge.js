// Lets an app tell the Cath360 home page about double-clicks and Esc. Does nothing when the app is opened on its own.
(() => {
  if (window.parent === window) {
    // Opened on its own, for example from a shared quiz link: count it as its own page.
    const t = document.createElement('script'); t.src = '../site.js'; document.head.append(t);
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
    if (window.claude) window.parent.postMessage({cath360: 'link', url: a.href}, '*');
    else { passing = true; a.click(); passing = false; }
  };
  // A story card waits a moment, so a double-click opens full screen and a single click opens the story.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="http"]');
    if (!a || passing || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest(CONTROL)) return;
    const wait = a.matches('.cell') && !full && e.detail > 0 && matchMedia('(hover:hover)').matches;
    if (!wait && !window.claude) return;
    e.preventDefault(); e.stopPropagation();
    clearTimeout(timer);
    if (!wait) follow(a);
    else if (e.detail === 1) timer = setTimeout(() => follow(a), 320);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') send('close'); });
  send('ready');
})();
