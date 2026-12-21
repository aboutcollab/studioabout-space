// Studio About sites: small additions to Peter's sa.js (which stays unchanged).
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  // the map: Google only loads when someone asks for it (no third-party cookies before a click)
  $$('[data-map]').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = b.dataset.map; f.title = 'Map: ' + (b.dataset.label || 'Studio About'); f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    b.replaceWith(f);
  }));
  // our mail address: copied, never the computer's mail program (Helena, 12 Dec 2026). The link says so for a moment.
  $$('[data-copy]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const t = a.dataset.copy, was = a.textContent;
    const said = () => { a.textContent = 'Copied: ' + t; setTimeout(() => { a.textContent = was; }, 2400); };
    const old = () => { const x = document.createElement('textarea'); x.value = t; x.style.position = 'fixed'; x.style.opacity = '0';
      document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (_) {} x.remove(); said(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(said, old); else old();
  }));
  // the 3D model: a still first, the live model only when someone taps "turn it"
  $$('[data-model]').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('.sa-model'); if (!box) return;
    const f = document.createElement('iframe');
    f.src = b.dataset.model; f.title = b.dataset.label || 'The 3D model'; f.allow = 'fullscreen';
    box.querySelectorAll('img').forEach((i) => i.remove());
    b.replaceWith(f);
  }));
})();

// 20 Dec 2026: the moving pictures wait their turn, as on the new website (web/site/assets/site.js): the page first, then
// the film, and only when its place is on the screen. Nobody who asked for less motion or less data downloads it.
(function () {
  var line = navigator.connection, still = matchMedia('(prefers-reduced-motion: reduce)').matches || (line && line.saveData);
  var films = [].slice.call(document.querySelectorAll('video.sa-loop'));
  if (!films.length || still || !window.IntersectionObserver) return;
  films.forEach(function (f) { f.muted = true; f.addEventListener('playing', function () { f.classList.add('on'); }); });
  var roll = function () {
    var eye = new IntersectionObserver(function (seen) {
      seen.forEach(function (s) {
        if (!s.isIntersecting) { s.target.pause(); return; }
        var p = s.target.play();
        if (p && p.catch) p.catch(function () {});      // the browser holds it back: the still stands
      });
    });
    films.forEach(function (f) { eye.observe(f); });
  };
  if (document.readyState === 'complete') roll(); else addEventListener('load', roll);
})();
