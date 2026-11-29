/* OMSAT — contenu du questionnaire et du plan d'action.
 * Structure de l'OMSAT-3 (Durand-Bush, Salmela & Green-Demers, 2001) :
 * 48 énoncés, 12 habiletés mentales (4 énoncés chacune), 3 grandes familles,
 * échelle de 1 (pas du tout d'accord) à 7 (tout à fait d'accord).
 * Les énoncés « inversés » (r: true) sont recodés : score = 8 - réponse.
 */
window.OMSAT = (function () {
  const familles = [
    { id: "fondation", nom: "Habiletés de fondation", couleur: "#2563eb" },
    { id: "psychosomatique", nom: "Habiletés psychosomatiques", couleur: "#db2777" },
    { id: "cognitive", nom: "Habiletés cognitives", couleur: "#059669" }
  ];

  const echelles = [
    {
      id: "objectifs", nom: "Fixation d'objectifs", famille: "fondation",
      definition: "Capacité à se fixer des objectifs clairs, mesurables et organisés en étapes.",
      items: [
        { t: "Je me fixe des objectifs précis à atteindre pour chaque saison." },
        { t: "Mes objectifs sportifs sont clairs et je sais comment mesurer ma progression." },
        { t: "Je planifie des étapes intermédiaires pour atteindre mes objectifs à long terme." },
        { t: "Je réévalue régulièrement mes objectifs en fonction de mes résultats." }
      ]
    },
    {
      id: "confiance", nom: "Confiance en soi", famille: "fondation",
      definition: "Croyance en sa capacité à réussir et à exécuter ce qui est nécessaire pour performer.",
      items: [
        { t: "Je crois en ma capacité à atteindre mes objectifs sportifs." },
        { t: "Je me sens sûr(e) de mes habiletés, même face à des adversaires forts." },
        { t: "Je sais que je peux bien performer lorsque la pression est forte." },
        { t: "J'ai confiance en ma préparation avant une compétition." }
      ]
    },
    {
      id: "engagement", nom: "Engagement", famille: "fondation",
      definition: "Niveau d'investissement, de persévérance et de détermination envers son sport.",
      items: [
        { t: "Je suis prêt(e) à faire des sacrifices pour progresser dans mon sport." },
        { t: "Mon sport est l'une des choses les plus importantes de ma vie." },
        { t: "Je m'entraîne avec intensité même quand je n'en ai pas envie." },
        { t: "Je reste déterminé(e) à continuer, même dans les périodes difficiles." }
      ]
    },
    {
      id: "stress", nom: "Réactions au stress", famille: "psychosomatique",
      definition: "Capacité à garder son corps et ses gestes efficaces sous la pression (score élevé = peu perturbé).",
      items: [
        { t: "Je deviens tendu(e) physiquement quand je suis sous pression.", r: true },
        { t: "Le stress perturbe ma coordination et la qualité de mes gestes.", r: true },
        { t: "Mes muscles se crispent quand l'enjeu est important.", r: true },
        { t: "Mon cœur s'emballe et je perds mes moyens dans les moments décisifs.", r: true }
      ]
    },
    {
      id: "peur", nom: "Contrôle de la peur", famille: "psychosomatique",
      definition: "Capacité à gérer la peur de l'échec, de l'erreur et du jugement (score élevé = bonne maîtrise).",
      items: [
        { t: "J'ai peur de commettre des erreurs pendant la compétition.", r: true },
        { t: "L'idée d'échouer me fait douter avant une épreuve.", r: true },
        { t: "Je m'inquiète de ce que les autres pensent de ma performance.", r: true },
        { t: "Je crains de ne pas être à la hauteur des attentes.", r: true }
      ]
    },
    {
      id: "relaxation", nom: "Relaxation", famille: "psychosomatique",
      definition: "Capacité à se détendre physiquement et mentalement de façon volontaire.",
      items: [
        { t: "Je sais me relaxer rapidement quand je me sens tendu(e)." },
        { t: "J'utilise la respiration pour me calmer avant ou pendant une performance." },
        { t: "Je suis capable de relâcher mes tensions musculaires quand je le décide." },
        { t: "Je pratique régulièrement des techniques de relaxation." }
      ]
    },
    {
      id: "activation", nom: "Activation", famille: "psychosomatique",
      definition: "Capacité à réguler son niveau d'énergie pour atteindre sa zone optimale de performance.",
      items: [
        { t: "Je sais m'énergiser quand je me sens à plat avant une épreuve." },
        { t: "Je sais ajuster mon niveau d'activation pour être dans ma zone optimale." },
        { t: "Je reconnais le niveau d'énergie dont j'ai besoin pour bien performer." },
        { t: "Je peux augmenter mon intensité rapidement quand la situation l'exige." }
      ]
    },
    {
      id: "concentration", nom: "Concentration", famille: "cognitive",
      definition: "Capacité à orienter et maintenir son attention sur ce qui est pertinent.",
      items: [
        { t: "Je reste concentré(e) sur la tâche pendant toute la durée de la performance." },
        { t: "Je parviens à ignorer les distractions (public, bruit, adversaires)." },
        { t: "Je sais sur quoi diriger mon attention aux moments clés." },
        { t: "Mon esprit vagabonde rarement pendant l'entraînement ou la compétition." }
      ]
    },
    {
      id: "recentrage", nom: "Recentrage", famille: "cognitive",
      definition: "Capacité à retrouver rapidement sa concentration après une erreur ou une distraction.",
      items: [
        { t: "Après une erreur, je retrouve rapidement ma concentration." },
        { t: "Je sais me remettre dans l'action après un événement imprévu." },
        { t: "Je laisse vite derrière moi une mauvaise action pour passer à la suivante." },
        { t: "J'ai une routine pour me recentrer quand je perds le fil." }
      ]
    },
    {
      id: "imagerie", nom: "Imagerie", famille: "cognitive",
      definition: "Qualité des images mentales : netteté, sensations, contrôle.",
      items: [
        { t: "Je peux voir clairement dans ma tête des images de mes gestes sportifs." },
        { t: "Je ressens les sensations du mouvement quand je l'imagine." },
        { t: "Je peux modifier et contrôler les images que je crée mentalement." },
        { t: "Mes images mentales sont vivantes et détaillées." }
      ]
    },
    {
      id: "pratique", nom: "Pratique mentale", famille: "cognitive",
      definition: "Utilisation régulière et structurée de la répétition mentale pour apprendre et se préparer.",
      items: [
        { t: "Je répète mentalement mes gestes avant de les exécuter." },
        { t: "J'utilise l'imagerie pour me préparer à la compétition." },
        { t: "Je visualise mes enchaînements ou mes stratégies en dehors des entraînements." },
        { t: "Je pratique la répétition mentale de façon régulière et planifiée." }
      ]
    },
    {
      id: "planification", nom: "Planification de la compétition", famille: "cognitive",
      definition: "Capacité à préparer le déroulé de la compétition et à anticiper les imprévus.",
      items: [
        { t: "J'ai un plan précis pour le jour de la compétition." },
        { t: "Je prépare des plans B pour faire face aux imprévus." },
        { t: "J'ai une routine d'avant-compétition que je suis systématiquement." },
        { t: "Je sais exactement ce que je vais faire entre l'échauffement et le départ." }
      ]
    }
  ];

  // Ordre de passation : les énoncés sont entremêlés (comme dans l'outil original)
  // pour éviter de répondre « par bloc ».
  const ordre = [];
  for (let k = 0; k < 4; k++) {
    for (let e = 0; e < echelles.length; e++) {
      // décalage pour varier l'enchaînement d'une série à l'autre
      const idx = (e * 5 + k * 7) % echelles.length;
      ordre.push({ echelle: echelles[idx].id, item: k });
    }
  }
  // dédoublonnage de sécurité (le décalage ci-dessus est une permutation par série)
  const vus = new Set();
  const questions = ordre.filter(q => {
    const cle = q.echelle + ":" + q.item;
    if (vus.has(cle)) return false;
    vus.add(cle);
    return true;
  }).map((q, i) => {
    const ech = echelles.find(e => e.id === q.echelle);
    const it = ech.items[q.item];
    return { id: "q" + (i + 1), n: i + 1, echelle: q.echelle, texte: it.t, inverse: !!it.r };
  });

  const libellesEchelle = [
    "Pas du tout d'accord", "", "", "Neutre", "", "", "Tout à fait d'accord"
  ];

  // Seuils d'interprétation (moyenne sur 7)
  const niveaux = [
    { id: "priorite", min: 0, nom: "À développer en priorité", court: "Priorité", couleur: "#dc2626" },
    { id: "consolider", min: 4, nom: "À consolider", court: "À consolider", couleur: "#d97706" },
    { id: "fort", min: 5.5, nom: "Point fort", court: "Point fort", couleur: "#16a34a" }
  ];

  /* Plan d'action du coach mental, par habileté. */
  const plans = {
    objectifs: {
      but: "Donner une direction claire à l'entraînement grâce à des objectifs hiérarchisés.",
      exercices: [
        "Pyramide d'objectifs : 1 objectif de rêve (saison), 3 objectifs de performance mesurables, 2 à 3 objectifs de processus par semaine.",
        "Méthode SMART : réécrire chaque objectif pour qu'il soit Spécifique, Mesurable, Atteignable, Réaliste et daté.",
        "Carnet de bord : noter après chaque séance 1 objectif de processus et une note de réussite de 0 à 10."
      ],
      routine: "Chaque lundi : fixer 2 objectifs de processus. Chaque dimanche : bilan de 5 minutes.",
      indicateur: "% d'objectifs hebdomadaires atteints (cible : 70 % et plus)."
    },
    confiance: {
      but: "Construire une confiance solide, fondée sur des preuves et non sur l'humeur du jour.",
      exercices: [
        "Banque de réussites : lister 10 performances ou séances réussies et ce qui les a rendues possibles ; relire avant chaque compétition.",
        "Dialogue interne : repérer les phrases négatives automatiques et les remplacer par 3 phrases-clés positives, courtes et crédibles.",
        "Posture et langage corporel de confiance travaillés à l'entraînement, notamment après une erreur."
      ],
      routine: "Chaque soir : noter 3 choses réussies dans la journée (entraînement ou vie quotidienne).",
      indicateur: "Auto-évaluation de la confiance avant compétition (0 à 10), suivie dans le temps."
    },
    engagement: {
      but: "Renforcer la motivation durable et le sens donné à la pratique.",
      exercices: [
        "Clarifier son « pourquoi » : écrire en une page ce que le sport apporte et ce que l'on veut accomplir.",
        "Contrat d'engagement : 3 comportements concrets à tenir (sommeil, récupération, assiduité), signé et revu chaque mois.",
        "Varier les séances et se fixer des défis personnels pour garder le plaisir de s'entraîner."
      ],
      routine: "Avant chaque séance : se rappeler en 30 secondes l'intention du jour et sa raison d'être.",
      indicateur: "Taux d'assiduité et note de plaisir à l'entraînement (0 à 10)."
    },
    stress: {
      but: "Réduire les effets physiques du stress pour préserver la qualité des gestes sous pression.",
      exercices: [
        "Respiration 4-6 (inspirer 4 s, expirer 6 s) ou cohérence cardiaque : 5 minutes, 3 fois par jour (365).",
        "Scan corporel : repérer les zones de tension typiques (épaules, mâchoire, mains) et les relâcher sur l'expiration.",
        "Entraînement sous pression : simulations avec enjeu (défis, public, chrono) pour habituer le corps au stress."
      ],
      routine: "Respiration 4-6 en arrivant sur le lieu de compétition et pendant les temps morts.",
      indicateur: "Niveau de tension ressenti (0 à 10) avant et après la routine respiratoire."
    },
    peur: {
      but: "Transformer la peur de l'échec et du jugement en attention sur l'action.",
      exercices: [
        "Recadrage cognitif : écrire la pensée de peur, la preuve pour et contre, puis une pensée alternative réaliste.",
        "Se centrer sur le contrôlable : lister ce qui dépend de soi (effort, attitude, plan) et ce qui n'en dépend pas.",
        "Exposition progressive en imagerie : visualiser la situation redoutée, puis s'y voir réagir calmement et efficacement."
      ],
      routine: "Avant l'épreuve : phrase d'ancrage centrée sur la tâche (ex. « Je joue mon plan »).",
      indicateur: "Fréquence des pensées de peur relevées dans le carnet (en baisse)."
    },
    relaxation: {
      but: "Savoir se détendre rapidement et volontairement, à l'entraînement comme en compétition.",
      exercices: [
        "Relaxation musculaire progressive de Jacobson : contracter puis relâcher chaque groupe musculaire (15 min, 4 fois par semaine).",
        "Relaxation éclair : associer un mot-signal (« relâche ») à l'expiration jusqu'à se détendre en moins de 30 secondes.",
        "Sophrologie ou méditation de pleine conscience guidée de 10 minutes en fin de journée."
      ],
      routine: "Séance longue 4 fois par semaine, puis version éclair intégrée à l'échauffement.",
      indicateur: "Temps nécessaire pour atteindre un état détendu (objectif : moins de 1 minute)."
    },
    activation: {
      but: "Identifier et atteindre sa zone optimale d'énergie avant et pendant l'effort.",
      exercices: [
        "Profil de zone optimale : noter son niveau d'activation (0 à 10) lors des 5 meilleures et 5 moins bonnes performances.",
        "Techniques d'énergisation : respiration dynamique, playlist d'activation, mots-déclencheurs dynamiques, mouvements explosifs.",
        "Thermomètre d'activation : à l'entraînement, apprendre à monter et descendre volontairement d'un ou deux crans."
      ],
      routine: "Contrôle de l'activation (0 à 10) à la fin de l'échauffement, ajustement selon la zone cible.",
      indicateur: "Écart entre l'activation ressentie et la zone optimale identifiée."
    },
    concentration: {
      but: "Diriger son attention sur les indices pertinents et la maintenir dans la durée.",
      exercices: [
        "Grille de concentration : retrouver les nombres de 00 à 99 dans l'ordre en temps limité (2 à 3 fois par semaine).",
        "Définir 1 à 2 points d'attention par phase de jeu ou d'effort (indices techniques, tactiques ou sensoriels).",
        "Entraînement avec distractions volontaires (bruit, consignes parasites) en gardant la qualité d'exécution."
      ],
      routine: "Mot-clé de concentration prononcé avant chaque action importante.",
      indicateur: "Score à la grille de concentration et auto-évaluation de l'attention par séance."
    },
    recentrage: {
      but: "Revenir à l'instant présent rapidement après une erreur ou un imprévu.",
      exercices: [
        "Routine de recentrage en 3 temps : Reconnaître (je note l'erreur) – Respirer (une expiration longue) – Recentrer (mot-clé et prochaine action).",
        "Geste-ancre de « remise à zéro » (toucher son poignet, rajuster son équipement) associé à la routine.",
        "Simulations d'erreurs et d'imprévus à l'entraînement pour automatiser la routine."
      ],
      routine: "Routine en 3 temps après chaque erreur, en moins de 10 secondes.",
      indicateur: "Nombre d'erreurs « en série » par match ou par séance (en baisse)."
    },
    imagerie: {
      but: "Développer des images mentales nettes, riches en sensations et contrôlables.",
      exercices: [
        "Imagerie sensorielle progressive : imaginer un objet familier, puis son lieu d'entraînement, puis un geste simple, en sollicitant vue, son, toucher et sensations musculaires.",
        "Alternance perspective interne (vu de ses yeux) et externe (vu comme une caméra).",
        "Script d'imagerie écrit avec le coach, enregistré en audio et écouté 3 fois par semaine."
      ],
      routine: "5 minutes d'imagerie guidée par jour, au calme, après une courte relaxation.",
      indicateur: "Note de netteté et de contrôle des images (0 à 10) après chaque séance."
    },
    pratique: {
      but: "Utiliser la répétition mentale pour accélérer l'apprentissage et se préparer à la compétition.",
      exercices: [
        "Répétition mentale avant chaque geste technique clé (5 répétitions imaginées en temps réel).",
        "Visualisation de la compétition complète la veille : arrivée, échauffement, départ, gestion des moments clés.",
        "Pratique mentale pendant les blessures ou les déplacements pour garder les automatismes."
      ],
      routine: "3 séances de 10 minutes par semaine, inscrites dans le planning comme une séance physique.",
      indicateur: "Nombre de séances de pratique mentale réalisées par semaine."
    },
    planification: {
      but: "Arriver en compétition avec un plan précis et des réponses prêtes aux imprévus.",
      exercices: [
        "Plan de compétition écrit : horaires, alimentation, échauffement, routine pré-départ, consignes clés.",
        "Plans « Si… alors… » : lister 5 imprévus possibles (retard, météo, mauvais départ, arbitrage) et la réponse prévue.",
        "Débriefing après chaque compétition : ce qui a fonctionné, ce qui est à ajuster dans le plan."
      ],
      routine: "Relire son plan de compétition la veille et le matin de l'épreuve.",
      indicateur: "Respect du plan (0 à 10) évalué lors du débriefing."
    }
  };

  // Couleurs et titre du PDF : une app hôte peut les remplacer (ex. OMSAT.theme.pdfTitre = "Mon cabinet").
  const theme = {
    radar: [79, 70, 229],        // profil du radar
    fonce: [30, 27, 75],         // en-tête du PDF, titres
    accent: [79, 70, 229],       // filets, puces, phases
    accentPale: [238, 242, 255], // fond des titres de phase
    clair: [199, 210, 254],      // sous-titres de l'en-tête
    pdfTitre: "OMSAT",
    pdfSousTitre: "Bilan des habiletés mentales & plan d'action"
  };

  return { familles, echelles, questions, libellesEchelle, niveaux, plans, theme };
})();
