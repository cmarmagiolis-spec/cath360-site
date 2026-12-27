// Cath360 settings: fill these in once the accounts exist. While a value is empty, that feature stays off.
const CATH360 = {
  goatcounter: '',      // visit counter code: 'cath360' if your counter is cath360.goatcounter.com
  subscribeAction: '',  // the address your newsletter service gives for its sign-up form (https://...)
  subscribeField: 'email'
};
// Visit counting. No cookies. Not used inside Claude's preview.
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
