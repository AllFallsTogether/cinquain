// Vérifications d'intégrité contre un serveur en marche : node scripts/integrity-check.mjs [url]
// Simule plusieurs joueurs et des tentatives de triche évidentes.
const BASE = process.argv[2] || "http://localhost:3100";
let failures = 0;
const ok = (cond, label) => { console.log(`${cond ? "✓" : "✗"} ${label}`); if (!cond) failures++; };

function player() {
  let cookie = "";
  const req = async (path, init = {}) => {
    const res = await fetch(BASE + path, { ...init, headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}), ...(init.headers || {}) } });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const type = res.headers.get("content-type") || "";
    return { status: res.status, body: type.includes("json") ? await res.json() : await res.arrayBuffer() };
  };
  return {
    req,
    state: (q = "") => req(`/api/state${q}`),
    play: (b) => req("/api/play", { method: "POST", body: JSON.stringify(b) }),
    start: (b) => req("/api/start", { method: "POST", body: JSON.stringify(b) }),
  };
}

const A = player(), B = player();
const sa = (await A.state()).body, sb = (await B.state()).body;
const date = sa.date;
ok(JSON.stringify(sa.games) === JSON.stringify(sb.games), "deux joueurs reçoivent exactement les mêmes défis");
const pub = JSON.stringify(sa.games);
for (const leak of ['"bearing"', '"hex"', '"year"', '"answer"', '"dots"', '"context"', '"lat"', '"rhumb"', '"hz"', '"seq"', '"cells"', '"bigger"', '"ratio"'])
  ok(!pub.includes(leak + ":"), `aucune donnée de réponse publique (clé ${leak})`);

const base = { date, mode: "daily" };
// La composition change chaque jour (rotation) : les vérifications portent sur les jeux du jour.
ok(Array.isArray(sa.order) && sa.order.length === 5, `cinq jeux au programme (${sa.order.join(", ")})`);
const ALL = ["boussole", "globe", "nuee", "prisme", "diapason", "frise", "millesime", "echelle", "duel", "mosaique", "echo"];
const absent = ALL.find((g) => !sa.order.includes(g));
const G = sa.order[0]; // famille Lieux : Boussole ou Globe (3 manches)
const VALID = { boussole: [45, 200], globe: [{ lat: 10, lon: 10 }, { lat: -20, lon: 40 }] }[G];
const OUT = { boussole: 400, globe: { lat: 100, lon: 0 } }[G];
let r = await A.play({ ...base, game: G, round: 1, answer: VALID[0] });
ok(r.status === 409 && r.body.error.code === "order", "impossible de sauter une manche");
r = await A.play({ ...base, game: G, round: 0, answer: "abc" });
ok(r.status === 400, "réponse invalide refusée");
r = await A.play({ ...base, game: G, round: 0, answer: OUT });
ok(r.status === 400, "réponse hors bornes refusée");
r = await A.play({ ...base, game: absent, round: 0, answer: 1 });
ok(r.status === 400 && r.body.error.code === "game", `un jeu absent du jour (${absent}) ne se joue pas`);
r = await A.play({ ...base, game: G, round: 0, answer: VALID[0] });
ok(r.status === 200 && r.body.evaluation.done && r.body.state.progress[G].rounds[0].reveal, "réponse valide notée et révélée");
r = await A.play({ ...base, game: G, round: 0, answer: VALID[1] });
ok(r.status === 409, "impossible de rejouer une manche");
const sb2 = (await B.state()).body;
ok(!sb2.progress[G].rounds[0].reveal, "la révélation de A n'apparaît pas chez B");

// Course : deux soumissions simultanées de la même manche
const [c1, c2] = await Promise.all([A.play({ ...base, game: G, round: 1, answer: VALID[0] }), A.play({ ...base, game: G, round: 1, answer: VALID[1] })]);
ok([c1.status, c2.status].sort().join() === "200,409", "soumissions simultanées : une seule est retenue");

// Perception (Nuée, Prisme ou Diapason) : contenu soumis à démarrage, vue/écoute limitée
const P = sa.order[1];
const PV = { nuee: 40, prisme: "#808080", diapason: 440 }[P];
const vis = `/api/visual?game=${P}&date=${date}&mode=daily&round=0`;
r = await A.req(vis);
ok(r.status === 403, `${P} : contenu inaccessible avant le démarrage`);
r = await A.play({ ...base, game: P, round: 0, answer: PV });
ok(r.status === 409 && r.body.error.code === "not-started", `${P} : réponse refusée sans démarrage`);
await A.start({ ...base, game: P, round: 0 });
const i1 = await A.req(vis), i2 = await A.req(vis), i3 = await A.req(vis);
ok(i1.status === 200 && i2.status === 200 && i3.status === 403, `${P} : servi au plus deux fois`);
const magic = new Uint8Array(i1.body).slice(0, 4);
ok(P === "diapason" ? String.fromCharCode(...magic) === "RIFF" : magic.slice(1, 4).toString() === "80,78,71", `${P} : servi en ${P === "diapason" ? "WAV" : "PNG"} (la réponse n'est pas dans les données)`);
r = await B.req(vis);
ok(r.status === 403 || r.status === 404, "le démarrage de A ne débloque pas le contenu pour B");
r = await A.req(`/api/visual?game=${absent}&date=${date}&mode=daily&round=0`);
ok(r.status === 404, "aucun contenu servi pour un jeu absent du jour");

// Modes et dates
r = await A.play({ date, mode: "practice", game: sa.order[2], round: 0, answer: [] });
ok(r.status === 409, "pas d'entraînement sur l'édition du jour");
r = await A.state("?date=2099-01-01");
ok(r.status === 404, "les éditions futures ne sont pas accessibles");
r = await A.state("?date=2026-02-30");
ok(r.status === 400, "date invalide refusée");
r = await A.play({ date: "2099-01-01", mode: "daily", game: sa.order[2], round: 0, answer: [] });
ok(r.status === 404, "impossible de jouer une édition future");

// Premium : défis bonus réservés
r = await A.state("?mode=bonus");
r = await A.play({ date, mode: "bonus", game: absent, round: 0, answer: 10 });
ok(r.status === 402, "défis bonus refusés sans Premium");

// Archives : les 7 dernières éditions sont gratuites, au-delà Premium
const dayShift = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const recent = dayShift(date, -2), old = dayShift(date, -10);
if (old >= "2026-12-01") {
  r = await B.state(`?date=${recent}&mode=practice`);
  ok(r.status === 200 && r.body.mode === "practice", "archive récente (J-2) jouable gratuitement");
  r = await B.state(`?date=${old}&mode=practice`);
  ok(r.status === 402 && r.body.error.code === "premium-archive", "archive ancienne (J-10) réservée à Premium : contenu non servi");
  r = await B.play({ date: old, mode: "practice", game: "boussole", round: 0, answer: 10 });
  ok(r.status === 402, "archive ancienne : réponse refusée sans Premium");
}
// Fuseau horaire : impossible d'obtenir une édition future, même en se déclarant à UTC+14
r = await B.req(`/api/state?date=${dayShift(date, 2)}`, { headers: { cookie: "cq_tz=Pacific/Kiritimati" } });
ok(r.status === 404 || r.status === 400, "édition d'après-demain refusée même depuis UTC+14");

// Sécurité : aucun identifiant de joueur dans les données publiques
const pidA = (await A.req("/api/profile")).body.code;
await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: `Fuite ${Date.now() % 100000}` }) });
const st = await B.req(`/api/stats?date=${date}`);
ok(pidA && !JSON.stringify(st.body).includes(pidA), "le classement ne divulgue pas les identifiants (jetons) des joueurs");

// Comptes
const mail = `t${Date.now()}@example.com`;
r = await A.req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "short", terms: true }) });
ok(r.status === 400, "mot de passe trop court refusé");
r = await A.req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "correct-horse" }) });
ok(r.status === 400, "création de compte refusée sans acceptation des CGU");
r = await A.req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "correct-horse", terms: true }) });
ok(r.status === 200, "création de compte");
const C = player();
r = await C.req("/api/account", { method: "POST", body: JSON.stringify({ action: "login", email: mail, password: "wrong-password" }) });
ok(r.status === 401, "mauvais mot de passe de compte refusé");
r = await C.req("/api/account", { method: "POST", body: JSON.stringify({ action: "login", email: mail, password: "correct-horse" }) });
const pc = (await C.req("/api/profile")).body;
ok(r.status === 200 && pc.code === pidA, "connexion : la progression du compte est retrouvée sur un autre appareil");

// Amis
r = await B.req("/api/friends", { method: "POST", body: JSON.stringify({ action: "follow", name: (await A.req("/api/profile")).body.stats.nickname }) });
ok(r.status === 200 && r.body.following, "suivre un joueur par son pseudo");

// Administration et planificateur
r = await A.req("/api/admin/day");
ok(r.status === 401, "admin protégée");
r = await A.req("/api/admin/login", { method: "POST", body: JSON.stringify({ password: "nope" }) });
ok(r.status === 401, "mauvais mot de passe refusé");
r = await A.req("/api/cron/pregenerate");
ok(r.status === 401, "planificateur protégé");
r = await A.req("/api/admin/day", { method: "POST", body: JSON.stringify({ action: "reroll", date, game: sa.order[2] }) });
ok(r.status === 401, "régénération impossible sans authentification");

// Pseudo
r = await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: "<script>" }) });
ok(r.status === 400, "pseudo malveillant refusé");
const nick = `Testeur ${Date.now() % 100000}`;
r = await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: nick }) });
const r2 = await B.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: nick.toLowerCase() }) });
ok(r.status === 200 && r2.status === 409, "pseudos uniques (insensibles à la casse)");

// Exploitation et RGPD
r = await A.req("/api/health");
ok(r.status === 200 && r.body.ok, "sonde de santé : base et édition du jour prêtes");
r = await A.req("/api/account/export");
ok(r.status === 200, "export des données personnelles");
const f1 = await C.req("/api/account", { method: "POST", body: JSON.stringify({ action: "forgot", email: mail }) });
const f2 = await C.req("/api/account", { method: "POST", body: JSON.stringify({ action: "forgot", email: `inconnu${Date.now()}@example.com` }) });
ok(f1.status === 200 && f2.status === 200 && JSON.stringify(f1.body) === JSON.stringify(f2.body), "mot de passe oublié : même réponse que le compte existe ou non");
r = await C.req("/api/account", { method: "POST", body: JSON.stringify({ action: "reset", token: "x".repeat(32), password: "whatever-123" }) });
ok(r.status === 410, "lien de réinitialisation inventé refusé");

console.log(failures ? `\n${failures} échec(s)` : "\nToutes les vérifications passent.");
process.exit(failures ? 1 : 0);
