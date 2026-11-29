// Test OMSAT intégré au suivi : passation pour un client, résultats, plan d'action, PDF.
// Les résultats sont rangés dans db.omsat (donc inclus dans les sauvegardes), le test en cours dans db.omsatEnCours.
// Chargé après app.js, sans le modifier : on enveloppe viewHome (route inconnue → page OMSAT) et viewPatient (onglet en plus).
const OM_PAR_PAGE = 6;

// Couleurs ProPulse (le code OMSAT est le même que sur omsat.vercel.app).
Object.assign(OMSAT.theme, {
  radar: [0, 119, 123], fonce: [15, 39, 54], accent: [0, 119, 123], accentPale: [239, 246, 245], clair: [231, 181, 48],
  pdfTitre: 'ProPulse Mental', pdfSousTitre: "Test OMSAT · Bilan des habiletés mentales & plan d'action",
});
['#0F2736', '#B7860B', '#00777B'].forEach((c, i) => (OMSAT.familles[i].couleur = c));
['#C8443A', '#B7860B', '#00777B'].forEach((c, i) => (OMSAT.niveaux[i].couleur = c));
const omRes = () => (db.omsat = db.omsat || []);
const omEnCours = () => (db.omsatEnCours = db.omsatEnCours || {});
const omDe = (pid) => omRes().filter((r) => r.patientId === pid).sort((a, b) => b.date.localeCompare(a.date));
const omFmt = (x) => OMSAT.fmt(x);
const omDate = (iso) => fmtDate(iso.slice(0, 10));
function omAthlete(p) {
  const a = age(p.naissance);
  return { prenom: p.prenom || '', nom: p.nom || '', sport: p.sport || '', niveau: p.niveau || '', age: a != null ? String(a) : '' };
}
function omPdf(r) {
  const p = getP(r.patientId);
  const res = { ...r, athlete: p ? omAthlete(p) : r.athlete };
  try { OMSAT.exporterPDF(res); } catch (e) { console.error(e); alert("L'export PDF a échoué sur ce navigateur."); }
}

// Routeur : #/omsat · #/omsat/test/<pid>/<page> · #/omsat/r/<id>
function viewOmsat() {
  const [, , quoi, id, page] = location.hash.split('/');
  if (quoi === 'test' && getP(id)) return omTest(getP(id), parseInt(page || '0', 10));
  if (quoi === 'r') return omResultat(id);
  omAccueil();
}

// ---------- Onglet de la fiche client ----------
function omsatTabHtml(p) {
  const liste = omDe(p.id), enc = omEnCours()[p.id];
  const nb = enc ? Object.keys(enc.reponses).length : 0;
  return `
  <section class="card om-cta">
    <div class="sico">${ic('clip')}</div>
    <div><h3 class="h3" style="margin:0 0 4px">Test OMSAT · 12 habiletés mentales</h3>
    <p class="muted small">48 affirmations (≈ 10 min), résultat immédiat, plan d'action de 12 semaines et export PDF.</p></div>
    <div class="row wrap gap">
      ${enc ? `<a class="btn gold" href="#/omsat/test/${p.id}/${Math.floor(Math.min(nb, 47) / OM_PAR_PAGE)}">Reprendre (${nb}/48)</a>` : ''}
      <a class="btn primary" href="#/omsat/test/${p.id}/0" data-om="nouveau" data-pid="${p.id}">${ic('plus')} ${enc ? 'Nouveau test' : 'Faire passer le test'}</a>
      <label class="btn ghost" title="Importer un résultat exporté depuis omsat.vercel.app">Importer<input type="file" accept="application/json,.json" data-om="importer" data-pid="${p.id}" hidden></label>
    </div>
  </section>
  ${liste.length ? `
  ${liste.length > 1 ? omEvolution(liste) : ''}
  <div class="slist mt2">${liste.map((r) => {
    const nv = OMSAT.niveauDe(r.scores.global);
    return `<a class="card srow" href="#/omsat/r/${r.id}">
      <div class="sdate"><span>${new Date(r.date).getDate()}</span><small>${new Date(r.date).toLocaleDateString('fr-BE', { month: 'short', year: '2-digit' })}</small></div>
      <div class="sbody"><strong>Test OMSAT · ${omFmt(r.scores.global)}/7</strong>
        <span class="muted small">${OMSAT.familles.map((f) => `${h(f.nom.replace('Habiletés ', ''))} ${omFmt(r.scores.familles[f.id])}`).join(' · ')}</span>
        <span><span class="om-badge" style="--c:${nv.couleur}">${h(nv.nom)}</span></span></div>
      <span class="chev">›</span></a>`;
  }).join('')}</div>` : `<p class="muted mt2">Aucun test OMSAT pour l'instant.</p>`}`;
}
function omEvolution(liste) {
  const [dernier, premier] = [liste[0], liste[liste.length - 1]];
  return `<section class="card mt2"><h3 class="h3">${ic('chart')} Évolution depuis le premier test (${omDate(premier.date)})</h3>
    <div class="om-evo">${OMSAT.echelles.map((e) => {
      const d = dernier.scores.echelles[e.id] - premier.scores.echelles[e.id];
      return `<div><span>${h(e.nom)}</span><b>${omFmt(dernier.scores.echelles[e.id])}</b><span class="delta ${d > 0.05 ? 'up' : d < -0.05 ? 'down' : ''}">${d > 0.05 ? '+' : ''}${Math.abs(d) < 0.05 ? '=' : omFmt(d)}</span></div>`;
    }).join('')}</div></section>`;
}
function bindOmsatTab() {
  app.querySelector('[data-om="nouveau"]')?.addEventListener('click', (e) => {
    const pid = e.currentTarget.dataset.pid;
    if (omEnCours()[pid] && !confirm('Un test est en cours pour ce client. Le remplacer par un nouveau test ?')) { e.preventDefault(); return; }
    delete omEnCours()[pid]; save();
  });
  app.querySelector('[data-om="importer"]')?.addEventListener('change', (e) => omImporter(e.target));
}
async function omImporter(input) {
  const f = input.files[0], pid = input.dataset.pid; input.value = '';
  if (!f) return;
  try {
    let data = JSON.parse(await f.text());
    if (!Array.isArray(data)) data = [data];
    const p = getP(pid), nomP = `${p.prenom} ${p.nom}`.trim().toLowerCase();
    let valides = data.filter((r) => r && r.reponses && r.date && D_ok(r.reponses));
    const memeNom = valides.filter((r) => r.athlete && `${r.athlete.prenom} ${r.athlete.nom}`.trim().toLowerCase() === nomP);
    if (memeNom.length) valides = memeNom;
    else if (valides.length && !confirm(`Aucun résultat au nom de ${fullName(p)} dans ce fichier. Importer quand même ${valides.length} résultat(s) dans sa fiche ?`)) return;
    const ids = new Set(omRes().map((r) => r.id));
    const ajout = valides.filter((r) => !ids.has(r.id)).map((r) => ({
      id: r.id || uid(), patientId: pid, date: r.date, reponses: r.reponses, scores: OMSAT.calculer(r.reponses), athlete: r.athlete,
    }));
    omRes().push(...ajout); save();
    alert(`${ajout.length} résultat(s) importé(s).`); route();
  } catch (err) { alert('Import impossible : ' + err.message); }
}
const D_ok = (rep) => OMSAT.questions.every((q) => Number.isInteger(rep[q.id]) && rep[q.id] >= 1 && rep[q.id] <= 7);

// ---------- Page OMSAT (menu) ----------
function omAccueil() {
  const tous = omRes().slice().sort((a, b) => b.date.localeCompare(a.date));
  const clients = db.patients.slice().sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'));
  app.innerHTML = `
  <div class="page-head"><div><h1>Test OMSAT</h1><p class="muted">Évaluation des 12 habiletés mentales du sportif et plan d'action de 12 semaines.</p></div></div>
  <section class="card">
    <h3 class="h3">${ic('clip')} Faire passer le test</h3>
    ${clients.length ? `<div class="row wrap gap">
      <select id="omClient" class="om-select" aria-label="Client">${clients.map((p) => `<option value="${p.id}">${h(fullName(p))}${p.sport ? ' · ' + h(p.sport) : ''}</option>`).join('')}</select>
      <button class="btn primary" id="omGo">Commencer</button></div>
      <p class="muted small mt">Le client peut aussi le faire seul sur <b>omsat.vercel.app</b> puis t'envoyer son fichier : importe-le dans l'onglet « Test OMSAT » de sa fiche.</p>`
    : `<p class="muted">Crée d'abord une fiche client.</p><a class="btn primary mt" href="#/">Mes clients</a>`}
  </section>
  <h2 class="section-title">Derniers résultats</h2>
  ${tous.length ? `<div class="card table-wrap"><table class="tbl"><thead><tr><th>Client</th><th>Date</th><th>Score</th><th>Priorités</th><th></th></tr></thead><tbody>
    ${tous.map((r) => {
      const p = getP(r.patientId), plan = OMSAT.genererPlan({ ...r, athlete: p ? omAthlete(p) : r.athlete });
      return `<tr><td><a href="#/omsat/r/${r.id}"><b>${h(p ? fullName(p) : (r.athlete ? r.athlete.prenom + ' ' + r.athlete.nom : '—'))}</b></a></td>
        <td>${omDate(r.date)}</td><td><b>${omFmt(r.scores.global)}</b>/7</td>
        <td class="small">${plan.mode === 'optimisation' ? 'Optimisation' : plan.priorites.map((x) => h(x.nom)).join(', ')}</td>
        <td><a class="btn small ghost" href="#/omsat/r/${r.id}">Voir</a></td></tr>`;
    }).join('')}</tbody></table></div>` : '<p class="muted">Aucun test pour l\'instant.</p>'}`;
  document.getElementById('omGo')?.addEventListener('click', () => {
    const pid = document.getElementById('omClient').value, enc = omEnCours()[pid];
    if (enc && confirm('Un test est en cours pour ce client. Le reprendre ? (Annuler = recommencer)')) {
      location.hash = `#/omsat/test/${pid}/${Math.floor(Math.min(Object.keys(enc.reponses).length, 47) / OM_PAR_PAGE)}`; return;
    }
    delete omEnCours()[pid]; save();
    location.hash = `#/omsat/test/${pid}/0`;
  });
}

// ---------- Questionnaire ----------
function omTest(p, page) {
  const enc = omEnCours()[p.id] || (omEnCours()[p.id] = { reponses: {}, debut: new Date().toISOString() });
  const nbPages = Math.ceil(OMSAT.questions.length / OM_PAR_PAGE);
  page = Math.max(0, Math.min(nbPages - 1, page | 0));
  const qs = OMSAT.questions.slice(page * OM_PAR_PAGE, (page + 1) * OM_PAR_PAGE);
  const nb = () => Object.keys(enc.reponses).length;
  app.innerHTML = `
  <a class="back" href="#/p/${p.id}/omsat">← ${h(fullName(p))}</a>
  ${page === 0 ? `<div class="consigne"><b>Consigne :</b> pour chaque affirmation, indique à quel point elle te correspond <b>habituellement</b>, à l'entraînement comme en compétition, de <b>1</b> (pas du tout d'accord) à <b>7</b> (tout à fait d'accord). Il n'y a pas de bonne ou de mauvaise réponse.</div>` : ''}
  <div class="om-prog">
    <div class="row between small"><b>Test OMSAT · ${h(fullName(p))}</b><span id="omCpt">${nb()} / 48</span></div>
    <div class="bar"><span id="omBar" style="width:${nb() / 48 * 100}%;--c:var(--teal)"></span></div>
    <div class="row between om-leg"><span>1 = Pas du tout d'accord</span><span>7 = Tout à fait d'accord</span></div>
  </div>
  <div class="om-qs">${qs.map((q) => `
    <div class="card om-q" id="om-${q.id}">
      <p class="om-txt"><span class="num">${q.n}</span>${h(q.texte)}</p>
      <div class="om-choix" role="radiogroup" aria-label="Réponse à l'affirmation ${q.n}">
        ${[1, 2, 3, 4, 5, 6, 7].map((v) => `<label><input type="radio" name="${q.id}" value="${v}" ${enc.reponses[q.id] === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}
      </div>
    </div>`).join('')}</div>
  <p class="om-err" id="omErr" hidden>Il reste des affirmations sans réponse sur cette page.</p>
  <div class="row between mt2">
    <a class="btn ghost" href="${page === 0 ? `#/p/${p.id}/omsat` : `#/omsat/test/${p.id}/${page - 1}`}">${page === 0 ? 'Annuler' : '← Précédent'}</a>
    <span class="muted small">Page ${page + 1} / ${nbPages}</span>
    <button class="btn primary" id="omSuiv">${page === nbPages - 1 ? 'Voir les résultats' : 'Suivant →'}</button>
  </div>`;
  app.querySelectorAll('.om-choix input').forEach((inp) => inp.addEventListener('change', () => {
    enc.reponses[inp.name] = Number(inp.value); save();
    document.getElementById('omCpt').textContent = nb() + ' / 48';
    document.getElementById('omBar').style.width = nb() / 48 * 100 + '%';
    document.getElementById('om-' + inp.name).classList.remove('manque');
    const suiv = qs.find((q) => !enc.reponses[q.id]);
    if (suiv) { const el = document.getElementById('om-' + suiv.id); if (el.getBoundingClientRect().top > innerHeight * 0.7) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }));
  document.getElementById('omSuiv').addEventListener('click', () => {
    const manque = qs.filter((q) => !enc.reponses[q.id]);
    if (manque.length) {
      manque.forEach((q) => document.getElementById('om-' + q.id).classList.add('manque'));
      document.getElementById('omErr').hidden = false;
      document.getElementById('om-' + manque[0].id).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (page < nbPages - 1) { location.hash = `#/omsat/test/${p.id}/${page + 1}`; return; }
    const reste = OMSAT.questions.find((q) => !enc.reponses[q.id]);
    if (reste) { location.hash = `#/omsat/test/${p.id}/${Math.floor((reste.n - 1) / OM_PAR_PAGE)}`; return; }
    const r = { id: uid(), patientId: p.id, date: new Date().toISOString(), reponses: enc.reponses, scores: OMSAT.calculer(enc.reponses) };
    omRes().push(r); delete omEnCours()[p.id]; save();
    location.hash = '#/omsat/r/' + r.id;
  });
}

// ---------- Résultat et plan d'action ----------
function omResultat(id) {
  const r = omRes().find((x) => x.id === id);
  if (!r) { app.innerHTML = '<p class="muted">Résultat introuvable.</p><a class="btn primary mt" href="#/omsat">Retour</a>'; return; }
  const p = getP(r.patientId);
  const res = { ...r, athlete: p ? omAthlete(p) : r.athlete };
  const plan = OMSAT.genererPlan(res), s = r.scores, nvG = OMSAT.niveauDe(s.global);
  app.innerHTML = `
  <a class="back" href="${p ? `#/p/${p.id}/omsat` : '#/omsat'}">← ${p ? h(fullName(p)) : 'Test OMSAT'}</a>
  <section class="profile-card">
    <div class="pc-left">
      <span class="eyebrow">Bilan OMSAT · ${omDate(r.date)}</span>
      <h2>${h(res.athlete.prenom)} ${h(res.athlete.nom)}</h2>
      <p class="also">${h([res.athlete.sport, res.athlete.niveau, res.athlete.age ? res.athlete.age + ' ans' : ''].filter(Boolean).join(' · '))}</p>
      <p>${h(plan.synthese)}</p>
    </div>
    <div class="pc-right"><div class="ring" style="--v:${s.global / 7 * 100}"><span>${omFmt(s.global)}</span><small>/ 7</small></div><span class="small">${h(nvG.nom)}</span></div>
  </section>
  <div class="row wrap gap mt2">
    <button class="btn gold" id="omPdf">${ic('clip')} Exporter en PDF</button>
    ${p ? `<a class="btn ghost" href="#/omsat/test/${p.id}/0" id="omRefaire">Refaire le test</a>` : ''}
    <button class="btn danger" id="omSuppr">Supprimer</button>
  </div>
  <div class="cols">
    <section class="card">
      <h3 class="h3">${ic('target')} Profil des 12 habiletés</h3>
      <canvas id="omRadar" class="om-radar" width="1040" height="1040" aria-label="Diagramme radar des 12 habiletés"></canvas>
      <div class="om-fams">${OMSAT.familles.map((f) => `<div style="--c:${f.couleur}"><span>${h(f.nom)}</span><b>${omFmt(s.familles[f.id])}</b></div>`).join('')}</div>
    </section>
    <section class="card">
      <h3 class="h3">${ic('chart')} Résultats par habileté</h3>
      ${OMSAT.familles.map((f) => `<p class="om-famt" style="--c:${f.couleur}">${h(f.nom)}</p>
        <div class="scores">${OMSAT.echelles.filter((e) => e.famille === f.id).map((e) => {
          const sc = s.echelles[e.id], nv = OMSAT.niveauDe(sc);
          return `<div class="score" title="${h(e.definition)}"><div class="sl"><strong>${h(e.nom)}</strong><div class="bar"><span style="width:${sc / 7 * 100}%;--c:${nv.couleur}"></span></div></div>
            <div class="sv"><b>${omFmt(sc)}</b><span class="lvl" style="--c:${nv.couleur}">${h(nv.court)}</span></div></div>`;
        }).join('')}</div>`).join('')}
      <p class="muted small mt2">Point fort ≥ 5,5 · à consolider de 4 à 5,5 · priorité &lt; 4. Stress et peur : score élevé = bonne maîtrise.</p>
    </section>
  </div>
  <h2 class="section-title">Plan d'action · 12 semaines</h2>
  <p class="muted">${plan.mode === 'optimisation'
    ? 'Toutes les habiletés sont des points forts : le plan vise l\'optimisation des deux habiletés les moins élevées et la constance en compétition.'
    : `Priorités : <b>${plan.priorites.map((x) => h(x.nom)).join(', ')}</b>. Chaque bloc de 4 semaines ajoute une habileté ; les routines des blocs précédents sont conservées.`}</p>
  <div class="methods mt2">${plan.phases.map((ph, i) => `
    <article class="method">
      <header><span class="num">${i + 1}</span><h4>${h(ph.titre)}${ph.score != null ? ` · ${omFmt(ph.score)}/7` : ''}</h4><span class="when">${h(ph.periode)}</span></header>
      <div class="mbody"><div>
        <p><b>Objectif :</b> ${h(ph.but)}</p>
        <p class="muted small mt"><i>${h(ph.note)}</i></p>
        <ol class="howto mt">${ph.exercices.map((x) => `<li>${h(x)}</li>`).join('')}</ol>
        <div class="example"><b>Routine :</b> ${h(ph.routine)}</div>
      </div></div>
      <footer><span><b>Indicateur :</b> ${h(ph.indicateur)}</span></footer>
    </article>`).join('')}</div>
  <div class="cols">
    ${plan.appuis.length ? `<section class="card"><h3 class="h3">${ic('trophy')} S'appuyer sur ses points forts</h3><ul class="bullets">${plan.appuis.map((a) => `<li><b>${h(a.nom)} (${omFmt(a.score)})</b> — ${h(a.texte)}</li>`).join('')}</ul></section>` : ''}
    <section class="card"><h3 class="h3">${ic('flag')} Recommandations</h3><ul class="bullets">${plan.transversal.map((t) => `<li>${h(t)}</li>`).join('')}</ul></section>
  </div>
  <p class="muted small foot-note">Outil d'auto-évaluation inspiré de l'OMSAT-3 (Durand-Bush et al., 2001), adaptation française. Ce n'est pas un diagnostic psychologique.</p>`;
  OMSAT.dessinerRadar(document.getElementById('omRadar'), s.echelles, { encre: '#233039', grille: '#DCE7E8', discret: '#64747C' });
  document.getElementById('omPdf').addEventListener('click', () => omPdf(r));
  document.getElementById('omRefaire')?.addEventListener('click', () => { delete omEnCours()[p.id]; save(); });
  document.getElementById('omSuppr').addEventListener('click', () => {
    if (!confirm('Supprimer définitivement ce résultat OMSAT ?')) return;
    db.omsat = omRes().filter((x) => x.id !== r.id); save();
    location.hash = p ? `#/p/${p.id}/omsat` : '#/omsat';
  });
}

// ---------- Branchement dans app.js ----------
// Résultats d'un client supprimé : on les retire aussi.
function omNettoyer() {
  const ids = new Set(db.patients.map((p) => p.id));
  const avant = (db.omsat || []).length;
  if (db.omsat) db.omsat = db.omsat.filter((r) => ids.has(r.patientId));
  if (db.omsatEnCours) Object.keys(db.omsatEnCours).forEach((k) => { if (!ids.has(k)) delete db.omsatEnCours[k]; });
  if (db.omsat && db.omsat.length !== avant) save();
}
const omViewHome = viewHome;
viewHome = function () {
  omNettoyer();
  if (location.hash.startsWith('#/omsat')) return viewOmsat();
  return omViewHome();
};
const omViewPatient = viewPatient;
viewPatient = function (p, tab) {
  omViewPatient(p, tab === 'omsat' ? 'seances' : tab);
  const nav = app.querySelector('nav.tabs');
  if (!nav) return;
  nav.insertAdjacentHTML('beforeend', `<a href="#/p/${p.id}/omsat" class="${tab === 'omsat' ? 'on' : ''}">Test OMSAT <span class="count">${omDe(p.id).length}</span></a>`);
  if (tab !== 'omsat') return;
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#/p/${p.id}/omsat`));
  nav.nextElementSibling.innerHTML = omsatTabHtml(p);
  bindOmsatTab();
};
route();
