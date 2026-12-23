/* External theme & motion initializer — eliminates inline <script> for strict CSP */
(function () {
  'use strict';
  var docEl = document.documentElement;
  try {
    var savedTheme = localStorage.getItem('artchoi-theme');
    if (!savedTheme) {
      savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    if (savedTheme === 'dark') {
      docEl.dataset.theme = 'dark';
    }
    var savedMotion = localStorage.getItem('artchoi-motion');
    if (savedMotion === 'reduced') {
      docEl.dataset.motion = 'reduced';
    }
  } catch (_) {
    /* Storage unavailable */
  }
  docEl.classList.add('js');
})();
