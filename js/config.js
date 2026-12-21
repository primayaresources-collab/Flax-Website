// Flax Hair Studio — site settings. Edit these two values before going live.
window.FLAX_CONFIG = {
  // WhatsApp number in international format, digits only (e.g. 60123456789 for +60 12-345 6789).
  // PLACEHOLDER: replace with the studio's real WhatsApp number.
  whatsapp: "60182124279",

  // Google OAuth Client ID (Google Cloud Console > APIs & Services > Credentials > OAuth client ID, type "Web").
  // Add your website's domain under "Authorised JavaScript origins".
  // Leave empty and the site runs Google sign-in in preview mode.
  googleClientId: "927223107100-lg5g7av25vjh1jgjgbloun8cfsgom0ql.apps.googleusercontent.com",

  // Google Sheet that keeps every sign-up (name, email, date). Paste the Apps Script Web app URL here
  // (ends in /exec). Setup steps are at the top of google-sheet/signups.gs. Empty: sign-ups stay on the customer's device only.
  signupSheetUrl: "https://script.google.com/macros/s/AKfycbycaM0rw1_LN0Co0ZiIYLu2MFEVbVhz42hL0GdrH98V2YItmvasXTEdtEd91HLURk8_bg/exec",

  // Booking time slots (24-hour clock): first slot, last slot, minutes between slots.
  booking: { first: "12:00", last: "21:00", step: 30 },

  // Barber roster. Update every month: change `month`, then each barber's name, photo, specialty and days.
  // Photos go in assets/barbers/ (square or 4:5 works best). Remove a barber by deleting their line.
  barbers: {
    month: "December 2026",
    list: [
      { name: "Barber 1", photo: "", specialty: "Specialty, e.g. skin fades", days: "Working days, e.g. Mon to Fri" },
      { name: "Barber 2", photo: "", specialty: "Specialty, e.g. beard and shave", days: "Working days, e.g. Wed to Sun" },
      { name: "Barber 3", photo: "", specialty: "Specialty, e.g. long hair and scissors work", days: "Working days, e.g. Fri to Tue" },
      { name: "Barber 4", photo: "", specialty: "Specialty, e.g. treatments and keratin", days: "Working days, e.g. Sat to Wed" }
    ]
  },

  // More outlets? Add them here and the booking form shows a dropdown, e.g.
  // outlets: [ { name: "Flax Hair Studio Wangsa Maju" }, { name: "Flax Hair Studio Setapak" } ],
  // Empty: the form uses the outlet below.
  outlets: [],

  // Outlet details. Fill these in from the Google page; empty lines are hidden.
  outlet: {
    name: "Flax Hair Studio Wangsa Maju",
    address: "No 23, Jalan Wangsa Delima 5, Wangsa Maju, 53300, Kuala Lumpur",
    hours: ["Monday to Sunday: 11am - 10pm", "Walk-ins accepted"],
    wazeUrl: "https://waze.com/ul?q=No%2023%2C%20Jalan%20Wangsa%20Delima%205%2C%20Wangsa%20Maju%2C%2053300%20Kuala%20Lumpur&navigate=yes",
    mapsUrl: "https://share.google/ROsFasNuEGQ4anIwj",
    // Google Maps embed: in Google Maps click Share > Embed a map, copy only the src="..." link here.
    mapEmbed: "https://www.google.com/maps?q=No+23,+Jalan+Wangsa+Delima+5,+Wangsa+Maju,+53300+Kuala+Lumpur&output=embed"
  },

  // Link to the studio's Google Maps / Google Business page (the "Reviews" button opens this).
  googleReviewsUrl: "https://share.google/yUwx1JSgPk3t5l4MK",

  // Hero photo shown inside the arch at the top of the page (portrait photo works best).
  // Leave empty to show the Flax emblem. e.g. "assets/gallery/hero.jpg"
  heroImage: "",

  // Design C: full-width hero video (MP4, muted loop) or photo. Video wins if both are set.
  heroVideo: "",   // e.g. "assets/gallery/hero.mp4"

  // Design C: one photo for each feature row (landscape photos work best).
  features: {
    cut: "",       // e.g. "assets/gallery/cut.jpg"
    beard: "",
    treat: ""
  },

  // Gallery: put files in assets/gallery/ and write their paths here.
  // Photos: JPG or WebP, about 1200px wide. Leave src empty to show a placeholder.
  gallery: {
    video: { src: "", poster: "", caption: "Inside Flax Hair Studio" },   // e.g. src: "assets/gallery/studio.mp4"
    photos: [
      { src: "", alt: "Haircut result" },   // e.g. src: "assets/gallery/cut-1.jpg"
      { src: "", alt: "Fade and beard trim" },
      { src: "", alt: "The studio" },
      { src: "", alt: "Hair tattoo" },
      { src: "", alt: "Beard shave with cold towel" },
      { src: "", alt: "Scalp treatment" }
    ]
  },

  // Google reviews shown in the moving reviews strip (at least 5).
  // Replace each entry with a REAL 5-star review copied exactly from Google (name + text),
  // then delete the `placeholder: true` line. Placeholders are shown with a dashed outline.
  reviews: [
    { name: "Customer name", text: "Paste a real 5-star Google review here.", when: "", placeholder: true },
    { name: "Customer name", text: "Paste a real 5-star Google review here.", when: "", placeholder: true },
    { name: "Customer name", text: "Paste a real 5-star Google review here.", when: "", placeholder: true },
    { name: "Customer name", text: "Paste a real 5-star Google review here.", when: "", placeholder: true },
    { name: "Customer name", text: "Paste a real 5-star Google review here.", when: "", placeholder: true }
  ]
};
