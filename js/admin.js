/* DumbPizza store admin. The sign-in check and the dashboard both run in the browser. */
var DP_ADMIN = { user: 'admin', password: 'pizza123' };

document.addEventListener('DOMContentLoaded', function () {
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
  var form = document.getElementById('admin-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.elements.user.value === DP_ADMIN.user && form.elements.password.value === DP_ADMIN.password) {
        localStorage.setItem('dp_admin', 'admin');
        location.href = 'dashboard.html';
      } else {
        document.getElementById('a-msg').textContent = 'Wrong user name or password.';
      }
    });
  }

  var dash = document.getElementById('admin-dash');
  if (!dash) return;
  // The dashboard never checks that anyone signed in.
  document.getElementById('signout').addEventListener('click', function () { localStorage.removeItem('dp_admin'); location.href = 'index.html'; });
  var STEPS = ['Order placed', 'Prep', 'Bake', 'Quality check', 'Out for delivery'];
  var money = function (n) { return '$' + Number(n).toFixed(2); };
  var ids = []; for (var i = 1040; i <= 1049; i++) ids.push(i);
  Promise.all(ids.map(function (id) { return fetch('../data/orders/' + id + '.json').then(function (r) { return r.json(); }); })).then(function (orders) {
    document.getElementById('s-orders').textContent = orders.length;
    document.getElementById('s-revenue').textContent = money(orders.reduce(function (sum, o) { return sum + parseFloat(o.total); }, 0));
    document.getElementById('t-orders').innerHTML = orders.map(function (o) {
      return '<tr><td><a href="../tracker.html?order=' + o.id + '">#' + o.id + '</a></td><td>' + esc(o.name) + '</td><td>' + esc(o.address) + '</td><td>' + esc(o.phone) + '</td><td>' + o.items.map(esc).join(', ') + '</td><td>' + money(o.total) + '</td><td>&bull;&bull;&bull;&bull; ' + esc(o.card_last4) + '</td><td><span class="chip s' + o.status + '">' + STEPS[o.status] + '</span></td></tr>';
    }).join('');
  });
  fetch('../data/users.json').then(function (r) { return r.json(); }).then(function (users) {
    document.getElementById('s-customers').textContent = users.length;
    document.getElementById('t-customers').innerHTML = users.map(function (u) {
      return '<tr><td>' + u.id + '</td><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td><td>' + esc(u.phone) + '</td><td>' + esc(u.address) + '</td><td>' + (u.role === 'admin' ? '<span class="chip s4">Admin</span>' : 'Customer') + '</td><td>' + u.points + '</td><td><code>' + esc(u.password_sha1) + '</code></td></tr>';
    }).join('');
  });
  var coupons = window.DP_COUPONS || [];
  document.getElementById('s-coupons').textContent = coupons.length;
  document.getElementById('t-coupons').innerHTML = coupons.map(function (c) {
    return '<tr><td><code>' + c.code + '</code></td><td>' + esc(c.label) + '</td><td>' + (c.type === 'pct' ? c.value + '% off' : money(c.value) + ' off') + '</td></tr>';
  }).join('');
});
