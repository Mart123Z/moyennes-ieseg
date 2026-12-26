// Mieseg — interface
'use strict';
{
  const $ = s => document.querySelector(s);
  const PALETTE = ['#16324f', '#e4572e', '#3a86b4', '#f2a541', '#2a9d8f', '#8e5ea2', '#c44569', '#6c8a3a', '#5c6b7a', '#d17a22'];
  const REST = '#d5dde5';
  const isDark = () => document.documentElement.dataset.theme === 'dark' || (matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light');
  const col = (i, pdf = false) => (i % PALETTE.length === 0 && !pdf && isDark()) ? '#7fb7d6' : PALETTE[i % PALETTE.length];
  const state = { user: null, subjects: [], mode: 'login', charts: [], viewer: null };

  // ---------- Utilitaires ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 2) => n == null || !Number.isFinite(n) ? '–' : n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtP = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  const parseNum = v => Number(String(v).replace(',', '.').trim());
  const ICON = {
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    com: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11h-9l-5 4v-4H4Z"/><path d="M8 9h8"/><path d="M8 12h5"/></svg>'
  };

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // ---------- Firebase ----------
  const CFG = window.FIREBASE_CONFIG || {};
  const configured = !!(window.fb && CFG.apiKey && !String(CFG.apiKey).includes('A_REMPLACER'));
  let auth = null, db = null;
  if (configured) {
    const app = fb.initializeApp(CFG);
    auth = fb.getAuth(app);
    auth.languageCode = 'fr';
    db = fb.getFirestore(app);
    if (window.FIREBASE_EMULATOR) {
      fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      fb.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    }
  }
  // Comptes Admifreeble : nom d'utilisateur → adresse fictive (aucun e-mail n'est jamais envoyé).
  // Les comptes parents, eux, gardent une vraie adresse e-mail.
  const ADMI_DOMAIN = 'fiches-ieseg.example.com';
  const isAdmiMail = m => String(m || '').toLowerCase().endsWith('@' + ADMI_DOMAIN);
  const loginEmail = v => { v = String(v || '').trim(); return v.includes('@') ? v : v.toLowerCase() + '@' + ADMI_DOMAIN; };
  // Toutes les données de ce site vivent dans des collections à part du projet Admifreeble :
  // mieseg/{uid} (+ subjects, viewers) et miesegParents/{uid}. Admifreeble, Scrollib et SAiM n'y touchent pas.
  const ROOT = 'mieseg', PARENTS = 'miesegParents';
  const BAD_LOGIN = "Nom d'utilisateur (ou e-mail) ou mot de passe incorrect.";
  const ERR = {
    'auth/email-already-in-use': "Ce nom d'utilisateur est déjà pris.",
    'auth/invalid-email': "Nom d'utilisateur ou adresse e-mail invalide.",
    'auth/missing-email': "Indique ton nom d'utilisateur.",
    'auth/weak-password': 'Le mot de passe doit faire au moins 6 caractères.',
    'auth/missing-password': 'Indique ton mot de passe.',
    'auth/invalid-credential': BAD_LOGIN, 'auth/wrong-password': BAD_LOGIN, 'auth/user-not-found': BAD_LOGIN,
    'auth/too-many-requests': 'Trop de tentatives. Réessaie dans quelques minutes.',
    'auth/network-request-failed': 'Pas de connexion internet.',
    'auth/requires-recent-login': 'Par sécurité, reconnecte-toi puis réessaie.',
    'permission-denied': 'Action refusée (données invalides ou session expirée).',
    'unavailable': 'Serveur injoignable, vérifie ta connexion.'
  };
  const friendly = e => new Error(ERR[e && e.code] || (e && !e.code && e.message) || 'Une erreur est survenue.');

  // ---------- Écran de connexion commun (connexion.js, identique dans les 5 dépôts) ----------
  // Remplace l'ancien formulaire (#auth, gardé caché pour la fenêtre « Mot de passe oublié »).
  const gateP = import('./connexion.js?v=2').then(m => m.createGate({
    el: (() => { const d = document.createElement('div'); d.dataset.state = 'loading'; document.body.appendChild(d); return d; })(),
    app: { key: 'mie', name: 'Mieseg', logo: ($('#auth .g-logo') || {}).outerHTML || '',
      sub: "Tes notes et tes moyennes. Ancien compte Mieseg : connecte-toi avec ton compte Admifreeble, puis récupère tes notes depuis le menu." },
    api: {
      signIn: async (email, pass) => {
        if (!configured) throw { userMessage: 'Configuration Firebase manquante.' };
        try { await fb.signInWithEmailAndPassword(auth, email, pass); }
        catch (err) {
          // Identifiants refusés : si c'est un compte de l'ancien site, on explique quoi faire
          const hint = !isAdmiMail(email) && /invalid-credential|wrong-password|user-not-found/.test(err.code || '') ? await legacyLoginHint(email, pass) : null;
          if (hint) throw { userMessage: hint };
          throw err;
        }
      },
      createUser: async (e, p) => (await fb.createUserWithEmailAndPassword(auth, e, p)).user,
      setName: (u, n) => fb.updateProfile(u, { displayName: n }),
      resetPassword: e => fb.sendPasswordResetEmail(auth, e),
      signOut: () => fb.signOut(auth)
    },
    // Même document de départ que celui créé par Admifreeble
    onStudentCreated: (u, name) => fb.setDoc(fb.doc(db, 'users', u.uid), { name, created: Date.now(), data: {} }, { merge: true }).catch(() => {})
  }));
  const gateDo = f => gateP.then(f).catch(() => { $('#auth').hidden = false; });
  async function run(fn) { try { return await fn(); } catch (e) { throw friendly(e); } }

  const round2 = n => Math.round(n * 100) / 100;
  function checkSubject(name, credits) {
    name = String(name || '').trim().slice(0, 100);
    if (!name) throw new Error('Donne un nom à la matière.');
    if (!Number.isFinite(credits) || credits < 0 || credits > 60) throw new Error('Les crédits doivent être compris entre 0 et 60.');
    return { name, credits: round2(credits) };
  }
  function checkGrade(label, value, weight, allowEmpty = false) {
    label = String(label || '').trim().slice(0, 100) || 'Note';
    if (value === null && allowEmpty) {
      if (!Number.isFinite(weight) || weight <= 0 || weight > 100) throw new Error('Le pourcentage doit être compris entre 0 et 100.');
      return { label, value: null, weight: round2(weight) };
    }
    if (!Number.isFinite(value) || value < 0 || value > 20) throw new Error('La note doit être comprise entre 0 et 20.');
    if (!Number.isFinite(weight) || weight <= 0 || weight > 100) throw new Error('Le pourcentage doit être compris entre 0 et 100.');
    return { label, value: round2(value), weight: round2(weight) };
  }
  // ---------- Semestres ----------
  // Le semestre d'une matière est porté par sa position : S1 = 0 à 999, S2 = 1000 à 1999, etc.
  // Les matières créées avant l'arrivée du S2 restent donc en S1, et les règles Firestore ne changent pas.
  const SEM_STEP = 1000, SEM_ON = [1, 2];
  const semOf = s => Math.floor((s.position || 0) / SEM_STEP) + 1;
  const mine = (sem = state.sem) => state.subjects.filter(s => semOf(s) === sem);
  const nextPosition = sem => mine(sem).reduce((m, s) => Math.max(m, s.position || 0), (sem - 1) * SEM_STEP) + 1;
  const tplOf = sem => (window.SEMESTER_TEMPLATES || []).find(t => t.sem === sem);
  try { const n = Number(localStorage.getItem('mieseg-sem')); state.sem = SEM_ON.includes(n) ? n : 1; } catch { state.sem = 1; }
  function setSem(n) {
    state.sem = n;
    try { localStorage.setItem('mieseg-sem', String(n)); } catch { /* ignoré */ }
  }
  function renderSem() {
    document.querySelectorAll('#sems .sem').forEach(b => {
      const on = b.dataset.sem === 'S' + state.sem;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-semlab]').forEach(x => { x.textContent = 'S' + state.sem; });
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const dataUid = () => state.viewer ? state.viewer.studentUid : state.user.uid;
  const subjCol = () => fb.collection(db, ROOT, dataUid(), 'subjects');
  const subjRef = id => fb.doc(db, ROOT, dataUid(), 'subjects', id);
  const store = {
    list: () => run(async () => {
      const snap = await fb.getDocs(fb.query(subjCol(), fb.orderBy('position')));
      return snap.docs.map(d => { const x = d.data(); return { id: d.id, name: x.name, credits: x.credits, position: x.position, grades: x.grades || [] }; });
    }),
    addSubject: (data, grades = [], sem = state.sem) => run(async () => {
      const position = nextPosition(sem);
      const ref = await fb.addDoc(subjCol(), { ...data, position, grades });
      return { id: ref.id, ...data, position, grades };
    }),
    updateSubject: (s, data) => run(() => fb.updateDoc(subjRef(s.id), data)),
    deleteSubject: s => run(() => fb.deleteDoc(subjRef(s.id))),
    saveGrades: (s, grades) => run(() => fb.updateDoc(subjRef(s.id), { grades }))
  };

  // ---------- Calculs ----------
  const isGraded = g => g.value !== null && g.value !== undefined;
  function stats(s) {
    const graded = s.grades.filter(isGraded);
    const w = graded.reduce((a, g) => a + g.weight, 0);          // % déjà noté
    const planned = s.grades.reduce((a, g) => a + g.weight, 0);  // % prévu (noté + à venir)
    const pts = graded.reduce((a, g) => a + g.value * g.weight, 0);
    const avg = w > 0 ? pts / w : null;
    const target = getTarget();
    let need = null;
    if (w > 0 && w < 100) need = (target * 100 - pts) / (100 - w);
    return { w, planned, pts, avg, need, nGraded: graded.length, rest: Math.max(0, 100 - w), unplanned: Math.max(0, 100 - planned) };
  }
  function overall() {
    let sum = 0, cr = 0, n = 0;
    mine().forEach(s => {
      const { avg } = stats(s);
      if (avg != null && s.credits > 0) { sum += avg * s.credits; cr += s.credits; n++; }
    });
    return { avg: cr > 0 ? sum / cr : null, credits: cr, n };
  }
  // ---------- Évolution dans le temps ----------
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const validDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !isNaN(Date.parse(v)) ? v : null;
  const fmtDate = (iso, long = false) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: '2-digit', month: '2-digit' });
  // Moyenne d'une matière / générale en ne comptant que les notes connues à la date D (les notes sans date comptent toujours)
  function avgAt(s, D) {
    const gs = s.grades.filter(g => isGraded(g) && (!g.date || g.date <= D));
    const w = gs.reduce((a, g) => a + g.weight, 0);
    return w > 0 ? gs.reduce((a, g) => a + g.value * g.weight, 0) / w : null;
  }
  function history(subjectId = 'all') {
    const subs = subjectId === 'all' ? mine() : state.subjects.filter(s => s.id === subjectId);
    const dates = [...new Set(subs.flatMap(s => s.grades.filter(g => isGraded(g) && g.date).map(g => g.date)))].sort();
    const undated = subs.some(s => s.grades.some(g => isGraded(g) && !g.date));
    if (!dates.length && undated) dates.push(todayISO());
    return dates.map(D => {
      let v;
      if (subjectId !== 'all') v = avgAt(subs[0], D);
      else {
        let sum = 0, cr = 0;
        subs.forEach(s => { const a = avgAt(s, D); if (a != null && s.credits > 0) { sum += a * s.credits; cr += s.credits; } });
        v = cr > 0 ? sum / cr : null;
      }
      return { date: D, value: v };
    }).filter(p => p.value != null);
  }

  function getTarget() {
    const v = parseNum($('#target').value);
    return Number.isFinite(v) && v >= 0 && v <= 20 ? v : 10;
  }

  // ---------- Dialogue ----------
  function dialog({ title, html, ok = 'Valider', danger = false, read, cancel = true }) {
    const d = $('#dlg');
    $('#dlg-title').textContent = title;
    $('#dlg-body').innerHTML = html;
    $('#dlg-error').textContent = '';
    const okBtn = $('#dlg-ok');
    okBtn.textContent = ok; okBtn.className = 'btn ' + (danger ? 'danger' : 'primary');
    $('#dlg-cancel').hidden = !cancel;
    return new Promise(resolve => {
      const onSubmit = async e => {
        if (e.submitter && e.submitter.value === 'cancel') return;
        e.preventDefault();
        try {
          const val = read ? await read() : true;
          cleanup(); d.close(); resolve(val);
        } catch (err) { $('#dlg-error').textContent = err.message; }
      };
      const onClose = () => { if (d.open) return; cleanup(); resolve(null); };
      const cleanup = () => { $('#dlg-form').removeEventListener('submit', onSubmit); d.removeEventListener('close', onClose); };
      $('#dlg-form').addEventListener('submit', onSubmit);
      d.addEventListener('close', onClose);
      d.showModal();
      const first = d.querySelector('#dlg-body input'); if (first) first.focus();
    });
  }
  const confirmBox = (title, text, ok = 'Supprimer') =>
    dialog({ title, html: `<p>${esc(text)}</p>`, ok, danger: true });

  // ---------- Authentification ----------
  // Connexion uniquement : les comptes se créent sur Admifreeble (comme pour Scrollib et SAiM)
  function setMode(mode) {
    state.mode = 'login';
    $('#auth-error').textContent = '';
  }
  function showAuth() {
    state.user = null; state.subjects = []; state.viewer = null;
    document.body.classList.remove('viewer');
    destroyCharts();
    $('#app').hidden = true; $('#auth').hidden = true;
    gateDo(g => g.show('form', ''));
  }
  async function showApp(u) {
    state.user = { uid: u.uid, email: u.email, name: u.displayName || u.email.split('@')[0] };
    gateP.then(() => import('./connexion.js?v=2')).then(m => m.syncProfile(u)).catch(() => {});   // profil commun (identifiant, e-mail)
    $('#auth').hidden = true; $('#app').hidden = false;
    gateDo(g => g.show('off'));
    $('#legacy-notice').hidden = true;
    $('#hello').textContent = `Bonjour ${state.user.name}`;
    state.subjects = [];
    state.viewer = null;
    try {
      const snap = await fb.getDoc(fb.doc(db, PARENTS, u.uid));
      if (snap.exists()) state.viewer = { studentUid: snap.data().studentUid, studentName: snap.data().studentName || "l'étudiant" };
    } catch { /* règles non mises à jour ou pas un compte parent : compte étudiant */ }
    // Compte parent sans enfant relié : rien à afficher ici, on l'envoie vers son espace parent
    if (!state.viewer && !isAdmiMail(u.email)) {
      $('#app').hidden = true;
      gateDo(g => g.parent(u, "Aucun enfant n'est encore relié à ton compte. Dans ton espace parent, crée le compte de ton enfant ou donne-lui ton code parent : ses notes apparaîtront ici."));
      return;
    }
    document.body.classList.toggle('viewer', !!state.viewer);
    $('#evo-title').textContent = state.viewer ? `Évolution de la moyenne de ${state.viewer.studentName}` : 'Évolution de ta moyenne';
    if (state.viewer) {
      $('#viewer-name').textContent = state.viewer.studentName;
      $('#ects-notice').hidden = true;
    }
    render();
    if (!await loadSubjects()) return;
    if (state.viewer) return; // un parent ne modifie jamais les données
    showLegacyNotice();
    try {
      const n = await syncEcts();
      if (n) { render(); toast(`Crédits ECTS mis à jour pour ${n} matière${n > 1 ? 's' : ''} (Aurion)`); }
    } catch (err) { console.warn('Synchronisation ECTS impossible', err); }
  }

  async function loadSubjects() {
    try { state.subjects = await store.list(); delete $('#viewer-empty-text').dataset.locked; render(); return true; }
    catch (err) {
      if (state.viewer) {
        $('#viewer-empty-text').dataset.locked = '1';
        state.subjects = []; render();
        $('#viewer-empty-text').textContent = `L'accès aux notes de ${state.viewer.studentName} a été retiré ou n'est plus disponible.`;
      }
      else toast(err.message);
      return false;
    }
  }
  // Le parent voit les nouvelles notes quand il revient sur l'onglet
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && state.viewer && state.user) loadSubjects(); });

  $('#auth-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!configured) return;
    const btn = $('#auth-submit'); btn.disabled = true;
    $('#auth-error').textContent = '';
    try {
      const id = $('#f-email').value.trim(), pass = $('#f-pass').value;
      {
        if (!id) throw new Error("Indique ton nom d'utilisateur Admifreeble.");
        try { await fb.signInWithEmailAndPassword(auth, loginEmail(id), pass); }
        catch (err) {
          // Identifiants refusés : si c'est un compte de l'ancien site, on explique quoi faire
          const hint = id.includes('@') && /invalid-credential|wrong-password|user-not-found/.test(err.code || '') ? await legacyLoginHint(id, pass) : null;
          if (hint) throw new Error(hint);
          throw friendly(err);
        }
      }
      $('#f-pass').value = '';
    } catch (err) { $('#auth-error').textContent = err.message; }
    finally { btn.disabled = false; }
  });
  $('#forgot').addEventListener('click', async () => {
    if (!configured) return;
    const v = $('#f-email').value.trim();
    const ok = await dialog({
      title: 'Mot de passe oublié',
      html: `<p><strong>Compte Admifreeble (étudiant)</strong> : il n'a pas d'adresse e-mail, donc pas de lien de réinitialisation. Demande un nouveau mot de passe à l'administrateur d'Admifreeble.</p>
             <p><strong>Compte parent</strong> : entre ton adresse e-mail, tu vas recevoir un lien pour choisir un nouveau mot de passe.</p>
             <label class="field">Adresse e-mail du parent<input id="d-mail" type="email" autocomplete="email" value="${esc(v.includes('@') ? v : '')}"></label>`,
      ok: 'Envoyer le lien',
      read: async () => {
        const m = $('#d-mail').value.trim();
        if (!m.includes('@') || isAdmiMail(m)) throw new Error('Entre une adresse e-mail de parent.');
        await run(() => fb.sendPasswordResetEmail(auth, m)); return true;
      }
    });
    if (ok) toast('E-mail envoyé (pense à vérifier tes spams).');
  });

  // ---------- Transfert depuis l'ancien site (projet Firebase « moyennes-ieseg ») ----------
  // L'ancien projet n'est JAMAIS modifié : on s'y connecte dans une application Firebase
  // séparée et en mémoire, on lit les notes, puis on se déconnecte.
  const LEGACY = window.LEGACY_FIREBASE_CONFIG;
  async function withLegacy(email, pass, fn) {
    if (!LEGACY) throw new Error("L'ancien site n'est plus configuré.");
    const app = fb.initializeApp(LEGACY, 'ancien-' + Date.now());
    const la = fb.getAuth(app); la.languageCode = 'fr';
    const ldb = fb.getFirestore(app);
    if (window.FIREBASE_EMULATOR) {
      fb.connectAuthEmulator(la, 'http://127.0.0.1:9099', { disableWarnings: true });
      fb.connectFirestoreEmulator(ldb, '127.0.0.1', 8080);
    }
    try {
      await fb.setPersistence(la, fb.inMemoryPersistence);
      const cred = await fb.signInWithEmailAndPassword(la, email, pass);
      return await fn(cred.user, ldb);
    } finally {
      try { await fb.signOut(la); } catch { /* ignoré */ }
      try { await fb.deleteApp(app); } catch { /* ignoré */ }
    }
  }
  // Après un échec de connexion avec une adresse e-mail : est-ce un compte de l'ancien site ?
  async function legacyLoginHint(email, pass) {
    try {
      return await withLegacy(email, pass, async (u, ldb) => {
        let parent = false;
        try { parent = (await fb.getDoc(fb.doc(ldb, 'parents', u.uid))).exists(); } catch { /* ignoré */ }
        return parent
          ? "Ce compte parent vient de l'ancien site. Depuis le transfert, l'étudiant doit recréer ton accès (Compte → Comptes parents), puis te transmettre tes nouveaux identifiants."
          : "Ce sont les identifiants de ton ancien compte. Connecte-toi d'abord avec ton compte Admifreeble (nom d'utilisateur), puis clique sur « Récupérer mes anciennes notes » et entre ces identifiants : tes notes seront transférées.";
      });
    } catch { return null; }
  }
  const metaRef = () => fb.doc(db, ROOT, state.user.uid);
  async function importLegacy(email, pass) {
    return withLegacy(email, pass, async (u, ldb) => {
      let parent = false;
      try { parent = (await fb.getDoc(fb.doc(ldb, 'parents', u.uid))).exists(); } catch { /* ignoré */ }
      if (parent) throw new Error("C'est un compte parent : il n'a pas de notes à récupérer. Entre les identifiants de l'ancien compte étudiant.");
      const snap = await fb.getDocs(fb.collection(ldb, 'users', u.uid, 'subjects'));
      let nParents = 0;
      try { nParents = (await fb.getDocs(fb.collection(ldb, 'users', u.uid, 'viewers'))).size; } catch { /* ignoré */ }
      const old = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.position || 0) - (b.position || 0));
      if (!old.length) throw new Error("Aucune matière n'a été trouvée sur cet ancien compte.");
      // Copie à l'identique (mêmes identifiants de matière) : refaire le transfert met à jour sans créer de doublons.
      const have = new Map(state.subjects.map(s => [s.id, s]));
      let pos = nextPosition(1) - 1;   // l'ancien site ne connaissait que le S1
      const items = old.map(x => ({
        id: x.id,
        data: {
          name: String(x.name || 'Matière').slice(0, 100),
          credits: Number.isFinite(x.credits) ? Math.min(60, Math.max(0, x.credits)) : 0,
          position: have.has(x.id) ? have.get(x.id).position : ++pos,
          grades: Array.isArray(x.grades) ? x.grades.slice(0, 50) : []
        }
      }));
      for (let i = 0; i < items.length; i += 400) {
        await run(async () => {
          const batch = fb.writeBatch(db);
          items.slice(i, i + 400).forEach(it => batch.set(subjRef(it.id), it.data));
          await batch.commit();
        });
      }
      const nGrades = items.reduce((a, it) => a + it.data.grades.length, 0);
      try { await fb.setDoc(metaRef(), { legacyEmail: email.slice(0, 200), legacyUid: u.uid, importedAt: new Date().toISOString(), subjects: items.length, grades: nGrades }); } catch { /* information seulement */ }
      return { nSubjects: items.length, nGrades, nParents };
    });
  }
  async function openLegacyImport() {
    const had = state.subjects.length;
    const res = await dialog({
      title: 'Récupérer mes anciennes notes', ok: 'Récupérer mes notes',
      html: `<p>Entre l'<strong>adresse e-mail</strong> et le <strong>mot de passe</strong> de ton ancien compte (celui d'avant le transfert). Tes matières, tes notes et leurs dates sont copiées sur ton compte Admifreeble, donc ton graphique d'évolution est conservé.</p>
        ${had ? `<p class="muted small">Tes ${had} matière${had > 1 ? 's' : ''} actuelle${had > 1 ? 's' : ''} ne ${had > 1 ? 'sont' : 'est'} pas effacée${had > 1 ? 's' : ''} : les anciennes s'ajoutent à côté.</p>` : ''}
        <label class="field">E-mail de l'ancien compte<input id="l-mail" type="email" autocomplete="off" inputmode="email"></label>
        <label class="field">Mot de passe de l'ancien compte<input id="l-pass" type="password" autocomplete="off"></label>
        <button type="button" class="link" id="l-forgot">Ancien mot de passe oublié ?</button>
        <p class="muted small">L'ancien compte n'est ni modifié ni supprimé : tu peux refaire le transfert plus tard sans créer de doublons.</p>`,
      read: async () => {
        const m = $('#l-mail').value.trim(), p = $('#l-pass').value;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) throw new Error("Entre l'adresse e-mail de ton ancien compte.");
        if (!p) throw new Error('Entre le mot de passe de ton ancien compte.');
        try { return await importLegacy(m, p); }
        catch (err) { throw /invalid-credential|wrong-password|user-not-found/.test(err.code || '') ? new Error("E-mail ou mot de passe de l'ancien compte incorrect.") : friendly(err); }
      }
    });
    if (!res) return;
    await loadSubjects();
    try { const n = await syncEcts(); if (n) render(); } catch { /* ignoré */ }
    $('#legacy-notice').hidden = true;
    toast(`${res.nSubjects} matière${res.nSubjects > 1 ? 's' : ''} et ${res.nGrades} note${res.nGrades > 1 ? 's' : ''} récupérée${res.nGrades > 1 ? 's' : ''}`);
    if (res.nParents) await dialog({
      title: 'Notes récupérées', ok: 'Compris', cancel: false,
      html: `<p>Tu avais ${res.nParents} accès parent sur l'ancien site. Les anciens identifiants parents ne fonctionnent plus : recrée-les dans <strong>Compte → Comptes parents</strong> et transmets les nouveaux identifiants.</p>`
    });
  }
  // Bouton « mot de passe oublié » de l'ancien compte : e-mail envoyé par l'ancien projet
  document.addEventListener('click', async e => {
    if (e.target.id !== 'l-forgot') return;
    const m = $('#l-mail').value.trim();
    if (!m.includes('@')) { $('#dlg-error').textContent = "Entre d'abord l'adresse e-mail de ton ancien compte."; return; }
    const app = fb.initializeApp(LEGACY, 'reset-' + Date.now());
    try { const la = fb.getAuth(app); la.languageCode = 'fr'; await fb.sendPasswordResetEmail(la, m); $('#dlg-error').textContent = ''; toast('E-mail envoyé pour ton ancien compte (pense aux spams).'); }
    catch (err) { $('#dlg-error').textContent = friendly(err).message; }
    finally { try { await fb.deleteApp(app); } catch { /* ignoré */ } }
  });
  async function showLegacyNotice() {
    let done = false;
    try { done = (await fb.getDoc(metaRef())).exists(); } catch { /* ignoré */ }
    let closed = false; try { closed = localStorage.getItem('legacyNoticeClosed:' + state.user.uid) === '1'; } catch { /* ignoré */ }
    $('#legacy-notice').hidden = done || closed;
  }
  $('#legacy-open').addEventListener('click', () => openLegacyImport().catch(err => toast(err.message)));
  $('#legacy-close').addEventListener('click', () => {
    $('#legacy-notice').hidden = true;
    try { localStorage.setItem('legacyNoticeClosed:' + state.user.uid, '1'); } catch { /* ignoré */ }
  });

  // ---------- Rendu ----------
  function destroyCharts() { state.charts.forEach(c => c.destroy()); state.charts = []; }

  function renderSummary() {
    const o = overall();
    $('#gpa').textContent = fmt(o.avg);
    $('#sum-meta').textContent = !mine().length ? 'Ajoute une matière pour commencer.'
      : o.n === 0 ? (state.viewer ? 'Pas encore de note.' : 'Ajoute des notes pour voir ta moyenne.')
      : `${o.n} matière${o.n > 1 ? 's' : ''} notée${o.n > 1 ? 's' : ''} · ${fmtP(o.credits)} crédits ECTS pris en compte`;
    const target = getTarget();
    $('#sum-bars').innerHTML = mine().map(s => {
      const { avg } = stats(s);
      const pct = avg == null ? 0 : avg / 20 * 100;
      return `<div class="bar"><span class="nm" title="${esc(s.name)}">${esc(s.name)}</span>
        <span class="tr"><span class="fl${avg != null && avg < target ? ' low' : ''}" style="width:${pct}%"></span><span class="tk" style="left:${target / 20 * 100}%"></span></span>
        <span class="vl">${fmt(avg)}</span></div>`;
    }).join('');
  }

  function needText(st) {
    if (st.w <= 0 || st.w >= 100) return '';
    const t = fmtP(getTarget());
    if (st.need <= 0) return `<p class="need">Objectif ${t}/20 <strong>déjà assuré</strong>, quoi qu'il arrive sur les ${fmtP(st.rest)} % restants.</p>`;
    if (st.need > 20) return `<p class="need">Objectif ${t}/20 hors d'atteinte : il faudrait ${fmt(st.need)}/20 sur les ${fmtP(st.rest)} % restants.</p>`;
    return `<p class="need">Pour finir à ${t}/20, il ${state.viewer ? '' : 'te '}faut <strong>${fmt(st.need)}/20</strong> en moyenne sur les ${fmtP(st.rest)} % restants.</p>`;
  }

  function sparkHTML(s) {
    const pts = history(s.id);
    if (pts.length < 2) return '';
    const W = 200, H = 44, vs = pts.map(p => p.value);
    const lo = Math.min(...vs, getTarget()) - 0.5, hi = Math.max(...vs, getTarget()) + 0.5;
    const ts = pts.map(p => Date.parse(p.date + 'T12:00:00')), t0 = ts[0], t1 = ts[ts.length - 1];
    const X = t => 4 + (t - t0) / ((t1 - t0) || 1) * (W - 8), Y = v => H - 4 - (v - lo) / (hi - lo) * (H - 8);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(ts[i]).toFixed(1)} ${Y(p.value).toFixed(1)}`).join('');
    const diff = vs[vs.length - 1] - vs[0];
    return `<div class="spark"><span>Évolution</span>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Évolution de la moyenne de ${esc(s.name)}"><line x1="0" x2="${W}" y1="${Y(getTarget()).toFixed(1)}" y2="${Y(getTarget()).toFixed(1)}" class="sp-t"/><path d="${d}" class="sp-l"/></svg>
      <strong class="${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '+' : '−'}${fmt(Math.abs(diff))}</strong></div>`;
  }
  function cardHTML(s) {
    const ro = !!state.viewer;
    const st = stats(s);
    const over = st.planned > 100.001;
    // Appréciation de l'enseignant (import Aurion) : logo à côté de la note, texte déplié sous la ligne
    const hasCom = g => !!g.com && isGraded(g);
    const comId = g => `com-${s.id}-${g.id}`;
    const comBtn = g => hasCom(g) ? `<button type="button" class="icon-btn com-btn" data-com="${esc(comId(g))}" aria-expanded="false" aria-controls="${esc(comId(g))}" title="Appréciation de l'enseignant" aria-label="Appréciation de l'enseignant : ${esc(g.label)}">${ICON.com}</button>` : '';
    const comRow = g => hasCom(g) ? `<tr class="com-row" id="${esc(comId(g))}" hidden><td colspan="${ro ? 3 : 4}"><div class="com"><p>${esc(g.com)}</p>${g.prof ? `<small>${esc(g.prof)}</small>` : ''}</div></td></tr>` : '';
    const rows = s.grades.map((g, i) => `<tr${isGraded(g) ? '' : ' class="todo"'}>
        <td class="lbl"><span class="dot" style="background:${col(i)}"></span>${esc(g.label)}${g.avg ? ' <span class="muted small" title="Aurion a donné une seule note pour tous les tests : leur moyenne">(moyenne)</span>' : ''}</td>
        <td class="n">${comBtn(g)}${isGraded(g) ? fmt(g.value) : ro ? '<span class="pill ro">à venir</span>' : `<button class="pill" data-act="edit-grade" data-s="${s.id}" data-g="${g.id}">à venir</button>`}</td><td class="n">${fmtP(g.weight)} %</td>
        ${ro ? '' : `<td class="act"><button class="icon-btn" data-act="edit-grade" data-s="${s.id}" data-g="${g.id}" aria-label="Modifier ${esc(g.label)}">${ICON.edit}</button><button class="icon-btn" data-act="del-grade" data-s="${s.id}" data-g="${g.id}" aria-label="Supprimer ${esc(g.label)}">${ICON.del}</button></td>`}
      </tr>${comRow(g)}`).join('');
    return `<article class="card" data-id="${s.id}">
      <div class="card-head">
        <div><h3>${esc(s.name)}</h3><div class="sub">${fmtP(s.credits)} crédit${s.credits > 1 ? 's' : ''} ECTS · ${st.nGraded}/${s.grades.length} note${s.grades.length > 1 ? 's' : ''}</div>
          ${infosOf(s) ? `<button type="button" class="infos-btn" data-infos="${s.id}" aria-haspopup="dialog" aria-label="Infos pratiques sur les notes de ${esc(s.name)}">${ICON.info}Infos pratiques</button>` : ''}</div>
        ${ro ? '' : `<div class="card-tools">
          <button class="icon-btn" data-act="edit-subject" data-s="${s.id}" aria-label="Modifier la matière">${ICON.edit}</button>
          <button class="icon-btn" data-act="del-subject" data-s="${s.id}" aria-label="Supprimer la matière">${ICON.del}</button>
        </div>`}
      </div>
      <div class="card-body">
        <div class="donut"><canvas id="c-${s.id}" role="img" aria-label="Répartition des notes de ${esc(s.name)}"></canvas>
          <div class="ctr"><span class="avg${st.avg != null && st.avg < getTarget() ? ' low' : ''}">${fmt(st.avg)}</span><small>/20</small></div></div>
        <div class="facts">
          <div>Déjà noté : <strong>${fmtP(st.w)} %</strong> sur 100 %${st.planned > st.w ? ` <span class="muted">(${fmtP(st.planned)} % prévu)</span>` : ''}</div>
          <div class="meter${over ? ' over' : ''}"><span style="width:${Math.min(100, st.w)}%"></span><i style="width:${Math.max(0, Math.min(100, st.planned) - Math.min(100, st.w))}%"></i></div>
          ${sparkHTML(s)}
          ${over ? `<p class="warn">Attention : le total des évaluations dépasse 100 % (${fmtP(st.planned)} %).</p>` : needText(st)}
        </div>
      </div>
      ${s.grades.length ? `<table><thead><tr><th>Évaluation</th><th class="n">Note /20</th><th class="n">Poids</th>${ro ? '' : '<th></th>'}</tr></thead><tbody>${rows}</tbody></table>`
        : `<p class="none">Pas encore d'évaluation.${ro ? '' : ' Ajoute la première ci-dessous.'}</p>`}
      ${ro ? '' : `<form class="inline" data-s="${s.id}" novalidate>
        <label>Évaluation<input name="label" maxlength="100" placeholder="ex. Partiel"></label>
        <label>Note /20<input name="value" inputmode="decimal" placeholder="14,5" required></label>
        <label>Poids %<input name="weight" inputmode="decimal" placeholder="${st.unplanned > 0 && st.unplanned < 100 ? fmtP(st.unplanned) : '40'}" required></label>
        <label>Date<input name="date" type="date" value="${todayISO()}" max="${todayISO()}"></label>
        <button class="btn primary" type="submit">Ajouter</button>
      </form>`}
    </article>`;
  }

  function donutConfig(s, { animate = true, forPdf = false } = {}) {
    const st = stats(s);
    const data = s.grades.map(g => g.weight);
    const colors = s.grades.map((g, i) => isGraded(g) ? col(i, forPdf) : col(i, forPdf) + '59');
    const labels = s.grades.map(g => g.label + (isGraded(g) ? '' : ' (à venir)'));
    if (st.unplanned > 0) { data.push(st.unplanned); colors.push(forPdf ? '#e3e8ee' : (isDark() ? '#2c4054' : REST)); labels.push('Non prévu'); }
    return {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: colors, borderColor: forPdf ? '#ffffff' : (isDark() ? '#172634' : '#ffffff'), borderWidth: 2 }] },
      options: {
        responsive: !forPdf, maintainAspectRatio: false, cutout: '64%',
        animation: animate ? { duration: 500 } : false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: !forPdf,
            callbacks: {
              label: ctx => {
                const g = s.grades[ctx.dataIndex];
                return g ? (isGraded(g) ? ` ${fmt(g.value)}/20 · ${fmtP(g.weight)} %` : ` à venir · ${fmtP(g.weight)} %`) : ` ${fmtP(st.unplanned)} % non prévus`;
              }
            }
          }
        }
      }
    };
  }

  // series : [{ label, color, points:[{date,value}] }] — une seule série = moyenne (points rouges sous l'objectif)
  function evoConfig(series, { forPdf = false } = {}) {
    const dark = !forPdf && isDark();
    const ink = dark ? '#9fb1c2' : '#506173', grid = dark ? '#26394b' : '#e3e8ee';
    const main = dark ? '#7fb7d6' : '#16324f';
    const target = getTarget();
    const single = series.length === 1;
    const ts = d => Date.parse(d + 'T12:00:00');
    const all = series.flatMap(s => s.points);
    const vals = all.map(p => p.value), xs = all.map(p => ts(p.date));
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const lo = Math.max(0, Math.floor(Math.min(target, ...vals) - 1)), hi = Math.min(20, Math.ceil(Math.max(target, ...vals) + 1));
    const pad = Math.max(864e5, (x1 - x0) * 0.03);
    const datasets = series.map(s => {
      const c = single ? main : s.color;
      return {
        label: s.label, data: s.points.map(p => ({ x: ts(p.date), y: p.value, date: p.date })),
        borderColor: c, backgroundColor: c,
        pointBackgroundColor: single ? s.points.map(p => p.value < target ? '#e4572e' : c) : c,
        pointRadius: forPdf ? 3 : (single ? 5 : 4), pointHoverRadius: 7, borderWidth: single ? 3 : 2.5, tension: 0
      };
    });
    datasets.push({ label: 'Objectif', data: [{ x: x0 - pad, y: target }, { x: x1 + pad, y: target }], borderColor: '#e4572e', borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0, fill: false, isTarget: true });
    return {
      type: 'line',
      data: { datasets },
      options: {
        responsive: !forPdf, maintainAspectRatio: false, animation: forPdf ? false : { duration: 400 },
        interaction: single ? { mode: 'nearest', axis: 'x', intersect: false } : { mode: 'nearest', intersect: true },
        scales: {
          y: { min: lo, max: hi, ticks: { color: ink, stepSize: hi - lo > 8 ? 2 : 1 }, grid: { color: grid } },
          x: { type: 'linear', min: x0 - pad, max: x1 + pad, grid: { display: false },
               ticks: { color: ink, maxRotation: 0, maxTicksLimit: forPdf ? 8 : 6, callback: v => new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) } }
        },
        plugins: {
          legend: { display: !single, position: 'bottom', labels: { color: ink, usePointStyle: true, pointStyle: 'circle', pointStyleWidth: 9, boxHeight: 7, padding: 10, filter: it => it.text !== 'Objectif', font: { size: forPdf || narrow() ? 11 : 12 } } },
          tooltip: { enabled: !forPdf, filter: it => !it.dataset.isTarget, callbacks: {
            title: items => fmtDate(items[0].raw.date, true),
            label: ctx => ` ${single ? 'Moyenne' : ctx.dataset.label} : ${fmt(ctx.parsed.y)}/20`
          } }
        }
      }
    };
  }
  const narrow = () => window.innerWidth < 600;
  const subjectSeries = () => mine().map((s, i) => ({ label: s.name, color: col(i), points: history(s.id) })).filter(x => x.points.length);

  // Graphique en toile d'araignée : moyenne de chaque matière notée
  function radarConfig({ forPdf = false } = {}) {
    const dark = !forPdf && isDark();
    const ink = dark ? '#c9d6e2' : '#26394b', grid = dark ? '#2c4054' : '#dbe3ea';
    const main = dark ? '#7fb7d6' : '#16324f';
    const rows = mine().map(s => ({ s, a: stats(s).avg })).filter(x => x.a != null);
    const target = getTarget();
    const max = !forPdf && narrow() ? 11 : 16;
    const wrap = t => { const w = t.split(' '), out = []; let cur = ''; for (const x of w) { if ((cur + ' ' + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); } out.push(cur); return out.length > 4 ? [...out.slice(0, 3), out.slice(3).join(' ').slice(0, max - 1) + '…'] : out; };
    return {
      type: 'radar',
      data: {
        labels: rows.map(r => wrap(r.s.name)),
        datasets: [
          { label: 'Moyenne', data: rows.map(r => round2(r.a)), borderColor: main, backgroundColor: main + '33', borderWidth: 2.5,
            pointBackgroundColor: rows.map(r => r.a < target ? '#e4572e' : main), pointRadius: forPdf ? 3 : 4, pointHoverRadius: 6 },
          { label: 'Objectif', data: rows.map(() => target), borderColor: '#e4572e', borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0, backgroundColor: 'transparent' }
        ]
      },
      options: {
        responsive: !forPdf, maintainAspectRatio: false, animation: forPdf ? false : { duration: 400 },
        scales: { r: { min: 0, max: 20, ticks: { stepSize: 5, color: dark ? '#9fb1c2' : '#6a7a89', backdropColor: 'transparent', font: { size: 11 } },
          grid: { color: grid }, angleLines: { color: grid }, pointLabels: { color: ink, padding: 4, font: { size: !forPdf && narrow() ? 10 : 12, weight: '600' } } } },
        layout: { padding: !forPdf && narrow() ? { left: 22, right: 22, top: 4, bottom: 4 } : 8 },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: !forPdf, filter: it => it.datasetIndex === 0, callbacks: {
            title: items => rows[items[0].dataIndex].s.name,
            label: ctx => ` ${fmt(ctx.parsed.r)}/20`
          } }
        }
      },
      _count: rows.length
    };
  }

  function renderEvolution() {
    const sel = $('#evo-subject');
    const cur = sel.value || 'all';
    sel.innerHTML = '<option value="all">Moyenne générale</option><option value="subjects">Toutes les matières</option>'
      + mine().map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === cur) ? cur : 'all';
    $('#charts').hidden = !mine().some(s => s.grades.some(isGraded));
    const box = $('#evo-fig');
    if (state.evo) { state.evo.destroy(); state.evo = null; }
    if (sel.value === 'subjects') {
      const series = subjectSeries();
      const n = series.reduce((a, s) => a + s.points.length, 0);
      if (!series.length) { box.hidden = true; $('#evo-note').textContent = ''; return; }
      box.hidden = false;
      $('#evo-note').textContent = `Un point par matière à chaque nouvelle note (${n} points sur ${series.length} matière${series.length > 1 ? 's' : ''}). Clique sur un nom dans la légende pour le masquer.`;
      box.classList.add('multi');
      if (window.Chart) state.evo = new Chart($('#evo-canvas'), evoConfig(series));
      return;
    }
    box.classList.remove('multi');
    const pts = history(sel.value);
    if (pts.length < 2) {
      box.hidden = true;
      $('#evo-note').textContent = pts.length ? `Un seul point pour l'instant (${fmtDate(pts[0].date, true)} : ${fmt(pts[0].value)}/20). Chaque note ajoutée à une autre date, ou chaque nouvel import Aurion, ajoutera un point.` : 'Pas encore de note dans cette matière.';
      return;
    }
    box.hidden = false;
    const first = pts[0].value, last = pts[pts.length - 1].value, diff = last - first;
    $('#evo-note').innerHTML = `${pts.length} points, du ${fmtDate(pts[0].date, true)} au ${fmtDate(pts[pts.length - 1].date, true)} : <strong class="${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '+' : '−'}${fmt(Math.abs(diff))} pt</strong>`;
    if (window.Chart) state.evo = new Chart($('#evo-canvas'), evoConfig([{ label: 'Moyenne', points: pts }]));
  }
  function renderRadar() {
    if (state.radar) { state.radar.destroy(); state.radar = null; }
    const { _count, ...cfg } = radarConfig();
    const ok = _count >= 3;
    $('#radar-fig').hidden = !ok;
    const below = mine().filter(s => { const a = stats(s).avg; return a != null && a < getTarget(); }).map(s => s.name);
    $('#radar-note').textContent = !ok ? 'Il faut au moins 3 matières notées pour dessiner la toile.'
      : below.length ? `Sous l'objectif : ${below.join(', ')}.` : `Toutes ${state.viewer ? 'les' : 'tes'} matières notées sont au-dessus de l'objectif (${fmtP(getTarget())}/20).`;
    if (ok && window.Chart) state.radar = new Chart($('#radar-canvas'), cfg);
  }
  $('#evo-subject').addEventListener('change', renderEvolution);
  $('#sems').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { toast(`${b.dataset.sem} : bientôt disponible (pondérations à venir).`); return; }
    setSem(Number(b.dataset.sem.slice(1))); render();
  });

  function render() {
    destroyCharts();
    renderSem();
    const list = mine();
    renderSummary();
    renderEvolution();
    renderRadar();
    $('#empty').hidden = list.length > 0 || !!state.viewer;
    $('#viewer-empty').hidden = list.length > 0 || !state.viewer;
    if (state.viewer && !list.length && !$('#viewer-empty-text').dataset.locked) $('#viewer-empty-text').textContent = `${state.viewer.studentName} n'a pas encore ajouté de notes au S${state.sem}.`;
    $('#cards').innerHTML = list.map(cardHTML).join('');
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.Chart) list.forEach(s => {
      const cv = document.getElementById('c-' + s.id);
      if (cv) state.charts.push(new Chart(cv, donutConfig(s, { animate })));
    });
  }

  // ---------- Actions ----------
  const findSubject = id => state.subjects.find(s => String(s.id) === String(id));

  $('#add-subject').addEventListener('submit', async e => {
    e.preventDefault();
    $('#subject-error').textContent = '';
    try {
      const subject = await store.addSubject(checkSubject($('#s-name').value, parseNum($('#s-credits').value || 1)));
      state.subjects.push(subject);
      $('#s-name').value = '';
      render(); toast('Matière ajoutée');
      document.querySelector(`.card[data-id="${subject.id}"] input[name=label]`)?.focus();
    } catch (err) { $('#subject-error').textContent = err.message; }
  });

  $('#cards').addEventListener('submit', async e => {
    if (state.viewer) { e.preventDefault(); return; }
    const f = e.target.closest('form.inline'); if (!f) return;
    e.preventDefault();
    const s = findSubject(f.dataset.s);
    const F = n => f.elements.namedItem(n);
    try {
      const body = { label: F('label').value, value: parseNum(F('value').value), weight: parseNum(F('weight').value) };
      if (!F('value').value.trim() || !F('weight').value.trim()) throw new Error('Renseigne la note et son pourcentage.');
      const grade = { id: newId(), ...checkGrade(body.label, body.value, body.weight), date: validDate(F('date').value) || todayISO() };
      if (s.grades.length >= 50) throw new Error('50 notes maximum par matière.');
      const grades = [...s.grades, grade];
      await store.saveGrades(s, grades);
      s.grades = grades;
      render(); toast('Note ajoutée');
      document.querySelector(`.card[data-id="${s.id}"] input[name=label]`)?.focus();
    } catch (err) { toast(err.message); }
  });

  // Afficher ou masquer une appréciation (aussi pour les comptes parents)
  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('[data-com]'); if (!b) return;
    const row = document.getElementById(b.dataset.com); if (!row) return;
    row.hidden = !row.hidden;
    b.setAttribute('aria-expanded', String(!row.hidden));
  });

  $('#cards').addEventListener('click', async e => {
    if (state.viewer) return;
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const s = findSubject(b.dataset.s);
    const g = s && s.grades.find(x => String(x.id) === b.dataset.g);
    try {
      if (b.dataset.act === 'edit-subject') {
        const ok = await dialog({
          title: 'Modifier la matière',
          html: `<label class="field">Nom<input id="d-name" maxlength="100" value="${esc(s.name)}"></label>
                 <label class="field">Crédits ECTS<input id="d-cred" inputmode="decimal" value="${s.credits}"></label>
                 <label class="field">Semestre<select id="d-sem">${SEM_ON.map(n => `<option value="${n}"${n === semOf(s) ? ' selected' : ''}>S${n}</option>`).join('')}</select></label>`,
          read: async () => {
            const data = checkSubject($('#d-name').value, parseNum($('#d-cred').value));
            const sem = Number($('#d-sem').value);
            if (sem !== semOf(s)) data.position = nextPosition(sem);
            await store.updateSubject(s, data);
            Object.assign(s, data);
            return true;
          }
        });
        if (ok) { render(); toast('Matière modifiée'); }
      } else if (b.dataset.act === 'del-subject') {
        if (await confirmBox('Supprimer la matière ?', `« ${s.name} » et ses ${s.grades.length} note(s) seront supprimées.`)) {
          await store.deleteSubject(s);
          state.subjects = state.subjects.filter(x => x !== s);
          render(); toast('Matière supprimée');
        }
      } else if (b.dataset.act === 'edit-grade') {
        const ok = await dialog({
          title: 'Modifier la note',
          html: `<label class="field">Évaluation<input id="d-label" maxlength="100" value="${esc(g.label)}"></label>
                 <label class="field">Note /20 <small>(laisse vide si pas encore reçue)</small><input id="d-val" inputmode="decimal" value="${isGraded(g) ? g.value : ''}"></label>
                 <label class="field">Poids %<input id="d-w" inputmode="decimal" value="${g.weight}"></label>
                 <label class="field">Date de la note<input id="d-date" type="date" value="${g.date || todayISO()}" max="${todayISO()}"></label>`,
          read: async () => {
            const raw = $('#d-val').value.trim();
            const data = checkGrade($('#d-label').value, raw === '' ? null : parseNum(raw), parseNum($('#d-w').value), true);
            const date = data.value === null ? null : (validDate($('#d-date').value) || todayISO());
            const grades = s.grades.map(x => x === g ? { ...g, ...data, date } : x);
            if (data.value !== g.value) delete grades[s.grades.indexOf(g)].avg;
            await store.saveGrades(s, grades);
            s.grades = grades;
            return true;
          }
        });
        if (ok) { render(); toast('Note modifiée'); }
      } else if (b.dataset.act === 'del-grade') {
        if (await confirmBox('Supprimer la note ?', `« ${g.label} » (${fmt(g.value)}/20, ${fmtP(g.weight)} %) sera supprimée.`)) {
          const grades = s.grades.filter(x => x !== g);
          await store.saveGrades(s, grades);
          s.grades = grades;
          render(); toast('Note supprimée');
        }
      }
    } catch (err) { toast(err.message); }
  });

  // ---------- Infos pratiques sur les notes (infos-notes.js) ----------
  function infosOf(s) {
    const code = officialCode(s);
    return (code && (window.INFOS_NOTES || {})[code]) || null;
  }
  function openInfos(s) {
    const x = infosOf(s); if (!x) return;
    const ligne = l => typeof l === 'string' ? `<li>${esc(l)}</li>`
      : `<li class="infos-grille"><table><tbody>${l.bareme.map(([c, p]) => `<tr><td>${esc(c)}</td><td class="n">${fmtP(p)} pts</td></tr>`).join('')}</tbody></table></li>`;
    $('#dlg').classList.add('wide');
    return dialog({
      title: `Infos pratiques : ${s.name}`, ok: 'Fermer', cancel: false,
      html: `<div class="infos" tabindex="0" autofocus>
        ${x.confirmer ? `<p class="infos-warn"><strong>À confirmer.</strong> ${esc(x.confirmer)}</p>` : ''}
        ${x.blocs.map(([t, ls]) => `<section><h4>${esc(t)}</h4><ul>${ls.map(ligne).join('')}</ul></section>`).join('')}
        <p class="small">Source : ${esc(x.source)}.</p></div>`
    }).then(() => $('#dlg').classList.remove('wide'));
  }
  // Consultation seule : ouvert aussi aux comptes parents
  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('button[data-infos]'); if (!b) return;
    const s = findSubject(b.dataset.infos); if (s) openInfos(s);
  });

  $('#target').addEventListener('input', () => {
    try { localStorage.setItem('objectif', $('#target').value); } catch { /* ignoré */ }
    render();
  });
  try { const t = localStorage.getItem('objectif'); if (t) $('#target').value = t; } catch { /* ignoré */ }

  // Menu du compte
  $('#btn-menu').addEventListener('click', e => {
    e.stopPropagation();
    let m = $('.menu');
    if (m) { m.remove(); return; }
    m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = state.viewer
      ? `<button data-m="sam">Mon espace parent</button><button data-m="logout">Se déconnecter</button><button data-m="delete-parent" class="del">Supprimer mon compte parent</button>`
      : `<button data-m="sam">Mon compte, abonnement et parents</button><button data-m="legacy">Récupérer mes anciennes notes</button><button data-m="parents">Comptes parents</button><button data-m="logout">Se déconnecter</button><button data-m="reset" class="del">Réinitialiser mes données</button><button data-m="delete" class="del">Supprimer mes données et mes accès parents</button>`;
    document.body.appendChild(m);
    m.addEventListener('click', async ev => {
      const k = ev.target.dataset.m; m.remove();
      try {
        if (k === 'sam') { location.href = 'https://mart123z.github.io/SAM/compte.html' + (state.viewer ? '' : '#mes-parents'); return; }
        if (k === 'logout') { await run(() => fb.signOut(auth)); setMode('login'); }
        if (k === 'parents' && !state.viewer) await openParents();
        if (k === 'legacy' && !state.viewer) await openLegacyImport();
        if (k === 'delete-parent' && state.viewer) {
          const ok = await dialog({
            title: 'Supprimer mon compte parent', ok: 'Supprimer', danger: true,
            html: `<p>Ton accès aux notes de ${esc(state.viewer.studentName)} sera supprimé. Les notes de l'étudiant ne sont pas touchées. Confirme avec ton mot de passe.</p>
                   <label class="field">Mot de passe<input id="d-pass" type="password" autocomplete="current-password"></label>`,
            read: async () => {
              const u = auth.currentUser;
              await run(() => fb.reauthenticateWithCredential(u, fb.EmailAuthProvider.credential(u.email, $('#d-pass').value)));
              // Garde-fou : un compte Admifreeble n'est jamais supprimé d'ici
              if (isAdmiMail(u.email)) throw new Error("Ce compte est un compte Admifreeble : il ne peut pas être supprimé depuis ce site.");
              try { await fb.deleteDoc(fb.doc(db, ROOT, state.viewer.studentUid, 'viewers', u.uid)); } catch { /* déjà retiré */ }
              try { await fb.deleteDoc(fb.doc(db, PARENTS, u.uid)); } catch { /* déjà retiré */ }
              await run(() => fb.deleteUser(u));
              return true;
            }
          });
          if (ok) { setMode('login'); toast('Compte parent supprimé'); }
        }
        if (k === 'reset') {
          const n = state.subjects.length, g = state.subjects.reduce((a, s) => a + s.grades.length, 0);
          if (!n) { toast('Aucune donnée à réinitialiser.'); return; }
          const ok = await dialog({
            title: 'Réinitialiser mes données', ok: 'Tout effacer', danger: true,
            html: `<p>Tes <strong>${n} matière${n > 1 ? 's' : ''}</strong> et <strong>${g} évaluation${g > 1 ? 's' : ''}</strong> seront effacées définitivement, ainsi que l'historique de ta moyenne. Ton compte est conservé : tu pourras réimporter tes notes ou utiliser le template ensuite.</p>
                   <p>Conseil : exporte d'abord un PDF si tu veux garder une trace.</p>
                   <label class="field"><span>Tape <strong>EFFACER</strong> pour confirmer</span><input id="d-confirm" autocomplete="off" autocapitalize="characters"></label>`,
            read: async () => {
              if ($('#d-confirm').value.trim().toUpperCase() !== 'EFFACER') throw new Error('Tape EFFACER pour confirmer.');
              const list = [...state.subjects];
              for (let i = 0; i < list.length; i += 400) {
                await run(async () => {
                  const batch = fb.writeBatch(db);
                  list.slice(i, i + 400).forEach(s => batch.delete(subjRef(s.id)));
                  await batch.commit();
                });
              }
              return true;
            }
          });
          if (ok) { state.subjects = []; render(); toast('Données réinitialisées'); }
        }
        if (k === 'delete') {
          const ok = await dialog({
            title: 'Supprimer mes données', ok: 'Supprimer définitivement', danger: true,
            html: `<p>Toutes tes matières et notes sur ce site seront effacées, et tes accès parents retirés. Ton compte Admifreeble est conservé (il sert aussi pour Admifreeble, Scrollib et SAiM). Confirme avec ton mot de passe.</p>
                   <label class="field">Mot de passe<input id="d-pass" type="password" autocomplete="current-password"></label>`,
            read: async () => {
              const u = auth.currentUser;
              await run(() => fb.reauthenticateWithCredential(u, fb.EmailAuthProvider.credential(u.email, $('#d-pass').value)));
              await run(async () => {
                const batch = fb.writeBatch(db);
                state.subjects.forEach(s => batch.delete(subjRef(s.id)));
                await batch.commit();
              });
              try {
                const vs = await fb.getDocs(fb.collection(db, ROOT, u.uid, 'viewers'));
                for (const v of vs.docs) await fb.deleteDoc(v.ref);
              } catch { /* pas de compte parent */ }
              return true;
            }
          });
          if (ok) { state.subjects = []; render(); toast('Données supprimées'); }
        }
      } catch (err) { toast(err.message); }
    });
  });
  document.addEventListener('click', e => { const m = $('.menu'); if (m && !m.contains(e.target)) m.remove(); });


  // ---------- Modèles de semestre ----------
  function openTemplate() {
    const sem = state.sem, tpl = tplOf(sem);
    if (!tpl) return toast('Aucun modèle disponible.');
    // Matière déjà ajoutée mais encore sans évaluation : le modèle peut la compléter (jamais si elle a déjà des évaluations)
    const own = new Map(mine(sem).map(s => [s.name.trim().toLowerCase(), s]));
    const toFill = m => { const s = own.get(m.name.toLowerCase()); return s && !s.grades.length && m.evals.length ? s : null; };
    const rows = tpl.subjects.map((m, i) => {
      const exists = own.has(m.name.toLowerCase()), fill = toFill(m);
      const ects = m.ects ?? m.ectsProvisoire;
      const evals = m.evals.length ? m.evals.map(e => `${esc(e[0])} (${fmtP(e[1])} %)`).join(' · ') : 'Évaluations à compléter';
      return `<li class="tpl-item${exists && !fill ? ' done' : ''}">
        <label class="tpl-check"><input type="checkbox" data-i="${i}" ${exists && !fill ? 'disabled' : 'checked'}>
          <span><strong>${esc(m.name)}</strong>${m.code ? ` <span class="muted">${esc(m.code)}</span>` : ''}${fill ? ' <span class="muted">— déjà ajoutée, évaluations à ajouter</span>' : exists ? ' <span class="muted">— déjà ajoutée</span>' : ''}
          <small>${evals}</small></span></label>
        <label class="tpl-ects">ECTS<input data-e="${i}" inputmode="decimal" value="${ects}" ${exists ? 'disabled' : ''}>
          ${m.ects == null ? '<em>à confirmer</em>' : '<em class="ok">confirmé</em>'}</label>
      </li>`;
    }).join('');
    $('#dlg').classList.add('wide');
    return dialog({
      title: tpl.name, ok: tpl.subjects.some(m => !own.has(m.name.toLowerCase())) ? 'Ajouter les matières' : 'Ajouter les évaluations',
      html: `<p>${esc(tpl.note)}</p><ul class="tpl">${rows}</ul>
             <p class="muted small">Les évaluations sont créées sans note (« à venir ») : clique dessus pour saisir ta note dès que tu la reçois.</p>`,
      read: async () => {
        const picks = [...document.querySelectorAll('.tpl input[type=checkbox]:checked')].map(c => Number(c.dataset.i));
        if (!picks.length) throw new Error('Sélectionne au moins une matière.');
        const items = picks.map(i => {
          const m = tpl.subjects[i];
          const subject = toFill(m);
          const data = subject ? null : checkSubject(m.name, parseNum(document.querySelector(`.tpl input[data-e="${i}"]`).value));
          const grades = m.evals.map(([label, weight]) => ({ id: newId(), label, value: null, weight }));
          return { data, grades, subject };
        });
        let n = 0;
        for (const it of items) {
          if (it.subject) { await store.saveGrades(it.subject, it.grades); it.subject.grades = it.grades; }
          else state.subjects.push(await store.addSubject(it.data, it.grades, sem));
          n++;
        }
        return n;
      }
    }).then(n => { $('#dlg').classList.remove('wide'); if (n) { render(); toast(`${n} matière${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''} ou complétée${n > 1 ? 's' : ''}`); } });
  }
  $('#btn-template').addEventListener('click', openTemplate);
  $('#empty-template').addEventListener('click', openTemplate);

  // ---------- Import Aurion (CSV « Mes notes aux épreuves ») ----------
  const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const FIX = [[/Contr�le/g, 'Contrôle'], [/�preuve/g, 'épreuve'], [/�valuation/g, 'évaluation'], [/Ma�trise/g, 'Maîtrise'], [/�/g, 'é']];
  const fixText = t => FIX.reduce((a, [r, v]) => a.replace(r, v), t);
  const TYPE_WORDS = {
    MIDT: ['partiel', 'midterm', 'mi parcours'], MCQ: ['qcm', 'mcq', 'quiz'], EXERC: ['exercice', 'test', 'devoir', 'grammar'],
    CONT: ['controle continu', 'cont', 'presentation', 'cc'], PARTN: ['participation'], GPROJ: ['groupe', 'projet', 'presentation orale'],
    EXAM: ['final', 'examen'], FINAL: ['final', 'examen'], ORAL: ['oral', 'presentation'], REPORT: ['rapport'], PROJ: ['projet']
  };
  function decodeFile(buf) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
    catch { return new TextDecoder('windows-1252').decode(buf); }
  }
  const ACCENTS = { efficacite: 'efficacité', economique: 'économique', economie: 'économie', methodes: 'méthodes', mathematiques: 'mathématiques',
    decision: 'décision', '2eme': '2ème', '3eme': '3ème', '1ere': '1ère', strategie: 'stratégie', ethique: 'éthique', societe: 'société',
    developpement: 'développement', reseaux: 'réseaux', general: 'général', generale: 'générale', creativite: 'créativité', seminaire: 'séminaire',
    responsabilite: 'responsabilité', competences: 'compétences', bureautiques: 'bureautiques', francais: 'français', allemand: 'allemand' };
  const prettyCourse = t => { const x = fixText(t).replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().replace(/[a-z0-9]+/g, w => ACCENTS[w] || w).replace(/\bba s(\d)\b/g, 'BA S$1').replace(/\b(i{1,3})$/, m => m.toUpperCase()); return x.charAt(0).toUpperCase() + x.slice(1); };
  // Cours sans semestre dans son code (ex. chinois) : le semestre vient de la liste Aurion de templates.js
  const semByCode = code => { const c = ((window.ECTS_AURION || {}).courses || []).find(x => x.code === code); return c ? 'S' + (c.sem || 1) : ''; };
  // Découpe une ligne en colonnes ; une colonne entre guillemets peut contenir des points-virgules
  const splitCsv = line => [...(';' + line).matchAll(/;(?:\s*"((?:[^"]|"")*)"\s*(?=;|$)|([^;]*))/g)]
    .map(m => (m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]).trim());
  // Une appréciation peut contenir des retours à la ligne : la suite est rattachée à la ligne incomplète qui précède
  function csvRecords(lines, nCols) {
    const out = [];
    for (const l of lines) {
      const isRow = /^[^;]*;[^;]*;[^;]*;[^;]*_[^;]*;/.test(l), last = out.length - 1;
      const open = last >= 0 && (splitCsv(out[last]).length < nCols || /;\s*"(?:[^"]|"")*$/.test(out[last]));
      if (!isRow && open) out[last] += '\n' + l;
      else out.push(l);
    }
    return out;
  }
  function parseAurion(text) {
    const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
    if (!lines.length || !/^"?note"?;/i.test(lines[0].trim())) throw new Error("Ce fichier ne ressemble pas à l'export Aurion « Mes notes aux épreuves » (CSV).");
    const rows = [], skipped = [];
    const head = splitCsv(lines[0]).map(h => norm(fixText(h)));
    const iCom = head.findIndex(h => h.startsWith('appreciation')), iProf = head.findIndex(h => h.startsWith('intervenant'));
    for (const line of csvRecords(lines.slice(1), head.length)) {
      const c = splitCsv(line);
      // Colonnes en trop : l'appréciation contient des points-virgules
      const extra = iCom < 0 ? 0 : Math.max(0, c.length - head.length);
      // undefined = export sans colonne « Appréciation » : celles déjà enregistrées ne sont pas touchées
      const com = iCom < 0 ? undefined : fixText(c.slice(iCom, iCom + extra + 1).join(' ; ')).trim().slice(0, 2000);
      const prof = iProf < 0 ? '' : fixText(c[iProf + (iProf > iCom ? extra : 0)] || '').slice(0, 200);
      const [noteS, coefS, , code, libelle = ''] = c;
      if (!code) continue;
      const parts = code.split('_');
      const key = parts[parts.length - 1], course = parts[parts.length - 2];
      const sem = (parts.find(x => /^S\d$/.test(x)) || '').toUpperCase() || semByCode(course);
      const lib = fixText(libelle).split(' - ').map(x => x.trim()).filter(Boolean);
      const evalLabel = lib.length > 1 ? lib[lib.length - 1] : key;
      const courseName = prettyCourse((lib[0] || course).replace(new RegExp('\\s*' + course + '\\s*$'), ''));
      const value = Number(String(noteS).replace(',', '.'));
      const weight = Number(String(coefS).replace(',', '.'));
      if (!/^\d{3,4}$/.test(course) || !key) { skipped.push(libelle || code); continue; }
      if (!Number.isFinite(value) || value < 0 || value > 20 || !Number.isFinite(weight) || weight <= 0 || weight > 100) {
        skipped.push(`${courseName} – ${evalLabel} (${noteS.trim() || 'sans note'})`); continue;
      }
      rows.push({ sem, course, key, src: `${course}_${key}`, courseName, evalLabel, value: round2(value), weight: round2(weight), com, prof });
    }
    return { rows, skipped };
  }
  // Crédits ECTS officiels (Aurion) : appliqués automatiquement à chaque matière reconnue du compte
  function officialCode(s) {
    const E = window.ECTS_AURION; if (!E) return null;
    const known = new Set(E.courses.map(c => c.code));
    const fromGrades = s.grades.map(g => g.src && g.src.split('_')[0]).find(c => known.has(c));
    if (fromGrades) return fromGrades;
    const n = norm(s.name);
    for (const t of window.SEMESTER_TEMPLATES || []) {
      const m = t.subjects.find(x => x.code && known.has(x.code) && norm(x.name) === n);
      if (m) return m.code;
    }
    const byLabel = E.courses.find(c => norm(c.aurion) === n);
    if (byLabel) return byLabel.code;
    const byNum = n.match(/\b(\d{4})$/);
    return byNum && known.has(byNum[1]) ? byNum[1] : null;
  }
  async function syncEcts() {
    const E = window.ECTS_AURION; if (!E) return 0;
    let n = 0;
    for (const s of state.subjects) {
      const code = officialCode(s); if (!code) continue;
      const ects = E.courses.find(c => c.code === code).ects;
      if (s.credits === ects) continue;
      await store.updateSubject(s, { credits: ects });
      s.credits = ects; n++;
    }
    return n;
  }
  {
    const KEY = 'ectsNoticeClosed:' + ((window.ECTS_AURION || {}).version || '');
    let closed = false; try { closed = localStorage.getItem(KEY) === '1'; } catch {}
    $('#ects-notice').hidden = closed;
    $('#ects-notice-close').addEventListener('click', () => {
      $('#ects-notice').hidden = true;
      try { localStorage.setItem(KEY, '1'); } catch {}
    });
  }
  function tplByCode(code) {
    for (const t of window.SEMESTER_TEMPLATES || []) { const m = t.subjects.find(x => x.code === code); if (m) return m; }
    return null;
  }
  // Recopie l'appréciation de l'export sur la note ; renvoie true si elle a changé
  function applyCom(g, r) {
    if (r.com === undefined) return false;
    const old = g.com || '';
    delete g.com; delete g.prof;
    if (r.com) { g.com = r.com; if (r.prof) g.prof = r.prof; }
    return old !== r.com;
  }
  // Petits tests regroupés : Aurion peut donner une seule note (la moyenne, au poids total du groupe) au lieu d'une note par test.
  // La liste garde une ligne par test ; la moyenne est alors recopiée sur chacune (avg), ce qui donne le même résultat.
  // Renvoie { g } (ligne à remplir), { change } (groupe déjà traité) ou null (import habituel).
  function matchGroup(entry, r, importDate) {
    const tpl = entry.tpl; if (!tpl || !tpl.regroupe) return null;
    const G = entry.grades, defs = tpl.evals.filter(e => e[0].startsWith(tpl.regroupe));
    const near = (a, b, d = 0.05) => Math.abs(a - b) <= d, total = defs.reduce((a, e) => a + e[1], 0);
    const find = e => G.find(x => norm(x.label) === norm(e[0]));
    if (near(r.weight, total)) {
      const other = G.find(x => x.src === r.src && near(x.weight, total))
        || G.find(x => !x.src && near(x.weight, total) && norm(x.label).includes('test'));
      if (other) return { g: other };   // l'étudiant suit déjà ses tests sur une seule ligne
      if (!G.length) tpl.evals.forEach(([label, weight]) => G.push({ id: newId(), label, value: null, weight }));
      const list = defs.map(e => { let g = find(e); if (!g) { g = { id: newId(), label: e[0], value: null, weight: e[1] }; G.push(g); } return g; });
      const label = `Moyenne des ${list.length} tests (${defs[0][0]} à ${list.length})`;
      const full = list.every(isGraded), mean = full ? list.reduce((a, g) => a + g.value, 0) / list.length : null;
      // Notes déjà connues test par test et même moyenne : on garde le détail
      if (full && near(mean, r.value, list.every(g => g.avg) ? 0.001 : 0.05)) {
        // Une appréciation propre à un test n'est jamais remplacée par celle de la moyenne
        const to = list.every(g => g.avg) ? list : r.com ? list.filter(g => !g.com) : [];
        const changed = to.map(g => applyCom(g, r)).some(Boolean);
        return { change: { entry, r, action: changed ? 'comment' : 'same', old: mean, label } };
      }
      const action = list.some(isGraded) ? 'update' : 'new';
      list.forEach(g => { Object.assign(g, { value: r.value, src: r.src, date: importDate, avg: true }); applyCom(g, r); });
      return { change: { entry, r, action, old: mean, label } };
    }
    if (near(r.weight, defs[0][1], 0.01)) {
      const open = defs.map(find).filter(x => x && (!x.src || x.avg || x.src === r.src));
      const num = (/(\d+)\s*$/.exec(r.evalLabel) || /(\d+)$/.exec(r.key) || [])[1];
      const g = open.find(x => x.src === r.src && !x.avg) || open.find(x => num && x.label.endsWith(' ' + num)) || open.find(x => !isGraded(x)) || open.find(x => x.avg);
      return g ? { g } : null;
    }
    return null;
  }
  // Construit le plan d'import sans rien enregistrer
  function planImport(rows, sem) {
    const inSem = mine(sem);
    const importDate = todayISO();
    const work = new Map(); // id (ou "new:<code>") -> { subject, grades, isNew, tpl }
    const changes = [];
    const tplNames = new Map();
    for (const r of rows) {
      const tpl = tplByCode(r.course);
      let entry = [...work.values()].find(e => e.code === r.course);
      if (!entry) {
        let subj = state.subjects.find(s => s.grades.some(g => g.src && g.src.split('_')[0] === r.course))
          || (tpl && inSem.find(s => norm(s.name) === norm(tpl.name)))
          || inSem.find(s => norm(s.name) === norm(r.courseName));
        if (subj) entry = { code: r.course, subject: subj, grades: subj.grades.map(g => ({ ...g })), isNew: false, tpl };
        else entry = {
          code: r.course, isNew: true, tpl,
          subject: { name: tpl ? tpl.name : r.courseName, credits: tpl ? (tpl.ects ?? tpl.ectsProvisoire) : 2 },
          grades: tpl ? tpl.evals.map(([label, weight]) => ({ id: newId(), label, value: null, weight })) : []
        };
        work.set(r.course, entry);
      }
      const G = entry.grades;
      const grouped = matchGroup(entry, r, importDate);
      if (grouped && grouped.change) { changes.push(grouped.change); continue; }
      let g = grouped ? grouped.g : G.find(x => x.src === r.src);
      if (!g && entry.tpl) {
        const te = entry.tpl.evals.find(e => e[2] === r.key);
        if (te) g = G.find(x => !x.src && norm(x.label) === norm(te[0]));
      }
      if (!g) {
        const type = r.key.replace(/\d+$/, '');
        const words = TYPE_WORDS[type] || [];
        const fits = x => !x.src && x.value == null && words.some(w => norm(x.label).includes(w));
        g = G.find(x => fits(x) && x.weight === r.weight) || null;
      }
      let action;
      if (g) {
        action = g.value == null ? 'new' : (g.value === r.value && g.weight === r.weight ? 'same' : 'update');
        const old = g.value;
        if (applyCom(g, r) && action === 'same') action = 'comment';   // même note : sa date ne change pas
        changes.push({ entry, r, action, old, label: g.label });
        if (action === 'new' || action === 'update') g.date = importDate;
        Object.assign(g, { value: r.value, weight: r.weight, src: r.src });
        delete g.avg;
      } else {
        g = { id: newId(), label: r.evalLabel, value: r.value, weight: r.weight, src: r.src, date: importDate };
        applyCom(g, r);
        G.push(g);
        changes.push({ entry, r, action: 'new', old: null, label: r.evalLabel });
      }
    }
    return { entries: [...work.values()], changes };
  }

  // Le semestre importé est toujours celui de l'onglet affiché
  async function openImport() {
    const sem = state.sem, S = 'S' + sem, O = sem === 1 ? 'S2' : 'S1';
    const parsed = await dialog({
      title: `Importer les notes Aurion en CSV – ${S}`,
      ok: 'Analyser le fichier',
      html: `<p>Dans Aurion : <strong>Ma scolarité → Cours → Mes notes aux épreuves – année courante</strong>, puis <strong>Exporter → CSV pour Microsoft Excel</strong>. Choisis ensuite ce fichier ici. Tu peux réimporter un nouvel export à chaque nouvelle note : rien n'est ajouté en double.</p>
        <button type="button" class="link tuto-link" data-tuto>▶ Voir le tutoriel vidéo (1 min)</button>
        <p class="muted small">Seules les notes du <strong>${S}</strong> seront ajoutées, même si le fichier contient toute l'année. Pour le ${O}, passe d'abord sur l'onglet ${O}.</p>
        <label class="field">Fichier exporté d'Aurion <small>(même si son nom ne finit pas par .csv)</small><input id="imp-file" type="file"></label>`,
      read: async () => {
        const f = $('#imp-file').files[0];
        if (!f) throw new Error('Choisis le fichier CSV exporté depuis Aurion.');
        if (f.size > 2e6) throw new Error('Fichier trop volumineux.');
        const { rows, skipped } = parseAurion(decodeFile(await f.arrayBuffer()));
        const keep = rows.filter(r => r.sem === S || r.sem === '');
        if (!keep.length) throw new Error(`Aucune note du ${S} dans ce fichier.${rows.some(r => r.sem === O) ? ` Il contient des notes du ${O} : importe-les depuis l'onglet ${O}.` : ''}`);
        return { rows: keep, skipped, sem: S, other: rows.length - keep.length, annual: [...new Set(keep.filter(r => r.sem === '').map(r => r.courseName))] };
      }
    });
    if (!parsed) return;
    const plan = planImport(parsed.rows, sem);
    const label = { new: 'nouvelle', update: 'mise à jour', same: 'inchangée', comment: 'appréciation' };
    const count = k => plan.changes.filter(c => c.action === k).length;
    const groups = plan.entries.map((e, i) => {
      const lines = plan.changes.filter(c => c.entry === e).map(c => `<tr class="${c.action}"><td>${esc(c.label)}${c.r.com ? `<span class="imp-com" role="img" aria-label="avec appréciation" title="Avec appréciation">${ICON.com}</span>` : ''}</td><td class="n">${fmt(c.r.value)}</td><td class="n">${fmtP(c.r.weight)} %</td>
        <td>${label[c.action]}${c.action === 'update' && c.old != null ? ` <span class="muted">(${fmt(c.old)})</span>` : ''}</td></tr>`).join('');
      return `<li><div class="imp-h"><strong>${esc(e.subject.name)}</strong>${e.isNew ? `<span class="tag">nouvelle matière</span>
        <label class="imp-ects">ECTS <input data-n="${i}" inputmode="decimal" value="${e.subject.credits}"></label>` : ''}</div>
        <table class="imp-t"><tbody>${lines}</tbody></table></li>`;
    }).join('');
    $('#dlg').classList.add('wide');
    const n = await dialog({
      title: `Import Aurion – ${parsed.sem}`,
      ok: count('new') + count('update') + count('comment') ? 'Enregistrer les notes' : 'Fermer',
      html: `<p><strong>${count('new')}</strong> nouvelle(s) note(s), <strong>${count('update')}</strong> mise(s) à jour, ${count('same')} inchangée(s).${count('comment') ? ` <strong>${count('comment')}</strong> appréciation(s) ajoutée(s) ou modifiée(s) sur des notes déjà importées.` : ''}</p>
        ${parsed.skipped.length ? `<p class="warn">Ignoré : ${parsed.skipped.map(esc).join(' · ')}</p>` : ''}
        ${parsed.other ? `<p class="muted small">${parsed.other} note(s) d'un autre semestre ignorée(s).</p>` : ''}
        ${parsed.annual.length ? `<p class="muted small">Cours sans semestre dans Aurion (cours annuel ou mutualisé), inclus ici : ${parsed.annual.map(esc).join(', ')}.</p>` : ''}
        <ul class="imp">${groups}</ul>
        ${plan.entries.some(e => e.isNew) ? `<p class="muted small">Les nouvelles matières sont créées avec le modèle du ${parsed.sem} quand il existe. Vérifie leurs crédits ECTS.</p>` : ''}`,
      read: async () => {
        let saved = 0;
        for (const [i, e] of plan.entries.entries()) {
          const changed = plan.changes.some(c => c.entry === e && c.action !== 'same');
          if (!changed) continue;
          if (e.grades.length > 50) throw new Error(`Trop d'évaluations pour ${e.subject.name}.`);
          if (e.isNew) {
            const data = checkSubject(e.subject.name, parseNum(document.querySelector(`.imp input[data-n="${i}"]`).value));
            state.subjects.push(await store.addSubject(data, e.grades, sem));
          } else {
            await store.saveGrades(e.subject, e.grades);
            e.subject.grades = e.grades;
          }
          saved++;
        }
        return saved;
      }
    });
    $('#dlg').classList.remove('wide');
    if (n) { setSem(sem); render(); toast(`Notes importées (${n} matière${n > 1 ? 's' : ''})`); }
  }
  // Tutoriel vidéo
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-tuto]')) return;
    e.preventDefault();
    $('#tuto').showModal();
    $('#tuto-video').play().catch(() => {});
  });
  const closeTuto = () => { $('#tuto-video').pause(); if ($('#tuto').open) $('#tuto').close(); };
  $('#tuto-close').addEventListener('click', closeTuto);
  $('#tuto').addEventListener('close', () => $('#tuto-video').pause());
  $('#tuto').addEventListener('click', e => { if (e.target === $('#tuto')) closeTuto(); });

  $('#btn-import').addEventListener('click', () => openImport().catch(err => toast(err.message)));
  $('#empty-import').addEventListener('click', () => openImport().catch(err => toast(err.message)));


  // ---------- Comptes parents (consultation seule) ----------
  const MAX_PARENTS = 3;
  const RULES_MSG = 'Les règles de sécurité Firebase doivent être mises à jour pour activer les comptes parents (voir le README, section « Comptes parents »).';
  function genPassword() {
    const W = ['Soleil', 'Tigre', 'Nuage', 'Piano', 'Cerise', 'Fusee', 'Orange', 'Lune', 'Rocher', 'Vague', 'Plume', 'Etoile', 'Jardin', 'Caramel', 'Bambou', 'Comete'];
    const r = new Uint32Array(3); crypto.getRandomValues(r);
    return `${W[r[0] % W.length]}-${W[r[1] % W.length]}-${1000 + (r[2] % 9000)}`;
  }
  const viewersCol = () => fb.collection(db, ROOT, state.user.uid, 'viewers');
  async function listParents() {
    const snap = await fb.getDocs(viewersCol());
    return snap.docs.map(d => ({ uid: d.id, ...d.data() })).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }
  async function createParent(name, email, pw) {
    // Application Firebase secondaire : crée le compte parent sans déconnecter l'étudiant
    const sec = fb.initializeApp(CFG, 'parent-' + Date.now());
    const secAuth = fb.getAuth(sec);
    try {
      await fb.setPersistence(secAuth, fb.inMemoryPersistence);
      const cred = await run(() => fb.createUserWithEmailAndPassword(secAuth, email, pw));
      try {
        await fb.updateProfile(cred.user, { displayName: name });
        const now = new Date().toISOString();
        await fb.setDoc(fb.doc(db, ROOT, state.user.uid, 'viewers', cred.user.uid), { name, email, createdAt: now });
        await fb.setDoc(fb.doc(fb.getFirestore(sec), PARENTS, cred.user.uid), { studentUid: state.user.uid, studentName: state.user.name, createdAt: now });
      } catch (err) {
        try { await fb.deleteDoc(fb.doc(db, ROOT, state.user.uid, 'viewers', cred.user.uid)); } catch { /* ignoré */ }
        try { await fb.deleteUser(cred.user); } catch { /* ignoré */ }
        throw err && err.code === 'permission-denied' ? new Error(RULES_MSG) : friendly(err);
      }
    } finally {
      try { await fb.signOut(secAuth); } catch { /* ignoré */ }
      try { await fb.deleteApp(sec); } catch { /* ignoré */ }
    }
  }
  // Retirer l'accès = supprimer l'autorisation. Le compte parent reste reconnu comme parent
  // (il voit « accès retiré ») et ne devient jamais un compte étudiant vide.
  async function removeParent(uid) {
    await run(() => fb.deleteDoc(fb.doc(db, ROOT, state.user.uid, 'viewers', uid)));
  }
  const parentRow = p => `<li data-p="${esc(p.uid)}"><div><strong>${esc(p.name)}</strong><span>${esc(p.email)}</span></div>
    <button type="button" class="btn ghost small-btn" data-rm="${esc(p.uid)}">Retirer l'accès</button></li>`;

  async function openParents() {
    let list = [], rulesOk = true;
    try { list = await listParents(); } catch (err) { rulesOk = false; }
    $('#dlg').classList.add('wide');
    const res = await dialog({
      title: 'Comptes parents', ok: 'Créer le compte parent',
      html: `<p>Un compte parent peut <strong>consulter</strong> tes notes, tes moyennes et tes graphiques, sans rien pouvoir ajouter, modifier ou supprimer. Tu peux retirer l'accès à tout moment.</p>
        ${rulesOk ? '' : `<p class="warn">${esc(RULES_MSG)}</p>`}
        <ul class="parents" id="parents-list">${list.map(parentRow).join('') || '<li class="muted none-p">Aucun compte parent pour l\'instant.</li>'}</ul>
        ${list.length >= MAX_PARENTS ? `<p class="muted small">Maximum ${MAX_PARENTS} comptes parents.</p>` : `
        <h4 class="p-h">Nouveau compte parent</h4>
        <label class="field">E-mail du parent <small>(sert d'identifiant et à réinitialiser le mot de passe)</small><input id="p-email" type="email" autocomplete="off" inputmode="email"></label>
        <label class="field">Mot de passe à lui transmettre<span class="p-pass"><input id="p-pass" autocomplete="off" value="${genPassword()}"><button type="button" class="btn ghost small-btn" id="p-gen">Générer</button></span></label>`}`,
      read: async () => {
        if (list.length >= MAX_PARENTS) return null;
        const email = $('#p-email').value.trim(), pw = $('#p-pass').value;
        const name = email.split('@')[0].slice(0, 80);   // le parent est désigné par le début de son e-mail
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || isAdmiMail(email)) throw new Error('Adresse e-mail du parent invalide.');
        if (email.toLowerCase() === String(state.user.email).toLowerCase()) throw new Error("Utilise une autre adresse que la tienne.");
        if (pw.length < 8) throw new Error('Le mot de passe doit faire au moins 8 caractères.');
        await createParent(name, email, pw);
        return { name, email, pw };
      }
    });
    $('#dlg').classList.remove('wide');
    if (!res) return;
    const url = location.origin + location.pathname;
    const text = `Mieseg – accès parent\nSite : ${url}\nE-mail : ${res.email}\nMot de passe : ${res.pw}`;
    await dialog({
      title: 'Compte parent créé', ok: 'Terminé', cancel: false,
      html: `<p>Transmets ces identifiants à ${esc(res.name)} par un moyen privé (SMS, en main propre…). Le parent se connecte avec l'onglet « Connexion ».</p>
        <pre class="creds" id="creds">${esc(text)}</pre>
        <button type="button" class="btn ghost" id="copy-creds">Copier les identifiants</button>
        <p class="muted small">Le mot de passe ne sera plus affiché ensuite. Le parent pourra le changer avec « Mot de passe oublié ? ».</p>`
    });
  }
  // Boutons à l'intérieur de la fenêtre « Comptes parents »
  document.addEventListener('click', async e => {
    if (e.target.id === 'p-gen') { $('#p-pass').value = genPassword(); return; }
    if (e.target.id === 'copy-creds') {
      try { await navigator.clipboard.writeText($('#creds').textContent); e.target.textContent = 'Copié !'; }
      catch { const r = document.createRange(); r.selectNodeContents($('#creds')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); e.target.textContent = 'Sélectionné : fais Copier'; }
      return;
    }
    const b = e.target.closest('[data-rm]'); if (!b || state.viewer) return;
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Confirmer le retrait'; b.classList.add('danger-txt'); return; }
    b.disabled = true;
    try { await removeParent(b.dataset.rm); b.closest('li').remove(); toast('Accès parent retiré'); }
    catch (err) { b.disabled = false; toast(err.message); }
  });

  // ---------- Export PDF ----------
  function donutImage(s) {
    const cv = document.createElement('canvas');
    cv.width = 360; cv.height = 360;
    cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:360px;height:360px';
    document.body.appendChild(cv);
    const ch = new Chart(cv, donutConfig(s, { animate: false, forPdf: true }));
    const url = cv.toDataURL('image/png');
    ch.destroy(); cv.remove();
    return url;
  }
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const pdfNum = (n, d = 2) => fmt(n, d).replace(/ | /g, ' ');

  $('#btn-pdf').addEventListener('click', () => {
    if (!window.jspdf) return toast("L'export PDF n'a pas pu se charger.");
    if (!mine().length) return toast('Ajoute au moins une matière avant d’exporter.');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, M = 16;
    const deep = hexRgb('#16324f'), acc = hexRgb('#e4572e');
    const o = overall();
    const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

    // En-tête
    doc.setFillColor(...deep); doc.rect(0, 0, W, 44, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
    doc.text(`Relevé de moyennes - Semestre ${state.sem}`, M, 18);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5);
    doc.text(state.viewer ? `${state.viewer.studentName} (consultation parent)` : `${state.user.name} - ${state.user.email}`, M, 26);
    doc.text(`Édité le ${today}`, M, 32);
    doc.setFontSize(10); doc.text('Moyenne générale', W - M, 15, { align: 'right' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(26);
    doc.text(`${pdfNum(o.avg)} /20`, W - M, 27, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(`${o.n} matière(s) - ${pdfNum(o.credits, 1)} ECTS`, W - M, 34, { align: 'right' });

    // Récapitulatif
    doc.setTextColor(20);
    doc.autoTable({
      startY: 52, margin: { left: M, right: M },
      head: [['Matière', 'ECTS', '% noté', 'Moyenne /20']],
      body: mine().map(s => { const st = stats(s); return [s.name, pdfNum(s.credits, 1), `${fmtP(st.w)} %`, pdfNum(st.avg)]; }),
      foot: [['Moyenne générale (pondérée ECTS)', { content: pdfNum(o.credits, 1), styles: { halign: 'right' } }, '', { content: pdfNum(o.avg), styles: { halign: 'right' } }]],
      headStyles: { fillColor: deep }, footStyles: { fillColor: [235, 240, 245], textColor: 20 },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right', fontStyle: 'bold' } },
      styles: { fontSize: 10, cellPadding: 2.4 }
    });

    // Évolution de la moyenne générale
    const evoPts = history('all');
    let yEvo = doc.lastAutoTable.finalY + 10;
    if (window.Chart && evoPts.length >= 2) {
      if (yEvo + 70 > 285) { doc.addPage(); yEvo = 18; }
      const cv = document.createElement('canvas');
      cv.width = 1000; cv.height = 360; cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:1000px;height:360px';
      document.body.appendChild(cv);
      const ch = new Chart(cv, evoConfig([{ label: 'Moyenne générale', points: evoPts }], { forPdf: true }));
      const img = cv.toDataURL('image/png'); ch.destroy(); cv.remove();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(20);
      doc.text('Évolution de la moyenne générale', M, yEvo);
      doc.addImage(img, 'PNG', M, yEvo + 3, W - 2 * M, (W - 2 * M) * 0.36);
      doc.lastAutoTable.finalY = yEvo + 3 + (W - 2 * M) * 0.36;
    }

    // Détail par matière
    let y = doc.lastAutoTable.finalY + 12;
    mine().forEach(s => {
      const st = stats(s);
      const need = 62 + Math.max(1, s.grades.length) * 8;
      if (y + Math.min(need, 120) > 285) { doc.addPage(); y = 18; }
      doc.setDrawColor(220); doc.line(M, y - 4, W - M, y - 4);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(20);
      doc.text(doc.splitTextToSize(s.name, 120), M, y + 2);
      doc.setFontSize(18);
      doc.setTextColor(...(st.avg != null && st.avg < getTarget() ? acc : deep));
      doc.text(`${pdfNum(st.avg)} /20`, W - M, y + 3, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90);
      doc.text(`${pdfNum(s.credits, 1)} ECTS - ${fmtP(st.w)} % des évaluations notées`, M, y + 9);

      const top = y + 14;
      if (window.Chart && s.grades.length) doc.addImage(donutImage(s), 'PNG', M, top, 44, 44);
      doc.autoTable({
        startY: top, margin: { left: M + 52, right: M },
        head: [['', 'Évaluation', 'Note /20', 'Poids']],
        body: s.grades.length ? s.grades.map(g => ['', g.label, isGraded(g) ? pdfNum(g.value) : 'à venir', `${fmtP(g.weight)} %`])
          .concat(st.unplanned > 0 ? [['', 'Non prévu', '-', `${fmtP(st.unplanned)} %`]] : [])
          : [['', 'Aucune note', '-', '-']],
        headStyles: { fillColor: [235, 240, 245], textColor: 40 },
        styles: { fontSize: 9.5, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 6 }, 2: { halign: 'right' }, 3: { halign: 'right' } },
        didDrawCell: d => {
          if (d.section === 'body' && d.column.index === 0) {
            const g = s.grades[d.row.index];
            const c = g ? (isGraded(g) ? hexRgb(PALETTE[d.row.index % PALETTE.length]) : hexRgb(PALETTE[d.row.index % PALETTE.length]).map(v => Math.round(v * 0.35 + 255 * 0.65))) : (s.grades.length ? [227, 232, 238] : null);
            if (c) { doc.setFillColor(...c); doc.rect(d.cell.x + 1.5, d.cell.y + d.cell.height / 2 - 1.5, 3, 3, 'F'); }
          }
        }
      });
      let endY = Math.max(doc.lastAutoTable.finalY, top + 46);
      if (st.w > 0 && st.w < 100 && st.need != null) {
        doc.setFontSize(9); doc.setTextColor(90);
        const t = fmtP(getTarget());
        const msg = st.need <= 0 ? `Objectif ${t}/20 déjà assuré.`
          : st.need > 20 ? `Objectif ${t}/20 hors d'atteinte (il faudrait ${pdfNum(st.need)}/20).`
          : `Pour finir à ${t}/20 : ${pdfNum(st.need)}/20 en moyenne sur les ${fmtP(st.rest)} % restants.`;
        doc.text(msg, M, endY + 4); endY += 6;
      }
      y = endY + 14;
    });

    // Pied de page
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i); doc.setFontSize(8); doc.setTextColor(140);
      doc.text('Document indicatif généré par Mieseg - seul le relevé officiel de l\'école fait foi.', M, 290);
      doc.text(`${i} / ${pages}`, W - M, 290, { align: 'right' });
    }
    const safe = (state.viewer ? state.viewer.studentName : state.user.name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_');
    doc.save(`moyennes_S${state.sem}_${safe}_${new Date().toISOString().slice(0, 10)}.pdf`);
    toast('PDF téléchargé');
  });

  // ---------- Démarrage ----------
  setMode('login');
  if (!configured) {
    showAuth();
    gateDo(g => g.show('error', 'Configuration Firebase manquante (voir le README).'));
  } else {
    fb.setPersistence(auth, fb.browserLocalPersistence).catch(() => {});
    // Transfert : à la première visite après le transfert, on repart de la page de connexion
    // (avec le bandeau explicatif) au lieu d'ouvrir un tableau vide. Une seule fois par appareil.
    const TKEY = 'transfertAdmifreeble';
    let first = false; try { first = localStorage.getItem(TKEY) !== '1'; } catch { /* ignoré */ }
    const start = () => fb.onAuthStateChanged(auth, u => { if (u) showApp(u); else showAuth(); });
    if (first) {
      showAuth();
      fb.signOut(auth).catch(() => {}).finally(() => {
        try { localStorage.setItem(TKEY, '1'); } catch { /* ignoré */ }
        start();
      });
    } else start();
  }
}
