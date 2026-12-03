// Page envoyée au client : il passe le test OMSAT, ses réponses partent chiffrées vers l'app de son coach.
// Lien : passer.html#i=<invitation>&k=<clé publique du coach>&p=<prénom>&n=<nom>
// La partie après # n'est jamais envoyée au serveur.
(function () {
  const D = window.OMSAT, C = window.OMSATCrypto;
  const app = document.getElementById('app');
  const PAR_PAGE = 6;
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  Object.assign(D.theme, {
    radar: [0, 119, 123], fonce: [15, 39, 54], accent: [0, 119, 123], accentPale: [239, 246, 245], clair: [231, 181, 48],
    pdfTitre: 'ProPulse Mental', pdfSousTitre: "Test OMSAT · Bilan des habiletés mentales & plan d'action",
  });
  ['#0F2736', '#B7860B', '#00777B'].forEach((c, i) => (D.familles[i].couleur = c));
  ['#C8443A', '#B7860B', '#00777B'].forEach((c, i) => (D.niveaux[i].couleur = c));

  const params = new URLSearchParams(location.hash.slice(1));
  const id = params.get('i') || '', cle = params.get('k') || '';
  if (!/^[A-Za-z0-9_-]{22}$/.test(id) || !/^[A-Za-z0-9_-]{80,100}$/.test(cle)) {
    app.innerHTML = `<section class="card passer-carte"><h1>Lien incomplet</h1><p class="muted">Ce lien de test ne fonctionne pas. Demande à ton coach de te le renvoyer, en copiant le lien en entier.</p></section>`;
    return;
  }

  // Avancement gardé sur cet appareil : on peut fermer la page et reprendre.
  const CLE = 'omsat-passer-' + id;
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch { return null; } };
  const st = lire() || { reponses: {}, athlete: { prenom: params.get('p') || '', nom: params.get('n') || '', sport: '' }, etape: 'accueil', page: 0 };
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(st)); } catch { /* navigation privée : on continue sans */ } };
  const nb = () => Object.keys(st.reponses).length;

  function rendre() {
    if (st.etape === 'fin') return fin();
    if (st.etape === 'test') return test();
    accueil();
  }

  function accueil() {
    const a = st.athlete;
    app.innerHTML = `
    <section class="card passer-carte">
      <span class="eyebrow">Préparation mentale</span>
      <h1>${a.prenom ? 'Bonjour ' + h(a.prenom) + ' !' : 'Bonjour !'}</h1>
      <p>Ton coach t'invite à passer le <b>test OMSAT</b> : 48 affirmations sur tes habiletés mentales, environ <b>10 minutes</b>.
      À la fin, tes réponses sont envoyées à ton coach de façon <b>chiffrée</b> (personne d'autre ne peut les lire) et tu peux télécharger ton bilan en PDF.</p>
      <form id="f" class="passer-form">
        <div class="fgrid">
          <label class="field"><span class="lbl">Prénom</span><input name="prenom" required value="${h(a.prenom)}" autocomplete="given-name"></label>
          <label class="field"><span class="lbl">Nom</span><input name="nom" required value="${h(a.nom)}" autocomplete="family-name"></label>
        </div>
        <label class="field"><span class="lbl">Sport</span><input name="sport" value="${h(a.sport)}" placeholder="ex. Padel"></label>
        <div class="consigne"><b>Consigne :</b> pour chaque affirmation, indique à quel point elle te correspond <b>habituellement</b>, à l'entraînement comme en compétition, de <b>1</b> (pas du tout d'accord) à <b>7</b> (tout à fait d'accord). Il n'y a pas de bonne ou de mauvaise réponse : réponds spontanément.</div>
        <p class="om-err" id="err" hidden>Indique ton prénom et ton nom.</p>
        <button class="btn primary passer-large" type="submit">${nb() ? `Reprendre le test (${nb()}/48)` : 'Commencer le test'}</button>
      </form>
    </section>`;
    document.getElementById('f').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const v = (k) => String(fd.get(k) || '').trim();
      if (!v('prenom') || !v('nom')) { document.getElementById('err').hidden = false; return; }
      st.athlete = { prenom: v('prenom'), nom: v('nom'), sport: v('sport') };
      st.etape = 'test'; garder(); rendre(); scrollTo(0, 0);
    });
  }

  function test() {
    const nbPages = Math.ceil(D.questions.length / PAR_PAGE);
    const page = Math.max(0, Math.min(nbPages - 1, st.page | 0));
    const qs = D.questions.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
    app.innerHTML = `
    <div class="om-prog passer-prog">
      <div class="row between small"><b>${h(st.athlete.prenom)} ${h(st.athlete.nom)}</b><span id="cpt">${nb()} / 48</span></div>
      <div class="bar"><span id="barre" style="width:${nb() / 48 * 100}%;--c:var(--teal)"></span></div>
      <div class="row between om-leg"><span>1 = Pas du tout d'accord</span><span>7 = Tout à fait d'accord</span></div>
    </div>
    <div class="om-qs">${qs.map((q) => `
      <div class="card om-q" id="om-${q.id}">
        <p class="om-txt"><span class="num">${q.n}</span>${h(q.texte)}</p>
        <div class="om-choix" role="radiogroup" aria-label="Réponse à l'affirmation ${q.n}">
          ${[1, 2, 3, 4, 5, 6, 7].map((v) => `<label><input type="radio" name="${q.id}" value="${v}" ${st.reponses[q.id] === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}
        </div>
      </div>`).join('')}</div>
    <p class="om-err" id="err" hidden>Il reste des affirmations sans réponse sur cette page.</p>
    <div class="row between mt2">
      <button class="btn ghost" id="prec">${page === 0 ? '← Retour' : '← Précédent'}</button>
      <span class="muted small">Page ${page + 1} / ${nbPages}</span>
      <button class="btn primary" id="suiv">${page === nbPages - 1 ? 'Envoyer à mon coach' : 'Suivant →'}</button>
    </div>
    <p class="om-err" id="envoiErr" hidden></p>`;
    app.querySelectorAll('.om-choix input').forEach((inp) => inp.addEventListener('change', () => {
      st.reponses[inp.name] = Number(inp.value); garder();
      document.getElementById('cpt').textContent = nb() + ' / 48';
      document.getElementById('barre').style.width = nb() / 48 * 100 + '%';
      document.getElementById('om-' + inp.name).classList.remove('manque');
      const suiv = qs.find((q) => !st.reponses[q.id]);
      if (suiv) { const el = document.getElementById('om-' + suiv.id); if (el.getBoundingClientRect().top > innerHeight * 0.7) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }));
    document.getElementById('prec').addEventListener('click', () => {
      if (page === 0) st.etape = 'accueil'; else st.page = page - 1;
      garder(); rendre(); scrollTo(0, 0);
    });
    document.getElementById('suiv').addEventListener('click', async (e) => {
      const manque = qs.filter((q) => !st.reponses[q.id]);
      if (manque.length) {
        manque.forEach((q) => document.getElementById('om-' + q.id).classList.add('manque'));
        document.getElementById('err').hidden = false;
        document.getElementById('om-' + manque[0].id).scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (page < nbPages - 1) { st.page = page + 1; garder(); rendre(); scrollTo(0, 0); return; }
      const reste = D.questions.find((q) => !st.reponses[q.id]);
      if (reste) { st.page = Math.floor((reste.n - 1) / PAR_PAGE); garder(); rendre(); return; }
      e.currentTarget.disabled = true; e.currentTarget.textContent = 'Envoi…';
      await envoyer();
    });
  }

  async function envoyer() {
    const err = document.getElementById('envoiErr');
    try {
      st.date = st.date || new Date().toISOString();
      const data = await C.chiffrer({ date: st.date, athlete: st.athlete, reponses: st.reponses }, cle, id);
      const r = await fetch('/api/omsat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, data }) });
      if (!r.ok && r.status !== 409) throw new Error('le serveur a répondu ' + r.status);
      st.etape = 'fin'; garder(); rendre(); scrollTo(0, 0);
    } catch (e) {
      err.hidden = false;
      err.textContent = "L'envoi n'a pas abouti (" + e.message + '). Vérifie ta connexion puis réessaie : tes réponses sont gardées.';
      const b = document.getElementById('suiv'); b.disabled = false; b.textContent = 'Réessayer l’envoi';
    }
  }

  function fin() {
    const res = { id, date: st.date, athlete: st.athlete, reponses: st.reponses, scores: D.calculer(st.reponses) };
    const s = res.scores;
    app.innerHTML = `
    <section class="card passer-carte">
      <span class="eyebrow">Test terminé</span>
      <h1>Merci ${h(st.athlete.prenom)} !</h1>
      <p>Tes réponses ont bien été envoyées à ton coach. Vous en parlerez ensemble lors de votre prochaine séance.</p>
      <div class="passer-score"><b>${D.fmt(s.global)}</b><span>score global / 7</span></div>
      <div class="om-fams">${D.familles.map((f) => `<div style="--c:${f.couleur}"><span>${h(f.nom)}</span><b>${D.fmt(s.familles[f.id])}</b></div>`).join('')}</div>
      <div class="scores mt2">${D.echelles.map((e) => {
        const sc = s.echelles[e.id], nv = D.niveauDe(sc);
        return `<div class="score"><div class="sl"><strong>${h(e.nom)}</strong><div class="bar"><span style="width:${sc / 7 * 100}%;--c:${nv.couleur}"></span></div></div>
          <div class="sv"><b>${D.fmt(sc)}</b><span class="lvl" style="--c:${nv.couleur}">${h(nv.court)}</span></div></div>`;
      }).join('')}</div>
      <button class="btn gold passer-large mt2" id="pdf">Télécharger mon bilan (PDF)</button>
    </section>`;
    document.getElementById('pdf').addEventListener('click', () => {
      try { D.exporterPDF(res); } catch (e) { alert("Le PDF n'a pas pu être créé sur ce navigateur."); }
    });
  }

  rendre();
})();
