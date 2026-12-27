/* 키바 소개 페이지의 언어.
   1) /keyva/ 로 들어오면 휴대폰·컴퓨터 언어의 페이지로 보낸다. 없는 언어는 영어.
      직접 고른 언어가 있으면 그것이 먼저다. /keyva/ja/ 처럼 언어가 정해진 주소는 그대로 둔다.
      검색 로봇(영어로 읽음)과 이 사이트 안의 링크로 온 사람은 보내지 않는다: /keyva/ 는 한국어 페이지로 검색에 나와야 한다.
   2) 언어 메뉴 순서: 방문자의 언어, 영어, 한국어, 나머지 */
(function () {
  var PATH = { ko: '', en: 'en/', ja: 'ja/', 'zh-Hant': 'zh-hant/', 'zh-Hans': 'zh-hans/', es: 'es/', 'pt-BR': 'pt-br/', fr: 'fr/' };
  var KEY = 'keyva-lang';
  function match(tag) {
    var t = (tag || '').toLowerCase(), base = t.split('-')[0];
    if (base === 'zh') return /hant|-tw|-hk|-mo/.test(t) ? 'zh-Hant' : 'zh-Hans';
    if (base === 'pt') return 'pt-BR';
    return PATH.hasOwnProperty(base) ? base : 'en';
  }
  function saved() { try { var v = localStorage.getItem(KEY); return PATH.hasOwnProperty(v) ? v : null; } catch (e) { return null; } }
  var os = match((navigator.languages && navigator.languages[0]) || navigator.language);
  var root = /^\/keyva\/(index\.html)?$/.test(location.pathname);
  var bot = /bot|crawl|spider|slurp|yeti|daum|facebookexternalhit|inspectiontool|google-|lighthouse|preview/i.test(navigator.userAgent);
  var inside = document.referrer.indexOf(location.origin + '/') === 0;
  if (root && !bot && !inside) {
    var go = saved() || os;
    if (go !== 'ko') { location.replace('/keyva/' + PATH[go] + location.search + location.hash); return; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.langs nav');
    if (!nav) return;
    ['ko', 'en', os].forEach(function (l) {
      var a = nav.querySelector('a[hreflang="' + l + '"]');
      if (a) nav.insertBefore(a, nav.firstChild);
    });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[hreflang]');
      if (a) try { localStorage.setItem(KEY, a.getAttribute('hreflang')); } catch (err) {}
    });
  });
})();
