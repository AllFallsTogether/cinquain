// Dossier officiel de lancement (PDF A4) : marque, produit, confiance, campagne, feuille de route, check-list.
// Usage : BASE=http://localhost:3100 REC=dossier_des_enregistrements node scripts/brand/dossier.js
// (BASE sert aux captures de la page d'accueil ; REC, aux captures de jeu tirées des enregistrements de record.js)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { C, FONTS, mark, ROOT } = require('./kit');

const BASE = process.env.BASE || 'http://localhost:3100';
const REC = process.env.REC || path.join(ROOT, 'marketing/raw');
const OUT = path.join(ROOT, 'docs/dossier');
const IMG = path.join(OUT, 'img');
const DOMAIN = process.env.BRAND_DOMAIN || 'cinquain.app';
const DATE = process.env.DOSSIER_DATE || 'décembre 2026';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// les 11 jeux (noms et accroches lus dans lib/games/meta.ts, pour rester fidèle au site)
function games() {
  const src = fs.readFileSync(path.join(ROOT, 'lib/games/meta.ts'), 'utf8');
  const fam = fs.readFileSync(path.join(ROOT, 'lib/games/types.ts'), 'utf8');
  const families = [...fam.matchAll(/(\w+): \[([^\]]+)\],/g)].map((m) => ({ id: m[1], games: m[2].match(/"(\w+)"/g).map((x) => x.slice(1, -1)) }));
  const out = [];
  for (const f of families) for (const g of f.games) {
    const block = src.slice(src.indexOf(`  ${g}: {`));
    const fr = block.match(/fr: \{ name: "([^"]+)", skill: "([^"]+)", tagline: "([^"]+)"/);
    out.push({ id: g, family: f.id, name: fr[1], skill: fr[2], tagline: fr[3] });
  }
  return out;
}
const FAM = { lieux: 'Lieux', perception: 'Perception', temps: 'Temps', grandeurs: 'Grandeurs', memoire: 'Mémoire' };
const FAMCOL = { lieux: C.fam[0], perception: C.fam[1], temps: C.fam[2], grandeurs: C.fam[3], memoire: C.fam[4] };

async function shots(browser) {
  fs.mkdirSync(IMG, { recursive: true });
  // captures de jeu : images tirées des vraies parties filmées
  const pick = [['boussole', 9.2], ['globe', 6.2], ['nuee', 3.6], ['echelle', 2.3], ['frise', 1.2], ['prisme', 7.4]];
  for (const [g, t] of pick) {
    const f = path.join(REC, 'fr', `${g}.mp4`);
    if (fs.existsSync(f)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', f, '-frames:v', '1', '-vf', 'scale=540:-1', '-q:v', '3', path.join(IMG, `jeu-${g}.jpg`)]);
  }
  // accueil, en clair et en sombre
  for (const [name, scheme] of [['accueil', 'light'], ['accueil-sombre', 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, colorScheme: scheme });
    await ctx.addCookies([{ name: 'cq_lang', value: 'fr', url: BASE }, { name: 'cq_prefs', value: encodeURIComponent(JSON.stringify({ theme: scheme })), url: BASE }]);
    const p = await ctx.newPage(); await p.goto(BASE + '/'); await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(IMG, `${name}.jpg`), quality: 85, type: 'jpeg' }); await ctx.close();
  }
  for (const v of fs.readdirSync(path.join(ROOT, 'marketing/videos')).filter((f) => f.endsWith('.jpg'))) fs.copyFileSync(path.join(ROOT, 'marketing/videos', v), path.join(IMG, 'video-' + v));
}

function html() {
  const G = games();
  const img = (f) => 'file://' + path.join(IMG, f);
  const vids = fs.readdirSync(IMG).filter((f) => f.startsWith('video-')).sort();
  const page = (inner, cls = '') => `<section class="page ${cls}">${inner}<footer><span>${mark(14)} Cinquain — Dossier officiel</span><span class="pn"></span></footer></section>`;
  const h = (k, t) => `<div class="kicker">${k}</div><h2>${t}</h2>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Cinquain — Dossier officiel de lancement</title><style>${FONTS}
  @page { size: A4; margin: 0; }
  body { font-family: var(--sans); color: ${C.ink}; counter-reset: pg; }
  .page { width: 210mm; height: 297mm; padding: 20mm 18mm 18mm; position: relative; background: ${C.paper}; page-break-after: always; overflow: hidden; counter-increment: pg; }
  footer { position: absolute; left: 18mm; right: 18mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 8.5pt; color: ${C.muted}; align-items: center; }
  footer span { display: flex; gap: 6px; align-items: center; }
  footer .pn::after { content: counter(pg); }
  h1, h2, h3 { font-family: var(--display); font-weight: 600; letter-spacing: -0.02em; }
  h2 { font-size: 27pt; line-height: 1.05; margin: 4px 0 14px; }
  h3 { font-size: 13pt; margin: 14px 0 6px; }
  h2 em, h1 em { font-style: italic; font-variation-settings: "SOFT" 100, "WONK" 1; color: ${C.fam[1]}; }
  .kicker { font: 700 8.5pt var(--sans); letter-spacing: .16em; text-transform: uppercase; color: ${C.fam[0]}; }
  p, li, td { font-size: 10pt; line-height: 1.5; color: ${C.ink2}; }
  p { margin: 0 0 8px; } ul { margin: 4px 0 8px 16px; } li { margin: 2px 0; }
  b { color: ${C.ink}; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; }
  td, th { text-align: left; padding: 5px 7px; border-bottom: 1px solid ${C.line}; vertical-align: top; font-size: 9.5pt; }
  th { font: 700 8pt var(--sans); text-transform: uppercase; letter-spacing: .08em; color: ${C.muted}; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { background: #fff; border: 1px solid ${C.line}; border-radius: 12px; padding: 12px 14px; }
  .card h3 { margin-top: 0; }
  .num { font-family: var(--display); font-size: 26pt; font-weight: 600; line-height: 1; color: ${C.ink}; }
  .sw { display: flex; gap: 8px; align-items: center; margin: 4px 0; font-size: 9.5pt; }
  .sw i { width: 34px; height: 22px; border-radius: 6px; display: inline-block; border: 1px solid rgba(0,0,0,.08); }
  .phone { border: 5px solid ${C.ink}; border-radius: 22px; overflow: hidden; background: #fff; }
  .phone img { display: block; width: 100%; }
  .cover { background: ${C.ink}; color: #fff; display: flex; flex-direction: column; justify-content: space-between; }
  .cover h1 { font-size: 52pt; line-height: .98; color: #fff; margin-top: 30mm; }
  .cover h1 em { color: ${C.famDark[2]}; }
  .cover p { color: #c9cad0; font-size: 12pt; }
  .cover footer { display: none; }
  .bars { display: flex; gap: 6px; } .bars i { height: 10px; border-radius: 5px; display: block; }
  .chk li { list-style: none; margin-left: -16px; } .chk li::before { content: "☐  "; color: ${C.ink}; }
  .ok li { list-style: none; margin-left: -16px; } .ok li::before { content: "✓  "; color: ${C.fam[0]}; font-weight: 700; }
  .warn { border-left: 3px solid ${C.fam[3]}; padding: 6px 10px; background: #fff; border-radius: 0 8px 8px 0; }
  .vid { border-radius: 10px; overflow: hidden; border: 1px solid ${C.line}; } .vid img { width: 100%; display: block; }
  .cap { font-size: 8pt; color: ${C.muted}; margin-top: 4px; }
  .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; }
  </style></head><body>

  ${page(`<div>${mark(70, { dark: true })}</div>
    <div><div class="kicker" style="color:${C.famDark[0]}">Dossier officiel de lancement</div>
    <h1>Cinq jeux.<br>Un jour.<br><em>Les mêmes pour tous.</em></h1>
    <p style="max-width:120mm;margin-top:10mm">Marque, produit, conformité, campagne de lancement gratuite et feuille de route de Cinquain, le rendez-vous quotidien de l'esprit curieux.</p></div>
    <div><div class="bars">${C.famDark.map((c, i) => `<i style="background:${c};width:${[2, 4, 6, 8, 2][i] * 9}mm"></i>`).join('')}</div>
    <p style="margin-top:8mm">${DOMAIN} · ${DATE}</p></div>`, 'cover')}

  ${page(`${h('Synthèse', 'Cinquain en <em>une page</em>')}
    <p><b>Cinquain</b> publie chaque nuit, à minuit dans le fuseau horaire de chaque joueur, une édition de <b>cinq jeux courts</b> : un par famille (Lieux, Perception, Temps, Grandeurs, Mémoire), choisis parmi <b>onze jeux originaux</b>. Tout le monde joue la même édition, et chaque réponse est suivie d'une explication courte et sourcée.</p>
    <div class="grid3" style="margin:12px 0">
      <div class="card"><div class="num">11</div><p>jeux originaux, en 5 familles</p></div>
      <div class="card"><div class="num">2</div><p>langues (anglais par défaut, français)</p></div>
      <div class="card"><div class="num">0 €</div><p>pour jouer, sans compte ni installation</p></div>
      <div class="card"><div class="num">7</div><p>vidéos verticales prêtes à publier</p></div>
      <div class="card"><div class="num">68</div><p>prompts prêts pour les mises à jour</p></div>
      <div class="card"><div class="num">47</div><p>pages auditées (axe) en 4 configurations</p></div>
    </div>
    <h3>Ce que contient ce dossier</h3>
    <table><tr><td>1. La marque</td><td>plateforme, ton, logo, couleurs, typographie</td></tr>
    <tr><td>2. Le produit</td><td>les onze jeux, l'édition quotidienne, Free et Premium</td></tr>
    <tr><td>3. La confiance</td><td>juridique, données personnelles, DSA, sécurité, accessibilité</td></tr>
    <tr><td>4. La campagne</td><td>8 semaines de lancement sans budget média, vidéos fournies</td></tr>
    <tr><td>5. La suite</td><td>feuille de route, check-list avant la mise en ligne, limites connues</td></tr></table>
    <div class="warn"><p style="margin:0"><b>Principe directeur.</b> Ce dossier ne décrit que ce qui est implémenté et testé. Ce qui reste à faire (identité de l'éditeur, numéro d'entreprise, relecture juridique, tests avec lecteurs d'écran, vrais paiements) est indiqué comme tel en dernière page.</p></div>`)}

  ${page(`${h('1 · La marque', 'Le rendez-vous quotidien de <em>l’esprit curieux</em>')}
    <p>Un <i>cinquain</i> est un poème de cinq vers (2, 4, 6, 8 et 2 syllabes). Le jeu reprend cette forme : cinq défis qui composent « le poème du jour ». Le nom est court, se prononce en français comme en anglais, et porte une histoire qui se raconte en dix secondes.</p>
    <table>
    <tr><th style="width:30%">Mission</th><td>Offrir chaque jour dix minutes de jeu intelligent, partagées par tout le monde, partout.</td></tr>
    <tr><th>Promesse</th><td>Court · Varié · Équitable · Sain.</td></tr>
    <tr><th>Preuves</th><td>11 jeux originaux ; mêmes défis pour tous ; aucune réponse envoyée au navigateur avant que le joueur ait répondu ; aucun avantage payant au classement ; pas de fil sans fin ; jouable au clavier.</td></tr>
    <tr><th>Signature</th><td><b>Cinq jeux. Un jour. Les mêmes pour tous.</b><br><i>Five games. One day. Everyone plays the same.</i></td></tr>
    <tr><th>Accroches</th><td>« Votre minuit, partout dans le monde. » · « La Terre est ronde, votre carte mentale non. » · « Pas de pub pendant le jeu. Jamais. »</td></tr>
    </table>
    <h3>Publics prioritaires</h3>
    <ul><li><b>Les ritualistes du matin</b> (25-45 ans), qui partagent déjà un score quotidien avec leurs proches.</li>
    <li><b>Les curieux de géographie et d'histoire</b> : vidéos de cartes, « le saviez-vous ».</li>
    <li><b>Les enseignants et parents</b>, qui cherchent un exercice court, gratuit et sans compte.</li>
    <li><b>Les créateurs de contenu</b> : formats « je joue en direct », « mon père contre moi ».</li></ul>
    <h3>Personnalité</h3>
    <table><tr><th>Nous sommes</th><th>Nous ne sommes pas</th></tr>
    <tr><td>Curieux, précis, malicieux</td><td>Scolaires, pédants</td></tr>
    <tr><td>Chaleureux, complices</td><td>Familiers à l'excès, sarcastiques</td></tr>
    <tr><td>Élégants, sobres</td><td>Clinquants, criards</td></tr>
    <tr><td>Justes : on montre la source</td><td>Approximatifs</td></tr></table>
    <p>On célèbre l'erreur intéressante plus que le score parfait. Jamais de pression : pas de compte à rebours anxiogène, pas de culpabilisation d'une série perdue.</p>`)}

  ${page(`${h('1 · La marque', 'Logo, couleurs, <em>typographie</em>')}
    <div class="grid2">
      <div class="card" style="display:flex;gap:16px;align-items:center">${mark(84)}<div><h3 style="margin:0">Le logo est un tableau de bord</h3><p style="margin:4px 0 0">Cinq barres de longueur 2-4-6-8-2, une couleur par famille. Dans le site, chaque barre s'allume quand le jeu correspondant est terminé.</p></div></div>
      <div class="card" style="background:${C.night};display:flex;gap:16px;align-items:center">${mark(84, { dark: true })}<p style="color:#c9cad0;margin:0">Version sombre. Zone de protection : une hauteur de barre. Taille minimale : 16 px.</p></div>
    </div>
    <h3>Couleurs</h3>
    <div class="grid2"><div>
      ${[['Papier', C.paper], ['Carte', C.card], ['Encre', C.ink], ['Nuit', C.night]].map(([n, c]) => `<div class="sw"><i style="background:${c}"></i><b>${n}</b> ${c.toUpperCase()}</div>`).join('')}
    </div><div>
      ${Object.entries(FAM).map(([k, n], i) => `<div class="sw"><i style="background:${C.fam[i]}"></i><b>${n}</b> ${C.fam[i].toUpperCase()} · sombre ${C.famDark[i].toUpperCase()}</div>`).join('')}
    </div></div>
    <p>Les contrastes sont vérifiés à 4,5:1 minimum pour le texte, en clair comme en sombre. La couleur n'est jamais la seule information : chaque score est aussi un nombre.</p>
    <h3>Typographie</h3>
    <div class="grid2">
      <div class="card"><div class="display" style="font-size:30pt;font-weight:600">Fraunces <span class="accent" style="color:${C.fam[2]}">italique</span></div><p>Titres, chiffres, accroches. Accent en italique « doux », dans la couleur de la famille.</p></div>
      <div class="card"><div style="font-size:24pt;font-weight:600">Instrument Sans</div><p>Texte, interface, sous-titres des vidéos. Les deux polices sont sous licence libre (SIL OFL).</p></div>
    </div>
    <h3>Mouvement et son</h3>
    <p>Ressorts courts (200 à 400 ms), barres qui se remplissent, aiguille qui se cale ; jamais de clignotement rapide, et toujours désactivable. Le son repose sur des carillons et un marimba en gamme pentatonique, avec une musique d'ambiance générative facultative. Les vidéos reprennent cette palette sonore, synthétisée : aucun échantillon sous droits.</p>
    <h3>Kit presse</h3>
    <p>Logos, avatars, bannières X / YouTube / LinkedIn, visuel carré et affiche A4 : <b>${DOMAIN}/presse</b> (fichiers dans <code>public/press/</code>).</p>`)}

  ${page(`${h('2 · Le produit', 'Onze jeux, <em>cinq familles</em>')}
    <p>Chaque jour, la rotation choisit un jeu par famille. Un même jeu ne revient jamais deux jours de suite, et l'édition est générée de façon déterministe, la même pour tous.</p>
    <table><tr><th>Famille</th><th>Jeu</th><th>Compétence</th><th>Le principe</th></tr>
    ${G.map((g) => `<tr><td><span class="dot" style="background:${FAMCOL[g.family]}"></span>${FAM[g.family]}</td><td><b>${esc(g.name)}</b></td><td>${esc(g.skill)}</td><td>${esc(g.tagline)}</td></tr>`).join('')}
    </table>
    <h3>L'édition du jour</h3>
    <ul><li>Elle est publiée à <b>minuit, heure locale du joueur</b> : l'audience est mondiale.</li>
    <li>Chaque jeu compte 1 à 3 manches et vaut 100 points, soit 500 points par jour, avec un titre poétique selon le score (de Brouillon à Chef-d'œuvre).</li>
    <li>Une explication suit chaque réponse ; le partage se fait par une grille de carrés, sans divulgâcher.</li>
    <li>On peut jouer sans compte. Le compte, facultatif, conserve séries, badges, profil et avatar d'un appareil à l'autre.</li></ul>
    <h3>Gratuit et Premium</h3>
    <div class="grid2">
      <div class="card"><h3>Gratuit, pour toujours</h3><ul><li>Les cinq jeux du jour</li><li>Scores, séries, classement général</li><li>Archives des 7 derniers jours</li><li>Publicités discrètes, jamais pendant un jeu</li></ul></div>
      <div class="card"><h3>Premium · 2,99 € / mois</h3><ul><li>Aucune publicité</li><li>3 jeux bonus par jour (hors classement)</li><li>Archives complètes, statistiques détaillées</li><li>Personnalisation du profil</li><li>Résiliation en un clic</li></ul></div>
    </div>`)}

  ${page(`${h('2 · Le produit', 'À quoi ça <em>ressemble</em>')}
    <div class="grid3">
      ${[['accueil', "Accueil : l'édition du jour"], ['jeu-boussole', 'Boussole : le vrai chemin sur le globe'], ['jeu-globe', 'Globe : placer la ville']].map(([f, c]) => fs.existsSync(path.join(IMG, f + '.jpg')) ? `<div><div class="phone"><img src="${img(f + '.jpg')}"></div><div class="cap">${c}</div></div>` : '').join('')}
      ${[['jeu-nuee', 'Nuée : deux secondes pour estimer'], ['jeu-echelle', "Échelle : l'ordre de grandeur"], ['accueil-sombre', 'Thème sombre']].map(([f, c]) => fs.existsSync(path.join(IMG, f + '.jpg')) ? `<div><div class="phone" style="max-height:118mm"><img src="${img(f + '.jpg')}"></div><div class="cap">${c}</div></div>` : '').join('')}
    </div>
    <p class="cap" style="margin-top:8px">Captures réelles du site (mobile), prises lors de parties enregistrées.</p>`)}

  ${page(`${h('3 · La confiance', 'Juridique, données, sécurité, <em>accessibilité</em>')}
    <div class="grid2">
    <div><h3>Mentions et contrats</h3><ul class="ok">
      <li>Informations légales (Code de droit économique belge, art. III.17, VI.45, XII.6) : éditeur, numéro d'entreprise, TVA, hébergeur, point de contact DSA.</li>
      <li>CGU : âge minimum de 13 ans (droit belge) (ou accord parental), règles de conduite, modération, recours.</li>
      <li>CGV : prix TTC, droit de rétractation avec formulaire type, garantie légale de conformité, bouton « Résilier ou gérer mon abonnement », fonction « Se rétracter du contrat ici » avec accusé de réception, Service de médiation pour le consommateur.</li>
      <li>Version des CGU acceptée et horodatée à l'inscription.</li></ul>
    <h3>Données personnelles (RGPD)</h3><ul class="ok">
      <li>Politique de confidentialité : finalités, bases légales, durées, cookies et sous-traitants, en tableaux.</li>
      <li>Consentement aux cookies publicitaires (plateforme certifiée Google), modifiable à tout moment.</li>
      <li>Export et suppression du compte en libre-service ; purge automatique des données inactives (13 mois sans compte, 36 mois avec compte).</li>
      <li>Registre des traitements (<code>docs/registre-rgpd.md</code>).</li></ul></div>
    <div><h3>Règlement sur les services numériques (DSA)</h3><ul class="ok">
      <li>Signalement d'un profil en deux clics (7 motifs), dédoublonné, limité contre les abus.</li>
      <li>Outil de modération pour l'équipe : classer, réinitialiser ou suspendre un profil, avec masquage public.</li></ul>
    <h3>Sécurité</h3><ul class="ok">
      <li>En-têtes stricts : CSP, interdiction d'intégration en cadre, HSTS, politique de permissions.</li>
      <li>Protection CSRF sur toutes les écritures ; limitation de débit partagée en base.</li>
      <li>Mots de passe hachés (scrypt), sessions signées, admin cloisonné.</li>
      <li>Réponses jamais envoyées avant la réponse du joueur ; images à vue unique contre la triche.</li>
      <li><code>security.txt</code> et politique de divulgation responsable ; 0 vulnérabilité connue dans les dépendances au moment du test.</li></ul>
    <h3>Accessibilité</h3><ul class="ok">
      <li>Les 11 jeux sont jouables <b>au clavier seul</b>, testés automatiquement.</li>
      <li>Réglages : taille du texte, lecture facilitée, mouvement réduit, contraste renforcé, thème sombre.</li>
      <li>Audit axe-core de 47 pages × 4 configurations (clair, sombre, mobile, 320 px avec très gros texte).</li>
      <li>Déclaration d'accessibilité publique : « partiellement conforme », avec les exemptions expliquées.</li></ul></div></div>`)}

  ${page(`${h('4 · La campagne', '8 semaines, <em>0 € de média</em>')}
    <p>Le lancement s'appuie sur ce qui rend Cinquain partageable : le rendez-vous quotidien, le score à comparer et les faits contre-intuitifs. Le plan détaillé, avec 30 scripts, les messages types, le communiqué et Product Hunt / Show HN, se trouve dans <code>docs/14-campagne-promotion-gratuite.md</code>.</p>
    <div class="grid3" style="grid-template-columns:repeat(7,1fr);gap:6px;margin:8px 0">
      ${vids.map((v) => `<div class="vid"><img src="${img(v)}"></div>`).join('')}
    </div>
    <p class="cap">Les 7 vidéos verticales fournies (1080×1920, avec son) : vraies parties filmées sur le site, habillage animé, musique synthétisée. Fichiers dans <code>marketing/videos/</code>.</p>
    <div class="card" style="margin:10px 0"><h3>L'accroche n° 1, vérifiée par le calcul</h3><p style="margin:0">D'<b>Anchorage</b> au <b>Caire</b>, une carte classique indique l'ouest-sud-ouest (256°). Sur la Terre ronde, le plus court chemin part <b>plein nord</b> (359°) et frôle le pôle Nord. C'est exactement ce que le jeu Boussole fait découvrir.</p></div>
    <table><tr><th>Semaine</th><th>Thème</th><th>Actions clés</th></tr>
    <tr><td>0</td><td>Préparation</td><td>Réserver les comptes, publier 3 vidéos socles, 20 proches en avant-première</td></tr>
    <tr><td>1</td><td>Lancement discret</td><td>2 vidéos/jour (TikTok, Reels, Shorts), score du jour sur X/Bluesky</td></tr>
    <tr><td>2</td><td>Géographie</td><td>Série « pièges de la carte », publication Reddit soignée</td></tr>
    <tr><td>3</td><td>Communauté</td><td>Discord, défi du lundi</td></tr>
    <tr><td>4</td><td>Presse et créateurs</td><td>Communiqué à 30 médias, 40 créateurs contactés (collaborations signalées)</td></tr>
    <tr><td>5</td><td>Lancements tech</td><td>Product Hunt (mardi), Show HN (jeudi)</td></tr>
    <tr><td>6</td><td>Écoles</td><td>Kit enseignant, bibliothèques, associations</td></tr>
    <tr><td>7-8</td><td>Bilan</td><td>Garder les 3 formats gagnants, planifier la suite</td></tr></table>
    <p><b>Indicateur roi :</b> la part des joueurs qui reviennent le lendemain. Objectif : 25 % en semaine 4, 30 % en semaine 8.</p>`)}

  ${page(`${h('5 · La suite', 'Feuille de route : <em>68 prompts</em> prêts')}
    <p>Chaque évolution est rédigée sous forme de prompt prêt à coller, avec des critères d'acceptation et une obligation de tests (<code>docs/15-prompts-futures-maj.md</code>).</p>
    <div class="grid2">
      ${[['Nouveaux jeux (10)', 'Fuseau, Relief, Silhouette, Tempo, Équerre, Contemporains, Panier, Foule, Liste, Itinéraire.'],
        ['Jeux existants (10)', "Animation carte/globe dans Boussole, zoom adaptatif du Globe, variantes de Nuée, graduation d'Échelle, glisser-déposer accessible dans Frise…"],
        ['Engagement (8)', 'Ligues hebdomadaires, défi entre amis, carte de score animée, centiles, rappels facultatifs, clubs, badges saisonniers, révision.'],
        ['Accessibilité (6)', 'Audit RGAA complet, tests NVDA et VoiceOver, mode sans limite de temps, contraste élevé, police lisible, FALC.'],
        ['International (4)', 'Espagnol, allemand, questions locales, unités impériales.'],
        ['Monétisation (5)', 'Annuel, cartes cadeaux, offre Classe, régie respectueuse de la vie privée, pourboire.'],
        ['Contenu (5)', 'Outil éditorial sourcé, 200 nouvelles questions, journal, éditions thématiques, visuel quotidien.'],
        ['Vidéos (4), technique (8), juridique (4), cadrages (4)', 'Sous-titres, format horizontal, PWA, CI, CSP stricte, sauvegardes, ré-acceptation des CGU, application mobile, duel en direct…']]
        .map(([t, d]) => `<div class="card"><h3>${t}</h3><p style="margin:0">${d}</p></div>`).join('')}
    </div>`)}

  ${page(`${h('Avant la mise en ligne', 'Check-list et <em>limites connues</em>')}
    <div class="grid2"><div>
    <h3>À faire par l'éditeur</h3><ul class="chk">
      <li>S'inscrire comme indépendant ou créer la société (BCE, TVA, caisse d'assurances sociales) ; renseigner le numéro d'entreprise et l'adresse dans les variables <code>NEXT_PUBLIC_*</code>. Les champs manquants s'affichent en rouge sur les pages légales.</li>
      <li>Activer l'envoi d'e-mails (Resend) : il porte l'accusé de réception des rétractations.</li>
      <li>Acheter le domaine, puis configurer <code>NEXT_PUBLIC_SITE_URL</code>, l'e-mail de contact et l'e-mail de sécurité.</li>
      <li>Stripe en mode réel : produit Premium, webhook, portail client (docs/11).</li>
      <li>AdSense : validation du site, plateforme de consentement certifiée (docs/11).</li>
      <li>Déposer la marque au Benelux (OBPI) ou dans l'UE (EUIPO), classes 9, 41 et 42 ; réserver les comptes sociaux.</li>
      <li>Faire relire CGU, CGV et politique de confidentialité par un professionnel du droit.</li>
    </ul></div><div>
    <h3>Limites connues (en toute transparence)</h3><ul>
      <li>Les paiements ont été testés avec un serveur Stripe simulé, pas avec de vrais paiements.</li>
      <li>La publicité a été intégrée et vérifiée sans compte AdSense validé.</li>
      <li>L'accessibilité a été testée automatiquement (axe, clavier, 320 px), mais <b>pas encore avec des personnes utilisant un lecteur d'écran</b>.</li>
      <li>Aucune relecture par un avocat n'a eu lieu : les textes suivent les obligations connues au moment de la rédaction.</li>
      <li>La montée en charge n'a pas été testée au-delà d'un usage local.</li>
    </ul>
    <h3>Mettre à jour son poste</h3>
    <p><code>git pull</code>, puis <code>npm install</code>, puis <code>npm run dev</code>.</p></div></div>
    <div style="margin-top:14mm;display:flex;gap:14px;align-items:center">${mark(48)}<div><div class="display" style="font-size:20pt;font-weight:600">Cinquain</div><p style="margin:0">Cinq jeux. Un jour. Les mêmes pour tous. · ${DOMAIN}</p></div></div>`)}
  </body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  await shots(browser);
  const file = path.join(OUT, 'cinquain-dossier-officiel.html');
  fs.writeFileSync(file, html());
  const p = await (await browser.newContext()).newPage();
  await p.goto('file://' + file); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.pdf({ path: path.join(OUT, 'cinquain-dossier-officiel.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log('✓', path.join(OUT, 'cinquain-dossier-officiel.pdf'));
})().catch((e) => { console.error(e); process.exit(1); });
