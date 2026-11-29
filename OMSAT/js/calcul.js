/* OMSAT — calcul des scores et génération du plan d'action. */
(function () {
  const D = window.OMSAT;

  function niveauDe(score) {
    let n = D.niveaux[0];
    for (const x of D.niveaux) if (score >= x.min) n = x;
    return n;
  }

  function arrondi(x) { return Math.round(x * 100) / 100; }

  function calculer(reponses) {
    const sommes = {}, nb = {};
    for (const q of D.questions) {
      const v = reponses[q.id];
      if (!v) continue;
      const s = q.inverse ? 8 - v : v;
      sommes[q.echelle] = (sommes[q.echelle] || 0) + s;
      nb[q.echelle] = (nb[q.echelle] || 0) + 1;
    }
    const echelles = {};
    for (const e of D.echelles) echelles[e.id] = nb[e.id] ? arrondi(sommes[e.id] / nb[e.id]) : 0;
    const familles = {};
    for (const f of D.familles) {
      const ids = D.echelles.filter(e => e.famille === f.id).map(e => echelles[e.id]);
      familles[f.id] = arrondi(ids.reduce((a, b) => a + b, 0) / ids.length);
    }
    const toutes = Object.values(echelles);
    const global = arrondi(toutes.reduce((a, b) => a + b, 0) / toutes.length);
    return { echelles, familles, global };
  }

  const ordreFamille = { fondation: 0, psychosomatique: 1, cognitive: 2 };

  function genererPlan(res) {
    const sc = res.scores.echelles;
    const liste = D.echelles.map(e => ({ ...e, score: sc[e.id], niveau: niveauDe(sc[e.id]) }));
    const forts = liste.filter(e => e.score >= 5.5).sort((a, b) => b.score - a.score);
    const faibles = liste.filter(e => e.score < 5.5)
      .sort((a, b) => a.score - b.score || ordreFamille[a.famille] - ordreFamille[b.famille]);

    let mode = "developpement";
    let priorites = faibles.slice(0, 3);
    if (priorites.length === 0) {
      mode = "optimisation";
      priorites = liste.slice().sort((a, b) => a.score - b.score).slice(0, 2);
    }
    // Principe du coach : on consolide les fondations avant le reste, à score proche (écart < 0,5).
    priorites.sort((a, b) => {
      if (Math.abs(a.score - b.score) < 0.5) return ordreFamille[a.famille] - ordreFamille[b.famille] || a.score - b.score;
      return a.score - b.score;
    });

    const prenom = res.athlete.prenom;
    const g = res.scores.global;
    let synthese;
    if (g >= 5.5) synthese = `${prenom} présente un profil mental globalement solide (${fmt(g)}/7). Le travail portera surtout sur l'optimisation et la constance des habiletés en situation de forte pression.`;
    else if (g >= 4) synthese = `${prenom} dispose de bases mentales intéressantes (${fmt(g)}/7), avec une marge de progression nette sur certaines habiletés. Un entraînement mental régulier permettra de stabiliser la performance.`;
    else synthese = `Le profil de ${prenom} (${fmt(g)}/7) montre que plusieurs habiletés mentales sont encore peu développées. C'est une excellente opportunité : ces habiletés s'entraînent, et les progrès sont souvent rapides avec un suivi structuré.`;

    const familleFaible = D.familles.slice().sort((a, b) => res.scores.familles[a.id] - res.scores.familles[b.id])[0];
    synthese += ` La famille la moins développée est « ${familleFaible.nom} » (${fmt(res.scores.familles[familleFaible.id])}/7).`;

    const phases = [];
    const titres = ["Semaines 1 à 4", "Semaines 5 à 8", "Semaines 9 à 12"];
    for (let i = 0; i < 3; i++) {
      const cible = priorites[i];
      if (cible) {
        phases.push({
          periode: titres[i],
          titre: cible.nom,
          echelle: cible.id,
          score: cible.score,
          ...D.plans[cible.id],
          note: i === 0 ? "Phase d'apprentissage : séances au calme, hors pression, pour acquérir la technique."
            : i === 1 ? "Poursuivre les routines de la phase 1 et ajouter cette nouvelle habileté."
            : "Intégrer progressivement les outils en situation d'entraînement intense puis en compétition."
        });
      } else {
        phases.push({
          periode: titres[i],
          titre: "Intégration en compétition",
          echelle: null,
          but: "Automatiser les outils travaillés et les utiliser en situation réelle.",
          exercices: [
            "Construire une routine pré-compétition complète qui combine les outils des phases précédentes.",
            "Utiliser les routines lors des compétitions de préparation et en faire un débriefing systématique.",
            "Simuler à l'entraînement des scénarios de compétition à fort enjeu."
          ],
          routine: "Débriefing de 10 minutes après chaque compétition (ce qui a marché, ce qui est à ajuster).",
          indicateur: "Régularité des performances et sentiment de maîtrise (0 à 10).",
          note: "Phase de transfert : l'objectif est que les outils deviennent automatiques."
        });
      }
    }

    const appuis = forts.slice(0, 3).map(e => ({
      nom: e.nom, score: e.score,
      texte: conseilAppui(e.id)
    }));

    const transversal = [
      "Tenir un carnet d'entraînement mental (5 minutes par jour) : objectifs du jour, ressentis, outils utilisés.",
      "Planifier l'entraînement mental dans l'agenda comme une séance physique : 3 à 4 créneaux de 10 à 15 minutes par semaine.",
      "Faire un point avec le coach mental toutes les 2 à 3 semaines pour ajuster le plan.",
      "Repasser l'OMSAT après 12 semaines pour mesurer les progrès et redéfinir les priorités."
    ];

    return { mode, liste, forts, faibles, priorites, synthese, phases, appuis, transversal };
  }

  function conseilAppui(id) {
    const m = {
      objectifs: "Vos objectifs clairs sont un moteur : utilisez-les pour structurer le travail des autres habiletés (un objectif de processus mental par semaine).",
      confiance: "Votre confiance est un atout : appuyez-vous sur elle pour oser sortir de votre zone de confort à l'entraînement.",
      engagement: "Votre engagement garantit la régularité : il facilitera la pratique quotidienne des exercices mentaux.",
      stress: "Vous gardez votre corps efficace sous pression : conservez vos routines actuelles et partagez ce qui fonctionne pour vous.",
      peur: "Vous gérez bien la peur de l'échec : utilisez cette sérénité pour viser des objectifs ambitieux.",
      relaxation: "Vous savez vous détendre : servez-vous de la relaxation comme point de départ des séances d'imagerie.",
      activation: "Vous régulez bien votre énergie : formalisez votre zone optimale pour la retrouver dans toutes les conditions.",
      concentration: "Votre concentration est solide : utilisez-la pour approfondir le travail d'imagerie et de recentrage.",
      recentrage: "Vous rebondissez vite après une erreur : c'est une base précieuse pour gérer les moments décisifs.",
      imagerie: "Vos images mentales sont de qualité : exploitez-les pour la pratique mentale et la gestion des imprévus.",
      pratique: "Vous pratiquez déjà la répétition mentale : intégrez-y les situations stressantes pour vous y préparer.",
      planification: "Votre préparation de compétition est solide : ajoutez-y les nouveaux outils pour une routine complète."
    };
    return m[id];
  }

  function fmt(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(".", ","); }

  /* Diagramme radar des 12 habiletés, dessiné sur un canvas. */
  function dessinerRadar(canvas, scores, opts) {
    opts = opts || {};
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const s = W / 520;
    ctx.clearRect(0, 0, W, H);
    if (opts.fond) { ctx.fillStyle = opts.fond; ctx.fillRect(0, 0, W, H); }
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 112 * s;
    const n = D.echelles.length;
    const ang = i => -Math.PI / 2 + (2 * Math.PI * i) / n;
    const encre = opts.encre || "#334155", grille = opts.grille || "#cbd5e1";

    // zones de niveau
    const bandes = [[7, "rgba(22,163,74,0.07)"], [5.5, "rgba(217,119,6,0.08)"], [4, "rgba(220,38,38,0.07)"]];
    for (const [v, c] of bandes) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const r = R * v / 7;
        const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    }
    ctx.strokeStyle = grille; ctx.lineWidth = 1 * s;
    for (let v = 1; v <= 7; v++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const r = R * v / 7;
        const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))); ctx.stroke();
    }
    // graduations
    ctx.fillStyle = opts.discret || "#94a3b8"; ctx.font = `${11 * s}px system-ui, sans-serif`;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    for (const v of [1, 4, 5.5, 7]) ctx.fillText(String(v).replace(".", ","), cx + 4 * s, cy - R * v / 7);

    // polygone du profil
    ctx.beginPath();
    D.echelles.forEach((e, i) => {
      const r = R * Math.max(0, scores[e.id]) / 7;
      const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    const rc = D.theme.radar.join(",");
    ctx.fillStyle = `rgba(${rc},0.22)`; ctx.fill();
    ctx.strokeStyle = `rgb(${rc})`; ctx.lineWidth = 2.5 * s; ctx.stroke();
    D.echelles.forEach((e, i) => {
      const r = R * scores[e.id] / 7;
      ctx.beginPath();
      ctx.arc(cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i)), 4 * s, 0, Math.PI * 2);
      ctx.fillStyle = D.familles.find(f => f.id === e.famille).couleur; ctx.fill();
    });

    // libellés
    ctx.font = `600 ${15 * s}px system-ui, sans-serif`;
    D.echelles.forEach((e, i) => {
      const a = ang(i), r = R + 14 * s;
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      const c = Math.cos(a);
      ctx.textAlign = Math.abs(c) < 0.2 ? "center" : c > 0 ? "left" : "right";
      ctx.textBaseline = Math.sin(a) < -0.5 ? "bottom" : Math.sin(a) > 0.5 ? "top" : "middle";
      ctx.fillStyle = D.familles.find(f => f.id === e.famille).couleur;
      const mots = e.nom.split(" ");
      const lignes = [];
      let l = "";
      for (const m of mots) {
        const test = l ? l + " " + m : m;
        if (ctx.measureText(test).width > 118 * s && l) { lignes.push(l); l = m; } else l = test;
      }
      lignes.push(l);
      const lh = 17 * s;
      let y0 = y;
      if (ctx.textBaseline === "bottom") y0 = y - (lignes.length - 1) * lh;
      else if (ctx.textBaseline === "middle") y0 = y - (lignes.length - 1) * lh / 2;
      lignes.forEach((t, k) => ctx.fillText(t, x, y0 + k * lh));
      ctx.fillStyle = encre;
      ctx.font = `700 ${14 * s}px system-ui, sans-serif`;
      const ys = ctx.textBaseline === "bottom" ? y0 - lh : y0 + lignes.length * lh;
      ctx.fillText(fmt(scores[e.id]), x, ys);
      ctx.font = `600 ${15 * s}px system-ui, sans-serif`;
    });
  }

  D.niveauDe = niveauDe;
  D.calculer = calculer;
  D.genererPlan = genererPlan;
  D.fmt = fmt;
  D.dessinerRadar = dessinerRadar;
})();
