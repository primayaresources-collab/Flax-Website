{
const CFG = window.FLAX_CONFIG || {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* ---------- Data (from the Flax price list) ---------- */
const CATS = [
  { id: 'all', name: 'All' },
  { id: 'cut', name: 'Cut & style' },
  { id: 'beard', name: 'Beard & face' },
  { id: 'treat', name: 'Treatments' }
];
const SERVICES = [
  { id: 'haircut', name: 'Haircut', price: 35, cat: 'cut' },
  { id: 'hairwash', name: 'Hairwash', price: 20, cat: 'cut' },
  { id: 'longtrim', name: 'Long trim', price: 45, cat: 'cut' },
  { id: 'scissors', name: 'Scissors work', price: 40, cat: 'cut' },
  { id: 'tattoo', name: 'Hair tattoo', price: 50, cat: 'cut', note: 'One side' },
  { id: 'shave', name: 'Beard shave', price: 25, cat: 'beard', note: 'Free cold towel' },
  { id: 'beardtrim', name: 'Beard trim', price: 10, cat: 'beard' },
  { id: 'eyebrow', name: 'Eyebrow trim', price: 10, cat: 'beard', note: 'Both sides' },
  { id: 'scalp', name: 'Scalp treatment', price: 80, cat: 'treat' },
  { id: 'hairtreat', name: 'Hair treatment', price: 100, cat: 'treat' },
  { id: 'keratin', name: 'Keratin treatment', price: 200, cat: 'treat' }
];
const COMBOS = [
  { id: 'c1', items: ['haircut', 'scalp'], price: 105, best: true },
  { id: 'c2', items: ['haircut', 'hairtreat'], price: 125 },
  { id: 'c3', items: ['haircut', 'keratin'], price: 225 },
  { id: 'c4', items: ['haircut', 'scalp', 'hairtreat'], price: 205 },
  { id: 'c5', items: ['haircut', 'scalp', 'keratin'], price: 305 }
];
const byId = Object.fromEntries(SERVICES.map(s => [s.id, s]));
COMBOS.forEach(c => {
  c.name = c.items.map(i => byId[i].name).join(' + ');
  c.full = c.items.reduce((t, i) => t + byId[i].price, 0);
});
const comboById = Object.fromEntries(COMBOS.map(c => [c.id, c]));
const item = id => byId[id] || comboById[id];

/* ---------- State ---------- */
let picked = new Set();
let user = store.get('flax.user', null);

const waNumber = String(CFG.whatsapp || '').replace(/\D/g, '');
const waLink = text => 'https://wa.me/' + waNumber + (text ? '?text=' + encodeURIComponent(text) : '');

/* ---------- Render ---------- */
function renderServices() {
  $('#svc').innerHTML = CATS.filter(c => c.id !== 'all').map(c => `
    <div class="board-col">
      <h3>${c.name}</h3>
      ${SERVICES.filter(s => s.cat === c.id).map(s => `
        <button type="button" class="line" data-add="${s.id}" aria-pressed="${picked.has(s.id)}">
          <span class="nm">${s.name}${s.note ? `<small>${s.note}</small>` : ''}</span>
          <span class="dots" aria-hidden="true"></span>
          <span class="pr">RM${s.price}</span>
          <span class="tick" aria-hidden="true"></span>
          <span class="sr">${picked.has(s.id) ? 'Added to booking' : 'Add to booking'}</span>
        </button>`).join('')}
    </div>`).join('');
}
function renderCombos() {
  $('#combo').innerHTML = COMBOS.map(c => `
    <article class="combo${c.best ? ' best' : ''}">
      ${c.best ? '<span class="tag">Best seller</span>' : ''}
      <ul>${c.items.map(i => `<li>${byId[i].name}</li>`).join('')}</ul>
      <div class="cprice">RM${c.price}</div>
      <div class="was"><s>RM${c.full}</s> You save RM${c.full - c.price}</div>
      <button class="add" data-add="${c.id}" aria-pressed="${picked.has(c.id)}">${picked.has(c.id) ? 'Added to booking' : 'Choose this combo'}</button>
    </article>`).join('');
}
function renderTicker() {
  if (!$('#ticker')) return;
  const row = SERVICES.map(s => `<span>${s.name} <b>RM${s.price}</b></span><img src="assets/mark-green.png" alt="">`).join('');
  $('#ticker').innerHTML = row + row;
}
const STAR = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z"/></svg>';
function renderReviews() {
  const list = (CFG.reviews || []).filter(r => r && r.text);
  const url = esc(CFG.googleReviewsUrl || '#');
  const stars = STAR.repeat(5);
  const card = (r, hidden) => `
    <figure class="review${r.placeholder ? ' ph' : ''}"${hidden ? ' aria-hidden="true"' : ''}>
      <div class="stars" aria-label="5 out of 5 stars">${stars}</div>
      <blockquote>${esc(r.text)}</blockquote>
      <figcaption><span class="avatar">${esc(String(r.name || '?').charAt(0).toUpperCase())}</span><span><b>${esc(r.name || 'Google user')}</b><small>${r.when ? esc(r.when) + ' on Google' : 'on Google'}</small></span></figcaption>
    </figure>`;
  $('#rev').innerHTML = `
    <div class="rev-top">
      <div class="stars big" aria-hidden="true">${stars}</div>
      <p>5-star reviews from our customers on Google.</p>
    </div>
    ${list.length ? `<div class="rev-strip" tabindex="0" aria-label="Customer reviews, scrolls automatically. Hover or focus to pause."><div class="rev-track">${list.map(r => card(r)).join('')}${list.map(r => card(r, true)).join('')}</div></div>` : ''}
    <div class="rev-cta"><a class="btn btn-green" href="${url}" target="_blank" rel="noopener">See all reviews on Google</a></div>`;
}
function renderGallery() {
  const g = CFG.gallery || {};
  const v = g.video || {};
  const photos = (g.photos || []).slice(0, 6);
  const mk = '';
  const video = v.src
    ? `<figure class="g-tile g-video"><video src="${esc(v.src)}"${v.poster ? ` poster="${esc(v.poster)}"` : ''} controls playsinline preload="metadata"></video>${v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>`
    : `<figure class="g-tile g-video g-ph">${mk}<span class="play" aria-hidden="true"></span><figcaption>Video goes here</figcaption></figure>`;
  $('#gal').innerHTML = video + photos.map((p, i) => p.src
    ? `<button type="button" class="g-tile" data-photo="${i}" aria-label="View photo: ${esc(p.alt || '')}"><img src="${esc(p.src)}" alt="${esc(p.alt || '')}" loading="lazy"></button>`
    : `<div class="g-tile g-ph">${mk}<span>Photo ${i + 1}</span></div>`).join('');
}
let mode = 'single';
function renderPicker() {
  const nS = [...picked].filter(id => byId[id]).length;
  const nC = [...picked].filter(id => comboById[id]).length;
  $('#seg').innerHTML = [['single', 'Services', nS], ['combo', 'Combos', nC]].map(([m, l, n]) =>
    `<button type="button" role="tab" data-mode="${m}" aria-selected="${mode === m}">${l}${n ? `<span class="n">${n}</span>` : ''}</button>`).join('');
  $('#picker').innerHTML = mode === 'single'
    ? CATS.filter(c => c.id !== 'all').map(c => `
      <div class="grp"><h4>${c.name}</h4><div class="opts">${SERVICES.filter(s => s.cat === c.id).map(s =>
        `<button type="button" class="opt-b" data-add="${s.id}" aria-pressed="${picked.has(s.id)}"><span>${s.name}</span><b>RM${s.price}</b></button>`).join('')}</div></div>`).join('')
    : `<p class="hint">Pick one combo. You can still add single services like a beard trim.</p><div class="combo-list">${COMBOS.map(c =>
        `<button type="button" class="opt-b" data-add="${c.id}" aria-pressed="${picked.has(c.id)}"><span>${c.name}<small>Save RM${c.full - c.price}</small></span><b>RM${c.price}</b></button>`).join('')}</div>`;
  const ids = [...picked];
  $('#sumList').outerHTML = ids.length
    ? `<ul id="sumList">${ids.map(id => `<li><span>${item(id).name} · RM${item(id).price}</span><button type="button" data-add="${id}" aria-label="Remove ${item(id).name}">×</button></li>`).join('')}</ul>`
    : `<p class="empty" id="sumList">Nothing selected yet.</p>`;
  $('#total').textContent = 'RM' + ids.reduce((t, id) => t + item(id).price, 0);
}
function renderAll() { renderTicker(); renderServices(); renderCombos(); renderPicker(); renderGallery(); renderReviews(); }

function toggle(id) {
  if (picked.has(id)) picked.delete(id);
  else {
    picked.add(id);
    // a combo replaces the single services it already contains, and vice versa
    const c = comboById[id];
    if (c) {
      c.items.forEach(i => picked.delete(i));
      COMBOS.forEach(o => { if (o.id !== id) picked.delete(o.id); });
    } else {
      COMBOS.forEach(o => { if (o.items.includes(id) && picked.has(o.id)) picked.delete(o.id); });
    }
  }
  $('#err').textContent = '';
  renderServices(); renderCombos(); renderPicker();
}

/* ---------- Booking ---------- */
function todayLocal() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function prettyDate(v) {
  const [y, m, d] = v.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function prettyTime(v) {
  const [h, m] = v.split(':').map(Number);
  return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
}
function buildMessage(b) {
  const lines = [
    'Hi Flax Hair Studio, I would like to book:',
    '',
    ...b.items.map(id => '• ' + item(id).name + ' (RM' + item(id).price + ')'),
    '',
    ...(b.outlet ? ['Outlet: ' + b.outlet] : []),
    'Date: ' + prettyDate(b.date),
    'Time: ' + prettyTime(b.time),
    ...(b.barber ? ['Barber: ' + b.barber] : []),
    'Name: ' + b.name
  ];
  if (b.phone) lines.push('Phone: ' + b.phone);
  if (b.note) lines.push('Notes: ' + b.note);
  lines.push('', 'Estimated total: RM' + b.total);
  return lines.join('\n');
}
let pending = null;
async function submit(e) {
  e.preventDefault();
  const b = {
    name: $('#fName').value.trim(),
    phone: $('#fPhone').value.trim(),
    date: $('#fDate').value,
    time: $('#fTime').value,
    outlet: $('#fOutlet') ? $('#fOutlet').value : '',
    barber: $('#fBarber') ? $('#fBarber').value : '',
    note: $('#fNote').value.trim(),
    items: [...picked]
  };
  const digits = b.phone.replace(/\D/g, '').replace(/^60/, '0');
  const phoneOk = /^01\d{8,9}$/.test(digits) || /^0[3-9]\d{7,8}$/.test(digits);
  const fields = [
    ['#fName', !b.name, 'Please enter your name.'],
    ['#fPhone', !b.phone ? true : !phoneOk, !b.phone ? 'Please enter your phone number.' : 'Please enter a valid Malaysian phone number, e.g. 012-345 6789.']
  ];
  fields.forEach(([sel, bad]) => { $(sel).setAttribute('aria-invalid', bad ? 'true' : 'false'); });
  const firstBad = fields.find(f => f[1]);
  const err = firstBad ? firstBad[2]
    : !b.items.length ? 'Pick at least one service.'
    : $('#fOutlet') && !b.outlet ? 'Please choose an outlet.'
    : !b.date ? 'Please pick a date.'
    : b.date < todayLocal() ? 'That date has passed. Please pick another.'
    : !b.time ? 'Please choose a time between 12pm and 9pm.' : '';
  if (err) {
    $('#err').textContent = err;
    if (firstBad) { $(firstBad[0]).focus(); $(firstBad[0]).scrollIntoView({ block: 'center' }); }
    return;
  }
  b.total = b.items.reduce((t, id) => t + item(id).price, 0);
  $('#err').textContent = '';
  const msg = buildMessage(b);
  pending = b;
  $('#waMsg').textContent = msg;
  $('#waGo').href = waLink(msg);
  openDlg('#waModal');
}
function saveHistory() {
  if (!pending) return;
  const h = store.get('flax.history', []);
  h.unshift({ items: pending.items, date: pending.date, time: pending.time, total: pending.total, at: Date.now() });
  store.set('flax.history', h.slice(0, 5));
  store.set('flax.lastPhone', pending.phone);
  renderMember();
}

/* ---------- Dialog helpers ---------- */
function openDlg(sel) { const d = $(sel); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
function closeDlg(sel) { const d = $(sel); if (d.close) d.close(); else d.removeAttribute('open'); }

/* ---------- Google sign-up ---------- */
const G_ICON = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36a12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 31.9 15l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.5l6.2 5.3C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>';
let gReady = false;

function decodeJwt(t) {
  const p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const json = decodeURIComponent(atob(p).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
  return JSON.parse(json);
}
function onGoogle(resp) {
  try {
    const p = decodeJwt(resp.credential);
    setUser({ name: p.name || p.given_name || 'Member', email: p.email || '', picture: p.picture || '' });
    saveSignup(resp.credential);
    closeDlg('#gModal');
  } catch (e) { console.warn('Google sign-in failed', e); }
}
// Sends the Google sign-in token to the studio's Google Sheet (see google-sheet/signups.gs).
// The Sheet checks the token with Google before it saves the name and email.
function saveSignup(credential) {
  if (!CFG.signupSheetUrl || !credential) return;
  try {
    fetch(CFG.signupSheetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ credential: credential, page: location.origin + location.pathname })
    }).catch(e => console.warn('Could not save sign-up', e));
  } catch (e) { console.warn('Could not save sign-up', e); }
}
function loadGoogle() {
  if (!CFG.googleClientId) return;
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload = () => {
    try {
      google.accounts.id.initialize({ client_id: CFG.googleClientId, callback: onGoogle, auto_select: false });
      gReady = true;
    } catch (e) { console.warn(e); }
  };
  document.head.appendChild(s);
}
function signIn() {
  const body = $('#gBody'), act = $('#gAct');
  if (gReady) {
    body.innerHTML = '<p>Continue with your Google account. We only use your name and email to fill in your bookings and keep our customer list. <a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></p><div id="gBtn"></div>';
    act.innerHTML = '<button class="btn btn-ghost" type="button" data-close>Cancel</button>';
    openDlg('#gModal');
    google.accounts.id.renderButton($('#gBtn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'signup_with', width: 280 });
    return;
  }
  body.innerHTML = `<div class="note-box"><b>Preview mode.</b> Google sign-up switches on once the studio adds its Google Client ID in <code>js/config.js</code>. You can try the signed-in experience below with a sample profile.</div>`;
  act.innerHTML = `<button class="btn btn-google" type="button" id="gDemo">${G_ICON}Preview signed in</button><button class="btn btn-ghost" type="button" data-close>Cancel</button>`;
  openDlg('#gModal');
  $('#gDemo').onclick = () => { setUser({ name: 'Sample Customer', email: 'sample@gmail.com', picture: '', demo: true }); closeDlg('#gModal'); };
}
function setUser(u) {
  user = u;
  store.set('flax.user', u);
  if (!$('#fName').value) $('#fName').value = u.name;
  renderAccount(); renderMember();
}
function signOut() {
  user = null;
  store.del('flax.user');
  try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) {}
  renderAccount(); renderMember();
}
function avatar(u, cls) {
  return u.picture
    ? `<img src="${esc(u.picture)}" alt="" class="${cls || ''}" referrerpolicy="no-referrer">`
    : `<span class="avatar ${cls || ''}">${esc((u.name || '?').trim().charAt(0).toUpperCase())}</span>`;
}
function renderAccount() {
  $('#account').innerHTML = user
    ? `<a class="acct" href="#member">${avatar(user)}<span>${esc(user.name.split(' ')[0])}</span></a>`
    : `<button class="acct-link" type="button" data-signin>Sign up</button>`;
  $('#bookHint').innerHTML = user
    ? `Booking as <b>${esc(user.name)}</b>.`
    : `<button type="button" data-signin>Sign up with Google</button> to fill this in faster next time.`;
}
function renderMember() {
  const box = $('#memberBox');
  if (!user) {
    box.innerHTML = `<button class="btn btn-google" type="button" data-signin>${G_ICON}Sign up with Google</button><span class="small">Free. No password to remember.</span>`;
    return;
  }
  const h = store.get('flax.history', []);
  box.innerHTML = `
    <div class="profile">${avatar(user)}<div><b>${esc(user.name)}</b><small>${esc(user.email)}</small></div></div>
    ${h.length ? `<ul class="history">${h.map((b, i) => `<li><span>${esc(b.items.map(id => item(id) ? item(id).name : id).join(', '))}<br><small>${esc(prettyDate(b.date))} · RM${Number(b.total)}</small></span><button type="button" data-rebook="${i}">Book again</button></li>`).join('')}</ul>` : '<span class="small">Your bookings will show here for quick re-booking.</span>'}
    <button class="btn btn-ghost sm" type="button" id="signOut">Sign out</button>`;
  $('#signOut').onclick = signOut;
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-photo],[data-add],[data-f],[data-mode],[data-signin],[data-close],[data-rebook]');
  if (!t) return;
  if (t.dataset.photo) { const ph = CFG.gallery.photos[+t.dataset.photo]; $('#lbImg').src = ph.src; $('#lbImg').alt = ph.alt || ''; openDlg('#lb'); }
  else if (t.dataset.mode) { mode = t.dataset.mode; renderPicker(); }
  else if (t.dataset.add) { if (comboById[t.dataset.add] && !t.closest('#form')) mode = 'combo'; toggle(t.dataset.add); }
    else if (t.hasAttribute('data-signin')) signIn();
  else if (t.hasAttribute('data-close')) closeDlg('#' + t.closest('dialog').id);
  else if (t.dataset.rebook) {
    const b = store.get('flax.history', [])[+t.dataset.rebook];
    if (!b) return;
    picked = new Set(b.items.filter(item));
    renderServices(); renderCombos(); renderPicker();
    $('#book').scrollIntoView();
  }
});
$('#form').addEventListener('submit', submit);
$('#waGo').addEventListener('click', () => { saveHistory(); setTimeout(() => closeDlg('#waModal'), 300); });
$('#waClose').addEventListener('click', () => closeDlg('#waModal'));
$('#waCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#waMsg').textContent); $('#waCopy').textContent = 'Copied'; }
  catch (e) { $('#waCopy').textContent = 'Select and copy above'; }
  setTimeout(() => { $('#waCopy').textContent = 'Copy message'; }, 2000);
});
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) closeDlg('#' + d.id); }));

const menu = $('#menu'), links = $('#links');
menu.addEventListener('click', () => {
  const o = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', o);
});
links.addEventListener('click', e => { if (e.target.tagName === 'A') { links.classList.remove('open'); menu.setAttribute('aria-expanded', false); } });

/* ---------- Booking time slots ---------- */
// Barber roster (CFG.barbers): cards in #barGrid and the optional barber choice in the booking form.
function renderBarbers() {
  const R = CFG.barbers || {};
  const list = (R.list || []).filter(x => x && x.name);
  const sel = $('#fBarber');
  if (sel) {
    sel.innerHTML = '<option value="">Any barber</option>' + list.map(x => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('');
    if (!list.length) $('#barberWrap').hidden = true;
  }
  const grid = $('#barGrid');
  if (!grid) return;
  if (!list.length) { $('#barbers').hidden = true; return; }
  if ($('#barMonth')) $('#barMonth').textContent = R.month ? 'Roster for ' + R.month + '. Pick your barber when you book.' : 'Pick your barber when you book.';
  grid.innerHTML = list.map(x => `
    <article class="bar-card">
      <div class="bar-photo">${x.photo ? `<img src="${esc(x.photo)}" alt="${esc(x.name)}" loading="lazy">` : '<span>Photo</span>'}</div>
      <div class="bar-body">
        <h3>${esc(x.name)}</h3>
        ${x.specialty ? `<p>${esc(x.specialty)}</p>` : ''}
        ${x.days ? `<p class="bar-days">${esc(x.days)}</p>` : ''}
        <button type="button" class="btn btn-white sm" data-barber="${esc(x.name)}">Book with ${esc(x.name)}</button>
      </div>
    </article>`).join('');
  grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-barber]');
    if (!btn) return;
    if (sel) sel.value = btn.dataset.barber;
    markBarber();
    $('#book').scrollIntoView({ behavior: 'smooth' });
  });
  if (sel) sel.addEventListener('change', markBarber);
}
function markBarber() {
  const v = $('#fBarber') ? $('#fBarber').value : '';
  document.querySelectorAll('.bar-card').forEach(c => {
    const on = c.querySelector('[data-barber]').dataset.barber === v;
    c.classList.toggle('picked', on);
    c.querySelector('[data-barber]').textContent = on ? 'Selected' : 'Book with ' + c.querySelector('h3').textContent;
  });
}
// Outlets for the booking form: CFG.outlets (list) or the single CFG.outlet.
function renderOutlets() {
  const sel = $('#fOutlet');
  if (!sel) return;
  const list = (CFG.outlets && CFG.outlets.length ? CFG.outlets : [CFG.outlet]).filter(o => o && o.name);
  sel.innerHTML = (list.length > 1 ? '<option value="">Choose an outlet</option>' : '') +
    list.map(o => `<option value="${esc(o.name)}">${esc(o.name)}</option>`).join('');
}
function renderSlots() {
  const bk = CFG.booking || { first: '12:00', last: '21:00', step: 30 };
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const now = new Date();
  const isToday = $('#fDate').value === todayLocal();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const cur = $('#fTime').value;
  let html = '<option value="">Choose a time</option>';
  for (let t = toMin(bk.first); t <= toMin(bk.last); t += bk.step) {
    const v = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    const past = isToday && t <= nowMin;
    const off = past;
    html += `<option value="${v}"${off ? ' disabled' : ''}${v === cur && !off ? ' selected' : ''}>${prettyTime(v)}${past ? ' (passed)' : ''}</option>`;
  }
  $('#fTime').innerHTML = html;
}
$('#fDate').addEventListener('change', renderSlots);

/* ---------- Init ---------- */
if (CFG.heroImage) { $('#archIn').innerHTML = `<img src="${esc(CFG.heroImage)}" alt="Flax Hair Studio" class="arch-photo">`; }
$('#fDate').min = todayLocal();
renderOutlets();
renderBarbers();
renderSlots();
$('#fPhone').value = store.get('flax.lastPhone', '') || '';
if (user) $('#fName').value = user.name;
$('#waFab').href = '#book';
$('#waFab').removeAttribute('target');
['#fName', '#fPhone'].forEach(sel => $(sel).addEventListener('input', () => { $(sel).removeAttribute('aria-invalid'); $('#err').textContent = ''; }));
$('#footWa').href = waLink('');
$('#yr').textContent = new Date().getFullYear();
renderAll(); renderAccount(); renderMember(); loadGoogle();
}
