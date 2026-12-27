// Modèles de semestre (matières, crédits ECTS et pondérations des évaluations).
// "ects: null" = crédits non trouvés dans les documents : une valeur provisoire (ectsProvisoire) est utilisée
// et l'étudiant est invité à la corriger. Les notes sont créées vides ("à venir").
// « regroupe » (optionnel) : début du nom des évaluations qu'Aurion peut publier en une seule note moyenne (poids = total du groupe).
// 3e valeur d'une évaluation (optionnelle) = clé de l'épreuve dans l'export Aurion (ex. MIDT, MCQ1, CONT2).
window.SEMESTER_TEMPLATES = [
  {
    id: 'pge-ba1-s1-2026', sem: 1,
    name: 'PGE Bachelor 1 — Semestre 1 (2026-2027)',
    note: "Pondérations relevées dans les supports de cours 2026-2027. Crédits ECTS confirmés sur Aurion (Mes cours).",
    subjects: [
      {
        name: 'Business Exploration', code: '1720', ects: 3,
        source: 'Business Exploration – S’organiser et apprendre en BusExp (2026)',
        evals: [
          ['QCM chapitre 1', 5, 'MCQ1'], ['QCM chapitre 3', 5, 'MCQ2'], ['QCM chapitre 4', 5, 'MCQ3'], ['QCM chapitre 5', 5, 'MCQ4'],
          ['QCM chapitre 9', 5, 'MCQ5'], ['QCM chapitres 7 & 8', 8, 'MCQ6'], ['QCM chapitres 10 & 11', 7, 'MCQ7'],
          ['Travaux de groupe', 40], ['Travail individuel (session poster)', 20]
        ]
      },
      {
        name: 'Investigating Business (projet interdisciplinaire)', code: '1704', ects: 3,
        source: 'Slide « Pondérations » du projet (rapport 60 % / oral 40 %, 3 ECTS)',
        evals: [
          ['Rapport – Business Exploration', 30], ['Rapport – Environnement juridique', 15],
          ['Rapport – Environnement économique', 15], ['Oral (jury de 3 professeurs)', 40]
        ]
      },
      {
        name: 'Environnement économique', code: '1721', ects: 2,
        source: 'Environnement économique – Chapitre 0 + export Aurion',
        evals: [['Examen partiel (chap. 0 à 3)', 30, 'MIDT'], ['Examen final', 70]]
      },
      {
        name: 'Processus de décision du consommateur', code: '1725', ects: 3,
        source: 'Consignes du cours 2026-2027 (3 ECTS)',
        evals: [['Examen partiel', 40, 'MIDT'], ['Examen final', 60]]
      },
      {
        name: 'Environnement juridique', code: '1722', ects: 2,
        source: 'Export Aurion (partiel 30 %) ; examen final supposé à 70 %',
        evals: [['Examen partiel', 30, 'MIDT'], ['Examen final (pondération supposée)', 70]]
      },
      {
        name: 'Méthodes quantitatives et mathématiques', code: '1726', ects: 4,
        source: 'Export Aurion (partiel 25 %) ; examen final supposé à 75 %',
        evals: [['Examen partiel', 25, 'MIDT'], ['Examen final (pondération supposée)', 75]]
      },
      {
        name: 'English for Business', code: '1728', ects: 2,
        source: 'English for Business 1728 – présentation 2026',
        evals: [
          ['Participation', 10, 'PARTN'], ['Grammar test 1', 8, 'EXERC1'], ['Grammar test 2', 8, 'EXERC2'], ['Grammar test 3', 8, 'EXERC3'],
          ['Final exam', 30], ['CONT1 – Individual presentation', 15, 'CONT1'], ['CONT2 – Successful Leader presentation', 21, 'CONT2']
        ]
      },
      {
        name: 'Academic & Professional Toolbox 1', code: '4041', ects: 2,
        source: 'Slides séminaire de lancement APTB',
        evals: [
          ['Projet Voltaire', 10], ['Career – CV + profil LinkedIn', 15], ['CC Philo (présentations / débat)', 15],
          ['CC Présentation orale (Com Orga)', 15, 'GPROJ1'], ['CC Participation / engagement', 5],
          ['Examen final – Com Orga', 30], ['Examen final – Philo', 10]
        ]
      },
      {
        name: 'IT Skills (Compétences bureautiques)', code: '1796', ects: 1,
        source: 'Kick-off IT Skills 1796 (5 × 0,4 pt + 1 pt + 17 pts sur 20)',
        evals: [
          ['Small test – bloc 1', 2], ['Small test – bloc 2', 2], ['Small test – bloc 3', 2],
          ['Small test – bloc 4', 2], ['Small test – bloc 5', 2], ['Devoir PowerPoint', 5], ['Examen final Excel', 85]
        ]
      },
      {
        name: 'Computing Logic', code: '4042', ects: 1,
        source: 'Computing Logic – Lecture 1',
        evals: [['Devoirs hebdomadaires (projets Scratch)', 25], ['Examen final (40 QCM)', 75]]
      },
      {
        name: 'Séminaire de Responsabilité', code: '1801', ects: 1,
        source: 'Syllabus étudiant 2026-2027',
        evals: [['Analyse SWOT + plan de développement', 85], ['Participation', 15]]
      },
      {
        name: 'Efficacité relationnelle et collective', code: '1723', ects: 2,
        source: "Code Aurion 1723 ; les épreuves dépendent de l'atelier (théâtre : participation 60 % + examen 40 % ; autre atelier : vidéo 30 %…), elles sont ajoutées à l'import",
        evals: []
      },
      {
        name: 'Global History', code: '1732', ects: 2,
        source: "Code Aurion 1732 ; les épreuves sont ajoutées à l'import Aurion",
        evals: []
      }
    ]
  },
  {
    id: 'pge-ba1-s2-2026', sem: 2,
    name: 'PGE Bachelor 1 — Semestre 2 (2026-2027)',
    note: "Matières et crédits ECTS relevés sur Aurion (Mes cours). Les évaluations et leurs pondérations sont ajoutées au fur et à mesure. Décoche les matières que tu ne suis pas.",
    subjects: [
      {
        name: 'Project Management', code: '1807', ects: 3,
        source: 'Supports du cours 2025-2026 sur mycourses (examens sur papier), à confirmer pour 2026-2027',
        evals: [['Examen partiel (séances 1 à 3)', 30, 'MIDT'], ['Examen final (séances 1 à 6)', 70]]
      },
      {
        name: 'Quantitative Methods for Economics and Finance', code: '3297', ects: 3,
        source: 'Supports du cours sur mycourses (partiel 40 %, final 50 %, 2 quiz à 5 %)',
        evals: [['Quiz 1', 5], ['Quiz 2', 5], ['Examen partiel (chapitres 1 à 4)', 40, 'MIDT'], ['Examen final', 50]]
      },
      {
        name: 'Financial Accounting Fundamentals', code: '3299', ects: 2,
        source: 'Supports du cours 2025-2026 sur mycourses (jeu 30 %, final 70 %), à confirmer pour 2026-2027',
        evals: [['Accounting game (groupe)', 30], ['Examen final', 70]]
      },
      {
        name: 'Inferential Statistics', code: '4043', ects: 2,
        source: 'Page du cours 2026-2027 sur mycourses (partiel 40 %, final 60 %)',
        evals: [['Examen partiel (mars)', 40, 'MIDT'], ['Examen final', 60]]
      },
      {
        name: 'Algorithmic Thinking and Programming Structures', code: '3298', ects: 2,
        source: 'Présentation du cours 2026-2027 (les deux examens sont sur papier)',
        evals: [['Examen partiel (sur papier)', 30, 'MIDT'], ['Examen final (sur papier)', 70]]
      },
      {
        name: 'Responsabilité juridique', code: '1808', ects: 2,
        source: 'Page du cours sur mycourses (mid-term 30 %, examen final 70 %)',
        evals: [['Mid-term (mi-semestre)', 30, 'MIDT'], ['Examen final', 70]]
      },
      { name: 'Sociologie', code: '1727', ects: 2, source: 'Aurion, « Mes cours » 2026-2027 ; évaluations à venir', evals: [] },
      { name: 'Créativité', code: '1809', ects: 2, source: 'Aurion, « Mes cours » 2026-2027 ; évaluations à venir', evals: [] },
      {
        name: 'Diversité', code: '1811', ects: 2,
        source: 'Syllabus étudiant 2026-2027 (ITC_1811)',
        evals: [['Contrôle continu (4 avatars culturels)', 20], ['Projet de groupe (COF SWOT)', 40], ['Examen final (QCM + dissertation)', 40]]
      },
      { name: 'Projet solidaire (projet interdisciplinaire)', code: '1729', ects: 2, source: 'Aurion, « Mes cours » 2026-2027 ; évaluations à venir', evals: [] },
      {
        name: 'English for Business S2', code: '1731', ects: 2,
        source: 'English for Business S2 1731 – Course Content & Weightings (mycourses)',
        evals: [
          ['Participation', 10, 'PARTN'], ['Grammar test 1', 8, 'EXERC1'], ['Grammar test 2', 8, 'EXERC2'], ['Grammar test 3', 8, 'EXERC3'],
          ['Final exam', 30, 'ENDT'], ['CONT1 – Individual product pitch video', 15, 'CONT1'], ['CONT2 – Group product launch and promotion proposal', 21, 'CONT2']
        ]
      },
      { name: 'LV1 – Espagnol', ects: null, ectsProvisoire: 2, source: 'Pas encore sur Aurion au 18/12/2026 : 2 ECTS supposés, comme au S1 (total du S2 : 30)', evals: [] },
      { name: 'LV2 – Chinois', code: '3481', ects: 0, source: 'Aurion, « Mes cours » 2026-2027 ; évaluations à venir', evals: [] },
      {
        name: 'Academic & Professional Toolbox 2', code: '4044', ects: 1,
        source: 'Consigne du devoir « Tribunal de l’IA » sur mycourses (30 %) ; les autres évaluations ne sont pas encore publiées',
        evals: [['Vidéo « Tribunal de l’IA » (groupe)', 30]]
      },
      {
        name: 'Advanced Excel', code: '1803', ects: 1, regroupe: 'Small test',
        source: 'Page du cours Advanced Excel sur mycourses, « Small tests » (4 × 0,5 pt + 18 pts sur 20)',
        evals: [['Small test 1', 2.5], ['Small test 2', 2.5], ['Small test 3', 2.5], ['Small test 4', 2.5], ['Examen final Excel', 90]]
      },
      { name: 'Robust and Fake Statistics in Business', code: '3525', ects: 1, source: 'Présentation du cours sur mycourses (examen final individuel, seule évaluation)', evals: [['Examen final', 100]] },
      { name: 'Introduction to Web Development', code: '1810', ects: 1, source: 'Aurion, « Mes cours » 2026-2027 ; évaluations à venir', evals: [] }
    ]
  }
];

// Crédits ECTS officiels relevés sur Aurion (« Mes cours », 2026-2027), par code de cours.
// Au chargement d'un compte, chaque matière reconnue (code Aurion des notes importées, nom du modèle
// ou intitulé Aurion) reçoit automatiquement ces crédits. Total S1 : 30 ECTS.
// « sem » : semestre du cours (1 par défaut).
window.ECTS_AURION = {
  version: '2026-12-03',
  source: 'Aurion IÉSEG — Mes cours 2026-2027',
  courses: [
    { code: '4041', ects: 2, aurion: 'Academic & Professional Toolbox I' },
    { code: '1720', ects: 3, aurion: 'Business Exploration' },
    { code: '3328', ects: 0, aurion: 'Chinois 2ème langue (niveau 1)' },
    { code: '1796', ects: 1, aurion: 'Compétences bureautiques' },
    { code: '4042', ects: 1, aurion: 'Computing Logic' },
    { code: '1723', ects: 2, aurion: 'Efficacité relationnelle et collective' },
    { code: '1728', ects: 2, aurion: 'English for Business S1' },
    { code: '1721', ects: 2, aurion: 'Environnement économique' },
    { code: '1722', ects: 2, aurion: 'Environnement juridique' },
    { code: '3402', ects: 2, aurion: 'Espagnol (niveau 3 BA S1)' },
    { code: '1732', ects: 2, aurion: 'Global History' },
    { code: '1726', ects: 4, aurion: 'Méthodes quantitatives et mathématiques' },
    { code: '1725', ects: 3, aurion: 'Processus de décision du consommateur' },
    { code: '1704', ects: 3, aurion: 'Projet interdisciplinaire : Investigating Business' },
    { code: '1801', ects: 1, aurion: 'Séminaire de responsabilité' },
    // Semestre 2 (total avec l'espagnol, pas encore sur Aurion : 30 ECTS)
    { code: '1807', sem: 2, ects: 3, aurion: 'Project Management' },
    { code: '3297', sem: 2, ects: 3, aurion: 'Quantitative Methods for Economics and Finance' },
    { code: '3299', sem: 2, ects: 2, aurion: 'Financial Accounting Fundamentals' },
    { code: '4043', sem: 2, ects: 2, aurion: 'Inferential Statistics' },
    { code: '3298', sem: 2, ects: 2, aurion: 'Algorithmic Thinking and Programming Structures' },
    { code: '1808', sem: 2, ects: 2, aurion: 'Responsabilité juridique' },
    { code: '1727', sem: 2, ects: 2, aurion: 'Sociologie' },
    { code: '1809', sem: 2, ects: 2, aurion: 'Créativité' },
    { code: '1811', sem: 2, ects: 2, aurion: 'Diversité' },
    { code: '1729', sem: 2, ects: 2, aurion: 'Projet interdisciplinaire : Projet solidaire' },
    { code: '1731', sem: 2, ects: 2, aurion: 'English for Business S2' },
    { code: '3481', sem: 2, ects: 0, aurion: 'Chinois 2ème langue (niveau 1)' },
    { code: '4044', sem: 2, ects: 1, aurion: 'Academic & Professional Toolbox II' },
    { code: '1803', sem: 2, ects: 1, aurion: 'Advanced Excel' },
    { code: '3525', sem: 2, ects: 1, aurion: 'Robust and Fake Statistics in Business' },
    { code: '1810', sem: 2, ects: 1, aurion: 'Introduction to Web Development' }
  ]
};
