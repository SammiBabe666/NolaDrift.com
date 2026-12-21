// "PayPal or Venmo", at the foot of every page: opens PayPal's own form in place. PayPal's code
// is fetched only when someone presses the button, so pages stay quick and PayPal sees nobody
// who didn't ask for it. The button's id and PayPal's public client id are on the button
// (src/data/site.mjs → paypal). Payments happen entirely with PayPal.
(function () {
  var btn = document.querySelector('.support-pay-btn');
  if (!btn) return;
  var box = document.getElementById('support-pay'), say = box.querySelector('.support-pay-note'), started = false;
  var id = btn.getAttribute('data-button');
  function fail() {
    started = false;
    var s = document.querySelector('script[data-support-paypal]'); if (s) s.remove();
    say.hidden = false;
    say.textContent = 'PayPal could not be reached. Check your connection or ad blocker, then press the button again.';
  }
  function load() {
    if (started) return;
    started = true;
    say.hidden = false; say.textContent = 'Opening PayPal…';
    var s = document.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(btn.getAttribute('data-client')) + '&components=hosted-buttons&enable-funding=venmo&currency=USD';
    s.setAttribute('data-support-paypal', '');
    s.onerror = fail;
    s.onload = function () {
      try {
        Promise.resolve(window.paypal.HostedButtons({ hostedButtonId: id }).render('#paypal-container-' + id)).then(function () { say.hidden = true; }, fail);
      } catch (e) { fail(); }
    };
    document.head.appendChild(s);
  }
  btn.hidden = false;
  btn.addEventListener('click', function () {
    var open = box.hidden || !started;
    box.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) { load(); box.scrollIntoView({ block: 'nearest' }); }
  });
})();
