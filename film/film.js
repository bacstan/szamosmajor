/* LightLoft nyitófilm – az oldal a filmmel indul, bármikor kihagyható.
   Beillesztés a <head>-be (az első szkriptek közé):
     <script src="/film/film.js" data-oldal="lightloft"></script>
   Álló film: ha a képernyő magasabb, mint amilyen széles (telefon); különben a fekvő jön. Csak az egyik töltődik le.
   Egy látogatónak naponta egyszer indul; MEDDIG után magától megszűnik.
   Próba: ?film=1 mindig indítja, ?film=0 sosem. Mérés: név és süti nélkül, a /api/film címre. */
(function () {
  'use strict';
  var MEDDIG = '2027-01-06T23:59:59+01:00';
  var UJRA = 18 * 3600e3;
  var MERES = 'https://lightloft.hu/api/film';

  var s = document.currentScript, w = window, d = document, h = d.documentElement;
  if (!s || w.__llFilm) return;
  w.__llFilm = 1;
  var alap = s.src.replace(/[^/]*$/, '');
  var oldal = s.getAttribute('data-oldal') || location.hostname;
  // tesztcímen a mérés is a saját címre megy
  if (/^https?:\/\/[^/]*lightloft[^/]*\.vercel\.app\//.test(alap) || /^http:\/\/(localhost|127\.)/.test(alap)) MERES = alap.replace(/film\/$/, 'api/film');

  var kapcs = (location.search.match(/[?&]film=([01])/) || [])[1];
  if (kapcs === '0') return;
  if (kapcs !== '1') {
    if (Date.now() > Date.parse(MEDDIG)) return;
    try { if (w.top !== w.self) return; } catch (e) { return; }
    try { if (Date.now() - (+localStorage.getItem('ll-film') || 0) < UJRA) return; } catch (e) {}
    var net = navigator.connection || {};
    if (net.saveData || /(^|-)2g$/.test(net.effectiveType || '')) return;
    if (w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  }

  var allo = w.innerHeight > w.innerWidth;
  var nev = alap + 'karacsony-2026-' + (allo ? 'allo' : 'fekvo');
  var BW = allo ? 1080 : 1920, BH = allo ? 1920 : 1080;   // a film mérete
  var KW = allo ? 960 : 1700, KH = allo ? 1500 : 1040;    // ennyi mindig látszik belőle (feliratok)
  var nyelv = (h.getAttribute('lang') || 'hu').slice(0, 2).toLowerCase();
  var T = { hu: ['Tovább az oldalra', 'Hang be', 'Hang ki', 'Film indítása', 'Karácsonyi film'],
    en: ['Skip to site', 'Sound on', 'Sound off', 'Play film', 'Christmas film'],
    de: ['Zur Website', 'Ton an', 'Ton aus', 'Film starten', 'Weihnachtsfilm'],
    ru: ['Перейти на сайт', 'Включить звук', 'Выключить звук', 'Смотреть', 'Рождественский фильм'],
    zh: ['进入网站', '打开声音', '关闭声音', '播放影片', '圣诞影片'] }[nyelv] || null;
  if (!T) T = ['Skip to site', 'Sound on', 'Sound off', 'Play film', 'Christmas film'];

  // azonnali takarás: az oldal ne villanjon fel a film előtt
  var css = d.createElement('style');
  css.textContent =
    'html[data-ll-film]{overflow:hidden!important;background:#070b14!important}' +
    'html[data-ll-film]::before{content:"";position:fixed;inset:0;z-index:2147483645;background:#070b14}' +
    '#ll-film{all:initial;position:fixed;inset:0;z-index:2147483646;outline:none!important;background:#070b14;overflow:hidden;opacity:1;transition:opacity .8s ease;touch-action:none;color-scheme:dark}' +
    '#ll-film.ki{opacity:0;pointer-events:none}' +
    '#ll-film canvas{position:absolute;left:-6%;top:-6%;width:112%;height:112%;filter:blur(38px) brightness(.62)}' +
    '#ll-film video{position:absolute;max-width:none;display:block;border:0;background:transparent;object-fit:fill}' +
    '#ll-film button{all:unset;box-sizing:border-box;position:absolute;display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 18px;border-radius:4px;' +
    'font:400 15px/1.2 Jost,"Helvetica Neue",Arial,sans-serif;letter-spacing:.02em;color:#ede7dc;background:rgba(7,11,20,.55);border:1px solid rgba(237,231,220,.35);' +
    '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:background .25s,border-color .25s}' +
    '#ll-film button:focus-visible{outline:2px solid #ef7859;outline-offset:3px}' +
    '@media(hover:hover){#ll-film button:hover{background:#ef7859;border-color:#ef7859;color:#fff}}' +
    '#ll-film svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '#ll-film .tovabb{top:calc(16px + env(safe-area-inset-top,0px));right:calc(16px + env(safe-area-inset-right,0px))}' +
    '#ll-film .hang{top:calc(16px + env(safe-area-inset-top,0px));left:calc(16px + env(safe-area-inset-left,0px))}' +
    '#ll-film .indit{top:50%;left:50%;transform:translate(-50%,-50%);min-height:56px;padding:0 28px;font-size:17px}' +
    '#ll-film [hidden]{display:none}' +
    '#ll-film .csik{position:absolute;left:0;bottom:0;height:2px;width:100%;background:#ef7859;transform:scaleX(0);transform-origin:0 0}' +
    '@media(prefers-reduced-motion:reduce){#ll-film{transition:none}}';
  (d.head || h).appendChild(css);
  h.setAttribute('data-ll-film', '');

  var id = '', c = 'abcdef0123456789', i;
  for (i = 0; i < 24; i++) id += c[Math.random() * 16 | 0];
  var doboz, film, hatter, elindult = 0, vege = 0, hangos = 0, utolso = 0, orzo, festo, elozoFokusz;

  function kuld(mi) {
    var t = JSON.stringify({ id: id, mi: mi, oldal: oldal, cim: location.hostname, lap: location.pathname.slice(0, 120), mp: Math.round(utolso * 10) / 10,
      eszkoz: matchMedia('(pointer: coarse)').matches ? 'telefon' : 'gep', forma: allo ? 'allo' : 'fekvo', hang: hangos, nyelv: nyelv });
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(MERES, t))) fetch(MERES, { method: 'POST', body: t, keepalive: true, mode: 'no-cors' }); } catch (e) {}
    try { (w.dataLayer = w.dataLayer || []).push({ event: 'll_film_' + mi, ll_film_mp: Math.round(utolso) }); } catch (e) {}
  }

  function meretez() {
    if (!film) return;
    var W = doboz.clientWidth || w.innerWidth, H = doboz.clientHeight || w.innerHeight;
    var k = Math.min(Math.max(W / BW, H / BH), W / KW, H / KH);   // kitölt, de a feliratból nem vág le
    var vw = Math.ceil(BW * k), vh = Math.ceil(BH * k);
    film.style.width = vw + 'px'; film.style.height = vh + 'px';
    film.style.left = Math.round((W - vw) / 2) + 'px'; film.style.top = Math.round((H - vh) / 2) + 'px';
    var ox = vw < W - 1, oy = vh < H - 1;   // ahol nem ér ki a képernyő széléig, ott lágyan elhalványul
    var m = ox ? 'linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)' : oy ? 'linear-gradient(180deg,transparent,#000 6%,#000 94%,transparent)' : 'none';
    film.style.webkitMaskImage = m; film.style.maskImage = m;
    hatter.style.display = ox || oy ? 'block' : 'none';
  }

  function fest() {   // a film elmosott mása tölti ki a szélső sávokat, ha a képernyő aránya eltér
    if (hatter.style.display === 'none' || film.readyState < 2) return;
    try { hatter.getContext('2d').drawImage(film, 0, 0, hatter.width, hatter.height); } catch (e) {}
  }

  function zar(mi) {
    if (vege) return;
    vege = 1; clearInterval(orzo); clearInterval(festo);
    try { localStorage.setItem('ll-film', Date.now()); } catch (e) {}
    kuld(mi);
    h.removeAttribute('data-ll-film');
    w.removeEventListener('resize', meretez); d.removeEventListener('keydown', bill, true);
    try { w.dispatchEvent(new Event('ll-film-vege')); } catch (e) {}   // az oldal ekkor indíthatja a saját nyitányát
    if (!doboz) return;
    doboz.className = 'ki';
    var n = 0, e0 = film.volume, le = setInterval(function () { n += 1; try { film.volume = Math.max(0, e0 * (1 - n / 14)); } catch (e) {} if (n >= 14) clearInterval(le); }, 50);
    setTimeout(function () { try { film.pause(); film.removeAttribute('src'); film.load(); } catch (e) {} if (doboz.parentNode) doboz.parentNode.removeChild(doboz); }, 900);
    try { if (elozoFokusz && elozoFokusz.focus) elozoFokusz.focus({ preventScroll: true }); } catch (e) {}
  }
  function bill(e) {
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); zar('kihagyta'); }
    else if (e.key === 'Tab') {   // a fókusz a film gombjai között marad
      var g = [].filter.call(doboz.querySelectorAll('button'), function (b) { return !b.hidden; }), k = g.indexOf(d.activeElement);
      e.preventDefault(); g[(k + (e.shiftKey ? -1 : 1) + g.length) % g.length].focus();
    }
  }
  function gomb(osztaly, rajz, szoveg) {
    var b = d.createElement('button'); b.type = 'button'; b.className = osztaly;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + rajz + '</svg><span></span>'; b.lastChild.textContent = szoveg; doboz.appendChild(b); return b;
  }
  var HANG = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>', KI = HANG + '<path d="M16 9.5l5 5M21 9.5l-5 5"/>', BE = HANG + '<path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>';

  function epit() {
    if (doboz || vege) return;
    doboz = d.createElement('div'); doboz.id = 'll-film';
    doboz.setAttribute('role', 'dialog'); doboz.setAttribute('aria-modal', 'true'); doboz.setAttribute('aria-label', T[4]); doboz.tabIndex = -1;
    film = d.createElement('video');
    film.muted = true; film.defaultMuted = true; film.playsInline = true; film.autoplay = true; film.preload = 'auto';
    film.setAttribute('muted', ''); film.setAttribute('playsinline', ''); film.setAttribute('webkit-playsinline', ''); film.setAttribute('disablepictureinpicture', '');
    film.poster = nev + '.jpg'; film.src = nev + '.mp4';
    hatter = d.createElement('canvas'); hatter.width = allo ? 27 : 48; hatter.height = allo ? 48 : 27;
    doboz.appendChild(hatter); doboz.appendChild(film);
    var hang = gomb('hang', KI, T[1]), tov = gomb('tovabb', '<path d="M5 12h14M13 6l6 6-6 6"/>', T[0]), ind = gomb('indit', '<path d="M7 5l12 7-12 7z"/>', T[3]);
    ind.hidden = true;
    var csik = d.createElement('div'); csik.className = 'csik'; doboz.appendChild(csik);
    (d.querySelector('script[src*="/_next/"]') ? h : d.body).appendChild(doboz);   // React-oldalon a body-n kívülre, hogy ne zavarja
    meretez(); w.addEventListener('resize', meretez); d.addEventListener('keydown', bill, true);
    elozoFokusz = d.activeElement; try { doboz.focus({ preventScroll: true }); } catch (e) {}

    tov.onclick = function () { zar('kihagyta'); };
    hang.onclick = function () {
      film.muted = !film.muted; if (!film.muted) { film.volume = 1; hangos = 1; if (film.paused) film.play(); }
      hang.firstChild.innerHTML = film.muted ? KI : BE; hang.lastChild.textContent = film.muted ? T[1] : T[2];
    };
    ind.onclick = function () { ind.hidden = true; film.play().catch(function () {}); };
    film.addEventListener('playing', function () {
      ind.hidden = true;
      if (!elindult) { elindult = Date.now(); try { localStorage.setItem('ll-film', Date.now()); } catch (e) {} kuld('indult'); }
    });
    film.addEventListener('timeupdate', function () {
      if (vege) return;
      utolso = Math.max(utolso, film.currentTime);
      if (film.duration) { csik.style.transform = 'scaleX(' + film.currentTime / film.duration + ')'; if (film.currentTime > film.duration - .9) zar('vegignezte'); }
    });
    film.addEventListener('ended', function () { zar('vegignezte'); });
    film.addEventListener('error', function () { zar('hiba'); });
    var p = film.play();
    if (p && p.catch) p.catch(function (e) { if (!vege && e && e.name === 'NotAllowedError') ind.hidden = false; });

    // ha lassú a net, nem váratjuk a látogatót
    festo = setInterval(fest, 90);
    var kezdet = Date.now(), all = 0, elozo = -1;
    orzo = setInterval(function () {
      if (d.hidden) { kezdet += 500; return; }
      if (!elindult) { if (ind.hidden && Date.now() - kezdet > 7000) zar('lassu'); return; }
      if (!film.paused && film.currentTime === elozo) { all += 500; if (all > 8000) zar('lassu'); } else all = 0;
      elozo = film.currentTime;
    }, 500);
  }

  if (d.body) epit(); else d.addEventListener('DOMContentLoaded', epit);
  d.addEventListener('visibilitychange', function () { if (d.hidden && elindult && !vege) kuld('elment'); });
  w.addEventListener('pageshow', function (e) { if (e.persisted && !vege && doboz) film.play().catch(function () {}); });
})();
