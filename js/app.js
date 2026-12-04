/* DumbPizza storefront. Everything runs in the browser: there is no server. */
(function () {
  var LS = window.localStorage;
  function get(key, fallback) { try { return JSON.parse(LS.getItem(key)) || fallback; } catch (e) { return fallback; } }
  function set(key, value) { LS.setItem(key, JSON.stringify(value)); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n) { return (n < 0 ? '-' : '') + '$' + Math.abs(n).toFixed(2); }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }

  var DP = window.DP = {
    get: get, set: set, money: money,
    cart: function () { return get('dp_cart', []); },
    save: function (cart) { set('dp_cart', cart); DP.badge(); },
    add: function (item) {
      var cart = DP.cart();
      var found = cart.filter(function (x) { return x.name === item.name; })[0];
      if (found) found.qty += 1; else cart.push({ id: item.id, name: item.name, price: parseFloat(item.price), qty: 1 });
      DP.save(cart);
      DP.toast(item.name + ' added to your order');
    },
    badge: function () {
      var n = DP.cart().reduce(function (sum, x) { return sum + x.qty; }, 0);
      $all('[data-cart-count]').forEach(function (el) { el.textContent = n; el.setAttribute('data-n', n); });
    },
    toast: function (text) {
      var old = $('.toast'); if (old) old.remove();
      var t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
      document.body.appendChild(t);
      setTimeout(function () { if (window.jQuery) jQuery(t).fadeOut(300, function () { t.remove(); }); else t.remove(); }, 2200);
    },
    totals: function () {
      var cart = DP.cart();
      var subtotal = cart.reduce(function (sum, x) { return sum + x.price * x.qty; }, 0);
      var codes = get('dp_coupons', []);
      var all = window.DP_COUPONS || [];
      var discount = 0;
      // Every code in the list counts, even the same one twice.
      codes.forEach(function (code) {
        var c = all.filter(function (x) { return x.code === code; })[0];
        if (!c) return;
        discount += c.type === 'pct' ? subtotal * c.value / 100 : c.value;
      });
      var tip = parseFloat(get('dp_tip', 0)) || 0;
      var delivery = cart.length ? 4.99 : 0;
      var tax = (subtotal - discount) * 0.08;
      return { subtotal: subtotal, discount: discount, tip: tip, delivery: delivery, tax: tax, total: subtotal - discount + delivery + tax + tip, codes: codes };
    }
  };

  /* Session cookie, set from script. */
  if (document.cookie.indexOf('dp_session=') < 0) {
    document.cookie = 'dp_session=' + Math.random().toString(36).slice(2) + Date.now().toString(36) + '; path=/; max-age=31536000';
  }

  /* Header */
  DP.badge();
  var burger = $('[data-burger]');
  if (burger) burger.addEventListener('click', function () { $('[data-nav]').classList.toggle('open'); });
  var user = get('dp_user', null);
  var userPill = $('[data-user]');
  if (user && userPill) userPill.textContent = 'Hi, ' + user.name.split(' ')[0];

  DP.showStore = function () {
    var store = get('dp_store', null), el = $('.loc span');
    if (store && el) el.textContent = 'DumbPizza ' + store.name;
  };
  DP.showStore();

  /* Add-to-order buttons */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) DP.add({ id: add.getAttribute('data-add'), name: add.getAttribute('data-name'), price: add.getAttribute('data-price') });
    var deal = e.target.closest('[data-coupon]');
    if (deal) {
      var codes = get('dp_coupons', []); codes.push(deal.getAttribute('data-coupon')); set('dp_coupons', codes);
      DP.toast('Deal added. See it in your order.');
    }
  });

  /* Menu search: shows what you searched for, then the matches. */
  var results = $('#search-results');
  if (results) {
    var q = param('q') || '';
    $('#search-title').innerHTML = q ? 'Results for "' + q + '"' : 'Search the menu';
    if ($('#q')) $('#q').value = q;
    fetch('data/menu.json').then(function (r) { return r.json(); }).then(function (menu) {
      var hits = menu.products.filter(function (p) { return q && (p.name + ' ' + p.desc).toLowerCase().indexOf(q.toLowerCase()) >= 0; });
      results.innerHTML = hits.length ? hits.map(function (p) {
        return '<article class="card"><div class="pic"><img src="img/' + p.id + '.svg" alt=""><button class="add" data-add="' + p.id + '" data-name="' + esc(p.name) + '" data-price="' + p.price + '" aria-label="Add">+</button></div><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p><div class="price">' + money(p.price) + '</div></article>';
      }).join('') : '<p class="empty">' + (q ? 'Nothing on the menu matches that.' : 'Type something tasty above.') + '</p>';
    });
  }

  /* Cart */
  var cartBox = $('#cart-items');
  function renderCart() {
    if (!cartBox) return;
    var cart = DP.cart();
    cartBox.innerHTML = cart.length ? cart.map(function (x, i) {
      return '<div class="line"><div><b>' + esc(x.name) + '</b><small>' + money(x.price) + ' each</small></div>' +
        '<div class="qty"><button data-dec="' + i + '" aria-label="Less">-</button><span>' + x.qty + '</span><button data-inc="' + i + '" aria-label="More">+</button></div>' +
        '<b>' + money(x.price * x.qty) + '</b></div>';
    }).join('') : '<div class="empty">Your order is empty. <a href="menu.html">Browse the menu</a></div>';
    var t = DP.totals();
    $('#totals').innerHTML =
      '<div class="tot"><span>Subtotal</span><span>' + money(t.subtotal) + '</span></div>' +
      (t.discount ? '<div class="tot"><span>Deals</span><span>-' + money(t.discount) + '</span></div>' : '') +
      '<div class="tot"><span>Delivery</span><span>' + money(t.delivery) + '</span></div>' +
      '<div class="tot"><span>Tax</span><span>' + money(t.tax) + '</span></div>' +
      '<div class="tot"><span>Tip</span><span>' + money(t.tip) + '</span></div>' +
      '<div class="tot big"><span>Total</span><span>' + money(t.total) + '</span></div>';
    $('#applied').innerHTML = t.codes.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('');
    var hidden = $('#order-total'); if (hidden) hidden.value = t.total.toFixed(2);
    var place = $('#place'); if (place) place.disabled = !cart.length;
  }
  if (cartBox) {
    renderCart();
    cartBox.addEventListener('click', function (e) {
      var cart = DP.cart(), inc = e.target.getAttribute('data-inc'), dec = e.target.getAttribute('data-dec');
      if (inc !== null) cart[inc].qty += 1;
      if (dec !== null) { cart[dec].qty -= 1; if (cart[dec].qty < 1) cart.splice(dec, 1); }
      if (inc !== null || dec !== null) { DP.save(cart); renderCart(); }
    });
    $('#coupon-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = $('#coupon').value.trim().toUpperCase(), msg = $('#coupon-msg');
      var ok = (window.DP_COUPONS || []).some(function (c) { return c.code === code; });
      if (ok) { var codes = get('dp_coupons', []); codes.push(code); set('dp_coupons', codes); msg.className = 'msg ok'; msg.textContent = 'Code applied.'; }
      else { msg.className = 'msg bad'; msg.textContent = 'That code is not valid.'; }
      renderCart();
    });
    $('#tip').value = get('dp_tip', 0) || '';
    $('#tip').addEventListener('input', function () { set('dp_tip', parseFloat(this.value) || 0); renderCart(); });
  }
  DP.renderCart = renderCart;

  /* Tracker */
  var tracker = $('#tracker');
  if (tracker) {
    var STEPS = ['Order placed', 'Prep', 'Bake', 'Quality check', 'Out for delivery'];
    var COPY = [
      ['We got your order.', 'The kitchen has your ticket and is firing up.'],
      ['Your pizza is being made.', 'Dough stretched, sauce on, toppings going down.'],
      ['Your pizza is in the oven.', 'Baking until the cheese bubbles and the crust turns golden.'],
      ['Quality check.', 'One last look before it goes in the box.'],
      ['{driver} is on the way.', 'Out the door and headed to you.']
    ];
    var PIE = '<circle r="46" fill="#E9B768"/><circle r="39" fill="#C23A22"/><circle r="36.5" fill="#F7D070"/>';
    var DOTS = [[-16, -12], [12, -18], [20, 6], [-4, 4], [-20, 14], [6, 22]];
    var pep = function (cls) { return DOTS.map(function (p, i) { return '<circle class="' + cls + '" style="animation-delay:' + (i * 0.3) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="#B3261E"/>'; }).join(''); };
    var SCENES = [
      '<g class="a-paper"><rect x="-34" y="-66" width="68" height="84" rx="5" fill="#fff"/><path d="M-22-50h44M-22-37h44M-22-24h28" stroke="#B9D7EA" stroke-width="5" stroke-linecap="round"/><path class="a-tick" d="M-14-4l9 9 19-21" fill="none" stroke="#1F9D55" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="-58" y="8" width="116" height="52" rx="12" fill="#0B4F7A"/><rect x="-44" y="4" width="88" height="10" rx="5" fill="#083B5C"/><circle cx="40" cy="40" r="5" fill="#7CF29C" class="a-blink"/>',
      '<g class="a-spin">' + PIE + '</g>' + pep('a-drop'),
      '<path class="a-heat" d="M-34-58q-9-9 0-18t0-18" /><path class="a-heat" style="animation-delay:.5s" d="M0-58q-9-9 0-18t0-18"/><path class="a-heat" style="animation-delay:1s" d="M34-58q-9-9 0-18t0-18"/><rect x="-74" y="-50" width="148" height="116" rx="18" fill="#2F3D4D"/><rect x="-58" y="-34" width="116" height="72" rx="12" fill="#FF8A3D" class="a-glow"/><g transform="translate(0 2) scale(.66)">' + PIE + pep('') + '</g><rect x="-30" y="48" width="60" height="8" rx="4" fill="#9AA7B4"/>',
      PIE + pep('') + '<g class="a-lens"><circle r="24" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width="7"/><path d="M17 17l22 22" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g><g class="a-pop" transform="translate(48 -42)"><circle r="20" fill="#1F9D55"/><path d="M-9 0l6 7 12-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>',
      '<path class="a-road" d="M-110 52H110" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" stroke-dasharray="22 18"/><path class="a-wind" d="M-104-10h34M-98 8h22M-104 26h30" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><g class="a-bob"><rect x="-58" y="-34" width="44" height="38" rx="7" fill="#E70000"/><path d="M-48-22h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="-26" y="-2" width="34" height="10" rx="5" fill="#0B4F7A"/><path d="M-36 34L-8 34L12 4H30M30 4L46 34M30 4L38-22M28-22h20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><g class="a-wheel" style="transform-origin:-36px 34px"><circle cx="-36" cy="34" r="15" fill="#2F3D4D" stroke="#fff" stroke-width="4"/><path d="M-36 23v22M-47 34h22" stroke="#fff" stroke-width="3"/></g><g class="a-wheel" style="transform-origin:46px 34px"><circle cx="46" cy="34" r="15" fill="#2F3D4D" stroke="#fff" stroke-width="4"/><path d="M46 23v22M35 34h22" stroke="#fff" stroke-width="3"/></g></g>'
    ];
    var timer = null;
    var showOrder = function (o) {
      clearTimeout(timer);
      var s = Math.max(0, Math.min(4, o.status)), eta = parseInt(o.eta, 10) || 0;
      tracker.innerHTML =
        '<div class="trk-hero"><div class="trk-copy"><span class="trk-tag">Order #' + esc(o.id) + (o.live ? '<i>Live</i>' : '') + '</span>' +
        '<h2>' + esc(COPY[s][0].replace('{driver}', o.driver)) + '</h2><p>' + COPY[s][1] + '</p></div>' +
        '<div class="trk-scene"><svg viewBox="-110 -100 220 200" aria-hidden="true">' + SCENES[s] + '</svg></div>' +
        '<div class="trk-eta" style="--pct:' + ((s + 1) * 20) + '"><div><b id="eta-n">0</b><span>min away</span></div></div></div>' +
        '<ol class="trk-bar">' + STEPS.map(function (name, i) { return '<li class="' + (i < s ? 'done' : i === s ? 'now' : '') + '"><span>' + (i < s ? '&#10003;' : i + 1) + '</span>' + name + '</li>'; }).join('') + '</ol>' +
        '<div class="trk-grid"><div class="box"><h3>Delivery details</h3><dl class="kv"><dt>Name</dt><dd>' + esc(o.name) + '</dd><dt>Delivering to</dt><dd>' + esc(o.address) + '</dd><dt>Phone</dt><dd>' + esc(o.phone) + '</dd><dt>Driver</dt><dd>' + esc(o.driver) + '</dd></dl></div>' +
        '<div class="box"><h3>Your order</h3><ul class="trk-items">' + o.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><div class="tot big"><span>Total</span><span>' + money(parseFloat(o.total)) + '</span></div></div></div>';
      var n = 0, el = $('#eta-n');
      var tick = setInterval(function () { n += Math.max(1, Math.round(eta / 14)); if (n >= eta) { n = eta; clearInterval(tick); } el.textContent = n; }, 45);
      // Your own order moves through the stages while you watch.
      if (o.live && s < 4) timer = setTimeout(function () { o.status = s + 1; o.eta = Math.max(3, eta - 6) + ' minutes'; set('dp_last_order', o); showOrder(o); }, 7000);
    };
    var id = param('order');
    var last = get('dp_last_order', null);
    if (id) {
      $('#order-no').value = id;
      tracker.innerHTML = '<div class="skel" style="height:280px;border-radius:28px"></div><div class="skel" style="height:58px"></div><div class="skel" style="height:200px"></div>';
      if (last && String(last.id) === id) { last.live = true; showOrder(last); }
      else fetch('data/orders/' + encodeURIComponent(id) + '.json')
        .then(function (r) { if (!r.ok) throw new Error('none'); return r.json(); })
        .then(showOrder)
        .catch(function () { tracker.innerHTML = '<div class="box"><p class="empty">We could not find order #' + esc(id) + '.</p></div>'; });
    } else if (last) {
      tracker.innerHTML = '<div class="box"><p class="empty">Your last order was <a href="tracker.html?order=' + esc(last.id) + '">#' + esc(last.id) + '</a>.</p></div>';
    }
  }

  /* Sign in and join */
  function sha1(text) {
    return crypto.subtle.digest('SHA-1', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function signedIn(u, password) {
    set('dp_user', { email: u.email, name: u.name, points: u.points || 0, password: password });
    location.href = 'signin.html';
  }
  var signin = $('#signin-form');
  if (signin) {
    var me = get('dp_user', null);
    if (me) {
      $('#account').innerHTML = '<div class="box"><h2>Hi, ' + esc(me.name) + '</h2><p>You have <b>' + esc(me.points) + '</b> reward points. Every 60 points is a free medium pizza.</p><div class="row"><button class="btn ghost sm" id="signout">Sign out</button></div></div>';
      $('#signout').addEventListener('click', function () { LS.removeItem('dp_user'); location.reload(); });
    }
    signin.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('#si-email').value.trim().toLowerCase(), password = $('#si-password').value, msg = $('#si-msg');
      msg.className = 'msg bad';
      var local = get('dp_accounts', []);
      fetch('data/users.json').then(function (r) { return r.json(); }).then(function (users) {
        var u = users.concat(local).filter(function (x) { return x.email === email; })[0];
        if (!u) { msg.textContent = 'No account found with that email.'; return; }
        return sha1(password).then(function (hash) {
          if (hash !== u.password_sha1) { msg.textContent = 'Wrong password for ' + email + '.'; return; }
          signedIn(u, password);
        });
      });
    });
    $('#join-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#j-name').value.trim(), email = $('#j-email').value.trim().toLowerCase(), password = $('#j-password').value;
      sha1(password).then(function (hash) {
        var local = get('dp_accounts', []);
        var u = { email: email, name: name, password_sha1: hash, points: 10 };
        local.push(u); set('dp_accounts', local);
        signedIn(u, password);
      });
    });
  }

  /* Pizza builder */
  var builder = $('#builder');
  if (builder) {
    var SIZES = { Small: 9.99, Medium: 12.99, Large: 15.99, 'Extra Large': 18.99 };
    var pick = function (name) { var el = $('input[name=' + name + ']:checked', builder); return el ? el.value : ''; };
    var update = function () {
      var tops = $all('input[name=top]:checked', builder).map(function (el) { return el.value; });
      $all('[data-top]').forEach(function (g) { g.style.display = tops.indexOf(g.getAttribute('data-top')) >= 0 ? '' : 'none'; });
      var price = SIZES[pick('size')] + tops.length * 1.75 + (pick('crust') === 'Pan' ? 1 : 0);
      $('#b-price').textContent = money(price);
      var names = $all('input[name=top]:checked', builder).map(function (el) { return el.getAttribute('data-label'); });
      builder._item = { id: 'byo', name: pick('size') + ' ' + pick('crust') + ' Pizza' + (names.length ? ': ' + names.join(', ') : ''), price: price.toFixed(2) };
    };
    builder.addEventListener('change', update);
    $('#b-add').addEventListener('click', function () { DP.add(builder._item); });
    update();
  }
})();
//# sourceMappingURL=app.js.map
