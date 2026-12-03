// Boîte aux lettres du test OMSAT envoyé aux clients.
// Le navigateur du client chiffre ses réponses avec la clé publique du coach (dans le lien) :
// ce serveur ne range que des données illisibles, une par invitation, jusqu'à ce que l'app du coach les récupère et les efface.
//   POST   /api/omsat            { id, data }   dépôt (une seule fois par invitation)
//   GET    /api/omsat?ids=a,b,c                 relève : { a: data, ... } pour celles qui sont arrivées
//   DELETE /api/omsat?id=a                      suppression après réception
import { del, get, put } from '@vercel/blob';

const ID = /^[A-Za-z0-9_-]{22}$/; // 16 octets aléatoires en base64url, connus du seul coach et de son client
const TAILLE_MAX = 16 * 1024;
const chemin = (id) => `omsat/${id}.json`;

// En local (sans Vercel Blob), une simple mémoire pour tester.
const memoire = globalThis.__omsatMemoire || (globalThis.__omsatMemoire = new Map());
const enLigne = () => !!process.env.BLOB_READ_WRITE_TOKEN;

async function lire(id) {
  if (!enLigne()) return memoire.get(id) ?? null;
  const r = await get(chemin(id), { access: 'private', useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  return await new Response(r.stream).text();
}
async function deposer(id, data) {
  if (!enLigne()) { if (memoire.has(id)) throw new Error('existe'); memoire.set(id, data); return; }
  await put(chemin(id), data, { access: 'private', allowOverwrite: false, addRandomSuffix: false, contentType: 'application/json' });
}
async function effacer(id) {
  if (!enLigne()) { memoire.delete(id); return; }
  await del(chemin(id)).catch(() => {});
}

const json = (corps, status = 200) => new Response(JSON.stringify(corps), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});

export async function POST(req) {
  const brut = await req.text();
  if (brut.length > TAILLE_MAX) return json({ erreur: 'trop volumineux' }, 413);
  let corps;
  try { corps = JSON.parse(brut); } catch { return json({ erreur: 'JSON invalide' }, 400); }
  const { id, data } = corps || {};
  if (!ID.test(id || '') || typeof data !== 'string' || !data) return json({ erreur: 'requête invalide' }, 400);
  try { await deposer(id, data); } catch { return json({ erreur: 'déjà envoyé' }, 409); }
  return json({ ok: true });
}

export async function GET(req) {
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter((x) => ID.test(x)).slice(0, 50);
  const recus = {};
  await Promise.all(ids.map(async (id) => { const d = await lire(id); if (d) recus[id] = d; }));
  return json(recus);
}

export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!ID.test(id)) return json({ erreur: 'requête invalide' }, 400);
  await effacer(id);
  return json({ ok: true });
}
