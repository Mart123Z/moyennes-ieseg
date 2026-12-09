// Configuration Firebase.
// Depuis le transfert, Mieseg (ex-Moyennes IESEG) utilise le projet « admifreeble » : les mêmes comptes
// qu'Admifreeble, Scrollib et SAiM. Ces valeurs ne sont pas secrètes : la sécurité repose
// sur les règles Firestore (firestore.rules).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDphG7z-rBcFTHbVhTxhS5HkJmEQZcLr7s",
  authDomain: "admifreeble.firebaseapp.com",
  projectId: "admifreeble",
  storageBucket: "admifreeble.firebasestorage.app",
  messagingSenderId: "495724898019",
  appId: "1:495724898019:web:273f796dc85244f34207d6"
};

// Ancien projet « moyennes-ieseg », gardé intact et en lecture seule : il sert uniquement
// à récupérer les notes des anciens comptes (menu Compte → Récupérer mes anciennes notes).
// Ne pas supprimer ce projet dans Firebase tant que des élèves n'ont pas récupéré leurs notes.
window.LEGACY_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCaG2Vb39Yb9EkcFYjuhcl-iBL916NO5ig",
  authDomain: "moyennes-ieseg.firebaseapp.com",
  projectId: "moyennes-ieseg",
  storageBucket: "moyennes-ieseg.firebasestorage.app",
  messagingSenderId: "84711320060",
  appId: "1:84711320060:web:2fb06399754bf495ab2a79"
};
