/* Customer X Lab: consent-gated analytics + cookie banner.
   Analytics never loads until a visitor clicks Accept.
   To turn analytics on: paste your Google Analytics 4 Measurement ID below (looks like G-ABC123XYZ9).
   While it is empty, no analytics script loads and no cookie banner is shown. */
(function () {
  'use strict';
  var GA_MEASUREMENT_ID = '';

  var KEY = 'cx_consent';
  var enabled = /^G-[A-Z0-9]{6,}$/.test(GA_MEASUREMENT_ID);
  var loaded = false;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function loadGA() {
    if (!enabled || loaded) return;
    loaded = true;
    window['ga-disable-' + GA_MEASUREMENT_ID] = false;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
  }

  function clearGA() {
    window['ga-disable-' + GA_MEASUREMENT_ID] = true;
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); });
    names.forEach(function (n) {
      if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid') {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + location.hostname;
      }
    });
  }

  /* Public helper: safe to call anywhere, does nothing without consent */
  window.cxTrack = function (name, params) {
    if (loaded && window['ga-disable-' + GA_MEASUREMENT_ID] !== true) gtag('event', name, params || {});
  };

  function removeBanner() {
    var b = document.getElementById('cx-consent');
    if (b) b.parentNode.removeChild(b);
  }

  function showBanner() {
    if (document.getElementById('cx-consent')) return;
    var css = document.createElement('style');
    css.textContent =
      '#cx-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:900;max-width:560px;background:#1e1e1e;color:#f0f0f0;' +
      'border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:18px 20px;font:14px/1.6 Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)}' +
      '#cx-consent p{margin:0 0 14px;color:#d9d9d9}#cx-consent a{color:#f0f0f0;text-decoration:underline;text-underline-offset:3px}' +
      '#cx-consent .cx-row{display:flex;gap:10px;flex-wrap:wrap}' +
      '#cx-consent button{flex:1 1 120px;min-height:44px;padding:10px 18px;border-radius:8px;border:1px solid #9a9a9a;background:#272727;color:#f0f0f0;' +
      'font:600 14px DM Sans,system-ui,sans-serif;cursor:pointer}#cx-consent button:hover{border-color:#f0f0f0}' +
      '#cx-consent button:focus-visible{outline:2px solid #E49B2E;outline-offset:3px}' +
      '@media(min-width:640px){#cx-consent{right:auto;left:24px;bottom:24px}}';
    var box = document.createElement('div');
    box.id = 'cx-consent';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie consent');
    box.innerHTML =
      '<p>We use Google Analytics cookies, only if you allow them, to see how visitors use this site. ' +
      '<a href="privacy.html#cookies">Read our Privacy Policy</a>.</p>' +
      '<div class="cx-row"><button type="button" data-cx="deny">Decline</button><button type="button" data-cx="grant">Accept</button></div>';
    box.appendChild(css);
    box.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-cx');
      if (!a) return;
      if (a === 'grant') { write('granted'); loadGA(); } else { write('denied'); clearGA(); }
      removeBanner();
    });
    document.body.appendChild(box);
    var first = box.querySelector('button');
    if (first && document.activeElement === document.body) { /* leave focus alone: banner is non-modal */ }
  }

  function init() {
    var years = document.querySelectorAll('[data-year]');
    for (var i = 0; i < years.length; i++) years[i].textContent = new Date().getFullYear();

    var links = document.querySelectorAll('[data-cookie-settings]');
    for (var j = 0; j < links.length; j++) {
      if (!enabled) continue;
      links[j].hidden = false;
      links[j].addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    }
    if (!enabled) return;
    var c = read();
    if (c === 'granted') loadGA();
    else if (c !== 'denied') showBanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
