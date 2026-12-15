(function () {
  'use strict';
  if (location.origin !== 'https://xmhzz2018.github.io') return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  var endpoint = document.currentScript && document.currentScript.dataset.endpoint;
  if (!endpoint || !window.crypto || !window.fetch) return;
  var url = new URL('/visit', endpoint);
  url.searchParams.set('path', location.pathname);
  // One in-memory ID per page load, including returns from the back/forward cache.
  var key = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (n) {
    return n.toString(16).padStart(2, '0');
  }).join('');
  var source = '';
  try {
    var from = new URL(document.referrer);
    if (/^https?:$/.test(from.protocol) && /^[a-z0-9.-]+$/i.test(from.hostname)) source = from.hostname;
  } catch (_) { /* The browser may omit the referrer. */ }
  var started = null, elapsed = 0, revision = 0, timer = null;
  var clicks = [];
  function send() {
    var visible = elapsed + (started === null ? 0 : performance.now() - started);
    if (visible > 30 * 86400000) return;
    fetch(url.href, {
      method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
      referrerPolicy: 'no-referrer', redirect: 'error',
      body: JSON.stringify({key:key, revision:++revision, visible:Math.floor(visible), source:source, clicks:clicks})
    }).catch(function () {});
  }
  function resume() {
    if (started !== null || document.visibilityState !== 'visible') return;
    started = performance.now();
    timer = setInterval(send, 30000);
  }
  function pause() {
    if (started === null) return;
    elapsed += performance.now() - started;
    started = null;
    clearInterval(timer);
    send();
  }
  function paperId(link) {
    return link.hostname === 'arxiv.org' ? link.pathname.replace(/^\/(pdf|abs)\//, '').replace(/\.pdf$/, '').replace(/v\d+$/, '') : link.href;
  }
  function record(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var kind = 'paper', title;
    if (link.origin === location.origin && link.pathname === '/assets/pdf/Ziyan_Jiang_CV.pdf') {
      kind = 'cv';
      title = '简历 PDF';
    } else {
      var publication = link.closest('.publication');
      if (publication && (link.closest('.publication-title') || /^(Paper|PDF)$/i.test(link.textContent.trim()))) {
        title = publication.querySelector('.publication-title').textContent;
      } else if (!publication && /^(arxiv\.org|aclanthology\.org|www\.isca-archive\.org)$/.test(link.hostname)) {
        var same = Array.from(document.querySelectorAll('.publication-title a')).find(function (a) {
          return a.hostname === link.hostname && paperId(a) === paperId(link);
        });
        title = (same || link).textContent;
      }
    }
    if (!title) return;
    title = title.replace(/\s+/g,' ').trim().slice(0,240);
    if (!title) return;
    var existing = clicks.find(function (c) { return c.kind === kind && c.title === title; });
    if (existing) existing.count = Math.min(existing.count + 1, 10000);
    else if (clicks.length < 60) clicks.push({kind:kind, title:title, count:1});
    send();
  }
  document.addEventListener('click', record, true);
  document.addEventListener('auxclick', record, true);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') resume();
    else pause();
  });
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);
  resume();
  send();
}());
