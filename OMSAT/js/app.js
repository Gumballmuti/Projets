/* OMSAT — interface de l'application (sans compte : tout est rangé sur l'appareil). */
(function () {
  const D = window.OMSAT;
  const CLE_RES = "omsat.resultats.v1";
  const CLE_ENCOURS = "omsat.encours.v1";
  const PAR_PAGE = 6;
  const app = document.getElementById("app");

  /* ---------- stockage local ---------- */
  function lire(cle, defaut) {
    try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; }
    catch (e) { return defaut; }
  }
  function ecrire(cle, val) {
    try { localStorage.setItem(cle, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function effacer(cle) { try { localStorage.removeItem(cle); } catch (e) {} }
  const resultats = () => lire(CLE_RES, []);
  let stockageOK = ecrire("omsat.test", 1);
  effacer("omsat.test");

  /* ---------- utilitaires ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dateFr = iso => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const fam = id => D.familles.find(f => f.id === id);
  function aller(hash) { if (location.hash === hash) rendre(); else location.hash = hash; }
  function haut() { window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" }); }

  /* ---------- écran d'accueil ---------- */
  function accueil() {
    const liste = resultats().slice().sort((a, b) => b.date.localeCompare(a.date));
    const enc = lire(CLE_ENCOURS, null);
    const nbRep = enc ? Object.keys(enc.reponses || {}).length : 0;
    app.innerHTML = `
      <section class="hero">
        <p class="surtitre">Outil d'évaluation des habiletés mentales</p>
        <h1>OMSAT</h1>
        <p class="intro">48 affirmations, environ 10 minutes. Vous obtenez immédiatement votre profil sur
        12 habiletés mentales et un plan d'action de 12 semaines, exportable en PDF.</p>
        <div class="actions">
          <button class="btn primaire" id="nouveau">Commencer le test</button>
          ${enc ? `<button class="btn secondaire" id="reprendre">Reprendre le test de ${esc(enc.athlete.prenom)} (${nbRep}/48)</button>` : ""}
        </div>
        ${stockageOK ? "" : `<p class="alerte">Votre navigateur bloque l'enregistrement local (navigation privée ?) : les résultats ne seront pas conservés après fermeture, pensez à exporter le PDF.</p>`}
      </section>

      <section class="carte familles-intro">
        <h2>Ce que mesure le test</h2>
        <div class="grille3">
          ${D.familles.map(f => `
            <div class="famille" style="--c:${f.couleur}">
              <h3>${esc(f.nom)}</h3>
              <ul>${D.echelles.filter(e => e.famille === f.id).map(e => `<li>${esc(e.nom)}</li>`).join("")}</ul>
            </div>`).join("")}
        </div>
      </section>

      <section class="carte">
        <div class="titre-ligne">
          <h2>Résultats enregistrés sur cet appareil</h2>
          <div class="mini-actions">
            ${liste.length ? `<button class="lien" id="sauver">Sauvegarder (fichier)</button>` : ""}
            <label class="lien">Importer<input type="file" id="importer" accept="application/json" hidden></label>
          </div>
        </div>
        ${liste.length ? `
          <ul class="historique">
            ${liste.map(r => `
              <li>
                <div class="h-id">
                  <strong>${esc(r.athlete.prenom)} ${esc(r.athlete.nom)}</strong>
                  <span>${esc([r.athlete.sport, dateFr(r.date)].filter(Boolean).join(" · "))}</span>
                </div>
                <div class="h-score" style="--c:${D.niveauDe(r.scores.global).couleur}">${D.fmt(r.scores.global)}<small>/7</small></div>
                <div class="h-actions">
                  <button class="btn petit" data-voir="${r.id}">Voir</button>
                  <button class="btn petit secondaire" data-pdf="${r.id}">PDF</button>
                  <button class="btn petit fantome" data-suppr="${r.id}" aria-label="Supprimer">Supprimer</button>
                </div>
              </li>`).join("")}
          </ul>` : `<p class="vide">Aucun résultat pour l'instant. Les tests complétés sur cet appareil apparaîtront ici.</p>`}
      </section>
      <p class="note-bas">Aucun compte, aucune donnée envoyée : les réponses restent dans le navigateur de cet appareil.</p>
    `;
    document.getElementById("nouveau").onclick = () => {
      if (enc && !confirm("Un test est en cours. Le remplacer par un nouveau test ?")) return;
      effacer(CLE_ENCOURS); aller("#/identite");
    };
    const rep = document.getElementById("reprendre");
    if (rep) rep.onclick = () => aller("#/test/" + Math.floor(Math.min(nbRep, 47) / PAR_PAGE));
    app.querySelectorAll("[data-voir]").forEach(b => b.onclick = () => aller("#/resultat/" + b.dataset.voir));
    app.querySelectorAll("[data-pdf]").forEach(b => b.onclick = () => {
      const r = resultats().find(x => x.id === b.dataset.pdf); if (r) D.exporterPDF(r);
    });
    app.querySelectorAll("[data-suppr]").forEach(b => b.onclick = () => {
      const r = resultats().find(x => x.id === b.dataset.suppr);
      if (!r || !confirm(`Supprimer définitivement le résultat de ${r.athlete.prenom} ${r.athlete.nom} ?`)) return;
      ecrire(CLE_RES, resultats().filter(x => x.id !== r.id)); rendre();
    });
    const sv = document.getElementById("sauver");
    if (sv) sv.onclick = () => {
      const blob = new Blob([JSON.stringify(resultats(), null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `OMSAT_sauvegarde_${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    document.getElementById("importer").onchange = ev => {
      const f = ev.target.files[0]; if (!f) return;
      f.text().then(t => {
        const donnees = JSON.parse(t);
        if (!Array.isArray(donnees)) throw new Error();
        const valides = donnees.filter(r => r && r.id && r.athlete && r.scores && r.date);
        const exist = resultats(); const ids = new Set(exist.map(r => r.id));
        const ajout = valides.filter(r => !ids.has(r.id));
        ecrire(CLE_RES, exist.concat(ajout));
        alert(`${ajout.length} résultat(s) importé(s).`); rendre();
      }).catch(() => alert("Fichier non reconnu."));
    };
  }

  /* ---------- identité ---------- */
  function identite() {
    const enc = lire(CLE_ENCOURS, null);
    const a = (enc && enc.athlete) || {};
    const niveaux = ["Loisir", "Départemental / Régional", "National", "International", "Professionnel"];
    app.innerHTML = `
      <section class="carte etroite">
        <button class="retour" id="retour">← Accueil</button>
        <h2>Vos informations</h2>
        <p class="aide">Le nom et le prénom figureront sur le bilan PDF.</p>
        <form id="form" novalidate>
          <div class="champs2">
            <label>Prénom *<input name="prenom" required autocomplete="given-name" value="${esc(a.prenom)}"></label>
            <label>Nom *<input name="nom" required autocomplete="family-name" value="${esc(a.nom)}"></label>
          </div>
          <label>Sport pratiqué<input name="sport" placeholder="ex. Tennis, Natation, Rugby…" value="${esc(a.sport)}"></label>
          <div class="champs2">
            <label>Niveau
              <select name="niveau"><option value="">—</option>${niveaux.map(n => `<option ${a.niveau === n ? "selected" : ""}>${n}</option>`).join("")}</select>
            </label>
            <label>Âge<input name="age" type="number" min="8" max="99" inputmode="numeric" value="${esc(a.age)}"></label>
          </div>
          <div class="consigne">
            <h3>Consigne</h3>
            <p>Pour chaque affirmation, indiquez à quel point elle vous correspond <strong>habituellement</strong>,
            à l'entraînement comme en compétition, de <strong>1</strong> (pas du tout d'accord) à <strong>7</strong> (tout à fait d'accord).
            Il n'y a ni bonne ni mauvaise réponse : répondez spontanément et honnêtement.</p>
          </div>
          <p class="erreur" id="erreur" hidden>Merci d'indiquer votre prénom et votre nom.</p>
          <button class="btn primaire large" type="submit">Démarrer le questionnaire</button>
        </form>
      </section>`;
    document.getElementById("retour").onclick = () => aller("#/");
    document.getElementById("form").onsubmit = ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const athlete = {};
      for (const [k, v] of fd.entries()) athlete[k] = String(v).trim();
      if (!athlete.prenom || !athlete.nom) { document.getElementById("erreur").hidden = false; return; }
      const e = lire(CLE_ENCOURS, null) || { reponses: {}, debut: new Date().toISOString() };
      e.athlete = athlete;
      ecrire(CLE_ENCOURS, e);
      aller("#/test/0");
    };
  }

  /* ---------- questionnaire ---------- */
  function questionnaire(page) {
    const enc = lire(CLE_ENCOURS, null);
    if (!enc || !enc.athlete) return aller("#/identite");
    const nbPages = Math.ceil(D.questions.length / PAR_PAGE);
    page = Math.max(0, Math.min(nbPages - 1, page | 0));
    const qs = D.questions.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
    const nbRep = () => Object.keys(enc.reponses).length;

    app.innerHTML = `
      <section class="test">
        <div class="progression">
          <div class="p-info"><span>${esc(enc.athlete.prenom)} ${esc(enc.athlete.nom)}</span><span id="compteur">${nbRep()} / 48</span></div>
          <div class="barre"><div id="remplissage" style="width:${nbRep() / 48 * 100}%"></div></div>
          <div class="legende-echelle"><span>1 = Pas du tout d'accord</span><span>7 = Tout à fait d'accord</span></div>
        </div>
        <ol class="questions" start="${page * PAR_PAGE + 1}">
          ${qs.map(q => `
            <li class="question" id="bloc-${q.id}">
              <p class="q-texte"><span class="q-num">${q.n}</span>${esc(q.texte)}</p>
              <div class="choix" role="radiogroup" aria-label="Réponse à l'affirmation ${q.n}">
                ${[1, 2, 3, 4, 5, 6, 7].map(v => `
                  <label class="pastille">
                    <input type="radio" name="${q.id}" value="${v}" ${enc.reponses[q.id] === v ? "checked" : ""}>
                    <span>${v}</span>
                  </label>`).join("")}
              </div>
              <div class="choix-legende"><span>Pas du tout</span><span>Tout à fait</span></div>
            </li>`).join("")}
        </ol>
        <p class="erreur" id="erreur" hidden>Il reste des affirmations sans réponse sur cette page.</p>
        <div class="nav-test">
          <button class="btn secondaire" id="prec">${page === 0 ? "← Informations" : "← Précédent"}</button>
          <span class="page-num">Page ${page + 1} / ${nbPages}</span>
          <button class="btn primaire" id="suiv">${page === nbPages - 1 ? "Voir mes résultats" : "Suivant →"}</button>
        </div>
      </section>`;

    app.querySelectorAll("input[type=radio]").forEach(inp => inp.onchange = () => {
      enc.reponses[inp.name] = Number(inp.value);
      ecrire(CLE_ENCOURS, enc);
      document.getElementById("compteur").textContent = nbRep() + " / 48";
      document.getElementById("remplissage").style.width = nbRep() / 48 * 100 + "%";
      const bloc = document.getElementById("bloc-" + inp.name);
      bloc.classList.remove("manquante");
      // passe à l'affirmation suivante sans réponse
      const suivante = qs.find(q => !enc.reponses[q.id]);
      if (suivante) {
        const el = document.getElementById("bloc-" + suivante.id);
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.7) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
    document.getElementById("prec").onclick = () => aller(page === 0 ? "#/identite" : "#/test/" + (page - 1));
    document.getElementById("suiv").onclick = () => {
      const manquantes = qs.filter(q => !enc.reponses[q.id]);
      if (manquantes.length) {
        manquantes.forEach(q => document.getElementById("bloc-" + q.id).classList.add("manquante"));
        document.getElementById("erreur").hidden = false;
        document.getElementById("bloc-" + manquantes[0].id).scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (page < nbPages - 1) return aller("#/test/" + (page + 1));
      const toutes = D.questions.filter(q => !enc.reponses[q.id]);
      if (toutes.length) return aller("#/test/" + Math.floor((toutes[0].n - 1) / PAR_PAGE));
      terminer(enc);
    };
  }

  function terminer(enc) {
    const res = {
      id: (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)),
      date: new Date().toISOString(),
      athlete: enc.athlete,
      reponses: enc.reponses,
      scores: D.calculer(enc.reponses)
    };
    const liste = resultats(); liste.push(res);
    ecrire(CLE_RES, liste);
    effacer(CLE_ENCOURS);
    sessionStorage && (() => { try { sessionStorage.setItem("omsat.dernier", JSON.stringify(res)); } catch (e) {} })();
    aller("#/resultat/" + res.id);
  }

  /* ---------- résultats et plan ---------- */
  function resultat(id) {
    let res = resultats().find(r => r.id === id);
    if (!res) { try { const d = JSON.parse(sessionStorage.getItem("omsat.dernier")); if (d && d.id === id) res = d; } catch (e) {} }
    if (!res) {
      app.innerHTML = `<section class="carte etroite"><h2>Résultat introuvable</h2><p>Ce résultat n'est pas enregistré sur cet appareil.</p><a class="btn primaire" href="#/">Accueil</a></section>`;
      return;
    }
    const plan = D.genererPlan(res);
    const s = res.scores;
    const nvG = D.niveauDe(s.global);
    app.innerHTML = `
      <section class="entete-res">
        <div>
          <p class="surtitre">Bilan OMSAT · ${dateFr(res.date)}</p>
          <h1>${esc(res.athlete.prenom)} ${esc(res.athlete.nom)}</h1>
          <p class="meta">${esc([res.athlete.sport, res.athlete.niveau, res.athlete.age ? res.athlete.age + " ans" : ""].filter(Boolean).join(" · "))}</p>
        </div>
        <div class="score-global" style="--c:${nvG.couleur}">
          <strong>${D.fmt(s.global)}</strong><span>score global / 7</span>
        </div>
      </section>

      <div class="barre-actions">
        <button class="btn primaire" id="pdf">Exporter en PDF</button>
        <button class="btn secondaire" id="accueil">Accueil</button>
      </div>

      <section class="carte">
        <h2>Synthèse</h2>
        <p>${esc(plan.synthese)}</p>
        <div class="grille3 familles-scores">
          ${D.familles.map(f => `
            <div class="fam-score" style="--c:${f.couleur}">
              <span>${esc(f.nom)}</span><strong>${D.fmt(s.familles[f.id])}<small> / 7</small></strong>
            </div>`).join("")}
        </div>
      </section>

      <section class="carte">
        <h2>Profil des 12 habiletés</h2>
        <div class="radar-zone"><canvas id="radar" width="1040" height="1040" aria-label="Diagramme radar des 12 habiletés mentales"></canvas></div>
        <div class="legende-niveaux">
          ${D.niveaux.slice().reverse().map(n => `<span style="--c:${n.couleur}"><i></i>${esc(n.nom)}</span>`).join("")}
        </div>
        ${D.familles.map(f => `
          <h3 class="fam-titre" style="--c:${f.couleur}">${esc(f.nom)}</h3>
          <ul class="echelles">
            ${D.echelles.filter(e => e.famille === f.id).map(e => {
              const sc = s.echelles[e.id], nv = D.niveauDe(sc);
              return `<li>
                <div class="e-tete"><span class="e-nom">${esc(e.nom)}</span><span class="badge" style="--c:${nv.couleur}">${esc(nv.court)}</span><span class="e-score">${D.fmt(sc)}</span></div>
                <div class="jauge"><div style="width:${sc / 7 * 100}%;--c:${nv.couleur}"></div></div>
                <p class="e-def">${esc(e.definition)}</p>
              </li>`;
            }).join("")}
          </ul>`).join("")}
      </section>

      <section class="carte plan">
        <h2>Plan d'action du coach mental · 12 semaines</h2>
        <p class="aide">${plan.mode === "optimisation"
          ? "Toutes vos habiletés sont des points forts : le plan vise l'optimisation de vos deux habiletés les moins élevées et la constance en compétition."
          : `Priorités : <strong>${plan.priorites.map(p => esc(p.nom)).join(", ")}</strong>. Chaque bloc de 4 semaines ajoute une habileté ; on conserve les routines des blocs précédents.`}</p>
        <ol class="phases">
          ${plan.phases.map((p, i) => `
            <li class="phase">
              <div class="ph-tete">
                <span class="ph-num">Phase ${i + 1}</span>
                <span class="ph-periode">${esc(p.periode)}</span>
                <h3>${esc(p.titre)}${p.score != null ? ` <small>${D.fmt(p.score)}/7</small>` : ""}</h3>
              </div>
              <p class="ph-but"><strong>Objectif :</strong> ${esc(p.but)}</p>
              <p class="ph-note">${esc(p.note)}</p>
              <h4>Exercices</h4>
              <ul>${p.exercices.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
              <div class="ph-bas">
                <p><strong>Routine :</strong> ${esc(p.routine)}</p>
                <p><strong>Indicateur de suivi :</strong> ${esc(p.indicateur)}</p>
              </div>
            </li>`).join("")}
        </ol>
        ${plan.appuis.length ? `
          <h3>S'appuyer sur ses points forts</h3>
          <ul class="appuis">${plan.appuis.map(a => `<li><strong>${esc(a.nom)} (${D.fmt(a.score)})</strong> — ${esc(a.texte)}</li>`).join("")}</ul>` : ""}
        <h3>Recommandations générales</h3>
        <ul class="appuis">${plan.transversal.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <p class="avert">Ce bilan est un outil d'auto-évaluation destiné à orienter l'accompagnement mental. Il ne constitue pas un diagnostic psychologique.</p>
      </section>

      <div class="barre-actions bas">
        <button class="btn primaire" id="pdf2">Exporter en PDF</button>
        <button class="btn secondaire" id="nouveau">Faire un nouveau test</button>
      </div>`;

    const sombre = matchMedia("(prefers-color-scheme: dark)").matches;
    D.dessinerRadar(document.getElementById("radar"), s.echelles, sombre
      ? { encre: "#e2e8f0", grille: "#334155", discret: "#64748b" } : {});
    const pdf = () => {
      try { D.exporterPDF(res); } catch (e) { console.error(e); alert("L'export PDF a échoué sur ce navigateur."); }
    };
    document.getElementById("pdf").onclick = pdf;
    document.getElementById("pdf2").onclick = pdf;
    document.getElementById("accueil").onclick = () => aller("#/");
    document.getElementById("nouveau").onclick = () => { effacer(CLE_ENCOURS); aller("#/identite"); };
  }

  /* ---------- routeur ---------- */
  function rendre() {
    const h = location.hash.replace(/^#\/?/, "").split("/");
    if (h[0] === "identite") identite();
    else if (h[0] === "test") questionnaire(parseInt(h[1] || "0", 10));
    else if (h[0] === "resultat" && h[1]) resultat(h[1]);
    else accueil();
    haut();
  }
  window.addEventListener("hashchange", rendre);
  rendre();
})();
