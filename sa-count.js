// The studios site: counting visits with Google Analytics.
// (This file is served to the public as it is: why and who decided is in web/studios-site/WHY.md, 21 Dec 2026,
// and beside ANALYTICS in web/studios-site/make_studios_site.py. Keep names and quotes out of here.)
//
// It is on the site only when the build names a measurement id; with no id this file is not copied and no page
// mentions Google. No banner, Google signals off, and the privacy page says how we count.
// Nothing a visitor types goes to Google, and never the address of a link: only the moment, the page, and counts.
//
// It runs only on the names in data-ga-hosts (the real site): never on a Mac, never on the staging page, never for
// our own test browser. To try it somewhere else, open a page with ?ga_test=1: that tab only, and every event
// carries debug_mode.
//
// What Google gets, besides its own page view:
//   contact        {method: whatsapp | mail}   a tap on WhatsApp, or our mail address copied
//   coffee_click   {from: the page}            a tap on a button that goes to "Let's have coffee"
//   to_event_site  {where: plan | home}        a tap through to the event space's own website
//   month_ready    {events, hours, floor}      the calculator added up a month (once a page; month.js calls saCount)
(function () {
  'use strict';
  var root = document.documentElement;
  var id = root.getAttribute('data-ga');
  if (!id) return;
  var hosts = (root.getAttribute('data-ga-hosts') || '').split(' ');
  var test = false;
  try {
    if (/[?&]ga_test=1(&|$)/.test(location.search)) sessionStorage.setItem('sa-ga-test', '1');
    test = sessionStorage.getItem('sa-ga-test') === '1';
  } catch (e) {}
  if (hosts.indexOf(location.hostname) < 0 && !test) return;
  // our own robot (and any other automated browser) is not a visitor
  try { if (!test && (navigator.webdriver || /HeadlessChrome/.test(navigator.userAgent))) return; } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, test ? { debug_mode: true } : {});
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);

  function send(name, params) {
    var p = params || {};
    if (test) p.debug_mode = true;
    try { gtag('event', name, p); } catch (e) {}
  }
  window.saCount = send;

  var here = location.pathname.split('/').pop() || 'index.html';
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-copy')) send('contact', { method: 'mail' });
    else if (/wa\.me|whatsapp/i.test(href)) send('contact', { method: 'whatsapp' });
    else if (/studioaboutamsterdam\.nl/.test(href) && !/privacy/.test(href)) send('to_event_site', { where: /plan-your-event/.test(href) ? 'plan' : 'home' });
    else if (/(^|\/)join\.html/.test(href) && here !== 'join.html') send('coffee_click', { from: here });
  }, true);
})();
