/*
 * Past Enlighten — saves form submissions to the admin database.
 *
 * SETUP: after deploying the backend, put its address below, e.g.
 *   var API_BASE = 'https://pastenlighten.com/pe-api';
 * While it is empty, forms work exactly as before (WhatsApp/email only).
 *
 * save() returns a Promise of the server reply (or null on failure).
 * Saving never blocks or delays WhatsApp: the request is sent in the background
 * and still completes if the visitor leaves the page.
 */
(function () {
  'use strict';
  var API_BASE = 'https://pastenlighten.com/pe-api';

  function save(kind, data, form) {
    if (!API_BASE) return Promise.resolve(null);
    var hp = form && form.querySelector('.pe-hp');          // hidden anti-spam field
    var body = JSON.stringify({ kind: kind, data: data, page: location.pathname, website: hp ? hp.value : '' });
    try {
      return fetch(API_BASE.replace(/\/+$/, '') + '/api/submissions', {
        method: 'POST',
        body: body,
        // text/plain keeps this a "simple" request (no preflight), so keepalive works in every browser
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        keepalive: body.length < 60000,
        mode: 'cors',
        credentials: 'omit'
      }).then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); })
        .then(function (j) { document.dispatchEvent(new CustomEvent('pe:saved', { detail: j })); return j; })
        .catch(function () { return null; /* offline or server down: WhatsApp still has the request */ });
    } catch (e) { return Promise.resolve(null); /* very old browser */ }
  }

  // ---- Booking & payment terms (written by the team in the admin dashboard)
  // Cached for 5 minutes per visitor. Sets window.PE_TERMS and fires a 'pe:terms' event.
  // Terms from the owner (2 January 2027). Used for any term the admin dashboard leaves empty; a term saved there wins.
  var DEFAULT_TERMS = {
    "deposit": "Half-day and one-day tours need a 20% advance. Tours of two days or more need a 30% advance. Please book half-day and one-day tours at least 5 to 6 hours before, and longer tours 7 days before (5 days at the latest).",
    "payment_methods": "Pay the advance online by Wise. You can also pay the full amount by Wise if you prefer. We send the payment details with your written quote.",
    "balance": "Half-day and one-day tours: pay the rest on the day or after the tour. Longer tours: pay the rest on the first day, when you meet Bilawal.",
    "cancellation": "Cancel 48 hours or more before your tour starts and we refund everything you have paid. Cancel 24 hours or less before, and there is no refund, because your tickets have already been bought. Between 48 and 24 hours before, message us on WhatsApp and we will confirm what applies. If you book less than 48 hours before the tour, the advance is non-refundable.",
    "date_changes": "You can change your tour date. Tell us on WhatsApp as early as you can, so we can check the new date and confirm it for you.",
    "our_cancellation": "If weather, closed roads or safety stop your tour, Bilawal will contact you and offer another date. If you would rather have a refund, you get a full refund when this is 48 hours or more before the tour. Closer to the tour than that, Bilawal will agree what happens with you directly."
  };
  var DEFAULT_LABELS = { deposit: 'Deposit to confirm a booking', payment_methods: 'How to pay from abroad', balance: 'When the rest is paid', cancellation: 'Cancellation & refunds', date_changes: 'Changing your dates', our_cancellation: 'If we have to cancel (weather, roads, safety)' };
  var DEFAULT_UPDATED = '2027-01-02T20:50:00+05:00';
  function withDefaults(j) {
    var out = { ok: true, terms: {}, labels: {}, order: ['deposit', 'payment_methods', 'balance', 'cancellation', 'date_changes', 'our_cancellation'], updated: DEFAULT_UPDATED }, k;
    for (k in DEFAULT_TERMS) { out.terms[k] = DEFAULT_TERMS[k]; out.labels[k] = DEFAULT_LABELS[k]; }
    if (j && j.ok) {
      for (k in (j.terms || {})) if (j.terms[k]) out.terms[k] = j.terms[k];
      for (k in (j.labels || {})) out.labels[k] = j.labels[k];
      if (j.order && j.order.length) out.order = j.order;
      if (j.updated && new Date(j.updated) > new Date(DEFAULT_UPDATED)) out.updated = j.updated;
    }
    return out;
  }
  var termsPromise = null;
  function terms() {
    if (termsPromise) return termsPromise;
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem('pe_terms_3') || 'null'); } catch (e) {}
    if (cached && cached.at > Date.now() - 300000) {
      window.PE_TERMS = cached.data;
      termsPromise = Promise.resolve(cached.data);
    } else if (!API_BASE) {
      termsPromise = Promise.resolve(window.PE_TERMS = withDefaults(null));
    } else {
      termsPromise = fetch(API_BASE.replace(/\/+$/, '') + '/api/terms', { mode: 'cors', credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.ok) return (window.PE_TERMS = withDefaults(null));
          window.PE_TERMS = j = withDefaults(j);
          try { sessionStorage.setItem('pe_terms_3', JSON.stringify({ at: Date.now(), data: j })); } catch (e) {}
          return j;
        })
        .catch(function () { return (window.PE_TERMS = withDefaults(null)); });
    }
    termsPromise.then(function (j) { if (j) document.dispatchEvent(new CustomEvent('pe:terms', { detail: j })); });
    return termsPromise;
  }

  // ---- Noor question log (anonymous visitor id; the server removes emails and phone numbers)
  function visitorId() {
    try {
      var v = localStorage.getItem('pe_visitor');
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('pe_visitor', v); }
      return v;
    } catch (e) { return ''; }
  }
  function logNoor(entry) {
    if (!API_BASE || !entry || !entry.question) return;
    var body = JSON.stringify({ question: String(entry.question).slice(0, 500), topic: entry.topic || 'unknown',
      answered: entry.answered !== false, answer: String(entry.answer || '').slice(0, 300), page: location.pathname, visitor: visitorId() });
    try {
      fetch(API_BASE.replace(/\/+$/, '') + '/api/noor-log', { method: 'POST', body: body, keepalive: true, mode: 'cors', credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }).catch(function () {});
    } catch (e) {}
  }

  window.PEBackend = { save: save, terms: terms, logNoor: logNoor, enabled: function () { return !!API_BASE; } };
})();
