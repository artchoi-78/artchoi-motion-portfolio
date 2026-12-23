/* External theme & motion initializer — Cinema Noir Dark default (CSP-safe) */
(function () {
  'use strict';
  var docEl = document.documentElement;
  try {
    var savedTheme = localStorage.getItem('artchoi-theme-v2');
    docEl.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';
    var savedMotion = localStorage.getItem('artchoi-motion');
    if (savedMotion === 'reduced') {
      docEl.dataset.motion = 'reduced';
    }
  } catch (_) {
    docEl.dataset.theme = 'dark';
  }
  docEl.classList.add('js');
})();
