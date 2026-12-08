/* Language selector for direct simulator pages.
   Loaded by each wholesome simulator with one script tag. Choosing a
   non-Japanese language opens the same simulator through the wrapper.
   Inside the wrapper iframe this does nothing (the wrapper has its own).
   The selector sits beside the description text inside the settings
   panel (or page header), so it scrolls away with the content and
   disappears when the panel is closed. */
(function () {
  'use strict';
  if (window.top !== window.self) return;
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
    select.value = 'ja';
    select.addEventListener('change', function () {
      if (select.value === 'ja') return;
      try { localStorage.setItem('taikakusa-lang', select.value); } catch (e) {}
      window.location.href = '/simulator/?lang=' + encodeURIComponent(select.value) +
        '&target=' + encodeURIComponent(slug);
    });
    // Place the selector beside the description text. Panel simulators
    // use .app-description inside #ui-content (hidden when the panel is
    // collapsed); page-style tools use .description.
    var desc = document.querySelector('#ui-content .app-description') ||
      document.querySelector('.app-description') ||
      document.querySelector('.description');
    if (desc && desc.parentNode) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:flex-start;gap:8px';
      desc.parentNode.insertBefore(row, desc);
      desc.style.flex = '1 1 auto';
      desc.style.minWidth = '0';
      desc.style.textAlign = 'left';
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
