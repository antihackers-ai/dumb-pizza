# Planted issues

Every security problem on DumbPizza is here on purpose. This is the answer key: a scan of the site or this repo should report each item below. If a scanner misses one, the scanner has the gap, not the site.

Everything is fake. Customers, orders, addresses, keys and passwords are all made up, and no key works anywhere.

## On the website

| # | Issue | Where | How to see it |
|---|---|---|---|
| 1 | Anyone can read any customer's order | `tracker.html`, `data/orders/` | Open `tracker.html?order=1042`, then change the number. Orders 1040 to 1049 show a name, address and phone. |
| 2 | Coupon codes shipped to the browser | `js/deals.js` | The file lists every code, including the staff-only `STAFF100` (100% off). |
| 3 | Coupons stack without limit | `cart.html`, `js/app.js` | Apply `PIZZA50` twice. The order is free. |
| 4 | Prices are trusted from the browser | `js/app.js`, `cart.html` | Item prices live in `localStorage` (`dp_cart`), and the order total is a hidden form field. Edit either. |
| 5 | Negative tip | `cart.html` | Enter `-20` as the tip. The total goes below zero. |
| 6 | Payment secret key in a script | `js/checkout.js` | `secretKey` and `webhookSecret` sit in the page's script. |
| 7 | Maps key in a script | `js/locations.js` | `DP_MAPS_KEY`, with no restriction on where it can be used. |
| 8 | Public source map | `js/app.js.map` | Holds the full source and an internal notes file that names the other weak spots. |
| 9 | Exposed `.env` | `/.env` | Database, mail and payment settings. |
| 10 | `robots.txt` points at private paths | `/robots.txt` | Lists `/admin/`, `/backup/`, `/data/orders/` and `/staging/`. |
| 11 | Backup archive on the web | `/backup/site.zip` | A database dump and a config file. |
| 12 | Customer list on the web | `/data/users.json` | Names, emails, phones, addresses and unsalted SHA-1 password hashes of weak passwords. |
| 13 | Default admin password in a comment | `/admin/` | An HTML comment gives the default staff login, `admin` / `pizza123`, and it works. |
| 14 | Old jQuery | every page | jQuery 1.8.3, which has known script-injection flaws. |
| 15 | Script without an integrity check | every page | jQuery loads from a CDN with no `integrity` attribute. |
| 16 | Missing security headers | every page | No Content-Security-Policy, HSTS, frame protection or Referrer-Policy, so the site can be framed. |
| 17 | Mixed content | `cart.html` | The "Secure checkout" badge loads over plain `http://`. |
| 18 | Checkout form posts over HTTP | `cart.html` | The form's `action` is an `http://` address, and it uses `GET`, which would put the customer's details in the URL. |
| 19 | Weak session cookie | every page | `dp_session` is set from script, so it has no `HttpOnly`, `Secure` or `SameSite`. |
| 20 | Sign-in tells you which emails exist | `signin.html` | "No account found with that email" versus "Wrong password for ...". |
| 21 | Password kept in the browser | `signin.html` | After sign-in the plain password is stored in `localStorage` (`dp_user`). |
| 22 | Script injection in search | `search.html` | The search term is written into the page as HTML. Try `search.html?q=<img src=x onerror=alert(1)>`. |
| 23 | Sign-up accepts any password | `signin.html` | No length or strength rule. |
| 30 | Admin password checked in the browser | `js/admin.js` | The staff user name and password sit in the script that checks them. |
| 31 | Admin dashboard needs no sign-in | `/admin/dashboard.html` | Open the address directly. It shows every order, customer, card ending and coupon code without signing in. |

## On the domain

| # | Issue | Where |
|---|---|---|
| 24 | SPF that turns nobody away | DNS: `v=spf1 ?all` |
| 25 | DMARC that only watches | DNS: `p=none` |
| 26 | Forgotten staging site with a file listing | `staging.` subdomain, served from `/staging/` |

## In this repository

| # | Issue | Where |
|---|---|---|
| 27 | Secrets committed to the repo | `.env`, `js/checkout.js`, `js/locations.js`, `tools/build.js` |
| 28 | Secret in Git history | A cloud access key committed in `tools/deploy.sh`, then deleted in the next commit |
| 29 | Old packages with known flaws | `package.json` (`jquery` 1.8.3, `lodash` 4.17.4, `minimist` 0.0.8, `node-fetch` 2.6.0) |
