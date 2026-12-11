(function () {
  'use strict';
  if (location.origin !== 'https://xmhzz2018.github.io') return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  var script = document.currentScript;
  var endpoint = script && script.getAttribute('data-endpoint');
  if (!endpoint) return;
  var url = new URL('/visit', endpoint);
  url.searchParams.set('path', location.pathname);
  fetch(url.toString(), {
    method: 'POST', mode: 'cors', credentials: 'omit',
    keepalive: true, referrerPolicy: 'no-referrer'
  }).catch(function () {});
}());
