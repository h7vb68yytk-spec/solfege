// Piano réel : écoute au micro et reconnaissance de la note jouée (une note à la fois).
// Hauteur : algorithme YIN (de Cheveigné et Kawahara, 2002).
// Attaques : hausse du volume, ou coup de marteau (bref bloc riche en aigus, cf. Bello et al., 2005).
// Stabilité : vote sur les dernières tranches, par nom de note (l'octave n'est pas prise en compte).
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
    if (tau < 0) { // aucun creux sous le seuil (écho, bruit) : on prend le minimum global s'il reste net
      let mv = 1; for (let t = tmin; t <= tmax; t++) if (d[t] < mv) { mv = d[t]; tau = t; }
      if (mv > 0.3) return null;
    }
    // Interpolation parabolique autour du minimum
    const a = d[tau - 1], m = d[tau], c = d[tau + 1], den = a - 2 * m + c;
    const t = den ? tau + (a - c) / (2 * den) : tau;
    return { f: sr / t, c: 1 - m };
  }

  // Détecteur : reçoit des tranches de signal (~40 ms) et signale une note à chaque nouvelle attaque.
  // opt.gate : volume minimal (RMS) ; opt.tune : écart d'accord du piano en cents (+ = piano trop haut).
  function detector(sr, opt = {}) {
    const st = { gate: opt.gate || 0.004, tune: opt.tune || 0, hist: [], hhf: [], votes: [], peak: 0, dip: 1e9, tail: [], quiet: 0, armed: true, last: null,
      need: opt.need || 3, conf: opt.conf || 0.8, win: opt.win || 7, soft: false, skip: 0 };
    const pc = x => ((x % 12) + 12) % 12;
    function feed(b) {
      let s = 0, s2 = 0, s3 = 0; const n2 = b.length >> 1;
      for (let i = 0; i < b.length; i++) { const x = b[i] * b[i]; s += x; if (i >= n2) { s2 += x; const y = b[i] - b[i - 1]; s3 += y * y; } }
      // rms : volume de la tranche ; rr : volume de sa moitié la plus récente ; hf : ses aigus (le coup de marteau)
      const rms = Math.sqrt(s / b.length), rr = Math.sqrt(s2 / (b.length - n2)), hf = Math.sqrt(s3 / (b.length - n2));
      // Coup de marteau : dans la partie récente, un court bloc (≈3 ms) bien plus riche en aigus que les autres
      const B = 128, R = 1792, nb = R / B, e = [];
      for (let k = 0; k < nb; k++) { let q = 0; const o = b.length - R + k * B; for (let i = o; i < o + B; i++) { const y = b[i] - 2 * b[i - 1] + b[i - 2]; q += y * y; } e.push(q); }
      // On compare le bloc le plus fort aux blocs qui le PRÉCÈDENT (avant l'attaque)
      let im = 0; for (let k = 1; k < nb; k++) if (e[k] > e[im]) im = k;
      const pre = st.tail.concat(e.slice(0, im)).slice(-6).sort((x, y) => x - y), emed = pre.length ? pre[pre.length >> 1] : Infinity;
      const hit = e[im] > emed * (opt.hit || 8) && e[im] / B > (st.gate * 0.05) ** 2;
      st.tail = e.slice(-6);
      const ev = { rms, midi: null, cents: 0, note: null, hit };
      const h = st.hist, hh = st.hhf, prevMin = h.length >= 2 ? Math.min(...h.slice(-3)) : 0, prevHf = hh.length >= 2 ? Math.min(...hh.slice(-3)) : 0;
      h.push(rr); hh.push(hf); if (h.length > 8) { h.shift(); hh.shift(); }
      // Silence (2 tranches de suite sous le seuil) : la prochaine note sera nouvelle
      if (rms < st.gate) { if (++st.quiet >= 2) { st.armed = true; st.votes = []; } return ev; }
      st.quiet = 0;
      // Nouvelle attaque (même note rejouée) : le volume ou les aigus remontent nettement
      // ou bien, après une baisse nette (touche relâchée), le volume ET les aigus remontent ensemble
      const last = h.length >= 2 ? h[h.length - 2] : 0, lastHf = hh.length >= 2 ? hh[hh.length - 2] : 0;
      const rise = prevMin > 0 && rr > prevMin * 1.4 || prevHf > 0 && hf > prevHf * 1.8 ||
        st.dip < st.peak * 0.6 && rr > st.dip * 1.25 && rr > last * 1.15 && hf > lastHf * 1.3;
      // Un coup de marteau sans hausse de volume (note rejouée plus doucement) : la note précédente résonne
      // encore, donc on attend un peu plus avant de redonner ce même nom de note
      if (rr > st.gate * 1.5 && (rise || hit)) { st.armed = true; st.votes = []; st.peak = rr; st.dip = rr; st.soft = !rise; st.skip = 1; }
      st.peak = Math.max(st.peak, rr); st.dip = rr > st.dip ? st.dip : rr;
      if (rr >= st.peak) st.dip = rr;
      const p = yin(b, sr);
      let vote = null;
      if (p && p.c >= st.conf) {
        const m = 69 + 12 * Math.log2(p.f / 440) - st.tune / 100, mi = Math.round(m);
        // Hors de l'étendue utile (Ré1–Mi6 en notation française), ou hauteur entre deux notes (mélange de sons) : ignorée
        if (mi >= 38 && mi <= 100 && Math.abs(m - mi) <= 0.35) { ev.midi = mi; ev.cents = (m - mi) * 100; ev.f = p.f; vote = mi; }
      }
      // Vote sur les dernières tranches, par nom de note (une erreur d'octave ou une tranche ratée ne gêne pas)
      // La tranche qui chevauche l'attaque mélange l'ancienne et la nouvelle note : elle ne vote pas
      if (st.skip > 0) { st.skip--; vote = null; }
      st.votes.push(vote); if (st.votes.length > st.win) st.votes.shift();
      if (vote == null || rms < st.gate * 1.3) return ev;
      const n = st.votes.filter(v => v != null && pc(v) === pc(vote)).length;
      // Redonner le même nom de note que la fois précédente demande une confirmation de plus
      // (l'ancienne note peut encore résonner), deux de plus si l'attaque était douce
      const same = st.last != null && pc(vote) === pc(st.last), need = st.need + (same ? (st.soft ? 2 : 1) : 0);
      if (n >= need && (st.armed || st.last == null || pc(vote) !== pc(st.last))) { st.armed = false; st.last = vote; ev.note = vote; }
      return ev;
    }
    return { st, feed };
  }

  const MIC = { yin, detector };
  if (typeof module !== 'undefined') module.exports = MIC; else G.MIC = MIC;
})(typeof window !== 'undefined' ? window : globalThis);
