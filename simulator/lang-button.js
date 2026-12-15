/* Language selector for simulator pages, direct and inside the
   translation wrapper alike. Loaded by each wholesome simulator with
   one script tag. Choosing a non-Japanese language opens the same
   simulator through the wrapper; choosing Japanese leaves it.
   The selector sits beside the description text inside the settings
   panel (or page header), so it scrolls away with the content and
   disappears when the panel is closed — same in every language. */
(function () {
  'use strict';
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
  // Collapsed panel: hide the title/header too, leaving only a small
  // "設定を表示" pill (same style as the two-shot camera view).
  function setupPanel() {
    var panel = document.getElementById('ui-panel');
    if (!panel || document.getElementById('taikakusa-panel-style')) return;
    var style = document.createElement('style');
    style.id = 'taikakusa-panel-style';
    style.textContent =
      '#ui-panel.collapsed,#ui-panel.minimized{width:auto !important;' +
      'right:auto !important;max-height:none !important;' +
      'padding:8px 10px !important;overflow:hidden !important}' +
      '#ui-panel.collapsed #ui-content,#ui-panel.minimized #ui-content,' +
      '#ui-panel.collapsed .app-title,#ui-panel.minimized .app-title' +
      '{display:none !important}' +
      '#ui-panel.collapsed .panel-header,#ui-panel.minimized .panel-header' +
      '{margin:0 !important;padding:0 !important;border-bottom:none !important;' +
      'position:static !important}';
    document.head.appendChild(style);
    var toggle = document.getElementById('toggle-text');
    if (!toggle) return;
    var sync = function () {
      var closed = panel.classList.contains('collapsed') ||
        panel.classList.contains('minimized');
      var t = toggle.textContent.trim();
      if (closed && t === '開く') toggle.textContent = '設定を表示';
      if (!closed && t === '設定を表示') toggle.textContent = '閉じる';
    };
    sync();
    new MutationObserver(sync).observe(panel,
      { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(toggle,
      { childList: true, characterData: true, subtree: true });
  }
  // View label (bottom-right pill): tapping it cycles the viewpoint,
  // same as the "視点を切り替える" button in the panel. A "↻" prefix
  // shows it is tappable. Applies inside the wrapper iframe too.
  // The panel button also shows the current viewpoint, club-activity
  // style: "視点を切り替える（現在：全体三人称）". The name is derived
  // from the label text, so no per-simulator change is needed; the
  // wrapper translator then translates the composed Japanese string
  // with the existing dictionary entries.
  function setupViewLabel() {
    var label = document.getElementById('view-label');
    if (!label || label.dataset.taikakusaViewTap) return;
    // Some simulators (duet/quartet) manage the label themselves:
    // their markup already carries the "↻" prefix and an inline
    // onclick="switchView()", and they keep the panel button text in
    // sync on their own. Adding our icon and pointerup handler on
    // top doubled the arrow ("↻ ↻ …") and advanced the viewpoint
    // twice per tap, so leave those labels entirely alone.
    if (label.getAttribute('onclick')) return;
    var btn = document.querySelector('button[onclick*="switchView"]');
    if (!btn && typeof window.switchView !== 'function') return;
    var syncButton = function () {
      if (!btn) return;
      var text = label.textContent.replace(/↻/g, '').trim();
      if (!text) return;
      // Inside the translation wrapper the label is translated after
      // we compose the Japanese button text; that mutation must not
      // overwrite the button with the translated name. Kanji alone is
      // not proof of Japanese (zh label "第三人称视角"), so only
      // compose from known Japanese label shapes: kana-bearing text,
      // "〜の視点", or a trailing 三人称/一人称.
      var japanese = /[぀-ヿ]/.test(text) ||
        /の視点$/.test(text) ||
        /(^|\s)(全体)?(三人称|一人称)$/.test(text) ||
        text === '三人称視点';
      if (!japanese) return;
      var name = text;
      if (text === '三人称視点') name = '全体三人称';
      var m = text.match(/^(.+?)\s*の視点$/);
      if (m) name = m[1] + ' 一人称';
      var next = '🔄 視点を切り替える（現在：' + name + '）';
      if (btn.textContent !== next) btn.textContent = next;
    };
    label.dataset.taikakusaViewTap = '1';
    label.style.pointerEvents = 'auto';
    label.style.cursor = 'pointer';
    label.style.userSelect = 'none';
    label.style.webkitUserSelect = 'none';
    label.style.webkitTapHighlightColor = 'transparent';
    label.setAttribute('role', 'button');
    label.setAttribute('tabindex', '0');
    var ensureIcon = function () {
      if (label.querySelector('[data-taikakusa-view-icon]')) return;
      // The simulator's own label text already starts with the
      // arrow; never stack a second one in front of it.
      if (/^\s*↻/.test(label.textContent)) return;
      var icon = document.createElement('span');
      icon.setAttribute('data-taikakusa-view-icon', '1');
      icon.textContent = '↻ ';
      label.insertBefore(icon, label.firstChild);
    };
    ensureIcon();
    syncButton();
    new MutationObserver(function () {
      ensureIcon();
      syncButton();
    }).observe(label,
      { childList: true, characterData: true, subtree: true });
    var advance = function () {
      if (btn) btn.click();
      else window.switchView();
    };
    var startX = 0, startY = 0, startT = 0, tracking = false;
    label.addEventListener('pointerdown', function (e) {
      tracking = true;
      startX = e.clientX; startY = e.clientY; startT = Date.now();
      e.stopPropagation();
    });
    label.addEventListener('pointerup', function (e) {
      e.stopPropagation();
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (dx * dx + dy * dy <= 100 && Date.now() - startT < 600) advance();
    });
    label.addEventListener('pointercancel', function (e) {
      tracking = false;
      e.stopPropagation();
    });
    // Keep drags starting on the label from rotating the camera.
    ['mousedown', 'touchstart', 'touchmove'].forEach(function (type) {
      label.addEventListener(type, function (e) { e.stopPropagation(); },
        { passive: true });
    });
    label.addEventListener('click', function (e) { e.stopPropagation(); });
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advance();
      }
    });
  }
  // Hub back-link label: renamed centrally so the 38 individual
  // repositories stay untouched. Inside the wrapper the composed
  // Japanese text is translated via the dictionary entry for the
  // new label.
  function setupHubLink() {
    var links = document.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].textContent.trim() === 'ツール・シミュレーター一覧') {
        links[i].textContent = '体格差シミュレーター一覧';
      }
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
    setupPanel();
    setupViewLabel();
    setupHubLink();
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
