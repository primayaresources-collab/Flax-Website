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
      <div class="feat-media">${F[r.key] ? `<img src="${esc(F[r.key])}" alt="" loading="lazy">` : '<div class="c-ph"><img src="assets/mark-white.png" alt=""></div>'}</div>
      <div class="feat-copy">
        <h3>${r.title}</h3>
        <p>${r.body}</p>
        <p class="feat-items">${r.items}</p>
        <a href="#services" class="link">View the price list</a>
      </div>
    </article>`).join('');

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.feat').forEach(el => io.observe(el));
}
