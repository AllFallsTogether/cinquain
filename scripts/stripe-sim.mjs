// Test de bout en bout du paiement SANS compte Stripe : un faux serveur Stripe local remplace api.stripe.com.
//
// 1. node scripts/stripe-sim.mjs serve            (faux Stripe sur le port 12111)
// 2. Dans un autre terminal, démarrer le site avec :
//    STRIPE_API_BASE=http://localhost:12111 STRIPE_SECRET_KEY=sk_test_sim STRIPE_PRICE_ID=price_sim \
//    STRIPE_WEBHOOK_SECRET=whsec_sim RESEND_API_KEY=re_sim RESEND_API_BASE=http://localhost:12111 npm run dev
// 3. node scripts/stripe-sim.mjs test http://localhost:3000
//
// Vérifie : accord CGV exigé, paramètres envoyés à Checkout, activation au retour de paiement,
// webhook signé (signature, rejeu, ordre d'arrivée), renouvellement, résiliation, portail,
// résiliation automatique à la suppression du profil.
import { createServer } from "node:http";
import { createHmac } from "node:crypto";

const MOCK_PORT = 12111;
const [mode, BASE = "http://localhost:3000"] = process.argv.slice(2);

if (mode === "serve") {
  const st = { sessions: {}, subs: {}, invoices: {}, refunds: [], mails: [], calls: [] };
  const now = () => Math.floor(Date.now() / 1000);
  createServer(async (req, res) => {
    let raw = ""; for await (const c of req) raw += c;
    const params = Object.fromEntries(new URLSearchParams(raw));
    const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
    const url = req.url.split("?")[0];
    st.calls.push({ method: req.method, url, params, auth: req.headers.authorization });
    // Contrôle du faux serveur (réservé au test)
    if (url === "/_state") return send(200, st);
    if (req.method === "POST" && url === "/emails") { st.mails.push(JSON.parse(raw)); return send(200, { id: `mail_${st.mails.length}` }); } // faux Resend
    if (url.startsWith("/_age/")) { const [, , id, days] = url.split("/"); st.subs[id].start_date -= Number(days) * 86400; return send(200, st.subs[id]); }
    if (url.startsWith("/_set/")) { const [, , id, status, end] = url.split("/"); Object.assign(st.subs[id], { status, items: { data: [{ current_period_end: Number(end) }] } }); return send(200, st.subs[id]); }
    let m;
    if (req.method === "POST" && (m = url.match(/^\/_pay\/(cs_test_\d+)$/))) { // simule le paiement réussi
      const s = st.sessions[m[1]]; const subId = `sub_${m[1].slice(8)}`;
      const inv = `in_${m[1].slice(8)}`;
      // Facture au format récent de l'API (paiements listés dans « payments »)
      st.invoices[inv] = { id: inv, object: "invoice", amount_paid: 299, currency: "eur", payments: { data: [{ status: "paid", payment: { type: "payment_intent", payment_intent: `pi_${m[1].slice(8)}` } }] } };
      st.subs[subId] = { id: subId, object: "subscription", customer: "cus_sim", status: "active", start_date: now(), latest_invoice: inv, metadata: { player_id: s.params["subscription_data[metadata][player_id]"] }, items: { data: [{ current_period_start: now(), current_period_end: now() + 30 * 86400 }] } };
      Object.assign(s, { status: "complete", subscription: subId, customer: "cus_sim" });
      return send(200, s);
    }
    if (req.headers.authorization !== "Bearer sk_test_sim") return send(401, { error: { message: "Invalid API Key provided" } });
    if (req.method === "POST" && url === "/v1/checkout/sessions") {
      const id = `cs_test_${Object.keys(st.sessions).length + 1}`;
      st.sessions[id] = { id, params, client_reference_id: params.client_reference_id, status: "open", subscription: null, url: `https://checkout.stripe.test/${id}` };
      return send(200, st.sessions[id]);
    }
    if (req.method === "GET" && (m = url.match(/^\/v1\/checkout\/sessions\/([\w]+)$/))) return st.sessions[m[1]] ? send(200, st.sessions[m[1]]) : send(404, { error: { message: "No such checkout.session" } });
    if (req.method === "GET" && (m = url.match(/^\/v1\/subscriptions\/([\w]+)$/))) return st.subs[m[1]] ? send(200, st.subs[m[1]]) : send(404, { error: { message: `No such subscription: '${m[1]}'` } });
    if (req.method === "DELETE" && (m = url.match(/^\/v1\/subscriptions\/([\w]+)$/))) { const s = st.subs[m[1]]; if (!s) return send(404, { error: { message: "No such subscription" } }); s.status = "canceled"; return send(200, s); }
    if (req.method === "GET" && (m = url.match(/^\/v1\/invoices\/([\w]+)$/))) return st.invoices[m[1]] ? send(200, st.invoices[m[1]]) : send(404, { error: { message: "No such invoice" } });
    if (req.method === "POST" && url === "/v1/refunds") {
      if (!params.payment_intent && !params.charge) return send(400, { error: { message: "Must provide payment_intent or charge" } });
      const r = { id: `re_${st.refunds.length + 1}`, object: "refund", ...params, amount: Number(params.amount), status: "succeeded" }; st.refunds.push(r); return send(200, r);
    }
    if (req.method === "POST" && url === "/v1/billing_portal/sessions") return send(200, { url: "https://billing.stripe.test/portal", customer: params.customer });
    send(404, { error: { message: `Unrecognized request URL (${req.method}: ${url})` } });
  }).listen(MOCK_PORT, () => console.log(`Faux Stripe sur http://localhost:${MOCK_PORT}`));
} else if (mode === "test") {
  const MOCK = `http://localhost:${MOCK_PORT}`;
  let failures = 0;
  const ok = (c, label) => { console.log(`${c ? "✓" : "✗"} ${label}`); if (!c) failures++; };
  let cookie = "";
  const req = async (path, init = {}) => {
    const res = await fetch(BASE + path, { redirect: "manual", ...init, headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}), ...(init.headers || {}) } });
    const set = res.headers.get("set-cookie"); if (set && set.startsWith("cq_pid")) cookie = set.split(";")[0];
    const type = res.headers.get("content-type") || "";
    return { status: res.status, body: type.includes("json") ? await res.json() : await res.text() };
  };
  const mock = async (path, method = "GET") => (await fetch(MOCK + path, { method })).json();
  const isPremium = async () => !!(await req("/api/profile")).body?.stats?.premium;
  const sign = (payload, secret = "whsec_sim", t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex")}`;
  const hook = (event, sig) => { const p = JSON.stringify(event); return req("/api/billing/webhook", { method: "POST", body: p, headers: { "stripe-signature": sig ?? sign(p) } }); };

  await req("/api/state");
  const mail = `sim-${Date.now()}@example.com`;
  let r = await req("/api/billing/checkout", { method: "POST", body: JSON.stringify({ consent: true }) });
  ok(r.status === 401 && r.body.error.code === "account", "compte exigé avant le paiement");
  r = await req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail, password: "correct-horse", terms: true }) });
  ok(r.status === 200, "compte créé");
  r = await req("/api/billing/checkout", { method: "POST", body: JSON.stringify({}) });
  ok(r.status === 400 && r.body.error.code === "consent", "paiement refusé sans accord CGV / exécution immédiate");
  ok(!(await isPremium()), "pas Premium avant paiement");
  r = await req("/api/billing/checkout", { method: "POST", body: JSON.stringify({ consent: true }) });
  ok(r.status === 200 && /^https:\/\/checkout\.stripe\.test\/cs_test_\d+$/.test(r.body.url), "Checkout créé, redirection vers Stripe");
  const csId = r.body.url.split("/").pop();
  const st = await mock("/_state"); const p = st.sessions[csId].params;
  ok(p.mode === "subscription" && p["line_items[0][price]"] === "price_sim" && p["line_items[0][quantity]"] === "1", "abonnement au bon prix");
  ok(p.customer_email === mail, "e-mail du compte transmis à Stripe");
  const pid = p.client_reference_id;
  ok(pid && p["subscription_data[metadata][player_id]"] === pid, "joueur rattaché à l'abonnement");
  ok(!!p["subscription_data[metadata][terms_accepted_at]"] && !!p["subscription_data[metadata][immediate_start_requested_at]"], "accord CGV et exécution immédiate horodatés dans Stripe");
  ok(p.success_url.endsWith("session_id={CHECKOUT_SESSION_ID}") && p.cancel_url.endsWith("status=cancel"), "URL de retour correctes");
  ok(!!p["custom_text[submit][message]"], "mention affichée près du bouton de paiement");
  ok(!st.calls.some((c) => c.url.includes("checkout/sessions") && JSON.stringify(c.params).includes("cq_pid")), "aucun cookie transmis à Stripe");

  // Retour de paiement avant le webhook
  r = await req(`/premium?status=success&session_id=${csId}`);
  ok(!(await isPremium()), "session non payée : pas d'activation au retour");
  await mock(`/_pay/${csId}`, "POST");
  r = await req(`/premium?status=success&session_id=cs_test_999`);
  ok(!(await isPremium()), "session inconnue : pas d'activation");
  r = await req(`/premium?status=success&session_id=${csId}`);
  ok(await isPremium(), "paiement réussi : Premium activé dès le retour, sans attendre le webhook");
  ok(typeof r.body === "string" && /Premium is active|Premium est actif/.test(r.body), "message de confirmation affiché");
  const subId = (await mock("/_state")).sessions[csId].subscription;

  // Un autre joueur ne peut pas réutiliser la session
  const saved = cookie; cookie = "";
  await req("/api/state"); await req(`/premium?status=success&session_id=${csId}`);
  ok(!(await isPremium()), "la session d'un autre joueur n'active rien");
  cookie = saved;

  // Webhooks
  const ev = (id, type, object) => ({ id, type, data: { object } });
  r = await hook(ev("evt_bad", "customer.subscription.updated", { id: subId }), "t=1,v1=deadbeef");
  ok(r.status === 400, "webhook : signature invalide refusée");
  r = await hook(ev("evt_old", "customer.subscription.updated", { id: subId }), sign(JSON.stringify(ev("evt_old", "customer.subscription.updated", { id: subId })), "whsec_sim", Math.floor(Date.now() / 1000) - 3600));
  ok(r.status === 400, "webhook : signature trop ancienne refusée (anti-rejeu)");
  r = await hook(ev("evt_other", "customer.subscription.updated", { id: subId }), sign("{}", "whsec_wrong"));
  ok(r.status === 400, "webhook : mauvais secret refusé");
  await mock(`/_set/${subId}/canceled/${Math.floor(Date.now() / 1000)}`);
  r = await hook(ev("evt_1", "customer.subscription.deleted", { id: subId, status: "canceled" }));
  ok(r.status === 200 && !(await isPremium()), "résiliation (webhook) : Premium coupé");
  await mock(`/_set/${subId}/active/${Math.floor(Date.now() / 1000) + 30 * 86400}`);
  r = await hook(ev("evt_1", "customer.subscription.deleted", { id: subId, status: "canceled" }));
  ok(r.status === 200 && !(await isPremium()), "événement rejoué : ignoré (idempotence)");
  r = await hook(ev("evt_2", "invoice.paid", { subscription: subId }));
  ok(r.status === 200 && (await isPremium()), "renouvellement payé (invoice.paid) : Premium rétabli");
  r = await hook(ev("evt_3", "customer.subscription.updated", { id: subId, status: "canceled" }));
  ok(await isPremium(), "événement arrivé dans le désordre : l'état réel est relu chez Stripe");
  await mock(`/_set/${subId}/past_due/${Math.floor(Date.now() / 1000) + 86400}`);
  r = await hook(ev("evt_4", "invoice.payment_failed", { parent: { subscription_details: { subscription: subId } } }));
  ok(r.status === 200 && (await isPremium()), "échec de paiement (past_due) : Premium conservé pendant les relances Stripe");
  r = await hook(ev("evt_5", "customer.subscription.updated", { id: "sub_inconnu" }));
  ok(r.status === 500, "abonnement introuvable : erreur 500, Stripe réessaiera");
  r = await hook(ev("evt_5", "customer.subscription.updated", { id: "sub_inconnu" }));
  ok(r.status === 500, "…et l'événement n'est pas marqué comme traité");

  r = await req("/api/billing/portal", { method: "POST", body: "{}" });
  ok(r.status === 200 && r.body.url === "https://billing.stripe.test/portal", "portail client Stripe (carte, factures, résiliation)");

  // Rétractation en ligne (Code de droit économique, art. VI.61/2) : nouveau joueur abonné
  const keep = cookie; cookie = "";
  await req("/api/state");
  const mail2 = `wd-${Date.now()}@example.com`;
  await req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: mail2, password: "correct-horse", terms: true }) });
  r = await req("/api/billing/checkout", { method: "POST", body: JSON.stringify({ consent: true }) });
  const cs2 = r.body.url.split("/").pop();
  await mock(`/_pay/${cs2}`, "POST"); await req(`/premium?status=success&session_id=${cs2}`);
  ok(await isPremium(), "rétractation : joueur abonné");
  const page = await req("/retractation");
  ok(typeof page.body === "string" && /Withdraw from the contract|Se rétracter du contrat/.test(page.body) && page.body.includes(mail2), "page de rétractation accessible, e-mail du compte pré-rempli");
  const prem = await req("/premium");
  ok(/Withdraw from contract here|Se rétracter du contrat ici/.test(prem.body), "lien « Se rétracter du contrat ici » visible sur la page Premium");
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "Camille Test", email: mail2, contract: "Abonnement Cinquain Premium" }) });
  ok(r.status === 400 && r.body.error.code === "confirm", "rétractation : confirmation explicite exigée");
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "C", email: "pas-un-mail", contract: "x", confirm: true }) });
  ok(r.status === 400, "rétractation : champs invalides refusés");
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "Camille Test", email: mail2, contract: "Abonnement Cinquain Premium", confirm: true }) });
  const sub2 = `sub_${cs2.slice(8)}`;
  let s2 = await mock("/_state");
  ok(r.status === 200 && r.body.status === "auto" && !!r.body.at && !!r.body.id, "rétractation dans les 14 jours : traitée automatiquement, horodatée");
  ok(s2.subs[sub2].status === "canceled" && !(await isPremium()), "abonnement résilié immédiatement chez Stripe, Premium coupé");
  const ref = s2.refunds.at(-1);
  ok(ref && ref.payment_intent === `pi_${cs2.slice(8)}` && ref.amount >= 295 && ref.amount <= 299 && r.body.refundCents === ref.amount, `remboursement au prorata via Stripe (${ref?.amount} centimes sur 299)`);
  const ack = (await mock("/_state")).mails.find((m) => m.to?.[0] === mail2);
  ok(r.body.mailed === true && !!ack && ack.text.includes("Abonnement Cinquain Premium") && ack.text.includes(r.body.id) && ack.text.includes("Camille Test") && /\d{1,2}:\d{2}/.test(ack.text), "accusé de réception par e-mail : contenu de la déclaration, date et heure, référence");
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "Camille Test", email: mail2, contract: "Abonnement Cinquain Premium", confirm: true }) });
  ok(r.status === 200 && r.body.status === "pending" && (await mock("/_state")).refunds.length === s2.refunds.length, "deuxième déclaration : enregistrée sans second remboursement");

  // Au-delà de 14 jours : enregistrée pour examen, rien d'automatique
  cookie = "";
  await req("/api/state");
  await req("/api/account", { method: "POST", body: JSON.stringify({ action: "register", email: `old-${Date.now()}@example.com`, password: "correct-horse", terms: true }) });
  r = await req("/api/billing/checkout", { method: "POST", body: JSON.stringify({ consent: true }) });
  const cs3 = r.body.url.split("/").pop();
  await mock(`/_pay/${cs3}`, "POST"); await req(`/premium?status=success&session_id=${cs3}`);
  await mock(`/_age/sub_${cs3.slice(8)}/20`);
  const nRef = (await mock("/_state")).refunds.length;
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "Alex Test", email: "alex@example.com", contract: "Abonnement Cinquain Premium", confirm: true }) });
  s2 = await mock("/_state");
  ok(r.status === 200 && r.body.status === "pending" && s2.subs[`sub_${cs3.slice(8)}`].status === "active" && s2.refunds.length === nRef && (await isPremium()), "souscription de plus de 14 jours : demande enregistrée pour examen, abonnement intact");
  // Sans profil reconnu (autre appareil) : enregistrée, accusé de réception quand même
  cookie = "";
  r = await req("/api/billing/withdraw", { method: "POST", body: JSON.stringify({ name: "Sans Profil", email: "sans@example.com", contract: "Abonnement Cinquain Premium du 2 janvier", confirm: true }) });
  ok(r.status === 200 && r.body.status === "pending" && r.body.mailed === true, "sans connexion : déclaration acceptée, accusé de réception envoyé");
  cookie = keep;

  r = await req("/api/account", { method: "POST", body: JSON.stringify({ action: "delete" }) });
  const sub = (await mock("/_state")).subs[subId];
  ok(r.status === 200 && sub.status === "canceled", "suppression du profil : abonnement résilié chez Stripe");

  console.log(failures ? `\n${failures} échec(s)` : "\nTous les contrôles Stripe passent.");
  process.exit(failures ? 1 : 0);
} else {
  console.log("Usage : node scripts/stripe-sim.mjs serve | test [url]");
}
