// Leçons : une par niveau et par parcours, dans le même ordre que les niveaux.
// Chaque leçon : { t: titre, h: contenu HTML (texte + illustrations SVG) }.
(function () {
  const D = window.THEORY.draw, Y = D.Y, INK = 'currentColor', ACC = 'var(--acc)';
  const MUS = `font-family="'Noto Music'"`;
  const NAMES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const BASE = { G: 30, F: 18 }; // ligne du bas : Mi4 en clé de sol, Sol2 en clé de fa
  const N = (n, o) => 'CDEFGAB'.indexOf(n) + 7 * o; // N('C',4) = 28

  const svg = (W, inner, top = 20, h = 186) => `<svg viewBox="0 ${top} ${W} ${h}" role="img" style="width:100%;max-width:${Math.round(W * 1.25)}px">${inner}</svg>`;
  const lab = (x, y, t, col = INK, size = 14, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="${w}" font-size="${size}" fill="${col}">${t}</text>`;
  const fclef = () => `<text x="24" y="${Y(6) + 40}" ${MUS} font-size="64" fill="${INK}">\u{1D122}</text>`;
  const tint = (s, col) => s.replace(/currentColor/g, col);

  // Portée avec des notes nommées. items : nombres (d) ou { d, t (étiquette), hi (surligné) }
  function notes(clef, items, step = 36) {
    const x0 = 86, W = Math.max(340, x0 + items.length * step + 16);
    let s = D.staff(14, W - 10) + (clef === 'G' ? D.gclef() : fclef());
    items.forEach((o, i) => {
      const it = typeof o === 'number' ? { d: o } : o, x = x0 + i * step + step / 2, col = it.hi ? ACC : INK;
      s += tint(D.fig('ronde', x, it.d - BASE[clef]), col) + lab(x, 197, it.t ?? NAMES[it.d % 7], col);
    });
    return svg(W, s);
  }
  // Rangée de figures ou de silences avec deux lignes de légende
  function row(list, draw, sub) {
    const W = 430, step = W / list.length;
    let s = D.staff(10, W - 10);
    list.forEach((it, i) => {
      const x = step * i + step / 2;
      const ln = it.n.split('|');
      s += draw(it, x) + ln.map((t, j) => lab(x, 180 + j * 15, t, INK, 13)).join('') + (sub ? lab(x, 182 + ln.length * 15, sub(it), ACC, 13) : '');
    });
    return svg(W, s, 20, 200);
  }
  // Clavier de 2 octaves. lab(i) renvoie l'étiquette de la touche blanche i (0 = Do), hi(i) la surligne
  // blab(i) / bhi(i) : étiquette et surlignage de la touche noire située à droite de la blanche i
  function piano(labf = i => NAMES[i % 7], hi = () => false, extra = '', blab = null, bhi = () => false) {
    const w = 24, H = 110, W = 14 * w, top = blab ? 18 : 0;
    let s = '';
    for (let i = 0; i < 14; i++) s += `<rect x="${i * w}" y="0" width="${w}" height="${H}" rx="3" fill="${hi(i) ? ACC : '#fbfbf8'}" stroke="#9a9aa3"/>` +
      `<text x="${i * w + w / 2}" y="${H - 9}" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="11" fill="${hi(i) ? '#fff' : '#15161a'}">${labf(i) || ''}</text>`;
    for (let o = 0; o < 2; o++) for (const k of [0, 1, 3, 4, 5]) {
      const i = o * 7 + k, x = (i + 1) * w - 7;
      s += `<rect x="${x}" y="0" width="14" height="${H * .6}" rx="2" fill="${bhi(i) ? ACC : '#17181c'}"/>`;
      if (blab && blab(i)) s += `<text x="${x + 7}" y="-6" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="10" fill="${bhi(i) ? ACC : INK}">${blab(i)}</text>`;
    }
    return `<svg viewBox="-2 ${-2 - top} ${W + 4} ${H + 4 + top + (extra ? 22 : 0)}" role="img" style="width:100%;max-width:440px">${s}${extra}</svg>`;
  }
  const fig = (k, x, dot) => D.fig(k, x, 3, dot);
  const tip = t => `<p class="tip">${t}</p>`;
  const P = t => `<p>${t}</p>`;
  const F = (inner, cap) => `<figure>${inner}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

  const FIGS = [{ k: 'ronde', n: 'Ronde', v: '4 temps' }, { k: 'blanche', n: 'Blanche', v: '2 temps' }, { k: 'noire', n: 'Noire', v: '1 temps' }, { k: 'croche', n: 'Croche', v: '½ temps' }, { k: 'dcroche', n: 'Double|croche', v: '¼ de temps' }];
  const RESTS = [{ k: 'pause', n: 'Pause', v: '= ronde' }, { k: 'dpause', n: 'Demi-|pause', v: '= blanche' }, { k: 'soupir', n: 'Soupir', v: '= noire' }, { k: 'dsoupir', n: 'Demi-|soupir', v: '= croche' }, { k: 'qsoupir', n: 'Quart de|soupir', v: '= double cr.' }];

  // ---------------- Parcours « Noms » ----------------
  const landmarks = F(notes('G', [{ d: N('C', 4), t: 'Do grave', hi: 1 }, { d: N('G', 4), t: 'Sol', hi: 1 }, { d: N('C', 5), t: 'Do aigu', hi: 1 }], 60), 'Trois repères en clé de sol') +
    F(notes('F', [{ d: N('F', 3), t: 'Fa', hi: 1 }, { d: N('C', 4), t: 'Do', hi: 1 }], 70), 'Deux repères en clé de fa');
  const noms = [
    { t: 'La portée et la clé de sol', h:
      P('La musique s’écrit sur une <b>portée</b> : 5 lignes, que l’on compte <b>de bas en haut</b>. Les notes se placent sur les lignes ou dans les <b>interlignes</b> (les espaces entre deux lignes).') +
      P('La <b>clé de sol</b> s’enroule autour de la <b>2e ligne</b> : la note posée sur cette ligne s’appelle <b>Sol</b>. Les autres se déduisent en montant ou en descendant d’un cran, une ligne puis un interligne, dans l’ordre Do, Ré, Mi, Fa, Sol, La, Si.') +
      F(notes('G', [N('C', 4), N('D', 4), N('E', 4), N('F', 4), { d: N('G', 4), hi: 1 }])) +
      tip('Le <b>Do</b> du début est sous la portée, traversé par un petit trait : une <b>ligne supplémentaire</b>. Le Ré se pose juste en dessous de la 1re ligne.') },
    { t: 'De Do à Do : l’octave', h:
      P('Après Sol viennent <b>La</b>, <b>Si</b>, puis à nouveau <b>Do</b>. De Do à Do, il y a 8 notes : c’est une <b>octave</b>. Le deuxième Do sonne plus aigu, mais porte le même nom.') +
      F(notes('G', [{ d: N('C', 4), hi: 1 }, N('D', 4), N('E', 4), N('F', 4), N('G', 4), N('A', 4), N('B', 4), { d: N('C', 5), hi: 1 }], 32)) +
      tip('Le Si est sur la <b>3e ligne</b>, la ligne du milieu, et le Do aigu dans le 3e interligne.') },
    { t: 'Toute la portée : lignes et interlignes', h:
      P('Pour lire vite, on retient les notes des <b>lignes</b> d’un côté, celles des <b>interlignes</b> de l’autre.') +
      F(notes('G', [N('E', 4), N('G', 4), N('B', 4), N('D', 5), N('F', 5)], 44), 'Sur les lignes : Mi, Sol, Si, Ré, Fa') +
      F(notes('G', [N('F', 4), N('A', 4), N('C', 5), N('E', 5)], 50), 'Dans les interlignes : Fa, La, Do, Mi') +
      tip('Les notes des lignes, Mi-Sol-Si-Ré-Fa, se suivent en sautant une note à chaque fois. Celles des interlignes aussi.') },
    { t: 'Les lignes supplémentaires', h:
      P('Quand une note est trop grave ou trop aiguë pour la portée, on ajoute de petites <b>lignes supplémentaires</b>. On continue simplement à compter : ligne, interligne, ligne…') +
      F(notes('G', [N('A', 3), N('B', 3), { d: N('C', 4), hi: 1 }], 50), 'En dessous : La, Si, Do') +
      F(notes('G', [N('G', 5), { d: N('A', 5), hi: 1 }, N('B', 5), { d: N('C', 6), hi: 1 }], 46), 'Au-dessus : Sol, La, Si, Do') +
      tip('Une ligne supplémentaire au-dessus = <b>La</b> ; deux = <b>Do</b>. Une en dessous = <b>Do</b>.') },
    { t: 'La clé de fa', h:
      P('La <b>clé de fa</b> sert aux sons graves (main gauche du piano, violoncelle…). Ses deux points encadrent la <b>4e ligne</b> : c’est la ligne du <b>Fa</b>.') +
      F(notes('F', [N('C', 3), N('D', 3), N('E', 3), { d: N('F', 3), hi: 1 }, N('G', 3), N('A', 3), N('B', 3), N('C', 4)], 30)) +
      P('Lignes : Sol, Si, Ré, <b>Fa</b>, La. Interlignes : La, Do, Mi, Sol.') +
      tip('Le Do aigu de ce niveau est juste <b>au-dessus</b> de la portée, sur une ligne supplémentaire : c’est le même Do que le Do grave de la clé de sol.') },
    { t: 'Clé de fa : lignes supplémentaires', h:
      P('Comme en clé de sol, on prolonge la portée avec des lignes supplémentaires.') +
      F(notes('F', [N('E', 2), { d: N('F', 2), hi: 1 }, N('G', 2)], 50), 'En dessous : Mi, Fa, puis Sol sur la 1re ligne') +
      F(notes('F', [{ d: N('C', 4), hi: 1 }, N('D', 4), N('E', 4)], 50), 'Au-dessus : Do, Ré, Mi') +
      tip('Une ligne supplémentaire en dessous de la clé de fa = <b>Mi</b> ; une au-dessus = <b>Do</b>.') },
    { t: 'Deux clés mélangées', h:
      P('Désormais, la clé change d’une note à l’autre. <b>Regardez toujours la clé en premier</b> : la même position ne donne pas la même note.') +
      F(notes('G', [{ d: N('G', 4), t: 'Sol', hi: 1 }], 80), '2e ligne en clé de sol : Sol') +
      F(notes('F', [{ d: N('B', 2), t: 'Si', hi: 1 }], 80), '2e ligne en clé de fa : Si') +
      tip('À position égale, le nom en clé de fa <b>avance de deux notes</b> : Sol devient Si, La devient Do, Mi devient Sol…') },
    { t: 'Lire vite : les repères', h:
      P('Le temps est maintenant limité à <b>4 secondes</b>. Plutôt que de compter depuis le bas, partez du repère le plus proche.') + landmarks +
      tip('Visez d’abord la justesse : la vitesse vient avec la répétition. Les notes ratées reviennent plus souvent.') },
    { t: 'Tout, très vite', h:
      P('Dernier niveau : les deux clés, avec les lignes supplémentaires, en <b>2,5 secondes</b>. Mêmes repères qu’avant, en y ajoutant les lignes supplémentaires.') + landmarks +
      tip('Clé de sol : 2 lignes supplémentaires au-dessus = Do. Clé de fa : 1 ligne supplémentaire en dessous = Mi.') }
  ];

  // ---------------- Parcours « Clavier » ----------------
  const isDo = i => i % 7 === 0, isFa = i => i % 7 === 3;
  const clavier = [
    { t: 'Se repérer sur le clavier', h:
      P('Les touches <b>noires</b> sont groupées par <b>2</b> puis par <b>3</b>, et ce motif se répète tout le long du clavier. C’est le meilleur repère.') +
      P('Le <b>Do</b> est la touche blanche juste <b>à gauche du groupe de 2 noires</b>. Les touches blanches suivantes : Ré, Mi, Fa, Sol, La, Si, puis Do à nouveau.') +
      F(piano(i => NAMES[i % 7], isDo)) +
      tip('Ici, toutes les touches portent leur nom. Lisez la note sur la portée, puis touchez la touche qui porte ce nom.') },
    { t: 'Retrouver les notes depuis Do', h:
      P('Seul le Do reste écrit. Pour les autres notes, comptez depuis le Do, ou utilisez un second repère : le <b>Fa</b> est juste <b>à gauche du groupe de 3 noires</b>.') +
      F(piano(i => isDo(i) ? 'Do' : isFa(i) ? 'Fa' : '', i => isDo(i) || isFa(i))) +
      tip('Ré est <b>entre</b> les 2 noires ; Sol et La sont <b>entre</b> les 3 noires.') },
    { t: 'Sans repère écrit', h:
      P('Plus aucun nom sur les touches : seuls comptent les groupes de touches noires.') +
      F(piano(() => '', () => false)) +
      P('Rappel : Do à gauche du groupe de 2, Fa à gauche du groupe de 3. Les touches sont jugées justes dans n’importe quelle octave.') +
      tip('Pas de touches noires entre <b>Mi et Fa</b>, ni entre <b>Si et Do</b>.') },
    { t: 'La clé de fa au clavier', h:
      P('Les notes en clé de fa se jouent <b>plus à gauche</b> sur un vrai piano (plus grave), mais elles portent les mêmes noms. Dans cet exercice, n’importe quelle octave est acceptée.') +
      F(notes('F', [N('C', 3), N('D', 3), N('E', 3), { d: N('F', 3), hi: 1 }, N('G', 3), N('A', 3), N('B', 3), N('C', 4)], 30)) +
      tip('Les deux points de la clé de fa encadrent la ligne du <b>Fa</b> : sur le clavier, à gauche du groupe de 3 noires.') },
    { t: 'Deux clés au clavier', h:
      P('La clé change d’une note à l’autre : lisez la clé, nommez la note dans votre tête, puis trouvez la touche.') + landmarks +
      tip('Rappel : à position égale, le nom avance de deux notes en clé de fa (Sol en clé de sol devient Si en clé de fa).') },
    { t: 'Au chrono', h:
      P('4 secondes par note. Gardez le regard sur la partition et repérez les touches par les groupes de noires, sans chercher les noms.') +
      F(piano(() => '', i => isDo(i) || isFa(i))) +
      tip('Objectif : garder l’œil sur la partition pendant que la main trouve la touche grâce aux repères.') },
    { t: 'Jouer à la bonne hauteur', h:
      P('Jusqu’ici, n’importe quel Do convenait. Désormais, il faut la touche <b>exacte</b> : le clavier passe à <b>deux octaves</b>. Sur un téléphone, <b>tournez-le à l’horizontale</b>.') +
      P('Le Do écrit sous la portée en clé de sol, sur une ligne supplémentaire, est le <b>Do du milieu</b> du piano. En France, on l’appelle <b>Do3</b> (C4 en notation anglo-saxonne). Chaque Do ouvre une nouvelle octave : Do3, Ré3… Si3, puis Do4.') +
      F(notes('G', [{ d: N('C', 4), t: 'Do3', hi: 1 }, N('E', 4), N('G', 4), N('B', 4), { d: N('C', 5), t: 'Do4', hi: 1 }, N('E', 5), N('G', 5)], 34)) +
      F(piano(i => i % 7 === 0 ? 'Do' + (3 + i / 7) : '', isDo)) +
      tip('Le Do4 est dans le 3e interligne : une octave au-dessus du Do du milieu.') },
    { t: 'Les octaves graves', h:
      P('En clé de fa, on joue à <b>gauche</b> du Do du milieu. La ligne des deux points de la clé est <b>Fa2</b> ; le Do du milieu (Do3) est juste au-dessus de la portée.') +
      F(notes('F', [{ d: N('C', 2), t: 'Do1', hi: 1 }, N('E', 2), N('G', 2), { d: N('C', 3), t: 'Do2', hi: 1 }, { d: N('F', 3), t: 'Fa2' }, N('A', 3), { d: N('C', 4), t: 'Do3' }], 34)) +
      F(piano(i => i % 7 === 0 ? 'Do' + (1 + i / 7) : '', isDo)) +
      tip('Ici, le clavier va de Do1 à Si2. Repérez d’abord dans quelle octave est la note, puis la touche.') },
    { t: 'Autour du Do du milieu', h:
      P('Les deux clés se rejoignent au <b>Do3</b>. Il s’écrit sous la portée en clé de sol, et au-dessus en clé de fa : c’est la <b>même touche</b>.') +
      F(notes('G', [{ d: N('C', 4), t: 'Do3', hi: 1 }, N('D', 4), N('E', 4)], 50), 'En clé de sol') +
      F(notes('F', [N('A', 3), N('B', 3), { d: N('C', 4), t: 'Do3', hi: 1 }], 50), 'En clé de fa') +
      F(piano(i => i === 7 ? 'Do3' : '', i => i === 7)) +
      tip('Seul Do3 est indiqué sur le clavier : à gauche, les notes de la clé de fa ; à droite, celles de la clé de sol.') },
    { t: 'Les dièses', h:
      P('Un <b>dièse ♯</b> monte la note d’un <b>demi-ton</b> : on joue la touche <b>juste à droite</b>. Pour Do, Ré, Fa, Sol et La, c’est une touche noire.') +
      F(piano(i => NAMES[i % 7], () => false, '', i => NAMES[i % 7] + '♯', i => i < 7)) +
      tip('Le nom de la touche noire vient de sa voisine blanche de gauche : la noire à droite de Fa est Fa♯.') },
    { t: 'Les bémols', h:
      P('Un <b>bémol ♭</b> descend la note d’un <b>demi-ton</b> : on joue la touche <b>juste à gauche</b>.') +
      F(piano(i => NAMES[i % 7], () => false, '', i => NAMES[(i + 1) % 7] + '♭', i => i < 7)) +
      tip('Chaque touche noire a donc deux noms : celle entre Do et Ré est à la fois <b>Do♯</b> et <b>Ré♭</b>.') },
    { t: 'Dièses et bémols mélangés', h:
      P('Dièses et bémols arrivent maintenant au hasard, avec 5 secondes par note. Lisez d’abord la note, puis l’altération : <b>♯ à droite</b>, <b>♭ à gauche</b>.') +
      F(piano(i => NAMES[i % 7], () => false, '', i => [NAMES[i % 7] + '♯', '', NAMES[(i + 1) % 7] + '♭'][Math.floor(i / 7) * 2], i => true)) +
      tip('Deux noms pour une même touche (Do♯ et Ré♭, Fa♯ et Sol♭…) : on parle de notes <b>enharmoniques</b>.') }
  ];

  // ---------------- Parcours « Théorie » ----------------
  const eqTree = `<table class="eq"><tr><td>1 ronde</td><td>=</td><td>2 blanches</td></tr><tr><td>1 blanche</td><td>=</td><td>2 noires</td></tr><tr><td>1 noire</td><td>=</td><td>2 croches</td></tr><tr><td>1 croche</td><td>=</td><td>2 doubles croches</td></tr></table>`;
  const theorie = [
    { t: 'Les figures de note', h:
      P('La <b>forme</b> d’une note indique sa <b>durée</b>. On distingue la tête (vide ou pleine), la hampe (le trait vertical) et les crochets.') +
      F(row(FIGS, (f, x) => fig(f.k, x))) +
      tip('Plus il y a d’« ajouts » (tête pleine, hampe, crochets), plus la note est courte.') },
    { t: 'La durée des figures', h:
      P('On mesure les durées en <b>temps</b>. En général, la <b>noire vaut 1 temps</b>. Chaque figure vaut <b>la moitié</b> de la précédente.') +
      F(row(FIGS, (f, x) => fig(f.k, x), f => f.v)) +
      tip('Ronde 4, blanche 2, noire 1, croche ½, double croche ¼ : on divise par 2 à chaque fois.') },
    { t: 'Les silences', h:
      P('Un <b>silence</b> indique de ne pas jouer pendant une durée. Chaque figure de note a son silence de même durée.') +
      F(row(RESTS, (r, x) => D.rest(r.k, x), r => r.v)) +
      tip('La <b>pause</b> est « lourde » : elle pend <b>sous</b> la 4e ligne. La <b>demi-pause</b> est « légère » : elle est posée <b>sur</b> la 3e ligne.') },
    { t: 'Les équivalences', h:
      P('Puisque chaque figure vaut deux fois la suivante, on peut toujours les échanger.') + eqTree +
      P('Exemple : une blanche = 2 noires = <b>4 croches</b>. Une ronde = 4 noires = 8 croches = <b>16 doubles croches</b>.') +
      tip('Pour « combien de B dans un A ? », divisez la durée de A par celle de B : blanche (2) ÷ croche (½) = 4.') },
    { t: 'Les notes pointées', h:
      P('Un <b>point</b> placé après une note <b>ajoute la moitié de sa valeur</b>.') +
      F(svg(340, D.staff(10, 330) + fig('blanche', 60, true) + D.big('=', 120, Y(4), 30) + fig('blanche', 170) + D.big('+', 225, Y(4), 30) + fig('noire', 280) +
        lab(60, 182, '3 temps', ACC, 13) + lab(170, 182, '2 temps', INK, 13) + lab(280, 182, '1 temps', INK, 13))) +
      P('Ronde pointée = 6 temps ; blanche pointée = 3 ; noire pointée = 1 temps ½ ; croche pointée = ¾ de temps.') +
      tip('Valeur pointée = valeur × 1,5.') },
    { t: 'La mesure', h:
      P('La musique est découpée en <b>mesures</b>, séparées par des <b>barres de mesure</b>. Le <b>chiffrage</b>, au début, dit ce que contient chaque mesure.') +
      F(svg(340, D.staff(14, 330) + D.gclef() + D.timeSig(100, 3, 4) + fig('noire', 160) + fig('noire', 215) + fig('noire', 270) + D.bar(320) +
        lab(160, 182, '1', ACC) + lab(215, 182, '2', ACC) + lab(270, 182, '3', ACC))) +
      P('Le chiffre du <b>haut</b> = le nombre de temps (ici 3). Le <b>4</b> du bas = l’unité de temps est la noire. En 4/4, il y a 4 noires par mesure ; en 2/4, 2.') +
      tip('Pour compléter une mesure, comptez les temps déjà présents, puis cherchez la figure qui vaut ce qui manque.') },
    { t: 'Les intervalles', h:
      P('Un <b>intervalle</b> est la distance entre deux notes. Pour le nommer, on <b>compte les notes</b>, la première et la dernière comprises.') +
      F(notes('G', [{ d: N('C', 4), t: '1 Do', hi: 1 }, { d: N('D', 4), t: '2' }, { d: N('E', 4), t: '3 Mi', hi: 1 }], 56), 'Do → Mi : 3 notes = une tierce') +
      P('2 = seconde, 3 = tierce, 4 = quarte, 5 = quinte, 6 = sixte, 7 = septième, 8 = octave.') +
      tip('Sur la portée : deux notes sur des lignes voisines (ou des interlignes voisins) forment une <b>tierce</b>.') },
    { t: 'Les altérations', h:
      P('Une <b>altération</b> placée devant une note modifie sa hauteur d’un <b>demi-ton</b> (la plus petite distance au piano, entre deux touches voisines).') +
      F(svg(340, D.staff(10, 330) + D.acc('\u266F', 40, 3) + fig('noire', 75) + D.acc('\u266D', 150, 3) + fig('noire', 185) + D.acc('\u266E', 255, 3) + fig('noire', 290) +
        lab(60, 182, 'Dièse', INK, 13) + lab(170, 182, 'Bémol', INK, 13) + lab(275, 182, 'Bécarre', INK, 13) +
        lab(60, 199, '+ ½ ton', ACC, 13) + lab(170, 199, '− ½ ton', ACC, 13) + lab(275, 199, 'annule', ACC, 13))) +
      P('Une altération reste valable <b>jusqu’à la fin de la mesure</b>. Le bécarre ramène la note à son état naturel.') +
      tip('Entre Mi et Fa, et entre Si et Do, il n’y a qu’un demi-ton : pas de touche noire entre elles.') },
    { t: 'Les armures', h:
      P('L’<b>armure</b> regroupe, juste après la clé, les altérations valables pendant <b>tout le morceau</b>. Elle indique la tonalité.') +
      P('Les dièses arrivent toujours dans l’ordre <b>Fa, Do, Sol, Ré, La, Mi, Si</b> ; les bémols dans l’ordre inverse : <b>Si, Mi, La, Ré, Sol, Do, Fa</b>.') +
      F(svg(340, D.staff(14, 330) + D.gclef() + [8, 5, 9].map((q, i) => D.acc('\u266F', 90 + i * 17, q)).join('') + lab(110, 197, 'Fa♯ Do♯ Sol♯', ACC, 13) +
        [4, 7, 3].map((q, i) => D.acc('\u266D', 220 + i * 15, q)).join('') + lab(237, 197, 'Si♭ Mi♭ La♭', ACC, 13))) +
      P('Pour trouver la gamme majeure : avec des <b>dièses</b>, montez d’un demi-ton depuis le dernier dièse (Fa♯ → <b>Sol</b> majeur) ; avec des <b>bémols</b>, prenez l’avant-dernier bémol (Si♭ Mi♭ → <b>Si♭</b> majeur). Un seul bémol : <b>Fa</b> majeur. Rien : <b>Do</b> majeur.') +
      tip('L’ordre des bémols, c’est l’ordre des dièses lu <b>à l’envers</b>. Il suffit donc d’en retenir un.') },
    { t: 'Révision générale', h:
      P('Toutes les notions sont mélangées, avec <b>5 secondes</b> par question. En cas d’erreur, lisez l’explication : la question reviendra plus souvent.') +
      F(row(FIGS, (f, x) => fig(f.k, x), f => f.v)) +
      tip('Vous pouvez rouvrir la leçon de n’importe quel niveau déjà débloqué en le sélectionnant dans la liste, puis « Revoir la leçon ».') }
  ];

  // ---------- Mélodies ----------
  const mel = (key, clef = 'G', sh = 0) => { const T = window.MELO.TUNES[key]; const r = window.MELO.svg({ clef, notes: T.n.map(n => ({ d: n.d + sh, v: n.v })) }); return svg(r.w, r.svg); };
  const melodies = [
    { t: 'Lire une mélodie', h:
      P('Une <b>mélodie</b> se lit de gauche à droite, comme une phrase. Les <b>barres de mesure</b> la découpent en mesures ; le <b>4/4</b> du début indique 4 temps par mesure.') +
      F(mel('clair1') + '<figcaption>Le début d’« Au clair de la lune » : Do Do Do Ré | Mi Ré</figcaption>') +
      P('La forme de la note donne sa <b>durée</b> : noire = 1 temps, blanche (tête vide) = 2 temps, ronde (sans hampe) = 4 temps. La hampe monte ou descend selon la place de la note : cela ne change rien à la hauteur.') +
      P('Dans l’exercice, jouez les notes <b>une par une</b> sur le clavier. La note à jouer est surlignée, avec un repère dessous. Une mélodie est réussie avec <b>au plus une erreur</b> ; à la fin, elle est rejouée en rythme.') +
      tip('Les airs connus ne gardent pas leur titre affiché : il apparaît à la fin. Essayez de les reconnaître en les jouant !') },
    { t: 'Monter, descendre, sauter', h:
      P('Avant de jouer, regardez le <b>dessin</b> de la mélodie : les notes montent, descendent, se répètent, ou font un <b>saut</b>. Quand deux notes sont voisines sur la portée (ligne puis interligne), elles sont aussi voisines sur le clavier.') +
      F(mel('ode1') + '<figcaption>« Ode à la joie » : Mi Mi Fa Sol | Sol Fa Mi Ré, ça monte puis ça redescend</figcaption>') +
      P('Nouveauté : les <b>croches</b> durent ½ temps. Deux croches sont souvent reliées par une <b>barre</b> et font ensemble 1 temps. Une noire suivie d’un <b>point</b> dure 1 temps ½.') +
      F(mel('frere3') + '<figcaption>« Frère Jacques » : Sol La Sol Fa Mi Do, deux fois</figcaption>') +
      tip('Une note répétée se rejoue sur la même touche : pas besoin de la relire, il suffit de voir qu’elle est à la même hauteur.') },
    { t: 'Toute la portée', h:
      P('Les mélodies utilisent maintenant toute la portée, avec quelques <b>lignes supplémentaires</b> en dessous et au-dessus. La plupart sont <b>inventées</b> : impossible de les jouer de mémoire, il faut lire.') +
      F(mel('frere4') + '<figcaption>« Frère Jacques » : Do Sol Do… le Sol est sous le Do du milieu</figcaption>') +
      tip('Pour une note éloignée, partez d’un repère connu (Do sur la ligne supplémentaire en bas, Sol sur la 2<sup>e</sup> ligne) et comptez.') },
    { t: 'Mélodies en clé de fa', h:
      P('Les mêmes airs, <b>une octave plus bas</b>, écrits en <b>clé de fa</b>. Le Fa de référence est sur la 4<sup>e</sup> ligne, entre les deux points de la clé.') +
      F(mel('clair1', 'F', -7) + '<figcaption>« Au clair de la lune » en clé de fa : Do Do Do Ré | Mi Ré</figcaption>') +
      tip('En clé de fa, le Do grave est dans le 2<sup>e</sup> interligne en partant du bas. Le dessin de la mélodie reste le même qu’en clé de sol.') },
    { t: 'Lire en avance', h:
      P('Dernière étape : <b>2,5 secondes par note</b>, en clé de sol et en clé de fa. Le temps écoulé compte comme une erreur.') +
      P('Le secret des bons lecteurs : pendant que les doigts jouent une note, les yeux lisent <b>déjà la suivante</b>.') +
      F(mel('twink1') + '<figcaption>« Ah ! vous dirai-je, maman » : Do Do Sol Sol | La La Sol</figcaption>') +
      tip('Repérez d’abord la clé, puis la première note ; le reste se lit par mouvements (monte, descend, répète).') }
  ];

  // ---------- Rythme ----------
  const rh = (cells, meter = 4) => { const r = window.RHY.svg(window.RHY.fromCells(cells, meter)); return `<svg viewBox="0 30 ${r.w} 125" role="img" style="width:100%;max-width:${Math.round(r.w * 1.25)}px">${r.svg}</svg>`; };
  const rythme = [
    { t: 'Noires et blanches', h:
      P('Le <b>rythme</b>, c’est la durée des notes. Il s’appuie sur une <b>pulsation</b> régulière, comme le tic-tac du métronome : chaque clic est un <b>temps</b>.') +
      F(rh(['1 1 2', '4']), 'Noire = 1 temps · blanche = 2 temps · ronde = 4 temps') +
      P('Ici, les notes sont écrites sur <b>une seule ligne</b> : seule la durée compte. Le <b>4/4</b> indique 4 temps par mesure.') +
      P('Dans l’exercice : touchez le grand bouton, écoutez <b>une mesure de décompte</b> (1, 2, 3, 4 ; le premier clic est plus aigu), puis tapez <b>au début de chaque note</b>. Gardez le doigt appuyé pendant les blanches et les rondes. Le bouton « Écouter le rythme » le joue d’abord pour vous.') +
      tip('Comptez à voix haute « 1, 2, 3, 4 » en même temps que le métronome : c’est la meilleure façon de rester en place.') },
    { t: 'Les silences', h:
      P('Un <b>silence</b> se compte comme une note, mais sans jouer. Le <b>soupir</b> vaut 1 temps (comme la noire), la <b>demi-pause</b> 2 temps (comme la blanche) : c’est un petit rectangle posé <b>sur</b> la ligne.') +
      F(rh(['1 r1 1 1', '2 r2']), 'Noire, soupir, noire, noire | blanche, demi-pause') +
      tip('Pendant un silence, ne tapez pas mais continuez à compter. Une frappe en trop compte comme une erreur.') },
    { t: 'Les croches', h:
      P('Une <b>croche</b> dure <b>½ temps</b>. Deux croches reliées par une barre font donc 1 temps, comme une noire.') +
      F(rh(['1 .5 .5 1 1', '.5 .5 .5 .5 2']), 'Comptez « 1, 2 et, 3, 4 » puis « 1 et 2 et 3, (4) »') +
      tip('Dites « et » entre deux temps : la première croche tombe sur le chiffre, la deuxième sur le « et ».') },
    { t: 'Les notes pointées', h:
      P('Le <b>point</b> ajoute la moitié de la durée : <b>noire pointée</b> = 1 temps ½, <b>blanche pointée</b> = 3 temps.') +
      F(rh(['1.5 .5 1 1', '3 1']), 'Noire pointée et croche, noire, noire | blanche pointée, noire') +
      P('La noire pointée est presque toujours suivie d’une croche : ensemble, elles font 2 temps. Tapez sur « 1 », puis sur le « et » du 2<sup>e</sup> temps.') +
      tip('Pensez « 1, 2 et » : la noire pointée couvre « 1, 2 », la croche tombe sur « et ».') },
    { t: 'La mesure à 3 temps', h:
      P('Le chiffre du haut indique le <b>nombre de temps par mesure</b>. En <b>3/4</b>, il y a 3 temps : c’est la mesure de la valse. Le premier temps est le plus marqué.') +
      F(rh(['1 1 1', '3'], 3), 'Trois noires | une blanche pointée remplit la mesure') +
      tip('Le décompte ne dure plus que 3 clics : écoutez bien « 1, 2, 3 » avant de démarrer.') },
    { t: 'Sans métronome', h:
      P('Le métronome ne joue plus que le <b>décompte</b>. Ensuite, c’est à vous de garder la pulsation régulière, sans accélérer ni ralentir.') +
      F(rh(['1 1 .5 .5 1', '1.5 .5 2'])) +
      tip('Battez la mesure avec le pied ou hochez la tête : une pulsation dans le corps aide à tenir le tempo.') },
    { t: 'Plus vite', h:
      P('Tempo plus rapide (<b>92</b> à la noire), avec des mesures à 4 et à 3 temps mélangées.') +
      P('Avant de démarrer, lisez d’abord le <b>chiffre de la mesure</b>, puis repérez les passages délicats (croches, notes pointées, silences).') +
      tip('Le tempo s’écrit « 92 à la noire » : 92 noires par minute, soit un peu plus d’une par seconde.') }
  ];

  window.COURS = { noms, clavier, theorie, melodies, rythme };
})();
