/* Language carry-over for the entrance page and the hub pages
   (Japanese hub + the 19 language hubs), plus the small language
   guide banner for non-Japanese browsers on the Japanese hub.
   Once a language is chosen anywhere it is kept in localStorage
   ('taikakusa-lang') and carried everywhere, like the saved
   name/height: the Japanese hub forwards to the chosen language's
   hub, the entrance button opens that hub, and arriving at a
   language hub records that language. Choosing Japanese saves
   'ja' and everything stays Japanese. No saved choice: every
   page behaves as before (the banner only suggests, no redirect).
   Simulator pages carry the language via simulator/lang-button.js;
   the back link inside the translation wrapper already points at
   the chosen language's hub (i18n.js). */
(function () {
  'use strict';
  var LABELS = {en:'English',ko:'한국어','zh-cn':'简体中文','zh-tw':'繁體中文',es:'Español',id:'Bahasa Indonesia',vi:'Tiếng Việt',pt:'Português',de:'Deutsch',fr:'Français',it:'Italiano',ru:'Русский',pl:'Polski',tr:'Türkçe',th:'ไทย',sv:'Svenska',no:'Norsk',da:'Dansk',fi:'Suomi'};
  var path = window.location.pathname;
  var saved = null;
  try { saved = localStorage.getItem('taikakusa-lang'); } catch (e) {}
  if (saved !== 'ja' && !LABELS[saved]) saved = null;

  function codeOf(value) {
    var m = String(value || '').match(/\/(my-site-hub|en|ko|zh-cn|zh-tw|id|vi|th|es|pt|de|fr|it|sv|no|da|fi|pl|ru|tr)\/?$/);
    if (!m) return null;
    return m[1] === 'my-site-hub' ? 'ja' : m[1];
  }
  // Hub/entrance language dropdowns navigate via an inline onchange;
  // record the choice in the capture phase, before that navigation.
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'SELECT') return;
    if (!t.closest || !t.closest('.lang-nav,.lang-select-wrap')) return;
    var code = codeOf(t.value);
    if (code) {
      try { localStorage.setItem('taikakusa-lang', code); } catch (err) {}
    }
  }, true);

  var hubLang = path.match(/^\/(en|ko|zh-cn|zh-tw|id|vi|th|es|pt|de|fr|it|sv|no|da|fi|pl|ru|tr)\/?$/);
  if (hubLang) {
    // Arriving at a language hub (dropdown, back link, search) is
    // that language being in use; keep it for everything after.
    try { localStorage.setItem('taikakusa-lang', hubLang[1]); } catch (e) {}
    return;
  }
  if (/^\/my-site-hub\/?$/.test(path)) {
    if (saved && saved !== 'ja') {
      window.location.replace('/' + saved + '/');
      return;
    }
  } else if (path === '/' || path === '/index.html') {
    // Entrance: no forced redirect (signboard role), but the button
    // and the dropdown follow the saved language.
    if (saved && saved !== 'ja') {
      var btn = document.querySelector('a.btn');
      if (btn) btn.setAttribute('href', '/' + saved + '/');
      var sel = document.querySelector('.lang-select-wrap select');
      if (sel) sel.value = '/' + saved + '/';
    }
    return;
  } else {
    return;
  }

  // Japanese hub only from here: guide banner for non-Japanese
  // browsers that have not made a language choice yet.
  if (saved) return;
  function match(tag) {
    tag = (tag || '').toLowerCase();
    if (tag.indexOf('zh-hant') === 0 || tag === 'zh-tw' || tag === 'zh-hk' || tag === 'zh-mo') return 'zh-tw';
    if (tag.indexOf('zh') === 0) return 'zh-cn';
    var base = tag.split('-')[0];
    if (base === 'ja') return 'ja';
    return LABELS[base] ? base : null;
  }
  try {
    if (localStorage.getItem('taikakusa-lang-banner-dismissed')) return;
  } catch (e) {}
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  var lang = null;
  for (var i = 0; i < langs.length; i++) {
    var m = match(langs[i]);
    if (m) { lang = m; break; }
  }
  if (!lang || lang === 'ja') return;
  function show() {
    var bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9999;display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.95);border:1.5px solid rgba(255,204,51,.8);border-radius:999px;padding:8px 10px 8px 16px;box-shadow:0 4px 16px rgba(0,0,0,.18);font-family:sans-serif';
    var a = document.createElement('a');
    a.href = '/' + lang + '/';
    a.textContent = '🌐 ' + LABELS[lang];
    a.style.cssText = 'color:#5c4b3a;font-weight:700;font-size:14px;text-decoration:none';
    var x = document.createElement('button');
    x.textContent = '×';
    x.setAttribute('aria-label', 'Close');
    x.style.cssText = 'border:0;background:none;font-size:16px;color:#8c7b6a;cursor:pointer;padding:0 4px';
    x.onclick = function () {
      try { localStorage.setItem('taikakusa-lang-banner-dismissed', '1'); } catch (e) {}
      bar.remove();
    };
    bar.appendChild(a);
    bar.appendChild(x);
    document.body.appendChild(bar);
  }
  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
