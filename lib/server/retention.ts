import "server-only";
import { q } from "./db";

/**
 * Durées de conservation (RGPD, art. 5-1-e), appliquées chaque nuit par la tâche planifiée :
 * - profil sans compte ni Premium, inactif depuis 13 mois (durée du cookie) : supprimé ;
 * - compte inactif depuis 3 ans et sans Premium : supprimé ;
 * - liens de réinitialisation expirés, compteurs anti-abus anciens, signalements traités depuis 1 an : supprimés ;
 * - preuves de rétractation : 7 ans (durée de conservation des pièces comptables, CDE art. III.86).
 * « Activité » = la dernière partie commencée, ou à défaut la création du profil.
 */
export async function purgeExpired() {
  const idle = (months: number) => `
    select p.id from players p
    where (p.premium_until is null or p.premium_until < now())
      and coalesce((select max(r.started_at) from runs r where r.player_id = p.id), p.created_at) < now() - interval '${months} months'`;
  const anon = await q<{ id: string }>(`${idle(13)} and not exists (select 1 from accounts a where a.player_id = p.id) limit 5000`);
  const accounts = await q<{ id: string }>(`${idle(36)} and exists (select 1 from accounts a where a.player_id = p.id) limit 5000`);
  const ids = [...anon, ...accounts].map((r) => r.id);
  for (let i = 0; i < ids.length; i += 500) {
    const chunk = ids.slice(i, i + 500);
    const ph = chunk.map((_, j) => `$${j + 1}`).join(",");
    await q(`delete from plays where player_id in (${ph})`, chunk);
    await q(`delete from players where id in (${ph})`, chunk);
  }
  await q("delete from password_resets where expires_at < now() - interval '1 day'");
  await q("delete from rate_limits where win < $1", [Date.now() - 2 * 86_400_000]).catch(() => {});
  await q("delete from reports where status <> 'open' and created_at < now() - interval '12 months'");
  await q("delete from withdrawals where status <> 'pending' and created_at < now() - interval '7 years'");
  return { anonymous: anon.length, accounts: accounts.length };
}
