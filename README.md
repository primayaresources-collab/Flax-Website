# Flax Hair Studio website

Static site (HTML, CSS, JavaScript). No build step: open `index.html` or host the folder on any static host. Live on Cloudflare Pages (flax-hair-studio.pages.dev), which deploys this branch on every push.

## Before going live
Edit `js/config.js`:
- `whatsapp`: the studio's WhatsApp number, digits only, with country code (e.g. `60123456789`).
- `reviews`: paste real 5-star Google reviews (name and text exactly as on Google). Empty shows a button to the Google page.
- `gallery`: put 1 video (MP4) and 6 photos (JPG/WebP) in `assets/gallery/` and write their paths in `js/config.js`. Empty slots show a placeholder.
- `googleClientId`: a Google OAuth Web client ID. Add the site's domain under "Authorised JavaScript origins" in Google Cloud Console. While empty, Google sign-up runs in preview mode.
- `signupSheetUrl`: the Apps Script Web app URL (ends in /exec) of the "Flax sign-ups" Google Sheet. Every Google sign-up then adds a row (name, email, date). Setup steps are at the top of `google-sheet/signups.gs`.

## Files
- `index.html` – homepage (C1 and C2 combined: C1 green hero, C2 feature cards, green combos and footer)
- `index-c.html`, `index-c2.html` – original designs C1 and C2; `index-a.html`, `index-b.html` – earlier designs A and B
- `css/style.css` – styles (brand green `#173d34`)
- `js/main.js` – services and prices, WhatsApp booking, Google sign-up
- `assets/` – logo and mark (white and green, transparent)

Prices and combos live in the `SERVICES` and `COMBOS` arrays at the top of `js/main.js`.

Google sign-up saves the customer's name and email in their browser and pre-fills bookings. When `signupSheetUrl` is set, each sign-up is also sent to the studio's Google Sheet; the Apps Script checks the Google sign-in token with Google before saving it. Bookings are not stored on a server.
