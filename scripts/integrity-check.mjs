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
for (const leak of ['"bearing"', '"hex"', '"year"', '"answer"', '"dots"', '"context"', '"lat"', '"rhumb"'])
  ok(!pub.includes(leak), `aucune donnée de réponse publique (${leak})`);

const base = { date, mode: "daily" };
let r = await A.play({ ...base, game: "boussole", round: 1, answer: 10 });
ok(r.status === 409 && r.body.error.code === "order", "impossible de sauter une manche");
r = await A.play({ ...base, game: "boussole", round: 0, answer: "abc" });
ok(r.status === 400, "réponse invalide refusée");
r = await A.play({ ...base, game: "boussole", round: 0, answer: 400 });
ok(r.status === 400, "cap hors bornes refusé");
r = await A.play({ ...base, game: "boussole", round: 0, answer: 45 });
ok(r.status === 200 && r.body.evaluation.done && r.body.state.progress.boussole.rounds[0].reveal, "réponse valide notée et révélée");
r = await A.play({ ...base, game: "boussole", round: 0, answer: 46 });
ok(r.status === 409, "impossible de rejouer une manche");
const sb2 = (await B.state()).body;
ok(!sb2.progress.boussole.rounds[0].reveal, "la révélation de A n'apparaît pas chez B");

// Course : deux soumissions simultanées de la même manche
const [c1, c2] = await Promise.all([A.play({ ...base, game: "boussole", round: 1, answer: 10 }), A.play({ ...base, game: "boussole", round: 1, answer: 200 })]);
ok([c1.status, c2.status].sort().join() === "200,409", "soumissions simultanées : une seule est retenue");

// Nuée : image soumise à démarrage, vue limitée
r = await A.req(`/api/visual?game=nuee&date=${date}&mode=daily&round=0`);
ok(r.status === 403, "image Nuée inaccessible avant le démarrage");
r = await A.play({ ...base, game: "nuee", round: 0, answer: 40 });
ok(r.status === 409 && r.body.error.code === "not-started", "réponse Nuée refusée sans démarrage");
await A.start({ ...base, game: "nuee", round: 0 });
const i1 = await A.req(`/api/visual?game=nuee&date=${date}&mode=daily&round=0`), i2 = await A.req(`/api/visual?game=nuee&date=${date}&mode=daily&round=0`), i3 = await A.req(`/api/visual?game=nuee&date=${date}&mode=daily&round=0`);
ok(i1.status === 200 && i2.status === 200 && i3.status === 403, "image Nuée servie au plus deux fois (double chargement toléré)");
ok(new Uint8Array(i1.body).slice(1, 4).toString() === "80,78,71", "l'image est un PNG (le nombre de points n'est pas dans les données)");
r = await B.req(`/api/visual?game=nuee&date=${date}&mode=daily&round=0`);
ok(r.status === 403 || r.status === 404, "le démarrage de A ne débloque pas l'image pour B");

// Modes et dates
r = await A.play({ date, mode: "practice", game: "frise", round: 0, answer: [] });
ok(r.status === 409, "pas d'entraînement sur l'édition du jour");
r = await A.state("?date=2099-01-01");
ok(r.status === 404, "les éditions futures ne sont pas accessibles");
r = await A.state("?date=2026-02-30");
ok(r.status === 400, "date invalide refusée");
r = await A.play({ date: "2099-01-01", mode: "daily", game: "frise", round: 0, answer: [] });
ok(r.status === 404, "impossible de jouer une édition future");

// Prisme : pas de couleur dans les données publiques, image soumise à démarrage
ok(!/#[0-9a-f]{6}/i.test(JSON.stringify(sa.games.prisme)), "Prisme : aucune couleur dans les données publiques");
r = await A.req(`/api/visual?game=prisme&date=${date}&mode=daily&round=0`);
ok(r.status === 403, "image Prisme inaccessible avant le démarrage");

// Premium : défis bonus réservés
r = await A.state("?mode=bonus");
r = await A.play({ date, mode: "bonus", game: "boussole", round: 0, answer: 10 });
ok(r.status === 402, "défis bonus refusés sans Premium");

// Sécurité : aucun identifiant de joueur dans les données publiques
const pidA = (await A.req("/api/profile")).body.code;
await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: `Fuite ${Date.now() % 100000}` }) });
const st = await B.req(`/api/stats?date=${date}`);
ok(pidA && !JSON.stringify(st.body).includes(pidA), "le classement ne divulgue pas les identifiants (jetons) des joueurs");

// Comptes
const mail = `t${Date.now()}@example.com`;
r = await A.req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "short" }) });
ok(r.status === 400, "mot de passe trop court refusé");
r = await A.req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "correct-horse" }) });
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
r = await A.req("/api/admin/day", { method: "POST", body: JSON.stringify({ action: "reroll", date, game: "frise" }) });
ok(r.status === 401, "régénération impossible sans authentification");

// Pseudo
r = await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: "<script>" }) });
ok(r.status === 400, "pseudo malveillant refusé");
const nick = `Testeur ${Date.now() % 100000}`;
r = await A.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: nick }) });
const r2 = await B.req("/api/profile", { method: "POST", body: JSON.stringify({ nickname: nick.toLowerCase() }) });
ok(r.status === 200 && r2.status === 409, "pseudos uniques (insensibles à la casse)");

console.log(failures ? `\n${failures} échec(s)` : "\nToutes les vérifications passent.");
process.exit(failures ? 1 : 0);
