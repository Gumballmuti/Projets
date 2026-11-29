// Envoi du test OMSAT à un client par lien, et réception automatique de ses réponses (chiffrées) dans sa fiche.
// Chargé après omsat-vue.js. Données : db.omsatCle (paire de clés du coach), db.omsatInvit (invitations envoyées).
const OE_INTERVALLE = 2 * 60 * 1000;
const oeInvit = () => (db.omsatInvit = db.omsatInvit || []);
const oeEnAttente = (pid) => oeInvit().filter((i) => !i.recu && (!pid || i.patientId === pid));

async function oeCle() {
  if (!db.omsatCle) { db.omsatCle = await OMSATCrypto.nouvellePaire(); save(); }
  return db.omsatCle;
}
async function oeLien(inv) {
  const p = getP(inv.patientId) || {};
  const q = new URLSearchParams({ i: inv.id, k: await OMSATCrypto.publiqueLien(await oeCle()), p: p.prenom || '', n: p.nom || '' });
  return `${location.origin}/passer.html#${q}`;
}
function oeMessage(p, lien) {
  return `Bonjour ${p.prenom || ''},\n\nVoici le test OMSAT à faire avant notre prochaine séance (environ 10 minutes, sur téléphone ou ordinateur) :\n${lien}\n\nTes réponses me parviendront directement. À bientôt !`;
}

// ---------- Fiche client : bouton d'envoi et invitations en attente ----------
function oeHtml(p) {
  const att = oeEnAttente(p.id);
  return `
  <section class="card mt2 oe-card">
    <div class="oe-tete">
      <div><h3 class="h3" style="margin:0 0 4px">${ic('chat')} Envoyer le test à ${h(p.prenom || 'ce client')}</h3>
      <p class="muted small">Il le passe sur son téléphone ; son résultat arrive ici automatiquement, chiffré.</p></div>
      <button class="btn teal" data-oe="envoyer" data-pid="${p.id}">${ic('plus')} Créer un lien</button>
    </div>
    ${att.length ? `<ul class="oe-liste">${att.map((i) => `
      <li><span class="oe-pt"></span><span>En attente de réponse · envoyé le ${fmtDate(i.cree.slice(0, 10))}</span>
        <button class="btn small ghost" data-oe="revoir" data-id="${i.id}">Revoir le lien</button>
        <button class="btn small link-danger" data-oe="annuler" data-id="${i.id}">Annuler</button></li>`).join('')}</ul>
      <button class="btn small ghost mt" data-oe="verifier">${ic('cycle')} Vérifier maintenant</button>` : ''}
  </section>`;
}
const oeTab = omsatTabHtml;
omsatTabHtml = function (p) {
  const html = oeTab(p), i = html.indexOf('</section>') + '</section>'.length;
  return html.slice(0, i) + oeHtml(p) + html.slice(i);
};
const oeBind = bindOmsatTab;
bindOmsatTab = function () {
  oeBind();
  app.querySelectorAll('[data-oe]').forEach((b) => b.addEventListener('click', () => oeAction(b)));
};
async function oeAction(b) {
  const k = b.dataset.oe;
  if (k === 'envoyer') {
    const inv = { id: OMSATCrypto.aleatoire(16), patientId: b.dataset.pid, cree: new Date().toISOString() };
    await oeCle();
    oeInvit().push(inv); save();
    oeDialogue(inv); route();
  } else if (k === 'revoir') {
    const inv = oeInvit().find((i) => i.id === b.dataset.id); if (inv) oeDialogue(inv);
  } else if (k === 'annuler') {
    if (!confirm('Annuler cette invitation ? Le lien ne servira plus.')) return;
    db.omsatInvit = oeInvit().filter((i) => i.id !== b.dataset.id); save();
    fetch('/api/omsat?id=' + b.dataset.id, { method: 'DELETE' }).catch(() => {});
    route();
  } else if (k === 'verifier') {
    b.disabled = true;
    const n = await oeRelever(true);
    if (!n) { b.disabled = false; b.textContent = 'Pas encore de réponse'; }
  }
}

// Fenêtre avec le lien à transmettre (copier, partager, WhatsApp, SMS, e-mail).
async function oeDialogue(inv) {
  const p = getP(inv.patientId) || {};
  const lien = await oeLien(inv), msg = oeMessage(p, lien), m = encodeURIComponent(msg);
  const tel = (p.tel || '').replace(/[^\d+]/g, '');
  dlg.innerHTML = `<form method="dialog">
    <h2>Lien du test pour ${h(fullName(p))}</h2>
    <p class="muted small mt">Ce lien est personnel : le résultat arrivera dans la fiche de ${h(p.prenom || 'ce client')}. Il ne sert qu'une fois.</p>
    <textarea class="oe-msg" readonly rows="7">${h(msg)}</textarea>
    <div class="oe-btns">
      <button type="button" class="btn primary" id="oeCopier">${ic('clip')} Copier le message</button>
      ${navigator.share ? `<button type="button" class="btn gold" id="oePartager">Partager…</button>` : ''}
      <a class="btn ghost" href="https://wa.me/?text=${m}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn ghost" href="sms:${h(tel)}?&body=${m}">SMS</a>
      <a class="btn ghost" href="mailto:${h(p.email || '')}?subject=${encodeURIComponent('Test OMSAT')}&body=${m}">E-mail</a>
    </div>
    <div class="row between dlg-foot"><a class="small" href="${h(lien)}" target="_blank" rel="noopener">Ouvrir la page du client</a><button class="btn ghost" value="ok">Fermer</button></div>
  </form>`;
  dlg.showModal();
  document.getElementById('oeCopier').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(msg); } catch { dlg.querySelector('textarea').select(); document.execCommand('copy'); }
    e.currentTarget.textContent = '✓ Copié';
  });
  document.getElementById('oePartager')?.addEventListener('click', () => navigator.share({ title: 'Test OMSAT', text: msg }).catch(() => {}));
}

// ---------- Réception ----------
let oeEnCours = false, oeDerniere = 0;
async function oeRelever(force) {
  if (oeEnCours || (!force && Date.now() - oeDerniere < 20000)) return 0;
  // invitations d'un client supprimé : on les retire
  const ids = new Set(db.patients.map((p) => p.id));
  const orphelines = oeInvit().filter((i) => !ids.has(i.patientId));
  if (orphelines.length) {
    db.omsatInvit = oeInvit().filter((i) => ids.has(i.patientId)); save();
    orphelines.forEach((i) => fetch('/api/omsat?id=' + i.id, { method: 'DELETE' }).catch(() => {}));
  }
  const att = oeEnAttente();
  if (!att.length || !db.omsatCle) return 0;
  oeEnCours = true; oeDerniere = Date.now();
  const recus = [];
  try {
    const r = await fetch('/api/omsat?ids=' + att.map((i) => i.id).join(','), { cache: 'no-store' });
    if (!r.ok) return 0;
    const boites = await r.json();
    for (const inv of att) {
      if (!boites[inv.id]) continue;
      try {
        const c = await OMSATCrypto.dechiffrer(boites[inv.id], db.omsatCle, inv.id);
        if (!OMSAT.questions.every((q) => Number.isInteger(c.reponses?.[q.id]) && c.reponses[q.id] >= 1 && c.reponses[q.id] <= 7)) throw new Error('réponses incomplètes');
        const res = { id: uid(), patientId: inv.patientId, date: c.date || new Date().toISOString(), reponses: c.reponses,
          scores: OMSAT.calculer(c.reponses), athlete: c.athlete, source: 'lien' };
        omRes().push(res);
        inv.recu = new Date().toISOString(); inv.resultatId = res.id;
        recus.push(res);
      } catch (e) { console.warn('OMSAT : réponse illisible pour', inv.id, e); }
    }
    if (recus.length) {
      save();
      // une fois rangé chez le coach (et dans ses sauvegardes), on efface la copie en ligne
      recus.forEach((res) => { const inv = oeInvit().find((i) => i.resultatId === res.id); fetch('/api/omsat?id=' + inv.id, { method: 'DELETE' }).catch(() => {}); });
      oeAnnoncer(recus);
      if (/^#\/(p\/|omsat)/.test(location.hash) || location.hash === '' || location.hash === '#/') route();
    }
  } catch (e) { /* hors ligne : on réessaiera */ } finally { oeEnCours = false; }
  return recus.length;
}
function oeAnnoncer(recus) {
  let el = document.getElementById('oe-notice');
  if (!el) { el = Object.assign(document.createElement('div'), { id: 'oe-notice', className: 'bk-notice oe-notice' }); document.body.append(el); }
  const r = recus[recus.length - 1], p = getP(r.patientId);
  el.innerHTML = `${ic('star')}<span>${recus.length > 1 ? recus.length + ' nouveaux résultats OMSAT reçus.' : `Nouveau résultat OMSAT : <b>${h(p ? fullName(p) : '')}</b> (${omFmt(r.scores.global)}/7).`}</span>
    <a class="btn small gold" href="#/omsat/r/${r.id}">Voir</a><button class="btn small top-btn" aria-label="Fermer" id="oeFermer">✕</button>`;
  el.querySelector('#oeFermer').addEventListener('click', () => el.remove());
  el.querySelector('a').addEventListener('click', () => el.remove());
}

// Page OMSAT du menu : invitations en attente.
const oeAccueil = omAccueil;
omAccueil = function () {
  oeAccueil();
  const att = oeEnAttente().filter((i) => getP(i.patientId));
  if (!att.length) return;
  app.querySelector('.section-title')?.insertAdjacentHTML('beforebegin', `
  <section class="card mt2"><h3 class="h3">${ic('cycle')} Tests envoyés, en attente de réponse</h3>
    <ul class="oe-liste">${att.map((i) => `<li><span class="oe-pt"></span><a href="#/p/${i.patientId}/omsat"><b>${h(fullName(getP(i.patientId)))}</b></a><span class="muted small">envoyé le ${fmtDate(i.cree.slice(0, 10))}</span></li>`).join('')}</ul>
  </section>`);
};

addEventListener('hashchange', () => oeRelever());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') oeRelever(); });
setInterval(() => { if (document.visibilityState === 'visible') oeRelever(true); }, OE_INTERVALLE);
route();
oeRelever(true);
