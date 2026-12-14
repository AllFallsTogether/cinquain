/**
 * Réécrit « $n::jsonb » en « $n::text::jsonb ». Avec le pilote `postgres` (production), une chaîne JSON
 * passée à un paramètre typé jsonb est ré-encodée et stockée comme une *chaîne* JSON ; le passage par
 * `text` fait analyser le JSON par Postgres, comme avec PGlite.
 */
export const pgJson = (sql: string) => sql.replace(/(\$\d+)::jsonb/g, "$1::text::jsonb");
