// Cath360 settings: fill these in once the accounts exist. While a value is empty, that feature stays off.
const CATH360 = {
  goatcounter: 'cath360', // visit counter code: 'cath360' if your counter is cath360.goatcounter.com
  subscribeAction: '',  // the address your newsletter service gives for its sign-up form (https://...)
  subscribeField: 'email',
  infoPages: false      // show About, Editorial Board, Contact, Privacy, Terms, Disclosures and Report an Error
};
// Visit counting. No cookies. Not used inside Claude's preview.
// Events: visitor-new, visitor-returning, visitor-month-YYYY-MM, used-<app>, fullscreen-<app>, quiz-start, quiz-complete,
// news-click, news-click/<story>, history-browse, history-wikipedia, history-pubmed, subscribe-opened, subscribe-sent.
const cathCount = (() => {
  if (!CATH360.goatcounter || window.claude) return () => {};
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CATH360.goatcounter}.goatcounter.com/count`;
  const loaded = new Promise(r => { s.onload = r; });
  document.head.append(s);
  const done = {};
  return (name, title) => { if (done[name]) return; done[name] = 1; loaded.then(() => window.goatcounter?.count?.({path: name, title, event: true})); };
})();
// New and returning visitors: this browser keeps only the date of its last visit. Skipped when the browser asks not to be tracked.
if (CATH360.goatcounter && !window.claude && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  try {
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const last = localStorage.getItem('cath360.lastVisit');
    if (!last) cathCount('visitor-new', 'New visitor');
    else if (last !== day) cathCount('visitor-returning', 'Returning visitor');
    if (!last || last.slice(0, 7) !== day.slice(0, 7)) cathCount('visitor-month-' + day.slice(0, 7), 'Unique visitor in ' + day.slice(0, 7));
    localStorage.setItem('cath360.lastVisit', day);
  } catch (e) {}
}
