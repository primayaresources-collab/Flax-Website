// Flax Hair Studio — site settings. Edit these two values before going live.
window.FLAX_CONFIG = {
  // WhatsApp number in international format, digits only (e.g. 60123456789 for +60 12-345 6789).
  // PLACEHOLDER: replace with the studio's real WhatsApp number.
  whatsapp: "60000000000",

  // Google OAuth Client ID (Google Cloud Console > APIs & Services > Credentials > OAuth client ID, type "Web").
  // Add your website's domain under "Authorised JavaScript origins".
  // Leave empty and the site runs Google sign-in in preview mode.
  googleClientId: "",

  // Link to the studio's Google Maps / Google Business page (the "Reviews" button opens this).
  googleReviewsUrl: "https://www.google.com/maps/search/?api=1&query=Flax+Hair+Studio+Wangsa+Maju",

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
