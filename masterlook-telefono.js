/* MASTERLOOK · teléfonos internacionales (8-dic-2026). Selector de país (bandera + prefijo) para la página y el panel. Sin servicios externos.
 * Guarda en formato internacional E.164 (+<código><número>). Chile por defecto. Nunca antepone +56 a un número de otro país ni repite el prefijo.
 * Un número ya guardado que no se edita se conserva tal cual (no se reescriben datos). */
(function (global) {
  'use strict';
  // ISO-3166 + código de marcación. Los nombres salen del navegador en español.
  var TABLA = ('CL56 AD376 AE971 AF93 AG1268 AI1264 AL355 AM374 AO244 AR54 AS1684 AT43 AU61 AW297 AZ994 BA387 BB1246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BM1441 ' +
    'BN673 BO591 BQ599 BR55 BS1242 BT975 BW267 BY375 BZ501 CA1 CD243 CF236 CG242 CH41 CI225 CK682 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CY357 CZ420 DE49 DJ253 DK45 DM1767 DO1809 DZ213 ' +
    'EC593 EE372 EG20 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1473 GE995 GF594 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1671 GW245 GY592 ' +
    'HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IN91 IQ964 IR98 IS354 IT39 JM1876 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1869 KP850 KR82 KW965 KY1345 KZ7 ' +
    'LA856 LB961 LC1758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1670 MQ596 MR222 MS1664 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 ' +
    'NA264 NC687 NE227 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1787 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 ' +
    'SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1721 SY963 SZ268 TC1649 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TT1868 TV688 TW886 TZ255 ' +
    'UA380 UG256 US1 UY598 UZ998 VA379 VC1784 VE58 VG1284 VI1340 VN84 VU678 WF681 WS685 YE967 YT262 ZA27 ZM260 ZW263').split(' ');
  // Prefijos de área del plan norteamericano (+1…): se muestran como +1; el área es parte del número.
  var PAISES = TABLA.map(function (x) { var iso = x.slice(0, 2); var c = x.slice(2); if (c.length === 4 && c.charAt(0) === '1') c = '1'; return { iso: iso, cod: c }; });
  var POR_ISO = {}; PAISES.forEach(function (p) { POR_ISO[p.iso] = p; });
  var PRINCIPAL = { '1': 'US', '7': 'RU', '39': 'IT', '44': 'GB', '47': 'NO', '262': 'RE', '590': 'GP', '599': 'CW' };
  var LARGOS = { CL: [9, 9], PE: [9, 9], CO: [10, 10], VE: [10, 10], AR: [10, 11], BR: [10, 11], US: [10, 10], CA: [10, 10], ES: [9, 9], MX: [10, 11], EC: [8, 9], BO: [8, 8], UY: [8, 9], PY: [9, 9] };
  var largo = function (iso) { return LARGOS[iso] || [6, 14]; };
  var nombres = null;
  try { nombres = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) { nombres = null; }
  var nombreDe = function (iso) { try { return (nombres && nombres.of(iso)) || iso; } catch (e) { return iso; } };
  var bandera = function (iso) { return String.fromCodePoint(127397 + iso.charCodeAt(0), 127397 + iso.charCodeAt(1)); };

  function isoDeCodigo(d, isoActual) {
    for (var n = 3; n >= 1; n--) {
      var c = d.slice(0, n);
      if (isoActual && POR_ISO[isoActual].cod === c) return isoActual;
      if (PRINCIPAL[c]) return PRINCIPAL[c];
      for (var i = 0; i < PAISES.length; i++) if (PAISES[i].cod === c) return PAISES[i].iso;
    }
    return null;
  }

  /** Analiza lo escrito o pegado. -> { iso, nacional, e164, valido } */
  function analizar(texto, isoActual) {
    var iso = POR_ISO[isoActual] ? isoActual : 'CL';
    var t = String(texto == null ? '' : texto).trim();
    var limpio = t.replace(/[^\d+]/g, '');
    var explicito = limpio.charAt(0) === '+' || limpio.indexOf('00') === 0;
    var d = limpio.replace(/^\+|^00/, '').replace(/\+/g, '');
    var nac = d;
    if (explicito) {
      var det = isoDeCodigo(d, iso);
      if (!det) return { iso: iso, nacional: d, e164: '', valido: false };
      iso = det; nac = d.slice(POR_ISO[iso].cod.length);
    }
    var cod = POR_ISO[iso].cod; var l = largo(iso);
    // el mismo prefijo repetido («56 56 9…» o «569…» con Chile ya elegido): se quita una vez, solo si así el número calza
    var sinRepetir = nac; while (sinRepetir.length > l[1] && sinRepetir.indexOf(cod) === 0) sinRepetir = sinRepetir.slice(cod.length);
    if (sinRepetir !== nac && sinRepetir.length >= l[0] && sinRepetir.length <= l[1]) nac = sinRepetir;
    // número internacional completo pegado sin «+» (p. ej. «51 955 551 234»): solo si no puede ser del país elegido y calza exacto con otro
    else if (!explicito && nac.length >= 11 && nac.length > l[1]) {
      var otro = isoDeCodigo(nac, null);
      if (otro && LARGOS[otro]) { var r = nac.slice(POR_ISO[otro].cod.length); if (r.length >= LARGOS[otro][0] && r.length <= LARGOS[otro][1]) { iso = otro; nac = r; cod = POR_ISO[iso].cod; l = largo(iso); } }
    }
    if (iso !== 'IT') nac = nac.replace(/^0+/, '');   // cero de larga distancia nacional
    var valido = nac.length >= l[0] && nac.length <= l[1] && (cod + nac).length >= 8 && (cod + nac).length <= 15;
    return { iso: iso, nacional: nac, e164: valido ? '+' + cod + nac : '', valido: valido };
  }

  /** Dígitos para abrir un chat de WhatsApp desde un número YA guardado (cualquier formato histórico). */
  function paraWhatsApp(guardado) {
    var t = String(guardado == null ? '' : guardado).trim();
    var d = t.replace(/\D/g, '');
    if (!d) return '';
    if (t.charAt(0) === '+' || d.indexOf('00') === 0) return d.replace(/^00/, '').replace(/^(5[1-8]|59\d)0+(?=\d)/, '$1');
    if (d.length === 10 && d.indexOf('09') === 0) d = d.slice(1);
    if (d.length === 9 && d.charAt(0) === '9') return '56' + d;   // celular chileno sin código
    return d;                                                     // con código de país ya incluido
  }

  var estiloPuesto = false;
  function ponerEstilo() {
    if (estiloPuesto) return; estiloPuesto = true;
    var s = document.createElement('style');
    s.textContent = '.mltel-pais{position:relative;display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;white-space:nowrap;font:inherit;font-size:.9rem;line-height:1;cursor:pointer;color:inherit;}' +
      '.mltel-pais select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:16px;border:0;margin:0;padding:0;}' +
      '.mltel-pais:focus-within{outline:2px solid currentColor;outline-offset:2px;border-radius:6px;}' +
      '.mltel-flecha{opacity:.5;font-size:.7em;}' +
      '.mltel-enlinea{padding:0 10px 0 0;border-right:1px solid var(--border-strong,#d6d6d6);align-self:stretch;}' +
      '.mltel-fila{display:flex;gap:8px;align-items:stretch;margin:0 0 16px;}' +
      '.mltel-fila>input{flex:1;min-width:0;margin:0 !important;}' +
      '.mltel-caja{padding:0 12px;border:1px solid var(--border-strong,#c2cad5);border-radius:var(--radius-sm,8px);background:var(--panel,#fff);color:var(--text-hi,#101827);min-height:40px;}';
    document.head.appendChild(s);
  }

  function pintar(input) {
    var p = POR_ISO[input.dataset.iso || 'CL'];
    if (input._mlVista) input._mlVista.textContent = bandera(p.iso) + ' +' + p.cod;
    if (input._mlSel) input._mlSel.value = p.iso;
  }
  function acomodar(input) {
    if (!input.value.trim() || input.value === input.dataset.mostrado) return;
    var r = analizar(input.value, input.dataset.iso);
    input.dataset.iso = r.iso;
    if (r.valido) input.value = r.nacional;
    pintar(input);
  }

  /** Pone el selector de país junto a un campo de teléfono. `enLinea`: dentro de una caja que ya tiene borde. */
  function montar(input, opciones) {
    if (!input || input._mlVista) return;
    ponerEstilo();
    var o = opciones || {};
    var caja = document.createElement('span');
    caja.className = 'mltel-pais ' + (o.enLinea ? 'mltel-enlinea' : 'mltel-caja');
    var vista = document.createElement('span'); var flecha = document.createElement('span');
    flecha.className = 'mltel-flecha'; flecha.textContent = '▾';
    var sel = document.createElement('select'); sel.setAttribute('aria-label', 'País del teléfono');
    var orden = PAISES.slice().sort(function (a, b) { if (a.iso === 'CL') return -1; if (b.iso === 'CL') return 1; return nombreDe(a.iso).localeCompare(nombreDe(b.iso), 'es'); });
    orden.forEach(function (p) { var op = document.createElement('option'); op.value = p.iso; op.textContent = bandera(p.iso) + ' ' + nombreDe(p.iso) + ' +' + p.cod; sel.appendChild(op); });
    caja.appendChild(vista); caja.appendChild(flecha); caja.appendChild(sel);
    if (o.enLinea) input.parentNode.insertBefore(caja, input);
    else { var fila = document.createElement('div'); fila.className = 'mltel-fila'; input.parentNode.insertBefore(fila, input); fila.appendChild(caja); fila.appendChild(input); }
    input._mlVista = vista; input._mlSel = sel;
    input.dataset.iso = input.dataset.iso || 'CL';
    input.setAttribute('inputmode', 'tel'); input.setAttribute('autocomplete', 'tel'); input.removeAttribute('maxlength');
    input.placeholder = o.placeholder || 'Teléfono';
    sel.addEventListener('change', function () { input.dataset.iso = sel.value; delete input.dataset.mostrado; delete input.dataset.original; pintar(input); input.dispatchEvent(new Event('input', { bubbles: true })); });
    input.addEventListener('input', function (e) {
      var t = input.value.trim();
      var pegado = e && (e.inputType === 'insertFromPaste' || e.inputType === 'insertReplacementText');
      if (pegado) { acomodar(input); return; }
      if (t.charAt(0) === '+' || t.indexOf('00') === 0) { var r = analizar(t, input.dataset.iso); input.dataset.iso = r.iso; pintar(input); }
    });
    input.addEventListener('change', function () { acomodar(input); });
    input.addEventListener('blur', function () { acomodar(input); });
    pintar(input);
  }

  /** Muestra un número ya guardado. Si no se edita, `valor()` devuelve exactamente el texto original. */
  function poner(input, guardado) {
    if (!input) return;
    var g = String(guardado == null ? '' : guardado).trim();
    var chile = /^(\+?56)?0?9\d{8}$/.test(g.replace(/[\s().-]/g, ''));
    var r = (g.charAt(0) === '+' || g.indexOf('00') === 0 || chile) ? analizar(chile ? g.replace(/\D/g, '').slice(-9) : g, 'CL') : null;
    input.dataset.iso = r ? r.iso : 'CL';
    input.value = r && r.valido ? r.nacional : g;
    input.dataset.original = g; input.dataset.mostrado = input.value;
    pintar(input);
  }
  function limpiar(input) { if (!input) return; input.value = ''; input.dataset.iso = 'CL'; delete input.dataset.original; delete input.dataset.mostrado; pintar(input); }
  var sinCambios = function (input) { return input.dataset.mostrado !== undefined && input.value === input.dataset.mostrado; };
  /** Valor a guardar: '' si está vacío; el original si no se tocó; E.164 si es válido; si no, lo escrito. */
  function valor(input) {
    if (!input || !input.value.trim()) return '';
    if (sinCambios(input)) return input.dataset.original;
    var r = analizar(input.value, input.dataset.iso);
    return r.valido ? r.e164 : input.value.trim();
  }
  function valido(input) { return !!input && (sinCambios(input) || analizar(input.value, input.dataset.iso).valido); }
  var MENSAJE = 'Revisa el número de teléfono (país y cantidad de dígitos).';

  global.MLTel = { PAISES: PAISES, analizar: analizar, paraWhatsApp: paraWhatsApp, montar: montar, poner: poner, limpiar: limpiar, valor: valor, valido: valido, bandera: bandera, MENSAJE: MENSAJE };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.MLTel;
})(typeof window !== 'undefined' ? window : globalThis);
