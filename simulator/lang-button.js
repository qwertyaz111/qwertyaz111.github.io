/* Language selector for simulator pages, direct and inside the
   translation wrapper alike. Loaded by each wholesome simulator with
   one script tag. Choosing a non-Japanese language opens the same
   simulator through the wrapper; choosing Japanese leaves it.
   The selector sits beside the description text inside the settings
   panel (or page header), so it scrolls away with the content and
   disappears when the panel is closed — same in every language. */
(function () {
  'use strict';
  // Favicon for every simulator page, shared from the hub so each
  // simulator repository stays a single file. Skipped per type when
  // the page already declares its own icon.
  (function addFavicon() {
    var href = 'https://qwertyaz111.github.io/my-site-hub/favicon.png';
    var head = document.head || document.documentElement;
    if (!document.querySelector('link[rel~="icon"]')) {
      ['512x512', '192x192', '32x32'].forEach(function (sizes) {
        var link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.sizes = sizes;
        link.href = href;
        head.appendChild(link);
      });
    }
    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      var touch = document.createElement('link');
      touch.rel = 'apple-touch-icon';
      touch.sizes = '180x180';
      touch.href = href;
      head.appendChild(touch);
    }
  })();
  var inFrame = window.top !== window.self;
  var slug = (window.location.pathname.split('/').filter(Boolean)[0] || '');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return;
  var LANGS = [
    ['ja', '🇯🇵 日本語'],
    ['en', '🇺🇸/🇬🇧 English'],
    ['ko', '🇰🇷 한국어'],
    ['zh-cn', '🇨🇳 简体中文'],
    ['zh-tw', '🇹🇼 繁體中文'],
    ['id', '🇮🇩 Bahasa Indonesia'],
    ['vi', '🇻🇳 Tiếng Việt'],
    ['th', '🇹🇭 ไทย'],
    ['es', '🇪🇸 Español'],
    ['pt', '🇧🇷/🇵🇹 Português'],
    ['de', '🇩🇪 Deutsch'],
    ['fr', '🇫🇷 Français'],
    ['it', '🇮🇹 Italiano'],
    ['sv', '🇸🇪 Svenska'],
    ['no', '🇳🇴 Norsk'],
    ['da', '🇩🇰 Dansk'],
    ['fi', '🇫🇮 Suomi'],
    ['pl', '🇵🇱 Polski'],
    ['ru', '🇷🇺 Русский'],
    ['tr', '🇹🇷 Türkçe']
  ];
  // Language carry-over, like the saved name/height: once a language
  // is chosen it is kept in localStorage ('taikakusa-lang', written by
  // the selector below and by the wrapper). Opening another simulator
  // directly then goes to that language's landing page, whose visible
  // page is the simulator itself — identical display and feel to the
  // Japanese page. Choosing Japanese saves 'ja' and stops this.
  // No saved choice: direct access stays Japanese as before.
  // Loop-safe: landing/wrapper display runs inside an iframe, and
  // this only fires on top-level direct access.
  if (!inFrame) {
    var savedLang = null;
    try { savedLang = localStorage.getItem('taikakusa-lang'); } catch (e) {}
    var known = LANGS.some(function (pair) { return pair[0] === savedLang; });
    if (known && savedLang !== 'ja') {
      window.location.replace('/' + savedLang + '/' + slug + '/' +
        window.location.search + window.location.hash);
      return;
    }
  }
  // Language landing pages (/<lang>/<slug>/) show no visible header of
  // their own; the simulator itself is the visible page, exactly like
  // direct access. So the in-page selector beside the description is
  // shown there too, with the language taken from the landing URL.
  function landingLang() {
    if (!inFrame) return null;
    try {
      var m = window.top.location.pathname.match(
        /^\/(en|ko|zh-cn|zh-tw|id|vi|th|es|pt|de|fr|it|sv|no|da|fi|pl|ru|tr)\/[a-z0-9][a-z0-9-]*\/?$/);
      return m ? m[1] : null;
    } catch (e) { return null; }
  }
  function currentLang() {
    var lang = landingLang();
    if (!lang && inFrame) {
      try {
        lang = new URLSearchParams(window.top.location.search).get('lang');
      } catch (e) {}
    }
    if (!lang && inFrame) {
      try { lang = localStorage.getItem('taikakusa-lang'); } catch (e) {}
    }
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0] === lang) return lang;
    }
    return 'ja';
  }
  function mount() {
    if (!document.body || document.getElementById('taikakusa-lang-select')) return;
    var select = document.createElement('select');
    select.id = 'taikakusa-lang-select';
    select.setAttribute('aria-label', 'Language');
    select.style.cssText = 'flex:0 0 auto;width:108px;max-width:42vw;' +
      'font-size:12px;padding:4px 6px;min-height:30px;border-radius:999px;' +
      'border:1.5px solid rgba(255,204,51,.7);background:rgba(255,255,255,.88);' +
      'color:#5c4b3a;box-shadow:0 2px 8px rgba(0,0,0,.08)';
    LANGS.forEach(function (pair) {
      var opt = document.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      select.appendChild(opt);
    });
    select.value = currentLang();
    // Translated chart toggle labels (hand/foot comparison) are much
    // longer than the Japanese ones and the three absolutely
    // positioned pills would overlap and clip each other. Cap each
    // pill's width and let its label wrap. Japanese is untouched.
    if (select.value !== 'ja' && !document.getElementById('taikakusa-toggle-style')) {
      var tstyle = document.createElement('style');
      tstyle.id = 'taikakusa-toggle-style';
      tstyle.textContent = '.ruler-toggle{max-width:31%;white-space:normal;' +
        'line-height:1.2;font-size:11px;padding:5px 6px}';
      document.head.appendChild(tstyle);
    }
    // Widen the selector just enough for long language names
    // (Português, Bahasa Indonesia) so the label is never cut off.
    // Japanese keeps the original 108px exactly.
    if (select.value !== 'ja') {
      try {
        var label = select.options[select.selectedIndex].textContent;
        var ctx = document.createElement('canvas').getContext('2d');
        ctx.font = '12px system-ui, sans-serif';
        var need = Math.ceil(ctx.measureText(label).width) + 42;
        if (need > 112) select.style.width = need + 'px';
      } catch (e) {}
    }
    select.addEventListener('change', function () {
      try { localStorage.setItem('taikakusa-lang', select.value); } catch (e) {}
      var dest = select.value === 'ja'
        ? '/' + slug + '/'
        : landingLang()
          ? '/' + encodeURIComponent(select.value) + '/' + slug + '/'
          : '/simulator/?lang=' + encodeURIComponent(select.value) +
            '&target=' + encodeURIComponent(slug);
      if (inFrame) {
        try { window.top.location.href = dest; return; } catch (e) {}
      }
      window.location.href = dest;
    });
    // Place the selector beside the description text. Panel simulators
    // use .app-description inside #ui-content (hidden when the panel is
    // collapsed). Page-style tools (hand/foot/shared-shirt) instead get
    // it just above-right of the title, for balance.
    var desc = document.querySelector('#ui-content .app-description') ||
      document.querySelector('.app-description');
    var pageDesc = !desc && document.querySelector('.description');
    var pageTitle = pageDesc && document.querySelector('h1');
    if (pageTitle && pageTitle.parentNode) {
      var head = document.createElement('div');
      head.style.cssText = 'position:relative;padding-top:22px';
      pageTitle.parentNode.insertBefore(head, pageTitle);
      head.appendChild(pageTitle);
      select.style.position = 'absolute';
      select.style.top = '-8px';
      select.style.right = '0';
      head.appendChild(select);
    } else if (desc && desc.parentNode) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:flex-start;gap:8px';
      desc.parentNode.insertBefore(row, desc);
      desc.style.flex = '1 1 auto';
      desc.style.minWidth = '0';
      desc.style.textAlign = 'left';
      // Translated descriptions are longer than the Japanese text.
      // Let them wrap and show in full; only the description grows
      // downward, so the settings below shift by its extra lines.
      row.appendChild(desc);
      row.appendChild(select);
    } else {
      // Fallback: static placement at the top of the panel content,
      // or the top of the page. Never fixed to the viewport.
      var host = document.getElementById('ui-content') || document.body;
      var wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;justify-content:flex-end;padding:4px 0';
      wrap.appendChild(select);
      host.insertBefore(wrap, host.firstChild);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
