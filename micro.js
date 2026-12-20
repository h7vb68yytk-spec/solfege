// Piano réel : écoute au micro et reconnaissance de la note jouée (une note à la fois).
// Hauteur : algorithme YIN (de Cheveigné et Kawahara, 2002). Attaques : saut brusque du volume.
(function (G) {
  // YIN : renvoie {f (Hz), c (confiance 0..1)} ou null. b : échantillons, sr : fréquence d'échantillonnage.
  let dBuf = null;
  function yin(b, sr, fmin = 55, fmax = 1400, thr = 0.15) {
    const W = Math.floor(b.length / 2), tmin = Math.max(2, Math.floor(sr / fmax)), tmax = Math.min(W - 1, Math.ceil(sr / fmin));
    if (!dBuf || dBuf.length < tmax + 2) dBuf = new Float32Array(tmax + 2);
    const d = dBuf;
    for (let t = 1; t <= tmax + 1; t++) {
      let s = 0;
      for (let j = 0; j < W; j++) { const x = b[j] - b[j + t]; s += x * x; }
      d[t] = s;
    }
    // Différence moyenne normalisée cumulée
    d[0] = 1; let run = 0;
    for (let t = 1; t <= tmax + 1; t++) { run += d[t]; d[t] = run > 0 ? d[t] * t / run : 1; }
    let tau = -1;
    for (let t = tmin; t <= tmax; t++) if (d[t] < thr) { while (t + 1 <= tmax && d[t + 1] < d[t]) t++; tau = t; break; }
    if (tau < 0) return null;
    // Interpolation parabolique autour du minimum
    const a = d[tau - 1], m = d[tau], c = d[tau + 1], den = a - 2 * m + c;
    const t = den ? tau + (a - c) / (2 * den) : tau;
    return { f: sr / t, c: 1 - m };
  }

  // Détecteur : reçoit des tranches de signal (~40 ms) et signale une note à chaque nouvelle attaque.
  // opt.gate : volume minimal (RMS) ; opt.tune : écart d'accord du piano en cents (+ = piano trop haut).
  function detector(sr, opt = {}) {
    const st = { gate: opt.gate || 0.006, tune: opt.tune || 0, hist: [], hhf: [], cand: null, stable: 0, armed: true, last: null, need: opt.need || 3 };
    function feed(b) {
      let s = 0, s2 = 0, s3 = 0; const n2 = b.length >> 1;
      for (let i = 0; i < b.length; i++) { const x = b[i] * b[i]; s += x; if (i >= n2) { s2 += x; const y = b[i] - b[i - 1]; s3 += y * y; } }
      // rms : volume de la tranche ; rr : volume de sa moitié la plus récente ; hf : ses aigus (le coup de marteau)
      const rms = Math.sqrt(s / b.length), rr = Math.sqrt(s2 / (b.length - n2)), hf = Math.sqrt(s3 / (b.length - n2));
      const h = st.hist, hh = st.hhf, prevMin = h.length >= 2 ? Math.min(...h.slice(-3)) : 0, prevHf = hh.length >= 2 ? Math.min(...hh.slice(-3)) : 0;
      h.push(rr); hh.push(hf); if (h.length > 8) { h.shift(); hh.shift(); }
      const ev = { rms, midi: null, cents: 0, note: null };
      if (rms < st.gate) { st.armed = true; st.cand = null; st.stable = 0; return ev; }
      // Nouvelle attaque (même note rejouée) : le volume remonte nettement
      if (rr > st.gate * 1.5 && (prevMin > 0 && rr > prevMin * 1.4 || prevHf > 0 && hf > prevHf * 1.8)) { st.armed = true; st.cand = null; st.stable = 0; }
      const p = yin(b, sr);
      if (!p || p.c < 0.85) { st.stable = 0; return ev; }
      const m = 69 + 12 * Math.log2(p.f / 440) - st.tune / 100, mi = Math.round(m);
      // Hors de l'étendue utile (La0–Mi7), ou hauteur entre deux notes (mélange de sons) : ignorée
      if (mi < 33 || mi > 100 || Math.abs(m - mi) > 0.35) { st.stable = 0; return ev; }
      ev.midi = mi; ev.cents = (m - mi) * 100; ev.f = p.f;
      if (mi === st.cand) st.stable++; else { st.cand = mi; st.stable = 1; }
      const pc = x => ((x % 12) + 12) % 12;
      if (st.stable >= st.need && (st.armed || st.last == null || pc(mi) !== pc(st.last))) { st.armed = false; st.last = mi; ev.note = mi; }
      return ev;
    }
    return { st, feed };
  }

  const MIC = { yin, detector };
  if (typeof module !== 'undefined') module.exports = MIC; else G.MIC = MIC;
})(typeof window !== 'undefined' ? window : globalThis);
