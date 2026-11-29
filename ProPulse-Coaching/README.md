# ProPulse Mental · Suivi coaching

App de suivi des clients en préparation mentale (projet Vercel `propulse-coaching`).
Données rangées dans le navigateur (`localStorage`, clé `propulse-coaching-v1`), sauvegarde quotidienne dans un dossier choisi.

Ce dossier est la copie des sources déployées (récupérées depuis Vercel le 29/11/2026) plus le module OMSAT.
Les images (`logo-mark.jpg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) ne sont pas dans le dépôt :
elles restent sur Vercel et sont reprises telles quelles à chaque déploiement.

## Test OMSAT intégré

- Menu **Test OMSAT** : choisir un client et lancer le test, liste de tous les résultats.
- Fiche client, onglet **Test OMSAT** : faire passer le test (48 affirmations, reprise possible), historique,
  évolution entre le premier et le dernier test, **import** d'un résultat passé seul sur omsat.vercel.app
  (bouton « Sauvegarder (fichier) » côté client).
- Résultat : scores par habileté et par famille, radar, plan d'action de 12 semaines, **export PDF** au nom du client.
- Les résultats sont dans `db.omsat` (et le test en cours dans `db.omsatEnCours`) : ils font partie des sauvegardes.

Fichiers :
- `omsat-donnees.js`, `omsat-calcul.js`, `omsat-pdf.js`, `jspdf.umd.min.js` : **copies exactes** de `../OMSAT`
  (`js/donnees.js`, `js/calcul.js`, `js/pdf.js`, `vendor/jspdf.umd.min.js`). Modifier dans `../OMSAT` puis recopier.
- `omsat-vue.js` : écrans OMSAT dans l'app et couleurs ProPulse. Chargé après `app.js`, **sans le modifier** :
  il enveloppe `viewHome` (adresse `#/omsat…`) et `viewPatient` (onglet en plus).
- `omsat.css` : styles du module.
