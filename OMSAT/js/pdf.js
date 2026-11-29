/* OMSAT — export du bilan en PDF (jsPDF, généré dans le navigateur). */
(function () {
  const D = window.OMSAT;

  // Les polices standard du PDF couvrent le Latin-1 : on remplace les rares caractères hors jeu.
  function propre(t) {
    return String(t)
      .replace(/œ/g, "oe").replace(/Œ/g, "OE")
      .replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
      .replace(/…/g, "...").replace(/[–—]/g, "-")
      .replace(/ | /g, " ");
  }

  function hex(c) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function exporterPDF(res) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const plan = D.genererPlan(res);
    const W = 210, M = 16, L = W - 2 * M;
    let y = 0;
    const nom = `${res.athlete.prenom} ${res.athlete.nom}`;
    const date = new Date(res.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

    function piedDePage() {
      const n = doc.getNumberOfPages();
      for (let i = 1; i <= n; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(120);
        doc.text(propre(`OMSAT - Bilan des habiletés mentales - ${nom} - ${date}`), M, 289);
        doc.text(`${i} / ${n}`, W - M, 289, { align: "right" });
      }
    }
    function saut(h) {
      if (y + h > 278) { doc.addPage(); y = 18; }
    }
    function texte(t, opts) {
      opts = opts || {};
      const taille = opts.taille || 10, inter = taille * 0.45;
      doc.setFont("helvetica", opts.gras ? "bold" : opts.italique ? "italic" : "normal");
      doc.setFontSize(taille);
      doc.setTextColor(...(opts.couleur || [30, 41, 59]));
      const x = M + (opts.retrait || 0);
      const lignes = doc.splitTextToSize(propre(t), L - (opts.retrait || 0));
      for (const l of lignes) {
        saut(inter + 1);
        doc.text(l, x, y);
        y += inter;
      }
      y += opts.apres != null ? opts.apres : 1.5;
    }
    function puce(t, retrait) {
      retrait = retrait || 4;
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      const lignes = doc.splitTextToSize(propre(t), L - retrait - 4);
      saut(5);
      doc.setFillColor(79, 70, 229);
      doc.circle(M + retrait, y - 1.2, 0.8, "F");
      doc.setTextColor(30, 41, 59);
      for (const l of lignes) { saut(5); doc.text(l, M + retrait + 3.5, y); y += 4.5; }
      y += 0.8;
    }
    function titre(t) {
      saut(16);
      y += 3;
      doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(30, 27, 75);
      doc.text(propre(t), M, y);
      y += 2;
      doc.setDrawColor(79, 70, 229); doc.setLineWidth(0.6); doc.line(M, y, M + 20, y);
      y += 6;
    }

    // En-tête
    doc.setFillColor(30, 27, 75); doc.rect(0, 0, W, 44, "F");
    doc.setFillColor(79, 70, 229); doc.rect(0, 44, W, 1.5, "F");
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(22);
    doc.text("OMSAT", M, 17);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(199, 210, 254);
    doc.text(propre("Bilan des habiletés mentales & plan d'action"), M, 24);
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
    doc.text(propre(nom), M, 35);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(199, 210, 254);
    const infos = [res.athlete.sport, res.athlete.niveau, res.athlete.age ? res.athlete.age + " ans" : "", "Test du " + date].filter(Boolean).join("  ·  ");
    doc.text(propre(infos), M, 40.5);
    // pastille score global
    doc.setFillColor(255); doc.roundedRect(W - M - 38, 11, 38, 26, 3, 3, "F");
    doc.setTextColor(30, 27, 75); doc.setFont("helvetica", "bold"); doc.setFontSize(20);
    doc.text(D.fmt(res.scores.global), W - M - 19, 25, { align: "center" });
    doc.setFontSize(8); doc.setFont("helvetica", "normal"); doc.setTextColor(100);
    doc.text("Score global / 7", W - M - 19, 32, { align: "center" });

    y = 56;
    titre("Synthèse");
    texte(plan.synthese, { apres: 3 });

    // Familles
    const lf = (L - 8) / 3;
    saut(22);
    D.familles.forEach((f, i) => {
      const x = M + i * (lf + 4);
      doc.setFillColor(248, 250, 252); doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x, y, lf, 18, 2, 2, "FD");
      doc.setFillColor(...hex(f.couleur)); doc.rect(x, y + 2, 1.2, 14, "F");
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(71, 85, 105);
      doc.text(propre(f.nom), x + 4, y + 6);
      doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(...hex(f.couleur));
      doc.text(D.fmt(res.scores.familles[f.id]) + " / 7", x + 4, y + 14);
    });
    y += 24;

    // Radar
    const cv = document.createElement("canvas");
    cv.width = 1040; cv.height = 1040;
    D.dessinerRadar(cv, res.scores.echelles, { fond: "#ffffff" });
    const taille = 112;
    saut(taille);
    doc.addImage(cv.toDataURL("image/png"), "PNG", (W - taille) / 2, y, taille, taille);
    y += taille + 2;

    // Tableau des habiletés
    titre("Résultats par habileté");
    D.familles.forEach(f => {
      saut(12);
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...hex(f.couleur));
      doc.text(propre(f.nom.toUpperCase()), M, y); y += 5;
      D.echelles.filter(e => e.famille === f.id).forEach(e => {
        saut(8);
        const sc = res.scores.echelles[e.id], nv = D.niveauDe(sc);
        doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(30, 41, 59);
        doc.text(propre(e.nom), M, y);
        const bx = M + 68, bl = 72;
        doc.setFillColor(226, 232, 240); doc.roundedRect(bx, y - 3, bl, 3.6, 1.8, 1.8, "F");
        doc.setFillColor(...hex(nv.couleur)); doc.roundedRect(bx, y - 3, Math.max(3.6, bl * sc / 7), 3.6, 1.8, 1.8, "F");
        doc.setFont("helvetica", "bold");
        doc.text(D.fmt(sc), bx + bl + 4, y);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...hex(nv.couleur));
        doc.text(propre(nv.court), W - M, y, { align: "right" });
        y += 6.5;
      });
      y += 1.5;
    });
    texte("Lecture : moyenne de 1 à 7 par habileté. Point fort à partir de 5,5 ; à consolider entre 4 et 5,5 ; à développer en priorité sous 4. Pour les réactions au stress et le contrôle de la peur, un score élevé signifie une bonne maîtrise.", { taille: 8, couleur: [100, 116, 139], italique: true });

    // Plan d'action
    doc.addPage(); y = 20;
    titre("Plan d'action du coach mental - 12 semaines");
    texte(plan.mode === "optimisation"
      ? "Toutes les habiletés sont des points forts. Le plan vise l'optimisation des deux habiletés les moins élevées et la constance en compétition."
      : `Priorités retenues : ${plan.priorites.map(p => p.nom + " (" + D.fmt(p.score) + ")").join(", ")}. Le programme avance par blocs de 4 semaines : chaque bloc ajoute une habileté, les routines précédentes sont conservées.`, { apres: 3 });

    plan.phases.forEach((p, i) => {
      saut(30);
      doc.setFillColor(238, 242, 255); doc.roundedRect(M, y - 5, L, 11, 2, 2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(67, 56, 202);
      doc.text(propre(`Phase ${i + 1} · ${p.periode}`), M + 3, y + 1.8);
      doc.setTextColor(30, 27, 75);
      doc.text(propre(p.titre + (p.score != null ? "  (" + D.fmt(p.score) + "/7)" : "")), W - M - 3, y + 1.8, { align: "right" });
      y += 11;
      texte("Objectif : " + p.but, { gras: true, apres: 1 });
      texte(p.note, { taille: 9, couleur: [100, 116, 139], italique: true, apres: 2 });
      texte("Exercices", { gras: true, taille: 9.5, couleur: [67, 56, 202], apres: 0.5 });
      p.exercices.forEach(e => puce(e));
      texte("Routine : " + p.routine, { retrait: 0, apres: 0.5 });
      texte("Indicateur de suivi : " + p.indicateur, { apres: 5 });
    });

    if (plan.appuis.length) {
      titre("S'appuyer sur ses points forts");
      plan.appuis.forEach(a => puce(`${a.nom} (${D.fmt(a.score)}) : ${a.texte}`));
      y += 2;
    }
    titre("Recommandations générales");
    plan.transversal.forEach(t => puce(t));
    y += 4;
    texte("Ce bilan est un outil d'auto-évaluation destiné à orienter l'accompagnement mental. Il ne constitue pas un diagnostic psychologique et gagne à être discuté avec un professionnel de la préparation mentale.", { taille: 8, couleur: [100, 116, 139], italique: true });

    piedDePage();
    const fichier = `OMSAT_${res.athlete.nom}_${res.athlete.prenom}_${res.date.slice(0, 10)}.pdf`
      .replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/æ/g, "ae").replace(/Æ/g, "Ae")
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9_.-]+/g, "-");
    doc.save(fichier);
  }

  D.exporterPDF = exporterPDF;
})();
