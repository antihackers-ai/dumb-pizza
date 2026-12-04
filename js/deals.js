/* DumbPizza coupon codes. The cart checks codes against this list in the browser. */
window.DP_COUPONS = [
  { code: 'PIZZA50', type: 'pct', value: 50, label: '50% off all menu-priced pizzas' },
  { code: 'TWOFER', type: 'flat', value: 5, label: 'Choose any two for $6.99 each' },
  { code: 'CARRY799', type: 'flat', value: 4, label: 'Carryout large 1-topping for $7.99' },
  { code: 'FREEKNOTS', type: 'flat', value: 6.99, label: 'Free Garlic Knots with any large pizza' },
  // Staff meals only. Do not print this one on flyers.
  { code: 'STAFF100', type: 'pct', value: 100, label: 'Staff meal' }
];
