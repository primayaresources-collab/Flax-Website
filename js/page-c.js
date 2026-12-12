{
  const CFG = window.FLAX_CONFIG || {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const media = document.getElementById('heroMedia');
  if (CFG.heroVideo) media.innerHTML = `<video src="${esc(CFG.heroVideo)}" autoplay muted loop playsinline${CFG.heroImage ? ` poster="${esc(CFG.heroImage)}"` : ''}></video>`;
  else if (CFG.heroImage) media.innerHTML = `<img src="${esc(CFG.heroImage)}" alt="">`;

  const F = CFG.features || {};
  const rows = [
    { key: 'cut', title: 'Cuts that fit your face, not a trend.', body: 'Classic cuts, fades, long trims and detailed scissors work. Tell us how you wear your hair and we shape it to suit you.', items: 'Haircut RM35 · Long trim RM45 · Scissors work RM40 · Hair tattoo RM50' },
    { key: 'beard', title: 'A clean beard, finished with a cold towel.', body: 'Beard shaves, trims and eyebrow tidy-ups. Every beard shave ends with a free cold towel.', items: 'Beard shave RM25 · Beard trim RM10 · Eyebrow trim RM10' },
    { key: 'treat', title: 'Care for the scalp under the style.', body: 'Scalp, hair and keratin treatments to keep your hair healthy, on their own or paired with a haircut as a combo.', items: 'Scalp treatment RM80 · Hair treatment RM100 · Keratin RM200' }
  ];
  document.getElementById('feat').innerHTML = rows.map((r, i) => `
    <article class="feat${i % 2 ? ' flip' : ''}">
      <div class="feat-media">${F[r.key] ? `<img src="${esc(F[r.key])}" alt="" loading="lazy">` : '<div class="c-ph"></div>'}</div>
      <div class="feat-copy">
        <h3>${r.title}</h3>
        <p>${r.body}</p>
        <p class="feat-items">${r.items}</p>
        <a href="#services" class="link">View the price list</a>
      </div>
    </article>`).join('');

  const O = CFG.outlet || {};
  const out = document.getElementById('outletBox');
  if (out) {
    const wa = 'https://wa.me/' + String(CFG.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent('Hi Flax Hair Studio, can I have the directions to the studio?');
    out.innerHTML = `
      <div class="out-card">
        <p class="out-label">Our outlet</p>
        <h3>${esc(O.name || 'Flax Hair Studio')}</h3>
        <p class="out-addr">${O.address ? esc(O.address) : 'Wangsa Maju, Kuala Lumpur'}</p>
        ${(O.hours || []).length ? `<ul class="out-hours">${O.hours.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
        <div class="out-btns">
          <a class="btn btn-waze" href="${esc(O.wazeUrl || '#')}" target="_blank" rel="noopener">Open in Waze</a>
          <a class="btn btn-ghost" href="${esc(O.mapsUrl || '#')}" target="_blank" rel="noopener">Google Maps</a>
          <a class="btn btn-ghost" href="${esc(wa)}" target="_blank" rel="noopener">Ask for directions</a>
        </div>
      </div>
      <div class="out-map">${O.mapEmbed && window.self === window.top ? `<iframe src="${esc(O.mapEmbed)}" title="Map to Flax Hair Studio" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>` : `<div class="out-pin"><span></span><b>Flax Hair Studio</b><small>${O.address ? esc(O.address) : 'Wangsa Maju'}</small></div>`}</div>`;
  }

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.feat').forEach(el => io.observe(el));
}
