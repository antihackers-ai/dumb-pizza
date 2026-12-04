/* DumbPizza store finder: a live map with a pin per store. */
var DP_MAPS_KEY = 'AIzaSyD0mbP1zzaFakeKeyNotReal0000000000';

document.addEventListener('DOMContentLoaded', function () {
  var list = document.getElementById('store-list');
  if (!list) return;
  var stores = [
    { id: 'irvine', name: 'Irvine', address: '100 Example Ave, Irvine, CA', hours: 'Open until midnight', phone: '(555) 010-0100', at: [33.6846, -117.8265] },
    { id: 'san-francisco', name: 'San Francisco', address: '42 Sample St, San Francisco, CA', hours: 'Open until 1am', phone: '(555) 010-0142', at: [37.7749, -122.4194] },
    { id: 'los-angeles', name: 'Los Angeles', address: '7 Placeholder Blvd, Los Angeles, CA', hours: 'Open until 3am', phone: '(555) 010-0107', at: [34.0522, -118.2437] },
    { id: 'miami', name: 'Miami', address: '250 Demo Dr, Miami, FL', hours: 'Open until 2am', phone: '(555) 010-0250', at: [25.7617, -80.1918] },
    { id: 'mexico-city', name: 'Mexico City', address: 'Av. Ejemplo 12, Ciudad de México', hours: 'Open until midnight', phone: '(555) 010-0112', at: [19.4326, -99.1332] },
    { id: 'guatemala', name: 'Guatemala', address: '5a Avenida Ejemplo 8, Ciudad de Guatemala', hours: 'Open until 11pm', phone: '(555) 010-0108', at: [14.6349, -90.5069] }
  ];
  var chosen = DP.get('dp_store', null);
  list.innerHTML = stores.map(function (s) {
    return '<button class="store' + (chosen && chosen.id === s.id ? ' on' : '') + '" data-store="' + s.id + '"><h3>DumbPizza ' + s.name + '</h3><div>' + s.address + '</div><small>' + s.hours + ' · ' + s.phone + '</small></button>';
  }).join('');

  var popup = function (s) {
    return '<b>DumbPizza ' + s.name + '</b>' + s.address + '<br>' + s.hours + '<br><button class="btn sm" data-order-here="' + s.id + '">Order here</button>';
  };
  var select = function (s) {
    Array.prototype.forEach.call(list.children, function (el) { el.classList.toggle('on', el.getAttribute('data-store') === s.id); });
  };
  var markers = {}, map = null;
  if (window.L) {
    map = L.map('map', { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
    var pin = L.divIcon({ className: 'pin', iconSize: [34, 44], iconAnchor: [17, 44], popupAnchor: [0, -40], html: '<svg viewBox="0 0 34 44" width="34" height="44"><path d="M17 44C5 28 0 22 0 16a17 16 0 0 1 34 0c0 6-5 12-17 28z" fill="#E70000"/><circle cx="17" cy="16" r="7" fill="#fff"/></svg>' });
    stores.forEach(function (s) {
      markers[s.id] = L.marker(s.at, { icon: pin, title: 'DumbPizza ' + s.name }).addTo(map).bindPopup(popup(s));
      markers[s.id].on('click', function () { select(s); });
    });
    map.fitBounds(stores.map(function (s) { return s.at; }), { padding: [40, 40] });
    map.on('click', function () { map.scrollWheelZoom.enable(); });
  } else {
    document.getElementById('map').innerHTML = '<p class="empty">The map could not load. Pick a store from the list.</p>';
  }

  var byId = function (id) { return stores.filter(function (s) { return s.id === id; })[0]; };
  list.addEventListener('click', function (e) {
    var el = e.target.closest('[data-store]'); if (!el) return;
    var s = byId(el.getAttribute('data-store'));
    select(s);
    if (map) { map.flyTo(s.at, 12, { duration: 1.2 }); markers[s.id].openPopup(); }
  });
  document.addEventListener('click', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-order-here'); if (!id) return;
    var s = byId(id);
    DP.set('dp_store', { id: s.id, name: s.name });
    DP.showStore();
    DP.toast('Your store is DumbPizza ' + s.name);
    select(s);
  });
});
