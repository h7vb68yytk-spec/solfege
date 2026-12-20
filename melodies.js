// Module « Mélodies » : courtes phrases de 2 mesures à jouer note par note sur le clavier.
// Une note : { d (hauteur, Do4 = 28), v (durée en temps : 4 ronde, 2 blanche, 1,5 noire pointée, 1 noire, 0,5 croche) }.
// Airs traditionnels du domaine public, et Beethoven (Symphonie n° 9, 1824). Écrits en Do majeur.
(function () {
  const Y = q => 140 - q * 8, INK = 'currentColor', MUS = `font-family="'Noto Music'"`;
  const BASE = { G: 30, F: 18 };
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const C = 28, D = 29, E = 30, F = 31, G = 32, A = 33, G3 = 25;
  const ph = s => s.map(([d, v]) => ({ d, v }));
  const q = d => [d, 1], h = d => [d, 2], w = d => [d, 4], e = d => [d, .5];
  const TUNES = {
    clair1: { t: 'Au clair de la lune', n: ph([q(C), q(C), q(C), q(D), h(E), h(D)]) },
    clair2: { t: 'Au clair de la lune', n: ph([q(C), q(E), q(D), q(D), w(C)]) },
    frere1: { t: 'Frère Jacques', n: ph([q(C), q(D), q(E), q(C), q(C), q(D), q(E), q(C)]) },
    frere2: { t: 'Frère Jacques', n: ph([q(E), q(F), h(G), q(E), q(F), h(G)]) },
    frere3: { t: 'Frère Jacques', n: ph([e(G), e(A), e(G), e(F), q(E), q(C), e(G), e(A), e(G), e(F), q(E), q(C)]) },
    frere4: { t: 'Frère Jacques', n: ph([q(C), q(G3), h(C), q(C), q(G3), h(C)]) },
    twink1: { t: 'Ah ! vous dirai-je, maman', n: ph([q(C), q(C), q(G), q(G), q(A), q(A), h(G)]) },
    twink2: { t: 'Ah ! vous dirai-je, maman', n: ph([q(F), q(F), q(E), q(E), q(D), q(D), h(C)]) },
    twink3: { t: 'Ah ! vous dirai-je, maman', n: ph([q(G), q(G), q(F), q(F), q(E), q(E), h(D)]) },
    ode1: { t: 'Ode à la joie (Beethoven)', n: ph([q(E), q(E), q(F), q(G), q(G), q(F), q(E), q(D)]) },
    ode2: { t: 'Ode à la joie (Beethoven)', n: ph([q(C), q(C), q(D), q(E), [E, 1.5], e(D), h(D)]) },
    ode3: { t: 'Ode à la joie (Beethoven)', n: ph([q(C), q(C), q(D), q(E), [D, 1.5], e(C), h(C)]) }
  };
  const EASY = ['clair1', 'clair2', 'frere1', 'frere2', 'ode1', 'ode2', 'ode3'];
  const ALL = [...EASY, 'frere3', 'twink1', 'twink2', 'twink3'];
  const lv = (t, s, o) => Object.assign({ t, s }, o);
  const levels = [
    lv('Premières mélodies', 'Do à Sol · touches nommées', { clefs: ['G'], r: [28, 32], items: [...EASY, 'gen', 'gen'], lab: 'all' }),
    lv('Mélodies connues', 'Do à Do · croches · seul le Do est nommé', { clefs: ['G'], r: [28, 35], items: [...ALL, 'gen', 'gen', 'gen'], lab: 'do', eighth: true }),
    lv('Toute la portée', 'Mélodies inventées · sans repère', { clefs: ['G'], r: [26, 40], items: ['frere4', 'frere3', 'gen', 'gen', 'gen', 'gen', 'gen', 'gen'], eighth: true }),
    lv('Clé de fa', 'Les airs une octave plus bas', { clefs: ['F'], r: [19, 28], items: [...ALL, 'frere4', 'gen', 'gen', 'gen', 'gen'], eighth: true }),
    lv('Sol et fa, chrono', '2,5 secondes par note', { clefs: ['G', 'F'], r: [26, 38], items: [...ALL, 'frere4', 'gen', 'gen', 'gen', 'gen', 'gen'], eighth: true, lim: 2.5 })
  ];

  // Mélodie inventée : 2 mesures à 4 temps, mouvement surtout conjoint, fin sur Do quand c'est possible.
  const PAT = [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [2, 2], [1, 2, 1]];
  const PAT8 = [[.5, .5, 1, 1, 1], [1, 1, .5, .5, 1], [1, .5, .5, 1, 1]];
  const END = [[1, 1, 2], [2, 2], [1, 1, 1, 1], [4]];
  function invent(L, lo, hi) {
    const durs = [...pick(L.eighth && Math.random() < .5 ? PAT8 : PAT), ...pick(END)];
    const starts = []; for (let d = lo; d <= hi; d++) if ([0, 2, 4].includes(d % 7)) starts.push(d);
    let d = pick(starts.length ? starts : [lo]);
    const out = [];
    durs.forEach((v, i) => {
      if (i) {
        const r = Math.random(), step = r < .35 ? 1 : r < .7 ? -1 : r < .8 ? 0 : r < .9 ? 2 * (Math.random() < .5 ? 1 : -1) : (3 + rnd(2)) * (Math.random() < .5 ? 1 : -1);
        d += step; if (d < lo) d = lo + (lo - d); if (d > hi) d = hi - (d - hi); d = Math.max(lo, Math.min(hi, d));
      }
      if (i === durs.length - 1) { for (const s of [0, -1, 1, -2, 2]) if ((d + s) % 7 === 0 && d + s >= lo && d + s <= hi) { d += s; break; } }
      out.push({ d, v });
    });
    return out;
  }
  // key : nom d'un air ou « gen ». Rend { notes, clef, t (titre ou ''), key }
  function gen(key, L) {
    const clef = pick(L.clefs), sh = clef === 'F' ? -7 : 0;
    if (key !== 'gen' && TUNES[key]) {
      // En chrono (deux clés), un air en clé de fa est joué une octave plus bas
      return { key, clef, t: TUNES[key].t, notes: TUNES[key].n.map(n => ({ d: n.d + sh, v: n.v })) };
    }
    const [lo, hi] = clef === 'F' && !L.clefs.includes('G') ? L.r : clef === 'F' ? [18, 28] : L.clefs.includes('F') ? [28, 39] : L.r;
    return { key: 'gen', clef, t: '', notes: invent(L, lo, hi) };
  }

  // ---------- Dessin ----------
  // opts : { cur (indice de la note à jouer), st (états 'ok' / 'ko') } → { w (largeur), svg }
  function svg(m, opts = {}) {
    const base = BASE[m.clef], st = opts.st || [];
    const col = i => st[i] === 'ok' ? 'var(--acc)' : st[i] === 'ko' ? 'var(--bad)' : INK;
    // positions horizontales
    let x = 134, beat = 0;
    const xs = [], bars = [];
    m.notes.forEach((n, i) => {
      xs.push(x); x += 30 + 14 * n.v + (n.v === 1.5 ? 6 : 0); beat += n.v;
      if (Math.abs(beat % 4) < 1e-6 && i < m.notes.length - 1) { bars.push(x - 8); x += 14; }
    });
    const W = x + 8;
    let o = '';
    if (opts.cur != null && opts.cur < m.notes.length) o += `<rect x="${xs[opts.cur] - 20}" y="22" width="40" height="176" rx="10" fill="var(--acc)" opacity=".13"/>` +
      `<path d="M${xs[opts.cur] - 8} 199 l8 -10 l8 10z" fill="var(--acc)"/>`;
    for (let i = 0; i < 5; i++) o += `<line x1="14" x2="${W - 8}" y1="${Y(i * 2)}" y2="${Y(i * 2)}" stroke="${INK}" stroke-width="1.6"/>`;
    o += m.clef === 'G' ? `<text x="22" y="${Y(2) + 15}" ${MUS} font-size="64" fill="${INK}">\u{1D11E}</text>`
      : `<text x="24" y="${Y(6) + 40}" ${MUS} font-size="64" fill="${INK}">\u{1D122}</text>`;
    const ts = (y, t) => `<text x="88" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="34" fill="${INK}">${t}</text>`;
    o += ts(Y(6) + 2, 4) + ts(Y(2) + 2, 4);
    bars.forEach(b => o += `<line x1="${b}" x2="${b}" y1="${Y(8)}" y2="${Y(0)}" stroke="${INK}" stroke-width="2"/>`);
    o += `<line x1="${W - 16}" x2="${W - 16}" y1="${Y(8)}" y2="${Y(0)}" stroke="${INK}" stroke-width="2"/><rect x="${W - 13}" y="${Y(8)}" width="5" height="${Y(0) - Y(8)}" fill="${INK}"/>`;
    // croches groupées par deux sur un même temps
    const beam = {}; beat = 0;
    m.notes.forEach((n, i) => {
      const nx = m.notes[i + 1];
      if (n.v === .5 && nx?.v === .5 && Math.abs(beat % 1) < 1e-6 && beam[i] == null) { beam[i] = i + 1; beam[i + 1] = i; }
      beat += n.v;
    });
    const qOf = n => n.d - base;
    m.notes.forEach((n, i) => {
      const p = qOf(n), y = Y(p), X = xs[i], c = col(i);
      for (let l = -2; l >= p; l -= 2) o += `<line x1="${X - 17}" x2="${X + 17}" y1="${Y(l)}" y2="${Y(l)}" stroke="${INK}" stroke-width="1.6"/>`;
      for (let l = 10; l <= p; l += 2) o += `<line x1="${X - 17}" x2="${X + 17}" y1="${Y(l)}" y2="${Y(l)}" stroke="${INK}" stroke-width="1.6"/>`;
      if (n.v === 4) { o += `<ellipse cx="${X}" cy="${y}" rx="11" ry="7.5" fill="none" stroke="${c}" stroke-width="3.4"/>`; return; }
      o += n.v >= 2 ? `<ellipse cx="${X}" cy="${y}" rx="9.5" ry="6.5" transform="rotate(-22 ${X} ${y})" fill="none" stroke="${c}" stroke-width="2.8"/>`
        : `<ellipse cx="${X}" cy="${y}" rx="10" ry="7" transform="rotate(-22 ${X} ${y})" fill="${c}"/>`;
      if (n.v === 1.5 || n.v === 3) o += `<circle cx="${X + 18}" cy="${p % 2 ? y : y - 4}" r="3.3" fill="${c}"/>`;
      const j = beam[i];
      let up = p < 4, end;
      if (j != null) {
        const a = Math.min(i, j), b = Math.max(i, j), pa = qOf(m.notes[a]), pb = qOf(m.notes[b]);
        up = (pa + pb) / 2 < 4;
        end = up ? Math.min(Y(pa), Y(pb)) - 50 : Math.max(Y(pa), Y(pb)) + 50;
        if (i === a) { const x1 = up ? xs[a] + 9 : xs[a] - 9, x2 = up ? xs[b] + 9 : xs[b] - 9; o += `<rect x="${x1 - 1}" y="${up ? end : end - 6}" width="${x2 - x1 + 2}" height="6" fill="${INK}"/>`; }
      } else end = up ? y - 52 : y + 52;
      const sx = up ? X + 9 : X - 9;
      o += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -2 : 2)}" y2="${end}" stroke="${c}" stroke-width="2"/>`;
      if (n.v === .5 && j == null) o += up ? `<path d="M${sx} ${end} c1 9 14 13 10 29" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M${sx} ${end} c1 -9 14 -13 10 -29" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    });
    return { w: W, svg: o };
  }
  window.MELO = { levels, gen, svg, TUNES };
})();
