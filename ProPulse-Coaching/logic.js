// Contenu métier : critères du bilan, méthodes du fascicule, profils et analyse.

const CRITERES = [
  { key: 'confiance', label: 'Confiance en soi', desc: 'Je crois en mes capacités.', icon: 'trophy' },
  { key: 'stress', label: 'Gestion du stress', desc: 'Je reste lucide sous pression.', icon: 'lotus' },
  { key: 'erreurs', label: 'Gestion des erreurs', desc: 'Je sais rapidement passer à autre chose.', icon: 'cycle' },
  { key: 'concentration', label: 'Concentration', desc: 'Je reste dans le point présent.', icon: 'target' },
  { key: 'frustration', label: 'Gestion de la frustration', desc: 'Je maîtrise mes réactions.', icon: 'zap' },
  { key: 'communication', label: 'Communication', desc: 'Je communique positivement avec mon partenaire.', icon: 'people' },
  { key: 'motivation', label: 'Motivation', desc: "Je conserve l'envie de progresser.", icon: 'chart' },
  { key: 'plaisir', label: 'Plaisir', desc: 'Je prends du plaisir même lorsque je perds.', icon: 'heart' },
];

const METHODES = {
  visualisation: {
    nom: 'Visualisation (imagerie mentale)', icon: 'eye', quand: 'Avant match',
    objectif: 'Préparer le cerveau à une situation sportive avant de la vivre réellement.',
    etapes: ["S'installer dans un endroit calme et confortable.", 'Imaginer le terrain, le contexte, les gestes et les sensations.', 'Visualiser une situation difficile : score serré, erreur ou adversaire qui accélère.', 'Se voir répondre avec maîtrise : respirer, communiquer, se replacer et jouer le point suivant.'],
    exemple: 'Se visualiser mené 4-5 dans le troisième set, retrouver son calme et jouer le point suivant avec engagement.',
    astuce: 'Utiliser les 5 sens (vue, son, sensations, émotions).', duree: '5 à 10 min',
  },
  respiration: {
    nom: 'Techniques de respiration', icon: 'wind', quand: 'Avant et pendant',
    objectif: "Réguler le niveau d'activation, diminuer les tensions et retrouver de la lucidité.",
    etapes: ['4-6 : inspirer 4 s, expirer 6 s, pendant 1 à 2 minutes.', 'Abdominale : une main sur le ventre, inspirer sans forcer, expirer lentement.', 'Carrée : inspirer 4 s, retenir 4, expirer 4, retenir 4 (si confortable).'],
    exemple: "Après un point frustrant : s'écarter, relâcher les épaules et faire deux ou trois expirations lentes avant de revenir au jeu.",
    astuce: "Respirer plus longuement à l'expiration. Arrêter si gêne ou vertiges.", duree: '1 à 3 min',
  },
  selftalk: {
    nom: 'Dialogue intérieur (self-talk)', icon: 'chat', quand: 'Pendant le match',
    objectif: 'Repérer les pensées automatiques et les remplacer par des consignes utiles, crédibles et orientées vers l’action.',
    etapes: ['Identifier les phrases qui apparaissent après une erreur ou dans les moments importants.', 'Distinguer les faits des jugements sur soi.', 'Construire des consignes courtes et réalistes.', 'Choisir quelques mots-clés : calme, engagé, présent.'],
    exemple: '« Je suis nul » devient « Je reste dans mon match ». « Je ne dois pas rater » devient « Je choisis et j’assume mon coup ».',
    astuce: 'Remplacer une pensée négative par une phrase utile, pas artificiellement positive.', duree: 'En continu',
  },
  ancrage: {
    nom: 'Ancrage et geste-repère', icon: 'anchor', quand: 'Pendant le match',
    objectif: 'Associer un geste simple à une intention ou un état mental travaillé à l’entraînement.',
    etapes: ['Choisir un geste discret : toucher le cordage, ajuster son bracelet, presser pouce et index.', 'Associer le geste à une respiration, un mot-clé et une sensation de calme ou d’engagement.', 'Répéter à l’entraînement, puis tester en situation réelle.'],
    exemple: 'Après un point : toucher brièvement le cordage, expirer et se dire « prochain point ».',
    astuce: 'Le geste est un signal appris, pas un bouton magique.', duree: 'Quelques secondes',
  },
  mindfulness: {
    nom: 'Pleine conscience (mindfulness)', icon: 'lotus', quand: 'Entraînement',
    objectif: 'Entraîner l’attention à revenir au moment présent et observer pensées et émotions sans jugement.',
    etapes: ['Porter attention à la respiration.', 'Remarquer les pensées et sensations sans chercher à les supprimer.', 'Quand l’attention s’éloigne, la ramener doucement.', 'En match, reconnaître la frustration puis revenir à une consigne utile.'],
    exemple: '« Je remarque ma frustration. Je la reconnais, je souffle et je reviens à mon placement. »',
    astuce: 'Ramener doucement son attention sur l’instant présent.', duree: '5 à 10 min',
  },
  objectifs: {
    nom: 'Fixation d’objectifs (SMART)', icon: 'target', quand: 'Entre les séances',
    objectif: 'Donner une direction et rendre les progrès observables : spécifique, mesurable, atteignable, pertinent, défini dans le temps.',
    etapes: ['Résultat : atteindre une finale.', 'Performance : améliorer la qualité de la première volée.', 'Processus : utiliser sa routine après une erreur.', 'Définir comment et quand le progrès sera observé.'],
    exemple: '« Pendant quatre semaines, j’utilise ma routine de recentrage après chaque erreur importante, à l’entraînement et en compétition. »',
    astuce: 'Privilégier un objectif de processus (ex. : routine), plus maîtrisable.', duree: 'Définir et suivre',
  },
  routine: {
    nom: 'Routine de performance', icon: 'list', quand: 'Avant et pendant',
    objectif: 'Créer une séquence stable et reproductible pour préparer l’attention et l’engagement.',
    etapes: ['Avant le match : trois respirations, visualiser deux situations positives, un objectif et un mot-clé.', 'Entre les points : accepter le point, relâcher, communiquer, choisir une intention tactique.', 'Tester à l’entraînement et ajuster pour qu’elle reste courte et naturelle.'],
    exemple: '« Je souffle, je regarde mon partenaire, je choisis une intention simple : jouer haut au centre. »',
    astuce: 'Une routine simple et reproductible.', duree: '1 à 2 min',
  },
  simulation: {
    nom: 'Simulation de pression', icon: 'zap', quand: 'Sur le terrain',
    objectif: 'S’entraîner à conserver des comportements utiles lorsque la pression augmente, de façon progressive.',
    etapes: ['Commencer par une situation légèrement inconfortable.', 'Exemples : démarrer à 0-40, jouer un tie-break, enchaîner 3 points après une erreur.', 'Augmenter progressivement la difficulté.', 'Débriefer émotions, pensées, décisions et comportements utiles.'],
    exemple: 'Jouer un tie-break avec pour seul objectif mental de garder une communication constructive, quel que soit le score.',
    astuce: 'Sortir de sa zone de confort, mais doser la pression.', duree: 'Selon exercice',
  },
  stop: {
    nom: 'Méthode STOP', icon: 'stop', quand: 'Pendant le match',
    objectif: 'Interrompre une réaction automatique, prendre du recul et choisir consciemment la suite.',
    etapes: ['S — Stop : marquer une pause, ne pas réagir immédiatement.', 'T — Take a breath : respirer et relâcher les tensions.', 'O — Observe : identifier émotion, pensée et situation.', 'P — Proceed : choisir la prochaine action utile.'],
    exemple: 'Après une faute directe : pause, souffler, reconnaître la frustration puis choisir une consigne pour le point suivant.',
    astuce: 'À utiliser surtout après une erreur ou une décision frustrante.', duree: 'Quelques secondes',
  },
  debriefing: {
    nom: 'Débriefing mental', icon: 'clip', quand: 'Après le match',
    objectif: 'Transformer les matchs et entraînements en apprentissages concrets, sans réduire l’analyse au résultat.',
    etapes: ['Qu’ai-je bien fait mentalement aujourd’hui ?', 'À quel moment ai-je perdu ma concentration ?', 'Comment ai-je réagi face aux erreurs ou à la pression ?', 'Quelle émotion a le plus influencé mon jeu ?', 'Quelle chose précise vais-je essayer la prochaine fois ?'],
    exemple: 'Le joueur remarque qu’il a mieux communiqué avec le mot-clé « équipe » et décide de le réutiliser.',
    astuce: 'Analyser aussi les réussites, pas seulement les erreurs.', duree: '5 à 10 min',
  },
};

// Chaque profil regroupe des critères du bilan ; l'ordre sert à départager les égalités.
const PROFILS = {
  stress: {
    crit: ['stress'], nom: 'Le joueur stressé en compétition', court: 'Stress en compétition',
    probleme: 'La pression fait monter l’activation : crispation, perte de lucidité et choix précipités dans les moments clés.',
    methodes: ['respiration', 'visualisation', 'routine'], routine: 'avant',
    objectif: 'Garder son calme dans les moments clés.',
    smart: 'Pendant 4 semaines, avant chaque match, je fais 2 min de respiration 4-6 puis je visualise 2 situations difficiles bien gérées.',
  },
  emotions: {
    crit: ['erreurs', 'frustration'], nom: 'Le joueur qui s’énerve après une erreur', court: 'Réactions après l’erreur',
    probleme: 'Les erreurs et les frustrations s’enchaînent : la réaction émotionnelle prend le dessus et le point suivant est déjà perdu.',
    methodes: ['stop', 'selftalk', 'ancrage'], routine: 'entre',
    objectif: 'Rester lucide après une erreur.',
    smart: 'Pendant 4 semaines, après chaque erreur importante, j’applique STOP + mon geste-repère avant le point suivant, à l’entraînement et en match.',
  },
  confiance: {
    crit: ['confiance'], nom: 'Le joueur qui doute', court: 'Manque de confiance',
    probleme: 'Le doute sur ses capacités freine l’engagement : jeu prudent, peur de rater, difficulté à assumer ses coups.',
    methodes: ['visualisation', 'objectifs', 'selftalk'], routine: 'avant',
    objectif: 'Reconstruire la confiance par des réussites observables.',
    smart: 'Pendant 4 semaines, après chaque séance, je note 3 choses réussies et je me fixe un objectif de processus pour la suivante.',
  },
  concentration: {
    crit: ['concentration'], nom: 'Le joueur qui se disperse', court: 'Perte de concentration',
    probleme: 'L’attention part vers le score, l’adversaire ou les pensées parasites : difficulté à rester dans le point présent.',
    methodes: ['mindfulness', 'ancrage', 'routine'], routine: 'entre',
    objectif: 'Rester dans le point présent du début à la fin.',
    smart: 'Pendant 4 semaines, je fais 5 min de pleine conscience 3 fois par semaine et j’utilise mon mot-clé « Présent » entre chaque point.',
  },
  communication: {
    crit: ['communication'], nom: 'Le joueur en difficulté avec son partenaire', court: 'Communication',
    probleme: 'La communication devient négative ou disparaît sous la pression : le binôme perd en cohésion et en confiance.',
    methodes: ['routine', 'selftalk', 'simulation'], routine: 'entre',
    objectif: 'Garder une communication constructive quel que soit le score.',
    smart: 'Pendant 4 semaines, entre chaque point, je regarde mon partenaire et je lui donne une consigne ou un encouragement court.',
  },
  envie: {
    crit: ['motivation', 'plaisir'], nom: 'Le joueur qui stagne', court: 'Motivation & plaisir',
    probleme: 'L’envie et le plaisir s’érodent : le résultat prend toute la place et la progression semble bloquée.',
    methodes: ['objectifs', 'debriefing', 'visualisation'], routine: 'apres',
    objectif: 'Retrouver de l’élan et franchir un nouveau cap.',
    smart: 'Pendant 4 semaines, je me fixe un objectif de processus par semaine et je fais un débriefing de 5 min après chaque match en commençant par ce qui a été réussi.',
  },
};

const PROFIL_SOLIDE = {
  nom: 'Le joueur solide', court: 'Profil solide',
  probleme: 'Les bases mentales sont bien installées. L’enjeu est de les consolider et de les rendre fiables dans les matchs à fort enjeu.',
  methodes: ['simulation', 'routine', 'debriefing'], routine: 'entre',
  objectif: 'Rendre ses points forts fiables sous forte pression.',
  smart: 'Pendant 4 semaines, j’intègre une simulation de pression par entraînement et je débriefe chaque match avec les 5 questions.',
};

const ROUTINES = {
  avant: { titre: 'Avant le match', icon: 'trophy', items: ['3 respirations lentes', 'Visualiser 2-3 situations positives', 'Se fixer un objectif', 'Mot-clé : « Présent »'] },
  entre: { titre: 'Entre deux points', icon: 'zap', items: ['Accepter le point', 'Se relâcher', 'Communiquer', 'Se préparer'] },
  apres: { titre: 'Après un match', icon: 'chart', items: ['Débriefing mental', 'Identifier 1 point positif', '1 axe d’amélioration', 'Plan d’action'] },
};

// ---------- Outils complémentaires (pratiques reconnues en préparation mentale) ----------
Object.assign(METHODES, {
  coherence: {
    nom: 'Cohérence cardiaque', icon: 'pulse', quand: 'Au quotidien',
    objectif: 'Stabiliser le système nerveux et faire baisser le stress de fond, pas seulement le jour du match.',
    etapes: ['Méthode 365 : 3 fois par jour, 6 respirations par minute, pendant 5 minutes.', 'Inspirer 5 secondes, expirer 5 secondes, sans forcer.', 'S’aider d’une application ou d’un guide visuel au début.', 'Caler les séances sur des moments fixes : réveil, avant l’entraînement, coucher.'],
    exemple: 'Jour de tournoi : 5 minutes au réveil, puis 5 minutes dans la voiture avant d’arriver au club.',
    astuce: 'La régularité compte plus que la durée : l’effet se construit en 2 à 3 semaines.', duree: '3 × 5 min / jour',
  },
  controle: {
    nom: 'Cercle de contrôle', icon: 'circles', quand: 'Avant match',
    objectif: 'Distinguer ce qui dépend de moi de ce qui n’en dépend pas, pour mettre son énergie au bon endroit.',
    etapes: ['Lister tout ce qui préoccupe avant un match.', 'Classer : contrôlable (préparation, attitude, routine, effort) ou non (arbitre, météo, adversaire, résultat).', 'Pour chaque élément contrôlable, définir une action concrète.', 'Pour le reste, choisir une phrase d’acceptation courte.'],
    exemple: '« Le vent, je ne le contrôle pas ; mon placement et ma marge de sécurité, oui. »',
    astuce: 'Y revenir chaque fois que le sportif dit « il faudrait que… ».', duree: '15 min puis rappels',
  },
  abc: {
    nom: 'Restructuration ABC', icon: 'brain', quand: 'En séance',
    objectif: 'Comprendre que l’émotion vient de l’interprétation plus que de l’événement, et assouplir les pensées rigides.',
    etapes: ['A — Activateur : décrire la situation de façon factuelle.', 'B — Croyance : noter la pensée automatique (« je dois gagner », « je suis nul »).', 'C — Conséquence : émotion et comportement qui ont suivi.', 'D — Discuter : est-ce vrai ? utile ? que dirais-je à un ami ?', 'E — Effet : formuler une pensée alternative réaliste.'],
    exemple: '« Je dois gagner sinon je suis nul » devient « Je veux gagner, et je reste un bon joueur même si je perds ce match ».',
    astuce: 'Travailler à froid, sur une situation récente et précise.', duree: '15 à 20 min',
  },
  jacobson: {
    nom: 'Relaxation progressive (Jacobson)', icon: 'body', quand: 'Veille de match',
    objectif: 'Apprendre à repérer puis relâcher les tensions musculaires liées au stress.',
    etapes: ['Contracter un groupe musculaire 5 secondes (mains, bras, épaules, visage, jambes).', 'Relâcher d’un coup et observer la différence 15 à 20 secondes.', 'Parcourir le corps des pieds à la tête.', 'Version express en match : contracter-relâcher épaules et mains entre deux points.'],
    exemple: 'Veille de compétition, au coucher : 10 minutes de relaxation progressive pour mieux s’endormir.',
    astuce: 'Très utile pour le sommeil des veilles de match.', duree: '10 à 15 min',
  },
  sensoriel: {
    nom: 'Recentrage 5-4-3-2-1', icon: 'eye', quand: 'Pendant le match',
    objectif: 'Sortir d’une spirale de pensées en revenant au présent par les sens.',
    etapes: ['Nommer 5 choses que je vois.', '4 choses que je ressens physiquement.', '3 sons que j’entends.', '2 odeurs et 1 goût, ou une longue expiration.'],
    exemple: 'Au changement de côté après un set perdu : version express 3-2-1 suivie d’une respiration 4-6.',
    astuce: 'Version complète à l’entraînement, version courte en match.', duree: '30 s à 2 min',
  },
  siAlors: {
    nom: 'Plans « Si… alors… »', icon: 'route', quand: 'Avant match',
    objectif: 'Anticiper les situations critiques et automatiser une réponse choisie à l’avance.',
    etapes: ['Lister 3 situations qui font décrocher (double faute, décision arbitrale, partenaire qui s’énerve).', 'Formuler : « Si [situation], alors [action précise] ».', 'Répéter mentalement, puis à l’entraînement.', 'Ajuster après chaque match.'],
    exemple: '« Si je fais une double faute, alors je souffle, je touche mon cordage et je choisis ma cible au prochain service. »',
    astuce: 'Une action simple et observable, pas une intention vague.', duree: '10 min de préparation',
  },
  attention: {
    nom: 'Focus attentionnel (Nideffer)', icon: 'focus', quand: 'Entraînement',
    objectif: 'Apprendre à ajuster sa focale (large ou étroite, interne ou externe) selon le moment du jeu.',
    etapes: ['Large-externe : lire le jeu, le placement adverse.', 'Étroit-externe : la balle, la cible.', 'Large-interne : analyser, choisir la tactique.', 'Étroit-interne : une sensation, un mot-clé, la respiration.', 'Repérer quelle focale le joueur perd, et à quel moment.'],
    exemple: 'Entre les points : large-interne (tactique). Au service : étroit-externe (la cible). Après l’erreur : étroit-interne (respiration).',
    astuce: 'Un mot-clé par focale pour basculer vite.', duree: 'À l’entraînement',
  },
  journal: {
    nom: 'Carnet de réussites', icon: 'book', quand: 'Après chaque séance',
    objectif: 'Construire une confiance fondée sur des preuves plutôt que sur des slogans.',
    etapes: ['Après chaque entraînement ou match, noter 3 réussites (techniques, mentales, comportementales).', 'Noter ce qui les a rendues possibles.', 'Relire le carnet avant les compétitions importantes.', 'En séance, s’en servir pour répondre au discours du doute.'],
    exemple: '« Bonne gestion du 5-5 : j’ai fait ma routine et j’ai joué au centre. »',
    astuce: 'Les petites réussites comptent : le cerveau retient ce qu’on répète.', duree: '3 min / jour',
  },
  valeurs: {
    nom: 'Valeurs & projet sportif', icon: 'star', quand: 'En séance',
    objectif: 'Reconnecter le sportif au sens de sa pratique pour nourrir une motivation durable.',
    etapes: ['Pourquoi as-tu commencé ce sport ? Qu’est-ce qui te fait vibrer ?', 'Choisir 3 valeurs importantes (plaisir, dépassement, partage, liberté…).', 'Traduire chaque valeur en comportement visible sur le terrain.', 'Construire un projet à 6-12 mois, découpé en étapes.'],
    exemple: 'Valeur « combativité » : « je cours sur chaque balle, même à 0-40 ».',
    astuce: 'Les valeurs guident même quand le résultat ne suit pas.', duree: 'Une séance dédiée',
  },
  binome: {
    nom: 'Contrat de binôme', icon: 'people', quand: 'Avant la saison',
    objectif: 'Installer une communication constructive et prévisible entre partenaires.',
    etapes: ['Dire ce dont chacun a besoin après une erreur (silence, encouragement, consigne).', 'Choisir 2 ou 3 phrases et gestes codés (check, tape, mot-clé).', 'Règle des 3 secondes : on se parle après chaque point, même brièvement.', 'Débrief à deux après le match : 1 positif chacun, 1 piste commune.'],
    exemple: 'Après une faute : tape dans la main et « suivant », puis une consigne tactique en une phrase.',
    astuce: 'Parler de la solution, pas de l’erreur.', duree: 'Avant chaque saison ou tournoi',
  },
});

const EXTRAS = {
  stress: {
    plus: ['coherence', 'controle', 'jacobson'],
    questions: ['À quel moment précis du match sens-tu la pression monter ? Que se passe-t-il dans ton corps ?', 'Quelle est la pire chose qui pourrait arriver ? Et ensuite ?', 'Qu’est-ce qui dépend vraiment de toi dans ce match ?', 'Dans quel match as-tu déjà été calme sous pression ? Qu’avais-tu fait ?'],
    terrain: ['Jeux à score imposé (départ à 4-4 ou 30-40) avec routine respiratoire obligatoire.', 'Points « pression » : le point compte double, le joueur annonce sa cible avant.', 'Tie-break avec un petit enjeu pour s’habituer à l’activation.'],
  },
  emotions: {
    plus: ['siAlors', 'abc', 'sensoriel'],
    questions: ['Que te dis-tu juste après l’erreur ?', 'Qu’attends-tu de toi sur ce type de balle ? Est-ce réaliste ?', 'Combien de points perds-tu en moyenne après une erreur ?', 'Si ton meilleur ami faisait cette faute, que lui dirais-tu ?'],
    terrain: ['Après chaque faute directe à l’entraînement : STOP et geste-repère obligatoires avant de rejouer.', 'Exercice « point d’après » : on compte les points gagnés juste après une faute.', 'Le coach annonce volontairement une balle faute discutable pour travailler la réaction.'],
  },
  confiance: {
    plus: ['journal', 'abc', 'valeurs'],
    questions: ['Sur quoi repose ta confiance aujourd’hui : le résultat ou ta préparation ?', 'Quelles preuves as-tu de tes capacités ?', 'Que ferais-tu différemment si tu étais sûr(e) de toi ?', 'Comment joues-tu dans tes meilleurs jours ?'],
    terrain: ['Fin de séance en « zone de réussite » : exercices calibrés pour enchaîner les réussites.', 'Le joueur annonce son coup avant de le jouer, puis l’assume quoi qu’il arrive.', 'Noter 3 réussites dans le carnet après chaque entraînement.'],
  },
  concentration: {
    plus: ['attention', 'sensoriel', 'coherence'],
    questions: ['À quoi penses-tu quand tu perds le fil ?', 'Combien de temps arrives-tu à rester concentré(e) sans décrocher ?', 'Qu’est-ce qui t’attire hors du point : score, public, adversaire, fatigue ?', 'Quel mot te ramène instantanément dans le jeu ?'],
    terrain: ['Exercices avec une seule consigne attentionnelle (ex. : regarder la marque de la balle).', 'Distracteurs volontaires pendant les échanges (bruit, annonces du coach).', 'Séries longues : le joueur dit son mot-clé à voix haute entre chaque point.'],
  },
  communication: {
    plus: ['binome', 'siAlors', 'debriefing'],
    questions: ['De quoi as-tu besoin de la part de ton partenaire après une erreur ?', 'Que remarques-tu dans ta communication quand le score se resserre ?', 'Quel est le rôle de chacun dans votre équipe ?', 'Qu’est-ce qui rend votre binôme fort quand ça marche ?'],
    terrain: ['Points où un seul joueur donne les consignes, puis on inverse les rôles.', 'Tie-break avec un seul objectif : un échange positif après chaque point.', 'Débrief croisé de 5 minutes à deux après chaque match d’entraînement.'],
  },
  envie: {
    plus: ['valeurs', 'journal', 'controle'],
    questions: ['Qu’est-ce qui te faisait vibrer quand tu as commencé ?', 'Qu’est-ce qui a changé depuis ?', 'Si le résultat ne comptait pas, comment aimerais-tu jouer ?', 'Quel petit défi excitant pourrais-tu te lancer ce mois-ci ?'],
    terrain: ['Varier les formats : jeux ludiques, défis, nouveaux partenaires.', 'Un objectif de processus par semaine, célébré quand il est atteint.', 'Une séance « plaisir » par semaine, sans enjeu de performance.'],
  },
};
Object.entries(EXTRAS).forEach(([k, v]) => Object.assign(PROFILS[k], v));
Object.assign(PROFIL_SOLIDE, {
  plus: ['attention', 'siAlors', 'valeurs'],
  questions: ['Qu’est-ce qui te permettrait de franchir encore un cap ?', 'Dans quelles situations, même rares, es-tu encore déstabilisé(e) ?', 'Comment garder ce niveau sur toute une saison ?'],
  terrain: ['Simulations de pression à fort enjeu (finale simulée, public).', 'Matchs contre des joueurs plus forts avec un objectif mental précis.', 'Débrief vidéo des moments clés.'],
});

const ALERTES = [
  'Tristesse, perte d’intérêt ou fatigue persistantes depuis plus de deux semaines.',
  'Troubles du sommeil durables, ruminations envahissantes.',
  'Anxiété qui déborde du sport (études, travail, vie perso), crises d’angoisse.',
  'Comportements alimentaires inquiétants, variation de poids rapide.',
  'Signes de surentraînement ou d’épuisement (burn-out sportif).',
  'Consommation de substances, automutilation, propos sur la mort : orientation immédiate.',
  'Harcèlement, violence ou abus rapportés : protéger et orienter sans attendre.',
];
const BONNES_PRATIQUES = [
  'Poser le cadre dès la première séance : objectifs, fréquence, confidentialité, durée de l’accompagnement.',
  'Sportif mineur : accord des parents, et échanges avec l’entraîneur seulement avec l’accord du jeune.',
  'Proposer, observer, ajuster : un outil n’est jamais imposé.',
  'Peu d’outils à la fois, bien maîtrisés plutôt que nombreux.',
  'Suivre des comportements observables, sans promettre de résultat sportif.',
  'Garder une trace de chaque séance et refaire un bilan toutes les 4 à 6 semaines.',
];

const ANAMNESE = [
  { titre: 'Parcours sportif', icon: 'trophy', q: [
    { k: 'parcours', l: 'Parcours (débuts, clubs, meilleurs résultats)' },
    { k: 'entrainement', l: 'Entraînement actuel (fréquence, entraîneur, partenaire habituel)' },
    { k: 'calendrier', l: 'Prochaines compétitions importantes' },
  ] },
  { titre: 'La demande', icon: 'target', q: [
    { k: 'demande', l: 'Pourquoi consulter maintenant ? Quelle est la demande ?' },
    { k: 'reussite', l: 'Qu’est-ce qui serait différent si l’accompagnement réussissait ?' },
    { k: 'objectifs', l: 'Objectifs sportifs de la saison' },
  ] },
  { titre: 'Fonctionnement en match', icon: 'brain', q: [
    { k: 'meilleur', l: 'Dans quelles situations se sent-il/elle au meilleur de son jeu ?' },
    { k: 'destabilise', l: 'Situations qui le/la déstabilisent' },
    { k: 'erreur', l: 'Réaction habituelle après une erreur' },
    { k: 'preparation', l: 'Préparation actuelle avant les matchs (routines, superstitions)' },
  ] },
  { titre: 'Hygiène de vie', icon: 'heart', q: [
    { k: 'sommeil', l: 'Sommeil, récupération, alimentation' },
    { k: 'blessures', l: 'Blessures passées ou actuelles' },
    { k: 'equilibre', l: 'Équilibre entre sport, études ou travail et vie perso' },
  ] },
  { titre: 'Ressources et cadre', icon: 'people', q: [
    { k: 'ressources', l: 'Points forts reconnus, soutiens (famille, coach, amis)' },
    { k: 'experience', l: 'Expériences passées de préparation mentale' },
    { k: 'cadre', l: 'Cadre convenu (fréquence, durée, accord parental si mineur)' },
  ] },
];

// Trame d'entretien : chaque rubrique est suivie de questions types (« ? ») ; les réponses s'écrivent dessous.
const TRAME = [
  ['Météo du jour (énergie, humeur, sommeil)', ['Sur 10, comment te sens-tu aujourd’hui ? Et ton sommeil cette semaine ?', 'Qu’est-ce qui occupe ton esprit en ce moment, dans le sport ou en dehors ?']],
  ['Retour depuis la dernière séance (exercices, matchs)', ['Qu’as-tu pu mettre en place ? Qu’est-ce qui a marché, qu’est-ce qui a coincé ?', 'Raconte-moi ton dernier match : un moment où tu étais bien, un moment où tu as décroché.']],
  ['Identifier la difficulté', ['Raconte-moi précisément la dernière fois où ça s’est mal passé. Que s’est-il passé juste avant ?', 'Qu’est-ce que tu t’es dit à ce moment-là ? Qu’as-tu ressenti dans ton corps ?', 'Qu’as-tu fait ensuite ? Combien de temps ça a duré ?', 'Est-ce que ça arrive aussi à l’entraînement, ou seulement en match ? Contre qui, à quel score ?', 'Sur 10, à quel point ça te gêne ? Si ça disparaissait demain, qu’est-ce qui changerait ?']],
  ['Repérer la piste (une question par domaine)', ['Stress : à quel moment sens-tu la pression monter, et comment ton corps réagit-il ?', 'Erreurs et frustration : que se passe-t-il dans ta tête juste après une faute ?', 'Confiance : sur quoi repose ta confiance, ton résultat ou ta préparation ?', 'Concentration : qu’est-ce qui te fait perdre le fil (score, public, adversaire, fatigue) ?', 'Communication : comment ça se passe avec ton partenaire, ton coach ou ton équipe quand c’est difficile ?', 'Motivation et plaisir : qu’est-ce qui te fait encore vibrer ? Qu’est-ce qui a changé ?']],
  ['Ressources', ['Raconte-moi un match où tu étais à ton meilleur niveau. Qu’avais-tu fait différemment ?', 'Sur qui ou sur quoi peux-tu t’appuyer ?']],
  ['Thème travaillé aujourd’hui', []],
  ['Outil pratiqué et ressenti', ['Sur 10, à quel point cet outil t’aide ? Où et quand vas-tu l’utiliser ?']],
  ['Ce que je retiens comme coach', []],
];
// questionsCiblees : questions du profil issu du dernier bilan, ajoutées après « Repérer la piste ».
function trameTexte(questionsCiblees = [], profilNom = '') {
  const rub = TRAME.slice();
  if (questionsCiblees.length) rub.splice(4, 0, [`Questions ciblées (profil ${profilNom})`, questionsCiblees]);
  return rub.map(([t, qs]) => `${t} :\n${qs.map((q) => `  ? ${q}\n`).join('')}\n`).join('\n');
}

// Moments d'utilisation, pour filtrer la boîte à outils.
const MOMENTS = { avant: 'Avant le match', pendant: 'Pendant le match', apres: 'Après le match', entrainement: 'Entraînement & quotidien' };
const MOMENT_DE = {
  visualisation: ['avant', 'entrainement'], respiration: ['avant', 'pendant'], selftalk: ['pendant'], ancrage: ['pendant'],
  mindfulness: ['entrainement', 'pendant'], objectifs: ['apres', 'entrainement'], routine: ['avant', 'pendant'],
  simulation: ['entrainement'], stop: ['pendant'], debriefing: ['apres'],
  coherence: ['avant', 'entrainement'], controle: ['avant'], abc: ['apres', 'entrainement'], jacobson: ['avant', 'entrainement'],
  sensoriel: ['pendant'], siAlors: ['avant', 'pendant'], attention: ['entrainement', 'pendant'], journal: ['apres'],
  valeurs: ['entrainement'], binome: ['avant', 'pendant', 'apres'],
};
Object.entries(MOMENT_DE).forEach(([k, m]) => (METHODES[k].moments = m));

// Ordre de la boîte à outils : les plus utilisées en préparation mentale d'abord
// (les 4 grands classiques : objectifs, imagerie, discours interne, relaxation/respiration).
const ORDRE_USAGE = ['objectifs', 'visualisation', 'selftalk', 'respiration', 'routine', 'ancrage',
  'coherence', 'jacobson', 'activation', 'planCompet', 'debriefing', 'reconcentration', 'attention', 'pointsAttention',
  'mindfulness', 'scanCorporel', 'simulation', 'stop', 'colere', 'controle', 'coping', 'confianceSoi', 'siAlors', 'abc',
  'journal', 'motivations', 'profilPerf', 'bilanSportif', 'facteursStress', 'nonJugement', 'sensoriel', 'conscienceCorps',
  'flow', 'depassement', 'blessure', 'douleur', 'regardAutres', 'valeurs', 'reverie', 'binome'];
const TRES_UTILISEES = 6;

// Fiches complètes (dépliables) pour les outils clés.
METHODES.visualisation.detail = [
  { titre: 'Pourquoi ça marche', items: [
    'Imaginer un geste active en grande partie les mêmes zones du cerveau que le réaliser : on « répète » sans fatigue physique ni risque de blessure.',
    'L’imagerie renforce le schéma moteur, prépare aux situations à enjeu et donne au corps un « déjà-vu » le jour J.',
    'C’est une compétence : elle s’améliore avec la pratique. Les premières séances sont souvent floues, c’est normal.' ] },
  { titre: 'Les 5 usages', items: [
    'Apprendre ou corriger un geste technique (service, swing, départ, enchaînement).',
    'Préparer une compétition : reconnaissance mentale du lieu, du déroulé, de l’échauffement aux premières minutes.',
    'Gérer le stress : se voir dans la situation redoutée et y répondre avec calme (imagerie d’adversité).',
    'Nourrir la confiance : revivre ses meilleures performances, le « film des réussites ».',
    'Garder le lien avec son sport pendant une blessure ou une coupure.' ] },
  { titre: 'Deux points de vue', items: [
    'Interne (à la 1re personne, à travers ses propres yeux) : idéal pour les sensations, le timing et le ressenti du geste.',
    'Externe (comme une vidéo de soi) : utile pour vérifier la posture, le placement ou une forme technique.',
    'Laisser le sportif utiliser celui qui lui vient le plus facilement, puis travailler l’autre si besoin.' ] },
  { titre: 'Rendre l’image la plus réelle possible (méthode PETTLEP)', items: [
    'Physique : même tenue, raquette ou ballon en main, position du sport (debout, en garde).',
    'Environnement : imaginer le vrai lieu ; regarder des photos ou vidéos du site avant.',
    'Tâche : visualiser exactement ce qu’il fait à son niveau, pas le geste d’un champion.',
    'Timing : à vitesse réelle (le ralenti seulement pour décortiquer un détail).',
    'Apprentissage : faire évoluer le scénario au fil des progrès.',
    'Émotion : inclure la tension, l’envie, le public, le cœur qui bat.',
    'Perspective : choisir interne ou externe selon l’objectif.' ] },
  { titre: 'Déroulé d’une séance (10 min)', items: [
    '1. Se poser : 1 à 2 min de respiration 4-6, yeux fermés ou regard fixe.',
    '2. Définir le scénario à l’avance, idéalement par écrit : lieu, moment du match, score, action.',
    '3. Entrer dans la scène avec tous les sens : ce qu’il voit, entend, sent dans ses muscles, ressent.',
    '4. Jouer l’action à vitesse réelle, 3 à 5 fois.',
    '5. Ajouter une difficulté (erreur, score serré, fatigue) et se voir y répondre : respiration, mot-clé, action suivante.',
    '6. Toujours finir sur une réussite, puis rouvrir les yeux doucement.',
    '7. Noter la netteté (sur 10) et le contrôle de l’image (sur 10) pour suivre les progrès.' ] },
  { titre: 'Progression sur 4 semaines', items: [
    'Semaine 1 : vivacité. Imaginer un objet familier (sa raquette, son sac), puis son terrain habituel, dans les moindres détails.',
    'Semaine 2 : un geste simple, ressenti de l’intérieur, à vitesse réelle.',
    'Semaine 3 : une séquence de jeu complète (point, action, enchaînement).',
    'Semaine 4 : un scénario de compétition avec adversité, puis la veille et le matin d’un vrai match.',
    'Rythme conseillé : 5 à 10 min, 3 à 5 fois par semaine ; plus court mais plus fréquent vaut mieux que long et rare.' ] },
  { titre: 'Erreurs fréquentes', items: [
    'Visualiser seulement le résultat (la victoire, la médaille) : travailler surtout le processus, les gestes et les réactions.',
    'Se voir échouer et rester sur l’échec : « rembobiner » et rejouer la scène jusqu’à la réussite.',
    'Des séances trop longues : l’attention baisse et l’image se brouille.',
    'Se forcer quand l’image ne vient pas : revenir à un scénario plus simple.',
    'Ne pratiquer que la veille du match : l’imagerie s’entraîne comme un geste.' ] },
  { titre: 'Questions de coach', items: [
    'Qu’as-tu vu ? Entendu ? Ressenti dans ton corps ?',
    'Étais-tu dans tes yeux ou te voyais-tu de l’extérieur ?',
    'L’image allait-elle à la bonne vitesse ? Arrivais-tu à la diriger ?',
    'Quel moment de la scène était le plus difficile à imaginer ?' ] },
  { titre: 'Précautions', items: [
    'Si l’exercice fait monter l’angoisse, arrêter, revenir à la respiration et choisir un scénario plus rassurant.',
    'Ne pas faire revivre un événement traumatisant (grave blessure, accident) : orienter vers un professionnel de santé.' ] },
];

METHODES.ancrage.detail = [
  { titre: 'Le principe', items: [
    'L’ancrage associe un état intérieur (calme, confiance, énergie, concentration) à un signal précis : un geste, un mot, une image.',
    'À force de répétition, le signal suffit à rappeler cet état, comme une chanson qui fait revivre un souvenir.',
    'Plus l’état est intense au moment de l’association et plus on répète, plus l’ancre est solide.' ] },
  { titre: 'Les 3 types d’ancres', items: [
    'Gestuelle (la plus utilisée) : presser pouce et index, toucher le cordage, serrer le poing, taper sa cuisse.',
    'Visuelle : fixer un point précis (le logo de la raquette, une marque au sol, le cercle central).',
    'Auditive : un mot-clé dit intérieurement (« calme », « go », « ici »), une phrase, une musique avant l’échauffement.',
    'Combiner les trois rend l’ancre plus forte : geste + mot + respiration.' ] },
  { titre: 'Choisir une bonne ancre', items: [
    'Unique : un geste que l’on ne fait pas au quotidien, sinon il s’use.',
    'Discrète et autorisée par le règlement du sport.',
    'Reproductible exactement à l’identique, même sous tension.',
    'Rapide : 2 à 5 secondes, compatible avec le temps entre deux actions.',
    'Une ancre par état : une pour le calme, une autre pour l’énergie si besoin.' ] },
  { titre: 'Installer l’ancre pas à pas (15 min, au calme)', items: [
    '1. Choisir l’état recherché : « De quoi as-tu besoin dans ces moments-là ? »',
    '2. Retrouver un souvenir réel où cet état était très fort (un match, un entraînement, un moment de vie).',
    '3. Le revivre au présent, à la 1re personne, avec tous les sens : où es-tu, que vois-tu, qu’entends-tu, que ressens-tu ?',
    '4. Faire monter l’intensité ; juste avant le sommet, faire le geste et le maintenir 5 à 10 secondes.',
    '5. Relâcher le geste avant que l’intensité redescende.',
    '6. Casser l’état : ouvrir les yeux, bouger, parler d’autre chose.',
    '7. Recommencer 3 à 5 fois, avec le même souvenir ou d’autres souvenirs du même état (on « empile »).',
    '8. Tester : faire seulement le geste et observer si l’état revient. Note sur 10.' ] },
  { titre: 'Du cabinet au terrain', items: [
    'Semaine 1 : recharger l’ancre chaque jour, 3 à 5 répétitions de 2 minutes.',
    'Semaine 2 : l’utiliser à l’entraînement, dans des situations faciles.',
    'Semaine 3 : l’utiliser dans des exercices sous pression (score imposé, défis, simulation de match).',
    'Ensuite : l’intégrer à la routine entre deux actions et la recharger régulièrement après de bonnes performances.' ] },
  { titre: 'Erreurs fréquentes', items: [
    'Ancrer un état faible ou un souvenir flou : l’ancre ne déclenche rien.',
    'Faire le geste trop tard, quand l’émotion redescend.',
    'Choisir un geste banal (se toucher le visage, réajuster sa casquette sans y penser).',
    'Utiliser l’ancre en pleine crise de colère ou de panique : elle risque de s’associer à l’état négatif. D’abord respirer, puis l’ancre.',
    'Ne jamais la recharger : une ancre s’entretient.' ] },
  { titre: 'Variante : l’ancre de reset après une erreur', items: [
    'Un geste qui « efface » l’erreur : essuyer ses cordes, retirer une poussière de l’épaule, jeter symboliquement l’erreur.',
    'Suivi d’une expiration longue et d’un mot tourné vers la suite : « suivant », « prochain point ».',
    'S’installe de la même façon et se combine avec la routine entre deux actions.' ] },
  { titre: 'Questions de coach', items: [
    'Dans quel moment de ta carrière t’es-tu senti(e) exactement comme tu voudrais être ?',
    'Sur 10, quelle intensité ressens-tu maintenant ?',
    'Quand tu fais le geste seul, que se passe-t-il ?',
    'Dans quelles situations de match vas-tu l’utiliser ?' ] },
];

// ---------- Exemples concrets par famille de sports ----------
const FAMILLES = {
  raquette: ['padel', 'tennis', 'squash', 'badminton', 'tennis de table', 'ping-pong', 'pickleball'],
  collectif: ['football', 'basketball', 'volley-ball', 'volley', 'hockey', 'rugby', 'handball', 'water-polo', 'baseball', 'futsal', 'beach-volley'],
  golf: ['golf'],
  endurance: ['course à pied', 'natation', 'cyclisme', 'triathlon', 'trail', 'marathon', 'aviron', 'ski de fond', 'vtt', 'running'],
  equitation: ['équitation', 'equitation', 'jumping', 'dressage', 'cso'],
  combat: ['arts martiaux', 'boxe', 'judo', 'karaté', 'karate', 'taekwondo', 'lutte', 'mma', 'escrime', 'kickboxing', 'jiu-jitsu'],
};
// Sports du patient regroupés par famille : [{ fam, sports: ['padel', 'tennis'] }]
function famillesDe(sportTxt) {
  const out = [];
  (sportTxt || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).forEach((s) => {
    const fam = Object.keys(FAMILLES).find((f) => FAMILLES[f].includes(s));
    if (!fam) return;
    const e = out.find((x) => x.fam === fam);
    if (e) e.sports.push(s); else out.push({ fam, sports: [s] });
  });
  return out;
}

const EX_SPORT = {
  visualisation: {
    raquette: 'Se visualiser mené 4-5 au troisième set : respirer, se replacer et jouer le point suivant avec engagement.',
    collectif: 'Revivre mentalement les 10 dernières minutes d’un match serré : demander le ballon, gagner ses duels, rester dans le plan de jeu.',
    golf: 'Avant le départ, visualiser les 3 premiers trous coup par coup : la cible, la trajectoire, la sensation du swing.',
    endurance: 'Visualiser le passage le plus dur (le 30e km, la dernière côte, la dernière longueur) et se voir garder son allure.',
    equitation: 'Après la reconnaissance, monter le parcours les yeux fermés : abords, foulées, tournants et réception de chaque obstacle.',
    combat: 'Visualiser le combat round par round : la garde, les déplacements, la réaction calme après avoir encaissé.',
  },
  respiration: {
    raquette: 'Après un point frustrant : se tourner vers le fond du terrain, relâcher les épaules, deux ou trois expirations longues.',
    collectif: 'Avant un penalty, un lancer franc ou un service : une inspiration par le nez, une longue expiration, puis l’action.',
    golf: 'Avant chaque putt : une respiration 4-6 en lisant le green, puis la routine habituelle.',
    endurance: 'Sur la ligne de départ : 1 minute de respiration 4-6 pour faire redescendre le cœur et ne pas partir trop vite.',
    equitation: 'Au paddock et à l’entrée en piste : expirer longuement. Le cheval ressent la tension du cavalier.',
    combat: 'Dans le coin entre deux rounds : trois expirations longues, épaules basses, puis écouter le coach.',
  },
  selftalk: {
    raquette: '« Je suis nul » devient « balle haute au centre, je reste dans mon match ».',
    collectif: '« On va perdre » devient « prochaine action, je fais mon job ».',
    golf: '« Surtout pas dans l’eau » devient « je vise le côté droit du green ».',
    endurance: '« Je n’en peux plus » devient « relâché, foulée courte, jusqu’au prochain ravito ».',
    equitation: '« Il va refuser » devient « j’avance, les jambes, le regard après l’obstacle ».',
    combat: '« Il est trop fort » devient « garde haute, je bouge, j’applique mon plan ».',
  },
  ancrage: {
    raquette: 'Entre deux points : toucher le cordage ou réajuster son grip, expirer, « prochain point ».',
    collectif: 'Au replacement : remonter ses chaussettes ou taper dans les mains, avec le mot-clé « focus ».',
    golf: 'Avant chaque coup : resserrer le velcro du gant et se dire « ma cible ».',
    endurance: 'À chaque kilomètre ou chaque virage : presser pouce et index, avec le mot « rythme ».',
    equitation: 'Avant d’entrer en piste : caresser l’encolure et se dire « ensemble ».',
    combat: 'Avant chaque reprise : toucher ses gants, avec « calme et précis ».',
  },
  mindfulness: {
    raquette: 'Au changement de côté : 3 respirations en observant ses sensations, sans juger le score.',
    collectif: 'Sur le banc après une sortie : remarquer la frustration, la laisser passer, revenir au match en observant le jeu.',
    golf: 'Entre deux coups : marcher en portant l’attention sur ses pas et le paysage plutôt que sur la carte de score.',
    endurance: '5 minutes d’un footing : attention sur le souffle et les appuis, revenir doucement quand l’esprit s’échappe.',
    equitation: 'À la détente : sentir le contact des rênes et le rythme du cheval, revenir dès que l’esprit part sur le classement.',
    combat: 'À l’échauffement : scanner son corps (appuis, épaules, mâchoire) et relâcher ce qui est crispé.',
  },
  objectifs: {
    raquette: '« Pendant 4 semaines, je fais ma routine de recentrage après chaque faute directe, à l’entraînement et en tournoi. »',
    collectif: '« Sur les 5 prochains matchs, j’encourage un coéquipier après chaque erreur collective. »',
    golf: '« Ce mois-ci, je fais ma routine complète avant 100 % de mes putts, quel que soit le score. »',
    endurance: '« Sur les 6 prochaines sorties longues, je tiens mon allure cible les 10 premiers kilomètres. »',
    equitation: '« Sur les 4 prochains concours, je respire et je regarde l’obstacle suivant à chaque réception. »',
    combat: '« Pendant 4 semaines, je garde la garde haute jusqu’à la fin de chaque round d’opposition. »',
  },
  routine: {
    raquette: '« Je souffle, je regarde mon partenaire, je choisis une intention simple : jouer haut au centre. »',
    collectif: 'Avant chaque coup de pied arrêté ou lancer : regarder la cible, une respiration, un mot-clé, puis exécuter.',
    golf: 'Pré-shot : derrière la balle, choisir la cible, deux swings d’essai, une respiration, frapper en moins de 30 secondes.',
    endurance: 'Avant le départ : même échauffement à chaque course, 3 respirations, rappel de l’allure et du mot-clé.',
    equitation: 'Avant d’entrer en piste : vérifier le matériel, visualiser le parcours, respirer, saluer le jury.',
    combat: 'Avant de monter sur le tapis ou le ring : même échauffement, 3 respirations, toucher de gants, mot-clé.',
  },
  simulation: {
    raquette: 'Jouer un tie-break en démarrant à 0-40 ou mené 4-6, avec un seul objectif mental : la communication.',
    collectif: 'Fin de match simulée : 5 minutes à jouer, mené d’un but ou de 3 points, en infériorité numérique.',
    golf: 'Putting : rentrer 10 putts d’affilée à 1 mètre, on recommence à zéro au premier raté.',
    endurance: 'Fractionné à l’allure de course en fin de séance, quand la fatigue est déjà là.',
    equitation: 'Parcours inconnu reconnu en 5 minutes seulement, monté devant d’autres cavaliers.',
    combat: 'Commencer un round d’opposition « mené aux points » face à un partenaire plus lourd.',
  },
  stop: {
    raquette: 'Après une double faute : pause, souffler, reconnaître la frustration, choisir la cible du prochain service.',
    collectif: 'Après une décision arbitrale contestée : stop, respirer, observer, repartir au placement sans discuter.',
    golf: 'Après un mauvais coup : 10 pas pour évacuer, puis STOP avant de préparer le coup suivant.',
    endurance: 'Quand l’envie d’abandonner arrive : stop, respirer, observer les sensations réelles, choisir le prochain repère.',
    equitation: 'Après une barre ou un refus : stop, expirer, observer le cheval, choisir l’abord suivant.',
    combat: 'Après un coup encaissé : stop, respirer, observer l’adversaire, appliquer la consigne du coin.',
  },
  debriefing: {
    raquette: 'Le joueur remarque qu’il a mieux communiqué avec le mot-clé « équipe » et décide de le réutiliser.',
    collectif: 'Après le match : 1 action réussie, 1 moment de décrochage, 1 consigne pour le prochain match, sans parler du score.',
    golf: 'Après la partie : noter les 3 coups dont on est fier et le trou où la concentration a lâché.',
    endurance: 'Après la course : comparer le plan d’allure et la réalité, noter le moment le plus dur et ce qui a aidé.',
    equitation: 'Revoir la vidéo du parcours : les abords réussis et le moment où la tension est montée.',
    combat: 'Après le combat : ce qui a marché tactiquement, le moment de perte de lucidité, l’ajustement pour la prochaine fois.',
  },
  coherence: {
    raquette: 'Jour de tournoi : 5 minutes au réveil, puis 5 minutes dans la voiture avant d’arriver au club.',
    collectif: '5 minutes dans le vestiaire, écouteurs sur les oreilles, avant la causerie d’avant-match.',
    golf: '5 minutes avant le practice, puis une version courte avant le départ du 1.',
    endurance: 'La veille de course au coucher, et le matin avant le petit-déjeuner.',
    equitation: '5 minutes au camion ou au van avant de préparer le cheval.',
    combat: '5 minutes après la pesée et 5 minutes avant l’échauffement.',
  },
  controle: {
    raquette: '« Le vent et le niveau adverse, je ne les contrôle pas ; ma marge de sécurité et mon placement, oui. »',
    collectif: '« L’arbitre et l’état du terrain, non ; mon pressing et ma communication, oui. »',
    golf: '« La vitesse des greens et le score des autres, non ; ma routine et le choix du club, oui. »',
    endurance: '« La chaleur et le dénivelé, non ; mon hydratation, mon allure et mon mental, oui. »',
    equitation: '« Le terrain et l’ordre de passage, non ; ma préparation, mon abord et mon regard, oui. »',
    combat: '« Le tirage et les juges, non ; mon plan, mon cardio et ma garde, oui. »',
  },
  abc: {
    raquette: 'Balle de match ratée. Pensée : « je craque toujours ». Alternative : « je sais me créer des balles de match ».',
    collectif: 'Remplaçant au coup d’envoi. Pensée : « le coach ne croit pas en moi ». Alternative : « je prépare mon entrée pour faire la différence ».',
    golf: 'Double bogey au 1. Pensée : « ma partie est fichue ». Alternative : « il reste 17 trous, je joue le prochain coup ».',
    endurance: '2 minutes de retard au 10e km. Pensée : « course ratée ». Alternative : « je cours ma course, je relance plus loin ».',
    equitation: 'Refus au premier obstacle. Pensée : « il ne m’écoute jamais ». Alternative : « mon abord était trop court, je corrige ».',
    combat: 'Premier round perdu. Pensée : « c’est fini ». Alternative : « j’ai vu son jeu, j’adapte mon plan ».',
  },
  jacobson: {
    raquette: 'Version express au changement de côté : serrer fort le grip 5 secondes, relâcher, puis les épaules.',
    collectif: 'La veille du match, au coucher : 10 minutes de relaxation progressive pour mieux dormir.',
    golf: 'Avant un coup important : serrer mains et épaules 5 secondes, relâcher, puis prendre son club.',
    endurance: 'La veille de course : séance complète au coucher pour faciliter l’endormissement.',
    equitation: 'Avant de monter : contracter puis relâcher épaules et mains. Le cheval sent les mains crispées.',
    combat: 'En attendant son combat : contracter puis relâcher jambes, épaules et mâchoire.',
  },
  sensoriel: {
    raquette: 'Au changement de côté après un set perdu : version express 3-2-1, puis une respiration 4-6.',
    collectif: 'Sur le banc ou lors d’un arrêt de jeu : 3 choses vues, 2 entendues, 1 sensation, puis retour au match.',
    golf: 'En marchant vers la balle : nommer 5 choses vues sur le parcours pour sortir du coup précédent.',
    endurance: 'Dans un moment difficile : 3 choses vues sur le parcours, 2 bruits, 1 sensation dans les jambes.',
    equitation: 'Au paddock, en attendant son tour : 5-4-3-2-1 pour ne pas ruminer le classement.',
    combat: 'En attendant l’appel : 5-4-3-2-1 pour revenir dans la salle plutôt que dans le résultat.',
  },
  siAlors: {
    raquette: '« Si je fais une double faute, alors je souffle, je touche mon cordage et je choisis ma cible au prochain service. »',
    collectif: '« Si je perds le ballon, alors je fais immédiatement mon repli défensif. »',
    golf: '« Si ma balle va dans l’obstacle, alors je m’accorde 10 pas d’agacement, puis je reprends ma routine. »',
    endurance: '« Si je me fais doubler, alors je garde mon allure et je pense à ma foulée. »',
    equitation: '« Si je fais tomber une barre, alors j’expire et je regarde l’obstacle suivant. »',
    combat: '« Si je prends un coup, alors je reprends de la distance et je relève la garde. »',
  },
  attention: {
    raquette: 'Entre les points : large-interne (tactique). Au service : étroit-externe (la cible). Après l’erreur : étroit-interne (respiration).',
    collectif: 'Avant de recevoir : large-externe (scanner le terrain). Au moment de frapper : étroit-externe (le ballon, la cible).',
    golf: 'En marchant : large (parcours, vent). À l’adresse : étroit-externe (un point juste derrière la balle).',
    endurance: 'Large-externe sur le parcours et les concurrents, puis étroit-interne sur la foulée et le souffle dans les moments durs.',
    equitation: 'Dans le tournant : large (le tracé). À l’abord : étroit-externe (le point de battue).',
    combat: 'Large-externe pour lire l’adversaire, étroit-externe sur ses épaules ou ses hanches au moment d’attaquer.',
  },
  journal: {
    raquette: '« Bonne gestion du 5-5 : j’ai fait ma routine et j’ai joué au centre. »',
    collectif: '« J’ai gagné 4 duels et j’ai encouragé le gardien après le but encaissé. »',
    golf: '« Routine respectée sur 15 trous sur 18, deux beaux sauvetages au 7 et au 12. »',
    endurance: '« Allure tenue jusqu’au 25e km, bonne gestion du ravitaillement. »',
    equitation: '« Abords réguliers sur tout le parcours, je suis resté calme après la barre au 6. »',
    combat: '« Garde haute jusqu’à la fin, et consigne du coin appliquée au 2e round. »',
  },
  valeurs: {
    raquette: 'Valeur « combativité » : « je cours sur chaque balle, même à 0-40 ».',
    collectif: 'Valeur « solidarité » : « je fais mon repli défensif pour l’équipe, même fatigué ».',
    golf: 'Valeur « exigence » : « je respecte ma routine sur chaque coup, même quand personne ne regarde ».',
    endurance: 'Valeur « persévérance » : « je finis la course, même quand l’objectif chrono est perdu ».',
    equitation: 'Valeur « respect du cheval » : « je monte pour notre complicité, pas seulement pour le classement ».',
    combat: 'Valeur « respect » : « je salue et je reste maître de mes émotions, quel que soit le résultat ».',
  },
  binome: {
    raquette: 'Après une faute : tape dans la main et « suivant », puis une consigne tactique en une phrase.',
    collectif: 'Avec son partenaire de ligne : un mot-code pour signaler un changement de marquage ou de placement.',
    golf: 'Avec son caddie ou partenaire de foursome : convenir de ce qu’on se dit (ou pas) après un mauvais coup.',
    endurance: 'Avec son lièvre ou son équipe de relais : convenir des signaux d’allure et des encouragements.',
    equitation: 'Avec son coach au bord de la piste : 2 ou 3 consignes codées, courtes et prévues à l’avance.',
    combat: 'Avec son coin : 3 consignes maximum entre les rounds, toujours dans le même ordre.',
  },
};

// ---------- Outils correspondant au programme d'entraînement d'A. Mette (thèmes du sommaire, textes rédigés par nos soins) ----------
// ref : page du livre « Préparation mentale du sportif » où le thème est traité.
Object.assign(METHODES, {
  scanCorporel: {
    nom: 'Scan corporel', icon: 'body', quand: 'Au quotidien', moments: ['entrainement', 'avant'], ref: 111,
    objectif: 'Apprendre à repérer ses tensions et ses sensations pour mieux les réguler avant et pendant l’effort.',
    etapes: ['S’allonger ou s’asseoir, yeux fermés, 3 respirations lentes.', 'Promener son attention des pieds jusqu’à la tête, zone par zone, environ 20 secondes par zone.', 'Pour chaque zone : observer (chaud, froid, tendu, relâché) sans chercher à changer.', 'Sur une zone tendue : expirer en imaginant que la tension s’en va.', 'Terminer par une sensation globale du corps, puis bouger doucement.'],
    exemple: 'La veille d’un match, un scan de 10 minutes au coucher pour relâcher les épaules et la mâchoire et faciliter l’endormissement.',
    astuce: 'Le but est d’observer, pas de réussir à se détendre : la détente vient souvent toute seule.', duree: '5 à 15 min',
  },
  conscienceCorps: {
    nom: 'Conscience du corps', icon: 'pulse', quand: 'Entraînement', moments: ['entrainement'], ref: 111,
    objectif: 'Ressentir son corps en mouvement pour ajuster son geste, son niveau d’énergie et détecter la fatigue plus tôt.',
    etapes: ['Pendant l’échauffement, choisir une sensation à observer : appuis, respiration, relâchement des épaules.', 'L’évaluer de 1 à 10 à plusieurs moments de la séance.', 'Associer la meilleure sensation à un mot (« léger », « ancré », « fluide »).', 'En match, utiliser ce mot pour retrouver la sensation.'],
    exemple: 'Noter sur 10 la légèreté de ses appuis au début, au milieu et à la fin de la séance, et chercher ce qui la fait remonter.',
    astuce: 'Une seule sensation à la fois, sinon l’attention se disperse.', duree: '10 min dans la séance',
  },
  reconcentration: {
    nom: 'Concentration et reconcentration', icon: 'focus', quand: 'Pendant le match', moments: ['entrainement', 'pendant'], ref: 113,
    objectif: 'Savoir rester dans l’action et revenir vite après une distraction : la reconcentration compte plus que la concentration parfaite.',
    etapes: ['Repérer ses distracteurs habituels : score, arbitre, public, pensées sur le résultat, fatigue.', 'Choisir un signal de retour : un geste, une respiration, un mot (« ici », « maintenant »).', 'Choisir le point d’attention utile tout de suite : la balle, la cible, le prochain geste.', 'À l’entraînement, s’exercer à décrocher volontairement puis revenir le plus vite possible.'],
    exemple: 'Après une décision arbitrale contestée : expiration, regard sur un point fixe, « ici », et attention sur le placement.',
    astuce: 'Mesurer le temps de retour : passer de 3 points perdus à 1 seul, c’est déjà un énorme progrès.', duree: 'Quelques secondes',
  },
  profilPerf: {
    nom: 'Figure de performance', icon: 'chart', quand: 'En séance', moments: ['entrainement'], ref: 114,
    objectif: 'Faire décrire au sportif, avec ses propres mots, ce qui compose sa meilleure performance, puis se situer.',
    etapes: ['Lister 6 à 10 qualités qui font sa meilleure performance (mentales, physiques, techniques, tactiques).', 'Noter pour chacune son niveau idéal et son niveau actuel, de 1 à 10.', 'Dessiner la figure (une étoile ou une cible) pour voir les écarts.', 'Choisir 1 ou 2 écarts à travailler en priorité, et refaire la figure dans 6 à 8 semaines.'],
    exemple: '« Engagement 8/10, calme 4/10, lecture du jeu 7/10 » : le calme devient la priorité du mois.',
    astuce: 'Ce sont ses mots à lui, pas ceux du coach : il s’engage beaucoup plus sur ce qu’il a nommé.', duree: '30 min',
  },
  motivations: {
    nom: 'Mes motivations sportives', icon: 'heart', quand: 'En séance', moments: ['entrainement'], ref: 120,
    objectif: 'Comprendre pourquoi il pratique, pour nourrir une motivation durable plutôt qu’une pression.',
    etapes: ['Lister tout ce qui le pousse à pratiquer.', 'Classer : pour le plaisir et le progrès (motivation interne) ou pour les autres, le classement, les récompenses (externe).', 'Repérer ce qui nourrit le plaisir et ce qui l’use.', 'Choisir une action concrète pour remettre du plaisir ou du sens dans la semaine.'],
    exemple: 'Un joueur réalise qu’il ne joue plus que pour son classement : on réintroduit un objectif de progrès technique et des matchs « pour le plaisir ».',
    astuce: 'Les motivations externes ne sont pas mauvaises, mais seules elles s’épuisent vite.', duree: '30 min',
  },
  bilanSportif: {
    nom: 'Bilan sportif (saison ou période)', icon: 'cal', quand: 'Fin de saison', moments: ['apres'], ref: 122,
    objectif: 'Prendre du recul sur une période complète pour repartir avec des objectifs clairs.',
    etapes: ['Revoir la période : résultats, meilleurs moments, moments difficiles.', 'Ce qui a marché (à garder), ce qui n’a pas marché (à changer), ce qui a manqué (à ajouter).', 'Noter ses progrès mentaux, pas seulement les résultats.', 'En tirer 3 priorités pour la période suivante.'],
    exemple: 'Bilan de fin de saison : « je garde ma routine d’avant-match, je change ma réaction après une défaite, j’ajoute de la récupération mentale ».',
    astuce: 'Commencer toujours par les réussites, même petites.', duree: '45 min',
  },
  planCompet: {
    nom: 'Préparer la compétition', icon: 'flag', quand: 'Avant la compétition', moments: ['avant'], ref: 163,
    objectif: 'Arriver le jour J avec un plan clair pour réduire l’incertitude, donc le stress.',
    etapes: ['J-7 à J-2 : objectifs de processus, reconnaissance du lieu (photos, vidéos, visualisation).', 'Veille : sac prêt, horaires, repas, coucher ; courte visualisation positive.', 'Jour J : planning heure par heure jusqu’à l’échauffement, routine d’avant-match.', 'Prévoir un plan B pour les imprévus (retard, météo, adversaire différent).', 'Après : débriefing à froid dans les 48 h.'],
    exemple: 'Planning du jour J affiché dans le vestiaire : réveil, repas, trajet, échauffement, routine, 3 mots-clés du match.',
    astuce: 'Tout ce qui peut être décidé avant ne doit plus occuper l’esprit le jour J.', duree: 'La semaine qui précède',
  },
  confianceSoi: {
    nom: 'Confiance et estime de soi', icon: 'trophy', quand: 'Au quotidien', moments: ['entrainement'], ref: 127,
    objectif: 'Construire une confiance qui repose sur des preuves et sur sa valeur personnelle, pas seulement sur le dernier résultat.',
    etapes: ['Distinguer : confiance (« je suis capable de… ») et estime de soi (« j’ai de la valeur, quel que soit le score »).', 'Lister 10 preuves concrètes de ses capacités (matchs, progrès, efforts).', 'Chaque soir, noter 3 choses réussies ou bien faites dans la journée.', 'Relire sa liste de preuves avant une compétition.'],
    exemple: 'Avant un match important : relire ses 10 preuves et ses 3 meilleurs souvenirs de match.',
    astuce: 'La confiance se nourrit de la préparation : « j’ai fait le travail » est une preuve solide.', duree: '5 min par jour',
  },
  regardAutres: {
    nom: 'Normalité et regard des autres', icon: 'people', quand: 'En séance', moments: ['entrainement', 'avant'], ref: 131,
    objectif: 'Réduire l’influence du regard des autres (public, parents, coach, réseaux) sur la performance.',
    etapes: ['Lister les personnes dont le regard pèse et ce qu’il imagine qu’elles pensent.', 'Vérifier : est-ce un fait ou une supposition ?', 'Rappeler que doute, stress et erreurs sont normaux chez tous les sportifs, champions compris.', 'Choisir sur quoi il veut être jugé : son engagement, son attitude, ses efforts.'],
    exemple: 'Un jeune joueur paralysé quand son père regarde : on définit ensemble ce qu’il veut montrer (« je me bats sur chaque balle ») plutôt que le score.',
    astuce: 'On ne contrôle pas ce que les autres pensent, seulement ce qu’on fait.', duree: '20 à 30 min',
  },
  nonJugement: {
    nom: 'Accepter sans se juger', icon: 'lotus', quand: 'Après une erreur', moments: ['apres', 'entrainement'], ref: 136,
    objectif: 'Remplacer l’autocritique dure par un regard lucide et bienveillant, qui permet de rebondir.',
    etapes: ['Repérer ses phrases de jugement (« je suis nul », « je n’y arriverai jamais »).', 'Les reformuler comme on parlerait à un coéquipier : factuel et encourageant.', 'Accueillir l’émotion (« c’est normal d’être déçu ») plutôt que la combattre.', 'Revenir à ce qu’il peut faire maintenant.'],
    exemple: '« Je suis nul au service » devient « mon service est irrégulier aujourd’hui, je ralentis mon lancer ».',
    astuce: 'Accepter ne veut pas dire se résigner : c’est le point de départ pour progresser.', duree: '1 min sur le terrain, 15 min en séance',
  },
  coping: {
    nom: 'Le coping (faire face)', icon: 'tools', quand: 'Avant et pendant', moments: ['avant', 'pendant'], ref: 139,
    objectif: 'Construire sa boîte de stratégies pour faire face au stress, selon que la situation est contrôlable ou non.',
    etapes: ['Lister ses situations stressantes.', 'Pour chacune : est-ce que je peux agir dessus ?', 'Si oui : stratégie centrée sur le problème (préparer, s’entraîner, demander de l’aide).', 'Si non : stratégie centrée sur l’émotion (respirer, relativiser, accepter, se recentrer).', 'Repérer ses stratégies qui ne marchent pas (éviter, ruminer, s’énerver) et les remplacer.'],
    exemple: 'Météo venteuse (non contrôlable) : accepter et adapter sa tactique. Mauvais départ (contrôlable) : retravailler sa routine de départ.',
    astuce: 'Il n’y a pas de bonne stratégie universelle : il faut la bonne pour la bonne situation.', duree: '30 min en séance',
  },
  facteursStress: {
    nom: 'Carte des facteurs de stress', icon: 'search', quand: 'En séance', moments: ['entrainement'], ref: 139,
    objectif: 'Identifier précisément ce qui déclenche son stress et son anxiété, en sport et en dehors.',
    etapes: ['Lister les sources de stress : enjeu, adversaire, regard des autres, blessure, école, travail, famille.', 'Noter l’intensité de chacune de 1 à 10.', 'Repérer les signaux d’alerte dans son corps et ses pensées.', 'Relier chaque source à un outil de la boîte à outils.'],
    exemple: 'Un joueur découvre que son stress du match vient surtout de sa fatigue liée aux examens : on ajuste la semaine avant de travailler sur le match.',
    astuce: 'Le stress du quotidien s’additionne à celui de la compétition : regarder la vie entière.', duree: '30 min',
  },
  blessure: {
    nom: 'Gestion de la blessure', icon: 'plus', quand: 'Pendant une blessure', moments: ['entrainement'], ref: 146,
    objectif: 'Traverser la blessure sans perdre confiance ni motivation, et préparer un retour serein.',
    etapes: ['Accueillir les émotions (colère, tristesse, peur) : elles sont normales.', 'Fixer des objectifs de rééducation courts et mesurables avec l’équipe médicale.', 'Garder le lien avec le sport : visualisation des gestes, présence auprès de l’équipe.', 'Préparer le retour : peur de se reblesser, reprise progressive, visualisation des premiers matchs.'],
    exemple: 'Pendant 6 semaines d’arrêt : 10 minutes de visualisation de ses gestes 3 fois par semaine et un objectif de rééducation par semaine.',
    astuce: 'Toujours en complément du suivi médical, jamais à sa place.', duree: 'Toute la durée de l’arrêt',
  },
  douleur: {
    nom: 'Gestion de la douleur', icon: 'body', quand: 'Pendant l’effort', moments: ['pendant', 'entrainement'], ref: 149,
    objectif: 'Mieux tolérer l’inconfort de l’effort intense en changeant son rapport à la sensation.',
    etapes: ['Distinguer la douleur d’effort (normale, qui passe) de la douleur de blessure (signal d’arrêt).', 'Observer la sensation sans dramatiser : où, quelle intensité, comment elle évolue.', 'Utiliser respiration, mot-clé et découpage de l’effort (« jusqu’au prochain repère »).', 'Ou détourner l’attention vers un point extérieur (rythme, technique).'],
    exemple: 'Dans le dernier effort : « jusqu’au prochain poteau », expiration longue, attention sur la technique.',
    astuce: 'Une douleur vive, localisée ou qui augmente est un signal d’arrêt : ne jamais la « travailler ».', duree: 'Pendant l’effort',
  },
  pointsAttention: {
    nom: 'Points attentionnels', icon: 'eye', quand: 'Pendant le match', moments: ['entrainement', 'pendant'], ref: 151,
    objectif: 'Savoir sur quoi porter son attention dans chaque situation stressante, pour rester dans l’action.',
    etapes: ['Lister les situations stressantes de son sport (balle de match, penalty, départ, dernier tour).', 'Pour chacune, choisir 1 ou 2 points attentionnels utiles : une cible, une sensation, une consigne technique.', 'Les travailler à l’entraînement dans des situations recréées.', 'En match, revenir au point attentionnel dès que la pression monte.'],
    exemple: 'Sur balle de break : « regarder la balle jusqu’à l’impact » et « finir mon geste ».',
    astuce: 'Un point attentionnel décrit ce qu’on fait, jamais ce qu’on veut éviter.', duree: 'Quelques secondes',
  },
  colere: {
    nom: 'Gestion de la colère', icon: 'zap', quand: 'Pendant le match', moments: ['pendant', 'apres'], ref: 158,
    objectif: 'Repérer la montée de colère tôt et la canaliser avant qu’elle ne coûte des points.',
    etapes: ['Établir son thermomètre de colère de 1 à 10 et les signes de chaque niveau (mâchoire, chaleur, gestes).', 'Repérer ses déclencheurs : arbitrage, erreurs répétées, adversaire provocateur.', 'Dès 4/10 : respiration, geste de reset, mot-clé.', 'Transformer l’énergie en intensité utile : « je mets cette énergie dans mes appuis ».', 'Après le match : débriefer ce qui a déclenché la colère.'],
    exemple: 'Après une faute d’arbitrage : s’éloigner de 3 pas, expirer, « suivant », puis attention sur le replacement.',
    astuce: 'La colère n’est pas l’ennemie : c’est de l’énergie à rediriger.', duree: 'Quelques secondes à 2 min',
  },
  flow: {
    nom: 'Le flow (état de grâce)', icon: 'star', quand: 'En séance', moments: ['entrainement', 'apres'], ref: 165,
    objectif: 'Comprendre les conditions de ses meilleurs moments pour les favoriser plus souvent.',
    etapes: ['Revivre 2 ou 3 moments où tout était facile, automatique, où le temps semblait différent.', 'Noter ce qu’il y avait autour : préparation, niveau d’énergie, pensées, défi.', 'Repérer les points communs : souvent un défi à la hauteur, un objectif clair, une attention sur l’action.', 'Recréer ces conditions dans sa routine et ses objectifs.'],
    exemple: 'Un joueur remarque que ses meilleurs matchs arrivent quand il vise « jouer long et lourd » plutôt que « gagner ».',
    astuce: 'Le flow ne se décrète pas : on prépare le terrain, puis on le laisse venir.', duree: '30 min',
  },
  depassement: {
    nom: 'Dépassement de soi', icon: 'trophy', quand: 'Entraînement', moments: ['entrainement', 'pendant'], ref: 165,
    objectif: 'Repousser ses limites perçues de manière progressive et sécurisée.',
    etapes: ['Identifier une limite qu’il se fixe (« je n’arrive jamais à… »).', 'La découper en paliers atteignables.', 'Se préparer mentalement à chaque palier : mot-clé, visualisation, raison d’aller plus loin.', 'Célébrer chaque palier franchi et le noter.'],
    exemple: 'Un sportif persuadé de « lâcher » en fin d’effort se fixe d’abord de tenir 30 secondes de plus, puis 1 minute.',
    astuce: 'Le dépassement se construit par petites victoires, pas par un exploit forcé.', duree: 'Sur plusieurs semaines',
  },
  activation: {
    nom: 'L’activation (se dynamiser)', icon: 'zap', quand: 'Avant et pendant', moments: ['avant', 'pendant'], ref: 78,
    objectif: 'Faire monter son énergie quand on se sent mou, éteint ou trop détendu avant ou pendant l’effort.',
    etapes: ['Évaluer son niveau d’énergie de 1 à 10 et son niveau idéal pour performer.', 'S’il est trop bas : respiration dynamique (inspirations rapides), sauts, déplacements vifs.', 'Musique énergisante, mots toniques (« go », « attaque »), posture haute.', 'Vérifier que l’énergie est remontée sans tomber dans la crispation.'],
    exemple: 'Match à 9 h du matin : 2 minutes de déplacements rapides et de respirations dynamiques, avec une musique choisie.',
    astuce: 'Chacun a sa zone idéale : certains performent calmes, d’autres très activés.', duree: '1 à 3 min',
  },
  reverie: {
    nom: 'Rêverie volontaire', icon: 'lotus', quand: 'Au calme', moments: ['entrainement', 'avant'], ref: 75,
    objectif: 'Se détendre et nourrir des émotions positives en se laissant guider vers un lieu ou un moment ressource.',
    etapes: ['S’installer confortablement, quelques respirations lentes.', 'Se laisser porter vers un lieu agréable, réel ou imaginaire.', 'En explorer les détails avec tous les sens, sans chercher à contrôler.', 'Profiter de l’état de calme quelques minutes, puis revenir doucement.'],
    exemple: 'Avant de dormir la veille d’une compétition : 10 minutes sur une plage imaginaire pour faire redescendre la pression.',
    astuce: 'Contrairement à la visualisation, on ne répète pas un geste : on se laisse aller.', duree: '5 à 15 min',
  },
});
// Repères dans le livre pour les outils déjà présents.
Object.assign(METHODES.visualisation, { ref: 160 });
Object.assign(METHODES.routine, { ref: 164 });
Object.assign(METHODES.mindfulness, { ref: 108 });
Object.assign(METHODES.objectifs, { ref: 124 });
Object.assign(METHODES.abc, { ref: 117 });
Object.assign(METHODES.sensoriel, { ref: 121 });
Object.assign(METHODES.jacobson, { ref: 77 });
Object.assign(METHODES.stop, { ref: 68 });

Object.assign(EX_SPORT, {
  scanCorporel: {
    raquette: 'Le soir d’un tournoi : scan de 10 min en insistant sur l’avant-bras, l’épaule et les mollets sollicités par la journée.',
    collectif: 'Après l’entraînement de la veille : scan allongé dans le vestiaire, attention sur les jambes et la nuque.',
    golf: 'Avant le départ : scan rapide debout, épaules, mains et avant-bras, pour un grip sans crispation.',
    endurance: 'La veille de la course : scan au coucher, relâcher les jambes et les hanches pour bien dormir.',
    equitation: 'Avant de monter : scan rapide du bassin, du dos et des mains, car le cheval ressent chaque tension.',
    combat: 'Avant la pesée ou le combat : scan pour relâcher mâchoire, épaules et poings.',
  },
  conscienceCorps: {
    raquette: 'Noter la légèreté de ses appuis (sur 10) pendant les échanges, et associer la meilleure sensation au mot « léger ».',
    collectif: 'Pendant les sprints : observer le relâchement des épaules et associer la bonne sensation au mot « fluide ».',
    golf: 'Au practice : ressentir le transfert du poids dans le swing, sur 10, coup après coup.',
    endurance: 'Toutes les 10 min de sortie : vérifier respiration, foulée et épaules, et relâcher ce qui se crispe.',
    equitation: 'Au pas : sentir son bassin suivre le mouvement du cheval, puis retrouver cette sensation au trot.',
    combat: 'Au shadow : sentir ses appuis et son relâchement entre les enchaînements.',
  },
  reconcentration: {
    raquette: 'Après un point perdu sur une erreur bête : expiration, regard sur le cordage, « ici », puis attention sur le retour.',
    collectif: 'Après un but encaissé : un regard sur le capitaine, « ici », et attention sur son placement au coup d’envoi.',
    golf: 'Après un mauvais coup : 10 pas pour digérer, puis « ici » au moment de lire le coup suivant.',
    endurance: 'Quand l’esprit part sur la fatigue : « ici », et attention sur sa foulée pendant 30 secondes.',
    equitation: 'Après une barre tombée : expiration, regard vers le prochain obstacle, « ensemble ».',
    combat: 'Après avoir encaissé : expirer, garde haute, « ici », regard sur les épaules de l’adversaire.',
  },
  profilPerf: {
    raquette: 'Qualités notées : régularité, agressivité au filet, calme sur balles importantes, communication avec le partenaire.',
    collectif: 'Qualités notées : engagement dans les duels, lecture du jeu, communication, réaction après un but encaissé.',
    golf: 'Qualités notées : routine, gestion du mauvais coup, petit jeu, patience sur 18 trous.',
    endurance: 'Qualités notées : gestion de l’allure, tolérance à la douleur, confiance, récupération.',
    equitation: 'Qualités notées : calme transmis au cheval, mémoire du parcours, prise de décision, confiance.',
    combat: 'Qualités notées : sang-froid, agressivité contrôlée, gestion du poids, réaction après un coup.',
  },
  motivations: {
    raquette: 'Un joueur de tournoi redécouvre qu’il aimait surtout les longs échanges : on remet des séances de jeu libre.',
    collectif: 'Un joueur sur le banc retrouve du sens dans son rôle pour l’équipe et dans un objectif de progrès personnel.',
    golf: 'Un golfeur obsédé par son handicap se fixe un objectif de plaisir : jouer un parcours nouveau par mois.',
    endurance: 'Un coureur lassé des chronos s’inscrit à un trail pour le plaisir du paysage.',
    equitation: 'Un cavalier retrouve la motivation en remettant la relation avec son cheval au centre.',
    combat: 'Un combattant découragé redéfinit pourquoi il est monté sur le tatami : la maîtrise, le respect, le défi.',
  },
  bilanSportif: {
    raquette: 'Bilan de saison : tournois gagnés, matchs perdus de peu, évolution du classement et des réactions après l’erreur.',
    collectif: 'Bilan de mi-saison : temps de jeu, rôle dans l’équipe, relation avec l’entraîneur, progrès mentaux.',
    golf: 'Bilan de saison : évolution du handicap, cartes perdues sur un trou, gestion des parcours importants.',
    endurance: 'Bilan après l’objectif principal : préparation, gestion de course, récupération, prochaine échéance.',
    equitation: 'Bilan de saison : parcours sans faute, refus, évolution du couple cavalier-cheval.',
    combat: 'Bilan de saison : combats gagnés, défaites, gestion du poids et de la pression avant les combats.',
  },
  planCompet: {
    raquette: 'Jour de tournoi : horaires incertains, donc prévoir l’attente (musique, collation, échauffement à refaire).',
    collectif: 'Jour de match : planning d’équipe, temps personnel avant la causerie, 3 mots-clés pour son poste.',
    golf: 'Veille : reconnaissance du parcours ou des trous clés en visualisation ; jour J : practice, putting, routine.',
    endurance: 'Veille : dossard, ravitaillements, plan d’allure ; jour J : petit-déjeuner testé à l’entraînement.',
    equitation: 'Jour J : reconnaissance à pied, visualisation du parcours, détente du cheval selon le timing.',
    combat: 'Semaine : gestion du poids et du sommeil ; jour J : planning pesée, échauffement, routine d’entrée.',
  },
  confianceSoi: {
    raquette: 'Liste de preuves : « j’ai battu des joueurs mieux classés », « je tiens les longs échanges ».',
    collectif: 'Liste de preuves : « j’ai été décisif contre… », « l’entraîneur me fait confiance sur les phases arrêtées ».',
    golf: 'Liste de preuves : « j’ai joué 3 fois sous mon handicap », « mon petit jeu est fiable ».',
    endurance: 'Liste de preuves : « j’ai fait toutes mes sorties longues », « j’ai déjà fini plus long ».',
    equitation: 'Liste de preuves : « nous avons fait 5 sans-faute cette saison », « je connais mon cheval ».',
    combat: 'Liste de preuves : « j’ai fait tous mes rounds de sparring », « j’ai déjà battu ce style d’adversaire ».',
  },
  regardAutres: {
    raquette: 'Quand les parents ou le club regardent : objectif « je me bats sur chaque balle », pas « je ne dois pas perdre ».',
    collectif: 'Face aux supporters ou aux réseaux : se concentrer sur ce que son coach attend de son poste.',
    golf: 'Au départ du 1, devant les autres joueurs : la routine habituelle, rien de plus.',
    endurance: 'Face aux comparaisons sur les applis de course : comparer ses chronos à ses propres chronos.',
    equitation: 'Devant le public et les juges : regarder le prochain obstacle, pas les tribunes.',
    combat: 'Devant le club et la famille : « je montre mon engagement », peu importe le verdict.',
  },
  nonJugement: {
    raquette: '« Je suis nul au smash » devient « je frappe trop tôt aujourd’hui, j’attends la balle ».',
    collectif: '« J’ai coulé l’équipe » devient « j’ai raté cette passe, je me rattrape sur la prochaine action ».',
    golf: '« Je ne sais pas putter » devient « je décélère, je finis mon geste ».',
    endurance: '« Je suis trop lent » devient « je suis parti trop vite, je retrouve mon allure ».',
    equitation: '« Je suis un mauvais cavalier » devient « j’ai mal pris mon abord, je l’anticipe au prochain ».',
    combat: '« Je suis faible » devient « j’ai baissé la garde, je la remonte ».',
  },
  coping: {
    raquette: 'Vent (non contrôlable) : accepter, jouer plus de marge. Mauvaise première balle (contrôlable) : routine de service.',
    collectif: 'Arbitrage défavorable (non contrôlable) : accepter et rester dans le plan de jeu. Erreurs de placement (contrôlable) : communiquer.',
    golf: 'Green lent (non contrôlable) : adapter son dosage. Mauvais départ (contrôlable) : revenir à sa routine.',
    endurance: 'Chaleur (non contrôlable) : ralentir, s’hydrater. Mauvaise allure (contrôlable) : revenir au plan.',
    equitation: 'Cheval tendu (peu contrôlable) : respirer pour lui transmettre du calme. Abord raté (contrôlable) : anticiper.',
    combat: 'Adversaire plus fort (non contrôlable) : accepter, appliquer sa tactique. Garde basse (contrôlable) : consigne « garde ».',
  },
  facteursStress: {
    raquette: 'Sources repérées : jouer un ami, le regard du partenaire, le classement en jeu, les examens de la semaine.',
    collectif: 'Sources repérées : la sélection, l’entraîneur, les supporters, la concurrence au poste.',
    golf: 'Sources repérées : le premier départ, les partenaires de partie, la carte de score, un trou d’eau.',
    endurance: 'Sources repérées : le départ, la peur du mur, la météo, le travail la semaine précédente.',
    equitation: 'Sources repérées : le cheval qui chauffe, un obstacle difficile, les juges, le prix de l’engagement.',
    combat: 'Sources repérées : la pesée, le régime, l’adversaire, le public, la peur de la blessure.',
  },
  blessure: {
    raquette: 'Épaule blessée : visualiser ses coups 3 fois par semaine, continuer le travail de jambes autorisé, suivre les matchs du club.',
    collectif: 'Genou blessé : rester présent aux entraînements, visualiser ses actions, objectif de rééducation hebdomadaire.',
    golf: 'Dos bloqué : travailler la lecture des greens et la stratégie de parcours, visualiser ses swings.',
    endurance: 'Fracture de fatigue : objectifs de rééducation, cross-training autorisé, visualisation de la reprise.',
    equitation: 'Après une chute : retravailler la confiance par étapes (pas, trot, petits obstacles) et en visualisation.',
    combat: 'Main blessée : travail des déplacements et de la tactique, visualisation des combats, retour progressif au contact.',
  },
  douleur: {
    raquette: 'Au troisième set, jambes lourdes : « point par point », respiration entre les points, attention sur les appuis.',
    collectif: 'En fin de match, sprint de repli : « jusqu’à la ligne », expiration, attention sur sa course.',
    golf: 'Fatigue en fin de parcours : marcher lentement entre les coups, respirer, garder sa routine intacte.',
    endurance: 'Au 35e km : découper « jusqu’au prochain ravito », mot-clé « rythme », attention sur la technique.',
    equitation: 'Cross long : relâcher les jambes dans les galops, souffler, penser au prochain obstacle.',
    combat: 'Dernier round, bras lourds : « encore 30 secondes », expiration à chaque frappe, garde haute.',
  },
  pointsAttention: {
    raquette: 'Sur balle de break : « la balle jusqu’à l’impact » et « finir mon geste ».',
    collectif: 'Sur un penalty ou un lancer franc : « ma cible » et « ma respiration ».',
    golf: 'Sur un putt décisif : « la ligne » et « le rythme du pendule ».',
    endurance: 'Dans la dernière côte : « bras actifs » et « petits pas ».',
    equitation: 'Sur le dernier obstacle : « regard loin » et « garder le rythme ».',
    combat: 'En fin de combat serré : « garde » et « jab » .',
  },
  colere: {
    raquette: 'Après une balle litigieuse : 3 pas vers le fond du court, expiration, « suivant », attention sur le retour.',
    collectif: 'Après un tacle appuyé : ne pas répondre, s’éloigner, expirer, mettre l’énergie dans le prochain duel.',
    golf: 'Après un coup dans l’eau : 10 pas de colère autorisée, puis expiration et routine du coup suivant.',
    endurance: 'Après s’être fait doubler : transformer la frustration en « je garde mon allure, je reviens plus tard ».',
    equitation: 'Après un refus : ne jamais passer la colère sur le cheval ; expirer, caresser, reprendre l’abord.',
    combat: 'Après un coup irrégulier : laisser l’arbitre gérer, expirer, appliquer sa tactique avec froideur.',
  },
  flow: {
    raquette: 'Revivre son meilleur match : objectif « jouer long », jeu simple, attention sur la balle.',
    collectif: 'Revivre son meilleur match : rôle clair, confiance de l’entraîneur, engagement total dès la première action.',
    golf: 'Revivre son meilleur parcours : routine respectée, un coup à la fois, sans regarder la carte.',
    endurance: 'Revivre sa meilleure course : allure maîtrisée, sensations de légèreté, attention sur le présent.',
    equitation: 'Revivre son meilleur parcours : cheval et cavalier en harmonie, regard loin, rythme régulier.',
    combat: 'Revivre son meilleur combat : relâché, lucide, plan de combat appliqué naturellement.',
  },
  depassement: {
    raquette: 'Paliers : tenir 20 échanges, puis 30, puis 40 avec la même intensité.',
    collectif: 'Paliers : répéter des sprints de repli en fin d’entraînement, en ajoutant une répétition par semaine.',
    golf: 'Paliers : réussir 10 putts d’un mètre d’affilée, puis 15, puis 20.',
    endurance: 'Paliers : tenir l’allure cible 30 secondes de plus à chaque séance de fractionné.',
    equitation: 'Paliers : monter la hauteur des obstacles progressivement, en confiance.',
    combat: 'Paliers : un round de sparring de plus chaque mois, en gardant la qualité technique.',
  },
  activation: {
    raquette: 'Match tôt le matin : déplacements vifs, petits sauts et « allez » à voix haute pendant l’échauffement.',
    collectif: 'Avant le coup d’envoi : sprints courts, contact dans les mains avec les coéquipiers, cri d’équipe.',
    golf: 'Après un trou où l’on s’est endormi : marche plus rapide, posture haute, respiration tonique.',
    endurance: 'Avant le départ : quelques accélérations, respiration dynamique, musique énergisante.',
    equitation: 'Avant un parcours de vitesse : posture haute, respiration tonique, mot-clé « attaque ».',
    combat: 'Avant d’entrer : shadow rapide, frapper dans les gants, mot-clé « go ».',
  },
  reverie: {
    raquette: 'Entre deux matchs d’un tournoi : 10 min allongé, casque sur les oreilles, sur un lieu calme imaginaire.',
    collectif: 'La veille d’un match important : 10 min de rêverie au coucher pour faire redescendre la pression.',
    golf: 'La veille d’une compétition : se laisser porter vers un lieu ressource, sans penser au parcours.',
    endurance: 'Pendant la phase d’affûtage : 10 min de rêverie le soir pour récupérer mentalement.',
    equitation: 'Entre deux épreuves : s’isoler 10 min au calme, loin du paddock.',
    combat: 'Pendant la coupe de poids : 10 min de rêverie pour apaiser la fatigue et l’irritabilité.',
  },
});

// Outils du livre proposés dans « Pour aller plus loin » selon le profil.
PROFILS.stress.plus.push('coping', 'facteursStress');
PROFILS.emotions.plus.push('colere', 'nonJugement');
PROFILS.confiance.plus.push('confianceSoi', 'regardAutres');
PROFILS.concentration.plus.push('pointsAttention', 'reconcentration');
PROFILS.envie.plus.push('motivations', 'flow');
PROFIL_SOLIDE.plus.push('profilPerf', 'flow');

const TERRAIN_SPORT = {
  stress: {
    raquette: 'Jeux décisifs en démarrant à 30-40 sur son propre service.',
    collectif: 'Tirs au but ou lancers francs en fin de séance, sous le regard de toute l’équipe.',
    golf: 'Putt de 1 m « pour gagner le tournoi », devant le groupe.',
    endurance: 'Départ simulé en peloton sur une séance de fractionné.',
    equitation: 'Parcours chronométré, annoncé au micro, devant d’autres cavaliers.',
    combat: 'Round d’opposition avec arbitre et points annoncés à voix haute.',
  },
  emotions: {
    raquette: 'Après chaque faute directe : STOP et geste-repère obligatoires avant de rejouer.',
    collectif: 'Le coach siffle volontairement des fautes discutables : objectif zéro contestation.',
    golf: 'Partie d’entraînement où chaque coup raté est suivi de la routine complète, sans exception.',
    endurance: 'Séance où l’on annonce un temps de passage volontairement faux pour travailler la réaction.',
    equitation: 'Refaire l’obstacle raté avec respiration et regard, sans geste brusque.',
    combat: 'Opposition où le partenaire marque volontairement des points « faciles » : rester calme.',
  },
  confiance: {
    raquette: 'Finir chaque séance par 10 minutes de coups maîtrisés, en annonçant son coup avant de le jouer.',
    collectif: 'Exercices de finition à fort taux de réussite en fin de séance, puis noter 3 réussites.',
    golf: 'Finir le practice avec ses clubs les plus sûrs, sur une cible accessible.',
    endurance: 'Séance repère courue légèrement sous l’allure cible, pour finir en réussite.',
    equitation: 'Finir sur un enchaînement simple bien réussi plutôt que sur une difficulté.',
    combat: 'Finir l’entraînement sur sa technique favorite, réussie 10 fois de suite.',
  },
  concentration: {
    raquette: 'Échanges longs avec une seule consigne : suivre la balle jusqu’à l’impact.',
    collectif: 'Jeu réduit avec des consignes qui changent en cours d’exercice.',
    golf: '9 trous en disant son mot-clé avant chaque coup.',
    endurance: 'Fractionné en comptant ses respirations ou ses foulées sur chaque répétition.',
    equitation: 'Parcours avec du bruit et des distractions volontaires au bord de la piste.',
    combat: 'Opposition avec bruit de public enregistré et consignes du coin à capter.',
  },
  communication: {
    raquette: 'Points où un seul joueur donne les consignes, puis on inverse les rôles.',
    collectif: 'Jeu réduit où un but ne compte que si une consigne verbale a précédé l’action.',
    golf: 'Scramble avec une règle : un mot positif à son partenaire après chaque coup.',
    endurance: 'Sortie en groupe ou relais avec annonces obligatoires (allure, virage, ravito).',
    equitation: 'Débrief à deux avec son coach après chaque parcours : 1 positif, 1 piste.',
    combat: 'Consignes codées avec le coin, répétées à l’entraînement entre les rounds.',
  },
  envie: {
    raquette: 'Formats ludiques : défis, americano, nouveaux partenaires.',
    collectif: 'Matchs à thème et petits jeux avec un enjeu ludique.',
    golf: 'Changer de format : match-play, scramble, pitch & putt.',
    endurance: 'Nouveaux parcours, sorties en groupe, une sortie sans montre par semaine.',
    equitation: 'Balade, travail en extérieur ou découverte d’une autre discipline.',
    combat: 'Randoris ludiques, nouveaux partenaires, découverte d’un autre style.',
  },
  solide: {
    raquette: 'Simuler une finale : arbitre, public, balles neuves.',
    collectif: 'Match d’entraînement contre une équipe d’un niveau supérieur.',
    golf: 'Partie avec enjeu contre un joueur de meilleur handicap.',
    endurance: 'Course de préparation avec un objectif mental précis.',
    equitation: 'Concours d’entraînement une hauteur au-dessus.',
    combat: 'Opposition contre plus fort, avec un seul objectif tactique.',
  },
};

// Routine « pendant le jeu » adaptée à la famille de sports.
const ENTRE_SPORT = {
  raquette: { titre: 'Entre deux points', items: ['Accepter le point', 'Se relâcher', 'Communiquer', 'Se préparer'] },
  collectif: { titre: 'Pendant les arrêts de jeu', items: ['Accepter l’action', 'Se replacer', 'Communiquer', 'Choisir la prochaine action'] },
  golf: { titre: 'Entre deux coups', items: ['Accepter le coup', 'Marcher relâché', 'Analyser le prochain coup', 'Routine pré-shot'] },
  endurance: { titre: 'Pendant l’effort', items: ['Accepter la difficulté', 'Relâcher les épaules', 'Viser le prochain repère', 'Mot-clé'] },
  equitation: { titre: 'Pendant le parcours', items: ['Accepter la faute', 'Respirer', 'Regarder l’obstacle suivant', 'Garder le rythme'] },
  combat: { titre: 'Entre deux rounds', items: ['Accepter le round', 'Récupérer en respirant', 'Écouter le coin', 'Une consigne pour le round'] },
};

const estComplet = (b) => !!b && CRITERES.every((c) => b.scores && Number.isInteger(b.scores[c.key]));

function moyenne(b) {
  const v = CRITERES.map((c) => b && b.scores && b.scores[c.key]).filter(Number.isInteger);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
}

function niveau(n) {
  if (n <= 4) return { cls: 'low', txt: 'Priorité' };
  if (n <= 6) return { cls: 'mid', txt: 'À renforcer' };
  if (n <= 8) return { cls: 'ok', txt: 'Correct' };
  return { cls: 'best', txt: 'Point fort' };
}

// Profil principal = groupe de critères le plus faible ; secondaires = autres groupes à 5 ou moins.
function analyse(b) {
  const ranked = Object.entries(PROFILS)
    .map(([k, p]) => ({ k, p, v: p.crit.reduce((s, c) => s + b.scores[c], 0) / p.crit.length }))
    .sort((x, y) => x.v - y.v);
  if (ranked[0].v >= 8) return { main: PROFIL_SOLIDE, mainKey: 'solide', secondaires: [], methodes: PROFIL_SOLIDE.methodes };
  const secondaires = ranked.slice(1).filter((r) => r.v <= 5);
  const methodes = [...new Set([...ranked[0].p.methodes, ...secondaires.map((s) => s.p.methodes[0])])].slice(0, 4);
  return { main: ranked[0].p, mainKey: ranked[0].k, secondaires: secondaires.map((s) => s.p), methodes };
}

if (typeof module !== 'undefined') module.exports = { ORDRE_USAGE, trameTexte, famillesDe, FAMILLES, EX_SPORT, TERRAIN_SPORT, ENTRE_SPORT, MOMENTS, CRITERES, METHODES, PROFILS, PROFIL_SOLIDE, ANAMNESE, analyse, moyenne, estComplet, niveau };
