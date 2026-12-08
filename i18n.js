/* Taikakusa simulator wrapper i18n.
   /simulator/?lang=en&target=hug-simulator
   Loads the existing simulator in a full-screen same-origin iframe and
   translates its UI in place. Existing simulator URLs are unchanged;
   without a valid lang the simulator is shown in original Japanese. */
(function () {
  'use strict';
  var LANGS = ['en','ko','zh-cn','zh-tw','id','vi','th','es','pt','de','fr','it','sv','no','da','fi','pl','ru','tr'];
  var params = new URLSearchParams(window.location.search);
  // Language priority: explicit ?lang= > saved manual choice >
  // browser language (navigator.languages) > English fallback.
  function matchBrowserLang() {
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < langs.length; i++) {
      var tag = (langs[i] || '').toLowerCase();
      if (tag.indexOf('zh-hant') === 0 || tag === 'zh-tw' || tag === 'zh-hk' || tag === 'zh-mo') return 'zh-tw';
      if (tag.indexOf('zh') === 0) return 'zh-cn';
      var base = tag.split('-')[0];
      if (base === 'ja') return 'ja';
      if (LANGS.indexOf(base) !== -1) return base;
    }
    return 'en'; // unsupported browser language: English is the widest fallback
  }
  var explicit = (params.get('lang') || '').toLowerCase();
  var lang;
  if (explicit === 'ja' || LANGS.indexOf(explicit) !== -1) {
    lang = explicit;
    try { localStorage.setItem('taikakusa-lang', lang); } catch (e) {}
  } else {
    var saved = null;
    try { saved = localStorage.getItem('taikakusa-lang'); } catch (e) {}
    lang = (saved === 'ja' || LANGS.indexOf(saved) !== -1) ? saved : matchBrowserLang();
  }
  var select = document.getElementById('lang-select');
  if (select) {
    select.value = lang;
    select.addEventListener('change', function () {
      try { localStorage.setItem('taikakusa-lang', select.value); } catch (e) {}
      var u = new URL(window.location.href);
      u.searchParams.set('lang', select.value);
      window.location.href = u.toString();
    });
  }
  var target = params.get('target') || '';
  var frame = document.getElementById('sim-frame');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(target)) {
    window.location.replace('/my-site-hub/');
    return;
  }
  var dict = null;
  var keysByLen = [];

  function translateText(s) {
    if (!dict || !s || !/[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) return s;
    var trimmed = s.trim();
    if (Object.prototype.hasOwnProperty.call(dict, trimmed)) {
      return s.replace(trimmed, dict[trimmed]);
    }
    var m = s.match(/^(\s*)(.+?)\s*の視点(\s*)$/);
    if (m && dict['の視点']) return m[1] + m[2] + dict['の視点'] + m[3];
    var out = s;
    for (var i = 0; i < keysByLen.length; i++) {
      var k = keysByLen[i];
      if (out.indexOf(k) !== -1) out = out.split(k).join(dict[k]);
    }
    return out;
  }

  function fixLink(a) {
    var href = a.getAttribute('href') || '';
    if (/\/my-site-hub\/?$/.test(href)) {
      a.setAttribute('href', LANGS.indexOf(lang) !== -1 ? '/' + lang + '/' : '/my-site-hub/');
      a.setAttribute('target', '_top');
    } else if (/^https?:\/\//.test(href) && href.indexOf(window.location.origin) !== 0) {
      if (!a.getAttribute('target')) a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  }

  function translateRoot(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      var t = translateText(root.nodeValue);
      if (t !== root.nodeValue) root.nodeValue = t;
      return;
    }
    if (root.nodeType !== 1) return;
    // Keep language names in the selector in their native form.
    if (root.id === 'taikakusa-lang-select' ||
        (root.closest && root.closest('#taikakusa-lang-select'))) return;
    var doc = root.ownerDocument;
    var walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'TEXTAREA' ||
            n.id === 'taikakusa-lang-select')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var pending = [root];
    var n;
    while ((n = walker.nextNode())) pending.push(n);
    pending.forEach(function (p) {
      if (p.nodeType === 3) {
        var t2 = translateText(p.nodeValue);
        if (t2 !== p.nodeValue) p.nodeValue = t2;
      } else if (p.nodeType === 1) {
        ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attr) {
          var v = p.getAttribute && p.getAttribute(attr);
          if (v) {
            var t3 = translateText(v);
            if (t3 !== v) p.setAttribute(attr, t3);
          }
        });
        if (p.tagName === 'A') fixLink(p);
      }
    });
  }

  function applyToFrame() {
    var win = frame.contentWindow;
    var doc = frame.contentDocument;
    if (!win || !doc || !doc.body) return;
    // Normal UI is the in-page selector beside the description
    // (lang-button.js). Only if a simulator lacks it, fall back to
    // the wrapper's fixed selector.
    if (select) {
      select.style.display =
        doc.getElementById('taikakusa-lang-select') ? 'none' : 'block';
    }
    if (dict) {
      doc.documentElement.lang = lang;
      if (!doc.getElementById('i18n-style')) {
        var st = doc.createElement('style');
        st.id = 'i18n-style';
        st.textContent = '.app-title{font-size:clamp(14px,4.2vw,20px)!important;overflow-wrap:anywhere;min-width:0}' +
          '.panel-header>*{min-width:0;flex-shrink:1}' +
          'button,label,select{overflow-wrap:anywhere}';
        doc.head.appendChild(st);
      }
      if (doc.title) {
        doc.title = translateText(doc.title);
        document.title = doc.title;
      }
      translateRoot(doc.body);
    } else if (doc.title) {
      document.title = doc.title;
    }
    // Share: keep language by pointing the shared URL at this wrapper,
    // and translate the share text.
    try {
      if (!win.__i18nOpenWrapped) {
        win.__i18nOpenWrapped = true;
        var origOpen = win.open.bind(win);
        win.open = function (url) {
          try {
            if (typeof url === 'string' && /twitter\.com\/intent\/tweet|x\.com\/intent/.test(url)) {
              var u = new URL(url);
              var text = u.searchParams.get('text');
              if (text) {
                // Protect hashtags from translation (keep Japanese tags).
                var tags = [];
                var protectedText = text.replace(/#[^\s#]+/g, function (m) {
                  tags.push(m);
                  return '\u0001' + (tags.length - 1) + '\u0002';
                });
                var translated = translateText(protectedText).replace(
                  /\u0001(\d+)\u0002/g,
                  function (_m, i) { return tags[Number(i)]; }
                );
                // Keep the Japanese simulator hashtag (collects posts);
                // add one shared English tag for non-Japanese display.
                if (LANGS.indexOf(lang) !== -1 && translated.indexOf('#HeightDifference') === -1) {
                  translated += (translated.endsWith('\n') ? '' : '\n') + '#HeightDifference';
                }
                u.searchParams.set('text', translated);
              }
              u.searchParams.set('url', window.location.href);
              arguments[0] = u.toString();
            }
          } catch (e) { /* keep original */ }
          return origOpen.apply(null, arguments);
        };
      }
    } catch (e) { /* non-fatal */ }
    if (dict && doc.body && !doc.body.__i18nObserved) {
      doc.body.__i18nObserved = true;
      var scheduled = false;
      var queue = [];
      var observer = new win.MutationObserver(function (mutations) {
        queue.push.apply(queue, mutations);
        if (scheduled) return;
        scheduled = true;
        win.requestAnimationFrame(function () {
          scheduled = false;
          var ms = queue;
          queue = [];
          ms.forEach(function (mu) {
            if (mu.type === 'characterData') translateRoot(mu.target);
            if (mu.addedNodes) mu.addedNodes.forEach(function (nd) { translateRoot(nd); });
          });
          if (doc.title) document.title = translateText(doc.title);
        });
      });
      observer.observe(doc.body, { childList: true, subtree: true, characterData: true });
    }
  }

  frame.addEventListener('load', applyToFrame);

  function loadSimulator() {
    try {
      frame.contentWindow.location.replace('/' + target + '/');
    } catch (e) {
      frame.src = '/' + target + '/';
    }
  }

  if (LANGS.indexOf(lang) === -1) {
    loadSimulator();
    return;
  }
  document.documentElement.lang = lang;
  var s = document.createElement('script');
  s.src = '/i18n/' + lang + '.js';
  s.onload = function () {
    dict = window.__TAIKAKUSA_I18N__ || null;
    if (dict) {
      keysByLen = Object.keys(dict)
        .filter(function (k) { return k.length >= 2; })
        .sort(function (a, b) { return b.length - a.length; });
    }
    loadSimulator();
  };
  s.onerror = function () { loadSimulator(); };
  document.head.appendChild(s);
})();
