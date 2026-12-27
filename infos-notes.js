// Infos pratiques sur les notes, par matière (bouton « Infos pratiques » de chaque fiche matière).
// Clé = code Aurion de la matière, le même que dans templates.js. Sans entrée ici, le bouton n'apparaît pas.
//   source    : document d'où viennent les infos (obligatoire)
//   confirmer : ce qui reste incertain ou date d'une autre année (optionnel)
//   blocs     : [titre, [phrases]] ; un bloc par évaluation, puis les règles communes
//   bareme    : dans une phrase, { bareme: [[critère, points], …] } affiche une grille de notation
// Les pourcentages restent dans templates.js : ne pas les recopier ici.
window.INFOS_NOTES = {
  // Project Management
  '1807': {
    source: 'Supports du cours 2025-2026 (MyCourses)',
    confirmer: "Ces infos viennent de l'année 2025-2026 : à vérifier en cours pour 2026-2027.",
    blocs: [
      ['Examen partiel', ['60 minutes, sur papier, en mars.', 'Porte sur les séances 1 à 3.']],
      ['Examen final', ['90 minutes, sur papier, en fin de semestre.', 'Porte sur les séances 1 à 6 : théorie, exercices et lectures de cas.']],
      ['Pour les deux examens', [
        'Des QCM et surtout des problèmes à résoudre.',
        'Un formulaire est fourni. Brouillon et calculatrice scientifique autorisés.',
        "Pas de question sur le logiciel Gantt Project, ni sur la lecture du Tutorial 1 (golf)."
      ]],
      ['Rattrapage', ["Même contenu que l'examen final."]]
    ]
  },
  // Quantitative Methods for Economics and Finance
  '3297': {
    source: 'Supports du cours (MyCourses)',
    confirmer: "Le format et le programme de l'examen final viennent d'une annonce d'avril 2026 : à vérifier en cours pour 2026-2027. Le contenu des 2 quiz et leurs dates ne sont pas précisés.",
    blocs: [
      ['Examen partiel', ['Porte sur les chapitres 1 à 4.', 'Même format que le final en 2026 : QCM sur 10 points, problèmes sur 20 points.']],
      ['Examen final', [
        '2 h, sur papier : QCM sur 10 points et problèmes sur 20 points.',
        'Chapitres 1, 2 et 5 à 10. Les chapitres 3 et 4 n’étaient pas au programme en 2026.',
        'À réviser : diapos, exit tickets, concept checks et problem sets.',
        'Un formulaire était fourni pour les chapitres 8, 9 et 10 seulement.'
      ]],
      ['Pour les examens', [
        "En dehors des chapitres 8 à 10 au final, aucun formulaire n'est annoncé : il faut connaître les formules.",
        'Apporte un stylo, du papier et une calculatrice avec les touches nCr, eˣ et ln.',
        "Dans un tableau d'amortissement, un solde final de 0,01 $ n'est pas pénalisé."
      ]],
      ['Quiz', ["Les quiz en ligne de MyCourses sont un entraînement : ils ne comptent pas dans la note et peuvent être refaits. Ne les confonds pas avec les 2 quiz notés."]]
    ]
  },
  // Financial Accounting Fundamentals
  '3299': {
    source: 'Supports du cours 2025-2026 (MyCourses)',
    confirmer: "Ces infos viennent de l'année 2025-2026 : à vérifier en cours pour 2026-2027.",
    blocs: [
      ['Accounting game (en groupe)', [
        "Équipes de 4 ou 5, formées par l'enseignant.",
        'La séance 5 présente les règles, avec un tour pour rien. Le jeu occupe ensuite les séances 6 à 8.',
        'Chaque tour est noté : révise les notions et refais les exercices avant.'
      ]],
      ['Examen final individuel', [
        '1 h 30, sur tout le cours : théorie et exercices pratiques, proches de ceux faits en classe.',
        'Seulement des questions ouvertes, pas de QCM.',
        'Tu dois construire seul les tableaux et les états financiers, et écrire les formules.',
        'Calculatrice non programmable autorisée, aucun autre document.'
      ]],
      ['Travail en cours', [
        'Avant chaque séance : lis les diapositives, regarde les vidéos et fais les deux exercices. Un étudiant tiré au hasard en corrige un.',
        "Présence contrôlée. Pas de téléphone ni d'ordinateur."
      ]]
    ]
  },
  // Inferential Statistics
  '4043': {
    source: 'Page du cours 2026-2027 (MyCourses)',
    confirmer: "Les diapositives d'introduction annoncent un QCM au partiel, mais pas la page du cours. Le programme exact du partiel et la présence d'un formulaire ne sont pas précisés.",
    blocs: [
      ['Examens', ['Partiel en mars, puis examen final.', 'Les deux sont sur papier, sans ordinateur : questions ouvertes et exercices.', 'La partie 3.b (proportion) est à apprendre seul.']],
      ['Travail en cours', ["Les exercices sont vérifiés au début de certaines séances. Si le travail n'est pas fait, une exclusion est possible."]]
    ]
  },
  // Algorithmic Thinking and Programming Structures
  '3298': {
    source: 'Présentation du cours 2026-2027 (MyCourses)',
    confirmer: "Les Units au programme du partiel ne sont pas précisées (sans doute 1 à 6). Les QCM se rempliraient sur une feuille lue automatiquement : lis « Akindi Instructions » sur MyCourses avant l'examen.",
    blocs: [
      ['Examen partiel', ['Sur papier, après la séance 6.', 'Compte pour 6 points sur 20.']],
      ['Examen final', ['Sur papier, après la séance 11.', 'Compte pour 14 points sur 20.']],
      ['Bon à savoir', ["Écrire ses propres classes est facultatif et n'est pas noté."]]
    ]
  },
  // Responsabilité juridique
  '1808': {
    source: "Page du cours et sujets d'entraînement (MyCourses)",
    confirmer: "Le programme exact du mid-term n'est pas précisé. Les consignes de rédaction et la règle du QCM viennent de sujets d'entraînement : relis celles de ton sujet le jour de l'examen.",
    blocs: [
      ['Mid-term', ['1 heure, au milieu du semestre.']],
      ['Examen final', ['1 heure, en fin de semestre.']],
      ['Pour les deux examens', [
        'Un QCM, des questions courtes et une mise en situation (cas pratique).',
        'Aucun document autorisé.',
        "QCM : dans un sujet d'entraînement, une mauvaise réponse annule une bonne réponse. Vérifie la consigne avant de répondre au hasard."
      ]],
      ['Rédaction attendue', [
        'Réponses courtes, avec des tirets et sans remplissage.',
        'Souligne les mots-clés.',
        'Respecte le nombre de lignes indiqué.'
      ]],
      ['Participation', ['Certains enseignants donnent un point bonus pour la participation : demande au tien.']],
      ['Rattrapage', ['Des questions de connaissances sur tout le semestre, avec des réponses complètes attendues.']]
    ]
  },
  // Diversité
  '1811': {
    source: 'Syllabus étudiant 2026-2027 (ITC_1811)',
    confirmer: "La date de l'examen et celle du rendu du projet sont données en classe.",
    blocs: [
      ['Contrôle continu : avatars culturels', [
        '4 formulaires répartis dans le semestre (orientation civilisationnelle, Hall, Hofstede, Trompenaars), pour une seule note sur 20.',
        'La note est calculée automatiquement : recopie les dimensions et les scores exactement comme dans les tableaux de MyCourses.',
        "Garde tes avatars : ils servent à la dissertation de l'examen."
      ]],
      ['Projet de groupe (COF SWOT)', ['Avec ton groupe du Projet solidaire, mis en place à la séance 5.', 'À rendre en fin de semestre.']],
      ['Examen final', ["2 heures, pendant la période d'examens.", 'En 2 parties : un QCM et une dissertation basée sur tes propres avatars culturels.']],
      ['Rattrapage', ['Oral de 20 minutes.']]
    ]
  },
  // English for Business S2
  '1731': {
    source: 'Course Content & Weightings, consignes CONT1 et CONT2 (MyCourses)',
    confirmer: "Les dates des documents sont celles de l'année précédente. La durée de l'examen final, ses points par partie et le nombre de mots ne sont pas donnés.",
    blocs: [
      ['Participation', [
        "Critères : présence, participation active, ambiance positive, anglais uniquement, attention et devoirs faits.",
        "Pas de téléphone ni d'ordinateur, sauf accord du professeur.",
        'Un retard compte comme une absence.'
      ]],
      ['Grammar tests', [
        'Test 1, lesson 3 : passif (units 9-10) et modaux (11-14).',
        'Test 2, lesson 5 : conditionnels (17-18) et phrasal verbs (22-23).',
        'Test 3, lesson 8 : -ing ou infinitif (19-20) et make / do / have / get (25).'
      ]],
      ['CONT1 : vidéo individuelle de pitch produit', [
        'Évalue le Module 2.',
        { bareme: [
          ['Grammaire et vocabulaire : formes correctes, mots adaptés', 5],
          ['Organisation du discours : contenu, organisation, mots de liaison', 5],
          ['Prononciation : terminaisons -s et -ed, accent des mots et des phrases, intonation, facile à comprendre', 5],
          ['Communication : persuasion, énergie, langage corporel, diapos, qualité et éclairage de la vidéo, ne pas lire', 5]
        ] },
        "À déposer sur MyCourses, jamais par e-mail. Il faut avoir regardé les vidéos de MyCourses pour pouvoir déposer.",
        "Jusqu'à 48 h de retard : note divisée par deux. Au-delà : 0."
      ]],
      ['CONT2 : proposition de lancement en groupe', [
        'Évalue les Modules 3 et 4, à la dernière séance (séance 9).',
        'Envoie les diapos au professeur avant la séance. La diapo des sources est vérifiée.'
      ]],
      ['Examen final', ["Grammaire des 13 units, vocabulaire des 4 modules et une question d'expression écrite sur un module."]],
      ['Présentations notées', ['Aucune note écrite (notecards) autorisée.', "En cas d'absence, préviens le professeur et ton groupe avant la séance."]]
    ]
  },
  // Advanced Excel
  '1803': {
    source: 'Page du cours Advanced Excel (MyCourses)',
    blocs: [
      ['Small tests', [
        '4 tests individuels, 0,5 point sur 20 chacun, corrigés automatiquement.',
        'Le temps est limité (par exemple 90 minutes).',
        'Fais exactement ce qui est demandé, et rien de plus.',
        "Le test du Block 6 porte surtout sur le S1 et part d'un fichier .txt ou .csv : si le fichier n'est pas chargé, la note est 0."
      ]],
      ['Examen final', ["18 points sur 20, corrigé par une personne.", 'Peut porter sur tout ce qui a été travaillé.', 'Sans document, sans IA et sans MyCourses : seul le fichier Excel de l’examen reste ouvert.', 'La fonction utilisée compte, pas seulement le résultat : une valeur tapée à la main vaut 0. Fais référence aux cellules pour que tout se mette à jour.', 'À étudier aussi, selon le cours : TRANSPOSE et OFFSET (DECALER).']]
    ]
  },
  // APTB II (IA et esprit critique)
  '4044': {
    source: 'Consigne du devoir maison et glossaire de révision (MyCourses)',
    confirmer: "Les documents ne sont pas datés. Seule la vidéo a un poids connu : le reste de la note, la durée et la forme de l'examen ne sont pas précisés.",
    blocs: [
      ['Vidéo « Tribunal de l’IA » (en groupe)', [
        'Groupes de 5, travail à faire entre les séances 2 et 3.',
        'Un procès filmé : plaignant, avocat du plaignant, avocats de la défense, experts techniques, expert éthique, témoins et juge. Chaque membre a au moins un rôle.',
        '6 minutes maximum : au-delà, la vidéo est considérée comme nulle.',
        "Fichier .mp4 à envoyer au professeur au plus tard la veille du dernier cours. Un smartphone suffit, aucun montage sophistiqué n'est attendu.",
        'Chaque argument reçoit une objection, et le juge termine par une décision justifiée.'
      ]],
      ['Critères de notation de la vidéo', [
        "Clarté de l'argumentation et qualité du raisonnement.",
        'Utilisation des notions du cours.',
        'Capacité à formuler et traiter une objection.',
        'Respect de la durée, implication de tous et créativité.'
      ]],
      ['Usage de l’IA pour ce devoir', [
        "Déconseillé, mais pas interdit. N'utilise pas l'IA pour chercher tes arguments : toute la classe est pénalisée si les devoirs se ressemblent."
      ]],
      ['Examen', [
        'Le glossaire aide à réviser, mais il ne couvre pas tout : les autres sujets vus en cours peuvent aussi tomber. Révise avec tes notes.'
      ]]
    ]
  },
  // Robust and Fake Statistics in Business
  '3525': {
    source: "Présentation du cours et sujet d'exemple (MyCourses)",
    confirmer: "La répartition des points entre les deux parties n'est pas donnée. La durée et les règles viennent d'un sujet d'une année précédente : à vérifier en cours.",
    blocs: [
      ['Examen final individuel', [
        "C'est la seule évaluation du cours. Il a deux parties et dure 2 heures.",
        'Aucun document de cours autorisé.',
        "Seule la feuille de réponses compte. Donne 4 décimales, sauf autre consigne."
      ]],
      ['Partie 1 : étude de cas sur Excel', [
        'Environ 40 minutes, sur un grand fichier de données. Les ordinateurs sont ensuite éteints.',
        'Tu recopies tes résultats sur papier : le fichier Excel ne rapporte pas de points.',
        "Tu dois quand même déposer le fichier : sans dépôt, cette partie vaut 0.",
        "Aucun aménagement si ton ordinateur plante : enregistre souvent."
      ]],
      ['Partie 2 : questions sur papier', [
        'Un QCM, puis des exercices ou des questions ouvertes.',
        "QCM : une seule bonne réponse, pas de points négatifs, 0 si tu coches deux réponses. N'oublie pas d'indiquer la version de ton sujet, sinon tu risques une pénalité.",
        'Calculatrice non programmable autorisée.'
      ]],
      ['Travail en cours', [
        'Le travail préparatoire est vérifié : sans lui, une exclusion de la séance est possible.',
        'Entraîne-toi aux tableaux croisés dynamiques sur le fichier « Bank ».',
        'La séance 1 peut commencer par un QCM.'
      ]]
    ]
  }
};
