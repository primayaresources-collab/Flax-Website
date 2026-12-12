// Flax booking store on Firebase Firestore. Active only when FLAX_CONFIG.firebase.projectId, apiKey and appId are set.
// Each hour has a counter document in "slots" (e.g. 2027-01-05_13). A booking and its counter
// update are written together in one transaction, and the security rules cap each hour at 3.
const CFG = window.FLAX_CONFIG || {};
const FB = CFG.firebase || {};
if (FB.projectId && FB.apiKey && FB.appId) {
  try {
    const V = '13.5.0';
    const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const db = fs.getFirestore(initializeApp(FB));
    const CAP = (CFG.booking && CFG.booking.perHour) || 3;
    window.FLAX_DB = {
      cap: CAP,
      async counts(date) {
        const snap = await fs.getDocs(fs.query(fs.collection(db, 'slots'), fs.where('date', '==', date)));
        const out = {};
        snap.forEach(d => { const x = d.data(); out[x.hour] = x.count; });
        return out;
      },
      // Two customers taking the same hour at once can make one write fail; retry a few times.
      async reserve(b) {
        for (let i = 0; ; i++) {
          try { return await this.reserveOnce(b); }
          catch (e) {
            if (i >= 3 || !/permission|aborted/i.test(String(e.code || ''))) throw e;
            await new Promise(r => setTimeout(r, 150 + Math.random() * 250));
          }
        }
      },
      async reserveOnce(b) {
        const hour = b.time.slice(0, 2);
        const slotId = b.date + '_' + hour;
        const slotRef = fs.doc(db, 'slots', slotId);
        const bookRef = fs.doc(fs.collection(db, 'bookings'));
        return fs.runTransaction(db, async tx => {
          const s = await tx.get(slotRef);
          const n = s.exists() ? s.data().count : 0;
          if (n >= CAP) return { ok: false, full: true };
          if (s.exists()) tx.update(slotRef, { count: n + 1 });
          else tx.set(slotRef, { date: b.date, hour, count: 1 });
          tx.set(bookRef, {
            name: b.name, phone: b.phone, date: b.date, time: b.time, items: b.items,
            total: b.total, note: b.note || '', slot: slotId, status: 'booked', createdAt: fs.serverTimestamp()
          });
          return { ok: true };
        });
      }
    };
    document.dispatchEvent(new Event('flaxdb-ready'));
  } catch (e) {
    console.warn('Firebase booking store failed to load', e);
  }
}
