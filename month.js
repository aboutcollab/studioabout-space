// The studios site, the deal page: "your month here". Helena's calculator of 29 Aug (tenant page BM2 v2),
// in Peter's booking layout. Helena, 26 Oct 2026, the order: what kind of event, how many people (the range
// picks the size of the floor), how often, how long. On the right the floor three ways, line on line: at the
// typical Amsterdam price, at our guests' price, and yours as a maker; "it's two comparisons".
// Every number comes from window.SA_MONTH, which the build writes from the engines (web/shared/site_data.py;
// the market from its MARKET_ANCHOR, Helena's anchor of 21 Dec 2026). No hours are added: the hours you book hold
// your setting up and clearing out (Helena, 31 Aug). The market is the room only, for your hours: band.market[h],
// the middle of what the same Amsterdam rooms ask for h hours, each room by its own published prices (Helena,
// 21 Dec 2026: nothing doubled, no line drawn, never higher than our own research; web/shared/market_hours.py).
// 20 Dec 2026: our guests pay half a day or a full day with the clean inside, then each extra hour (the price card
// of 5 Dec), and never fewer than four hours. The build works both totals out with the price book's own function
// for every number of hours (band.guest[h], band.you[h]); nothing is multiplied here but the events a month.
// Helena, 29 Oct 2026: it starts EMPTY, nothing chosen, so a maker sees it is theirs to fill in ("as pessoas nem
// entendem que elas que têm que fazer a simulação"); the right side invites them through the four questions and
// adds up once they are answered. Every kind of event has the three sizes of floor.
(() => {
  const M = window.SA_MONTH, box = document.getElementById('month');
  if (!M || !box) return;
  const $ = (q) => box.querySelector(q), $$ = (q) => [...box.querySelectorAll(q)];
  const eur = (v) => '€' + Math.round(v).toLocaleString('nl-NL');
  const eurc = (v) => '€' + (v % 1 ? v.toFixed(2) : String(v));
  const S = { setup: null, band: null, n: null, h: null };        // empty: the maker fills it in
  let told = false;                                               // the counter hears of one added-up month a page (sa-count.js)
  const ASK = [['setup', 'What kind of event?'], ['band', 'How many people?'], ['n', 'How many events a month?'], ['h', 'How long, each time?']];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || lo)));
  const bandOf = (k) => M.bands.find((b) => b.key === k);
  const line = (label, sub, v, cls) => `<div class="r-line${cls ? ' ' + cls : ''}"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><span class="v">${v}</span></div>`;

  function people() {
    if (!S.setup) {                                                // the three sizes, waiting for the kind of event
      $('#m_people').innerHTML = M.bands.map((b) => `<button type="button" class="sa-chip" disabled>${b.chip}</button>`).join('');
      return;
    }
    if (S.band && !bandOf(S.band).ranges[S.setup]) S.band = null;
    $('#m_people').innerHTML = M.bands.filter((b) => b.ranges[S.setup]).map((b) => {
      const r = b.ranges[S.setup], lab = r[0] <= 1 ? `up to ${r[1]}` : `${r[0]} to ${r[1]}`;
      return `<button type="button" class="sa-chip" data-band="${b.key}" aria-pressed="false">${lab}<small>${b.chip}</small></button>`;
    }).join('');
    $$('#m_people .sa-chip').forEach((c) => c.addEventListener('click', () => { S.band = c.dataset.band; draw(); }));
  }

  function draw() {
    $('#m_n').value = S.n ?? ''; $('#m_h').value = S.h ?? '';
    $$('.sa-chip[data-setup]').forEach((c) => { const on = c.dataset.setup === S.setup; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    $$('#m_people .sa-chip[data-band]').forEach((c) => { const on = c.dataset.band === S.band; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    const noEvents = S.n === 0;
    if (!noEvents && ASK.some(([k]) => S[k] == null)) {             // not filled in yet: the invitation
      $('#mlines').innerHTML = `<p class="r-empty"><b>Make your own month.</b> Answer the four questions and it adds up here.</p>` +
        `<ol class="r-todo">${ASK.map(([k, q], i) => `<li class="${S[k] == null ? '' : 'ok'}"><span>${i + 1}</span>${q}</li>`).join('')}</ol>`;
      return;
    }
    let x = line('Your studio', 'everything in', eur(M.studio)), mine = 0;
    if (!noEvents) {
      const b = bandOf(S.band);
      const market = S.n * b.market[S.h];                     // a typical Amsterdam room of that size, your hours, room only
      const theirs = S.n * b.guest[S.h];                      // our outside guests: half a day, a full day, extra hours
      mine = S.n * b.you[S.h];                                // you, at the studio rate, plus the clean
      const dayWords = S.h < M.min_guest ? `at least ${M.min_guest} hours, the clean inside` : 'half a day or a full day, the clean inside';
      const offM = market - mine, offG = theirs - mine;
      if (!told && window.saCount) { told = true; window.saCount('month_ready', { events: S.n, hours: S.h, floor: b.key }); }   // once a page, only when counting is on
      const pct = (off, ref) => (ref ? Math.floor(100 * off / ref + 1e-9) : 0);   // rounded DOWN, like the page's own table (Helena, 21 Dec 2026): never in our favour
      x += `<p class="r-meta">${S.n === 1 ? 'One event' : `${S.n} events`} a month, ${S.h} ${S.h === 1 ? 'hour' : 'hours'} each, on the ${b.chip.replace(/^the /, '')}:</p>` +
           line('At the typical Amsterdam price', `${eur(b.mk4)} for 4 hours, ${eur(b.mk8)} for 8, room only`, eur(market), 'r-ref') +
           line('At our guests’ price', dayWords, eur(theirs), 'r-ref') +
           line('Your price as a maker', `${eur(M.rate)} an hour and ${eur(b.tclean)} cleaning`, eur(mine), 'r-you') +
           `<div class="r-total"><span>Your month</span><span>${eur(M.studio + mine)}</span></div><div class="r-sub"><span>plus BTW</span><span></span></div>` +
           (offM > 0
             ? `<p class="r-save">On the floor you pay <b>${eur(offM)}</b> less than the Amsterdam market (<b>${pct(offM, market)}%</b>) and <b>${eur(offG)}</b> less than our guests (<b>${pct(offG, theirs)}%</b>).</p>`
             : `<p class="r-save">You pay <b>${eur(offG)}</b> less than our guests (<b>${pct(offG, theirs)}%</b>).</p>`);
    } else {
      x += `<div class="r-total"><span>Your month</span><span>${eur(M.studio)}</span></div><div class="r-sub"><span>plus BTW</span><span></span></div>` +
           `<p class="r-note">Host an event and see what you save on the floor.</p>`;
    }
    $('#mlines').innerHTML = x;
  }

  $$('.sa-chip[data-setup]').forEach((c) => c.addEventListener('click', () => { S.setup = c.dataset.setup; people(); draw(); }));
  $$('.sa-pm[data-k]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k, [lo, hi] = M.lim[k], d = +b.dataset.d;
    S[k] = S[k] == null ? (d > 0 ? Math.max(lo, 1) : lo) : clamp(S[k] + d, lo, hi); draw();
  }));
  ['n', 'h'].forEach((k) => $('#m_' + k).addEventListener('input', (e) => {
    S[k] = e.target.value === '' ? null : clamp(e.target.value, M.lim[k][0], M.lim[k][1]); draw();
  }));
  people(); draw();
  window.__saMonth = { S, draw, people };
})();

// The venues behind each market price (Helena, 26 Oct 2026): opens on hover with a mouse, on a tap on a phone,
// and stays open to click a venue's link; Esc, the ×, or a tap elsewhere closes it.
(() => {
  const srcs = [...document.querySelectorAll('.sa-src')];
  if (!srcs.length) return;
  const set = (s, on) => { s.classList.toggle('open', on); s.querySelector('.sa-srcb').setAttribute('aria-expanded', String(on)); };
  const hover = window.matchMedia('(hover: hover)').matches;
  srcs.forEach((s) => {
    let t;
    s.querySelector('.sa-srcb').addEventListener('click', (e) => { e.stopPropagation(); const on = !s.classList.contains('open'); srcs.forEach((o) => set(o, false)); set(s, on); });
    s.querySelector('.sa-popx').addEventListener('click', (e) => { e.stopPropagation(); set(s, false); });
    s.querySelector('.sa-pop').addEventListener('click', (e) => e.stopPropagation());
    if (hover) {
      s.addEventListener('mouseenter', () => { clearTimeout(t); srcs.forEach((o) => o !== s && set(o, false)); set(s, true); });
      s.addEventListener('mouseleave', () => { t = setTimeout(() => set(s, false), 250); });
    }
  });
  document.addEventListener('click', () => srcs.forEach((s) => set(s, false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') srcs.forEach((s) => set(s, false)); });
})();
