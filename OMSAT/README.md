# OMSAT 🧠

Test en ligne des habiletés mentales du sportif, inspiré de l'**OMSAT-3** (Ottawa Mental Skills Assessment Tool,
Durand-Bush, Salmela & Green-Demers, 2001), avec résultat automatique et plan d'action de coach mental.

## Ce que fait l'app

- **Pas de compte** : on saisit prénom, nom (obligatoires), sport, niveau, âge, puis on répond.
- **48 affirmations** notées de 1 (pas du tout d'accord) à 7 (tout à fait d'accord), 6 par page,
  entremêlées. Les réponses sont enregistrées au fur et à mesure : on peut fermer et **reprendre** plus tard.
- **12 habiletés** en 3 familles :
  - fondation : fixation d'objectifs, confiance en soi, engagement ;
  - psychosomatiques : réactions au stress*, contrôle de la peur*, relaxation, activation ;
  - cognitives : concentration, recentrage, imagerie, pratique mentale, planification de la compétition.

  \* énoncés formulés négativement, recodés (8 − réponse) : un score élevé = bonne maîtrise.
- **Résultat automatique** : moyenne /7 par habileté, par famille et globale ; radar ; niveaux
  « Point fort » (≥ 5,5), « À consolider » (4 à 5,5), « À développer en priorité » (< 4).
- **Plan d'action de 12 semaines** : les 3 habiletés les plus faibles (les fondations d'abord à score proche)
  deviennent 3 blocs de 4 semaines avec objectif, exercices, routine et indicateur de suivi ;
  conseils pour s'appuyer sur les points forts ; recommandations générales.
  Si tout est ≥ 5,5, le plan passe en mode « optimisation ».
- **Export PDF** (généré dans le navigateur, jsPDF) avec nom et prénom dans l'en-tête et le nom du fichier.
- **Stockage sur l'appareil** (`localStorage`) : historique des tests, revoir / PDF / supprimer,
  sauvegarde et import d'un fichier JSON pour changer d'appareil. Rien n'est envoyé à un serveur.

## Fichiers

- `index.html`, `styles.css` : la page (aucune étape de build, site statique).
- `js/donnees.js` : énoncés, habiletés, seuils et contenu du plan d'action (à modifier ici).
- `js/calcul.js` : scores, génération du plan, radar.
- `js/pdf.js` : export PDF. `js/app.js` : écrans et stockage.
- `vendor/jspdf.umd.min.js` : jsPDF 2.5.2 (licence MIT, `vendor/jspdf.LICENSE`).

## Hébergement

Ce dossier n'est plus en ligne seul (le projet Vercel `omsat` est supprimé) : c'est la **source commune** du test,
utilisée par l'app ProPulse Mental (`../ProPulse-Coaching`, fichiers `omsat-*.js`). Le site autonome (`index.html`,
`js/app.js`) reste utilisable en local ou pour un nouveau déploiement.

Les énoncés sont une adaptation française rédigée pour l'app, sur la structure de l'OMSAT-3 ;
ce n'est pas la version validée scientifiquement. Outil d'auto-évaluation, pas un diagnostic.
