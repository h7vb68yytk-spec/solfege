// Module « Rythme » : lecture rythmique sur une ligne, à taper en mesure avec le métronome.
// Une cellule = une mesure, écrite en temps : « 1 » noire, « 2 » blanche, « 4 » ronde, « .5 » croche,
// « 1.5 » noire pointée, « 3 » blanche pointée, « r1 » soupir, « r2 » demi-pause.
(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const BASIC = ['1 1 1 1', '2 1 1', '1 1 2', '2 2', '4', '1 2 1'];
  const RESTS = ['1 r1 1 1', '1 1 r1 1', 'r1 1 1 1', '1 1 1 r1', '2 r2', 'r2 2', '2 1 r1', '1 r1 2'];
  const EIGHTHS = ['.5 .5 1 1 1', '1 .5 .5 1 1', '1 1 .5 .5 1', '1 1 1 .5 .5', '.5 .5 .5 .5 2', '.5 .5 1 .5 .5 1', '2 .5 .5 1'];
  const DOTS = ['1.5 .5 1 1', '1 1 1.5 .5', '1.5 .5 2', '3 1', '1.5 .5 1.5 .5'];
  const THREE = ['1 1 1', '2 1', '1 2', '3', '.5 .5 1 1', '1 .5 .5 1', '1 r1 1', 'r1 1 1', '1.5 .5 1', '2 r1'];
  const ALL4 = [...BASIC, ...RESTS, ...EIGHTHS, ...DOTS];
  const lv = (t, s, o) => Object.assign({ t, s, items: ['gen'] }, o);
  const levels = [
    lv('Noires et blanches', '4/4 · 60 à la noire · métronome', { meter: 4, tempo: 60, metro: true, cells: BASIC, must: ['2', '4'] }),
    lv('Les silences', 'Soupir et demi-pause', { meter: 4, tempo: 66, metro: true, cells: [...BASIC, ...RESTS], must: ['r1', 'r2'] }),
    lv('Les croches', 'Deux croches = 1 temps', { meter: 4, tempo: 66, metro: true, cells: [...BASIC.slice(0, 4), ...RESTS.slice(0, 4), ...EIGHTHS], must: ['.5'] }),
    lv('Les notes pointées', 'Noire pointée, blanche pointée', { meter: 4, tempo: 66, metro: true, cells: [...BASIC.slice(0, 4), ...EIGHTHS.slice(0, 3), ...DOTS], must: ['1.5', '3'] }),
    lv('Mesure à 3 temps', '3/4 · 72 à la noire', { meter: 3, tempo: 72, metro: true, cells: THREE }),
    lv('Sans métronome', 'Décompte seul, puis à vous', { meter: 4, tempo: 72, metro: false, cells: ALL4 }),
    lv('Plus vite', '4/4 et 3/4 · 92 à la noire', { meter: 0, tempo: 92, metro: true, cells: ALL4, cells3: THREE })
  ];
  const parse = (cell, b0) => cell.split(' ').map(tok => { const r = tok[0] === 'r', v = parseFloat(r ? tok.slice(1) : tok); return { v, r }; });
  // Deux mesures ; la nouveauté du niveau doit apparaître au moins une fois.
  function gen(L) {
    const meter = L.meter || (Math.random() < .5 ? 3 : 4), cells = meter === 3 ? (L.cells3 || L.cells) : L.cells;
    let a, b, g = 0;
    do { a = pick(cells); b = pick(cells); }
    while (++g < 40 && ((L.must && !L.must.some(m => (a + ' ' + b).split(' ').includes(m))) || (a === b && cells.length > 3) || /r\d$/.test(b)));
    return fromCells([a, b], meter, L.tempo, L.metro);
  }
  function fromCells(cells, meter, tempo = 60, metro = true) {
    const notes = []; let beat = 0;
    cells.forEach((c, m) => parse(c).forEach(n => { notes.push({ ...n, b: beat, m }); beat += n.v; }));
    return { notes, meter, tempo, metro, beats: beat };
  }

  // ---------- Dessin : une seule ligne ----------
  const LY = 100, INK = 'currentColor', MUS = `font-family="'Noto Music'"`;
  const COL = { ok: 'var(--acc)', near: '#d08a00', ko: 'var(--bad)', miss: 'var(--bad)', short: 'var(--bad)' };
  // opts : { st (état par note), taps [{ b (temps), c (couleur) }], head (temps de la tête de lecture) } → { w, svg, x(b) }
  function svg(r, opts = {}) {
    const st = opts.st || [];
    let x = 92, beat = 0; const xs = [], bars = [];
    r.notes.forEach((n, i) => {
      xs.push(x); x += 30 + 15 * n.v + (n.v === 1.5 || n.v === 3 ? 6 : 0); beat += n.v;
      if (Math.abs(beat % r.meter) < 1e-6 && i < r.notes.length - 1) { bars.push(x - 8); x += 14; }
    });
    const W = x + 8, xe = W - 24;
    const xAt = b => { // position horizontale d'un instant (en temps)
      if (b <= 0) return xs[0] + b * 30;
      for (let i = 0; i < r.notes.length; i++) { const n = r.notes[i], nx = i + 1 < r.notes.length ? xs[i + 1] : xe; if (b < n.b + n.v) return xs[i] + (b - n.b) / n.v * (nx - xs[i]); }
      return xe + (b - r.beats) * 30;
    };
    let o = `<line x1="14" x2="${W - 8}" y1="${LY}" y2="${LY}" stroke="${INK}" stroke-width="1.6"/>`;
    const ts = (y, t) => `<text x="44" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="30" fill="${INK}">${t}</text>`;
    o += ts(LY - 15, r.meter) + ts(LY + 15, 4);
    bars.forEach(b => o += `<line x1="${b}" x2="${b}" y1="${LY - 24}" y2="${LY + 24}" stroke="${INK}" stroke-width="2"/>`);
    o += `<line x1="${W - 16}" x2="${W - 16}" y1="${LY - 24}" y2="${LY + 24}" stroke="${INK}" stroke-width="2"/><rect x="${W - 13}" y="${LY - 24}" width="5" height="48" fill="${INK}"/>`;
    // croches groupées par deux sur un temps
    const beam = {};
    r.notes.forEach((n, i) => { const nx = r.notes[i + 1]; if (n.v === .5 && !n.r && nx && nx.v === .5 && !nx.r && Math.abs(n.b % 1) < 1e-6 && beam[i] == null) { beam[i] = i + 1; beam[i + 1] = i; } });
    r.notes.forEach((n, i) => {
      const X = xs[i], c = COL[st[i]] || INK;
      if (n.r) {
        if (n.v === 1) o += `<text x="${X}" y="${LY + 32}" text-anchor="middle" ${MUS} font-size="64" fill="${c}">\u{1D13D}</text>`;
        else if (n.v === 2) o += `<rect x="${X - 12}" y="${LY - 8}" width="24" height="8" fill="${c}"/><line x1="${X - 18}" x2="${X + 18}" y1="${LY}" y2="${LY}" stroke="${INK}" stroke-width="1.6"/>`;
        else o += `<rect x="${X - 12}" y="${LY}" width="24" height="8" fill="${c}"/>`;
        return;
      }
      if (n.v === 4) { o += `<ellipse cx="${X}" cy="${LY}" rx="11" ry="7.5" fill="none" stroke="${c}" stroke-width="3.4"/>`; return; }
      o += n.v >= 2 ? `<ellipse cx="${X}" cy="${LY}" rx="9.5" ry="6.5" transform="rotate(-22 ${X} ${LY})" fill="none" stroke="${c}" stroke-width="2.8"/>`
        : `<ellipse cx="${X}" cy="${LY}" rx="10" ry="7" transform="rotate(-22 ${X} ${LY})" fill="${c}"/>`;
      if (n.v === 1.5 || n.v === 3) o += `<circle cx="${X + 18}" cy="${LY - 5}" r="3.3" fill="${c}"/>`;
      const sx = X + 9, top = LY - 50;
      o += `<line x1="${sx}" x2="${sx}" y1="${LY - 2}" y2="${top}" stroke="${c}" stroke-width="2"/>`;
      const j = beam[i];
      if (j != null && j > i) o += `<rect x="${sx - 1}" y="${top}" width="${xs[j] - X + 2}" height="6" fill="${INK}"/>`;
      else if (n.v === .5 && j == null) o += `<path d="M${sx} ${top} c1 9 14 13 10 29" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    });
    (opts.taps || []).forEach(t => { const tx = xAt(t.b); if (tx > 6 && tx < W) o += `<path d="M${tx - 6} ${LY + 44} l6 -9 l6 9z" fill="${t.c}"/>`; });
    if (opts.head != null) { const hx = xAt(opts.head); o += `<line x1="${hx}" x2="${hx}" y1="${LY - 58}" y2="${LY + 30}" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" opacity=".8"/>`; }
    return { w: W, svg: o, xAt };
  }
  window.RHY = { levels, gen, svg, fromCells, COL };
})();
