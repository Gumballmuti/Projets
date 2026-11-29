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

## Envoyer le test à un client (réception automatique)

Fiche client → onglet « Test OMSAT » → **Créer un lien** : message prêt à copier ou à envoyer (WhatsApp, SMS, e-mail).
Le client ouvre `passer.html#i=…&k=…`, passe le test sur son téléphone, voit son résumé et peut télécharger son PDF.
Son résultat arrive dans sa fiche dès que l'app du coach est ouverte (vérification à l'ouverture, au changement de page
et toutes les 2 minutes), avec un bandeau « Nouveau résultat OMSAT ».

Sécurité :
- l'app du coach a une paire de clés (`db.omsatCle`, comprise dans les sauvegardes) ; la clé publique est dans le lien ;
- le navigateur du client chiffre ses réponses (ECDH P-256 + HKDF + AES-GCM, `omsat-crypto.js`) avant l'envoi ;
- `api/omsat.js` range ce texte chiffré dans **Vercel Blob privé** (`propulse-omsat`, Paris), un seul dépôt par lien ;
  l'app du coach le récupère, le déchiffre, le range dans la fiche puis **l'efface** du serveur ;
- l'identifiant d'invitation (16 octets aléatoires) n'est connu que du coach et du client.

Limite : les invitations et la clé sont dans le navigateur du coach. Un test envoyé depuis l'ordinateur arrive sur
l'ordinateur ; sur un autre appareil, restaurer une sauvegarde récente pour en disposer.

Fichiers : `omsat-crypto.js`, `omsat-envoi.js` (côté coach, chargé après `omsat-vue.js`), `omsat-envoi.css`,
`passer.html` + `passer.js` (page du client), `api/omsat.js` + `package.json` (fonction Vercel, `@vercel/blob`).
