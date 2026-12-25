// Scénarios des vidéos de lancement (format vertical 9:16, 15 à 30 s).
// Chaque fait affiché est vérifié : caps calculés (formule du cap initial orthodromique), réponses lues dans les verdicts du jeu.
// Les séquences « phone » sont de vraies parties filmées sur le site (scripts/marketing/record.js), aux temps indiqués.
const ANCH = { name: 'Anchorage', lat: 61.218, lon: -149.9 };
const CAIRE = { name: 'Le Caire', lat: 30.044, lon: 31.236 };
const CAIRO = { ...CAIRE, name: 'Cairo' };
const EXT = [[18, 12], [-128, 83]];
const PACIFIC = [-118, 0];

const VIDEOS = [
  {
    id: 'fr-01-anchorage-le-caire', title: 'Anchorage → Le Caire', lang: 'fr', game: 'boussole', seed: 11, thumbAt: 1.4,
    scenes: [
      { kind: 'card', dur: 2.6, kicker: 'Question de géo', text: 'Anchorage → Le Caire.\nTu vises <em>où</em> ?' },
      { kind: 'map', dur: 6.4, text: 'Sur la carte :\n<em>ouest-sud-ouest.</em>', a: ANCH, b: CAIRE, extent: EXT, rotate: PACIFIC,
        flat: 'ligne droite sur une carte classique : cap 256°', round: 'vrai plus court chemin : cap 359° (nord)',
        sub: 'Sur une Terre ronde, le plus court chemin part <b>plein nord</b> et passe tout près du pôle Nord.' },
      { kind: 'phone', clip: 'boussole', from: 11.6, to: 16.9, kicker: 'Boussole', text: 'On vise le nord…\n<em>100/100.</em>' },
      { kind: 'phone', clip: 'boussole', from: 16.9, to: 18.9, hold: 0.6, kicker: 'Chaque jour', text: '3 caps à viser.\n<em>Et toi ?</em>' },
      { kind: 'outro', dur: 3.4, text: '5 jeux par jour,\nà minuit chez toi.', sub: 'Gratuit · sans inscription' },
    ],
  },
  {
    id: 'fr-02-globe', title: 'Place la ville sur le globe', lang: 'fr', game: 'globe', seed: 5,
    scenes: [
      { kind: 'card', dur: 2.4, kicker: 'Sans carte plate', text: 'Place <em>Panama</em>\nsur un globe.' },
      { kind: 'phone', clip: 'globe', from: 1.0, to: 7.6, speed: 1.2, kicker: 'Globe', text: 'On fait tourner,\non vise, <em>on plante.</em>' },
      { kind: 'phone', clip: 'globe', from: 8.0, to: 12.6, speed: 1.15, kicker: 'Manche 2', text: 'Tunis : <em>107 km</em> d’écart.' },
      { kind: 'phone', clip: 'globe', from: 21.2, to: 23.3, hold: 0.6, kicker: 'Score', text: 'Trois villes.\n<em>Ton score ?</em>' },
      { kind: 'outro', dur: 3.4, text: 'Un jeu de lieux, de dates\net de chiffres, chaque jour.', sub: 'Gratuit · sans inscription' },
    ],
  },
  {
    id: 'fr-03-nuee', title: 'Combien de points ?', lang: 'fr', game: 'nuee', seed: 8, energy: 1.2,
    scenes: [
      { kind: 'card', dur: 2.4, kicker: 'Un coup d’œil', text: 'Combien de points ?\nTu as <em>2 secondes.</em>' },
      { kind: 'phone', clip: 'nuee', from: 1.0, to: 9.6, speed: 1.15, kicker: 'Nuée', text: 'Ne compte pas.\n<em>Estime.</em>' },
      { kind: 'phone', clip: 'nuee', from: 10.4, to: 17.6, speed: 1.15, kicker: 'Manche 2', text: 'Les amas trompent :\nregroupés, ils <em>paraissent moins nombreux.</em>' },
      { kind: 'phone', clip: 'nuee', from: 27.6, to: 29.6, hold: 0.6, kicker: 'Score', text: 'Et toi, <em>combien ?</em>' },
      { kind: 'outro', dur: 3.4, text: '5 jeux par jour,\nà minuit chez toi.', sub: 'Gratuit · sans inscription' },
    ],
  },
  {
    id: 'fr-04-cinq-familles', title: 'Cinq familles, cinq jeux', lang: 'fr', game: 'echelle', seed: 21, energy: 1.3, bpm: 104,
    scenes: [
      { kind: 'card', dur: 2.4, kicker: 'Chaque jour', text: '5 jeux.\nUn par <em>famille.</em>' },
      { kind: 'phone', clip: 'globe', from: 1.0, to: 4.8, speed: 1.4, kicker: '1 · Lieux', text: 'Globe : <em>place la ville</em>' },
      { kind: 'phone', clip: 'nuee', from: 2.6, to: 6.4, speed: 1.2, kicker: '2 · Perception', text: 'Nuée : <em>estime d’un coup d’œil</em>' },
      { kind: 'phone', clip: 'frise', from: 0.9, to: 1.4, speed: 0.5, hold: 1.2, kicker: '3 · Temps', text: 'Frise : <em>remets l’Histoire dans l’ordre</em>' },
      { kind: 'phone', clip: 'echelle', from: 1.0, to: 1.95, speed: 0.45, hold: 0.7, kicker: '4 · Grandeurs', text: 'Échelle : <em>devine l’ordre de grandeur</em>' },
      { kind: 'phone', clip: 'mosaique', from: 5.6, to: 6.9, speed: 0.6, hold: 0.5, kicker: '5 · Mémoire', text: 'Mosaïque : <em>reconstruis le motif</em>' },
      { kind: 'outro', dur: 3.4, text: '11 jeux qui tournent,\n5 chaque jour.', sub: 'Gratuit · sans inscription' },
    ],
  },
  {
    id: 'fr-05-et-toi', title: 'Combien de communes en France ?', lang: 'fr', game: 'echelle', seed: 33,
    scenes: [
      { kind: 'card', dur: 2.8, kicker: 'Réponds dans ta tête', text: 'Combien de communes\nen <em>France</em> ?' },
      { kind: 'phone', clip: 'echelle', from: 1.0, to: 2.35, speed: 0.45, hold: 1.6, kicker: 'Échelle', text: 'On a dit 130 000…\n<em>environ 34 900.</em>' },
      { kind: 'card', dur: 2.6, kicker: 'Question suivante', text: 'Galilée découvre\nles lunes de Jupiter.\n<em>En quelle année ?</em>' },
      { kind: 'phone', clip: 'millesime', from: 1.0, to: 2.5, speed: 0.5, hold: 1.6, kicker: 'Millésime', text: 'Réponse : <em>1610.</em>' },
      { kind: 'outro', dur: 3.4, text: 'Tu aurais dit combien ?\nDis-le en commentaire.', sub: '5 jeux par jour · gratuit' },
    ],
  },
  {
    id: 'en-01-anchorage-cairo', title: 'Anchorage → Cairo', lang: 'en', game: 'boussole', seed: 11, thumbAt: 1.4,
    scenes: [
      { kind: 'card', dur: 2.6, kicker: 'Geography check', text: 'Anchorage → Cairo.\nWhich way <em>do you point?</em>' },
      { kind: 'map', dur: 6.4, text: 'The map says:\n<em>west-southwest.</em>', a: ANCH, b: CAIRO, extent: EXT, rotate: PACIFIC,
        flat: 'straight line on a classic map: 256°', round: 'true shortest route: 359° (north)',
        sub: 'On a round Earth the shortest route sets off <b>due north</b> and passes close to the North Pole.' },
      { kind: 'phone', clip: 'boussole', from: 11.1, to: 16.5, kicker: 'Compass', text: 'Aim north…\n<em>100/100.</em>' },
      { kind: 'phone', clip: 'boussole', from: 16.5, to: 18.5, hold: 0.6, kicker: 'Every day', text: 'Three bearings.\n<em>Your turn.</em>' },
      { kind: 'outro', dur: 3.4, text: 'Five games a day,\nat your midnight.', sub: 'Free · no sign-up' },
    ],
  },
  {
    id: 'en-02-five-families', title: 'Five families, five games', lang: 'en', game: 'echelle', seed: 21, energy: 1.3, bpm: 104,
    scenes: [
      { kind: 'card', dur: 2.4, kicker: 'Every day', text: 'Five games.\nOne per <em>family.</em>' },
      { kind: 'phone', clip: 'globe', from: 1.0, to: 4.8, speed: 1.4, kicker: '1 · Places', text: 'Globe: <em>pin the city</em>' },
      { kind: 'phone', clip: 'nuee', from: 2.6, to: 6.4, speed: 1.2, kicker: '2 · Perception', text: 'Swarm: <em>estimate at a glance</em>' },
      { kind: 'phone', clip: 'frise', from: 0.9, to: 1.4, speed: 0.5, hold: 1.2, kicker: '3 · Time', text: 'Timeline: <em>put history in order</em>' },
      { kind: 'phone', clip: 'echelle', from: 1.0, to: 1.95, speed: 0.45, hold: 0.7, kicker: '4 · Magnitudes', text: 'Scale: <em>guess the order of magnitude</em>' },
      { kind: 'phone', clip: 'mosaique', from: 5.4, to: 6.7, speed: 0.6, hold: 0.5, kicker: '5 · Memory', text: 'Mosaic: <em>rebuild the pattern</em>' },
      { kind: 'outro', dur: 3.4, text: 'Eleven games rotate,\nfive every day.', sub: 'Free · no sign-up' },
    ],
  },
];

module.exports = { VIDEOS };
