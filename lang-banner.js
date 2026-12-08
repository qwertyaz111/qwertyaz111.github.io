/* Small language guide for non-Japanese browsers on the root entrance
   and the Japanese hub. No redirect; Japanese browsers see nothing. */
(function () {
  'use strict';
  var LABELS = {en:'English',ko:'한국어','zh-cn':'简体中文','zh-tw':'繁體中文',es:'Español',id:'Bahasa Indonesia',vi:'Tiếng Việt',pt:'Português',de:'Deutsch',fr:'Français',it:'Italiano',ru:'Русский',pl:'Polski',tr:'Türkçe',th:'ไทย',sv:'Svenska',no:'Norsk',da:'Dansk',fi:'Suomi'};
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
