// ProPulse — suivi des patients. Données stockées dans le navigateur (localStorage).
const KEY = 'propulse-coaching-v1';
const app = document.getElementById('app');
const dlg = document.getElementById('dlg');
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID();
const today = () => new Date().toLocaleDateString('sv'); // AAAA-MM-JJ local

// ---------- Stockage ----------
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { /* stockage bloqué */ }
  if (!raw) return { patients: [], seances: [] };
  try { return JSON.parse(raw); } catch {
    localStorage.setItem(KEY + '-corrompu-' + Date.now(), raw); // ne jamais écraser des données illisibles sans copie
    return { patients: [], seances: [] };
  }
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); flashSaved(); return true; }
  catch (e) { alert('Enregistrement impossible : ' + e.message); return false; }
}
navigator.storage?.persist?.();

const getP = (id) => db.patients.find((p) => p.id === id);
const getS = (id) => db.seances.find((s) => s.id === id);
const seancesOf = (pid) => db.seances.filter((s) => s.patientId === pid)
  .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
const bilansOf = (pid) => seancesOf(pid).filter((s) => estComplet(s.bilan));

// ---------- Formats ----------
function age(d) {
  if (!d) return null;
  const [y, m, j] = d.split('-').map(Number), n = new Date();
  let a = n.getFullYear() - y;
  if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < j)) a--;
  return a;
}
const fmtDate = (d) => d ? new Date(d + 'T12:00').toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const fmtNum = (n) => n == null ? '—' : n.toFixed(1).replace('.', ',');
const initials = (p) => ((p.prenom || ' ')[0] + (p.nom || ' ')[0]).toUpperCase();
const fullName = (p) => `${p.prenom || ''} ${p.nom || ''}`.trim();
const anneesPratique = (p) => p.depuis ? Math.max(0, new Date().getFullYear() - Number(p.depuis)) : null;

// ---------- Icônes (style fascicule) ----------
const ICONS = {
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  lotus: '<path d="M12 20c-4 0-8-3-8-7 2 0 4 1 5 2 0-4 1-7 3-9 2 2 3 5 3 9 1-1 3-2 5-2 0 4-4 7-8 7z"/>',
  cycle: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M15 9l5-5M17 4h3v3"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.6A5 5 0 0 1 21 19"/>',
  chart: '<path d="M3 20h18"/><path d="M5 16l5-5 3 3 6-6"/><path d="M15 8h4v4"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 10h8"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4"/><path d="M9 10h6M9 14h6M9 18h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  circles: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5"/>',
  body: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15l-3 6M12 15l3 6"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17v-6a4 4 0 0 1 4-4h6M18 7v6a4 4 0 0 1-4 4H8"/>',
  focus: '<path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5"/><circle cx="12" cy="12" r="3"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4z"/><path d="M12 5v16"/>',
  tools: '<path d="M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3z"/><path d="M5 3l3 3-2 2-3-3"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  quote: '<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>',
};
function ic(name, cls = '') {
  if (name === 'stop') return `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z" fill="#C8443A" stroke="#fff" stroke-width="1.2"/><text x="12" y="14.6" font-size="6.4" font-weight="800" fill="#fff" stroke="none" text-anchor="middle" font-family="Montserrat,Arial">STOP</text></svg>`;
  return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// ---------- Routeur ----------
function route() {
  const [, view, id, sub] = location.hash.split('/');
  window.scrollTo(0, 0);
  if (view === 'p' && getP(id)) return viewPatient(getP(id), sub);
  if (view === 's' && getS(id)) return viewSeance(getS(id), sub);
  if (view === 'outils') return viewOutils(id);
  if (view === 'sauvegarde') return viewSauvegarde();
  viewHome();
}
const daysSince = (d) => Math.floor((Date.now() - new Date(d + 'T12:00')) / 864e5);

// ---------- Boîte à outils ----------
let filtre = 'tous', moment = 'tous';
const enSport = (f) => 'En ' + f.sports.join(' / ');
// fams : familles de sports du patient → exemples concrets dans son sport, sinon l'exemple général.
function methodCard(k, num, fams = []) {
  const mt = METHODES[k];
  const exemples = fams.length
    ? fams.map((f) => `<p class="example sport"><b>${h(enSport(f))} :</b> ${h(EX_SPORT[k][f.fam])}</p>`).join('')
    : `<p class="example"><b>Exemple :</b> ${h(mt.exemple)}</p>`;
  return `<article class="method" id="m-${k}">
    <header>${num ? `<span class="num">${num}</span>` : ''}<h4>${h(mt.nom)}</h4>${!num && ORDRE_USAGE.indexOf(k) < TRES_UTILISEES ? '<span class="pop">★ Très utilisée</span>' : ''}<span class="when">${h(mt.quand)}</span></header>
    <div class="mbody">
      <div class="micon">${ic(mt.icon)}</div>
      <div>
        <p><b>Objectif :</b> ${h(mt.objectif)}</p>
        <p class="mt"><b>Comment faire ?</b></p>
        <ol class="howto">${mt.etapes.map((e) => `<li>${h(e)}</li>`).join('')}</ol>
        ${exemples}
      </div>
    </div>
    ${mt.detail ? `<details class="deep"><summary>${ic('list')} Fiche complète : tout savoir sur cet outil</summary>${mt.detail.map((d) => `<h5>${h(d.titre)}</h5><ul class="bullets">${d.items.map((i) => `<li>${h(i)}</li>`).join('')}</ul>`).join('')}</details>` : ''}
    <footer><span>💡 <b>Astuce :</b> ${h(mt.astuce)}</span><span class="dur">Durée : ${h(mt.duree)}</span>${mt.ref ? `<span class="ref">📖 Livre d’A. Mette, p. ${mt.ref}</span>` : ''}</footer>
    <div class="moments">${mt.moments.map((m) => `<span class="mom ${m}">${h(MOMENTS[m])}</span>`).join('')}</div>
  </article>`;
}
const outilsDe = (p) => [...new Set([...p.methodes, ...p.plus])];
function viewOutils(focus) {
  if (focus && METHODES[focus]) { filtre = 'tous'; moment = 'tous'; }
  const keys = (filtre === 'tous' ? Object.keys(METHODES) : outilsDe(PROFILS[filtre]))
    .filter((k) => moment === 'tous' || METHODES[k].moments.includes(moment))
    .sort((a, b) => ORDRE_USAGE.indexOf(a) - ORDRE_USAGE.indexOf(b));
  const chips = (act, cur, list) => list.map(([k, l]) =>
    `<button class="fchip ${k === cur ? 'on' : ''}" data-act="${act}" data-k="${k}" aria-pressed="${k === cur}">${h(l)}</button>`).join('');
  app.innerHTML = `
  <div class="page-head"><div><h1>Boîte à outils</h1><p class="muted">${Object.keys(METHODES).length} méthodes de préparation mentale, à proposer et ajuster selon chaque sportif.</p></div></div>
  <div class="filter-box card">
    <div class="frow"><span class="flabel">${ic('cal')} Quand ?</span><div class="filters" role="group" aria-label="Filtrer par moment">${chips('moment', moment, [['tous', 'Tous les moments'], ...Object.entries(MOMENTS)])}</div></div>
    <div class="frow"><span class="flabel">${ic('target')} Pour quoi ?</span><div class="filters" role="group" aria-label="Filtrer par besoin">${chips('filtre', filtre, [['tous', 'Tous les besoins'], ...Object.entries(PROFILS).map(([k, p]) => [k, p.court])])}</div></div>
    <p class="muted small">${keys.length} outil${keys.length > 1 ? 's' : ''} affiché${keys.length > 1 ? 's' : ''}</p>
  </div>
  ${keys.length ? '' : '<p class="muted">Aucun outil ne correspond à ces deux filtres. Élargis l’un des deux.</p>'}
  <div class="methods">${keys.map((k) => methodCard(k)).join('')}</div>

  <h3 class="section-title">Choisir l’outil selon le besoin</h3>
  <div class="card table-wrap"><table class="tbl">
    <thead><tr><th>Besoin observé</th><th>Outils prioritaires</th><th>Pour aller plus loin</th></tr></thead>
    <tbody>${Object.values(PROFILS).map((p) => `<tr><td><b>${h(p.court)}</b><div class="muted small">${h(p.nom)}</div></td>
      <td>${p.methodes.map((k) => `<a class="tag" href="#/outils/${k}">${h(METHODES[k].nom)}</a>`).join('')}</td>
      <td>${p.plus.map((k) => `<a class="tag light" href="#/outils/${k}">${h(METHODES[k].nom)}</a>`).join('')}</td></tr>`).join('')}</tbody>
  </table></div>

  <h3 class="section-title">Repères professionnels</h3>
  <div class="cols">
    <section class="card alert-card"><h3 class="h3">${ic('alert')} Signaux qui doivent amener à orienter</h3>
      <ul class="bullets">${ALERTES.map((a) => `<li>${h(a)}</li>`).join('')}</ul>
      <p class="muted small mt">Le coaching mental accompagne la performance ; il ne remplace ni une psychothérapie ni un suivi médical. En cas de doute : médecin traitant, psychologue du sport, en urgence le 112, ligne de prévention du suicide 1813 (Belgique).</p></section>
    <section class="card"><h3 class="h3">${ic('flag')} Bonnes pratiques du coach</h3>
      <ul class="bullets">${BONNES_PRATIQUES.map((a) => `<li>${h(a)}</li>`).join('')}</ul></section>
  </div>`;
  if (focus) {
    const el = document.getElementById('m-' + focus);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); }
  }
}
addEventListener('hashchange', route);

// ---------- Accueil ----------
let query = '';
function viewHome() {
  app.innerHTML = `
  <div class="page-head">
    <div><h1>Mes clients</h1><p class="muted">${db.patients.length} sportif${db.patients.length > 1 ? 's' : ''} suivi${db.patients.length > 1 ? 's' : ''}</p></div>
    <button class="btn primary" data-act="newPatient">${ic('plus')} Nouveau client</button>
  </div>
  ${rappels()}
  ${db.patients.length ? `<label class="search">${ic('search')}<input type="search" id="search" placeholder="Rechercher un nom, un sport…" value="${h(query)}"></label>` : ''}
  <div class="grid" id="grid"></div>`;
  renderGrid();
  document.getElementById('search')?.addEventListener('input', (e) => { query = e.target.value; renderGrid(); });
}
function renderGrid() {
  const q = query.toLowerCase();
  const list = db.patients.filter((p) => `${fullName(p)} ${p.sport} ${p.nom} ${p.prenom}`.toLowerCase().includes(q))
    .sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'));
  document.getElementById('grid').innerHTML = list.map(card).join('') || (db.patients.length
    ? '<p class="muted">Aucun client ne correspond.</p>'
    : `<div class="empty card"><div class="empty-ico">${ic('people')}</div><h2>Bienvenue !</h2><p class="muted">Crée ta première fiche client pour commencer le suivi.</p><button class="btn primary" data-act="newPatient">${ic('plus')} Nouveau client</button></div>`);
}
function card(p) {
  const last = seancesOf(p.id)[0], b = bilansOf(p.id)[0];
  const a = b && analyse(b.bilan);
  return `<a class="card pcard" href="#/p/${p.id}">
    <div class="avatar">${h(initials(p))}</div>
    <div class="pcard-body">
      <strong>${h(fullName(p))}</strong>
      <div class="muted small">${[p.sport, age(p.naissance) != null ? age(p.naissance) + ' ans' : '', p.niveau].filter(Boolean).map(h).join(' · ')}</div>
      <div class="pcard-foot">
        ${a ? `<span class="badge">${h(a.main.court)}</span>` : '<span class="badge grey">Pas encore de bilan</span>'}
        <span class="muted small">${last ? 'Dernière séance : ' + fmtDate(last.date) : 'Aucune séance'}</span>
      </div>
    </div></a>`;
}
// Suivi : relancer les sportifs sans séance récente et refaire les bilans toutes les 4 à 6 semaines.
function rappels() {
  const items = [];
  db.patients.forEach((p) => {
    const last = seancesOf(p.id)[0], b = bilansOf(p.id)[0];
    if (last && daysSince(last.date) > 30) items.push([p, `pas de séance depuis ${daysSince(last.date)} jours`]);
    if (last && !b) items.push([p, 'aucun bilan complet : à faire pour générer son plan']);
    else if (b && daysSince(b.date) > 42) items.push([p, `dernier bilan il y a ${daysSince(b.date)} jours : le refaire pour mesurer les progrès`]);
  });
  if (!items.length) return '';
  return `<section class="card rappels"><h3 class="h3">${ic('flag')} À suivre</h3><ul>${items.slice(0, 8).map(([p, t]) =>
    `<li><a href="#/p/${p.id}"><b>${h(fullName(p))}</b> · ${h(t)}</a></li>`).join('')}</ul></section>`;
}

// ---------- Fiche patient ----------
function viewPatient(p, tab = 'seances') {
  const ss = seancesOf(p.id);
  const ag = age(p.naissance), ans = anneesPratique(p);
  const chips = [
    ag != null && `<span class="chip">${ic('cal')} ${ag} ans <span class="muted">· né(e) le ${fmtDate(p.naissance)}</span></span>`,
    p.sport && `<span class="chip">${ic('trophy')} ${h(p.sport)}</span>`,
    p.niveau && `<span class="chip">${ic('chart')} ${h(p.niveau)}</span>`,
    p.depuis && `<span class="chip">${ic('cycle')} Pratique depuis ${h(p.depuis)}${ans != null ? ` <span class="muted">· ${ans} an${ans > 1 ? 's' : ''}</span>` : ''}</span>`,
    p.profession && `<span class="chip">${ic('people')} ${h(p.profession)}</span>`,
    p.club && `<span class="chip">${ic('flag')} ${h(p.club)}</span>`,
    p.tel && `<a class="chip" href="tel:${h(p.tel.replace(/\s/g, ''))}">${ic('chat')} ${h(p.tel)}</a>`,
    p.email && `<a class="chip" href="mailto:${h(p.email)}">${ic('chat')} ${h(p.email)}</a>`,
  ].filter(Boolean).join('');
  const nbAn = Object.values(p.anamnese || {}).filter((v) => v && v.trim()).length;
  const tabs = [['seances', `Séances <span class="count">${ss.length}</span>`], ['plan', 'Profil &amp; plan d’action'], ['entretien', `Entretien initial <span class="count">${nbAn}/${ANAMNESE.flatMap((g) => g.q).length}</span>`]];
  if (!tabs.some(([k]) => k === tab)) tab = 'seances';
  app.innerHTML = `
  <a class="back" href="#/">← Mes clients</a>
  <section class="card phead" data-pid="${p.id}">
    <div class="avatar lg">${h(initials(p))}</div>
    <div class="pinfo"><h1>${h(fullName(p))}</h1><div class="chips">${chips || '<span class="muted small">Complète la fiche via « Modifier ».</span>'}</div></div>
    <div class="actions">
      <button class="btn primary" data-act="newSeance">${ic('plus')} Nouvelle séance</button>
      <button class="btn gold" data-act="bilan">${ic('clip')} Bilan</button>
      <button class="btn ghost" data-act="editPatient">Modifier</button>
    </div>
  </section>
  <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/p/${p.id}/${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</nav>
  <div data-pid="${p.id}">${tab === 'plan' ? planHtml(p) : tab === 'entretien' ? anamneseHtml(p) : seancesHtml(ss)}</div>`;
  app.querySelectorAll('[data-an]').forEach((t) => t.addEventListener('input', () => {
    p.anamnese = p.anamnese || {};
    p.anamnese[t.dataset.an] = t.value;
    debouncedSave();
  }));
}
function anamneseHtml(p) {
  const an = p.anamnese || {};
  return `<section class="card">
    <div class="row between wrap"><div><h2>Entretien initial</h2><p class="muted small">Un guide pour la première séance : remplis au fil de l’échange, dans l’ordre qui te convient.</p></div><span class="saved" id="saved"></span></div>
    ${ANAMNESE.map((g) => `<h3 class="h3 an-title">${ic(g.icon)} ${h(g.titre)}</h3>
      <div class="cols tight">${g.q.map((q) => `<label class="field"><span class="lbl">${h(q.l)}</span><textarea data-an="${q.k}" rows="3">${h(an[q.k])}</textarea></label>`).join('')}</div>`).join('')}
  </section>`;
}
function seancesHtml(ss) {
  if (!ss.length) return `<div class="empty card"><div class="empty-ico">${ic('cal')}</div><h2>Aucune séance</h2><p class="muted">Crée une séance pour prendre tes notes, ou démarre directement par un bilan.</p><div class="row center"><button class="btn primary" data-act="newSeance">${ic('plus')} Nouvelle séance</button><button class="btn gold" data-act="bilan">${ic('clip')} Faire un bilan</button></div></div>`;
  return `<div class="slist">${ss.map((s) => {
    const m = s.bilan && moyenne(s.bilan);
    return `<a class="card srow" href="#/s/${s.id}">
      <div class="sdate"><span>${new Date(s.date + 'T12:00').getDate()}</span><small>${new Date(s.date + 'T12:00').toLocaleDateString('fr-BE', { month: 'short', year: 'numeric' })}</small></div>
      <div class="sbody">
        <div class="row gap wrap">${s.bilan ? `<span class="badge gold">${ic('clip')} Bilan · ${fmtNum(m)}/10${estComplet(s.bilan) ? '' : ' (incomplet)'}</span>` : ''}
          ${s.debrief ? `<span class="badge">${ic('flag')} Débrief${s.debrief.match ? ' · ' + h(s.debrief.match) : ''}${s.debrief.note ? ` · ${s.debrief.note}/10` : ''}</span>` : ''}
          ${(s.outils || []).filter((k) => METHODES[k]).map((k) => `<span class="badge grey">${h(METHODES[k].nom)}</span>`).join('')}</div>
        <p class="${s.notes ? '' : 'muted'}">${s.notes ? h(s.notes.slice(0, 220)) + (s.notes.length > 220 ? '…' : '') : 'Pas de notes'}</p>
        ${s.devoirs ? `<p class="small devoir">${ic('target')} <b>À faire :</b> ${h(s.devoirs)}</p>` : ''}
      </div><span class="chev">›</span></a>`;
  }).join('')}</div>`;
}

// ---------- Profil & plan d'action ----------
function planHtml(p) {
  const bs = bilansOf(p.id);
  if (!bs.length) return `<div class="empty card"><div class="empty-ico">${ic('brain')}</div><h2>Pas encore de profil</h2><p class="muted">Le profil et le plan d’action se génèrent automatiquement à partir d’un bilan complet (les 8 critères notés).</p><button class="btn gold" data-act="bilan">${ic('clip')} Faire le bilan</button></div>`;
  const cur = bs[0], prev = bs[1], b = cur.bilan, a = analyse(b), m = moyenne(b);
  const mets = a.methodes.map((k) => METHODES[k]);
  const alerte = m < 4 || CRITERES.some((c) => b.scores[c.key] <= 2);
  const compte = {};
  seancesOf(p.id).forEach((s) => (s.outils || []).forEach((k) => { if (METHODES[k]) compte[k] = (compte[k] || 0) + 1; }));
  const dejaTravailles = Object.entries(compte).sort((x, y) => y[1] - x[1]);
  const premier = bs[bs.length - 1];
  const fams = famillesDe(p.sport);
  const routines = { ...ROUTINES, ...(fams.length && { entre: { ...ROUTINES.entre, ...ENTRE_SPORT[fams[0].fam] } }) };

  const scores = CRITERES.map((c) => {
    const v = b.scores[c.key], n = niveau(v), d = prev ? v - prev.bilan.scores[c.key] : 0;
    return `<div class="score">
      <span class="sico">${ic(c.icon)}</span>
      <div class="sl"><strong>${c.label}</strong><div class="bar"><span class="${n.cls}" style="width:${v * 10}%"></span></div></div>
      <div class="sv"><b>${v}</b><small class="lvl ${n.cls}">${n.txt}</small>${prev && d ? `<small class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲ +' : '▼ '}${d}</small>` : ''}</div>
    </div>`;
  }).join('');

  const steps = [
    ['search', 'Identifier', `Bilan du ${fmtDate(cur.date)} · moyenne ${fmtNum(m)}/10`],
    ['brain', 'Comprendre', `Analyser avec le sportif ses pensées et réactions : ${a.main.court.toLowerCase()}.`],
    ['gear', 'Apprendre', `Semaines 1–2 : découvrir ${mets[0].nom} et ${mets[1].nom}, pratique 5 min par jour.`],
    ['chart', 'Expérimenter', `Semaines 3–4 : intégrer ${mets[2].nom} à l’entraînement + une simulation de pression.`],
    ['star', 'Progresser', 'Débriefing mental après chaque match, puis nouveau bilan dans 4 à 6 semaines.'],
  ];

  return `
  <div class="plan-tools no-print-hide"><span class="muted small">Basé sur le bilan du ${fmtDate(cur.date)}${prev ? ` · comparé au ${fmtDate(prev.date)}` : ''}</span><button class="btn ghost small" data-act="print">${ic('print')} Imprimer / PDF</button></div>
  <div class="print-only print-head"><img class="logo-mark" src="logo-mark.jpg" alt=""> <span class="logo-main">Pro<b>Pulse</b> Mental</span> — Plan d’action de ${h(fullName(p))}</div>
  <section class="profile-card">
    <div class="pc-left">
      <span class="eyebrow">Profil identifié</span>
      <h2>${h(a.main.nom)}</h2>
      <p>${h(a.main.probleme)}</p>
      ${a.secondaires.length ? `<p class="also"><b>À surveiller aussi :</b> ${a.secondaires.map((s) => h(s.court)).join(', ')}</p>` : ''}
      <p class="goal">${ic('target')} <span><b>Objectif :</b> ${h(a.main.objectif)}</span></p>
    </div>
    <div class="pc-right"><div class="ring" style="--v:${m * 10}"><span>${fmtNum(m)}</span><small>/10</small></div><small>Moyenne</small></div>
  </section>

  <div class="cols">
    <section class="card"><h3 class="h3">Résultats du bilan</h3>
      ${radar(b, bs.length > 1 ? premier.bilan : null)}
      ${bs.length > 1 ? `<p class="legend"><span class="lg cur"></span> ${fmtDate(cur.date)} <span class="lg first"></span> premier bilan (${fmtDate(premier.date)})</p>` : ''}
      <div class="scores">${scores}</div>
      ${bs.length > 1 ? `<h3 class="h3 mt2">${ic('chart')} Évolution de la moyenne</h3><div class="evo">${bs.slice().reverse().map((x) => {
        const v = moyenne(x.bilan);
        return `<div class="evo-row"><span class="small">${new Date(x.date + 'T12:00').toLocaleDateString('fr-BE', { day: 'numeric', month: 'short', year: '2-digit' })}</span><div class="bar"><span class="${niveau(Math.round(v)).cls}" style="width:${v * 10}%"></span></div><b>${fmtNum(v)}</b></div>`;
      }).join('')}</div>` : ''}
    </section>
    <section class="card">
      <h3 class="h3">La démarche ProPulse</h3>
      <ol class="steps">${steps.map(([i, t, d], k) => `<li class="${k === 0 ? 'done' : ''}"><span class="step-ico">${ic(i)}</span><div><b>${k + 1}. ${t}</b><p>${h(d)}</p></div></li>`).join('')}</ol>
      <div class="smart"><span class="eyebrow">Objectif SMART proposé</span><p>« ${h(a.main.smart)} »</p>
      ${b.objectif ? `<span class="eyebrow">Objectif prioritaire fixé par le sportif</span><p>« ${h(b.objectif)} »</p>` : ''}</div>
    </section>
  </div>

  ${b.forts || b.axes ? `<div class="cols"><section class="card"><h3 class="h3">${ic('target')} Ses points forts</h3><p class="pre">${h(b.forts || '—')}</p></section><section class="card"><h3 class="h3">${ic('chart')} Ses axes de progression</h3><p class="pre">${h(b.axes || '—')}</p></section></div>` : ''}

  <h3 class="section-title">Les outils à travailler</h3>
  ${fams.length ? `<p class="muted small">Exemples adaptés à : <b>${h(p.sport)}</b></p>` : p.sport ? '' : '<p class="muted small">Renseigne les sports pratiqués dans la fiche (« Modifier ») pour obtenir des exemples adaptés à son sport.</p>'}
  <div class="methods">${a.methodes.map((k, i) => methodCard(k, i + 1, fams)).join('')}</div>
  <p class="muted small mt">Pour aller plus loin : ${a.main.plus.map((k) => `<a class="tag light" href="#/outils/${k}">${ic(METHODES[k].icon)} ${h(METHODES[k].nom)}</a>`).join('')}</p>
  ${dejaTravailles.length ? `<p class="muted small mt">Déjà travaillés en séance : ${dejaTravailles.map(([k, n]) => `<span class="tag grey">${h(METHODES[k].nom)} ×${n}</span>`).join('')}</p>` : ''}

  <div class="cols">
    <section class="card"><h3 class="h3">${ic('quote')} Questions à explorer en séance</h3>
      <ul class="bullets q">${a.main.questions.map((q) => `<li>${h(q)}</li>`).join('')}</ul></section>
    <section class="card"><h3 class="h3">${ic('trophy')} Exercices terrain <small class="muted">(à proposer à l’entraîneur)</small></h3>
      <ul class="bullets">${fams.map((f) => `<li><b>${h(enSport(f))} :</b> ${h(TERRAIN_SPORT[a.mainKey][f.fam])}</li>`).join('')}${a.main.terrain.map((q) => `<li>${h(q)}</li>`).join('')}</ul></section>
  </div>

  <h3 class="section-title">Routine pratique</h3>
  <div class="routines">${Object.entries(routines).map(([k, r]) => `
    <div class="routine ${k === a.main.routine ? 'focus' : ''}">
      <h4>${ic(r.icon)} ${r.titre}${k === a.main.routine ? '<span class="prio">Priorité</span>' : ''}</h4>
      <ul>${r.items.map((it) => `<li>${h(it)}</li>`).join('')}</ul>
    </div>`).join('')}</div>

  ${alerte ? `<div class="notice warn">${ic('heart')}<span><b>Repère professionnel :</b> certains scores sont très bas. Le coaching ne remplace pas une prise en charge psychologique ou médicale ; en cas de souffrance importante ou persistante, oriente vers un professionnel de santé qualifié.</span></div>` : ''}
  <p class="muted small foot-note">Adapter chaque technique : proposer, observer le ressenti et ajuster. Mieux vaut commencer par peu d’outils bien maîtrisés.</p>`;
}

// Radar des 8 critères : bilan actuel (plein) et premier bilan (pointillés).
function radar(b, ref) {
  const S = 300, C = S / 2, R = 100, n = CRITERES.length;
  const pt = (i, v) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [C + Math.cos(t) * R * v / 10, C + Math.sin(t) * R * v / 10]; };
  const poly = (bb) => CRITERES.map((c, i) => pt(i, bb.scores[c.key]).map((x) => x.toFixed(1)).join(',')).join(' ');
  const court = { confiance: 'Confiance', stress: 'Stress', erreurs: 'Erreurs', concentration: 'Concentration', frustration: 'Frustration', communication: 'Communication', motivation: 'Motivation', plaisir: 'Plaisir' };
  return `<svg class="radar" viewBox="0 0 ${S} ${S}" role="img" aria-label="Radar du bilan">
    ${[2, 4, 6, 8, 10].map((v) => `<polygon points="${CRITERES.map((c, i) => pt(i, v).join(',')).join(' ')}" class="rg"/>`).join('')}
    ${CRITERES.map((c, i) => { const [x, y] = pt(i, 10); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" class="rg"/>`; }).join('')}
    ${ref ? `<polygon points="${poly(ref)}" class="rp first"/>` : ''}
    <polygon points="${poly(b)}" class="rp cur"/>
    ${CRITERES.map((c, i) => { const [x, y] = pt(i, 12.6); return `<text x="${x}" y="${y + 4}" text-anchor="middle">${court[c.key]}</text>`; }).join('')}
  </svg>`;
}

// ---------- Séance ----------
function viewSeance(s, focus) {
  const p = getP(s.patientId);
  // Séance précédente (par date) : on rappelle la consigne donnée.
  const prev = seancesOf(p.id).find((x) => x.id !== s.id && (x.date < s.date || (x.date === s.date && x.createdAt < s.createdAt)));
  const b = bilansOf(p.id)[0], a = b && analyse(b.bilan);
  const conseilles = a ? outilsDe(a.main) : [];
  const outils = s.outils || [];
  app.innerHTML = `
  <a class="back" href="#/p/${p.id}">← ${h(fullName(p))}</a>
  ${prev?.devoirs ? `<div class="notice teal">${ic('target')}<span><b>Consigne de la séance du ${fmtDate(prev.date)} :</b> ${h(prev.devoirs)}<br><span class="small muted">Commence par faire le point : a-t-elle été appliquée ? Qu’est-ce qui a marché ?</span></span></div>` : ''}
  <section class="card">
    <div class="row between wrap">
      <h1 class="seance-title">Séance du <input type="date" id="sDate" value="${s.date}" aria-label="Date de la séance"></h1>
      <span class="saved" id="saved"></span>
    </div>
    <div class="row between wrap"><label class="lbl" for="sNotes">Notes de séance</label><button class="btn ghost small" data-act="trame" title="Ajoute une trame de séance dans les notes">${ic('list')} Insérer la trame</button></div>
    <textarea id="sNotes" rows="12" placeholder="Ce que le sportif partage, observations, exercices réalisés…">${h(s.notes)}</textarea>
    <span class="lbl">${ic('tools')} Outils travaillés <small class="muted">${a ? '(en doré : conseillés pour son profil)' : ''}</small></span>
    <div class="filters">${Object.keys(METHODES).sort((x, y) => conseilles.includes(y) - conseilles.includes(x)).map((k) =>
      `<button type="button" class="fchip ${outils.includes(k) ? 'on' : ''} ${conseilles.includes(k) ? 'reco' : ''}" data-act="outil" data-k="${k}" aria-pressed="${outils.includes(k)}">${h(METHODES[k].nom)}</button>`).join('')}</div>
    <label class="lbl" for="sDevoirs">${ic('target')} À faire d’ici la prochaine séance</label>
    <textarea id="sDevoirs" rows="2" placeholder="Ex. : cohérence cardiaque 3 × 5 min par jour, noter 3 réussites après chaque entraînement…">${h(s.devoirs)}</textarea>
  </section>
  <section class="card bilan" id="debrief">${debriefHtml(s)}</section>
  <section class="card bilan" id="bilan">${bilanHtml(s)}</section>
  <div class="row between seance-foot">
    <button class="btn danger" data-act="delSeance">Supprimer la séance</button>
    <a class="btn primary" href="#/p/${p.id}">Terminer</a>
  </div>`;
  const notes = document.getElementById('sNotes');
  notes.addEventListener('input', () => { s.notes = notes.value; debouncedSave(); });
  const dev = document.getElementById('sDevoirs');
  dev.addEventListener('input', () => { s.devoirs = dev.value; debouncedSave(); });
  document.getElementById('sDate').addEventListener('change', (e) => { if (e.target.value) { s.date = e.target.value; save(); } });
  bindDebrief(s);
  if (focus === 'bilan' || focus === 'debrief') document.getElementById(focus).scrollIntoView({ behavior: 'smooth' });
  else if (!s.notes) notes.focus();
}
function debriefHtml(s) {
  if (!s.debrief) return `<div class="bilan-cta"><div class="empty-ico">${ic('flag')}</div><div><h2>Débriefing de match</h2><p class="muted">Les 5 questions du débriefing mental, le résultat et une note de son mental sur le match.</p></div><button class="btn ghost" data-act="addDebrief">Ajouter un débrief de match</button></div>`;
  const d = s.debrief;
  return `
  <div class="row between wrap"><h2>${ic('flag')} Débriefing de match</h2></div>
  <div class="cols tight">
    <label class="field"><span class="lbl">Match / tournoi / adversaire</span><input data-db="match" value="${h(d.match)}"></label>
    <label class="field"><span class="lbl">Résultat</span><input data-db="resultat" value="${h(d.resultat)}" placeholder="Ex. : défaite 6-4 4-6 5-7"></label>
  </div>
  <span class="lbl">Note de son mental sur ce match</span>
  <div class="scale">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
    `<button type="button" class="dot ${d.note === n ? 'on ' + niveau(n).cls : ''}" data-note="${n}" aria-pressed="${d.note === n}">${n}</button>`).join('')}</div>
  ${METHODES.debriefing.etapes.map((q, i) => `<label class="field"><span class="lbl">${i + 1}. ${h(q)}</span><textarea data-db="q${i}" rows="2">${h(d['q' + i])}</textarea></label>`).join('')}
  <div class="row between wrap bilan-foot"><button class="btn link-danger" data-act="delDebrief">Retirer le débrief</button><span class="muted small">Commence toujours par ce qui a été réussi.</span></div>`;
}
function bindDebrief(s) {
  const el = document.getElementById('debrief');
  el.querySelectorAll('[data-db]').forEach((t) => t.addEventListener('input', () => { s.debrief[t.dataset.db] = t.value; debouncedSave(); }));
}
function refreshDebrief(s) { document.getElementById('debrief').innerHTML = debriefHtml(s); bindDebrief(s); }
function bilanHtml(s) {
  if (!s.bilan) return `<div class="bilan-cta"><div class="empty-ico">${ic('clip')}</div><div><h2>Bilan mental</h2><p class="muted">Les 8 critères notés de 1 à 10, avec points forts, axes de progression et objectif.</p></div><button class="btn gold" data-act="addBilan">Faire le bilan dans cette séance</button></div>`;
  const b = s.bilan, m = moyenne(b);
  return `
  <div class="row between wrap"><h2>${ic('clip')} Bilan mental</h2><button class="btn ghost small" data-act="suggest" title="Remplit les champs vides à partir des scores">Pré-remplir à partir des scores</button></div>
  <p class="consigne"><b>Consigne :</b> pour chacun des critères, choisis le chiffre qui correspond le mieux au ressenti actuel (1 = très faible, 10 = excellent). Il n’y a pas de bonne ou de mauvaise réponse.</p>
  <div class="crits">${CRITERES.map((c) => {
    const v = b.scores[c.key];
    return `<div class="crit">
      <div class="crit-l"><span class="sico">${ic(c.icon)}</span><div><strong>${c.label}</strong><div class="muted small">${c.desc}</div></div></div>
      <div class="scale" role="radiogroup" aria-label="${c.label}">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
        `<button type="button" role="radio" aria-checked="${v === n}" class="dot ${v === n ? 'on ' + niveau(n).cls : ''}" data-crit="${c.key}" data-n="${n}">${n}</button>`).join('')}</div>
    </div>`;
  }).join('')}</div>
  <div class="moyenne">${ic('calc')}<span><b>Moyenne</b> (8 scores ÷ 8)</span><span class="moy-v">${fmtNum(m)} <small>/ 10</small></span></div>
  <div class="cols tight">
    <label class="field"><span class="lbl">${ic('target')} Mes points forts <small class="muted">(ce que je fais déjà bien)</small></span><textarea data-bf="forts" rows="4">${h(b.forts)}</textarea></label>
    <label class="field"><span class="lbl">${ic('chart')} Mes axes de progression <small class="muted">(ce que je souhaite améliorer)</small></span><textarea data-bf="axes" rows="4">${h(b.axes)}</textarea></label>
  </div>
  <label class="field"><span class="lbl">${ic('cal')} Mon objectif prioritaire <small class="muted">(pour les prochaines semaines)</small></span><textarea data-bf="objectif" rows="2">${h(b.objectif)}</textarea></label>
  <div class="row between wrap bilan-foot">
    <button class="btn link-danger" data-act="delBilan">Retirer le bilan</button>
    ${estComplet(b) ? `<a class="btn teal" href="#/p/${s.patientId}/plan">Voir le profil &amp; plan d’action →</a>` : '<span class="muted small">Note les 8 critères pour générer le profil.</span>'}
  </div>`;
}
function refreshBilan(s) {
  const el = document.getElementById('bilan');
  el.innerHTML = bilanHtml(s);
  el.querySelectorAll('[data-bf]').forEach((t) => t.addEventListener('input', () => { s.bilan[t.dataset.bf] = t.value; debouncedSave(); }));
}

// ---------- Fiche patient : formulaire ----------
const SPORTS = ['Padel', 'Tennis', 'Squash', 'Badminton', 'Football', 'Basketball', 'Volley-ball', 'Hockey', 'Rugby', 'Golf', 'Course à pied', 'Natation', 'Cyclisme', 'Triathlon', 'Équitation', 'Arts martiaux'];
function patientForm(p) {
  const v = p || {};
  // Les sports sont stockés en texte « Padel, Tennis » : compatible avec les fiches existantes.
  const choisis = (v.sport || '').split(',').map((x) => x.trim()).filter(Boolean);
  const autres = choisis.filter((x) => !SPORTS.some((s) => s.toLowerCase() === x.toLowerCase()));
  dlg.innerHTML = `<form method="dialog" id="pform">
    <h2>${p ? 'Modifier la fiche' : 'Nouveau client'}</h2>
    <div class="fgrid">
      <label class="field"><span class="lbl">Prénom *</span><input name="prenom" required value="${h(v.prenom)}" autocomplete="off"></label>
      <label class="field"><span class="lbl">Nom *</span><input name="nom" required value="${h(v.nom)}" autocomplete="off"></label>
      <label class="field"><span class="lbl">Date de naissance</span><input name="naissance" type="date" max="${today()}" value="${h(v.naissance)}"></label>
      <label class="field"><span class="lbl">Profession</span><input name="profession" value="${h(v.profession)}"></label>
      <fieldset class="field sports-field"><legend class="lbl">Sport(s) <small class="muted">plusieurs choix possibles</small></legend>
        <div class="filters">${SPORTS.map((s) => `<label class="fcheck"><input type="checkbox" name="sports" value="${h(s)}" ${choisis.some((x) => x.toLowerCase() === s.toLowerCase()) ? 'checked' : ''}><span>${h(s)}</span></label>`).join('')}</div>
        <input name="sportAutre" value="${h(autres.join(', '))}" placeholder="Autre(s) sport(s), séparés par une virgule">
      </fieldset>
      <label class="field"><span class="lbl">Niveau / Classement</span><input name="niveau" value="${h(v.niveau)}" placeholder="P300, régional…"></label>
      <label class="field"><span class="lbl">Pratique depuis (année)</span><input name="depuis" type="number" min="1940" max="${new Date().getFullYear()}" value="${h(v.depuis)}" placeholder="2018"></label>
      <label class="field"><span class="lbl">Club / entraîneur</span><input name="club" value="${h(v.club)}"></label>
      <label class="field"><span class="lbl">Téléphone</span><input name="tel" type="tel" value="${h(v.tel)}"></label>
      <label class="field"><span class="lbl">E-mail</span><input name="email" type="email" value="${h(v.email)}"></label>
    </div>
    <div class="row between dlg-foot">
      ${p ? '<button type="button" class="btn link-danger" data-act="delPatient">Supprimer le client</button>' : '<span></span>'}
      <div class="row gap"><button type="button" class="btn ghost" data-act="closeDlg">Annuler</button><button class="btn primary">Enregistrer</button></div>
    </div></form>`;
  dlg.showModal();
  dlg.querySelector('[name=prenom]').focus();
  dlg.querySelector('#pform').addEventListener('submit', (e) => {
    const fd = new FormData(e.target);
    const sports = [...fd.getAll('sports'), ...String(fd.get('sportAutre')).split(',').map((x) => x.trim()).filter(Boolean)];
    fd.delete('sports'); fd.delete('sportAutre');
    const data = Object.fromEntries(fd);
    Object.keys(data).forEach((k) => (data[k] = data[k].trim()));
    data.sport = [...new Set(sports)].join(', ');
    if (p) Object.assign(p, data);
    else { const np = { id: uid(), createdAt: Date.now(), ...data }; db.patients.push(np); location.hash = '#/p/' + np.id; }
    save(); route();
  });
}

// ---------- Actions ----------
function newSeance(pid, withBilan) {
  let s = withBilan && db.seances.find((x) => x.patientId === pid && x.date === today());
  if (!s) { s = { id: uid(), patientId: pid, date: today(), notes: '', bilan: null, createdAt: Date.now() }; db.seances.push(s); }
  if (withBilan && !s.bilan) s.bilan = { scores: {}, forts: '', axes: '', objectif: '' };
  save();
  location.hash = `#/s/${s.id}${withBilan ? '/bilan' : ''}`;
}
const currentPid = () => document.querySelector('[data-pid]')?.dataset.pid;
const currentSeance = () => { const [, v, id] = location.hash.split('/'); return v === 's' ? getS(id) : null; };

document.addEventListener('click', (e) => {
  const nd = e.target.closest('[data-note]');
  if (nd) {
    const s = currentSeance();
    s.debrief.note = s.debrief.note === +nd.dataset.note ? undefined : +nd.dataset.note;
    save(); refreshDebrief(s); return;
  }
  const dot = e.target.closest('[data-crit]');
  if (dot) {
    const s = currentSeance();
    s.bilan.scores[dot.dataset.crit] = s.bilan.scores[dot.dataset.crit] === +dot.dataset.n ? undefined : +dot.dataset.n;
    save(); refreshBilan(s); return;
  }
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  const s = currentSeance();
  ({
    newPatient: () => patientForm(),
    editPatient: () => patientForm(getP(currentPid())),
    closeDlg: () => dlg.close(),
    delPatient: () => {
      const p = getP(currentPid());
      if (!confirm(`Supprimer définitivement ${fullName(p)} et toutes ses séances ?`)) return;
      db.patients = db.patients.filter((x) => x.id !== p.id);
      db.seances = db.seances.filter((x) => x.patientId !== p.id);
      save(); dlg.close(); location.hash = '#/';
    },
    newSeance: () => newSeance(currentPid(), false),
    bilan: () => newSeance(currentPid(), true),
    addBilan: () => { s.bilan = { scores: {}, forts: '', axes: '', objectif: '' }; save(); refreshBilan(s); },
    delBilan: () => { if (confirm('Retirer le bilan de cette séance ?')) { s.bilan = null; save(); refreshBilan(s); } },
    delSeance: () => { if (confirm('Supprimer cette séance et ses notes ?')) { db.seances = db.seances.filter((x) => x.id !== s.id); save(); location.hash = '#/p/' + s.patientId; } },
    suggest: () => {
      const b = s.bilan, sc = (f) => CRITERES.filter((c) => Number.isInteger(b.scores[c.key]) && f(b.scores[c.key])).map((c) => c.label);
      if (!b.forts) b.forts = sc((v) => v >= 7).join(', ');
      if (!b.axes) b.axes = sc((v) => v <= 5).join(', ');
      if (!b.objectif && estComplet(b)) b.objectif = analyse(b).main.objectif;
      save(); refreshBilan(s);
    },
    addDebrief: () => { s.debrief = {}; save(); refreshDebrief(s); },
    delDebrief: () => { if (confirm('Retirer le débrief de cette séance ?')) { s.debrief = null; save(); refreshDebrief(s); } },
    outil: () => {
      const k = btn.dataset.k;
      s.outils = (s.outils || []).includes(k) ? s.outils.filter((x) => x !== k) : [...(s.outils || []), k];
      btn.classList.toggle('on'); btn.setAttribute('aria-pressed', s.outils.includes(k)); save();
    },
    trame: () => {
      const t = document.getElementById('sNotes');
      if (t.value.includes('Météo du jour')) return t.focus();
      const b = bilansOf(s.patientId)[0], a = b && analyse(b.bilan);
      const trame = trameTexte(a ? a.main.questions : [], a ? a.main.nom : '');
      const debut = t.value ? t.value.trimEnd().length + 2 : 0;
      t.value = t.value ? t.value.trimEnd() + '\n\n' + trame : trame;
      // Curseur sur la ligne vide après les questions de la 1re rubrique.
      const pos = t.value.indexOf('\n\n', debut) + 1;
      s.notes = t.value; save(); t.focus(); t.setSelectionRange(pos, pos);
    },
    filtre: () => { filtre = btn.dataset.k; viewOutils(); },
    moment: () => { moment = btn.dataset.k; viewOutils(); },
    print: () => window.print(),
    ...bkActions,
  })[act]?.();
});
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

// ---------- Sauvegarde automatique dans un dossier choisi (Chrome / Edge) ----------
// shortcut: ne tourne que quand l'app est ouverte ; une sauvegarde manquée est faite à la prochaine ouverture.
const FS_OK = 'showDirectoryPicker' in window;
const BK_RE = /^propulse-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/;
const GARDER = 30;
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const r = indexedDB.open('propulse-fs', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => rej(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', mode), q = fn(tx.objectStore('kv'));
      tx.oncomplete = () => res(q.result);
      tx.onerror = () => rej(tx.error);
    };
  });
}
const getDir = () => idb('readonly', (s) => s.get('dir')).catch(() => null);
const setDir = (d) => idb('readwrite', (s) => s.put(d, 'dir'));
const bkHour = () => { const v = localStorage.getItem(KEY + '-heure'); return v === null ? 20 : Number(v); };
const bkLast = () => localStorage.getItem(KEY + '-derniere') || ''; // « AAAA-MM-JJ HH:MM »
let bkEtat = ''; // '' | 'permission' | message d'erreur

async function writeBackup(dir) {
  const name = `propulse-sauvegarde-${today()}.json`;
  const fh = await dir.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(JSON.stringify(db, null, 2));
  await w.close();
  localStorage.setItem(KEY + '-derniere', `${today()} ${new Date().toTimeString().slice(0, 5)}`);
  // On garde les 30 derniers jours ; seuls nos propres fichiers sont concernés.
  const noms = [];
  for await (const [n] of dir.entries()) if (BK_RE.test(n)) noms.push(n);
  for (const n of noms.sort().slice(0, -GARDER)) await dir.removeEntry(n);
  return name;
}
function bkDue(now = new Date()) {
  const last = bkLast().slice(0, 10), t = today();
  const hier = new Date(now - 864e5).toLocaleDateString('sv');
  return last !== t && (now.getHours() >= bkHour() || last < hier);
}
async function autoBackup() {
  if (!FS_OK || !db.patients.length || !bkDue()) return;
  const dir = await getDir();
  if (!dir) return;
  try {
    if ((await dir.queryPermission({ mode: 'readwrite' })) !== 'granted') bkEtat = 'permission';
    else { await writeBackup(dir); bkEtat = ''; }
  } catch (e) { bkEtat = e.message; }
  bkNotice();
}
// Bandeau discret si Chrome demande de réautoriser le dossier (nécessite un clic).
function bkNotice() {
  let el = document.getElementById('bk-notice');
  if (!bkEtat) { el?.remove(); return; }
  if (!el) { el = Object.assign(document.createElement('div'), { id: 'bk-notice', className: 'bk-notice' }); document.body.append(el); }
  el.innerHTML = bkEtat === 'permission'
    ? `${ic('alert')}<span>Sauvegarde automatique en pause : Chrome demande ton accord pour écrire dans le dossier.</span><button class="btn small gold" data-act="reautoriser">Autoriser</button>`
    : `${ic('alert')}<span>La sauvegarde automatique a échoué (${h(bkEtat)}).</span><a class="btn small gold" href="#/sauvegarde">Voir</a>`;
}

function viewSauvegarde() {
  const last = bkLast();
  app.innerHTML = `
  <div class="page-head"><div><h1>Sauvegarde</h1><p class="muted">Une copie de toutes tes fiches, chaque jour, dans un dossier de ton Mac.</p></div></div>
  ${FS_OK ? `
  <section class="card">
    <h3 class="h3">${ic('clip')} Sauvegarde automatique</h3>
    <div class="bk-grid">
      <span class="muted">Dossier</span><b id="bkDir">…</b>
      <span class="muted">Heure</span><label><select id="bkHour" aria-label="Heure de la sauvegarde">${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${i === bkHour() ? 'selected' : ''}>${String(i).padStart(2, '0')}:00</option>`).join('')}</select> <span class="muted small">chaque jour</span></label>
      <span class="muted">Dernière</span><b>${last ? `${fmtDate(last.slice(0, 10))} à ${last.slice(11)}` : 'jamais'}</b>
    </div>
    <div class="row wrap mt2"><button class="btn primary" data-act="pickDir">Choisir le dossier</button><button class="btn ghost" data-act="backupNow">Sauvegarder maintenant</button></div>
    <ul class="bullets mt2 small">
      <li>Conseil : choisis un dossier dans <b>iCloud Drive</b> (ou Google Drive, Dropbox). Les copies partent aussi en ligne et restent récupérables même si le Mac tombe en panne.</li>
      <li>Un fichier par jour, les ${GARDER} derniers jours sont conservés.</li>
      <li>La sauvegarde se fait quand l’app est ouverte. Si elle était fermée à l’heure prévue, elle se fait à la prochaine ouverture.</li>
      <li>Si Chrome propose « Autoriser à chaque visite », accepte : la sauvegarde ne te redemandera plus rien.</li>
    </ul>
  </section>` : `
  <div class="notice warn">${ic('alert')}<span>Ce navigateur ne permet pas la sauvegarde automatique dans un dossier. Ouvre l’app avec <b>Google Chrome</b> pour l’activer. En attendant, tu peux télécharger une copie.</span><button class="btn small primary" data-act="download">Télécharger une copie</button></div>`}
  <section class="card mt2">
    <h3 class="h3">${ic('cycle')} Restaurer une sauvegarde</h3>
    <p class="muted small">Si tes données ont disparu (navigateur réinitialisé, nouvel ordinateur…), choisis le fichier de sauvegarde le plus récent. Les données actuelles seront remplacées.</p>
    <div class="row wrap mt2"><label class="btn ghost">Choisir un fichier…<input type="file" id="restoreFile" accept="application/json,.json" hidden></label>${FS_OK ? '<button class="btn ghost" data-act="download">Télécharger une copie</button>' : ''}</div>
  </section>`;
  getDir().then((d) => { const el = document.getElementById('bkDir'); if (el) el.textContent = d ? d.name : 'aucun dossier choisi'; });
  document.getElementById('bkHour')?.addEventListener('change', (e) => { localStorage.setItem(KEY + '-heure', e.target.value); autoBackup(); });
  document.getElementById('restoreFile').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.patients) || !Array.isArray(data.seances)) throw new Error('fichier non reconnu');
      if (!confirm(`Restaurer ${data.patients.length} client(s) et ${data.seances.length} séance(s) du fichier « ${f.name} » ?\nLes données actuelles seront remplacées.`)) return;
      localStorage.setItem(KEY + '-avant-restauration', JSON.stringify(db));
      db = data; save(); alert('Restauration terminée.'); location.hash = '#/';
    } catch (err) { alert('Restauration impossible : ' + err.message); }
  });
}
const bkActions = {
  pickDir: async () => {
    try {
      const d = await window.showDirectoryPicker({ id: 'propulse', mode: 'readwrite', startIn: 'documents' });
      await setDir(d); await writeBackup(d); bkEtat = ''; bkNotice(); viewSauvegarde();
    } catch (e) { if (e.name !== 'AbortError') alert('Impossible d’utiliser ce dossier : ' + e.message); }
  },
  backupNow: async () => {
    const d = await getDir();
    if (!d) return bkActions.pickDir();
    try {
      if ((await d.requestPermission({ mode: 'readwrite' })) !== 'granted') return;
      const n = await writeBackup(d); bkEtat = ''; bkNotice(); viewSauvegarde(); alert(`Sauvegarde enregistrée : ${d.name}/${n}`);
    } catch (e) { alert('Sauvegarde impossible : ' + e.message); }
  },
  reautoriser: async () => {
    const d = await getDir();
    if (d && (await d.requestPermission({ mode: 'readwrite' })) === 'granted') { await writeBackup(d); bkEtat = ''; bkNotice(); }
  },
  download: () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })), download: `propulse-sauvegarde-${today()}.json` });
    a.click(); URL.revokeObjectURL(a.href);
  },
};
setInterval(autoBackup, 10 * 60 * 1000);

let saveTimer = null;
function debouncedSave() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveTimer = null; save(); }, 400); }
function flashSaved() {
  const el = document.getElementById('saved');
  if (!el) return;
  el.textContent = '✓ Enregistré';
  el.classList.add('show');
  clearTimeout(flashSaved.t); flashSaved.t = setTimeout(() => el.classList.remove('show'), 1500);
}
// Écrit seulement une frappe en attente, jamais un état périmé.
addEventListener('beforeunload', () => { if (saveTimer) { clearTimeout(saveTimer); save(); } });
// Autre onglet ouvert : on recharge ses changements au lieu de les écraser.
addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); route(); } });

route();
autoBackup();
navigator.serviceWorker?.register('/sw.js');
