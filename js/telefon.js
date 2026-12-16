/* ============================================================
   Telefonszám-mező – alapszabály minden űrlapon (2026. december 16.)
   - a magyar előhívó (+36) előre ki van töltve
   - gépelés közben tördel: +36 30 123 4567 · +36 1 234 5678 · +36 22 123 456
   - a „06 30…” formát is +36-ra alakítja
   Használat: <input type="tel" data-telefon>  és  <script src="/js/telefon.js"></script>
   Ellenőrzés: window.telefonOk(ertek) → true, ha teljes a szám.
   ============================================================ */
(function () {
  var MOBIL = ['20', '21', '30', '31', '50', '70'];

  function csoport(d, meretek) {
    var ki = [], i = 0;
    for (var k = 0; k < meretek.length && i < d.length; k++) { ki.push(d.slice(i, i + meretek[k])); i += meretek[k]; }
    return ki.join(' ');
  }

  function bont(v) {
    var plusz = String(v || '').trim().charAt(0) === '+';
    var d = String(v || '').replace(/\D/g, '');
    if (!d) return { hu: true, r: '' };
    if (!plusz && d.indexOf('00') === 0) { d = d.slice(2); plusz = true; }
    if (!plusz && d.indexOf('06') === 0) d = '36' + d.slice(2);
    else if (!plusz && d.indexOf('36') !== 0) d = '36' + d;
    if (d.indexOf('36') === 0) { var r = d.slice(2); if (r.indexOf('06') === 0) r = r.slice(2); return { hu: true, r: r }; }
    return { hu: false, d: d };
  }

  function formaz(v) {
    var b = bont(v);
    if (!b.hu) return '+' + b.d.slice(0, 2) + (b.d.length > 2 ? ' ' + csoport(b.d.slice(2, 15), [3, 3, 3, 3]) : '');
    var r = b.r;
    if (!r) return '+36 ';
    if (r.charAt(0) === '1') return '+36 ' + csoport(r.slice(0, 8), [1, 3, 4]);
    if (MOBIL.indexOf(r.slice(0, 2)) >= 0) return '+36 ' + csoport(r.slice(0, 9), [2, 3, 4]);
    return '+36 ' + csoport(r.slice(0, 8), [2, 3, 3]);
  }

  window.telefonOk = function (v) {
    var b = bont(v);
    if (!b.hu) return b.d.length >= 9;
    var r = b.r;
    if (r.charAt(0) === '1') return r.length === 8;
    if (MOBIL.indexOf(r.slice(0, 2)) >= 0) return r.length === 9;
    return r.length === 8;
  };
  window.telefonUres = function (v) { var b = bont(v); return b.hu ? !b.r : !b.d; };
  window.telefonFormaz = formaz;

  function bekot(el) {
    if (el.dataset.telefonKesz) return;
    el.dataset.telefonKesz = '1';
    if (!el.getAttribute('placeholder')) el.setAttribute('placeholder', '+36 30 123 4567');
    el.setAttribute('inputmode', 'tel');
    el.setAttribute('autocomplete', 'tel');
    if (!el.value.trim()) el.value = '+36 ';
    else el.value = formaz(el.value);
    el.addEventListener('input', function () {
      var vegen = el.selectionStart === el.value.length;
      if (vegen) el.value = formaz(el.value);
    });
    el.addEventListener('focus', function () {
      if (!el.value.trim()) el.value = '+36 ';
      var n = el.value.length;
      setTimeout(function () { try { el.setSelectionRange(n, n); } catch (e) {} }, 0);
    });
    el.addEventListener('blur', function () { el.value = formaz(el.value); });
  }

  function mind() { document.querySelectorAll('input[data-telefon]').forEach(bekot); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mind); else mind();
})();
