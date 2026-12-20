// Module « Théorie » : niveaux et générateur de questions à choix multiples.
// Chaque question : { prompt, svg (contenu de la portée), choices, ans (indice de la bonne réponse), why (explication), play (notes MIDI) }.
(function () {
  const NAMES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], SEMI = [0, 2, 4, 5, 7, 9, 11];
  const Y = q => 140 - q * 8, INK = 'currentColor'; // q = position sur la portée (0 = 1re ligne, Mi4 en clé de sol)
  const MUS = `font-family="'Noto Music'"`;
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const midi = d => 12 * (Math.floor(d / 7) + 1) + SEMI[d % 7];
  // 4 choix : la bonne réponse + 3 autres tirées du réservoir
  function qcm(good, pool) {
    const others = shuffle(pool.filter(x => x !== good)).slice(0, 3);
    const choices = shuffle([good, ...others]);
    return { choices, ans: choices.indexOf(good) };
  }

  // ---------- Dessin ----------
  const staff = (x1 = 14, x2 = 346) => [0, 2, 4, 6, 8].map(q => `<line x1="${x1}" x2="${x2}" y1="${Y(q)}" y2="${Y(q)}" stroke="${INK}" stroke-width="1.6"/>`).join('');
  const gclef = () => `<text x="22" y="${Y(2) + 15}" ${MUS} font-size="64" fill="${INK}">\u{1D11E}</text>`;
  function ledger(x, q) {
    let o = '';
    for (let l = -2; l >= q; l -= 2) o += `<line x1="${x - 19}" x2="${x + 19}" y1="${Y(l)}" y2="${Y(l)}" stroke="${INK}" stroke-width="1.6"/>`;
    for (let l = 10; l <= q; l += 2) o += `<line x1="${x - 19}" x2="${x + 19}" y1="${Y(l)}" y2="${Y(l)}" stroke="${INK}" stroke-width="1.6"/>`;
    return o;
  }
  // Figure de note : ronde, blanche, noire, croche, dcroche (double croche), hampe vers le haut
  function fig(k, x, q = 3, dot = false) {
    const y = Y(q);
    let o = ledger(x, q);
    if (k === 'ronde') o += `<ellipse cx="${x}" cy="${y}" rx="11" ry="7.5" fill="none" stroke="${INK}" stroke-width="3.4"/>`;
    else {
      o += k === 'blanche'
        ? `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="6.5" transform="rotate(-22 ${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.8"/>`
        : `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" transform="rotate(-22 ${x} ${y})" fill="${INK}"/>`;
      const sx = x + 9, top = y - 56;
      o += `<line x1="${sx}" x2="${sx}" y1="${y - 2}" y2="${top}" stroke="${INK}" stroke-width="2"/>`;
      const nf = k === 'croche' ? 1 : k === 'dcroche' ? 2 : 0;
      for (let i = 0; i < nf; i++) { const t = top + i * 11; o += `<path d="M${sx} ${t} c1 9 14 13 10 29" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }
    }
    if (dot) o += `<circle cx="${x + 21}" cy="${q % 2 ? y : y - 4}" r="3.3" fill="${INK}"/>`;
    return o;
  }
  // Silences : pause et demi-pause dessinées, les autres avec la police musicale
  function rest(k, x) {
    if (k === 'pause') return `<rect x="${x - 12}" y="${Y(6)}" width="24" height="8" fill="${INK}"/>`;
    if (k === 'dpause') return `<rect x="${x - 12}" y="${Y(4) - 8}" width="24" height="8" fill="${INK}"/>`;
    const g = { soupir: '\u{1D13D}', dsoupir: '\u{1D13E}', qsoupir: '\u{1D13F}' }[k];
    return `<text x="${x}" y="${Y(0)}" text-anchor="middle" ${MUS} font-size="64" fill="${INK}">${g}</text>`; // à 64 px, la ligne de base de la police = 1re ligne
  }
  // Altération centrée sur la position q (décalages mesurés dans la police : centre du ♯ et du ♮, boucle du ♭)
const ACC_DY = { '\u266F': 8.4, '\u266E': 8.5, '\u266D': 4.5 };
  const acc = (g, x, q) => `<text x="${x}" y="${Y(q) + ACC_DY[g]}" text-anchor="middle" ${MUS} font-size="64" fill="${INK}">${g}</text>`;
  const timeSig = (x, a, b) => `<text x="${x}" y="${Y(6) + 2}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="34" fill="${INK}">${a}</text>` +
    `<text x="${x}" y="${Y(2) + 2}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="34" fill="${INK}">${b}</text>`;
  const bar = x => `<line x1="${x}" x2="${x}" y1="${Y(8)}" y2="${Y(0)}" stroke="${INK}" stroke-width="2"/>`;
  const big = (txt, x = 180, y = 108, size = 22) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="${size}" fill="${INK}">${txt}</text>`;

  // ---------- Données ----------
  const FIG = [
    { k: 'ronde', look: 'tête vide, sans hampe', n: 'Ronde', pl: 'rondes', v: 4 },
    { k: 'blanche', look: 'tête vide avec une hampe', n: 'Blanche', pl: 'blanches', v: 2 },
    { k: 'noire', look: 'tête pleine avec une hampe', n: 'Noire', pl: 'noires', v: 1 },
    { k: 'croche', look: 'tête pleine, hampe et un crochet', n: 'Croche', pl: 'croches', v: .5 },
    { k: 'dcroche', look: 'tête pleine, hampe et deux crochets', n: 'Double croche', pl: 'doubles croches', v: .25 }
  ];
  const F = Object.fromEntries(FIG.map(f => [f.k, f]));
  const RESTS = [
    { k: 'pause', n: 'Pause', eq: 'ronde' }, { k: 'dpause', n: 'Demi-pause', eq: 'blanche' },
    { k: 'soupir', n: 'Soupir', eq: 'noire' }, { k: 'dsoupir', n: 'Demi-soupir', eq: 'croche' },
    { k: 'qsoupir', n: 'Quart de soupir', eq: 'dcroche' }
  ];
  const R = Object.fromEntries(RESTS.map(r => [r.k, r]));
  const dur = v => ({ 6: '6 temps', 4: '4 temps', 3: '3 temps', 2: '2 temps', 1.5: '1 temps ½', 1: '1 temps', .75: '¾ de temps', .5: '½ temps', .25: '¼ de temps' }[v]);
  const DURS = [4, 2, 1, .5, .25].map(dur), DURS_PT = [6, 3, 1.5, .75, 4, 2, 1].map(dur);
  const PAIRS = [['ronde', 'blanche'], ['ronde', 'noire'], ['ronde', 'croche'], ['blanche', 'noire'], ['blanche', 'croche'],
    ['noire', 'croche'], ['noire', 'dcroche'], ['blanche', 'dcroche'], ['croche', 'dcroche']];
  const IV = ['', '', 'Seconde', 'Tierce', 'Quarte', 'Quinte', 'Sixte', 'Septième', 'Octave'];
  const SIGNS = { diese: { n: 'Dièse', g: '\u266F', e: "Hausse la note d'un demi-ton" }, bemol: { n: 'Bémol', g: '\u266D', e: "Baisse la note d'un demi-ton" }, becarre: { n: 'Bécarre', g: '\u266E', e: "Annule l'altération précédente" } };
  const EFFECTS = [...Object.values(SIGNS).map(s => s.e), 'Allonge la note de moitié'];
  const SHARP_POS = [8, 5, 9, 6, 3, 7, 4], FLAT_POS = [4, 7, 3, 6, 2, 5, 1];
  const SHARP_N = ['Fa♯', 'Do♯', 'Sol♯', 'Ré♯', 'La♯', 'Mi♯', 'Si♯'], FLAT_N = ['Si♭', 'Mi♭', 'La♭', 'Ré♭', 'Sol♭', 'Do♭', 'Fa♭'];
  const KEYS = [
    { k: 'do', n: 'Do majeur', s: 0, f: 0 }, { k: 'sol', n: 'Sol majeur', s: 1, f: 0 }, { k: 're', n: 'Ré majeur', s: 2, f: 0 },
    { k: 'la', n: 'La majeur', s: 3, f: 0 }, { k: 'fa', n: 'Fa majeur', s: 0, f: 1 }, { k: 'sib', n: 'Si♭ majeur', s: 0, f: 2 },
    { k: 'mib', n: 'Mi♭ majeur', s: 0, f: 3 }
  ];
  const KK = Object.fromEntries(KEYS.map(x => [x.k, x]));

  // ---------- Niveaux ----------
  const L = (t, s, items, lim) => ({ t, s, items, lim });
  const levels = [
    L('Les figures de note', 'Ronde, blanche, noire, croche…', FIG.map(f => 'fig:' + f.k)),
    L('La durée des figures', 'En temps, quand la noire vaut 1 temps', FIG.map(f => 'dur:' + f.k)),
    L('Les silences', 'Pause, demi-pause, soupir…', RESTS.map(r => 'sil:' + r.k)),
    L('Les équivalences', 'Combien de croches dans une blanche ?', PAIRS.map(p => 'eq:' + p.join('-'))),
    L('Les notes pointées', 'Le point ajoute la moitié de la valeur', ['ronde', 'blanche', 'noire', 'croche'].map(k => 'pt:' + k)),
    L('La mesure', 'Chiffrage et mesures à compléter', ['ch:2', 'ch:3', 'ch:4', 'cm:2', 'cm:1', 'cm:0.5']),
    L('Les intervalles', "De la seconde à l'octave", [2, 3, 4, 5, 6, 7, 8].map(n => 'iv:' + n)),
    L('Les altérations', 'Dièse, bémol, bécarre', ['al:diese', 'al:bemol', 'al:becarre', 'ef:diese', 'ef:bemol', 'ef:becarre']),
    L('Les armures', "Gammes majeures jusqu'à 3 ♯ ou 3 ♭", KEYS.map(x => 'ar:' + x.k))
  ];
  levels.push(L('Révision générale', 'Tout mélangé · 5 s par question', levels.flatMap(l => l.items), 5));

  // ---------- Questions ----------
  function gen(key) {
    const [type, arg] = key.split(':');
    let q;
    switch (type) {
      case 'fig': {
        const f = F[arg];
        q = { prompt: 'Comment s’appelle cette figure ?', svg: staff(120, 240) + fig(f.k, 180), ...qcm(f.n, FIG.map(x => x.n)), why: `${f.n} : ${f.look}` };
        break;
      }
      case 'dur': {
        const f = F[arg];
        q = { prompt: `Combien de temps dure une ${f.n.toLowerCase()} ?`, svg: staff(120, 240) + fig(f.k, 180), ...qcm(dur(f.v), DURS), why: `${f.n} = ${dur(f.v)}` };
        break;
      }
      case 'sil': {
        const r = R[arg];
        q = { prompt: 'Comment s’appelle ce silence ?', svg: staff(120, 240) + rest(r.k, 180), ...qcm(r.n, RESTS.map(x => x.n)), why: `${r.n} : même durée qu'une ${F[r.eq].n.toLowerCase()}` };
        break;
      }
      case 'eq': {
        const [a, b] = arg.split('-').map(k => F[k]), n = a.v / b.v;
        q = { prompt: `Combien de ${b.pl} dans une ${a.n.toLowerCase()} ?`, svg: staff(60, 300) + fig(a.k, 110) + big('=', 180, Y(4), 34) + fig(b.k, 230) + big('× ?', 275, Y(4), 24),
          ...qcm(String(n), ['2', '3', '4', '6', '8', '16']), why: `1 ${a.n.toLowerCase()} = ${n} ${b.pl}` };
        break;
      }
      case 'pt': {
        const f = F[arg];
        q = { prompt: `Combien de temps dure une ${f.n.toLowerCase()} pointée ?`, svg: staff(120, 240) + fig(f.k, 172, 3, true), ...qcm(dur(f.v * 1.5), DURS_PT),
          why: `${f.n} (${dur(f.v)}) + la moitié (${dur(f.v / 2)}) = ${dur(f.v * 1.5)}` };
        break;
      }
      case 'ch': {
        const n = +arg;
        q = { prompt: `Dans une mesure à ${n}/4, combien de noires ?`, svg: staff(40, 320) + gclef() + timeSig(110, n, 4) + bar(320),
          ...qcm(String(n), ['2', '3', '4', '6']), why: `Le chiffre du haut donne le nombre de temps (${n}) ; le 4 du bas indique que la noire vaut 1 temps.` };
        break;
      }
      case 'cm': {
        // Mesure à compléter : la figure manquante vaut arg temps
        const miss = +arg, tot = miss === 2 ? 3 + rnd(2) : 2 + rnd(3);
        let rem = tot - miss; const parts = [];
        while (rem > 0) { const ok = [2, 1, .5].filter(v => v <= rem && (v > .5 || parts.length < 4)); const v = ok[rnd(ok.length)]; parts.push(v); rem -= v; }
        const seq = shuffle(parts), byV = { 2: 'blanche', 1: 'noire', .5: 'croche' };
        const n = seq.length + 1, step = Math.min(42, 190 / n);
        let svg = staff(40, 330) + gclef() + timeSig(100, tot, 4);
        seq.forEach((v, i) => { svg += fig(byV[v], 140 + i * step, 3); });
        const qx = 140 + seq.length * step;
        svg += `<rect x="${qx - 14}" y="${Y(7)}" width="28" height="${Y(1) - Y(7)}" rx="6" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="4 3"/>` + big('?', qx, Y(4), 22).replace(INK, 'var(--acc)') + bar(330);
        q = { prompt: 'Quelle figure complète la mesure ?', svg, ...qcm(F[byV[miss]].n, ['Ronde', 'Blanche', 'Noire', 'Croche']),
          why: `La mesure à ${tot}/4 compte ${tot} temps ; il manque ${dur(miss)}, soit une ${byV[miss]}.` };
        break;
      }
      case 'iv': {
        const n = +arg, d = 28 + rnd(42 - 28 - (n - 1) + 1), e = d + n - 1;
        q = { prompt: 'Quel est cet intervalle ?', svg: staff() + gclef() + fig('ronde', 170, d - 30) + fig('ronde', 260, e - 30), ...qcm(IV[n], IV.filter(Boolean)),
          why: `${NAMES[d % 7]} → ${NAMES[e % 7]} : ${n} notes en comptant les deux, soit une ${IV[n].toLowerCase()}`, play: [midi(d), midi(e)] };
        break;
      }
      case 'al': {
        const s = SIGNS[arg];
        q = { prompt: 'Comment s’appelle ce signe ?', svg: staff(120, 260) + acc(s.g, 168, 3) + fig('noire', 205, 3), ...qcm(s.n, ['Dièse', 'Bémol', 'Bécarre', 'Point']), why: `${s.g} = ${s.n.toLowerCase()}` };
        break;
      }
      case 'ef': {
        const s = SIGNS[arg];
        q = { prompt: `Que fait le ${s.n.toLowerCase()} ?`, svg: staff(120, 260) + acc(s.g, 168, 3) + fig('noire', 205, 3), ...qcm(s.e, EFFECTS), why: `${s.n} : ${s.e.toLowerCase()}` };
        break;
      }
      case 'ar': {
        const k = KK[arg];
        let svg = staff() + gclef();
        for (let i = 0; i < k.s; i++) svg += acc('\u266F', 86 + i * 17, SHARP_POS[i]);
        for (let i = 0; i < k.f; i++) svg += acc('\u266D', 86 + i * 15, FLAT_POS[i]);
        svg += bar(346);
        const why = k.s ? `${SHARP_N.slice(0, k.s).join(', ')} : la tonique est un demi-ton au-dessus du dernier dièse (${SHARP_N[k.s - 1]}).`
          : k.f === 1 ? 'Un seul bémol (Si♭) : Fa majeur.' : k.f ? `${FLAT_N.slice(0, k.f).join(', ')} : la tonique est l'avant-dernier bémol (${FLAT_N[k.f - 2]}).` : 'Aucune altération : Do majeur.';
        q = { prompt: 'Quelle gamme majeure a cette armure ?', svg, ...qcm(k.n, KEYS.map(x => x.n)), why };
        break;
      }
    }
    return q;
  }

  // Libellé court d'une question, pour la liste « à travailler »
  function label(key) {
    const [type, arg] = key.split(':');
    switch (type) {
      case 'fig': return 'Figure : ' + F[arg].n.toLowerCase();
      case 'dur': return 'Durée : ' + F[arg].n.toLowerCase();
      case 'sil': return 'Silence : ' + R[arg].n.toLowerCase();
      case 'eq': { const [a, b] = arg.split('-').map(k => F[k]); return `${b.pl} dans une ${a.n.toLowerCase()}`; }
      case 'pt': return F[arg].n + ' pointée';
      case 'ch': return `Mesure à ${arg}/4`;
      case 'cm': return 'Mesure à compléter';
      case 'iv': return 'Intervalle : ' + IV[+arg].toLowerCase();
      case 'al': return 'Signe : ' + SIGNS[arg].n.toLowerCase();
      case 'ef': return 'Rôle du ' + SIGNS[arg].n.toLowerCase();
      case 'ar': return 'Armure : ' + KK[arg].n;
    }
    return key;
  }

  window.THEORY = { levels, gen, label, draw: { Y, staff, gclef, fig, rest, acc, timeSig, bar, big } };
})();
