# KESTREL — Agri-drones, sold direct

Mini-shop for a fictional maker of agricultural drones. It is my own redesign: natural, slightly warm field photography with one signal red, HUD details, and a live "field lens" that shows crop stress under the cursor.

Developed by Maksym Martyniuk (MARTINM).

**Live:** https://martinn25.github.io/kestrel/

**Stack:** HTML5, CSS3 and vanilla JavaScript. There is no framework and no build step. The site works from a web server and also when opened straight from disk. The font is Manrope from Google Fonts.

## Pages
- `index.html` — the home page:
  1. Hero with a video loop, live telemetry and a scan line.
  2. Fleet selector (K1 / K2 / K3).
  3. Field lens.
  4. Red stats band.
  5. Parts & power.
  6. Fleet calculator (hectares → kit → cart).
  7. Support with FAQ.
  8. Field-demo booking form.
- `product.html?id=k1|k2|k3|station|power|link` — product page:
  - gallery with inspect-zoom and swipe on touch;
  - specs, quantity, add to cart or buy now;
  - what's in the box and the full spec table;
  - related products.
- `checkout.html` — the "flight plan" checkout:
  - contact, delivery and payment steps, with an optional business switch;
  - delivery by freight or pick-up, and an extra training day;
  - payment choice: card, bank transfer, invoice or 36-month leasing;
  - live manifest with VAT;
  - validation, and an order confirmation with a delivery timeline.
  - **No payment is taken.**

## Shared
- Full-width menu bar with coordinates and a live clock.
- "Index" button that opens a full-screen red numbered menu.
- Cart drawer ("flight manifest") with quantity steppers and a free-freight hint. The cart is kept in `localStorage`.
- Toasts, and dialogs for Terms, Warranty, Privacy and Imprint.

## Field lens
- The red stress map comes from a real aerial photo (Pexels 2673552). It is computed with the excess-green vegetation index: `2G − R − B`, smoothed into zones.
- `js/field-grid.js` holds a 64 × 48 grid of stress values. The lens reads this grid live to show the zone, the stress % and a suggested dose.
- If nobody touches it, the lens drifts slowly over the field. On phones you move it with a finger.

## Responsive
- Phone (390), tablet (820), laptop (1280–1440), full HD (1920) and 2560 px monitors.
- On desktop, the Fleet and Field lens sections fit exactly one screen when the window is at least 760 px tall. Their content scales with the screen height, so nothing gets cut off.
- On ultra-wide monitors the content is capped at 1760 px and centred.

## Files
- `css/style.css`: system and home styles.
- `css/pages.css`: product and checkout styles.
- `js/catalog.js`: products, prices and delivery rules.
- `js/main.js`: shared chrome, cart, dialogs and motion.
- `js/home.js`, `js/product.js`, `js/checkout.js`: page logic.
- `assets/`: video, images and favicon.

## Credits
- Video: Pexels clips 34182418 and 34182419, colour-graded and looped.
- Photos: Pexels, colour-graded warm and slightly muted.
- All brands, prices, people and company details are demo content for a portfolio project.
