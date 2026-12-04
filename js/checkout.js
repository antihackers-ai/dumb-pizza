/* DumbPizza checkout. Demo only: nothing here is sent to a payment provider. */
var DP_PAYMENTS = {
  publishableKey: 'pk_live_51DumbPizzaFAKEkeyDoNotUse000000',
  // TODO: move this to the server before launch.
  secretKey: 'sk_live_51DumbPizzaFAKEkeyDoNotUse000000',
  webhookSecret: 'whsec_DumbPizzaFAKEsecretDoNotUse0000000'
};

(function () {
  var form = document.getElementById('checkout-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var order = {
      id: 1050,
      status: 1,
      name: f.name.value,
      address: f.address.value,
      phone: f.phone.value,
      email: f.email.value,
      items: DP.cart().map(function (x) { return x.qty + 'x ' + x.name; }),
      // The total comes from the page, as the page worked it out.
      total: f.total.value,
      driver: 'Alex',
      eta: '28 minutes'
    };
    DP.set('dp_last_order', order);
    DP.set('dp_cart', []); DP.set('dp_coupons', []); DP.set('dp_tip', 0);
    var btn = document.getElementById('place');
    btn.classList.add('busy'); btn.textContent = 'Placing order';
    setTimeout(function () { location.href = 'tracker.html?order=' + order.id; }, 900);
  });
})();
