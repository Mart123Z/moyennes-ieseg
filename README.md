# Mieseg

(anciennement « Moyennes IESEG »)

Site gratuit pour calculer sa moyenne par matière et sa moyenne générale, avec comptes étudiants, graphique par matière et export PDF.

- **Hébergement** : GitHub Pages (gratuit)
- **Comptes et notes** : Firebase, plan Spark (gratuit, sans carte bancaire)

Tout se fait dans le navigateur. Rien n'est installé ni ne tourne sur ton ordinateur.

## Transfert vers les comptes Admifreeble (décembre 2026)

Le site utilise maintenant le projet Firebase **admifreeble** : on se connecte avec son nom d'utilisateur et son mot de passe Admifreeble (les mêmes comptes que Scrollib et SAiM). Comme pour Scrollib et SAiM, les comptes se créent sur Admifreeble, pas ici.

- Les données du site sont rangées à part : `mieseg/{uid}/subjects`, `mieseg/{uid}/viewers` et `miesegParents/{uid}`. Admifreeble, Scrollib et SAiM n'y touchent pas.
- **Récupérer ses anciennes notes** : une fois connecté avec son compte Admifreeble, l'élève clique sur « Récupérer mes notes » (bandeau ou menu Compte) et entre l'e-mail et le mot de passe de son ancien compte. Le site se connecte à l'ancien projet `moyennes-ieseg` en lecture seule, copie les matières à l'identique (notes, pourcentages, dates, donc le graphique), puis se déconnecte. Refaire le transfert ne crée pas de doublons.
- **Ne supprime pas l'ancien projet Firebase `moyennes-ieseg`** : il est nécessaire pour que les élèves récupèrent leurs notes. Ses règles d'origine sont gardées dans `firestore-ancien-projet.rules`.
- Les comptes parents de l'ancien site ne peuvent pas être déplacés : l'élève les recrée depuis **Compte → Comptes parents**.
- « Supprimer mes données » efface les notes et les accès parents, mais jamais le compte Admifreeble.
- **Règles** : `firestore.rules` contient le jeu complet du projet admifreeble (Admifreeble + Scrollib + SAiM + ce site). À coller dans Firebase → projet admifreeble → Firestore Database → Règles → Publier.

## 1. Firebase (comptes + base de données)

1. Ouvre https://console.firebase.google.com, puis clique sur **Créer un projet** (Analytics peut être désactivé).
2. Ouvre **Authentication**, clique sur **Commencer**, puis active **Adresse e-mail/Mot de passe**.
3. Ouvre **Firestore Database** et clique sur **Créer une base de données**. Choisis la région **eur3 (Europe)** et le **mode production**.
4. Dans Firestore, onglet **Règles** : colle le contenu de `firestore.rules`, puis clique sur **Publier**.
5. Ouvre ⚙️ **Paramètres du projet** et clique sur l'icône Web **`</>`**. Enregistre l'application, puis garde le bloc `firebaseConfig` affiché.

## 2. GitHub (mise en ligne)

1. Sur https://github.com, clique sur **New repository**. Nomme-le `moyennes-ieseg`, choisis **Public** (obligatoire pour GitHub Pages gratuit), puis clique sur **Create repository**.
2. Clique sur **uploading an existing file**. Glisse tout le contenu de ce dossier, y compris le dossier `vendor`. Clique ensuite sur **Commit changes**.
3. Dans le dépôt, ouvre `firebase-config.js` et clique sur ✏️. Remplace chaque `A_REMPLACER` par les valeurs de `firebaseConfig`, puis clique sur **Commit changes**.
4. Ouvre **Settings**, puis **Pages**. Dans **Source**, choisis **Deploy from a branch**, puis **Branch : main** et **/ (root)**. Clique sur **Save**.
5. Après 1 à 2 minutes, l'adresse s'affiche en haut de la page : `https://TON-PSEUDO.github.io/moyennes-ieseg/`.

## 3. Autoriser l'adresse dans Firebase

Dans Firebase, ouvre **Authentication**, puis **Paramètres** et **Domaines autorisés**. Clique sur **Ajouter un domaine** et saisis `TON-PSEUDO.github.io`.

## Template S1 (Bachelor 1)

Le bouton **Template S1** ajoute d'un coup les matières du semestre 1 du PGE avec leurs évaluations et pondérations. Les notes sont créées « à venir » : l'étudiant les remplit au fil du semestre.
Les données du modèle sont dans `templates.js` : pour corriger une pondération ou un crédit ECTS, modifie ce fichier.

## Semestres (S1 et S2)

Les onglets S1 et S2 séparent les matières : moyenne générale, graphiques, template, import Aurion et PDF ne concernent que le semestre affiché. Une matière se déplace d'un semestre à l'autre avec le crayon (« Modifier la matière »).
Le semestre est porté par le champ `position` de la matière (S1 : 0 à 999, S2 : 1000 à 1999), donc **aucune règle Firestore à changer**. SAiM lit ce même repère.
Le template S2 liste les matières et leurs crédits ; les évaluations (`evals`) sont à remplir dans `templates.js` quand elles seront connues, ainsi que le code Aurion de l'espagnol. Une matière déjà ajoutée sans évaluation peut être complétée en rouvrant le template ; une matière qui a déjà des évaluations n'est jamais modifiée.

## Crédits ECTS officiels (Aurion)

`templates.js` contient aussi `ECTS_AURION` : les crédits de chaque cours relevés sur Aurion (« Mes cours »), par code. À chaque connexion, le site applique ces crédits aux matières reconnues de **tous les comptes** (par le code Aurion des notes importées, le nom du modèle ou l'intitulé Aurion) et affiche un bandeau d'information en haut de page. Pour changer un crédit, modifie `ECTS_AURION` ; pour réafficher le bandeau, change aussi sa `version`.

## Infos pratiques sur les notes

Le bouton **Infos pratiques** d'une matière affiche les critères de notation, les conditions d'examen et les règles de rendu relevés dans les supports. Il est aussi visible par les parents. Les textes sont dans `infos-notes.js`, rangés par code Aurion ; une matière sans entrée n'a pas de bouton. Après une modification, augmente `infos-notes.js?v=` dans `index.html`.

## Import Aurion

Bouton **Importer les notes Aurion en CSV S1** (onglet S1) ou **S2** (onglet S2) : dans Aurion, « Mes notes aux épreuves » → export CSV, puis choisir le fichier. Seules les notes du semestre affiché sont importées.
**Petits tests regroupés** : si une matière a `regroupe` dans `templates.js` (ex. Advanced Excel, 4 small tests à 2,5 %), l'import reconnaît aussi une note unique au poids total (10 %) : elle est recopiée sur chaque test avec la mention « (moyenne) ». Si les notes test par test sont déjà là et donnent la même moyenne, elles sont gardées.
Le site reconnaît chaque matière par son code (ex. `1728`) et chaque épreuve par sa clé (ex. `CONT1`). On peut réimporter un nouvel export à tout moment : les notes existantes sont mises à jour, rien n'est ajouté en double. Les valeurs non numériques (ABS…) sont ignorées.
**Appréciations des enseignants** : la colonne « Appréciation » de l'export est importée avec la note (champs `com` et `prof` de la note). Un logo apparaît à côté de la note ; un clic affiche le texte et le nom de l'enseignant. Les comptes parents les voient aussi. Pour les notes importées avant cette fonction, il suffit de réimporter l'export : les notes et leurs dates ne changent pas. Aucune règle Firestore à changer.

## Évolution de la moyenne

Chaque note a une date : celle choisie lors d'un ajout ou d'une modification manuelle, ou le jour de l'import pour les notes nouvelles ou modifiées par un CSV Aurion. Le graphique « Évolution de ta moyenne » recalcule la moyenne (générale ou d'une matière) à chacune de ces dates. Il apparaît aussi dans l'export PDF.

## Comptes parents (consultation seule)

Menu **Compte → Comptes parents** : l'étudiant crée jusqu'à 3 comptes parents (nom, e-mail, mot de passe à transmettre). Le parent se connecte avec l'onglet « Connexion » et voit les moyennes, les notes, les graphiques et peut exporter le PDF, mais ne peut rien ajouter, modifier ni supprimer. L'étudiant peut retirer l'accès à tout moment depuis la même fenêtre.

La lecture seule est garantie par les règles Firestore (pas seulement par l'affichage).
**À faire une fois** : Firebase → Firestore Database → Règles → coller le contenu de `firestore.rules` → Publier.

## Mises à jour

Modifie un fichier directement sur GitHub (✏️, puis **Commit changes**). Le site se met à jour tout seul en 1 à 2 minutes.

## Voir les comptes

Dans Firebase, l'onglet **Authentication → Utilisateurs** liste les comptes et l'onglet **Firestore → Données** contient les notes.

## Remarques

- La clé `apiKey` visible dans `firebase-config.js` n'est pas un secret : c'est le fonctionnement normal de Firebase. La sécurité repose sur les règles de l'étape 1.4.
- Si Firebase te propose de passer au plan **Blaze**, refuse : ce site n'en a pas besoin.
- Outil indépendant et non officiel : seul le relevé de notes de l'école fait foi.
