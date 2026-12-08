/* Language selector for direct simulator pages.
   Loaded by each wholesome simulator with one script tag. Choosing a
   non-Japanese language opens the same simulator through the wrapper.
   Inside the wrapper iframe this does nothing (the wrapper has its own). */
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
    // On narrow screens the settings panel spans the full width, so move
    // it below the language selector instead of overlapping its header.
    var style = document.createElement('style');
    style.textContent = '@media (max-width:640px){' +
      '#ui-panel{top:56px !important;max-height:calc(100dvh - 66px) !important}' +
      '}';
    document.head.appendChild(style);
    var select = document.createElement('select');
    select.id = 'taikakusa-lang-select';
    select.setAttribute('aria-label', 'Language');
    select.style.cssText = 'position:fixed;top:8px;right:8px;z-index:9999;' +
      'font-size:13px;padding:6px 8px;min-height:36px;border-radius:999px;' +
      'border:1.5px solid rgba(255,204,51,.7);background:rgba(255,255,255,.88);' +
      'color:#5c4b3a;max-width:38vw;box-shadow:0 2px 8px rgba(0,0,0,.12)';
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
    document.body.appendChild(select);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
