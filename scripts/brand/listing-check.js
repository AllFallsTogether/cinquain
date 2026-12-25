// Vérifie les longueurs des textes de la fiche Google Play (store/google-play/listing.md).
const fs = require('fs');
const path = require('path');
const md = fs.readFileSync(path.join(__dirname, '../../store/google-play/listing.md'), 'utf8');
const LIM = { 'Nom': 30, 'App name': 30, 'Description courte': 80, 'Short description': 80, 'Description complète': 4000, 'Full description': 4000 };
const KEYS = { "Nom de l'application": 'Nom', 'App name': 'App name', 'Description courte': 'Description courte', 'Short description': 'Short description', 'Description complète': 'Description complète', 'Full description': 'Full description' };
let bad = 0;
for (const [label, key] of Object.entries(KEYS)) {
  const re = new RegExp(`\\*\\*${label}\\*\\*\\n+([\\s\\S]*?)(?=\\n\\*\\*|\\n---|$)`);
  const m = md.match(re);
  if (!m) { console.log('✗ introuvable :', label); bad++; continue; }
  const txt = m[1].trim(), n = [...txt].length, max = LIM[key];
  console.log(`${n <= max ? '✓' : '✗'} ${label} : ${n}/${max}`);
  if (n > max) bad++;
}
process.exit(bad ? 1 : 0);
