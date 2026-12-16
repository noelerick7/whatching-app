'use strict';
/* ============================================================
   NEVIATALK — kliyan mobil (client) pou vèsyon sèvè a
   ------------------------------------------------------------
   ⚙️ KONFIGIRASYON : mete adrès sèvè NEVIATALK la isit la.
   Lè sèvè a fin ebèje (hosted), ranplase liy anba a ak
   vrè adrès HTTPS la, pa egzanp :
     const DEFAULT_SERVER_URL = 'https://whatching.onrender.com';
   Itilizatè a ka chanje l tou nan Anviwònman > Sèvè a
   (li sere nan localStorage epi li pase anvan valè sa a).
   ============================================================ */
const DEFAULT_SERVER_URL = 'https://whatching-server.onrender.com';
const APP_VERSION = '1.8.1';
const DOWNLOAD_LINK = 'https://github.com/noelerick7/whatching-app/releases/tag/v1.8.1';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('whatching_' + k);
    return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('whatching_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('whatching_' + k); } catch {} },
};


/* 1.8.0 : eta pataje (lis nwa, vi prive estati, mansyon) */
let blockedList = [];                    // [{ phone, name, avatar, createdAt }]
let statusPrivacy = { mode: 'all', phones: [] };
let statusMentions = [];                 // [{type:'user',phone,name}|{type:'group',groupId,name}]

/* 1.8.0 : polis + koulè app la (sere sou telefòn sa a sèlman :
   whatching_font, whatching_font_size, whatching_accent) */
const FONT_PRESETS = {
  defo: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  monospace: '"Courier New", ui-monospace, monospace',
  awondi: '"Segoe UI Rounded", Nunito, Quicksand, system-ui, sans-serif',
  elegan: '"Palatino Linotype", "Book Antiqua", Georgia, serif',
};
const ACCENT_PRESETS = {
  mov:   { accent: '#9333ea', mine: '#5b21b6', header: '#170b2e', soft: 'rgba(147,51,234,.28)', on: '#fff' },
  vet:   { accent: '#00a884', mine: '#005c4b', header: '#0b141a', soft: 'rgba(37,211,102,.22)', on: '#06281a' },
  ble:   { accent: '#2563eb', mine: '#1e40af', header: '#0a1628', soft: 'rgba(37,99,235,.28)', on: '#fff' },
  woz:   { accent: '#db2777', mine: '#9d174d', header: '#2a0a1a', soft: 'rgba(219,39,119,.28)', on: '#fff' },
  oranj: { accent: '#ea580c', mine: '#9a3412', header: '#2a1408', soft: 'rgba(234,88,12,.28)', on: '#fff' },
  wouj:  { accent: '#dc2626', mine: '#991b1b', header: '#2a0a0a', soft: 'rgba(220,38,38,.28)', on: '#fff' },
};
function applyAppearance() {
  const font = FONT_PRESETS[store.get('font', 'defo')] ? store.get('font', 'defo') : 'defo';
  let size = parseInt(store.get('font_size', 16), 10);
  if (!(size >= 14 && size <= 19)) size = 16;
  const accentKey = ACCENT_PRESETS[store.get('accent', 'mov')] ? store.get('accent', 'mov') : 'mov';
  const a = ACCENT_PRESETS[accentKey];
  const root = document.documentElement.style;
  root.setProperty('--app-font', FONT_PRESETS[font]);
  root.setProperty('--app-font-size', size + 'px');
  root.setProperty('--accent', a.accent);
  root.setProperty('--mine', a.mine);
  root.setProperty('--header-bg', a.header);
  root.setProperty('--composer-bg', a.header);
  root.setProperty('--accent-soft', a.soft);
  root.setProperty('--on-accent', a.on);
}
applyAppearance();

/* ============================================================
   LANG (1.7.2) : Kreyòl Ayisyen (pa defo), Français, English.
   Diksyonè a kle sou tèks kreyòl orijinal la ; tèks ki pa nan
   diksyonè a rete an kreyòl (jamais vid). Kontni itilizatè yo
   (mesaj, non, estati, piblikasyon) pa janm tradui.
   ============================================================ */
const I18N_DICT = { fr: {"0 chwazi / 10": "0 sélectionné / 10", "0 manm chwazi": "0 membre sélectionné", "Abòne": "Abonnés", "Adrès sèvè NEVIATALK la": "Adresse du serveur NEVIATALK", "Ajoute estati": "Ajouter un statut", "Ajoute kontak": "Ajouter un contact", "Ajoute kontak la": "Ajouter le contact", "Aktalizasyon": "Mise à jour", "Anile": "Annuler", "Anrejistre adrès la": "Enregistrer l'adresse", "Anrejistre lyen yo": "Enregistrer les liens", "Anrejistre sonri a": "Enregistrer la sonnerie", "Anviwònman": "Paramètres", "Ap chaje estati yo…": "Chargement des statuts…", "Ap chaje…": "Chargement…", "Ap sone…": "Sonnerie…", "Ap verifye abòne w yo…": "Vérification de vos abonnés…", "Apre ›": "Suivant ›", "Apèl": "Appels", "Apèl ap antre…": "Appel entrant…", "Apèl gwoup": "Appel de groupe", "Apèl gwoup ap antre…": "Appel de groupe entrant…", "Apèl konferans ak manm gwoup la — maksimòm 4 moun.": "Appel conférence avec les membres du groupe — maximum 4 personnes.", "Apèl videyo": "Appel vidéo", "Apèl vwa": "Appel vocal", "Audio": "Audio", "Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.": "Ne changez cette adresse que si l'administrateur vous en donne une autre. Après l'enregistrement, l'app redémarrera.", "Chanje nimewo a": "Changer le numéro", "Chwazi jiska 10 moun oswa gwoup.": "Choisissez jusqu'à 10 personnes ou groupes.", "Chèn li yo": "Ses chaînes", "Dekonekte": "Se déconnecter", "Dekouvri epi swiv chèn yo": "Découvrir et suivre des chaînes", "Deskripsyon": "Description", "Di sa chèn nan ye…": "Décrivez la chaîne…", "Diskisyon": "Discussions", "Efase": "Supprimer", "Efase estati a": "Supprimer le statut", "Efase tout bagay apre 24 èdtan": "Tout supprimer après 24 heures", "Egzanp : +509 3456 7890": "Exemple : +509 3456 7890", "Egzanp : Fanmi an": "Exemple : La famille", "Egzanp : Marie": "Exemple : Marie", "Egzanp : Nouvèl NEVIATALK": "Exemple : Nouvelles NEVIATALK", "Egzanp : Pale sou fanmi an": "Exemple : Parler de la famille", "Egzanp : RICKS": "Exemple : RICKS", "Egzanp : non@egzanp.com": "Exemple : nom@exemple.com", "Ekri estati ou a isit la…": "Écrivez votre statut ici…", "Ekri yon mesaj…": "Écrivez un message…", "Ekri yon piblikasyon…": "Écrivez une publication…", "Email ou": "Votre e-mail", "Emoji": "Emoji", "Enfòmasyon gwoup": "Infos du groupe", "Estati": "Statut", "Estati foto": "Statut photo", "Fini live la": "Terminer le live", "Fond ekran": "Fond d'écran", "Fond ekran : pa defo": "Fond d'écran : par défaut", "Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.": "Ce fond s'applique à toutes les conversations. Vous pouvez définir un fond spécial pour une seule conversation via le menu ⋮ dans la conversation.", "Foto": "Photo", "Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.": "La photo vient de la galerie de votre téléphone. Regardez-la avant de la publier.", "Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.": "Votre photo de profil apparaît à côté de votre nom dans les contacts, les conversations et les statuts. Vous pouvez la changer quand vous voulez.", "Fèmen": "Fermer", "Fèmen emoji yo": "Fermer les emojis", "Kite apèl la": "Quitter l'appel", "Kite gwoup la": "Quitter le groupe", "Konfidansyalite": "Confidentialité", "Konfime epi kreye kont mwen": "Confirmer et créer mon compte", "Konsènan": "À propos", "Kont mwen an": "Mon compte", "Kontak": "Contacts", "Koupe kamera a": "Couper la caméra", "Koupe mikwo a": "Couper le micro", "Kreye chèn nan": "Créer la chaîne", "Kreye gwoup la": "Créer le groupe", "Kòd konfimasyon": "Code de confirmation", "Kòd konfimasyon an ap rive nan email ou a.": "Le code de confirmation arrivera dans votre e-mail.", "L ap swiv": "Abonnements", "Live NEVIATALK ak live moun w ap swiv yo": "Live NEVIATALK et lives des personnes que vous suivez", "Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.": "Le live NEVIATALK passe directement depuis votre téléphone (maximum 10 spectateurs). Pour plus de monde, faites le live sur YouTube/Facebook et partagez le lien ici.", "Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).": "Le live YouTube/Facebook se fait dans l'app YouTube ou Facebook. NEVIATALK sert à l'annoncer et à partager le lien avec vos abonnés (dans votre chaîne et votre statut).", "Live k ap fèt kounye a": "Lives en cours", "Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.": "Le live se fait dans l'app YouTube ou Facebook ; NEVIATALK l'annonce et partage le lien avec vos abonnés.", "Live pa m (NEVIATALK)": "Mon live (NEVIATALK)", "Lyen live Facebook mwen": "Lien de mon live Facebook", "Lyen live YouTube mwen": "Lien de mon live YouTube", "Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.": "Quand vous l'activez, l'app cherche dans vos contacts téléphoniques les personnes qui ont déjà un compte NEVIATALK, et elles apparaissent dans la liste des contacts avec le nom que vous avez enregistré pour elles.", "Maksimòm 4 moun": "Maximum 4 personnes", "Manm yo": "Membres", "Meni": "Menu", "Meni konvèsasyon": "Menu de la conversation", "Mesaj": "Message", "Mesaj vokal": "Message vocal", "Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.": "Les messages sont supprimés automatiquement du serveur après 24 heures.", "Moun ki gen NEVIATALK": "Personnes sur NEVIATALK", "Moun sa a poko gen chèn.": "Cette personne n'a pas encore de chaîne.", "Navigasyon prensipal": "Navigation principale", "Nimewo telefòn li": "Son numéro de téléphone", "Nimewo telefòn ou": "Votre numéro de téléphone", "Non chèn nan": "Nom de la chaîne", "Non gwoup la": "Nom du groupe", "Non moun nan": "Nom de la personne", "Non ou": "Votre nom", "Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :": "Nous avons envoyé un code à 6 chiffres dans votre e-mail. Entrez-le ici :", "Nouvo chèn": "Nouvelle chaîne", "Nouvo mesaj": "Nouveau message", "Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».": "Vous pouvez aussi définir une sonnerie spéciale pour chaque contact : ouvrez la conversation, appuyez sur ⋮, puis « 🔔 Sonnerie de ce contact ».", "Ou poko mete PIN.": "Vous n'avez pas encore défini de PIN.", "PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.": "Le PIN et la liste des conversations verrouillées sont conservés sur ce téléphone uniquement. Les conversations verrouillées n’apparaissent pas dans la liste Discussions ; il faut le PIN pour les voir.", "Pa gen anyen ki koresponn ak rechèch la.": "Rien ne correspond à la recherche.", "Pa gen kontak ki koresponn ak rechèch la.": "Aucun contact ne correspond à la recherche.", "Pa gen konvèsasyon verouye.": "Aucune conversation verrouillée.", "Pa gen live k ap fèt kounye a nan moun w ap swiv yo.": "Aucun live en cours chez les personnes que vous suivez.", "Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.": "Parlez avec les personnes qui ont la même app : texte, voix, images, documents, appels vidéo.", "Paramèt sèvè a": "Paramètres du serveur", "Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.": "Appuyez sur le bouton pour enregistrer votre voix. Vous pouvez l’écouter avant de la publier.", "Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.": "Appuyez sur le bouton vert quand vous êtes prêt, téléchargez le fichier, puis installez-le. Votre compte et vos messages resteront.", "Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.": "Appuyez longuement sur le texte pour sélectionner la partie voulue, puis copiez-la.", "Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.": "Appuyez sur « Vérifier la mise à jour » pour voir s’il y a une nouvelle version.", "Pibliye": "Publier", "Pibliye estati a": "Publier le statut", "Pibliye foto, videyo oswa audio": "Publier une photo, une vidéo ou un audio", "Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.": "Publiez un statut texte, photo, audio ou vidéo (photo et vidéo viennent de la galerie). Tout le monde sur NEVIATALK le verra, et il disparaîtra automatiquement après 24 heures.", "Poko gen chèn. Kreye premye chèn nan !": "Pas encore de chaîne. Créez la première chaîne !", "Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !": "Pas encore de chaîne. Appuyez sur ➕ en haut pour créer la première chaîne !", "Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.": "Pas encore de discussion. Appuyez sur le bouton vert en bas à droite pour commencer un nouveau message, ou invitez vos amis à installer NEVIATALK.", "Poko gen estati. Pibliye premye estati pa w la !": "Pas encore de statut. Publiez votre premier statut !", "Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.": "Pas encore de contact à appeler. Quand d’autres personnes s’inscriront sur NEVIATALK, elles apparaîtront ici avec les boutons d’appel.", "Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.": "Pas encore d’autres inscrits. Invitez vos amis à installer NEVIATALK et à s’inscrire avec leur numéro de téléphone — ils apparaîtront ici automatiquement.", "Poko gen moun ki wè estati sa a.": "Personne n'a encore vu ce statut.", "Poko gen piblikasyon nan chèn sa a.": "Pas encore de publication dans cette chaîne.", "Profil": "Profil", "Profil mwen": "Mon profil", "Rafrechi": "Actualiser", "Rakwoché": "Raccrocher", "Refize": "Refuser", "Rele yon kontak an vwa oswa videyo": "Appeler un contact en vocal ou vidéo", "Reponn": "Répondre", "Retire PIN lan": "Retirer le PIN", "Retire fond la": "Retirer le fond", "Retire foto a": "Retirer la photo", "Retire sonri espesyal la": "Retirer la sonnerie spéciale", "Retounen": "Retour", "Sa w vle di a": "Ce que vous voulez dire", "Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.": "Seul le propriétaire de la chaîne peut publier ici. Vous, vous pouvez lire les publications.", "Sinkronize kontak telefòn mwen": "Synchroniser mes contacts téléphoniques", "Son an lè w ap rele epi lè yon apèl ap antre.": "Le son quand vous appelez et quand un appel entre.", "Son apèl": "Son d'appel", "Son pèsonèl la sere sou telefòn sa a sèlman.": "Le son personnel est conservé sur ce téléphone uniquement.", "Soneri apèl": "Sonnerie d'appel", "Sonri pa defo : Klasik": "Sonnerie par défaut : Classique", "Suiv": "Suivre", "Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.": "Suivez des chaînes pour recevoir leurs publications, ou créez votre propre chaîne.", "Sèvè a": "Serveur", "Telechaje": "Télécharger", "Telechaje estati a": "Télécharger le statut", "Teste son an": "Tester le son", "Tit live la": "Titre du live", "Tout kontak ou yo deja nan gwoup la.": "Tous vos contacts sont déjà dans le groupe.", "Transfere": "Transférer", "Tèks": "Texte", "Verifye aktyalizasyon": "Vérifier la mise à jour", "Vibre pandan l ap sone": "Vibrer pendant la sonnerie", "Videyo": "Vidéo", "Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.": "La vidéo vient de la galerie de votre téléphone (limite ~8 Mo). Regardez-la avant de la publier.", "Voye": "Envoyer", "Voye foto oswa dokiman": "Envoyer une photo ou un document", "Voye kòd konfimasyon an": "Envoyer le code de confirmation", "Voye vwa a": "Envoyer le vocal", "Yo ap reverouye lè w fèmen app la": "Elles se reverrouilleront à la fermeture de l’app", "Yo disparèt apre 24 èdtan": "Ils disparaissent après 24 heures", "— ap anrejistre…": "— enregistrement…", "‹ Anvan": "‹ Précédent", "↪️ Transfere": "↪️ Transférer", "↪️ Transfere bay…": "↪️ Transférer à…", "⚙️ Anviwònman": "⚙️ Paramètres", "⚙️ Mete lyen YouTube/Facebook mwen yo": "⚙️ Définir mes liens YouTube/Facebook", "✏️ Estati tèks": "✏️ Statut texte", "➕ Ajoute kontak": "➕ Ajouter un contact", "➕ Ajoute manm": "➕ Ajouter un membre", "➕ Nouvo chèn": "➕ Nouvelle chaîne", "➡️ Moun m ap swiv": "➡️ Personnes que je suis", "⬇️ Mete ajou kounye a": "⬇️ Mettre à jour maintenant", "⬇️ Telechaje": "⬇️ Télécharger", "⭕ Estati": "⭕ Statut", "🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.": "🆕 Nouvelle version disponible. Vous pouvez mettre à jour quand vous êtes prêt — l’app continuera de fonctionner normalement en attendant.", "🎤 Estati audio": "🎤 Statut audio", "🎬 Estati videyo": "🎬 Statut vidéo", "🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)": "🎵 Choisir mon son (fichier audio, 1 Mo maximum)", "👁 0 moun wè l": "👁 0 personne l’a vu", "👁 Moun ki wè estati a": "👁 Personnes qui ont vu le statut", "👤 Profil kontak la": "👤 Profil du contact", "👥 Abòne m yo": "👥 Mes abonnés", "👥 Enfòmasyon gwoup": "👥 Infos du groupe", "👥 Kontak": "👥 Contacts", "👥 Nouvo gwoup": "👥 Nouveau groupe", "💬 Voye mesaj": "💬 Envoyer un message", "📋 Kopye": "📋 Copier", "📋 Kopye tout tèks la": "📋 Copier tout le texte", "📞 Apèl gwoup vwa (maksimòm 4 moun)": "📞 Appel de groupe vocal (maximum 4 personnes)", "📢 Chèn": "📢 Chaînes", "📢 Nouvo chèn": "📢 Nouvelle chaîne", "📤 Pataje live Facebook mwen": "📤 Partager mon live Facebook", "📤 Pataje live YouTube mwen": "📤 Partager mon live YouTube", "📤 Pataje lyen telechajman an": "📤 Partager le lien de téléchargement", "📷 Chanje foto chèn nan": "📷 Changer la photo de la chaîne", "📷 Chanje foto gwoup la": "📷 Changer la photo du groupe", "📷 Chanje foto profil": "📷 Changer la photo de profil", "📷 Estati foto": "📷 Statut photo", "📷 Mete foto pa m": "📷 Mettre ma photo", "📷 Profil mwen": "📷 Mon profil", "📹 Apèl gwoup videyo (maksimòm 4 moun)": "📹 Appel de groupe vidéo (maximum 4 personnes)", "🔍 Chèche kontak…": "🔍 Rechercher un contact…", "🔍 Chèche…": "🔍 Rechercher…", "🔒 Konvèsasyon verouye": "🔒 Conversations verrouillées", "🔒 Mete PIN": "🔒 Définir un PIN", "🔒 PIN": "🔒 PIN", "🔒 Verouye konvèsasyon": "🔒 Verrouiller la conversation", "🔔 Chwazi sonri pa defo a": "🔔 Choisir la sonnerie par défaut", "🔔 Sonri": "🔔 Sonnerie", "🔔 Sonri kontak sa a": "🔔 Sonnerie de ce contact", "🔤 Seleksyone tèks": "🔤 Sélectionner le texte", "🔴 Kòmanse anrejistre": "🔴 Commencer l'enregistrement", "🔴 Kòmanse live": "🔴 Commencer le live", "🔴 Live": "🔴 Live", "🔴 Live YouTube / Facebook": "🔴 Live YouTube / Facebook", "🔴 Live — kòmanse oswa gade yon live": "🔴 Live — commencer ou regarder un live", "🖼️ Chanje fond ekran": "🖼️ Changer le fond d'écran", "🖼️ Fond ekran": "🖼️ Fond d'écran", "🗑️ Efase": "🗑️ Supprimer", "😊 Emoji": "😊 Emoji", "🚪 Kite gwoup la": "🚪 Quitter le groupe", " (maksimòm 4 moun)…": " (maximum 4 personnes)…", " (ou)": " (vous)", " abòne": " abonnés", " abòne obligatwa)": " abonnés requis)", " abòne pou live NEVIATALK": " abonnés pour le live NEVIATALK", " abòne pou w fè live dirèkteman ": " abonnés pour faire un live directement ", " abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.": " abonnés. En attendant, vous pouvez faire un live sur YouTube/Facebook et partager le lien ici.", " ajoute nan gwoup la ✅": " ajouté au groupe ✅", " ajoute nan kontak ou yo ✅": " ajouté à vos contacts ✅", " antre nan apèl gwoup la.": " a rejoint l'appel de groupe.", " antre nan live la 🔴": " a rejoint le live 🔴", " ap ekri…": " écrit…", " ap envite w nan yon apèl gwoup ": " vous invite à un appel de groupe ", " ap fè live : ": " est en live : ", " chwazi / 10": " sélectionné / 10", " disponib — peze bouton vèt la lè w pare.": " disponible — appuyez sur le bouton vert quand vous êtes prêt.", " disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.": " disponible. Vous pouvez mettre à jour quand vous êtes prêt — l'app continuera de fonctionner normalement en attendant.", " espektatè": " spectateurs", " espektatè · maksimòm ": " spectateurs · maximum ", " espektatè).": " spectateurs).", " estati · ": " statuts · ", " kite apèl gwoup la.": " a quitté l'appel de groupe.", " kontak jwenn sou NEVIATALK.": " contacts trouvés sur NEVIATALK.", " kontak telefòn ou gen kont NEVIATALK deja — ": " de vos contacts téléphoniques ont déjà un compte NEVIATALK — ", " kontak telefòn ou sou NEVIATALK.": " de vos contacts téléphoniques sur NEVIATALK.", " konvèsasyon verouye (sou telefòn sa a sèlman).": " conversations verrouillées (sur ce téléphone uniquement).", " kounye a ! Vin gade : ": " maintenant ! Venez regarder : ", " koupe.": " coupé.", " kòmanse suiv ou !": " a commencé à vous suivre !", " la pa valab. Verifye l nan Anviwònman.": " n'est pas valide. Vérifiez-le dans Paramètres.", " la.": " .", " manm": " membres", " manm chwazi": " membre sélectionné", " minit": " minutes", " moun ap swiv": " personnes suivies", " moun ap swiv · ": " personnes suivies · ", " moun l ap swiv": " personnes suivies", " moun wè estati sa a": " personnes ont vu ce statut", " moun wè l": " personnes l'ont vu", " moun · maksimòm 4 moun": " personnes · maximum 4 personnes", " moun/gwoup ✅": " personnes/groupes ✅", " nan gwoup ": " dans le groupe ", " nan gwoup la": " dans le groupe", " nan gwoup la ?": " dans le groupe ?", " nan yon gwoup": " dans un groupe", " ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).": " d'abord (Paramètres → 🔴 Live YouTube/Facebook).", " ou a pataje (": " partagé (", " pa ka antre : apèl la plen (maksimòm 4 moun).": " ne peut pas rejoindre : l'appel est plein (maximum 4 personnes).", " pa pase.": " n'a pas abouti.", " poko gen kont NEVIATALK ak nimewo sa a. ": " n'a pas encore de compte NEVIATALK avec ce numéro. ", " refize apèl gwoup la.": " a refusé l'appel de groupe.", " rele w. Peze ▶ pou w teste yon son.": " vous appelle. Appuyez sur ▶ pour tester un son.", " retire nan gwoup la.": " retiré du groupe.", " retire nan kontak ou yo.": " retiré de vos contacts.", " segonn.": " secondes.", " · Dènye modifikasyon : ": " · Dernière modification : ", " · ap tann lòt manm yo…": " · en attente des autres membres…", " » kreye ✅": " » créé ✅", " » la ?": " » ?", " » la deverouye 🔓": " » déverrouillé 🔓", " » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.": " » verrouillé 🔒 Il n’apparaîtra pas dans la liste Discussions.", " » la ✅": " » ✅", " » la.": " ».", " èdtan": " heures", " — peze pou w gade": " — appuyez pour regarder", "<br>Dènye vèsyon an : <strong>": "<br>Dernière version : <strong>", "<br>Ou gen dènye vèsyon an ✅": "<br>Vous avez la dernière version ✅", "<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.": "<br>🆕 Il y a une nouvelle version ! Appuyez sur le grand bouton vert « Mettre à jour maintenant » quand vous êtes prêt.", "Adrès la dwe kòmanse ak https://": "L'adresse doit commencer par https://", "Adrès sèvè a anrejistre. App la ap rekòmanse…": "Adresse du serveur enregistrée. L'app va redémarrer…", "Aktive : mesaj yo ap efase apre 24 èdtan.": "Activé : les messages seront supprimés après 24 heures.", "An liy": "En ligne", "Anrejistre vwa w anvan.": "Enregistrez votre voix d'abord.", "Anrejistreman an vid. Eseye ankò.": "L'enregistrement est vide. Réessayez.", "Antre PIN 4 chif ou a.": "Entrez votre PIN à 4 chiffres.", "Antre kòd 6 chif la isit la. Si w poko resevwa l, ": "Entrez le code à 6 chiffres ici. Si vous ne l’avez pas encore reçu, ", "Antre menm PIN lan ankò pou w konfime.": "Entrez le même PIN à nouveau pour confirmer.", "Ap anrejistre foto a…": "Enregistrement de la photo…", "Ap envite manm gwoup la… (maksimòm 4 moun)": "Invitation des membres du groupe… (maximum 4 personnes)", "Ap konekte ak live ": "Connexion au live ", "Ap konekte…": "Connexion…", "Ap konfime…": "Confirmation…", "Ap kreye chèn nan…": "Création de la chaîne…", "Ap kreye gwoup la…": "Création du groupe…", "Ap kòmanse live la…": "Démarrage du live…", "Ap pibliye…": "Publication…", "Ap transfere…": "Transfert…", "Ap verifye…": "Vérification…", "Ap voye kòd la…": "Envoi du code…", "Apèl gwoup la anile.": "L'appel de groupe est annulé.", "Apèl gwoup la plen (maksimòm 4 moun).": "L'appel de groupe est plein (maximum 4 personnes).", "Apèl gwoup videyo (maksimòm 4 moun)": "Appel de groupe vidéo (maximum 4 personnes)", "Apèl gwoup vwa (maksimòm 4 moun)": "Appel de groupe vocal (maximum 4 personnes)", "Apèl la anile.": "L'appel est annulé.", "Apèl la fini.": "L'appel est terminé.", "Apèl la koupe.": "L'appel est coupé.", "Apèl videyo ak ": "Appel vidéo avec ", "Apèl videyo ap antre…": "Appel vidéo entrant…", "Apèl vwa ak ": "Appel vocal avec ", "Apèl vwa ap antre…": "Appel vocal entrant…", "Ble fonse": "Bleu foncé", "Byenveni sou NEVIATALK, ": "Bienvenue sur NEVIATALK, ", "Chwazi omwen yon manm pou gwoup la.": "Choisissez au moins un membre pour le groupe.", "Chwazi omwen yon moun oswa yon gwoup.": "Choisissez au moins une personne ou un groupe.", "Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.": "Choisissez un PIN à 4 chiffres. Il est conservé sur ce téléphone uniquement.", "Chwazi yon fichye audio (mp3, ogg, wav…).": "Choisissez un fichier audio (mp3, ogg, wav…).", "Chwazi yon fichye videyo nan galri a.": "Choisissez un fichier vidéo dans la galerie.", "Chwazi yon foto (imaj) nan galri a.": "Choisissez une photo (image) dans la galerie.", "Chwazi yon foto (imaj) pou foto profil la.": "Choisissez une photo (image) pour la photo de profil.", "Chwazi yon foto (imaj).": "Choisissez une photo (image).", "Chwazi yon foto anvan.": "Choisissez une photo d'abord.", "Chwazi yon foto, yon videyo oswa yon audio.": "Choisissez une photo, une vidéo ou un audio.", "Chwazi yon videyo anvan.": "Choisissez une vidéo d'abord.", "Chèn NEVIATALK": "Chaîne NEVIATALK", "Chèn « ": "Chaîne « ", "Dans": "Danse", "De PIN yo pa menm. Rekòmanse.": "Les deux PIN ne sont pas identiques. Recommencez.", "Deverouye ": "Déverrouiller ", "Deverouye gwoup sa a": "Déverrouiller ce groupe", "Deverouye konvèsasyon sa a": "Déverrouiller cette conversation", "Deverouye pou sesyon sa a — peze pou w wè yo": "Déverrouillé pour cette session — appuyez pour les voir", "Dezaktive : mesaj yo ap rete.": "Désactivé : les messages resteront.", "Dokiman": "Document", "Dènye fwa li te la : ": "Vu pour la dernière fois : ", "Dènye fwa li te la : —": "Vu pour la dernière fois : —", "Ekri email ou — se la kòd konfimasyon an ap rive.": "Écrivez votre e-mail — c'est là que le code de confirmation arrivera.", "Ekri non chèn nan anvan.": "Écrivez d'abord le nom de la chaîne.", "Ekri non gwoup la anvan.": "Écrivez d'abord le nom du groupe.", "Ekri non moun nan ak yon nimewo telefòn ki valab.": "Écrivez le nom de la personne et un numéro de téléphone valide.", "Ekri non ou ak nimewo telefòn ou.": "Écrivez votre nom et votre numéro de téléphone.", "Ekri yon tèks pou estati a anvan.": "Écrivez d'abord un texte pour le statut.", "Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).": "L'e-mail n'est pas valide. Vérifiez-le et réessayez (exemple : nom@exemple.com).", "Emoji ": "Emoji ", "Enstale NEVIATALK pou nou ka pale an tan reyèl : ": "Installe NEVIATALK pour que nous puissions parler en temps réel : ", "Envite yo enstale app la !": "Invitez-les à installer l'app !", "Erè sèvè (": "Erreur du serveur (", "Estati a efase.": "Statut supprimé.", "Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.": "Le statut audio est trop long (limite ~2 Mo). Enregistrez-en un plus court.", "Estati mwen": "Mon statut", "Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.": "Votre statut est publié ✅ Il disparaîtra après 24 heures.", "Fichye a twò gwo (limit 8 Mo).": "Le fichier est trop gros (limite 8 Mo).", "Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.": "Le fichier audio est trop gros (limite 1 Mo). Choisissez un son plus court.", "Fichye pa w — sere sou telefòn sa a sèlman": "Votre fichier — conservé sur ce téléphone uniquement", "Fond ekran (tout konvèsasyon) : ": "Fond d'écran (toutes les conversations) : ", "Fond ekran an chanje 🖼️": "Fond d'écran changé 🖼️", "Fond la retire.": "Fond retiré.", "Fond sa a pou konvèsasyon sa a sèlman.": "Ce fond est pour cette conversation uniquement.", "Fond sa a pou tout konvèsasyon yo.": "Ce fond est pour toutes les conversations.", "Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.": "La photo est trop grosse pour servir de fond d'écran. Choisissez-en une plus petite.", "Foto chèn nan chanje ✅": "Photo de la chaîne changée ✅", "Foto chèn nan retire.": "Photo de la chaîne retirée.", "Foto estati a": "Photo du statut", "Foto gwoup la chanje ✅": "Photo du groupe changée ✅", "Foto gwoup la retire.": "Photo du groupe retirée.", "Foto profil la retire.": "Photo de profil retirée.", "Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.": "Votre photo de profil est changée ✅ Tous vos contacts la verront.", "Foto sa a pa ka li. Chwazi yon lòt foto.": "Cette photo ne peut pas être lue. Choisissez une autre photo.", "Gade": "Regarder", "Gwoup": "Groupe", "Gwoup « ": "Groupe « ", "Itilizatè NEVIATALK": "Utilisateur NEVIATALK", "Kamera a koupe.": "Caméra coupée.", "Kamera a louvri.": "Caméra ouverte.", "Kamera/mikwo a pa disponib.": "Caméra/micro non disponible.", "Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.": "Caméra/micro non disponible. Donnez les autorisations à l'app pour le live.", "Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.": "Caméra/micro non disponible. Donnez les autorisations à l'app.", "Kite live la": "Quitter le live", "Klasik": "Classique", "Klasik (pa defo)": "Classique (par défaut)", "Klòch": "Cloche", "Koneksyon ak ": "Connexion avec ", "Konekte": "Connecté", "Konekte anvan pou w chanje foto profil ou.": "Connectez-vous d'abord pour changer votre photo de profil.", "Konekte anvan.": "Connectez-vous d'abord.", "Kontak mwen yo": "Mes contacts", "Kontak telefòn mwen": "Mes contacts téléphoniques", "Konvèsasyon verouye (": "Conversations verrouillées (", "Konvèsasyon « ": "Conversation « ", "Kopye": "Copier", "Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.": "Écoutez l’enregistrement, puis appuyez sur « Publier le statut » s’il est bon.", "Kòd konfimasyon an voye.": "Code de confirmation envoyé.", "Kòd la dwe gen 6 chif.": "Le code doit avoir 6 chiffres.", "Kòd la voye nan email ou a 📧": "Le code est envoyé dans votre e-mail 📧", "Live ": "Live ", "Live la fini.": "Le live est terminé.", "Live la plen (maksimòm ": "Le live est plein (maximum ", "Live mwen": "Mon live", "Live mwen sou ": "Mon live sur ", "Lyen ": "Lien ", "Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).": "Le lien Facebook n'est pas valide (exemple : https://facebook.com/…/videos/…).", "Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).": "Le lien YouTube n'est pas valide (exemple : https://youtube.com/live/…).", "Lyen an kopye — kole l nan yon mesaj pou voye l.": "Lien copié — collez-le dans un message pour l’envoyer.", "Lyen live yo anrejistre ✅": "Liens de live enregistrés ✅", "Lyen telechajman an : ": "Lien de téléchargement : ", "Melodi dous": "Douce mélodie", "Mesaj la efase.": "Message supprimé.", "Mesaj la transfere bay ": "Message transféré à ", "Mesaj vokal la twò long.": "Le message vocal est trop long.", "Mete lyen live ": "Définissez le lien du live ", "Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.": "Définissez d'abord un PIN à 4 chiffres pour pouvoir verrouiller des conversations.", "Mikwo a koupe.": "Micro coupé.", "Mikwo a louvri.": "Micro ouvert.", "Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.": "Micro non disponible. Donnez l'autorisation du micro à l'app dans les paramètres de votre téléphone, puis réessayez.", "Mikwo a pa disponib. Bay app la pèmisyon mikwo a.": "Micro non disponible. Donnez l'autorisation du micro à l'app.", "Nou voye kòd la nan email ou a (": "Nous avons envoyé le code dans votre e-mail (", "Nouvo mesaj de ": "Nouveau message de ", "Nouvo mesaj 🔒": "Nouveau message 🔒", "Nouvo vèsyon ": "Nouvelle version ", "Nwit": "Nuit", "Okenn kontak telefòn ou poko gen kont NEVIATALK. ": "Aucun de vos contacts téléphoniques n'a encore de compte NEVIATALK. ", "Ou an live 🔴 Abòne w yo ap resevwa anons la.": "Vous êtes en live 🔴 Vos abonnés recevront l’annonce.", "Ou ap suiv ": "Vous suivez ", "Ou ap suiv chèn « ": "Vous suivez la chaîne « ", "Ou bezwen ": "Il vous faut ", "Ou bezwen 1000 abòne pou live NEVIATALK.": "Il vous faut 1000 abonnés pour le live NEVIATALK.", "Ou deja nan yon apèl oswa yon live.": "Vous êtes déjà dans un appel ou un live.", "Ou dekonekte.": "Vous êtes déconnecté.", "Ou gen dènye vèsyon an (": "Vous avez la dernière version (", "Ou ka transfere bay 10 moun maksimòm": "Vous pouvez transférer à 10 personnes maximum", "Ou kite apèl gwoup la.": "Vous avez quitté l'appel de groupe.", "Ou kite gwoup la.": "Vous avez quitté le groupe.", "Ou kite live la.": "Vous avez quitté le live.", "Ou pa nan gwoup sa a ankò.": "Vous n'êtes plus dans ce groupe.", "Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.": "Vous n'avez pas utilisé NEVIATALK depuis 30 jours. Inscrivez-vous à nouveau pour continuer.", "Ou poko konekte.": "Vous n'êtes pas encore connecté.", "Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.": "Vous n'avez pas encore défini de PIN. Allez dans Paramètres → 🔒 Verrouiller les conversations.", "Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ": "Vous avez refusé l’autorisation des contacts. Pour synchroniser, donnez à NEVIATALK ", "Ou sispann suiv ": "Vous ne suivez plus ", "Ou sispann suiv chèn « ": "Vous ne suivez plus la chaîne « ", "Ou sèten ou vle efase mesaj sa a ?": "Êtes-vous sûr de vouloir supprimer ce message ?", "Ou sèten ou vle efase piblikasyon sa a ?": "Êtes-vous sûr de vouloir supprimer cette publication ?", "Ou sèten ou vle kite gwoup « ": "Êtes-vous sûr de vouloir quitter le groupe « ", "Ouvri": "Ouvrir", "PIN aktif · ": "PIN actif · ", "PIN lan chanje 🔒": "PIN changé 🔒", "PIN lan mete 🔒": "PIN défini 🔒", "PIN lan pa bon. Eseye ankò (": "Le PIN n'est pas bon. Réessayez (", "PIN lan pa bon. Rete tann ": "Le PIN n'est pas bon. Attendez ", "PIN lan retire. Konvèsasyon yo pa verouye ankò.": "PIN retiré. Les conversations ne sont plus verrouillées.", "Pa gen diskisyon ki koresponn ak rechèch la.": "Aucune discussion ne correspond à la recherche.", "Pa gen lòt manm nan gwoup la pou w rele.": "Il n'y a pas d'autre membre dans le groupe à appeler.", "Pa ka jwenn sèvè a (": "Impossible de joindre le serveur (", "Pa ka kopye tèks la.": "Impossible de copier le texte.", "Pa ka pataje live la kounye a. Verifye koneksyon w.": "Impossible de partager le live maintenant. Vérifiez votre connexion.", "Pa ka sere sonri a sou telefòn nan (espas plen ?).": "Impossible de conserver la sonnerie sur le téléphone (espace plein ?).", "Pa ka verifye abòne w yo kounye a.": "Impossible de vérifier vos abonnés maintenant.", "Pa ka verifye aktyalizasyon an : ": "Impossible de vérifier la mise à jour : ", "Pa w": "Le vôtre", "Patisipan : ": "Participants : ", "Peze epi antre PIN ou pou w wè yo": "Appuyez et entrez votre PIN pour les voir", "Piblikasyon an efase.": "Publication supprimée.", "Piblikasyon an parèt nan chèn nan ✅": "La publication apparaît dans la chaîne ✅", "Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».": "Vous ne suivez encore personne. Ouvrez le profil d’un contact et appuyez sur « Suivre ».", "Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !": "Pas encore d’abonnés. Partagez NEVIATALK avec vos amis pour qu’ils vous suivent !", "Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ": "Pas encore de discussion. Appuyez sur le bouton vert en bas à droite pour commencer ", "Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ": "Pas encore d’autres inscrits. Invitez vos amis à installer NEVIATALK et à ", "Pwason": "Poisson", "Retire ": "Retirer ", "Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.": "Retirer le PIN ? Toutes les conversations verrouillées seront déverrouillées.", "Retire chwa a (retounen sou Klasik)": "Retirer le choix (revenir à Classique)", "Retire kontak la": "Retirer le contact", "Retire sonri espesyal la (retounen sou pa defo a)": "Retirer la sonnerie spéciale (revenir à celle par défaut)", "Ritm": "Rythme", "Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.": "C'est votre propre numéro — vous n'avez pas besoin de vous ajouter.", "Sesyon w ekspire. Enskri ankò pou kontinye.": "Votre session a expiré. Inscrivez-vous à nouveau pour continuer.", "Sinkronizasyon an pa mache : ": "La synchronisation ne fonctionne pas : ", "Sinkronizasyon fini : ": "Synchronisation terminée : ", "Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.": "Synchronisation terminée : aucun de vos contacts n'est encore sur NEVIATALK.", "Sinkronizasyon kontak la dezaktive.": "Synchronisation des contacts désactivée.", "Sinkronizasyon kontak la mache sèlman nan app Android la, ": "La synchronisation des contacts fonctionne seulement dans l’app Android, ", "Sispann suiv": "Ne plus suivre", "Sispann tès la": "Arrêter le test", "Solèy kouche": "Coucher de soleil", "Solèy leve": "Lever de soleil", "Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.": "Le son est prêt — appuyez sur « Enregistrer la sonnerie ». Il est conservé sur ce téléphone uniquement.", "Son entegre NEVIATALK": "Son intégré NEVIATALK", "Son pa m": "Mon son", "Son sa a ap sone lè ": "Ce son sonnera quand ", "Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.": "Ce son sonnera pour tous les appels sans sonnerie spéciale. Appuyez sur ▶ pour tester un son.", "Sonri a anrejistre : ": "Sonnerie enregistrée : ", "Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.": "Sonnerie spéciale retirée — les appels de ce contact utiliseront la sonnerie par défaut.", "Sonri pa defo : ": "Sonnerie par défaut : ", "Sonri pa defo a retounen sou Klasik.": "La sonnerie par défaut revient à Classique.", "Suiv an retou": "Suivre en retour", "Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :": "Vérifiez votre boîte de réception (et les spams), puis entrez le code à 6 chiffres ici :", "Telechajman an kòmanse ⬇️ ": "Téléchargement commencé ⬇️ ", "Telechajman nouvo vèsyon an ap kòmanse…": "Le téléchargement de la nouvelle version va commencer…", "Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.": "Le téléphone n'a pas assez d'espace pour conserver ce son. Choisissez-en un plus petit.", "Telefòn/navigatè sa a pa sipòte PIN sekirize a.": "Ce téléphone/navigateur ne prend pas en charge le PIN sécurisé.", "Teste ": "Tester ", "Ti pwen": "Petits points", "Tout itilizatè NEVIATALK": "Tous les utilisateurs NEVIATALK", "Transfere bay ": "Transférer à ", "Transfè a pa mache. Eseye ankò.": "Le transfert ne fonctionne pas. Réessayez.", "Twòp PIN ki pa bon. Rete tann ": "Trop de PIN incorrects. Attendez ", "Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.": "Vérifiez votre connexion Internet et l’adresse du serveur dans Paramètres.", "Verifye koneksyon w epi peze ↻ anlè a.": "Vérifiez votre connexion et appuyez sur ↻ en haut.", "Videyo a pa ka li. Chwazi yon lòt videyo.": "La vidéo ne peut pas être lue. Choisissez une autre vidéo.", "Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.": "La vidéo est trop grosse (limite ~8 Mo). Choisissez-en une plus courte.", "Voye lyen telechajman an ba li pou l enstale app la epi enskri : ": "Envoyez-lui le lien de téléchargement pour qu'il installe l'app et s'inscrive : ", "Vyolèt": "Violet", "Vèsyon ou genyen an : <strong>": "Votre version : <strong>", "Vèt fonse": "Vert foncé", "Wouj fonse": "Rouge foncé", "Wè profil ": "Voir le profil ", "Yon moun": "Une personne", "Yè": "Hier", "anons live": "annonce de live", "ap ekri…": "écrit…", "chèn ou a": "votre chaîne", "enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.": "s'inscrire avec leur numéro de téléphone — ils apparaîtront ici automatiquement.", "estati w": "votre statut", "foto pa w": "votre photo", "gen ": "il y a ", "jodi a ": "aujourd'hui ", "kounye a": "maintenant", "mande administratè a ba w kòd la.": "demandez le code à l'administrateur.", "pa defo": "par défaut", "pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.": "pas dans le navigateur. Installez l'APK NEVIATALK pour l'utiliser.", "pèmisyon li kontak telefòn ou yo lè l mande w.": "autorisation de lire vos contacts téléphoniques quand il vous la demande.", "pèsonalize": "personnalisé", "solèy": "soleil", "sou NEVIATALK. Ou manke ": " sur NEVIATALK. Il vous manque ", "yo nan seksyon « Kontak telefòn mwen » an.": " dans la section « Mes contacts téléphoniques ».", "yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.": "un nouveau message, ou invitez vos amis à installer NEVIATALK.", "⏹️ Sispann anrejistreman an": "⏹️ Arrêter l'enregistrement", "⚽ Aktivite": "⚽ Activités", "✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».": "✅ Vous pouvez faire un live sur NEVIATALK ! Écrivez un titre et appuyez sur « Commencer le live ».", "✏️ Tèks": "✏️ Texte", "❤️ Senbòl": "❤️ Symboles", "➡️ Moun l ap swiv": "➡️ Personnes suivies", "⬇️ Mete ajou kounye a (vèsyon ": "⬇️ Mettre à jour maintenant (version ", "🆕 Nouvo vèsyon ": "🆕 Nouvelle version ", "🍔 Manje": "🍔 Nourriture", "🎤 Audio": "🎤 Audio", "🎤 Vwa": "🎤 Voix", "🎬 Videyo": "🎬 Vidéo", "🐶 Bèt/Nati": "🐶 Animaux/Nature", "👋 Moun": "👋 Personnes", "👥 Abòne": "👥 Abonnés", "👥 Gwoup · ": "👥 Groupe · ", "💡 Objè": "💡 Objets", "📄 Dokiman": "📄 Document", "📷 Foto": "📷 Photo", "🔒 Chanje PIN": "🔒 Changer le PIN", "🔒 Retire PIN": "🔒 Retirer le PIN", "🔓 Deverouye konvèsasyon": "🔓 Déverrouiller la conversation", "🔔 Sonri ": "🔔 Sonnerie ", "🔔 Sonri pa defo": "🔔 Sonnerie par défaut", "🔴 An dirèk — ": "🔴 En direct — ", "🔴 Kòmanse live (": "🔴 Commencer le live (", "🔴 Mwen an live sou ": "🔴 Je suis en live sur ", "😀 Figi": "😀 Visages", "🚗 Vwayaj": "🚗 Voyages", "30 jou": "30 jours", "Admin": "Admin", "Facebook": "Facebook", "Live": "Live", "NEVIATALK": "NEVIATALK", "YouTube": "YouTube", "🌐 Lang": "🌐 Langue", "Lang app la": "Langue de l'app", "Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.": "Choisissez la langue de l'app. Le changement s'applique immédiatement, sans redémarrer l'app.", "NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.7.2 — parlez en temps réel avec les personnes qui ont la même app. Nouveau dans 1.7.2 : paramètre de langue (Kreyòl Ayisyen, Français, English) dans Paramètres. Avant : seuls les noms apparaissent, sonnerie par contact, appels de groupe, conversations verrouillées, abonnés et live."}, en: {"0 chwazi / 10": "0 selected / 10", "0 manm chwazi": "0 member selected", "Abòne": "Followers", "Adrès sèvè NEVIATALK la": "NEVIATALK server address", "Ajoute estati": "Add status", "Ajoute kontak": "Add contact", "Ajoute kontak la": "Add the contact", "Aktalizasyon": "Update", "Anile": "Cancel", "Anrejistre adrès la": "Save the address", "Anrejistre lyen yo": "Save the links", "Anrejistre sonri a": "Save the ringtone", "Anviwònman": "Settings", "Ap chaje estati yo…": "Loading statuses…", "Ap chaje…": "Loading…", "Ap sone…": "Ringing…", "Ap verifye abòne w yo…": "Checking your followers…", "Apre ›": "Next ›", "Apèl": "Calls", "Apèl ap antre…": "Incoming call…", "Apèl gwoup": "Group call", "Apèl gwoup ap antre…": "Incoming group call…", "Apèl konferans ak manm gwoup la — maksimòm 4 moun.": "Conference call with group members — maximum 4 people.", "Apèl videyo": "Video call", "Apèl vwa": "Voice call", "Audio": "Audio", "Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.": "Only change this address if the administrator gives you another one. After saving, the app will restart.", "Chanje nimewo a": "Change the number", "Chwazi jiska 10 moun oswa gwoup.": "Choose up to 10 people or groups.", "Chèn li yo": "Their channels", "Dekonekte": "Log out", "Dekouvri epi swiv chèn yo": "Discover and follow channels", "Deskripsyon": "Description", "Di sa chèn nan ye…": "Describe the channel…", "Diskisyon": "Chats", "Efase": "Delete", "Efase estati a": "Delete the status", "Efase tout bagay apre 24 èdtan": "Delete everything after 24 hours", "Egzanp : +509 3456 7890": "Example: +509 3456 7890", "Egzanp : Fanmi an": "Example: The family", "Egzanp : Marie": "Example: Marie", "Egzanp : Nouvèl NEVIATALK": "Example: NEVIATALK News", "Egzanp : Pale sou fanmi an": "Example: Talking about family", "Egzanp : RICKS": "Example: RICKS", "Egzanp : non@egzanp.com": "Example: name@example.com", "Ekri estati ou a isit la…": "Write your status here…", "Ekri yon mesaj…": "Write a message…", "Ekri yon piblikasyon…": "Write a post…", "Email ou": "Your email", "Emoji": "Emoji", "Enfòmasyon gwoup": "Group info", "Estati": "Status", "Estati foto": "Photo status", "Fini live la": "End the live", "Fond ekran": "Wallpaper", "Fond ekran : pa defo": "Wallpaper: default", "Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.": "This wallpaper applies to all conversations. You can set a special wallpaper for a single conversation from the ⋮ menu inside the conversation.", "Foto": "Photo", "Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.": "The photo comes from your phone gallery. Look at it before publishing.", "Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.": "Your profile photo appears next to your name in contacts, conversations and statuses. You can change it whenever you want.", "Fèmen": "Close", "Fèmen emoji yo": "Close emojis", "Kite apèl la": "Leave the call", "Kite gwoup la": "Leave the group", "Konfidansyalite": "Privacy", "Konfime epi kreye kont mwen": "Confirm and create my account", "Konsènan": "About", "Kont mwen an": "My account", "Kontak": "Contacts", "Koupe kamera a": "Turn off camera", "Koupe mikwo a": "Mute microphone", "Kreye chèn nan": "Create the channel", "Kreye gwoup la": "Create the group", "Kòd konfimasyon": "Confirmation code", "Kòd konfimasyon an ap rive nan email ou a.": "The confirmation code will arrive in your email.", "L ap swiv": "Following", "Live NEVIATALK ak live moun w ap swiv yo": "NEVIATALK lives and lives of people you follow", "Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.": "NEVIATALK live streams directly from your phone (maximum 10 viewers). For more people, go live on YouTube/Facebook and share the link here.", "Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).": "YouTube/Facebook live happens in the YouTube or Facebook app. NEVIATALK is for announcing it and sharing the link with your followers (in your channel and your status).", "Live k ap fèt kounye a": "Lives happening now", "Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.": "The live happens in the YouTube or Facebook app; NEVIATALK announces it and shares the link with your followers.", "Live pa m (NEVIATALK)": "My live (NEVIATALK)", "Lyen live Facebook mwen": "My Facebook live link", "Lyen live YouTube mwen": "My YouTube live link", "Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.": "When you turn it on, the app searches your phone contacts for people who already have a NEVIATALK account, and they appear in the contacts list with the name you saved for them.", "Maksimòm 4 moun": "Maximum 4 people", "Manm yo": "Members", "Meni": "Menu", "Meni konvèsasyon": "Conversation menu", "Mesaj": "Message", "Mesaj vokal": "Voice message", "Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.": "Messages are automatically deleted from the server after 24 hours.", "Moun ki gen NEVIATALK": "People on NEVIATALK", "Moun sa a poko gen chèn.": "This person has no channel yet.", "Navigasyon prensipal": "Main navigation", "Nimewo telefòn li": "Their phone number", "Nimewo telefòn ou": "Your phone number", "Non chèn nan": "Channel name", "Non gwoup la": "Group name", "Non moun nan": "Person's name", "Non ou": "Your name", "Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :": "We sent a 6-digit code to your email. Enter it here:", "Nouvo chèn": "New channel", "Nouvo mesaj": "New message", "Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».": "You can also set a special ringtone for each contact: open the conversation, tap ⋮, then “🔔 This contact’s ringtone”.", "Ou poko mete PIN.": "You have not set a PIN yet.", "PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.": "The PIN and locked conversation list are stored on this phone only. Locked conversations do not appear in the Chats list; you need the PIN to see them.", "Pa gen anyen ki koresponn ak rechèch la.": "Nothing matches the search.", "Pa gen kontak ki koresponn ak rechèch la.": "No contact matches the search.", "Pa gen konvèsasyon verouye.": "No locked conversations.", "Pa gen live k ap fèt kounye a nan moun w ap swiv yo.": "No live happening now from people you follow.", "Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.": "Talk with people who have the same app: text, voice, images, documents, video calls.", "Paramèt sèvè a": "Server settings", "Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.": "Tap the button to record your voice. You can listen before publishing.", "Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.": "Tap the green button when ready, download the file, then install it. Your account and messages will remain.", "Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.": "Long-press the text to select the part you want, then copy it.", "Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.": "Tap “Check for update” to see if there is a new version.", "Pibliye": "Publish", "Pibliye estati a": "Publish status", "Pibliye foto, videyo oswa audio": "Publish photo, video or audio", "Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.": "Publish a text, photo, audio or video status (photo and video come from the gallery). Everyone on NEVIATALK will see it, and it disappears automatically after 24 hours.", "Poko gen chèn. Kreye premye chèn nan !": "No channels yet. Create the first channel!", "Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !": "No channels yet. Tap ➕ at the top to create the first channel!", "Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.": "No chats yet. Tap the green button at bottom right to start a new message, or invite your friends to install NEVIATALK.", "Poko gen estati. Pibliye premye estati pa w la !": "No statuses yet. Publish your first status!", "Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.": "No contacts to call yet. When other people register on NEVIATALK, they will appear here with call buttons.", "Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.": "No other registered people yet. Invite your friends to install NEVIATALK and register with their phone number — they will appear here automatically.", "Poko gen moun ki wè estati sa a.": "No one has seen this status yet.", "Poko gen piblikasyon nan chèn sa a.": "No posts in this channel yet.", "Profil": "Profile", "Profil mwen": "My profile", "Rafrechi": "Refresh", "Rakwoché": "Hang up", "Refize": "Decline", "Rele yon kontak an vwa oswa videyo": "Call a contact by voice or video", "Reponn": "Answer", "Retire PIN lan": "Remove the PIN", "Retire fond la": "Remove wallpaper", "Retire foto a": "Remove photo", "Retire sonri espesyal la": "Remove special ringtone", "Retounen": "Back", "Sa w vle di a": "What you want to say", "Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.": "Only the channel owner can publish here. You can read the posts.", "Sinkronize kontak telefòn mwen": "Sync my phone contacts", "Son an lè w ap rele epi lè yon apèl ap antre.": "The sound when you call and when a call comes in.", "Son apèl": "Call sound", "Son pèsonèl la sere sou telefòn sa a sèlman.": "The personal sound is stored on this phone only.", "Soneri apèl": "Call ringtone", "Sonri pa defo : Klasik": "Default ringtone: Classic", "Suiv": "Follow", "Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.": "Follow channels to receive their posts, or create your own channel.", "Sèvè a": "Server", "Telechaje": "Download", "Telechaje estati a": "Download status", "Teste son an": "Test the sound", "Tit live la": "Live title", "Tout kontak ou yo deja nan gwoup la.": "All your contacts are already in the group.", "Transfere": "Forward", "Tèks": "Text", "Verifye aktyalizasyon": "Check for update", "Vibre pandan l ap sone": "Vibrate while ringing", "Videyo": "Video", "Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.": "The video comes from your phone gallery (limit ~8 MB). Watch it before publishing.", "Voye": "Send", "Voye foto oswa dokiman": "Send photo or document", "Voye kòd konfimasyon an": "Send confirmation code", "Voye vwa a": "Send voice", "Yo ap reverouye lè w fèmen app la": "They will re-lock when you close the app", "Yo disparèt apre 24 èdtan": "They disappear after 24 hours", "— ap anrejistre…": "— recording…", "‹ Anvan": "‹ Previous", "↪️ Transfere": "↪️ Forward", "↪️ Transfere bay…": "↪️ Forward to…", "⚙️ Anviwònman": "⚙️ Settings", "⚙️ Mete lyen YouTube/Facebook mwen yo": "⚙️ Set my YouTube/Facebook links", "✏️ Estati tèks": "✏️ Text status", "➕ Ajoute kontak": "➕ Add contact", "➕ Ajoute manm": "➕ Add member", "➕ Nouvo chèn": "➕ New channel", "➡️ Moun m ap swiv": "➡️ People I follow", "⬇️ Mete ajou kounye a": "⬇️ Update now", "⬇️ Telechaje": "⬇️ Download", "⭕ Estati": "⭕ Status", "🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.": "🆕 New version available. You can update when ready — the app will keep working normally while you wait.", "🎤 Estati audio": "🎤 Audio status", "🎬 Estati videyo": "🎬 Video status", "🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)": "🎵 Choose my sound (audio file, 1 MB maximum)", "👁 0 moun wè l": "👁 0 people saw it", "👁 Moun ki wè estati a": "👁 People who saw the status", "👤 Profil kontak la": "👤 Contact profile", "👥 Abòne m yo": "👥 My followers", "👥 Enfòmasyon gwoup": "👥 Group info", "👥 Kontak": "👥 Contacts", "👥 Nouvo gwoup": "👥 New group", "💬 Voye mesaj": "💬 Send message", "📋 Kopye": "📋 Copy", "📋 Kopye tout tèks la": "📋 Copy all text", "📞 Apèl gwoup vwa (maksimòm 4 moun)": "📞 Group voice call (maximum 4 people)", "📢 Chèn": "📢 Channels", "📢 Nouvo chèn": "📢 New channel", "📤 Pataje live Facebook mwen": "📤 Share my Facebook live", "📤 Pataje live YouTube mwen": "📤 Share my YouTube live", "📤 Pataje lyen telechajman an": "📤 Share download link", "📷 Chanje foto chèn nan": "📷 Change channel photo", "📷 Chanje foto gwoup la": "📷 Change group photo", "📷 Chanje foto profil": "📷 Change profile photo", "📷 Estati foto": "📷 Photo status", "📷 Mete foto pa m": "📷 Set my photo", "📷 Profil mwen": "📷 My profile", "📹 Apèl gwoup videyo (maksimòm 4 moun)": "📹 Group video call (maximum 4 people)", "🔍 Chèche kontak…": "🔍 Search contacts…", "🔍 Chèche…": "🔍 Search…", "🔒 Konvèsasyon verouye": "🔒 Locked conversations", "🔒 Mete PIN": "🔒 Set PIN", "🔒 PIN": "🔒 PIN", "🔒 Verouye konvèsasyon": "🔒 Lock conversation", "🔔 Chwazi sonri pa defo a": "🔔 Choose default ringtone", "🔔 Sonri": "🔔 Ringtone", "🔔 Sonri kontak sa a": "🔔 This contact's ringtone", "🔤 Seleksyone tèks": "🔤 Select text", "🔴 Kòmanse anrejistre": "🔴 Start recording", "🔴 Kòmanse live": "🔴 Start live", "🔴 Live": "🔴 Live", "🔴 Live YouTube / Facebook": "🔴 Live YouTube / Facebook", "🔴 Live — kòmanse oswa gade yon live": "🔴 Live — start or watch a live", "🖼️ Chanje fond ekran": "🖼️ Change wallpaper", "🖼️ Fond ekran": "🖼️ Wallpaper", "🗑️ Efase": "🗑️ Delete", "😊 Emoji": "😊 Emoji", "🚪 Kite gwoup la": "🚪 Leave the group", " (maksimòm 4 moun)…": " (maximum 4 people)…", " (ou)": " (you)", " abòne": " followers", " abòne obligatwa)": " followers required)", " abòne pou live NEVIATALK": " followers for NEVIATALK live", " abòne pou w fè live dirèkteman ": " followers to go live directly ", " abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.": " followers. Meanwhile, you can go live on YouTube/Facebook and share the link here.", " ajoute nan gwoup la ✅": " added to the group ✅", " ajoute nan kontak ou yo ✅": " added to your contacts ✅", " antre nan apèl gwoup la.": " joined the group call.", " antre nan live la 🔴": " joined the live 🔴", " ap ekri…": " is typing…", " ap envite w nan yon apèl gwoup ": " invites you to a group call ", " ap fè live : ": " is live: ", " chwazi / 10": " selected / 10", " disponib — peze bouton vèt la lè w pare.": " available — tap the green button when ready.", " disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.": " available. You can update when ready — the app will keep working normally while you wait.", " espektatè": " viewers", " espektatè · maksimòm ": " viewers · maximum ", " espektatè).": " viewers).", " estati · ": " statuses · ", " kite apèl gwoup la.": " left the group call.", " kontak jwenn sou NEVIATALK.": " contacts found on NEVIATALK.", " kontak telefòn ou gen kont NEVIATALK deja — ": " of your phone contacts already have a NEVIATALK account — ", " kontak telefòn ou sou NEVIATALK.": " of your phone contacts on NEVIATALK.", " konvèsasyon verouye (sou telefòn sa a sèlman).": " locked conversations (on this phone only).", " kounye a ! Vin gade : ": " now! Come watch: ", " koupe.": " off.", " kòmanse suiv ou !": " started following you!", " la pa valab. Verifye l nan Anviwònman.": " is not valid. Check it in Settings.", " la.": ".", " manm": " members", " manm chwazi": " member selected", " minit": " minutes ago", " moun ap swiv": " following", " moun ap swiv · ": " following · ", " moun l ap swiv": " following", " moun wè estati sa a": " people saw this status", " moun wè l": " people saw it", " moun · maksimòm 4 moun": " people · maximum 4 people", " moun/gwoup ✅": " people/groups ✅", " nan gwoup ": " in the group ", " nan gwoup la": " in the group", " nan gwoup la ?": " in the group?", " nan yon gwoup": " in a group", " ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).": " first (Settings → 🔴 Live YouTube/Facebook).", " ou a pataje (": " shared (", " pa ka antre : apèl la plen (maksimòm 4 moun).": " cannot join: the call is full (maximum 4 people).", " pa pase.": " did not go through.", " poko gen kont NEVIATALK ak nimewo sa a. ": " has no NEVIATALK account with this number yet. ", " refize apèl gwoup la.": " declined the group call.", " rele w. Peze ▶ pou w teste yon son.": " is calling you. Tap ▶ to test a sound.", " retire nan gwoup la.": " removed from the group.", " retire nan kontak ou yo.": " removed from your contacts.", " segonn.": " seconds.", " · Dènye modifikasyon : ": " · Last modified: ", " · ap tann lòt manm yo…": " · waiting for other members…", " » kreye ✅": "” created ✅", " » la ?": "”?", " » la deverouye 🔓": "” unlocked 🔓", " » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.": "” locked 🔒 It will not appear in the Chats list.", " » la ✅": "” ✅", " » la.": "”.", " èdtan": " hours ago", " — peze pou w gade": " — tap to watch", "<br>Dènye vèsyon an : <strong>": "<br>Latest version: <strong>", "<br>Ou gen dènye vèsyon an ✅": "<br>You have the latest version ✅", "<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.": "<br>🆕 There is a new version! Tap the big green “Update now” button when ready.", "Adrès la dwe kòmanse ak https://": "The address must start with https://", "Adrès sèvè a anrejistre. App la ap rekòmanse…": "Server address saved. The app will restart…", "Aktive : mesaj yo ap efase apre 24 èdtan.": "On: messages will be deleted after 24 hours.", "An liy": "Online", "Anrejistre vwa w anvan.": "Record your voice first.", "Anrejistreman an vid. Eseye ankò.": "The recording is empty. Try again.", "Antre PIN 4 chif ou a.": "Enter your 4-digit PIN.", "Antre kòd 6 chif la isit la. Si w poko resevwa l, ": "Enter the 6-digit code here. If you have not received it yet, ", "Antre menm PIN lan ankò pou w konfime.": "Enter the same PIN again to confirm.", "Ap anrejistre foto a…": "Saving the photo…", "Ap envite manm gwoup la… (maksimòm 4 moun)": "Inviting group members… (maximum 4 people)", "Ap konekte ak live ": "Connecting to live ", "Ap konekte…": "Connecting…", "Ap konfime…": "Confirming…", "Ap kreye chèn nan…": "Creating the channel…", "Ap kreye gwoup la…": "Creating the group…", "Ap kòmanse live la…": "Starting the live…", "Ap pibliye…": "Publishing…", "Ap transfere…": "Forwarding…", "Ap verifye…": "Checking…", "Ap voye kòd la…": "Sending the code…", "Apèl gwoup la anile.": "The group call was cancelled.", "Apèl gwoup la plen (maksimòm 4 moun).": "The group call is full (maximum 4 people).", "Apèl gwoup videyo (maksimòm 4 moun)": "Group video call (maximum 4 people)", "Apèl gwoup vwa (maksimòm 4 moun)": "Group voice call (maximum 4 people)", "Apèl la anile.": "The call was cancelled.", "Apèl la fini.": "The call ended.", "Apèl la koupe.": "The call was cut off.", "Apèl videyo ak ": "Video call with ", "Apèl videyo ap antre…": "Incoming video call…", "Apèl vwa ak ": "Voice call with ", "Apèl vwa ap antre…": "Incoming voice call…", "Ble fonse": "Dark blue", "Byenveni sou NEVIATALK, ": "Welcome to NEVIATALK, ", "Chwazi omwen yon manm pou gwoup la.": "Choose at least one member for the group.", "Chwazi omwen yon moun oswa yon gwoup.": "Choose at least one person or group.", "Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.": "Choose a 4-digit PIN. It is stored on this phone only.", "Chwazi yon fichye audio (mp3, ogg, wav…).": "Choose an audio file (mp3, ogg, wav…).", "Chwazi yon fichye videyo nan galri a.": "Choose a video file from the gallery.", "Chwazi yon foto (imaj) nan galri a.": "Choose a photo (image) from the gallery.", "Chwazi yon foto (imaj) pou foto profil la.": "Choose a photo (image) for the profile photo.", "Chwazi yon foto (imaj).": "Choose a photo (image).", "Chwazi yon foto anvan.": "Choose a photo first.", "Chwazi yon foto, yon videyo oswa yon audio.": "Choose a photo, video or audio.", "Chwazi yon videyo anvan.": "Choose a video first.", "Chèn NEVIATALK": "NEVIATALK channel", "Chèn « ": "Channel “", "Dans": "Dance", "De PIN yo pa menm. Rekòmanse.": "The two PINs do not match. Start over.", "Deverouye ": "Unlock ", "Deverouye gwoup sa a": "Unlock this group", "Deverouye konvèsasyon sa a": "Unlock this conversation", "Deverouye pou sesyon sa a — peze pou w wè yo": "Unlocked for this session — tap to see them", "Dezaktive : mesaj yo ap rete.": "Off: messages will stay.", "Dokiman": "Document", "Dènye fwa li te la : ": "Last seen: ", "Dènye fwa li te la : —": "Last seen: —", "Ekri email ou — se la kòd konfimasyon an ap rive.": "Write your email — that is where the confirmation code will arrive.", "Ekri non chèn nan anvan.": "Write the channel name first.", "Ekri non gwoup la anvan.": "Write the group name first.", "Ekri non moun nan ak yon nimewo telefòn ki valab.": "Write the person's name and a valid phone number.", "Ekri non ou ak nimewo telefòn ou.": "Write your name and your phone number.", "Ekri yon tèks pou estati a anvan.": "Write a text for the status first.", "Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).": "The email is not valid. Check it and try again (example: name@example.com).", "Emoji ": "Emoji ", "Enstale NEVIATALK pou nou ka pale an tan reyèl : ": "Install NEVIATALK so we can talk in real time: ", "Envite yo enstale app la !": "Invite them to install the app!", "Erè sèvè (": "Server error (", "Estati a efase.": "Status deleted.", "Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.": "The audio status is too long (limit ~2 MB). Record a shorter one.", "Estati mwen": "My status", "Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.": "Your status is published ✅ It will disappear after 24 hours.", "Fichye a twò gwo (limit 8 Mo).": "The file is too big (limit 8 MB).", "Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.": "The audio file is too big (limit 1 MB). Choose a shorter sound.", "Fichye pa w — sere sou telefòn sa a sèlman": "Your file — stored on this phone only", "Fond ekran (tout konvèsasyon) : ": "Wallpaper (all conversations): ", "Fond ekran an chanje 🖼️": "Wallpaper changed 🖼️", "Fond la retire.": "Wallpaper removed.", "Fond sa a pou konvèsasyon sa a sèlman.": "This wallpaper is for this conversation only.", "Fond sa a pou tout konvèsasyon yo.": "This wallpaper is for all conversations.", "Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.": "The photo is too big to use as wallpaper. Choose a smaller one.", "Foto chèn nan chanje ✅": "Channel photo changed ✅", "Foto chèn nan retire.": "Channel photo removed.", "Foto estati a": "Status photo", "Foto gwoup la chanje ✅": "Group photo changed ✅", "Foto gwoup la retire.": "Group photo removed.", "Foto profil la retire.": "Profile photo removed.", "Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.": "Your profile photo is changed ✅ All your contacts will see it.", "Foto sa a pa ka li. Chwazi yon lòt foto.": "This photo cannot be read. Choose another photo.", "Gade": "Watch", "Gwoup": "Group", "Gwoup « ": "Group “", "Itilizatè NEVIATALK": "NEVIATALK user", "Kamera a koupe.": "Camera off.", "Kamera a louvri.": "Camera on.", "Kamera/mikwo a pa disponib.": "Camera/microphone not available.", "Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.": "Camera/microphone not available. Give the app permissions for the live.", "Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.": "Camera/microphone not available. Give the app permissions.", "Kite live la": "Leave the live", "Klasik": "Classic", "Klasik (pa defo)": "Classic (default)", "Klòch": "Bell", "Koneksyon ak ": "Connection with ", "Konekte": "Connected", "Konekte anvan pou w chanje foto profil ou.": "Log in first to change your profile photo.", "Konekte anvan.": "Log in first.", "Kontak mwen yo": "My contacts", "Kontak telefòn mwen": "My phone contacts", "Konvèsasyon verouye (": "Locked conversations (", "Konvèsasyon « ": "Conversation “", "Kopye": "Copy", "Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.": "Listen to the recording, then tap “Publish status” if it is good.", "Kòd konfimasyon an voye.": "Confirmation code sent.", "Kòd la dwe gen 6 chif.": "The code must have 6 digits.", "Kòd la voye nan email ou a 📧": "The code was sent to your email 📧", "Live ": "Live ", "Live la fini.": "The live ended.", "Live la plen (maksimòm ": "The live is full (maximum ", "Live mwen": "My live", "Live mwen sou ": "My live on ", "Lyen ": "Link ", "Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).": "The Facebook link is not valid (example: https://facebook.com/…/videos/…).", "Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).": "The YouTube link is not valid (example: https://youtube.com/live/…).", "Lyen an kopye — kole l nan yon mesaj pou voye l.": "Link copied — paste it in a message to send it.", "Lyen live yo anrejistre ✅": "Live links saved ✅", "Lyen telechajman an : ": "Download link: ", "Melodi dous": "Soft melody", "Mesaj la efase.": "Message deleted.", "Mesaj la transfere bay ": "Message forwarded to ", "Mesaj vokal la twò long.": "The voice message is too long.", "Mete lyen live ": "Set the live link ", "Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.": "Set a 4-digit PIN first so you can lock conversations.", "Mikwo a koupe.": "Microphone muted.", "Mikwo a louvri.": "Microphone on.", "Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.": "Microphone not available. Give the app microphone permission in your phone settings, then try again.", "Mikwo a pa disponib. Bay app la pèmisyon mikwo a.": "Microphone not available. Give the app microphone permission.", "Nou voye kòd la nan email ou a (": "We sent the code to your email (", "Nouvo mesaj de ": "New message from ", "Nouvo mesaj 🔒": "New message 🔒", "Nouvo vèsyon ": "New version ", "Nwit": "Night", "Okenn kontak telefòn ou poko gen kont NEVIATALK. ": "None of your phone contacts have a NEVIATALK account yet. ", "Ou an live 🔴 Abòne w yo ap resevwa anons la.": "You are live 🔴 Your followers will receive the announcement.", "Ou ap suiv ": "You follow ", "Ou ap suiv chèn « ": "You follow the channel “", "Ou bezwen ": "You need ", "Ou bezwen 1000 abòne pou live NEVIATALK.": "You need 1000 followers for NEVIATALK live.", "Ou deja nan yon apèl oswa yon live.": "You are already in a call or a live.", "Ou dekonekte.": "You are logged out.", "Ou gen dènye vèsyon an (": "You have the latest version (", "Ou ka transfere bay 10 moun maksimòm": "You can forward to 10 people maximum", "Ou kite apèl gwoup la.": "You left the group call.", "Ou kite gwoup la.": "You left the group.", "Ou kite live la.": "You left the live.", "Ou pa nan gwoup sa a ankò.": "You are no longer in this group.", "Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.": "You have not used NEVIATALK for 30 days. Register again to continue.", "Ou poko konekte.": "You are not logged in yet.", "Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.": "You have not set a PIN yet. Go to Settings → 🔒 Lock conversations.", "Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ": "You refused contacts permission. To sync, give NEVIATALK ", "Ou sispann suiv ": "You unfollowed ", "Ou sispann suiv chèn « ": "You unfollowed the channel “", "Ou sèten ou vle efase mesaj sa a ?": "Are you sure you want to delete this message?", "Ou sèten ou vle efase piblikasyon sa a ?": "Are you sure you want to delete this post?", "Ou sèten ou vle kite gwoup « ": "Are you sure you want to leave the group “", "Ouvri": "Open", "PIN aktif · ": "PIN active · ", "PIN lan chanje 🔒": "PIN changed 🔒", "PIN lan mete 🔒": "PIN set 🔒", "PIN lan pa bon. Eseye ankò (": "The PIN is wrong. Try again (", "PIN lan pa bon. Rete tann ": "The PIN is wrong. Wait ", "PIN lan retire. Konvèsasyon yo pa verouye ankò.": "PIN removed. Conversations are no longer locked.", "Pa gen diskisyon ki koresponn ak rechèch la.": "No chats match the search.", "Pa gen lòt manm nan gwoup la pou w rele.": "There are no other group members to call.", "Pa ka jwenn sèvè a (": "Cannot reach the server (", "Pa ka kopye tèks la.": "Cannot copy the text.", "Pa ka pataje live la kounye a. Verifye koneksyon w.": "Cannot share the live now. Check your connection.", "Pa ka sere sonri a sou telefòn nan (espas plen ?).": "Cannot store the ringtone on the phone (space full?).", "Pa ka verifye abòne w yo kounye a.": "Cannot check your followers now.", "Pa ka verifye aktyalizasyon an : ": "Cannot check for update: ", "Pa w": "Yours", "Patisipan : ": "Participants: ", "Peze epi antre PIN ou pou w wè yo": "Tap and enter your PIN to see them", "Piblikasyon an efase.": "Post deleted.", "Piblikasyon an parèt nan chèn nan ✅": "The post appears in the channel ✅", "Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».": "You are not following anyone yet. Open a contact profile and tap “Follow”.", "Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !": "No followers yet. Share NEVIATALK with your friends so they follow you!", "Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ": "No chats yet. Tap the green button at bottom right to start ", "Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ": "No other registered people yet. Invite your friends to install NEVIATALK and ", "Pwason": "Fish", "Retire ": "Remove ", "Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.": "Remove the PIN? All locked conversations will be unlocked.", "Retire chwa a (retounen sou Klasik)": "Remove the choice (back to Classic)", "Retire kontak la": "Remove the contact", "Retire sonri espesyal la (retounen sou pa defo a)": "Remove the special ringtone (back to default)", "Ritm": "Rhythm", "Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.": "That is your own number — you do not need to add yourself.", "Sesyon w ekspire. Enskri ankò pou kontinye.": "Your session expired. Register again to continue.", "Sinkronizasyon an pa mache : ": "Sync is not working: ", "Sinkronizasyon fini : ": "Sync finished: ", "Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.": "Sync finished: none of your contacts are on NEVIATALK yet.", "Sinkronizasyon kontak la dezaktive.": "Contacts sync turned off.", "Sinkronizasyon kontak la mache sèlman nan app Android la, ": "Contacts sync only works in the Android app, ", "Sispann suiv": "Unfollow", "Sispann tès la": "Stop the test", "Solèy kouche": "Sunset", "Solèy leve": "Sunrise", "Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.": "The sound is ready — tap “Save ringtone”. It is stored on this phone only.", "Son entegre NEVIATALK": "Built-in NEVIATALK sound", "Son pa m": "My sound", "Son sa a ap sone lè ": "This sound will ring when ", "Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.": "This sound will ring for all calls without a special ringtone. Tap ▶ to test a sound.", "Sonri a anrejistre : ": "Ringtone saved: ", "Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.": "Special ringtone removed — this contact’s calls will use the default ringtone.", "Sonri pa defo : ": "Default ringtone: ", "Sonri pa defo a retounen sou Klasik.": "The default ringtone is back to Classic.", "Suiv an retou": "Follow back", "Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :": "Check your inbox (and Spam), then enter the 6-digit code here:", "Telechajman an kòmanse ⬇️ ": "Download started ⬇️ ", "Telechajman nouvo vèsyon an ap kòmanse…": "The new version download will start…", "Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.": "The phone does not have enough space to store this sound. Choose a smaller one.", "Telefòn/navigatè sa a pa sipòte PIN sekirize a.": "This phone/browser does not support the secure PIN.", "Teste ": "Test ", "Ti pwen": "Dots", "Tout itilizatè NEVIATALK": "All NEVIATALK users", "Transfere bay ": "Forward to ", "Transfè a pa mache. Eseye ankò.": "Forwarding did not work. Try again.", "Twòp PIN ki pa bon. Rete tann ": "Too many wrong PINs. Wait ", "Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.": "Check your Internet connection and the server address in Settings.", "Verifye koneksyon w epi peze ↻ anlè a.": "Check your connection and tap ↻ at the top.", "Videyo a pa ka li. Chwazi yon lòt videyo.": "The video cannot be read. Choose another video.", "Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.": "The video is too big (limit ~8 MB). Choose a shorter one.", "Voye lyen telechajman an ba li pou l enstale app la epi enskri : ": "Send them the download link so they can install the app and register: ", "Vyolèt": "Purple", "Vèsyon ou genyen an : <strong>": "Your version: <strong>", "Vèt fonse": "Dark green", "Wouj fonse": "Dark red", "Wè profil ": "View profile ", "Yon moun": "Someone", "Yè": "Yesterday", "anons live": "live announcement", "ap ekri…": "is typing…", "chèn ou a": "your channel", "enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.": "register with their phone number — they will appear here automatically.", "estati w": "your status", "foto pa w": "your photo", "gen ": "", "jodi a ": "today ", "kounye a": "now", "mande administratè a ba w kòd la.": "ask the administrator for the code.", "pa defo": "default", "pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.": "not in the browser. Install the NEVIATALK APK to use it.", "pèmisyon li kontak telefòn ou yo lè l mande w.": "permission to read your phone contacts when it asks you.", "pèsonalize": "custom", "solèy": "sun", "sou NEVIATALK. Ou manke ": " on NEVIATALK. You are missing ", "yo nan seksyon « Kontak telefòn mwen » an.": " in the “My phone contacts” section.", "yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.": "a new message, or invite your friends to install NEVIATALK.", "⏹️ Sispann anrejistreman an": "⏹️ Stop recording", "⚽ Aktivite": "⚽ Activities", "✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».": "✅ You can go live on NEVIATALK! Write a title and tap “Start live”.", "✏️ Tèks": "✏️ Text", "❤️ Senbòl": "❤️ Symbols", "➡️ Moun l ap swiv": "➡️ Following", "⬇️ Mete ajou kounye a (vèsyon ": "⬇️ Update now (version ", "🆕 Nouvo vèsyon ": "🆕 New version ", "🍔 Manje": "🍔 Food", "🎤 Audio": "🎤 Audio", "🎤 Vwa": "🎤 Voice", "🎬 Videyo": "🎬 Video", "🐶 Bèt/Nati": "🐶 Animals/Nature", "👋 Moun": "👋 People", "👥 Abòne": "👥 Followers", "👥 Gwoup · ": "👥 Group · ", "💡 Objè": "💡 Objects", "📄 Dokiman": "📄 Document", "📷 Foto": "📷 Photo", "🔒 Chanje PIN": "🔒 Change PIN", "🔒 Retire PIN": "🔒 Remove PIN", "🔓 Deverouye konvèsasyon": "🔓 Unlock conversation", "🔔 Sonri ": "🔔 Ringtone ", "🔔 Sonri pa defo": "🔔 Default ringtone", "🔴 An dirèk — ": "🔴 Live — ", "🔴 Kòmanse live (": "🔴 Start live (", "🔴 Mwen an live sou ": "🔴 I am live on ", "😀 Figi": "😀 Faces", "🚗 Vwayaj": "🚗 Travel", "30 jou": "30 days", "Admin": "Admin", "Facebook": "Facebook", "Live": "Live", "NEVIATALK": "NEVIATALK", "YouTube": "YouTube", "🌐 Lang": "🌐 Language", "Lang app la": "App language", "Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.": "Choose the language you want the app to speak. The change applies immediately, without restarting the app.", "NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.7.2 — talk in real time with people who have the same app. New in 1.7.2: language setting (Kreyòl Ayisyen, Français, English) in Settings. Before: only names shown, per-contact ringtone, group calls, locked conversations, followers and live."} };

Object.assign(I18N_DICT.fr, {") ✅ Kòmanse live la nan app ": ") ✅ Commencez le live dans l’app ", "Telechaje dokiman an": "Télécharger le document", "Telechaje foto a": "Télécharger la photo", "Telechaje vwa a": "Télécharger le vocal", "Efase piblikasyon an": "Supprimer la publication", "🔒 Gwoup verouye": "🔒 Groupe verrouillé", "Li": "Lu", "Rive": "Reçu"});
Object.assign(I18N_DICT.en, {") ✅ Kòmanse live la nan app ": ") ✅ Start the live in the app ", "Telechaje dokiman an": "Download document", "Telechaje foto a": "Download photo", "Telechaje vwa a": "Download voice", "Efase piblikasyon an": "Delete post", "🔒 Gwoup verouye": "🔒 Locked group", "Li": "Read", "Rive": "Delivered"});
/* 1.8.0 : nouvo tèks (lis nwa, vi prive, mansyon, modifye, polis, koulè) */
Object.assign(I18N_DICT.fr, {"NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.8.0 — discutez en temps réel avec les personnes qui ont la même application. Nouveau dans 1.8.0 : blocage de contacts et liste noire, confidentialité des statuts, repartage et mentions dans les statuts, modification des messages pendant 15 minutes, police du texte et couleur de l’app. Avant : logo NEVIATALK, paramètres de langue, seuls les noms s’affichent, sonnerie par contact, appels de groupe, conversations verrouillées, abonnés et live.", "🚫 Bloke kontak la": "🚫 Bloquer le contact", "✅ Debloke kontak la": "✅ Débloquer le contact", "🚫 Lis nwa": "🚫 Liste noire", "Debloke": "Débloquer", "🚫 Mesaj kache": "🚫 Message masqué", "Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.": "Les personnes que vous bloquez ne peuvent plus vous envoyer de messages ni vous appeler, et elles n’apparaissent plus dans vos contacts ni vos discussions.", "Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.": "Dans les groupes, les messages des personnes bloquées sont masqués uniquement sur votre écran ; les autres membres continueront de les voir.", "Poko gen moun ou bloke.": "Vous n’avez encore bloqué personne.", "Wè epi debloke moun ou te bloke yo.": "Voir et débloquer les personnes que vous avez bloquées.", " moun bloke": " personne(s) bloquée(s)", "Bloke ": "Bloquer ", " ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.": " ? Cette personne ne pourra plus vous envoyer de messages ni vous appeler, et elle n’apparaîtra plus dans vos contacts ni vos discussions. Dans les groupes, ses messages seront masqués sur votre écran. Vous pouvez la débloquer à tout moment dans Paramètres → 🚫 Liste noire.", "Debloke ": "Débloquer ", " ? Moun sa a ap ka voye w mesaj epi rele w ankò.": " ? Cette personne pourra de nouveau vous envoyer des messages et vous appeler.", "Ou bloke ": "Vous avez bloqué ", "Ou debloke ": "Vous avez débloqué ", ". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.": ". Débloquez cette personne dans Paramètres → 🚫 Liste noire pour lui reparler.", "👁 Vi prive estati": "👁 Confidentialité du statut", "👁 Vi prive estati : ": "👁 Confidentialité du statut : ", "👁 Odyans : ": "👁 Audience : ", "Chwazi odyans estati a": "Choisir l’audience du statut", "Tout moun": "Tout le monde", "Eksepte...": "Sauf...", "Sèlman...": "Seulement...", "Tout moun ki gen NEVIATALK ka wè estati w yo.": "Toutes les personnes qui ont NEVIATALK peuvent voir vos statuts.", "Sèlman kontak ou yo ka wè estati w yo.": "Seuls vos contacts peuvent voir vos statuts.", "Tout moun eksepte moun ou chwazi yo.": "Tout le monde sauf les personnes que vous choisissez.", "Sèlman moun ou chwazi yo ka wè estati w yo.": "Seules les personnes que vous choisissez peuvent voir vos statuts.", "Chwazi ki moun ki ka wè estati w yo.": "Choisissez qui peut voir vos statuts.", "Eksepte ": "Sauf ", "Sèlman ": "Seulement ", " kontak": " contact(s)", "Eksepte moun sa yo": "Sauf ces personnes", "Sèlman moun sa yo": "Seulement ces personnes", "Moun ou chwazi yo pa ap wè estati w yo.": "Les personnes choisies ne verront pas vos statuts.", "Sèlman moun ou chwazi yo ap wè estati w yo.": "Seules les personnes choisies verront vos statuts.", "Chwazi omwen yon kontak pou « Sèlman... ».": "Choisissez au moins un contact pour « Seulement... ».", "Vi prive estati a anrejistre ✅": "Confidentialité du statut enregistrée ✅", "Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.": "Publiez un statut texte, photo, audio ou vidéo (photo et vidéo depuis la galerie). Choisissez qui peut le voir avec le bouton Confidentialité, et il disparaîtra automatiquement après 24 heures.", "@ Mansyone": "@ Mentionner", "Mansyone nan estati a": "Mentionner dans le statut", "Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.": "Choisissez les contacts et groupes à mentionner. Ils recevront une notification.", "Retire mansyon an": "Retirer la mention", " mansyone w nan estati li 📣": " vous a mentionné dans son statut 📣", " mansyone gwoup ": " a mentionné le groupe ", " nan estati li 📣": " dans son statut 📣", "Gwoup sa a pa disponib.": "Ce groupe n’est pas disponible.", "↪️ Repataje": "↪️ Repartager", "↪️ Repataje depi": "↪️ Repartagé depuis", "Estati a repataje ✅ Li parèt nan estati pa w kounye a.": "Statut repartagé ✅ Il apparaît maintenant dans vos statuts.", "Ap repataje…": "Repartage…", "✏️ Modifye": "✏️ Modifier", "✏️ Modifye mesaj la": "✏️ Modifier le message", "Ou ka modifye yon mesaj pandan 15 minit apre w voye l.": "Vous pouvez modifier un message pendant 15 minutes après l’envoi.", "15 minit yo pase : ou pa ka modifye mesaj sa a ankò.": "Les 15 minutes sont passées : vous ne pouvez plus modifier ce message.", "Anrejistre": "Enregistrer", "Ap anrejistre…": "Enregistrement…", "Mesaj la pa ka vid.": "Le message ne peut pas être vide.", "Mesaj la modifye ✅": "Message modifié ✅", "modifye": "modifié", "🔤 Polis": "🔤 Police", "Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.": "Choisissez votre police et votre taille de texte préférées. Elles s’appliquent à toute l’app.", "Defò": "Par défaut", "Serif": "Serif", "Monospace": "Monospace", "Awondi": "Arrondie", "Elegan": "Élégante", "Gwosè tèks": "Taille du texte", "Gwosè tèks : Ti": "Taille du texte : Petit", "Gwosè tèks : Nòmal": "Taille du texte : Normal", "Gwosè tèks : Gwo": "Taille du texte : Grand", "Bonjou ! Sa a se yon egzanp tèks NEVIATALK.": "Bonjour ! Voici un exemple de texte NEVIATALK.", "🎨 Koulè app la": "🎨 Couleur de l’app", "Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.": "La couleur du clavier du téléphone dépend des paramètres de votre téléphone ; ici, vous changez la couleur de NEVIATALK, y compris la barre où vous écrivez vos messages.", "Mov": "Violet", "Vèt": "Vert", "Ble": "Bleu", "Woz": "Rose", "Oranj": "Orange", "Wouj": "Rouge", "Fini": "Terminé", " chwazi": " sélectionné(s)"});
Object.assign(I18N_DICT.en, {"NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.8.0 — talk in real time with people who have the same app. New in 1.8.0: blocking contacts and blacklist, status privacy, resharing and mentions in statuses, editing messages for 15 minutes, text font and app color. Before: NEVIATALK logo, language settings, only names shown, per-contact ringtone, group calls, locked conversations, followers and live.", "🚫 Bloke kontak la": "🚫 Block contact", "✅ Debloke kontak la": "✅ Unblock contact", "🚫 Lis nwa": "🚫 Blacklist", "Debloke": "Unblock", "🚫 Mesaj kache": "🚫 Hidden message", "Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.": "People you block can no longer message or call you, and they no longer appear in your contacts or chats.", "Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.": "In groups, messages from people you blocked are hidden on your screen only; other members will still see them.", "Poko gen moun ou bloke.": "You have not blocked anyone yet.", "Wè epi debloke moun ou te bloke yo.": "See and unblock the people you blocked.", " moun bloke": " blocked people", "Bloke ": "Block ", " ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.": "? This person will no longer be able to message or call you, and will no longer appear in your contacts or chats. In groups, their messages will be hidden on your screen. You can unblock them anytime in Settings → 🚫 Blacklist.", "Debloke ": "Unblock ", " ? Moun sa a ap ka voye w mesaj epi rele w ankò.": "? This person will be able to message and call you again.", "Ou bloke ": "You blocked ", "Ou debloke ": "You unblocked ", ". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.": ". Unblock them in Settings → 🚫 Blacklist to talk to them again.", "👁 Vi prive estati": "👁 Status privacy", "👁 Vi prive estati : ": "👁 Status privacy: ", "👁 Odyans : ": "👁 Audience: ", "Chwazi odyans estati a": "Choose status audience", "Tout moun": "Everyone", "Eksepte...": "Except...", "Sèlman...": "Only...", "Tout moun ki gen NEVIATALK ka wè estati w yo.": "Everyone with NEVIATALK can see your statuses.", "Sèlman kontak ou yo ka wè estati w yo.": "Only your contacts can see your statuses.", "Tout moun eksepte moun ou chwazi yo.": "Everyone except the people you choose.", "Sèlman moun ou chwazi yo ka wè estati w yo.": "Only the people you choose can see your statuses.", "Chwazi ki moun ki ka wè estati w yo.": "Choose who can see your statuses.", "Eksepte ": "Except ", "Sèlman ": "Only ", " kontak": " contact(s)", "Eksepte moun sa yo": "Except these people", "Sèlman moun sa yo": "Only these people", "Moun ou chwazi yo pa ap wè estati w yo.": "The people you choose will not see your statuses.", "Sèlman moun ou chwazi yo ap wè estati w yo.": "Only the people you choose will see your statuses.", "Chwazi omwen yon kontak pou « Sèlman... ».": "Choose at least one contact for “Only...”.", "Vi prive estati a anrejistre ✅": "Status privacy saved ✅", "Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.": "Post a text, photo, audio or video status (photo and video from the gallery). Choose who can see it with the Privacy button, and it will disappear automatically after 24 hours.", "@ Mansyone": "@ Mention", "Mansyone nan estati a": "Mention in status", "Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.": "Choose the contacts and groups you want to mention. They will get a notification.", "Retire mansyon an": "Remove mention", " mansyone w nan estati li 📣": " mentioned you in their status 📣", " mansyone gwoup ": " mentioned the group ", " nan estati li 📣": " in their status 📣", "Gwoup sa a pa disponib.": "This group is not available.", "↪️ Repataje": "↪️ Reshare", "↪️ Repataje depi": "↪️ Reshared from", "Estati a repataje ✅ Li parèt nan estati pa w kounye a.": "Status reshared ✅ It now appears in your statuses.", "Ap repataje…": "Resharing…", "✏️ Modifye": "✏️ Edit", "✏️ Modifye mesaj la": "✏️ Edit message", "Ou ka modifye yon mesaj pandan 15 minit apre w voye l.": "You can edit a message for 15 minutes after sending it.", "15 minit yo pase : ou pa ka modifye mesaj sa a ankò.": "The 15 minutes are over: you can no longer edit this message.", "Anrejistre": "Save", "Ap anrejistre…": "Saving…", "Mesaj la pa ka vid.": "The message cannot be empty.", "Mesaj la modifye ✅": "Message edited ✅", "modifye": "edited", "🔤 Polis": "🔤 Font", "Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.": "Choose your favorite font and text size. It applies across the whole app.", "Defò": "Default", "Serif": "Serif", "Monospace": "Monospace", "Awondi": "Rounded", "Elegan": "Elegant", "Gwosè tèks": "Text size", "Gwosè tèks : Ti": "Text size: Small", "Gwosè tèks : Nòmal": "Text size: Normal", "Gwosè tèks : Gwo": "Text size: Large", "Bonjou ! Sa a se yon egzanp tèks NEVIATALK.": "Hello! This is a sample of NEVIATALK text.", "🎨 Koulè app la": "🎨 App color", "Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.": "The phone keyboard color itself depends on your phone settings; here you change NEVIATALK's color, including the bar where you write messages.", "Mov": "Purple", "Vèt": "Green", "Ble": "Blue", "Woz": "Pink", "Oranj": "Orange", "Wouj": "Red", "Fini": "Done", " chwazi": " selected"});
/* 1.8.1 : nouvo tèks (enskripsyon entènasyonal / selektè peyi) */
Object.assign(I18N_DICT.fr, {"Peyi ou": "Votre pays", "Peyi moun nan": "Pays de la personne", "Kòd peyi a": "Indicatif du pays", "Egzanp : +351": "Exemple : +351", "Egzanp : 3456 7890": "Exemple : 3456 7890", "Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.": "Vous pouvez vous inscrire depuis n'importe quel pays avec votre numéro et votre e-mail. Choisissez votre pays, puis écrivez votre numéro sans l'indicatif. Si vous avez déjà écrit le numéro complet avec +, nous le respecterons.", "Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.": "Vous pouvez ajouter une personne depuis n'importe quel pays avec son numéro. Choisissez son pays, puis écrivez son numéro sans l'indicatif. Si vous avez déjà écrit le numéro complet avec +, nous le respecterons.", "Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.": "Écrivez un numéro de téléphone valide pour le pays choisi.", "Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.": "Écrivez l'indicatif du pays (exemple : +351) et un numéro de téléphone valide.", "Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.": "Écrivez le nom de la personne et un numéro de téléphone valide pour le pays choisi.", "Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.": "Écrivez l'indicatif du pays (exemple : +351) et le numéro de la personne.", "NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.8.1 — discutez en temps réel avec les personnes qui ont la même application. Nouveau dans 1.8.1 : inscription internationale avec sélecteur de pays, pour que les personnes de tous les pays utilisent leur numéro et leur e-mail. Avant : blocage de contacts et liste noire, confidentialité des statuts, repartage et mentions dans les statuts, modification des messages pendant 15 minutes, police du texte, couleur de l'application, logo NEVIATALK, paramètres de langue, seuls les noms s'affichent, sonnerie par contact, appels de groupe, conversations verrouillées, abonnés et live."});
Object.assign(I18N_DICT.en, {"Peyi ou": "Your country", "Peyi moun nan": "Person's country", "Kòd peyi a": "Country code", "Egzanp : +351": "Example: +351", "Egzanp : 3456 7890": "Example: 3456 7890", "Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.": "You can register from any country with your number and your email. Choose your country, then enter your number without the country code. If you already entered the full number with +, we will respect it.", "Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.": "You can add a person from any country with their number. Choose the person's country, then enter their number without the country code. If you already entered the full number with +, we will respect it.", "Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.": "Enter a valid phone number for the country you chose.", "Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.": "Enter the country code (example: +351) and a valid phone number.", "Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.": "Enter the person's name and a valid phone number for the country you chose.", "Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.": "Enter the country code (example: +351) and the person's number.", "NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.": "NEVIATALK version 1.8.1 — chat in real time with people who have the same app. New in 1.8.1: international registration with a country selector, so people in every country can use their number and email. Before: blocking contacts and blacklist, status privacy, resharing and mentions in statuses, editing messages for 15 minutes, text font, app color, NEVIATALK logo, language settings, only people's names are shown, ringtone per contact, group calls, locked conversations, followers and live."});
let currentLang = store.get('lang', 'ht');
if (!['ht','fr','en'].includes(currentLang)) currentLang = 'ht';
const I18N_KEYS = {
  fr: Object.keys(I18N_DICT.fr).sort((a,b)=>b.length-a.length),
  en: Object.keys(I18N_DICT.en).sort((a,b)=>b.length-a.length),
};
function trText(text) {
  if (!text || currentLang === 'ht') return text;
  const dict = I18N_DICT[currentLang];
  if (Object.prototype.hasOwnProperty.call(dict, text)) return dict[text];
  const trimmed = text.trim();
  if (trimmed && Object.prototype.hasOwnProperty.call(dict, trimmed)) {
    return text.replace(trimmed, dict[trimmed]);
  }
  let out = text;
  for (const key of I18N_KEYS[currentLang]) {
    if (key.length >= 3 && out.includes(key)) out = out.split(key).join(dict[key]);
  }
  return out;
}
const I18N_SKIP = '.bubble, .contact-name, .bubble-sender, .avatar, #chat-name, ' +
  '#profile-name, #settings-me, #me-label, #viewer-name, #viewer-content, ' +
  '#channel-desc, .channel-name, .live-title-text, [data-no-i18n], script, style';
const i18nOrigText = new WeakMap();
const i18nOrigAttr = new WeakMap();
let i18nApplying = false;
function i18nSkipNode(node) {
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !el || !!el.closest(I18N_SKIP);
}
function applyI18n(root) {
  if (!root) return;
  i18nApplying = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (i18nSkipNode(node)) continue;
      const rec = i18nOrigText.get(node);
      let orig;
      if (rec && node.nodeValue === rec.rendered) orig = rec.orig;
      else orig = node.nodeValue;
      const rendered = trText(orig);
      i18nOrigText.set(node, { orig, rendered });
      if (node.nodeValue !== rendered) node.nodeValue = rendered;
    }
    const els = root.nodeType === 1 ? [root, ...root.querySelectorAll('*')] : [];
    for (const el of els) {
      if (el.closest && el.closest(I18N_SKIP)) continue;
      for (const attr of ['placeholder','title','aria-label']) {
        if (!el.hasAttribute || !el.hasAttribute(attr)) continue;
        let recs = i18nOrigAttr.get(el);
        if (!recs) { recs = {}; i18nOrigAttr.set(el, recs); }
        const cur = el.getAttribute(attr);
        const orig = (recs[attr] && cur === recs[attr].rendered) ? recs[attr].orig : cur;
        const rendered = trText(orig);
        recs[attr] = { orig, rendered };
        if (cur !== rendered) el.setAttribute(attr, rendered);
      }
    }
  } finally { i18nApplying = false; }
}
function syncLangSelectors() {
  for (const id of ['set-lang','auth-lang']) {
    const el = document.getElementById(id);
    if (el) el.value = currentLang;
  }
}
function setLang(lang) {
  if (!['ht','fr','en'].includes(lang)) lang = 'ht';
  currentLang = lang;
  store.set('lang', lang);
  document.documentElement.lang = lang;
  syncLangSelectors();
  applyI18n(document.body);
}
function initI18n() {
  document.documentElement.lang = currentLang;
  syncLangSelectors();
  for (const id of ['set-lang','auth-lang']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => setLang(el.value));
  }
  applyI18n(document.body);
  const observer = new MutationObserver((mutations) => {
    if (i18nApplying) return;
    for (const mut of mutations) {
      if (mut.type === 'childList') {
        for (const n of mut.addedNodes) {
          if (n.nodeType === 1) applyI18n(n);
          else if (n.nodeType === 3 && n.parentElement) applyI18n(n.parentElement);
        }
      } else if (mut.type === 'characterData' && mut.target.parentElement) {
        applyI18n(mut.target.parentElement);
      } else if (mut.type === 'attributes') {
        applyI18n(mut.target);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true,
    characterData: true, attributes: true,
    attributeFilter: ['placeholder','title','aria-label'] });
}


/* ============================================================
   ENSKRIPSYON ENTÈNASYONAL (1.8.1) : selektè peyi.
   Moun nan nenpòt peyi ka enskri ak nimewo li + email li,
   menm jan ak Ayiti. Kòd konfimasyon an ale pa email.
   ============================================================ */
/* COUNTRY_PHONE_START */
const COUNTRIES = [
  { flag: '🇭🇹', name: 'Ayiti', code: '509' },
  { flag: '🇺🇸', name: 'Etazini', code: '1' },
  { flag: '🇨🇦', name: 'Kanada', code: '1' },
  { flag: '🇩🇴', name: 'Repiblik Dominikèn', code: '1' },
  { flag: '🇫🇷', name: 'Frans', code: '33' },
  { flag: '🇧🇷', name: 'Brezil', code: '55' },
  { flag: '🇨🇱', name: 'Chili', code: '56' },
  { flag: '🇲🇽', name: 'Meksik', code: '52' },
  { flag: '🇧🇸', name: 'Bahamas', code: '1242' },
  { flag: '🇯🇲', name: 'Jamayik', code: '1876' },
  { flag: '🇬🇫', name: 'Giyàn fransèz', code: '594' },
  { flag: '🇬🇵', name: 'Gwadloup', code: '590' },
  { flag: '🇲🇶', name: 'Matinik', code: '596' },
  { flag: '🇸🇳', name: 'Senegal', code: '221' },
  { flag: '🇨🇮', name: 'Kòt divwa', code: '225' },
  { flag: '🇨🇲', name: 'Kamewoun', code: '237' },
  { flag: '🇨🇬', name: 'Kongo', code: '242' },
  { flag: '🇨🇩', name: 'Kongo (RDC)', code: '243' },
  { flag: '🇳🇬', name: 'Nijerya', code: '234' },
  { flag: '🇪🇸', name: 'Espay', code: '34' },
  { flag: '🇬🇧', name: 'Wayòm Ini', code: '44' },
  { flag: '🇩🇪', name: 'Almay', code: '49' },
  { flag: '🇮🇹', name: 'Itali', code: '39' },
  { flag: '🇧🇪', name: 'Bèljik', code: '32' },
  { flag: '🇨🇭', name: 'Swis', code: '41' },
  { flag: '🌍', name: 'Lòt peyi', code: 'other' },
];
function combineInternationalPhone(countryCode, manualCode, rawPhone) {
  const raw = String(rawPhone || '').trim();
  if (!raw) return null;
  // Nimewo konplè ak + : respekte l jan moun nan ekri l la.
  if (raw.startsWith('+')) {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15 ? '+' + digits : null;
  }
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  let candidate;
  if (digits.startsWith('00')) {
    // Fòma entènasyonal 00... -> +...
    candidate = digits.slice(2);
  } else {
    let prefix = countryCode === 'other'
      ? String(manualCode || '').replace(/\D/g, '')
      : String(countryCode || '').replace(/\D/g, '');
    if (prefix.startsWith('00')) prefix = prefix.slice(2);
    if (!prefix) return null;
    let national = digits;
    // Retire 0 nasyonal la (egzanp Frans 06... -> +336...),
    // sof Itali kote 0 a fè pati nimewo a.
    if (national.startsWith('0') && prefix !== '39') national = national.slice(1);
    if (!national) return null;
    candidate = prefix + national;
  }
  return candidate.length >= 7 && candidate.length <= 15 ? '+' + candidate : null;
}
/* COUNTRY_PHONE_END */
function populateCountrySelect(selectId, codeWrapId, codeInputId) {
  const select = $(selectId);
  if (!select) return;
  select.innerHTML = '';
  for (const country of COUNTRIES) {
    const option = document.createElement('option');
    option.value = country.code;
    option.textContent = country.code === 'other'
      ? country.flag + ' ' + country.name + ' (+kòd manyèl)'
      : country.flag + ' ' + country.name + ' (+' + country.code + ')';
    select.appendChild(option);
  }
  select.value = '509'; // Ayiti pa defo
  select.addEventListener('change', () => {
    const wrap = $(codeWrapId);
    if (wrap) wrap.classList.toggle('hidden', select.value !== 'other');
    if (select.value === 'other') {
      const input = $(codeInputId);
      if (input) input.focus();
    }
  });
}
function initCountrySelectors() {
  populateCountrySelect('auth-country', 'auth-country-code-wrap', 'auth-country-code');
  populateCountrySelect('add-contact-country', 'add-contact-country-code-wrap', 'add-contact-country-code');
}
function selectedInternationalPhone(selectId, codeInputId, phoneInputId) {
  const select = $(selectId);
  const codeInput = $(codeInputId);
  const phoneInput = $(phoneInputId);
  return combineInternationalPhone(
    select ? select.value : '509',
    codeInput ? codeInput.value : '',
    phoneInput ? phoneInput.value : ''
  );
}

/* Dekoneksyon otomatik apre 30 jou san itilizasyon (vèsyon 1.5.5) */
const INACTIVITY_MS = 30 * 24 * 60 * 60 * 1000;
let lastActivityWrite = 0;
function touchActivity() {
  const now = Date.now();
  if (now - lastActivityWrite < 60 * 1000) return; // maksimòm 1 fwa/minit
  lastActivityWrite = now;
  store.set('lastActiveAt', now);
}
document.addEventListener('pointerdown', touchActivity);
document.addEventListener('keydown', touchActivity);

function serverUrl() {
  const saved = store.get('serverUrl', '');
  return (saved || DEFAULT_SERVER_URL).replace(/\/+$/, '');
}
function wsUrl() {
  return serverUrl().replace(/^http/, 'ws') + '/ws?token=' +
    encodeURIComponent(state.token || '');
}

const state = {
  token: store.get('token', null),
  me: store.get('me', null),            // { name, phone, avatar }
  contacts: [],                          // [{ phone, name, avatar, online, lastSeen }]
  conversations: [],                     // [{ phone, name, avatar, online, lastSeen, lastMessage, unread }]
  chatsQuery: '',
  activeTab: 'diskisyon',
  statuses: [],                          // [{ id, phone, name, avatar, type, content, createdAt }]
  currentPeer: null,                     // kontak konvèsasyon ki louvri a
  messages: [],                          // mesaj konvèsasyon ki louvri a
  groups: [],                            // [{ id, name, avatar, memberCount, lastMessage, unread }]
  currentGroup: null,                    // gwoup ki louvri a (oswa null)
  groupMembers: [],                      // manm gwoup ki louvri a
  channels: [],                          // [{ id, name, description, avatar, followerCount, following, mine }]
  currentChannel: null,                  // chèn ki louvri a (oswa null)
  channelPosts: [],                      // piblikasyon chèn ki louvri a
  ws: null,
  wsRetryMs: 1000,
  typingTimer: null,
  peerTypingTimer: null,
  call: null,                            // eta apèl la (gade seksyon Apèl)
  myContacts: store.get('myContacts', []),      // [{ name, phone }] ajoute manyèlman
  phoneMatches: store.get('phoneMatches', []),  // [{ name, phone }] kontak telefòn ki gen NEVIATALK
  contactsQuery: '',
  settings: {
    ringtone: store.get('ringtone', true),
    vibrate: store.get('vibrate', true),
    syncContacts: store.get('syncContacts', false),
  },
};

/* ---------------- Ti zouti ---------------- */
let toastTimer = null;
function toast(text, onClick) {
  const el = $('toast');
  el.textContent = trText(text);
  el.onclick = onClick || null;
  el.classList.toggle('clickable', !!onClick);
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
}
const TAB_SCREENS = {
  diskisyon: 'contacts', estati: 'status', kontak: 'kontak', apel: 'apel',
};
function showScreen(name) {
  for (const s of ['auth', 'contacts', 'kontak', 'apel', 'chat', 'settings', 'status', 'group-info', 'channels', 'channel', 'user-profile', 'follow-list', 'live', 'locked', 'blocked']) {
    $('screen-' + s).classList.toggle('hidden', s !== name);
  }
  const tab = Object.keys(TAB_SCREENS).find((t) => TAB_SCREENS[t] === name);
  $('bottom-nav').classList.toggle('hidden', !tab);
  if (tab) {
    state.activeTab = tab;
    for (const btn of document.querySelectorAll('.nav-tab')) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    }
  }
  $('overflow-menu').classList.add('hidden');
}
function switchTab(tab) {
  showScreen(TAB_SCREENS[tab]);
  if (tab === 'diskisyon') { loadConversations().catch(() => {}); }
  else if (tab === 'estati') {
    loadStatusPrivacy().catch(() => {});
    loadBlocks().catch(() => {});
    $('status-loading').classList.remove('hidden');
    loadChannels().catch(() => {});
    loadStatuses().catch((e) => toast(e.message))
      .finally(() => $('status-loading').classList.add('hidden'));
  } else if (tab === 'kontak') {
    loadContacts().catch(() => {});
  } else if (tab === 'apel') {
    renderApel();
    loadContacts().catch(() => {});
  }
}
for (const btn of document.querySelectorAll('.nav-tab')) {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
}
/* Meni ⋮ anlè a + bouton kamera a (estati foto) */
$('btn-overflow').addEventListener('click', (e) => {
  e.stopPropagation();
  $('overflow-menu').classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!$('overflow-menu').contains(e.target)) {
    $('overflow-menu').classList.add('hidden');
  }
});
$('menu-status').addEventListener('click', () => switchTab('estati'));
$('menu-contacts').addEventListener('click', () => switchTab('kontak'));
$('menu-profile').addEventListener('click', () => openSettings('contacts'));
$('menu-settings').addEventListener('click', () => openSettings('contacts'));
$('btn-top-camera').addEventListener('click', () => {
  switchTab('estati');
  $('status-photo-input').click();
});
$('btn-add-contact-main').addEventListener('click', openAddContact);
function initials(name) {
  return (name || '?').trim().split(/\s+/).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join('') || '?';
}
/* 1.7.1 : selman non moun nan ki paret — nimewo telefon lot moun
   pa janm afiche nan entefas la. Si non an manke, libele jenerik. */
const FALLBACK_NAME = 'Itilizatè NEVIATALK';
function personName(person) {
  const name = typeof person === 'string' ? person : (person && person.name);
  const clean = typeof name === 'string' ? name.trim() : '';
  return clean || FALLBACK_NAME;
}
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function fmtLastSeen(ts) {
  if (!ts) return 'Dènye fwa li te la : —';
  const d = new Date(ts), now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return 'Dènye fwa li te la : ' + (sameDay
    ? 'jodi a ' + fmtTime(ts)
    : d.toLocaleDateString() + ' ' + fmtTime(ts));
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* Foto profil la si moun nan genyen, sinon inisyal non li */
function avatarInner(person) {
  if (person && person.avatar) {
    return '<img alt="" src="' + person.avatar + '">';
  }
  return escapeHtml(initials(personName(person)));
}
function setAvatarEl(el, person) {
  el.innerHTML = avatarInner(person);
}
/* « gen 5 minit », « gen 2 èdtan » … */
function fmtTimeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60 * 1000) return 'kounye a';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return 'gen ' + minutes + ' minit';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return 'gen ' + hours + ' èdtan';
  return fmtLastSeen(ts).replace('Dènye fwa li te la : ', '');
}

/* Lè dènye mesaj la : jodi a HH:MM, yè « Yè », sinon DD/MM/YYYY */
function fmtChatTime(ts) {
  const d = new Date(ts), now = new Date();
  if (d.toDateString() === now.toDateString()) return fmtTime(ts);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yè';
  return String(d.getDate()).padStart(2, '0') + '/' +
    String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}

/* ---------------- API sèvè a ---------------- */
async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(serverUrl() + path, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(state.token ? { Authorization: 'Bearer ' + state.token } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('Pa ka jwenn sèvè a (' + serverUrl() + '). ' +
      'Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || ('Erè sèvè (' + res.status + ')'));
    err.status = res.status;
    // Sesyon an ekspire (egzanp sèvè a redemare epi kont la efase) :
    // retounen nan ekran enskripsyon an otomatikman, yon sèl fwa.
    if (res.status === 401 && state.token &&
        path !== '/register' && path !== '/verify') {
      sessionExpired(data.error && data.error.includes('30 jou')
        ? data.error : undefined);
    }
    throw err;
  }
  return data;
}

/* Sesyon ekspire : netwaye token an epi retounen enskri ankò */
let sessionExpiryHandled = false;
function sessionExpired(message) {
  if (sessionExpiryHandled) return;
  sessionExpiryHandled = true;
  endCall(false);
  endGroupCall(false);
  endLiveSession(false);
  relockChats();
  if (state.ws) { state.ws.onclose = null; try { state.ws.close(); } catch {} state.ws = null; }
  state.token = null; state.me = null; state.contacts = [];
  blockedList = []; statusPrivacy = { mode: 'all', phones: [] }; clearStatusMentions();
  state.conversations = []; state.statuses = []; state.currentPeer = null;
  state.groups = []; state.channels = []; state.currentGroup = null; state.currentChannel = null;
  store.del('token'); store.del('me'); store.del('lastActiveAt');
  $('auth-step-code').classList.add('hidden');
  $('auth-step-register').classList.remove('hidden');
  showScreen('auth');
  const text = message || 'Sesyon w ekspire. Enskri ankò pou kontinye.';
  authError(text);
  toast(text);
}

/* ---------------- Enskripsyon ---------------- */
let pendingPhone = null;

function authError(text) {
  const el = $('auth-error');
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
}

$('btn-register').addEventListener('click', async () => {
  const name = $('auth-name').value.trim();
  const rawPhone = $('auth-phone').value.trim();
  const phone = selectedInternationalPhone('auth-country', 'auth-country-code', 'auth-phone');
  const email = $('auth-email').value.trim();
  authError('');
  if (!name || !rawPhone) return authError('Ekri non ou ak nimewo telefòn ou.');
  if (!phone) {
    return authError($('auth-country').value === 'other'
      ? 'Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.'
      : 'Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.');
  }
  if (!email) return authError('Ekri email ou — se la kòd konfimasyon an ap rive.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return authError('Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).');
  }
  const btn = $('btn-register');
  btn.disabled = true; btn.textContent = 'Ap voye kòd la…';
  try {
    const data = await api('/register', { method: 'POST', body: { name, phone, email } });
    pendingPhone = phone;
    $('auth-step-register').classList.add('hidden');
    $('auth-step-code').classList.remove('hidden');
    $('auth-code').focus();
    if (data.channel === 'email') {
      $('auth-code-note').textContent =
        'Nou voye kòd la nan email ou a (' + email + '). ' +
        'Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :';
      toast('Kòd la voye nan email ou a 📧');
    } else {
      // Sèvè a poko branche email la : kòd manyèl (mòd tès).
      $('auth-code-note').textContent =
        'Antre kòd 6 chif la isit la. Si w poko resevwa l, ' +
        'mande administratè a ba w kòd la.';
      toast('Kòd konfimasyon an voye.');
    }
  } catch (e) { authError(e.message); }
  btn.disabled = false; btn.textContent = 'Voye kòd konfimasyon an';
});

$('btn-back-register').addEventListener('click', () => {
  $('auth-step-code').classList.add('hidden');
  $('auth-step-register').classList.remove('hidden');
  authError('');
});

$('btn-verify').addEventListener('click', async () => {
  const code = $('auth-code').value.trim();
  authError('');
  if (!/^\d{6}$/.test(code)) return authError('Kòd la dwe gen 6 chif.');
  const btn = $('btn-verify');
  btn.disabled = true; btn.textContent = 'Ap konfime…';
  try {
    const data = await api('/verify', {
      method: 'POST', body: { phone: pendingPhone, code },
    });
    sessionExpiryHandled = false;
    state.token = data.token;
    state.me = { name: data.name, phone: data.phone, avatar: data.avatar || null };
    store.set('token', state.token);
    store.set('me', state.me);
    lastActivityWrite = 0; touchActivity();
    toast('Byenveni sou NEVIATALK, ' + data.name + ' !');
    await enterApp();
  } catch (e) { authError(e.message); }
  btn.disabled = false; btn.textContent = 'Konfime epi kreye kont mwen';
});

$('btn-auth-settings').addEventListener('click', () => {
  openSettings('auth');
});

/* ---------------- Kontak ---------------- */
async function loadContacts() {
  const data = await api('/contacts');
  state.contacts = data.contacts;
  renderContacts();
  renderApel();
}
/* Lis diskisyon yo (ekran prensipal) */
async function loadConversations() {
  try {
    const data = await api('/conversations');
    state.conversations = data.conversations || [];
  } catch (e) {
    if (e.status === 401) throw e; // sessionExpired() deja okipe l
    // Ansyen sèvè san /conversations : sèvi ak lis kontak yo
    state.conversations = state.contacts.map((c) => ({
      ...c, lastMessage: null, unread: 0,
    }));
  }
  renderChats();
  loadGroups().catch(() => {});
}
const PREVIEW_LABEL = { image: '📷 Foto', voice: '🎤 Vwa', document: '📄 Dokiman' };
function chatRow(conv) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = conv.lastMessage;
  let previewHtml, timeHtml = '';
  if (last) {
    const ticks = last.mine
      ? '<span class="ticks' + (last.read ? ' read' : '') + '">✓✓</span>'
      : '';
    const preview = last.type === 'text'
      ? escapeHtml(last.preview || '')
      : escapeHtml(PREVIEW_LABEL[last.type] || last.type);
    previewHtml = '<div class="contact-status chat-preview' +
      (conv.unread ? ' unread' : '') + '">' + ticks + preview + '</div>';
    timeHtml = '<span class="chat-row-time' + (conv.unread ? ' unread' : '') +
      '">' + escapeHtml(fmtChatTime(last.createdAt)) + '</span>';
  } else {
    previewHtml = '<div class="contact-status' + (conv.online ? ' online' : '') + '">' +
      (conv.online ? 'An liy' : escapeHtml(fmtLastSeen(conv.lastSeen))) + '</div>';
  }
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' + avatarInner(conv) +
    '</span><span class="presence-dot' + (conv.online ? ' online' : '') + '"></span></span>' +
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(conv)) +
    '</span>' + previewHtml + '</span>' +
    '<span class="chat-row-side">' + timeHtml +
    (conv.unread ? '<span class="unread-badge">' + conv.unread + '</span>' : '') +
    '</span>';
  row.addEventListener('click', () => openChat(conv));
  return row;
}
function groupRow(group) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = group.lastMessage;
  let previewHtml, timeHtml = '';
  if (last) {
    const ticks = last.mine ? '<span class="ticks">✓✓</span>' : '';
    const senderBlocked = !last.mine && last.from && isBlockedPhone(last.from);
    const sender = (!last.mine && !senderBlocked)
      ? escapeHtml(personName(last.fromName)) + ' : ' : '';
    const preview = senderBlocked
      ? escapeHtml(trText('🚫 Mesaj kache'))
      : (last.type === 'text'
        ? escapeHtml(last.preview || '')
        : escapeHtml(PREVIEW_LABEL[last.type] || last.type));
    previewHtml = '<div class="contact-status chat-preview' +
      (group.unread ? ' unread' : '') + '">' + ticks + sender + preview + '</div>';
    timeHtml = '<span class="chat-row-time' + (group.unread ? ' unread' : '') +
      '">' + escapeHtml(fmtChatTime(last.createdAt)) + '</span>';
  } else {
    previewHtml = '<div class="contact-status">👥 ' +
      (group.memberCount || 0) + ' manm</div>';
  }
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' +
    entityAvatarInner(group, '👥') + '</span></span>' +
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(group.name) + '</span>' + previewHtml + '</span>' +
    '<span class="chat-row-side">' + timeHtml +
    (group.unread ? '<span class="unread-badge">' + group.unread + '</span>' : '') +
    '</span>';
  row.addEventListener('click', () => openGroupChat(group));
  return row;
}
function renderChats() {
  const list = $('chats-list');
  if (!list) return;
  list.innerHTML = '';
  const q = state.chatsQuery;
  // Konvèsasyon verouye yo pa parèt nan lis la (ni nan rechèch la) :
  // yon sèl ran « 🔒 Konvèsasyon verouye (N) » ki mande PIN lan.
  const lockedCount = lockedChatCount();
  if (lockedCount > 0 && !q) {
    const row = document.createElement('div');
    row.className = 'contact-row locked-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">🔒</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      'Konvèsasyon verouye (' + lockedCount + ')</span>' +
      '<div class="contact-status">' +
      (lockedSessionUnlocked ? 'Deverouye pou sesyon sa a — peze pou w wè yo'
        : 'Peze epi antre PIN ou pou w wè yo') + '</div></span>' +
      '<span class="status-entry-arrow">›</span>';
    row.addEventListener('click', openLockedChats);
    list.appendChild(row);
  }
  const shown = state.conversations.filter((c) =>
    matchesQuery(c, q) && !isLockedKey('c:' + c.phone) && !isBlockedPhone(c.phone));
  const shownGroups = (state.groups || []).filter((g) =>
    !isLockedKey('g:' + g.id) &&
    (!q || (g.name || '').toLowerCase().includes(q.trim().toLowerCase())));
  // Diskisyon 1-1 ak gwoup melanje, pi resan anvan
  const items = [
    ...shown.filter((c) => c.lastMessage)
      .map((c) => ({ at: c.lastMessage.createdAt, row: () => chatRow(c) })),
    ...shownGroups.map((g) => ({
      at: g.lastMessage ? g.lastMessage.createdAt : (g.createdAt || 0),
      row: () => groupRow(g),
    })),
  ].sort((a, b) => b.at - a.at);
  for (const item of items) list.appendChild(item.row());
  const others = shown.filter((c) => !c.lastMessage);
  if (others.length) {
    list.appendChild(sectionTitle('Kontak'));
    for (const c of others) list.appendChild(chatRow(c));
  }
  const empty = $('chats-empty');
  const nothing = !items.length && !others.length && !(lockedCount > 0 && !q);
  empty.classList.toggle('hidden', !nothing);
  if (nothing) {
    empty.textContent = q
      ? 'Pa gen diskisyon ki koresponn ak rechèch la.'
      : 'Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ' +
        'yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.';
  }
  // Badj la pa konte mesaj konvèsasyon verouye yo (apèsi kache)
  const totalUnread =
    state.conversations.filter((c) => !isLockedKey('c:' + c.phone) && !isBlockedPhone(c.phone))
      .reduce((n, c) => n + (c.unread || 0), 0) +
    (state.groups || []).filter((g) => !isLockedKey('g:' + g.id))
      .reduce((n, g) => n + (g.unread || 0), 0);
  const badge = $('nav-unread-badge');
  badge.textContent = totalUnread;
  badge.classList.toggle('hidden', totalUnread === 0);
}
$('chats-search').addEventListener('input', (e) => {
  state.chatsQuery = e.target.value;
  renderChats();
});
/* Ekran Apèl : kontak yo ak bouton apèl vwa / videyo */
function renderApel() {
  const list = $('apel-list');
  if (!list) return;
  list.innerHTML = '';
  let shownApel = 0;
  for (const c of state.contacts) {
    if (isBlockedPhone(c.phone)) continue;
    shownApel++;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(c) +
      '</span><span class="presence-dot' + (c.online ? ' online' : '') + '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(c)) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>';
    row.addEventListener('click', () => openChat(c));
    const voiceBtn = document.createElement('button');
    voiceBtn.className = 'apel-btn';
    voiceBtn.textContent = '📞';
    voiceBtn.title = 'Apèl vwa ak ' + personName(c);
    voiceBtn.setAttribute('aria-label', 'Apèl vwa ak ' + personName(c));
    voiceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentPeer = c;
      startCall(false);
    });
    const videoBtn = document.createElement('button');
    videoBtn.className = 'apel-btn';
    videoBtn.textContent = '📹';
    videoBtn.title = 'Apèl videyo ak ' + personName(c);
    videoBtn.setAttribute('aria-label', 'Apèl videyo ak ' + personName(c));
    videoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentPeer = c;
      startCall(true);
    });
    row.appendChild(voiceBtn);
    row.appendChild(videoBtn);
    list.appendChild(row);
  }
  $('apel-empty').classList.toggle('hidden', shownApel > 0);
}
/* Nimewo telefòn entènasyonal : match egzak anvan, apre konpare
   dènye 8 chif yo pou sinkronizasyon kontak telefòn nan. */
function digitsOnly(phone) { return String(phone || '').replace(/\D/g, ''); }
function phoneKey(phone) { return digitsOnly(phone).slice(-8); }
function samePhone(a, b) {
  const da = digitsOnly(a), db = digitsOnly(b);
  if (da && da === db) return true;
  const ka = phoneKey(a), kb = phoneKey(b);
  return ka.length >= 8 && ka === kb;
}
function findAccountByPhone(phone) {
  return state.contacts.find((c) => samePhone(c.phone, phone)) || null;
}
function matchesQuery(contact, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  if ((contact.name || '').toLowerCase().includes(q)) return true;
  const qd = digitsOnly(q);
  return qd.length > 0 && digitsOnly(contact.phone).includes(qd);
}
/* Kontak pou montre : non lokal la + enfòmasyon kont la (an liy, dènye fwa) */
function resolveContact(saved) {
  const account = findAccountByPhone(saved.phone);
  return account
    ? { ...account, name: saved.name || account.name }
    : { phone: saved.phone, name: saved.name, online: false, lastSeen: null };
}
function contactRow(contact, options = {}) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' + avatarInner(contact) +
    '</span><span class="presence-dot' + (contact.online ? ' online' : '') + '"></span></span>' +
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(contact)) +
    '</span><div class="contact-status' + (contact.online ? ' online' : '') + '">' +
    (contact.online ? 'An liy' : escapeHtml(fmtLastSeen(contact.lastSeen))) +
    '</div></span>';
  row.addEventListener('click', () => {
    if (options.onPick) options.onPick(contact);
    else openChat(contact);
  });
  const avatarEl = row.querySelector('.avatar-wrap');
  if (avatarEl && contact.phone && !options.onPick) {
    avatarEl.title = 'Wè profil ' + personName(contact);
    avatarEl.addEventListener('click', (e) => {
      e.stopPropagation();
      openUserProfile(contact.phone);
    });
  }
  if (options.onRemove) {
    const btn = document.createElement('button');
    btn.className = 'contact-remove';
    btn.textContent = '✕';
    btn.title = 'Retire kontak la';
    btn.setAttribute('aria-label', 'Retire ' + personName(contact));
    btn.addEventListener('click', (e) => { e.stopPropagation(); options.onRemove(contact); });
    row.appendChild(btn);
  }
  return row;
}
function sectionTitle(text) {
  const h = document.createElement('div');
  h.className = 'contacts-section-title';
  h.textContent = text;
  return h;
}
function renderContacts() {
  const list = $('contacts-list');
  list.innerHTML = '';
  const q = state.contactsQuery;
  const mine = state.myContacts.map(resolveContact).filter((c) => matchesQuery(c, q) && !isBlockedPhone(c.phone));
  const phone = (state.settings.syncContacts ? state.phoneMatches : [])
    .map(resolveContact).filter((c) => matchesQuery(c, q) && !isBlockedPhone(c.phone));
  const all = state.contacts.filter((c) => matchesQuery(c, q) && !isBlockedPhone(c.phone));

  if (mine.length) {
    list.appendChild(sectionTitle('Kontak mwen yo'));
    for (const c of mine) {
      list.appendChild(contactRow(c, { onRemove: removeMyContact }));
    }
  }
  if (phone.length) {
    list.appendChild(sectionTitle('Kontak telefòn mwen'));
    for (const c of phone) list.appendChild(contactRow(c));
  }
  if (all.length) {
    list.appendChild(sectionTitle('Tout itilizatè NEVIATALK'));
    for (const c of all) list.appendChild(contactRow(c));
  }
  const nothing = !mine.length && !phone.length && !all.length;
  const empty = $('contacts-empty');
  empty.classList.toggle('hidden', !nothing);
  if (nothing) {
    empty.textContent = q
      ? 'Pa gen kontak ki koresponn ak rechèch la.'
      : 'Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ' +
        'enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.';
  }
  if (state.currentPeer) {
    const fresh = state.contacts.find((c) => c.phone === state.currentPeer.phone);
    if (fresh) {
      state.currentPeer = { ...fresh, name: state.currentPeer.name };
      renderChatHeader();
    }
  }
}
$('contacts-search').addEventListener('input', (e) => {
  state.contactsQuery = e.target.value;
  renderContacts();
});

/* ---------------- Nouvo mesaj (chwazi kontak) ---------------- */
function renderPicker() {
  const q = $('picker-search').value;
  const list = $('picker-list');
  list.innerHTML = '';
  const seen = new Set();
  const entries = [];
  for (const saved of [...state.myContacts,
      ...(state.settings.syncContacts ? state.phoneMatches : [])]) {
    const c = resolveContact(saved);
    if (!seen.has(phoneKey(c.phone))) { seen.add(phoneKey(c.phone)); entries.push(c); }
  }
  for (const c of state.contacts) {
    if (!seen.has(phoneKey(c.phone))) { seen.add(phoneKey(c.phone)); entries.push(c); }
  }
  const shown = entries.filter((c) => matchesQuery(c, q) && !isBlockedPhone(c.phone));
  for (const c of shown) {
    list.appendChild(contactRow(c, {
      onPick: (contact) => { closePicker(); openChat(contact); },
    }));
  }
  $('picker-empty').classList.toggle('hidden', shown.length > 0);
}
function openPicker() {
  $('picker-search').value = '';
  renderPicker();
  $('picker-overlay').classList.remove('hidden');
}
function closePicker() { $('picker-overlay').classList.add('hidden'); }
$('btn-new-message').addEventListener('click', openPicker);
$('btn-close-picker').addEventListener('click', closePicker);
$('picker-search').addEventListener('input', renderPicker);
$('picker-overlay').addEventListener('click', (e) => {
  if (e.target === $('picker-overlay')) closePicker();
});

/* ---------------- Ajoute kontak ---------------- */
function openAddContact() {
  $('add-contact-msg').classList.add('hidden');
  $('btn-share-app').classList.add('hidden');
  $('add-contact-overlay').classList.remove('hidden');
}
function closeAddContact() { $('add-contact-overlay').classList.add('hidden'); }
$('btn-open-add-contact').addEventListener('click', () => {
  closePicker();
  openAddContact();
});
$('btn-close-add-contact').addEventListener('click', closeAddContact);
$('add-contact-overlay').addEventListener('click', (e) => {
  if (e.target === $('add-contact-overlay')) closeAddContact();
});
function removeMyContact(contact) {
  state.myContacts = state.myContacts.filter((c) => !samePhone(c.phone, contact.phone));
  store.set('myContacts', state.myContacts);
  renderContacts();
  toast(personName(contact) + ' retire nan kontak ou yo.');
}
$('btn-add-contact').addEventListener('click', async () => {
  const name = $('add-contact-name').value.trim();
  const phone = selectedInternationalPhone(
    'add-contact-country', 'add-contact-country-code', 'add-contact-phone');
  const msg = $('add-contact-msg');
  msg.classList.add('hidden');
  $('btn-share-app').classList.add('hidden');
  if (!name || !phone) {
    msg.textContent = $('add-contact-country').value === 'other'
      ? 'Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.'
      : 'Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.';
    msg.classList.remove('hidden');
    return;
  }
  if (state.me && samePhone(phone, state.me.phone)) {
    msg.textContent = 'Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.';
    msg.classList.remove('hidden');
    return;
  }
  const btn = $('btn-add-contact');
  btn.disabled = true; btn.textContent = 'Ap verifye…';
  try { await loadContacts(); } catch {}
  btn.disabled = false; btn.textContent = 'Ajoute kontak la';
  const account = findAccountByPhone(phone);
  if (!account) {
    msg.textContent = name + ' poko gen kont NEVIATALK ak nimewo sa a. ' +
      'Voye lyen telechajman an ba li pou l enstale app la epi enskri : ' + DOWNLOAD_LINK;
    msg.classList.remove('hidden');
    $('btn-share-app').classList.remove('hidden');
    return;
  }
  if (!state.myContacts.some((c) => samePhone(c.phone, account.phone))) {
    state.myContacts.push({ name, phone: account.phone });
    store.set('myContacts', state.myContacts);
  }
  $('add-contact-name').value = '';
  $('add-contact-phone').value = '';
  closeAddContact();
  renderContacts();
  toast(name + ' ajoute nan kontak ou yo ✅');
  openChat({ ...account, name });
});
$('btn-share-app').addEventListener('click', async () => {
  const text = 'Enstale NEVIATALK pou nou ka pale an tan reyèl : ' + DOWNLOAD_LINK;
  if (navigator.share) {
    try { await navigator.share({ title: 'NEVIATALK', text, url: DOWNLOAD_LINK }); return; }
    catch {}
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('Lyen an kopye — kole l nan yon mesaj pou voye l.');
  } catch {
    toast('Lyen telechajman an : ' + DOWNLOAD_LINK);
  }
});

/* ---------------- Sinkronizasyon kontak telefòn ---------------- */
function contactsPlugin() {
  const cap = window.Capacitor;
  return (cap && cap.Plugins && cap.Plugins.Contacts) || null;
}
async function syncPhoneContacts(options = {}) {
  const plugin = contactsPlugin();
  if (!plugin) {
    if (!options.silent) {
      toast('Sinkronizasyon kontak la mache sèlman nan app Android la, ' +
        'pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.');
    }
    return false;
  }
  try {
    let perm = await plugin.checkPermissions();
    if (perm.contacts !== 'granted') perm = await plugin.requestPermissions();
    if (perm.contacts !== 'granted') {
      if (!options.silent) {
        toast('Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ' +
          'pèmisyon li kontak telefòn ou yo lè l mande w.');
      }
      return false;
    }
    try { await loadContacts(); } catch {}
    const result = await plugin.getContacts({
      projection: { name: true, phones: true },
    });
    const matches = [];
    const seen = new Set();
    for (const entry of result.contacts || []) {
      const displayName = (entry.name && (entry.name.display ||
        [entry.name.given, entry.name.family].filter(Boolean).join(' '))) || '';
      for (const ph of entry.phones || []) {
        const number = ph && ph.number;
        if (!number) continue;
        const account = findAccountByPhone(number);
        if (account && !seen.has(phoneKey(account.phone))) {
          seen.add(phoneKey(account.phone));
          matches.push({ name: displayName || account.name, phone: account.phone });
        }
      }
    }
    state.phoneMatches = matches;
    store.set('phoneMatches', matches);
    renderContacts();
    const status = $('sync-status');
    if (status) {
      status.textContent = matches.length
        ? matches.length + ' kontak telefòn ou gen kont NEVIATALK deja — ' +
          'yo nan seksyon « Kontak telefòn mwen » an.'
        : 'Okenn kontak telefòn ou poko gen kont NEVIATALK. ' +
          'Envite yo enstale app la !';
    }
    if (!options.silent) {
      toast(matches.length
        ? 'Sinkronizasyon fini : ' + matches.length + ' kontak jwenn sou NEVIATALK.'
        : 'Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.');
    }
    return true;
  } catch (e) {
    if (!options.silent) {
      toast('Sinkronizasyon an pa mache : ' + (e.message || e));
    }
    return false;
  }
}

/* ---------------- Konvèsasyon ---------------- */
async function openChat(contact) {
  if (contact && isBlockedPhone(contact.phone)) {
    return toast('Ou bloke ' + personName(contact) +
      '. Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.');
  }
  state.currentGroup = null;
  state.currentPeer = contact;
  $('btn-call-voice').classList.remove('hidden');
  $('btn-call-video').classList.remove('hidden');
  $('btn-call-voice').title = 'Apèl vwa';
  $('btn-call-video').title = 'Apèl videyo';
  $('chat-presence-dot').classList.remove('hidden');
  closeEmojiPanel();
  applyWallpaper();
  state.messages = [];
  renderChatHeader();
  renderMessages();
  showScreen('chat');
  try {
    const data = await api('/messages/' + encodeURIComponent(contact.phone));
    state.messages = data.messages;
    renderMessages(true);
    markRead().then(() => loadConversations().catch(() => {}));
  } catch (e) { toast(e.message); }
}
function renderChatHeader() {
  if (state.currentGroup) {
    const g = state.currentGroup;
    $('chat-avatar').innerHTML = entityAvatarInner(g, '👥');
    $('chat-name').textContent = g.name;
    if ($('typing-bubble').classList.contains('hidden')) {
      $('chat-status').textContent = (g.memberCount || state.groupMembers.length || 0) + ' manm';
    }
    return;
  }
  const c = state.currentPeer;
  if (!c) return;
  setAvatarEl($('chat-avatar'), c);
  $('chat-name').textContent = personName(c);
  $('chat-presence-dot').className = 'presence-dot' + (c.online ? ' online' : '');
  if (!$('typing-bubble').classList.contains('hidden')) return; // « ap ekri… » rete
  $('chat-status').textContent = c.online ? 'An liy' : fmtLastSeen(c.lastSeen);
}
async function markRead() {
  if (!state.currentPeer) return;
  try {
    await api('/messages/read', {
      method: 'POST', body: { with: state.currentPeer.phone },
    });
  } catch {}
}
function ticksHtml(m) {
  if (m.from !== state.me.phone) return '';
  if (m.readAt) return '<span class="ticks read" title="Li">✓✓</span>';
  if (m.delivered) return '<span class="ticks" title="Rive">✓✓</span>';
  return '<span class="ticks" title="Voye">✓</span>';
}
function messageBodyHtml(m) {
  if (m.type === 'image') {
    return '<img class="msg-img" alt="Foto" src="' + m.body + '">' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje foto a">⬇️</button>';
  }
  if (m.type === 'voice') {
    return '<audio controls preload="metadata" src="' + m.body + '"></audio>' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje vwa a">⬇️</button>';
  }
  if (m.type === 'document') {
    let name = 'Dokiman', data = m.body;
    try { const parsed = JSON.parse(m.body); name = parsed.name || name; data = parsed.data; }
    catch {}
    return '<a class="doc-link" download="' + escapeHtml(name) + '" href="' + data +
      '">📄 ' + escapeHtml(name) + '</a>' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje dokiman an">⬇️</button>';
  }
  return escapeHtml(m.body).replace(/\n/g, '<br>');
}
function renderMessages(scrollBottom) {
  const box = $('chat-messages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  box.innerHTML = '';
  for (const m of state.messages) {
    const mine = state.me && m.from === state.me.phone;
    if (state.currentGroup && !mine && isBlockedPhone(m.from)) {
      const hiddenDiv = document.createElement('div');
      hiddenDiv.className = 'bubble theirs blocked-placeholder';
      hiddenDiv.textContent = trText('🚫 Mesaj kache');
      box.appendChild(hiddenDiv);
      continue;
    }
    const div = document.createElement('div');
    div.className = 'bubble ' + (mine ? 'mine' : 'theirs');
    let meta = (m.editedAt ? trText('modifye') + ' · ' : '') + fmtTime(m.createdAt);
    if (state.currentGroup) {
      if (mine) {
        meta += (m.readCount > 0)
          ? ' <span class="ticks read">✓✓</span> Li pa ' + m.readCount
          : ' <span class="ticks">✓</span>';
      }
    } else {
      meta += ticksHtml(m);
    }
    const senderHtml = (state.currentGroup && !mine)
      ? '<div class="bubble-sender">' + escapeHtml(personName(m.fromName)) + '</div>' : '';
    div.innerHTML = senderHtml + messageBodyHtml(m) +
      '<div class="bubble-meta">' + meta + '</div>';
    const dl = div.querySelector('.msg-download');
    if (dl) {
      dl.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadMessage(m);
      });
    }
    attachLongPress(div, () => openMessageMenu(m));
    box.appendChild(div);
  }
  if (scrollBottom || nearBottom) box.scrollTop = box.scrollHeight;
}
async function sendMessage(type, body) {
  if (state.currentGroup) return sendGroupMessage(type, body);
  const peer = state.currentPeer;
  if (!peer) return;
  // Mesaj optimis : 1 tchèk gri (voye) touswit
  const temp = {
    id: 'tmp-' + Date.now(), from: state.me.phone, to: peer.phone,
    type, body, createdAt: Date.now(), readAt: null, delivered: false,
  };
  state.messages.push(temp);
  renderMessages(true);
  try {
    const data = await api('/messages', {
      method: 'POST', body: { to: peer.phone, type, body },
    });
    const idx = state.messages.indexOf(temp);
    if (idx >= 0) state.messages[idx] = { ...data.message, delivered: true };
    renderMessages();
    loadConversations().catch(() => {});
  } catch (e) {
    toast(e.message);
    state.messages = state.messages.filter((m) => m !== temp);
    renderMessages();
  }
}

/* Konpozitè mesaj la */
const composer = $('composer-text');
composer.addEventListener('input', () => {
  composer.style.height = 'auto';
  composer.style.height = Math.min(composer.scrollHeight, 110) + 'px';
  const hasText = composer.value.trim().length > 0;
  $('btn-send').classList.toggle('hidden', !hasText);
  $('btn-voice').classList.toggle('hidden', hasText);
  sendTyping(true);
  clearTimeout(state.typingTimer);
  state.typingTimer = setTimeout(() => sendTyping(false), 1800);
});
function sendTyping(typing) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN && state.currentGroup) {
    state.ws.send(JSON.stringify({
      kind: 'group-typing', groupId: state.currentGroup.id, typing,
    }));
    return;
  }
  if (state.ws && state.ws.readyState === WebSocket.OPEN && state.currentPeer) {
    state.ws.send(JSON.stringify({
      kind: 'typing', to: state.currentPeer.phone, typing,
    }));
  }
}
$('btn-send').addEventListener('click', () => {
  const text = composer.value.trim();
  if (!text) return;
  composer.value = '';
  composer.dispatchEvent(new Event('input'));
  closeEmojiPanel();
  sendTyping(false);
  sendMessage('text', text);
});
composer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('btn-send').click(); }
});
$('btn-back-contacts').addEventListener('click', () => {
  state.currentPeer = null;
  state.currentGroup = null;
  closeEmojiPanel();
  switchTab('diskisyon');
});

/* Foto / dokiman */
$('btn-attach').addEventListener('click', () => $('file-input').click());
$('file-input').addEventListener('change', () => {
  const file = $('file-input').files[0];
  $('file-input').value = '';
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) {
    return toast('Fichye a twò gwo (limit 8 Mo).');
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (file.type.startsWith('image/')) {
      sendMessage('image', reader.result);
    } else {
      sendMessage('document', JSON.stringify({ name: file.name, data: reader.result }));
    }
  };
  reader.readAsDataURL(file);
});

/* Mesaj vokal (MediaRecorder) */
let recorder = null, recChunks = [], recStartedAt = 0, recTimer = null;
$('btn-voice').addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) recChunks.push(e.data); };
    recorder.onstop = () => stream.getTracks().forEach((t) => t.stop());
    recorder.start();
    recStartedAt = Date.now();
    $('recording-bar').classList.remove('hidden');
    recTimer = setInterval(() => {
      const s = Math.floor((Date.now() - recStartedAt) / 1000);
      $('rec-time').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 250);
  } catch {
    toast('Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
});
function stopRecording(send) {
  if (!recorder) return;
  clearInterval(recTimer);
  $('recording-bar').classList.add('hidden');
  const rec = recorder; recorder = null;
  rec.onstop = () => {
    rec.stream.getTracks().forEach((t) => t.stop());
    if (!send || !recChunks.length) return;
    const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' });
    if (blob.size > 8 * 1024 * 1024) return toast('Mesaj vokal la twò long.');
    const reader = new FileReader();
    reader.onload = () => sendMessage('voice', reader.result);
    reader.readAsDataURL(blob);
  };
  rec.stop();
}
$('btn-rec-send').addEventListener('click', () => stopRecording(true));
$('btn-rec-cancel').addEventListener('click', () => stopRecording(false));

/* ---------------- WebSocket (tan reyèl) ---------------- */
function connectWs() {
  if (!state.token) return;
  const ws = new WebSocket(wsUrl());
  state.ws = ws;
  ws.onopen = () => {
    state.wsRetryMs = 1000;
    loadContacts().catch(() => {});
    loadConversations().catch(() => {});
    loadChannels().catch(() => {});
  };
  ws.onmessage = (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.kind === 'presence') {
      const c = state.contacts.find((x) => x.phone === msg.phone);
      if (c) { c.online = msg.online; c.lastSeen = msg.lastSeen; }
      else { loadContacts().catch(() => {}); return; }
      renderContacts();
      const conv = state.conversations.find((x) => x.phone === msg.phone);
      if (conv) { conv.online = msg.online; conv.lastSeen = msg.lastSeen; renderChats(); }
      renderApel();
    } else if (msg.kind === 'typing') {
      if (state.currentPeer && msg.from === state.currentPeer.phone) {
        $('typing-bubble').classList.toggle('hidden', !msg.typing);
        $('chat-status').textContent = msg.typing
          ? 'ap ekri…'
          : (state.currentPeer.online ? 'An liy' : fmtLastSeen(state.currentPeer.lastSeen));
        clearTimeout(state.peerTypingTimer);
        if (msg.typing) {
          state.peerTypingTimer = setTimeout(() => {
            $('typing-bubble').classList.add('hidden');
            renderChatHeader();
          }, 4000);
        }
      }
    } else if (msg.kind === 'message') {
      const m = msg.message;
      if (isBlockedPhone(m.from)) {
        loadConversations().catch(() => {});
      } else if (state.currentPeer && m.from === state.currentPeer.phone) {
        state.messages.push({ ...m, delivered: true });
        renderMessages(true);
        markRead();
      } else {
        const c = state.contacts.find((x) => x.phone === m.from);
        const lockedHidden = isLockedKey('c:' + m.from) && !lockedSessionUnlocked;
        toast(lockedHidden ? 'Nouvo mesaj 🔒'
          : 'Nouvo mesaj de ' + (c ? personName(c) : contactName(m.from)));
        loadContacts().catch(() => {});
      }
      loadConversations().catch(() => {});
    } else if (msg.kind === 'read') {
      if (state.currentPeer && msg.by === state.currentPeer.phone) {
        for (const m of state.messages) {
          if (m.from === state.me.phone && !m.readAt) m.readAt = msg.at;
        }
        renderMessages();
      }
      loadConversations().catch(() => {});
    } else if (msg.kind === 'profile') {
      // Yon kontak chanje foto profil li : rafrechi lis yo
      loadContacts().catch(() => {});
      loadConversations().catch(() => {});
    } else if (msg.kind === 'status') {
      // Nouvo estati (oswa estati efase) : rafrechi + pwen vèt la
      loadStatuses().catch(() => {});
    } else if (msg.kind === 'group-message') {
      const m = msg.message;
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        if (!state.messages.some((x) => String(x.id) === String(m.id))) {
          state.messages.push(m);
          renderMessages(true);
        }
        markGroupRead(msg.groupId);
      } else {
        const g = (state.groups || []).find((x) => String(x.id) === String(msg.groupId));
        const lockedHidden = isLockedKey('g:' + msg.groupId) && !lockedSessionUnlocked;
        if (!isBlockedPhone(m.from)) {
          toast(lockedHidden ? 'Nouvo mesaj 🔒'
            : 'Nouvo mesaj' + (g ? ' nan gwoup ' + g.name : ' nan yon gwoup'));
        }
      }
      loadGroups().catch(() => {});
    } else if (msg.kind === 'group-typing') {
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        const member = state.groupMembers.find((x) => x.phone === msg.from);
        const who = member ? personName(member) : contactName(msg.from);
        $('typing-bubble').classList.toggle('hidden', !msg.typing);
        $('chat-status').textContent = msg.typing
          ? who + ' ap ekri…'
          : (state.currentGroup.memberCount || 0) + ' manm';
        clearTimeout(state.peerTypingTimer);
        if (msg.typing) {
          state.peerTypingTimer = setTimeout(() => {
            $('typing-bubble').classList.add('hidden');
            renderChatHeader();
          }, 4000);
        }
      }
    } else if (msg.kind === 'group') {
      loadGroups().catch(() => {});
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        refreshOpenGroup().catch(() => {});
      }
    } else if (msg.kind === 'channel-post') {
      loadChannels().catch(() => {});
      if (state.currentChannel && String(state.currentChannel.id) === String(msg.channelId)) {
        if (msg.post && !state.channelPosts.some((x) => String(x.id) === String(msg.post.id))) {
          state.channelPosts.push(msg.post);
          renderChannelPosts(true);
        } else {
          openChannel(state.currentChannel, true).catch(() => {});
        }
      }
    } else if (msg.kind === 'message-deleted') {
      const before = state.messages.length;
      state.messages = state.messages.filter((x) => String(x.id) !== String(msg.id));
      if (state.messages.length !== before) renderMessages();
      loadConversations().catch(() => {});
      loadGroups().catch(() => {});
    } else if (msg.kind === 'new-follower') {
      handleNewFollower(msg);
    } else if (msg.kind === 'live-started') {
      handleLiveStarted(msg);
    } else if (msg.kind === 'live-ended') {
      handleLiveEnded(msg);
    } else if (msg.kind === 'group-call-invite') {
      handleGroupCallInvite(msg);
    } else if (msg.kind === 'group-call-join') {
      handleGroupCallJoin(msg);
    } else if (msg.kind === 'group-call-leave') {
      handleGroupCallLeave(msg);
    } else if (msg.kind === 'group-call-signal') {
      handleGroupCallSignal(msg);
    } else if (msg.kind === 'group-call-full') {
      handleGroupCallFull(msg);
    } else if (msg.kind === 'live-signal') {
      handleLiveSignal(msg);
    } else if (msg.kind === 'status-mention') {
      handleStatusMention(msg);
    } else if (msg.kind === 'message-edited') {
      handleMessageEdited(msg.message);
      loadConversations().catch(() => {});
    } else if (msg.kind === 'group-message-edited') {
      handleMessageEdited(msg.message);
      loadGroups().catch(() => {});
    } else if (msg.kind === 'signal') {
      handleSignal(msg.from, msg.data);
    }
  };
  ws.onclose = () => {
    if (!state.token) return;
    setTimeout(connectWs, state.wsRetryMs);
    state.wsRetryMs = Math.min(state.wsRetryMs * 2, 30000);
  };
  // Kenbe koneksyon an vivan
  const ping = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ kind: 'ping' }));
    else clearInterval(ping);
  }, 25000);
}
function sendSignal(to, data) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify({ kind: 'signal', to, data }));
  }
}

/* ---------------- Soneri (WebAudio) ----------------
   1.7.0 : sonri pa kontak + sonri pa defo. Ton entegre yo se ti
   melodi osiyatè WebAudio ; yon fichye audio pèsonèl (≤1 Mo) sere
   kòm dataURL nan localStorage sou telefòn sa a sèlman.
   Kle : whatching_ringtone_<nimewo>, whatching_ringtone_default. */
const RINGTONE_TONES = [
  { id: 'klasik', name: 'Klasik', pauseMs: 2400,
    notes: [[440, 0, 1.6], [480, 0, 1.6]] },
  { id: 'melodi', name: 'Melodi dous', pauseMs: 1200,
    notes: [[659, 0, .24], [784, .26, .24], [880, .52, .34], [784, .9, .24], [659, 1.16, .4]] },
  { id: 'kloch', name: 'Klòch', pauseMs: 1400,
    notes: [[1046, 0, .3], [1318, .32, .3], [1568, .64, .5], [1318, 1.18, .3]] },
  { id: 'ritm', name: 'Ritm', pauseMs: 1100,
    notes: [[523, 0, .16], [523, .2, .16], [659, .4, .16], [523, .6, .16], [784, .82, .38]] },
  { id: 'soley', name: 'Solèy leve', pauseMs: 1300,
    notes: [[587, 0, .24], [740, .26, .24], [880, .52, .24], [1174, .78, .52]] },
  { id: 'dans', name: 'Dans', pauseMs: 1000,
    notes: [[392, 0, .2], [494, .22, .2], [587, .44, .2], [494, .66, .2], [659, .88, .2], [587, 1.1, .42]] },
];
let audioCtx = null, ringNodes = null, vibrateTimer = null;
let ringAudioEl = null, ringPreviewTimer = null;
function ringtoneToneById(id) {
  return RINGTONE_TONES.find((t) => t.id === id) || RINGTONE_TONES[0];
}
function validRingtoneChoice(choice) {
  if (!choice || typeof choice !== 'object') return null;
  if (choice.type === 'custom' && typeof choice.data === 'string' &&
      choice.data.startsWith('data:audio')) return choice;
  if (choice.type === 'builtin' && choice.id) return choice;
  return null;
}
function getRingtoneChoice(phone) {
  if (phone) {
    const perContact = validRingtoneChoice(store.get('ringtone_' + phone, null));
    if (perContact) return perContact;
  }
  return validRingtoneChoice(store.get('ringtone_default', null)) ||
    { type: 'builtin', id: 'klasik' };
}
function ringtoneChoiceLabel(choice) {
  const c = validRingtoneChoice(choice);
  if (!c) return 'Klasik (pa defo)';
  if (c.type === 'custom') return '🎵 ' + (c.name || 'Son pa m');
  return ringtoneToneById(c.id).name;
}
function ensureAudioCtx() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playToneMelody(tone, loop) {
  const ctx = ensureAudioCtx();
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  gain.connect(ctx.destination);
  const oscs = [];
  const cycle = () => {
    if (!ringNodes) return;
    const t0 = ctx.currentTime + 0.03;
    let end = 0;
    for (const [freq, at, dur] of tone.notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      g.gain.setValueAtTime(0.0001, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.9, t0 + at + 0.03);
      g.gain.setValueAtTime(0.9, t0 + at + Math.max(0.04, dur - 0.05));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      osc.connect(g); g.connect(gain);
      osc.start(t0 + at); osc.stop(t0 + at + dur + 0.05);
      oscs.push(osc);
      end = Math.max(end, at + dur);
    }
    if (loop) ringNodes.timer = setTimeout(cycle, end * 1000 + tone.pauseMs);
  };
  ringNodes = { gain, oscs, timer: null };
  cycle();
}
function playRingtoneChoice(choice, loop) {
  stopRingtoneSound();
  const c = validRingtoneChoice(choice) || { type: 'builtin', id: 'klasik' };
  try {
    if (c.type === 'custom') {
      ringAudioEl = new Audio(c.data);
      ringAudioEl.loop = !!loop;
      ringAudioEl.play().catch(() => {
        // Fichye a pa ka jwe : retounen sou ton klasik la
        ringAudioEl = null;
        playToneMelody(RINGTONE_TONES[0], loop);
      });
    } else {
      playToneMelody(ringtoneToneById(c.id), loop);
    }
  } catch {}
}
function stopRingtoneSound() {
  clearTimeout(ringPreviewTimer); ringPreviewTimer = null;
  if (ringAudioEl) {
    try { ringAudioEl.pause(); ringAudioEl.src = ''; } catch {}
    ringAudioEl = null;
  }
  if (ringNodes) {
    clearTimeout(ringNodes.timer);
    for (const osc of ringNodes.oscs || []) { try { osc.stop(); } catch {} }
    try { ringNodes.gain.disconnect(); } catch {}
    ringNodes = null;
  }
}
/* Teste yon ton yon sèl fwa (bouton ▶ nan chwa sonri a) */
function previewRingtone(choice) {
  stopRingtone();
  playRingtoneChoice(choice, false);
  ringPreviewTimer = setTimeout(stopRingtoneSound, 6000);
}
/* phone = kontak k ap rele a (sonri pa li) ; san phone = sonri pa defo a */
function startRingtone(phone) {
  stopRingtone();
  if (state.settings.vibrate && navigator.vibrate) {
    navigator.vibrate([600, 400, 600, 400]);
    vibrateTimer = setInterval(() => navigator.vibrate([600, 400, 600, 400]), 2000);
  }
  if (!state.settings.ringtone) return;
  playRingtoneChoice(getRingtoneChoice(phone || null), true);
}
function stopRingtone() {
  if (vibrateTimer) { clearInterval(vibrateTimer); vibrateTimer = null; }
  if (navigator.vibrate) navigator.vibrate(0);
  stopRingtoneSound();
}

/* ---------------- Apèl vwa / videyo (WebRTC) ---------------- */
const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    // NÒT : pou apèl yo pase sou tout rezo (4G, NAT strik), ajoute
    // yon sèvè TURN isit la pita (pa egzanp coturn oswa yon sèvis TURN).
  ],
};
function contactName(phone) {
  if (!phone) return FALLBACK_NAME;
  if (state.me && samePhone(phone, state.me.phone)) return personName(state.me);
  const pools = [state.contacts, state.conversations, state.groupMembers,
    state.statuses, state.myContacts,
    state.settings && state.settings.syncContacts ? state.phoneMatches : []];
  for (const pool of pools) {
    const found = (pool || []).find((x) => x && samePhone(x.phone, phone));
    if (found && found.name && found.name.trim()) return found.name.trim();
  }
  if (typeof currentProfile !== 'undefined' && currentProfile &&
      samePhone(currentProfile.phone, phone)) return personName(currentProfile);
  return FALLBACK_NAME;
}
async function getLocalStream(video) {
  return navigator.mediaDevices.getUserMedia({ audio: true, video });
}
function newPeerConnection(peerPhone) {
  const pc = new RTCPeerConnection(RTC_CONFIG);
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendSignal(peerPhone, { type: 'ice', candidate: e.candidate.toJSON() });
    }
  };
  pc.ontrack = (e) => {
    $('remote-video').srcObject = e.streams[0];
  };
  pc.onconnectionstatechange = () => {
    if (!state.call || state.call.pc !== pc) return;
    if (pc.connectionState === 'connected') {
      stopRingtone();
      $('call-status').textContent = 'Konekte';
    } else if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) {
      endCall(false);
      toast('Apèl la koupe.');
    }
  };
  return pc;
}
function showCallScreen(peerPhone, status) {
  $('call-peer-name').textContent = contactName(peerPhone);
  $('call-status').textContent = status;
  $('call-screen').classList.remove('hidden');
}
async function startCall(video) {
  const peer = state.currentPeer;
  if (!peer || groupCallBusy()) return;
  let stream;
  try { stream = await getLocalStream(video); }
  catch { return toast(video
    ? 'Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.'
    : 'Mikwo a pa disponib. Bay app la pèmisyon mikwo a.'); }
  const pc = newPeerConnection(peer.phone);
  stream.getTracks().forEach((t) => pc.addTrack(t, stream));
  $('local-video').srcObject = stream;
  $('local-video').classList.toggle('hidden', !video);
  state.call = { peer: peer.phone, pc, stream, video, outgoing: true, iceQueue: [] };
  showCallScreen(peer.phone, 'Ap sone…');
  startRingtone();
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  sendSignal(peer.phone, { type: 'offer', sdp: pc.localDescription, video });
}
async function handleSignal(from, data) {
  if (!data || !data.type) return;
  if (data.type === 'offer') {
    if (isBlockedPhone(from)) { // moun bloke : apèl la pa parèt
      sendSignal(from, { type: 'hangup', reason: 'busy' });
      return;
    }
    if (state.call || groupCall || liveSession) { // deja nan yon apèl/live : refize otomatikman
      sendSignal(from, { type: 'hangup', reason: 'busy' });
      return;
    }
    state.call = {
      peer: from, pc: null, stream: null, video: !!data.video,
      outgoing: false, pendingOffer: data.sdp, iceQueue: [],
    };
    $('incoming-name').textContent = contactName(from);
    $('incoming-type').textContent = data.video ? 'Apèl videyo ap antre…' : 'Apèl vwa ap antre…';
    $('incoming-call').classList.remove('hidden');
    startRingtone(from);
  } else if (data.type === 'answer') {
    if (state.call && state.call.pc) {
      await state.call.pc.setRemoteDescription(data.sdp);
      flushIceQueue();
    }
  } else if (data.type === 'ice') {
    if (state.call && state.call.pc && state.call.pc.remoteDescription) {
      try { await state.call.pc.addIceCandidate(data.candidate); } catch {}
    } else if (state.call) {
      state.call.iceQueue.push(data.candidate);
    }
  } else if (data.type === 'hangup') {
    if (state.call && state.call.peer === from) {
      const wasRinging = !state.call.pc;
      endCall(false);
      toast(wasRinging ? 'Apèl la anile.' : 'Apèl la fini.');
    }
  }
}
async function flushIceQueue() {
  if (!state.call || !state.call.pc) return;
  for (const candidate of state.call.iceQueue) {
    try { await state.call.pc.addIceCandidate(candidate); } catch {}
  }
  state.call.iceQueue = [];
}
$('btn-accept').addEventListener('click', async () => {
  const call = state.call;
  if (!call || call.outgoing) return;
  stopRingtone();
  $('incoming-call').classList.add('hidden');
  let stream;
  try { stream = await getLocalStream(call.video); }
  catch {
    toast('Kamera/mikwo a pa disponib.');
    sendSignal(call.peer, { type: 'hangup', reason: 'no-media' });
    state.call = null;
    return;
  }
  const pc = newPeerConnection(call.peer);
  call.pc = pc; call.stream = stream;
  stream.getTracks().forEach((t) => pc.addTrack(t, stream));
  $('local-video').srcObject = stream;
  $('local-video').classList.toggle('hidden', !call.video);
  showCallScreen(call.peer, 'Ap konekte…');
  await pc.setRemoteDescription(call.pendingOffer);
  await flushIceQueue();
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  sendSignal(call.peer, { type: 'answer', sdp: pc.localDescription });
});
$('btn-decline').addEventListener('click', () => {
  if (state.call) sendSignal(state.call.peer, { type: 'hangup', reason: 'declined' });
  endCall(false);
});
function endCall(notifyPeer = true) {
  stopRingtone();
  $('incoming-call').classList.add('hidden');
  $('call-screen').classList.add('hidden');
  if (state.call) {
    if (notifyPeer) sendSignal(state.call.peer, { type: 'hangup' });
    if (state.call.stream) state.call.stream.getTracks().forEach((t) => t.stop());
    if (state.call.pc) state.call.pc.close();
    state.call = null;
  }
  $('remote-video').srcObject = null;
  $('local-video').srcObject = null;
  $('btn-mute').classList.remove('off');
  $('btn-camera').classList.remove('off');
}
$('btn-hangup').addEventListener('click', () => endCall(true));
$('btn-mute').addEventListener('click', () => {
  if (!state.call || !state.call.stream) return;
  const track = state.call.stream.getAudioTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-mute').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Mikwo a louvri.' : 'Mikwo a koupe.');
  }
});
$('btn-camera').addEventListener('click', () => {
  if (!state.call || !state.call.stream) return;
  const track = state.call.stream.getVideoTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-camera').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Kamera a louvri.' : 'Kamera a koupe.');
  }
});
$('btn-call-voice').addEventListener('click', () =>
  state.currentGroup ? startGroupCall(false) : startCall(false));
$('btn-call-video').addEventListener('click', () =>
  state.currentGroup ? startGroupCall(true) : startCall(true));

/* ---------------- Profil mwen (foto profil) ---------------- */
function renderProfile() {
  setAvatarEl($('profile-avatar'), state.me);
  $('profile-name').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('btn-remove-avatar').classList.toggle('hidden', !(state.me && state.me.avatar));
}
async function saveAvatar(avatar) {
  const data = await api('/profile/avatar', { method: 'POST', body: { avatar } });
  if (state.me) {
    state.me.avatar = data.avatar || null;
    store.set('me', state.me);
  }
  renderProfile();
  renderContacts();
  renderChats();
}
$('btn-change-avatar').addEventListener('click', () => {
  if (!state.token) return toast('Konekte anvan pou w chanje foto profil ou.');
  $('avatar-input').click();
});
$('avatar-input').addEventListener('change', () => {
  const file = $('avatar-input').files[0];
  $('avatar-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    return toast('Chwazi yon foto (imaj) pou foto profil la.');
  }
  // Redwi foto a : kare 256x256 maksimòm, JPEG, anvan n voye l
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    URL.revokeObjectURL(url);
    try {
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const side = Math.min(256, size);
      const canvas = document.createElement('canvas');
      canvas.width = side; canvas.height = side;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img,
        (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2,
        size, size, 0, 0, side, side);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const btn = $('btn-change-avatar');
      btn.disabled = true; btn.textContent = 'Ap anrejistre foto a…';
      await saveAvatar(dataUrl);
      btn.disabled = false; btn.textContent = '📷 Chanje foto profil';
      toast('Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.');
    } catch (e) {
      $('btn-change-avatar').disabled = false;
      $('btn-change-avatar').textContent = '📷 Chanje foto profil';
      toast(e.message);
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-remove-avatar').addEventListener('click', async () => {
  try {
    await saveAvatar(null);
    toast('Foto profil la retire.');
  } catch (e) { toast(e.message); }
});

/* ---------------- Estati (tèks / foto / audio / videyo, 24 èdtan) ---------------- */
async function loadStatuses() {
  const data = await api('/statuses');
  state.statuses = data.statuses || [];
  renderStatuses();
  const othersHave = state.me &&
    state.statuses.some((s) => s.phone !== state.me.phone && !isBlockedPhone(s.phone));
  $('nav-status-dot').classList.toggle('hidden', !othersHave);
}
function openStatusScreen() {
  showScreen('status');
  $('status-loading').classList.remove('hidden');
  loadStatuses()
    .catch((e) => toast(e.message))
    .finally(() => $('status-loading').classList.add('hidden'));
}
$('btn-back-status').addEventListener('click', () => switchTab('diskisyon'));

/* Gwoupe estati yo pa moun : pa m yo anvan, apre sa moun ki gen
   estati ki pi resan an anvan. */
function groupedStatuses() {
  const groups = new Map();
  for (const s of state.statuses) { // sèvè a voye yo nouvo anvan
    if (state.me && s.phone !== state.me.phone && isBlockedPhone(s.phone)) continue;
    if (!groups.has(s.phone)) {
      groups.set(s.phone, {
        phone: s.phone, name: s.name, avatar: s.avatar,
        latest: s.createdAt, items: [],
      });
    }
    groups.get(s.phone).items.push(s);
  }
  const list = [...groups.values()];
  for (const g of list) g.items.sort((a, b) => a.createdAt - b.createdAt);
  list.sort((a, b) => {
    const aMine = state.me && a.phone === state.me.phone;
    const bMine = state.me && b.phone === state.me.phone;
    if (aMine !== bMine) return aMine ? -1 : 1;
    return b.latest - a.latest;
  });
  return list;
}
const STATUS_TYPE_LABEL = { text: '✏️ Tèks', photo: '📷 Foto', audio: '🎤 Audio', video: '🎬 Videyo' };
function renderStatuses() {
  const list = $('status-list');
  list.innerHTML = '';
  const groups = groupedStatuses();
  for (const g of groups) {
    const mine = state.me && g.phone === state.me.phone;
    const types = [...new Set(g.items.map((s) => STATUS_TYPE_LABEL[s.type]))].join(' · ');
    const row = document.createElement('button');
    row.className = 'status-row';
    row.innerHTML =
      '<span class="status-ring"><span class="avatar">' + avatarInner(g) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(mine ? 'Estati mwen' : personName(g)) + '</span>' +
      '<div class="contact-status">' + g.items.length + ' estati · ' +
      escapeHtml(types) + ' · ' + escapeHtml(fmtTimeAgo(g.latest)) + '</div></span>' +
      '<span class="status-entry-arrow">›</span>';
    row.addEventListener('click', () => openStatusViewer(g));
    list.appendChild(row);
  }
  $('status-empty').classList.toggle('hidden', groups.length > 0);
}
async function publishStatus(type, content, btn, btnLabel) {
  if (btn) { btn.disabled = true; btn.textContent = 'Ap pibliye…'; }
  try {
    const mentions = statusMentions.map((m) => m.type === 'user'
      ? { type: 'user', phone: m.phone }
      : { type: 'group', groupId: m.groupId });
    await api('/status', { method: 'POST', body: { type, content, mentions } });
    clearStatusMentions();
    toast('Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.');
    await loadStatuses();
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
  }
}

/* Estati tèks */
function closeStatusText() { clearStatusMentions(); $('status-text-overlay').classList.add('hidden'); }
$('btn-status-text').addEventListener('click', () => {
  clearStatusMentions();
  $('status-text-input').value = '';
  $('status-text-count').textContent = '0 / 500';
  $('status-text-overlay').classList.remove('hidden');
  $('status-text-input').focus();
});
$('status-text-input').addEventListener('input', (e) => {
  $('status-text-count').textContent = e.target.value.length + ' / 500';
});
$('btn-close-status-text').addEventListener('click', closeStatusText);
$('status-text-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-text-overlay')) closeStatusText();
});
$('btn-publish-status-text').addEventListener('click', async () => {
  const text = $('status-text-input').value.trim();
  if (!text) return toast('Ekri yon tèks pou estati a anvan.');
  const ok = await publishStatus('text', text,
    $('btn-publish-status-text'), 'Pibliye estati a');
  if (ok) closeStatusText();
});

/* Estati audio (anrejistre ak mikwo a, menm jan ak mesaj vokal) */
let statusRecorder = null, statusRecChunks = [], statusRecStartedAt = 0;
let statusRecTimer = null, statusAudioData = null;
function resetStatusAudio() {
  clearInterval(statusRecTimer);
  if (statusRecorder && statusRecorder.state !== 'inactive') {
    statusRecorder.onstop = () => {
      statusRecorder.stream.getTracks().forEach((t) => t.stop());
    };
    try { statusRecorder.stop(); } catch {}
  }
  statusRecorder = null;
  statusAudioData = null;
  $('status-rec-bar').classList.add('hidden');
  $('status-audio-preview').classList.add('hidden');
  $('status-audio-preview').removeAttribute('src');
  $('btn-publish-status-audio').classList.add('hidden');
  $('btn-status-rec').classList.remove('hidden');
  $('btn-status-rec').textContent = '🔴 Kòmanse anrejistre';
  $('status-audio-note').textContent =
    'Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.';
}
function closeStatusAudio() {
  resetStatusAudio();
  $('status-audio-overlay').classList.add('hidden');
}
$('btn-status-audio').addEventListener('click', () => {
  clearStatusMentions();
  resetStatusAudio();
  $('status-audio-overlay').classList.remove('hidden');
});
$('btn-close-status-audio').addEventListener('click', closeStatusAudio);
$('btn-cancel-status-audio').addEventListener('click', closeStatusAudio);
$('status-audio-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-audio-overlay')) closeStatusAudio();
});
$('btn-status-rec').addEventListener('click', async () => {
  if (statusRecorder) { // ap anrejistre : sispann
    clearInterval(statusRecTimer);
    $('status-rec-bar').classList.add('hidden');
    const rec = statusRecorder; statusRecorder = null;
    rec.onstop = () => {
      rec.stream.getTracks().forEach((t) => t.stop());
      if (!statusRecChunks.length) {
        resetStatusAudio();
        return toast('Anrejistreman an vid. Eseye ankò.');
      }
      const blob = new Blob(statusRecChunks, { type: rec.mimeType || 'audio/webm' });
      if (blob.size > 2 * 1024 * 1024) {
        resetStatusAudio();
        return toast('Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.');
      }
      const reader = new FileReader();
      reader.onload = () => {
        statusAudioData = reader.result;
        const preview = $('status-audio-preview');
        preview.src = statusAudioData;
        preview.classList.remove('hidden');
        $('btn-status-rec').classList.add('hidden');
        $('btn-publish-status-audio').classList.remove('hidden');
        $('status-audio-note').textContent =
          'Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.';
      };
      reader.readAsDataURL(blob);
    };
    rec.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    statusRecChunks = [];
    statusRecorder = new MediaRecorder(stream);
    statusRecorder.ondataavailable = (e) => {
      if (e.data.size) statusRecChunks.push(e.data);
    };
    statusRecorder.start();
    statusRecStartedAt = Date.now();
    $('status-rec-bar').classList.remove('hidden');
    $('btn-status-rec').textContent = '⏹️ Sispann anrejistreman an';
    statusRecTimer = setInterval(() => {
      const s = Math.floor((Date.now() - statusRecStartedAt) / 1000);
      $('status-rec-time').textContent =
        Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      if (s >= 120) $('btn-status-rec').click(); // 2 minit maksimòm
    }, 250);
  } catch {
    $('status-audio-note').textContent =
      'Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.';
    toast('Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
});
$('btn-publish-status-audio').addEventListener('click', async () => {
  if (!statusAudioData) return toast('Anrejistre vwa w anvan.');
  const ok = await publishStatus('audio', statusAudioData,
    $('btn-publish-status-audio'), 'Pibliye estati a');
  if (ok) closeStatusAudio();
});

/* Estati foto (chwazi nan galri a, redwi a 1080px maksimòm) */
let statusPhotoData = null;
function closeStatusPhoto() {
  clearStatusMentions();
  statusPhotoData = null;
  $('status-photo-preview').removeAttribute('src');
  $('status-photo-overlay').classList.add('hidden');
}
$('btn-status-photo').addEventListener('click', () => {
  $('status-photo-input').click();
});
$('status-photo-input').addEventListener('change', () => {
  const file = $('status-photo-input').files[0];
  $('status-photo-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    return toast('Chwazi yon foto (imaj) nan galri a.');
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    clearStatusMentions();
    statusPhotoData = canvas.toDataURL('image/jpeg', 0.85);
    $('status-photo-preview').src = statusPhotoData;
    $('status-photo-overlay').classList.remove('hidden');
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-close-status-photo').addEventListener('click', closeStatusPhoto);
$('btn-cancel-status-photo').addEventListener('click', closeStatusPhoto);
$('status-photo-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-photo-overlay')) closeStatusPhoto();
});
$('btn-publish-status-photo').addEventListener('click', async () => {
  if (!statusPhotoData) return toast('Chwazi yon foto anvan.');
  const ok = await publishStatus('photo', statusPhotoData,
    $('btn-publish-status-photo'), 'Pibliye estati a');
  if (ok) closeStatusPhoto();
});

/* Estati videyo (chwazi nan galri a) */
let statusVideoFile = null;
function closeStatusVideo() {
  clearStatusMentions();
  statusVideoFile = null;
  const preview = $('status-video-preview');
  preview.pause();
  preview.removeAttribute('src');
  $('status-video-overlay').classList.add('hidden');
}
$('btn-status-video').addEventListener('click', () => {
  $('status-video-input').click();
});
$('status-video-input').addEventListener('change', () => {
  const file = $('status-video-input').files[0];
  $('status-video-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('video/')) {
    return toast('Chwazi yon fichye videyo nan galri a.');
  }
  if (file.size > 8 * 1024 * 1024) {
    return toast('Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.');
  }
  clearStatusMentions();
  statusVideoFile = file;
  $('status-video-preview').src = URL.createObjectURL(file);
  $('status-video-overlay').classList.remove('hidden');
});
$('btn-close-status-video').addEventListener('click', closeStatusVideo);
$('btn-cancel-status-video').addEventListener('click', closeStatusVideo);
$('status-video-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-video-overlay')) closeStatusVideo();
});
$('btn-publish-status-video').addEventListener('click', () => {
  if (!statusVideoFile) return toast('Chwazi yon videyo anvan.');
  const reader = new FileReader();
  reader.onload = async () => {
    const ok = await publishStatus('video', reader.result,
      $('btn-publish-status-video'), 'Pibliye estati a');
    if (ok) closeStatusVideo();
  };
  reader.onerror = () => toast('Videyo a pa ka li. Chwazi yon lòt videyo.');
  reader.readAsDataURL(statusVideoFile);
});

/* Gade estati yon moun */
let viewerGroup = null, viewerIndex = 0;
function openStatusViewer(group) {
  viewerGroup = group;
  viewerIndex = 0;
  renderStatusViewer();
  $('status-viewer').classList.remove('hidden');
}
function closeStatusViewer() {
  $('viewer-content').innerHTML = ''; // sispann audio/videyo a
  $('status-viewer').classList.add('hidden');
  viewerGroup = null;
}
function renderStatusViewer() {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  const mine = state.me && s.phone === state.me.phone;
  setAvatarEl($('viewer-avatar'), viewerGroup);
  $('viewer-name').textContent = mine ? 'Estati mwen' : personName(s);
  $('viewer-time').textContent =
    STATUS_TYPE_LABEL[s.type] + ' · ' + fmtTimeAgo(s.createdAt);
  $('viewer-count').textContent =
    (viewerIndex + 1) + ' / ' + viewerGroup.items.length;
  $('btn-viewer-delete').classList.toggle('hidden', !mine);
  $('btn-viewer-reshare').classList.toggle('hidden', mine);
  $('viewer-reshared').classList.toggle('hidden', !s.resharedFromName);
  $('viewer-reshared-name').textContent = s.resharedFromName || '';
  renderViewerMentions(s);
  $('btn-viewer-prev').disabled = viewerIndex === 0;
  $('btn-viewer-next').disabled = viewerIndex >= viewerGroup.items.length - 1;
  const box = $('viewer-content');
  box.innerHTML = '';
  if (s.type === 'text') {
    const card = document.createElement('div');
    card.className = 'status-text-card';
    card.textContent = s.content;
    box.appendChild(card);
  } else if (s.type === 'photo') {
    const img = document.createElement('img');
    img.alt = 'Foto estati a';
    img.src = s.content;
    box.appendChild(img);
  } else if (s.type === 'audio') {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = s.content;
    box.appendChild(audio);
  } else {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.src = s.content;
    box.appendChild(video);
  }
  updateStatusViewerExtras(s, mine);
}
$('btn-viewer-close').addEventListener('click', closeStatusViewer);
$('btn-viewer-prev').addEventListener('click', () => {
  if (viewerIndex > 0) { viewerIndex--; renderStatusViewer(); }
});
$('btn-viewer-next').addEventListener('click', () => {
  if (viewerGroup && viewerIndex < viewerGroup.items.length - 1) {
    viewerIndex++; renderStatusViewer();
  }
});
$('btn-viewer-delete').addEventListener('click', async () => {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  try {
    await api('/status/' + s.id, { method: 'DELETE' });
    toast('Estati a efase.');
    await loadStatuses();
    const fresh = groupedStatuses().find((g) => g.phone === s.phone);
    if (!fresh) return closeStatusViewer();
    viewerGroup = fresh;
    viewerIndex = Math.min(viewerIndex, fresh.items.length - 1);
    renderStatusViewer();
  } catch (e) { toast(e.message); }
});

/* ---------------- Anviwònman ---------------- */
let settingsReturnTo = 'contacts';
function openSettings(returnTo) {
  settingsReturnTo = returnTo || (state.token ? 'contacts' : 'auth');
  $('settings-me').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('set-sync-contacts').checked = state.settings.syncContacts;
  $('sync-status').textContent = state.settings.syncContacts
    ? state.phoneMatches.length + ' kontak telefòn ou sou NEVIATALK.'
    : '';
  $('set-ringtone').checked = state.settings.ringtone;
  $('set-vibrate').checked = state.settings.vibrate;
  $('set-server-url').value = store.get('serverUrl', '') || DEFAULT_SERVER_URL;
  renderProfile();
  updateWallpaperSettingsLabel();
  updateSettings170();
  updateAppearanceUI();
  updateBlockedSettingsLabel();
  if (state.token) { loadBlocks().catch(() => {}); loadStatusPrivacy().catch(() => {}); }
  showScreen('settings');
  if (state.token) {
    api('/settings')
      .then((d) => {
        $('set-autodelete').checked = d.autoDelete24h;
        if (state.me && 'avatar' in d) {
          state.me.avatar = d.avatar || null;
          store.set('me', state.me);
          renderProfile();
        }
      })
      .catch(() => {});
  }
  checkUpdate(false);   // an silans : ranpli seksyon Aktalizasyon an sèlman
}
$('btn-back-settings').addEventListener('click', () => showScreen(settingsReturnTo));

$('set-autodelete').addEventListener('change', async (e) => {
  if (!state.token) { e.target.checked = false; return toast('Konekte anvan.'); }
  try {
    await api('/settings', {
      method: 'POST', body: { autoDelete24h: e.target.checked },
    });
    toast(e.target.checked
      ? 'Aktive : mesaj yo ap efase apre 24 èdtan.'
      : 'Dezaktive : mesaj yo ap rete.');
  } catch (err) {
    e.target.checked = !e.target.checked;
    toast(err.message);
  }
});
$('set-sync-contacts').addEventListener('change', async (e) => {
  if (!e.target.checked) {
    state.settings.syncContacts = false;
    store.set('syncContacts', false);
    $('sync-status').textContent = '';
    renderContacts();
    toast('Sinkronizasyon kontak la dezaktive.');
    return;
  }
  e.target.disabled = true;
  const ok = await syncPhoneContacts();
  e.target.disabled = false;
  state.settings.syncContacts = ok;
  store.set('syncContacts', ok);
  e.target.checked = ok;
  renderContacts();
});
$('set-ringtone').addEventListener('change', (e) => {
  state.settings.ringtone = e.target.checked;
  store.set('ringtone', e.target.checked);
});
$('set-vibrate').addEventListener('change', (e) => {
  state.settings.vibrate = e.target.checked;
  store.set('vibrate', e.target.checked);
});
let testRingTimer = null;
$('btn-test-ringtone').addEventListener('click', () => {
  if (ringNodes || vibrateTimer || ringAudioEl) {
    stopRingtone();
    clearTimeout(testRingTimer);
    $('btn-test-ringtone').textContent = 'Teste son an';
    return;
  }
  startRingtone();
  $('btn-test-ringtone').textContent = 'Sispann tès la';
  testRingTimer = setTimeout(() => {
    stopRingtone();
    $('btn-test-ringtone').textContent = 'Teste son an';
  }, 4500);
});
$('btn-save-server').addEventListener('click', () => {
  const url = $('set-server-url').value.trim().replace(/\/+$/, '');
  if (!/^https?:\/\/.+/.test(url)) {
    return toast('Adrès la dwe kòmanse ak https://');
  }
  store.set('serverUrl', url);
  toast('Adrès sèvè a anrejistre. App la ap rekòmanse…');
  setTimeout(() => location.reload(), 900);
});
$('btn-logout').addEventListener('click', () => {
  endCall(false);
  endGroupCall(false);
  endLiveSession(false);
  relockChats();
  if (state.ws) { state.ws.onclose = null; state.ws.close(); }
  state.token = null; state.me = null; state.contacts = []; state.currentPeer = null;
  blockedList = []; statusPrivacy = { mode: 'all', phones: [] }; clearStatusMentions();
  state.statuses = []; state.conversations = [];
  state.groups = []; state.channels = []; state.currentGroup = null; state.currentChannel = null;
  sessionExpiryHandled = false;
  store.del('token'); store.del('me'); store.del('lastActiveAt');
  showScreen('auth');
  toast('Ou dekonekte.');
});

/* Aktalizasyon : konpare vèsyon app la ak /app-info sou sèvè a.
   Lè gen yon nouvo vèsyon, itilizatè a telechaje nouvo APK a epi
   li enstale l sou ansyen an : kont li ak done li rete. */
function compareVersions(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}
function apkDownloadUrl(version) {
  return 'https://github.com/noelerick7/whatching-app/releases/download/v' +
    version + '/Whatching.apk';
}
let latestVersion = null;
let updateAvailable = false;
let lastUpdateCheckAt = 0;
function openUpdateDownload() {
  const url = apkDownloadUrl(latestVersion || APP_VERSION);
  toast('Telechajman nouvo vèsyon an ap kòmanse…');
  // _system : louvri nan navigatè telefòn nan pou telechajman an fèt
  const win = window.open(url, '_system');
  if (!win) location.href = url;
}
/* Aktalizasyon MANYÈL (1.6.1) : pa gen dyalòg ni banyè ki parèt pandan
   moun nan ap chat. Verifikasyon an fèt an silans, epi sèl siy la se
   yon ti pwen wouj sou meni ⋮ la ak sou « Anviwònman », plis yon ti
   nòt + gwo bouton an nan Anviwònman → Aktalizasyon. Se itilizatè a
   ki deside kilè l mete ajou ; ansyen vèsyon an kontinye mache. */
function renderUpdateUI() {
  const show = updateAvailable && !!latestVersion;
  $('btn-settings-update').classList.toggle('hidden', !show);
  $('settings-update-help').classList.toggle('hidden', !show);
  $('settings-update-note').classList.toggle('hidden', !show);
  $('overflow-update-dot').classList.toggle('hidden', !show);
  $('menu-settings-update-dot').classList.toggle('hidden', !show);
  if (show) {
    $('settings-update-note').textContent =
      '🆕 Nouvo vèsyon ' + latestVersion + ' disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.';
    $('btn-settings-update').textContent =
      '⬇️ Mete ajou kounye a (vèsyon ' + latestVersion + ')';
  }
}
$('btn-settings-update').addEventListener('click', openUpdateDownload);
async function checkUpdate(manual) {
  // Limit rezo a : maksimòm 1 verifikasyon chak 5 minit (sof manyèl).
  // Verifikasyon an silans : li pa janm montre dyalòg ni banyè.
  if (!manual && Date.now() - lastUpdateCheckAt < 5 * 60 * 1000) {
    renderUpdateUI();
    return null;
  }
  lastUpdateCheckAt = Date.now();
  const info = $('update-info');
  const list = $('update-changelog');
  if (manual) { info.textContent = 'Ap verifye…'; list.innerHTML = ''; }
  try {
    const data = await api('/app-info');
    const newer = compareVersions(APP_VERSION, data.version) < 0;
    updateAvailable = newer;
    if (newer) latestVersion = data.version;
    renderUpdateUI();
    info.innerHTML = 'Vèsyon ou genyen an : <strong>' + APP_VERSION + '</strong>' +
      '<br>Dènye vèsyon an : <strong>' + escapeHtml(data.version) + '</strong>' +
      ' · Dènye modifikasyon : ' + escapeHtml(data.updatedAt) +
      (newer
        ? '<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.'
        : '<br>Ou gen dènye vèsyon an ✅');
    list.innerHTML = '';
    for (const line of data.changelog || []) {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    }
    if (manual && newer) toast('Nouvo vèsyon ' + data.version + ' disponib — peze bouton vèt la lè w pare.');
    else if (manual && !newer) toast('Ou gen dènye vèsyon an (' + APP_VERSION + ') ✅');
    return data;
  } catch (e) {
    if (manual) {
      info.textContent = 'Pa ka verifye aktyalizasyon an : ' + e.message;
      toast('Pa ka verifye aktyalizasyon an : ' + e.message);
    }
    return null;
  }
}
$('btn-check-update').addEventListener('click', () => checkUpdate(true));
/* Verifye ankò lè app la retounen devan (limite 5 minit nan checkUpdate) */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.token) checkUpdate(false);
});

/* ---------------- Demaraj ---------------- */
async function enterApp() {
  sessionExpiryHandled = false;
  touchActivity();
  $('me-label').textContent = personName(state.me);
  showScreen('contacts');
  connectWs();
  try { await loadContacts(); }
  catch (e) { if (e.status !== 401) toast(e.message); }
  loadConversations().catch(() => {});
  loadChannels().catch(() => {});
  loadBlocks().catch(() => {});
  loadStatusPrivacy().catch(() => {});
  loadStatuses().catch(() => {}); // pou pwen vèt Estati a
  // Senkronize foto profil mwen an ak sa sèvè a genyen an
  api('/settings').then((d) => {
    if (state.me && 'avatar' in d) {
      state.me.avatar = d.avatar || null;
      store.set('me', state.me);
    }
  }).catch(() => {});
  if (state.settings.syncContacts) syncPhoneContacts({ silent: true });
  checkUpdate(false);   // verifye nouvo vèsyon an san bloke app la
}
(async function boot() {
  if (state.token && state.me) {
    const lastActiveAt = store.get('lastActiveAt', null);
    if (lastActiveAt && Date.now() - lastActiveAt > INACTIVITY_MS) {
      state.token = null; state.me = null;
      store.del('token'); store.del('me'); store.del('lastActiveAt');
      showScreen('auth');
      const text = 'Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.';
      authError(text); toast(text);
      return;
    }
    if (!lastActiveAt) touchActivity(); // ansyen vèsyon : kontè a kòmanse kounye a
    // Verifye token an toujou valab anvan n antre
    try {
      await api('/contacts');
      await enterApp();
      return;
    } catch (e) {
      // 401 : sessionExpired() deja montre mesaj la epi retounen enskri
      if (e.status !== 401) {
        state.token = null; state.me = null;
        store.del('token'); store.del('me');
      }
      return;
    }
  }
  showScreen('auth');
})();

/* ============================================================
   1.6.0 : GWOUP, CHÈN, TRANSFERE, EMOJI, FOND EKRAN, TELECHAJE
   ============================================================ */

/* Avatar gwoup/chèn : foto si genyen, sinon emoji a (👥 / 📢) */
function entityAvatarInner(entity, fallbackEmoji) {
  if (entity && entity.avatar) {
    return '<img alt="" src="' + entity.avatar + '">';
  }
  return escapeHtml(fallbackEmoji);
}

/* ---------------- Telechaje medya ---------------- */
function extFromDataUrl(dataUrl, fallback) {
  const m = /^data:([^;,]+)/.exec(dataUrl || '');
  if (!m) return fallback;
  const map = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
    'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm',
    'video/quicktime': 'mov', 'audio/webm': 'webm', 'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/wav': 'wav',
    'application/pdf': 'pdf',
  };
  return map[m[1]] || fallback;
}
function downloadData(dataUrl, filename) {
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Telechajman an kòmanse ⬇️ ' + filename);
  } catch {
    window.open(dataUrl, '_blank');
  }
}
/* Dokiman : body a se JSON { name, data } (fòma ki deja egziste a) */
function parseDocument(body) {
  let name = 'Dokiman', data = body;
  try {
    const parsed = JSON.parse(body);
    if (parsed && parsed.data) { name = parsed.name || name; data = parsed.data; }
  } catch {}
  return { name, data };
}
function downloadMessage(m) {
  if (!m) return;
  if (m.type === 'image' || m.type === 'photo') {
    downloadData(m.body, 'neviatalk-foto.' + extFromDataUrl(m.body, 'jpg'));
  } else if (m.type === 'voice' || m.type === 'audio') {
    downloadData(m.body, 'neviatalk-vwa.' + extFromDataUrl(m.body, 'webm'));
  } else if (m.type === 'video') {
    downloadData(m.body, 'neviatalk-videyo.' + extFromDataUrl(m.body, 'mp4'));
  } else if (m.type === 'document') {
    const doc = parseDocument(m.body);
    downloadData(doc.data, doc.name);
  }
}
function downloadStatusMedia(s) {
  if (!s) return;
  if (s.type === 'photo') {
    downloadData(s.content, 'neviatalk-estati-foto.' + extFromDataUrl(s.content, 'jpg'));
  } else if (s.type === 'audio') {
    downloadData(s.content, 'neviatalk-estati-audio.' + extFromDataUrl(s.content, 'webm'));
  } else if (s.type === 'video') {
    downloadData(s.content, 'neviatalk-estati-videyo.' + extFromDataUrl(s.content, 'mp4'));
  }
}
function downloadChannelPost(post) {
  if (!post) return;
  if (post.type === 'photo') {
    downloadData(post.content, 'neviatalk-chen-foto.' + extFromDataUrl(post.content, 'jpg'));
  } else if (post.type === 'video') {
    downloadData(post.content, 'neviatalk-chen-videyo.' + extFromDataUrl(post.content, 'mp4'));
  } else if (post.type === 'audio') {
    downloadData(post.content, 'neviatalk-chen-audio.' + extFromDataUrl(post.content, 'webm'));
  }
}

/* ---------------- Long-press (peze long) sou mesaj ----------------
   Pa dwe anpeche scroll la ni tape sou medya yo : nou anile si
   dwèt la bouje, epi apre long-press la nou bloke klik ki swiv la. */
function attachLongPress(el, handler) {
  let timer = null, startX = 0, startY = 0, fired = false;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  el.addEventListener('pointerdown', (e) => {
    fired = false;
    startX = e.clientX; startY = e.clientY;
    cancel();
    timer = setTimeout(() => {
      timer = null;
      fired = true;
      if (navigator.vibrate) navigator.vibrate(30);
      handler();
    }, 550);
  });
  el.addEventListener('pointermove', (e) => {
    if (Math.abs(e.clientX - startX) > 12 || Math.abs(e.clientY - startY) > 12) cancel();
  });
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('click', (e) => {
    if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; }
  }, true);
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    handler();
  });
}

/* ---------------- Meni mesaj : Kopye / Seleksyone / Transfere /
   Telechaje / Efase ---------------- */
let menuMessage = null; // { message, groupId|null }
function openMessageMenu(message) {
  menuMessage = {
    message,
    groupId: state.currentGroup ? state.currentGroup.id : null,
  };
  const isText = message.type === 'text';
  const mine = state.me && message.from === state.me.phone;
  const onServer = message.id && !String(message.id).startsWith('tmp-');
  const canEdit = mine && isText && onServer;
  const editExpired = canEdit && !messageEditable(message);
  $('msg-menu-edit').classList.toggle('hidden', !canEdit);
  $('msg-menu-edit').disabled = editExpired;
  $('msg-menu-edit-note').classList.toggle('hidden', !canEdit);
  $('msg-menu-edit-note').textContent = editExpired
    ? '15 minit yo pase : ou pa ka modifye mesaj sa a ankò.'
    : 'Ou ka modifye yon mesaj pandan 15 minit apre w voye l.';
  $('msg-menu-copy').classList.toggle('hidden', !isText);
  $('msg-menu-select').classList.toggle('hidden', !isText);
  $('msg-menu-download').classList.toggle('hidden', isText);
  $('msg-menu-delete').classList.toggle('hidden', !(mine && onServer));
  $('msg-menu-overlay').classList.remove('hidden');
}
function closeMessageMenu() { $('msg-menu-overlay').classList.add('hidden'); }
$('btn-close-msg-menu').addEventListener('click', closeMessageMenu);
$('msg-menu-overlay').addEventListener('click', (e) => {
  if (e.target === $('msg-menu-overlay')) closeMessageMenu();
});
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Kopye');
    return;
  } catch {}
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('Kopye'); }
  catch { toast('Pa ka kopye tèks la.'); }
  ta.remove();
}
$('msg-menu-copy').addEventListener('click', () => {
  if (menuMessage) copyText(menuMessage.message.body || '');
  closeMessageMenu();
});
$('msg-menu-select').addEventListener('click', () => {
  if (!menuMessage) return;
  $('select-text-content').textContent = menuMessage.message.body || '';
  closeMessageMenu();
  $('select-text-overlay').classList.remove('hidden');
});
$('btn-close-select-text').addEventListener('click', () =>
  $('select-text-overlay').classList.add('hidden'));
$('select-text-overlay').addEventListener('click', (e) => {
  if (e.target === $('select-text-overlay')) $('select-text-overlay').classList.add('hidden');
});
$('btn-select-text-copy').addEventListener('click', () =>
  copyText($('select-text-content').textContent));
$('msg-menu-download').addEventListener('click', () => {
  if (menuMessage) downloadMessage(menuMessage.message);
  closeMessageMenu();
});
$('msg-menu-forward').addEventListener('click', () => {
  const m = menuMessage && menuMessage.message;
  closeMessageMenu();
  if (m) openForward(m);
});
$('msg-menu-delete').addEventListener('click', async () => {
  if (!menuMessage) return;
  const { message, groupId } = menuMessage;
  closeMessageMenu();
  if (!confirm(trText('Ou sèten ou vle efase mesaj sa a ?'))) return;
  try {
    if (groupId) {
      await api('/groups/' + encodeURIComponent(groupId) +
        '/messages/' + encodeURIComponent(message.id), { method: 'DELETE' });
    } else {
      await api('/messages/' + encodeURIComponent(message.id), { method: 'DELETE' });
    }
    state.messages = state.messages.filter((x) => String(x.id) !== String(message.id));
    renderMessages();
    loadConversations().catch(() => {});
    loadGroups().catch(() => {});
    toast('Mesaj la efase.');
  } catch (e) { toast(e.message); }
});

/* ---------------- Transfere (maksimòm 10) ---------------- */
let forwardMessage = null;
const forwardSelected = new Set(); // 'c:<phone>' oswa 'g:<id>'
function openForward(message) {
  forwardMessage = message;
  forwardSelected.clear();
  $('forward-search').value = '';
  renderForwardList();
  $('forward-overlay').classList.remove('hidden');
  loadGroups().then(renderForwardList).catch(() => {});
}
function closeForward() { $('forward-overlay').classList.add('hidden'); }
$('btn-close-forward').addEventListener('click', closeForward);
$('forward-overlay').addEventListener('click', (e) => {
  if (e.target === $('forward-overlay')) closeForward();
});
$('forward-search').addEventListener('input', renderForwardList);
function renderForwardList() {
  const q = $('forward-search').value;
  const list = $('forward-list');
  list.innerHTML = '';
  let shown = 0;
  const addRow = (key, avatarHtml, name, sub) => {
    shown++;
    const row = document.createElement('button');
    row.className = 'pick-row' + (forwardSelected.has(key) ? ' selected' : '');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarHtml + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(name) +
      '</span><div class="contact-status">' + escapeHtml(sub) + '</div></span>' +
      '<span class="pick-check">' + (forwardSelected.has(key) ? '✓' : '') + '</span>';
    row.addEventListener('click', () => {
      if (forwardSelected.has(key)) {
        forwardSelected.delete(key);
      } else if (forwardSelected.size >= 10) {
        toast('Ou ka transfere bay 10 moun maksimòm');
        return;
      } else {
        forwardSelected.add(key);
      }
      renderForwardList();
    });
    list.appendChild(row);
  };
  for (const g of state.groups || []) {
    if (q && !(g.name || '').toLowerCase().includes(q.trim().toLowerCase())) continue;
    addRow('g:' + g.id, entityAvatarInner(g, '👥'), g.name, '👥 Gwoup · ' + (g.memberCount || 0) + ' manm');
  }
  for (const c of state.contacts) {
    if (!matchesQuery(c, q) || isBlockedPhone(c.phone)) continue;
    addRow('c:' + c.phone, avatarInner(c), personName(c), c.online ? 'An liy' : fmtLastSeen(c.lastSeen));
  }
  $('forward-empty').classList.toggle('hidden', shown > 0);
  $('forward-count').textContent = forwardSelected.size + ' chwazi / 10';
  $('btn-forward-send').textContent = forwardSelected.size
    ? 'Transfere bay ' + forwardSelected.size : 'Transfere';
}
$('btn-forward-send').addEventListener('click', async () => {
  if (!forwardMessage) return;
  if (!forwardSelected.size) return toast('Chwazi omwen yon moun oswa yon gwoup.');
  const btn = $('btn-forward-send');
  btn.disabled = true; btn.textContent = 'Ap transfere…';
  let ok = 0, failed = 0;
  for (const key of forwardSelected) {
    try {
      if (key.startsWith('g:')) {
        await api('/groups/' + encodeURIComponent(key.slice(2)) + '/messages', {
          method: 'POST',
          body: { type: forwardMessage.type, body: forwardMessage.body },
        });
      } else {
        await api('/messages', {
          method: 'POST',
          body: { to: key.slice(2), type: forwardMessage.type, body: forwardMessage.body },
        });
      }
      ok++;
    } catch { failed++; }
  }
  btn.disabled = false;
  closeForward();
  loadConversations().catch(() => {});
  loadGroups().catch(() => {});
  if (ok && !failed) toast('Mesaj la transfere bay ' + ok + ' moun/gwoup ✅');
  else if (ok) toast('Mesaj la transfere bay ' + ok + ', men ' + failed + ' pa pase.');
  else toast('Transfè a pa mache. Eseye ankò.');
});

/* ---------------- Emoji (panèl, san bibliyotèk ekstèn) ---------------- */
const EMOJI_CATEGORIES = [
  { label: '😀 Figi', emojis: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👹 👺 🤡 💩 👻 💀 ☠️ 👽 👾 🤖 🎃 😺 😸 😹 😻 😼 😽 🙀 😿 😾' },
  { label: '👋 Moun', emojis: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🦷 🦴 👀 👁️ 👅 👄 💋 🩸 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵️ 💂 🥷 👷 🤴 👸 👳 👲 🧕 🤵 👰 🤰 🤱 👼 🎅 🤶 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟 💆 💇 🚶 🧍 🧎 🏃 💃 🕺 🧖 🧗 🤺 🏇 ⛷️ 🏂 🏌️ 🏄 🚣 🏊 ⛹️ 🏋️ 🚴 🚵 🤸 🤼 🤽 🤾 🤹 🧘 🛀 🛌 👭 👫 👬 💏 💑 👪' },
  { label: '🐶 Bèt/Nati', emojis: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🪰 🪲 🪳 🦟 🦗 🕷️ 🕸️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐕‍🦺 🐈 🐈‍⬛ 🪶 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🍄 🐚 🪨 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌪️ 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 ☔ ☂️ 🌊 🌫️' },
  { label: '🍔 Manje', emojis: '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🦴 🌭 🍔 🍟 🍕 🫓 🥪 🥙 🧆 🌮 🌯 🫔 🥗 🥘 🫕 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 🫖 ☕ 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊 🥄 🍴 🍽️ 🥣 🥡 🥢 🧂' },
  { label: '⚽ Aktivite', emojis: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🪂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩' },
  { label: '🚗 Vwayaj', emojis: '🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🦽 🦼 🛴 🚲 🛵 🏍️ 🛺 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🪝 ⛽ 🚧 🚦 🚥 🗺️ 🗿 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🛕 🕋 🌁 🌃 🏙️ 🌄 🌅 🌆 🌇 🌉 ♨️ 🎑 🏞️ 🌅 🌠 🎇 🎆 🌇 🌆 🏙️ 🌃 🌌 🌉 🌁' },
  { label: '💡 Objè', emojis: '⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🖲️ 🕹️ 🗜️ 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯️ 🪔 🧯 🛢️ 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🪤 🧱 ⛓️ 🧲 🔫 💣 🧨 🪓 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳️ 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡️ 🧹 🪠 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪥 🪒 🧽 🪣 🧴 🛎️ 🔑 🗝️ 🚪 🪑 🛋️ 🛏️ 🛌 🧸 🪆 🖼️ 🪞 🪟 🛍️ 🛒 🎁 🎈 🎏 🎀 🪄 🪅 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷️ 🪧 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 🗒️ 🗓️ 📆 📅 🗑️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 🗂️ 🗞️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇️ 📐 📏 🧮 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓' },
  { label: '❤️ Senbòl', emojis: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☸️ ✡️ 🔯 🕎 ☯️ ☦️ 🛐 ⛎ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ 🉑 ☢️ ☣️ 📴 📳 🈶 🈚 🈸 🈺 🈷️ ✴️ 🆚 💮 🉐 ㊙️ ㊗️ 🈴 🈵 🈹 🈲 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 🈯 💹 ❇️ ✳️ ❎ 🌐 💠 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🈳 🈂️ 🛂 🛃 🛄 🛅 🚹 🚺 🚼 ⚧️ 🚻 🚮 🎦 📶 🈁 🔣 ℹ️ 🔤 🔡 🔢 🔠 🆗 🆙 🆒 🆕 🆓 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔠 🔡 🔢 🔣 🎵 🎶 ➕ ➖ ➗ ✖️ ♾️ 💲 💱 ™️ ©️ ®️ 〰️ ➰ ➿ 🔚 🔙 🔛 🔝 🔜 ✔️ ☑️ 🔘 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🔺 🔻 🔸 🔹 🔶 🔷 🔳 🔲 ▪️ ▫️ ◾ ◽ ◼️ ◻️ 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ 🟫 🔈 🔇 🔉 🔊 🔔 🔕 📣 📢 💬 💭 🗯️ ♠️ ♣️ ♥️ ♦️ 🃏 🎴 🀄 🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛' },
];
let emojiTarget = null;
let emojiCategoryIndex = 0;
function renderEmojiPanel() {
  const cats = $('emoji-cats');
  cats.innerHTML = '';
  EMOJI_CATEGORIES.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className = 'emoji-cat-btn' + (i === emojiCategoryIndex ? ' active' : '');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      emojiCategoryIndex = i;
      renderEmojiPanel();
    });
    cats.appendChild(btn);
  });
  const grid = $('emoji-grid');
  grid.innerHTML = '';
  for (const emoji of EMOJI_CATEGORIES[emojiCategoryIndex].emojis.split(' ')) {
    if (!emoji) continue;
    const btn = document.createElement('button');
    btn.className = 'emoji-btn';
    btn.textContent = emoji;
    btn.setAttribute('aria-label', 'Emoji ' + emoji);
    btn.addEventListener('click', () => insertEmoji(emoji));
    grid.appendChild(btn);
  }
}
function insertEmoji(emoji) {
  const el = emojiTarget;
  if (!el) return;
  const start = el.selectionStart == null ? el.value.length : el.selectionStart;
  const end = el.selectionEnd == null ? el.value.length : el.selectionEnd;
  el.value = el.value.slice(0, start) + emoji + el.value.slice(end);
  const pos = start + emoji.length;
  el.focus();
  try { el.setSelectionRange(pos, pos); } catch {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function toggleEmojiPanel(target) {
  const panel = $('emoji-panel');
  if (!panel.classList.contains('hidden') && emojiTarget === target) {
    closeEmojiPanel();
    return;
  }
  emojiTarget = target;
  renderEmojiPanel();
  panel.classList.remove('hidden');
}
function closeEmojiPanel() {
  const panel = $('emoji-panel');
  if (panel) panel.classList.add('hidden');
}
$('btn-emoji').addEventListener('click', () => toggleEmojiPanel(composer));
$('btn-channel-emoji').addEventListener('click', () =>
  toggleEmojiPanel($('channel-composer-text')));
$('btn-status-emoji').addEventListener('click', () =>
  toggleEmojiPanel($('status-text-input')));
$('btn-close-emoji').addEventListener('click', closeEmojiPanel);

/* ---------------- Fond ekran (wallpaper) ----------------
   Global : whatching_wallpaper. Pa konvèsasyon :
   whatching_wallpaper_<nimewo oswa groupId>. */
const WALLPAPER_PRESETS = [
  { id: 'defou', name: 'Pa defo', css: '' },
  { id: 'nwit', name: 'Nwit', css: 'linear-gradient(160deg,#0b141a,#102a33)' },
  { id: 'ble', name: 'Ble fonse', css: 'linear-gradient(160deg,#0a1f44,#123a6d)' },
  { id: 'vet', name: 'Vèt fonse', css: 'linear-gradient(160deg,#06281a,#0b4d33)' },
  { id: 'vyolet', name: 'Vyolèt', css: 'linear-gradient(160deg,#1d1033,#3b1d5e)' },
  { id: 'wouj', name: 'Wouj fonse', css: 'linear-gradient(160deg,#2b0f14,#571c26)' },
  { id: 'solèy', name: 'Solèy kouche', css: 'linear-gradient(160deg,#2b1608,#7a3b12 55%,#123a4d)' },
  { id: 'pwason', name: 'Pwason', css: 'repeating-linear-gradient(45deg,#0d2229 0 18px,#0b1a20 18px 36px)' },
  { id: 'pwen', name: 'Ti pwen', css: 'radial-gradient(circle at 8px 8px,#1f3a44 2px,transparent 2.5px) 0 0/26px 26px,#0b141a' },
];
let wallpaperScopeKey = null; // null = global, sinon kle konvèsasyon an
function currentChatWallpaperKey() {
  if (state.currentGroup) return 'wallpaper_' + state.currentGroup.id;
  if (state.currentPeer) return 'wallpaper_' + state.currentPeer.phone;
  return null;
}
function getWallpaperForChat() {
  const key = currentChatWallpaperKey();
  if (key) {
    const perChat = store.get(key, null);
    if (perChat) return perChat;
  }
  return store.get('wallpaper', null);
}
function applyWallpaper() {
  const box = $('chat-messages');
  if (!box) return;
  const wp = getWallpaperForChat();
  if (!wp || !wp.css && !wp.data) {
    box.style.background = '';
    box.style.backgroundImage = '';
    return;
  }
  if (wp.type === 'photo' && wp.data) {
    box.style.background = '';
    box.style.backgroundImage = 'url("' + wp.data + '")';
    box.style.backgroundSize = 'cover';
    box.style.backgroundPosition = 'center';
  } else {
    box.style.backgroundImage = '';
    box.style.background = wp.css || '';
  }
}
function wallpaperLabel(wp) {
  if (!wp) return 'pa defo';
  if (wp.type === 'photo') return 'foto pa w';
  const preset = WALLPAPER_PRESETS.find((x) => x.id === wp.id);
  return preset ? preset.name : 'pèsonalize';
}
function updateWallpaperSettingsLabel() {
  const el = $('wallpaper-current');
  if (el) el.textContent = 'Fond ekran (tout konvèsasyon) : ' +
    wallpaperLabel(store.get('wallpaper', null));
}
function openWallpaperPicker(scopeKey) {
  wallpaperScopeKey = scopeKey; // null = global
  $('wallpaper-scope').textContent = scopeKey
    ? 'Fond sa a pou konvèsasyon sa a sèlman.'
    : 'Fond sa a pou tout konvèsasyon yo.';
  renderWallpaperGrid();
  $('wallpaper-overlay').classList.remove('hidden');
}
function renderWallpaperGrid() {
  const grid = $('wallpaper-grid');
  grid.innerHTML = '';
  const current = wallpaperScopeKey
    ? store.get(wallpaperScopeKey, null)
    : store.get('wallpaper', null);
  for (const preset of WALLPAPER_PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'wallpaper-swatch' +
      (((current && current.id === preset.id) || (!current && preset.id === 'defou'))
        ? ' selected' : '');
    btn.style.background = preset.css || 'var(--bg)';
    btn.textContent = preset.name;
    btn.addEventListener('click', () => {
      saveWallpaper(preset.id === 'defou'
        ? null
        : { type: 'preset', id: preset.id, css: preset.css });
    });
    grid.appendChild(btn);
  }
}
function saveWallpaper(value) {
  const key = wallpaperScopeKey || 'wallpaper';
  if (value) {
    try {
      localStorage.setItem('whatching_' + key, JSON.stringify(value));
    } catch {
      toast('Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.');
      return;
    }
  } else {
    store.del(key);
  }
  applyWallpaper();
  updateWallpaperSettingsLabel();
  renderWallpaperGrid();
  toast(value ? 'Fond ekran an chanje 🖼️' : 'Fond la retire.');
}
$('btn-close-wallpaper').addEventListener('click', () =>
  $('wallpaper-overlay').classList.add('hidden'));
$('wallpaper-overlay').addEventListener('click', (e) => {
  if (e.target === $('wallpaper-overlay')) $('wallpaper-overlay').classList.add('hidden');
});
$('btn-wallpaper-remove').addEventListener('click', () => saveWallpaper(null));
$('btn-wallpaper-photo').addEventListener('click', () =>
  $('wallpaper-photo-input').click());
$('wallpaper-photo-input').addEventListener('change', () => {
  const file = $('wallpaper-photo-input').files[0];
  $('wallpaper-photo-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Chwazi yon foto (imaj).');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    saveWallpaper({ type: 'photo', data: canvas.toDataURL('image/jpeg', 0.8) });
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-wallpaper-settings').addEventListener('click', () => openWallpaperPicker(null));
$('btn-wallpaper-remove-settings').addEventListener('click', () => {
  wallpaperScopeKey = null;
  saveWallpaper(null);
});

/* Meni ⋮ anndan konvèsasyon an (fond ekran / enfòmasyon gwoup) */
$('btn-chat-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  $('chat-menu-group-info').classList.toggle('hidden', !state.currentGroup);
  updateChatMenu170();
  $('chat-menu').classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!$('chat-menu').contains(e.target)) $('chat-menu').classList.add('hidden');
});
$('chat-menu-wallpaper').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  openWallpaperPicker(currentChatWallpaperKey());
});
$('chat-menu-group-info').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  openGroupInfo();
});
$('chat-peer').addEventListener('click', () => {
  if (state.currentGroup) openGroupInfo();
  else if (state.currentPeer) openUserProfile(state.currentPeer.phone, 'chat');
});

/* Redwi yon foto an kare 256x256 (foto gwoup / chèn) */
function downscaleSquarePhoto(file, onDone) {
  if (!file.type.startsWith('image/')) {
    toast('Chwazi yon foto (imaj).');
    return;
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const size = Math.min(img.naturalWidth, img.naturalHeight);
    const side = Math.min(256, size);
    const canvas = document.createElement('canvas');
    canvas.width = side; canvas.height = side;
    canvas.getContext('2d').drawImage(img,
      (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2,
      size, size, 0, 0, side, side);
    onDone(canvas.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
}

/* ---------------- Gwoup ---------------- */
async function loadGroups() {
  if (!state.token) return;
  try {
    const data = await api('/groups');
    state.groups = data.groups || [];
  } catch (e) {
    if (e.status === 401) throw e;
    state.groups = state.groups || []; // ansyen sèvè san gwoup : pa kraze
  }
  renderChats();
}
async function openGroupChat(group) {
  state.currentPeer = null;
  state.currentGroup = group;
  state.groupMembers = [];
  state.messages = [];
  $('btn-call-voice').classList.remove('hidden');
  $('btn-call-video').classList.remove('hidden');
  $('btn-call-voice').title = 'Apèl gwoup vwa (maksimòm 4 moun)';
  $('btn-call-video').title = 'Apèl gwoup videyo (maksimòm 4 moun)';
  $('chat-presence-dot').classList.add('hidden');
  closeEmojiPanel();
  applyWallpaper();
  renderChatHeader();
  renderMessages();
  showScreen('chat');
  try {
    const [detail, msgs] = await Promise.all([
      api('/groups/' + encodeURIComponent(group.id)).catch(() => null),
      api('/groups/' + encodeURIComponent(group.id) + '/messages'),
    ]);
    if (detail && detail.group) {
      state.currentGroup = { ...group, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderChatHeader();
    }
    state.messages = msgs.messages || [];
    renderMessages(true);
    markGroupRead(group.id).then(() => loadGroups().catch(() => {}));
  } catch (e) { toast(e.message); }
}
async function refreshOpenGroup() {
  if (!state.currentGroup) return;
  try {
    const detail = await api('/groups/' + encodeURIComponent(state.currentGroup.id));
    if (detail.group) {
      state.currentGroup = { ...state.currentGroup, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderChatHeader();
      if (!$('screen-group-info').classList.contains('hidden')) renderGroupInfo();
    }
  } catch (e) {
    if (e.status === 403 || e.status === 404) {
      toast('Ou pa nan gwoup sa a ankò.');
      state.currentGroup = null;
      switchTab('diskisyon');
    }
  }
}
async function markGroupRead(groupId) {
  try {
    await api('/groups/' + encodeURIComponent(groupId) + '/read', { method: 'POST' });
  } catch {}
}
async function sendGroupMessage(type, body) {
  const group = state.currentGroup;
  if (!group) return;
  const temp = {
    id: 'tmp-' + Date.now(), groupId: group.id, from: state.me.phone,
    fromName: state.me.name, type, body, createdAt: Date.now(), readCount: 0,
  };
  state.messages.push(temp);
  renderMessages(true);
  try {
    const data = await api('/groups/' + encodeURIComponent(group.id) + '/messages', {
      method: 'POST', body: { type, body },
    });
    const idx = state.messages.indexOf(temp);
    if (idx >= 0 && data.message) state.messages[idx] = data.message;
    renderMessages();
    loadGroups().catch(() => {});
  } catch (e) {
    toast(e.message);
    state.messages = state.messages.filter((m) => m !== temp);
    renderMessages();
  }
}

/* Kreye gwoup */
const createGroupSelected = new Set();
function openCreateGroup() {
  createGroupSelected.clear();
  $('create-group-name').value = '';
  $('create-group-search').value = '';
  renderCreateGroupList();
  $('create-group-overlay').classList.remove('hidden');
  loadContacts().then(renderCreateGroupList).catch(() => {});
}
function closeCreateGroup() { $('create-group-overlay').classList.add('hidden'); }
$('btn-close-create-group').addEventListener('click', closeCreateGroup);
$('create-group-overlay').addEventListener('click', (e) => {
  if (e.target === $('create-group-overlay')) closeCreateGroup();
});
$('create-group-search').addEventListener('input', renderCreateGroupList);
function renderCreateGroupList() {
  const q = $('create-group-search').value;
  const list = $('create-group-list');
  list.innerHTML = '';
  let shown = 0;
  for (const c of state.contacts) {
    if (!matchesQuery(c, q) || isBlockedPhone(c.phone)) continue;
    shown++;
    const selected = createGroupSelected.has(c.phone);
    const row = document.createElement('button');
    row.className = 'pick-row' + (selected ? ' selected' : '');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(c) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(c)) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>' +
      '<span class="pick-check">' + (selected ? '✓' : '') + '</span>';
    row.addEventListener('click', () => {
      if (createGroupSelected.has(c.phone)) createGroupSelected.delete(c.phone);
      else createGroupSelected.add(c.phone);
      renderCreateGroupList();
    });
    list.appendChild(row);
  }
  $('create-group-empty').classList.toggle('hidden', shown > 0);
  $('create-group-count').textContent = createGroupSelected.size + ' manm chwazi';
}
$('btn-create-group').addEventListener('click', async () => {
  const name = $('create-group-name').value.trim();
  if (!name) return toast('Ekri non gwoup la anvan.');
  if (!createGroupSelected.size) return toast('Chwazi omwen yon manm pou gwoup la.');
  const btn = $('btn-create-group');
  btn.disabled = true; btn.textContent = 'Ap kreye gwoup la…';
  try {
    const data = await api('/groups', {
      method: 'POST',
      body: { name, members: [...createGroupSelected] },
    });
    closeCreateGroup();
    toast('Gwoup « ' + name + ' » kreye ✅');
    await loadGroups().catch(() => {});
    if (data.group) openGroupChat(data.group);
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = 'Kreye gwoup la';
});

/* Enfòmasyon gwoup */
function myGroupRole() {
  if (!state.currentGroup || !state.me) return null;
  const me = state.groupMembers.find((m) => m.phone === state.me.phone);
  if (me && me.role) return me.role;
  return state.currentGroup.createdBy === state.me.phone ? 'admin' : 'member';
}
async function openGroupInfo() {
  if (!state.currentGroup) return;
  renderGroupInfo();
  showScreen('group-info');
  try {
    const detail = await api('/groups/' + encodeURIComponent(state.currentGroup.id));
    if (detail.group) {
      state.currentGroup = { ...state.currentGroup, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderGroupInfo();
      renderChatHeader();
    }
  } catch (e) { toast(e.message); }
}
function renderGroupInfo() {
  const g = state.currentGroup;
  if (!g) return;
  $('group-info-avatar').innerHTML = entityAvatarInner(g, '👥');
  $('group-info-name').textContent = g.name;
  $('group-info-count').textContent =
    (g.memberCount || state.groupMembers.length || 0) + ' manm';
  const isAdmin = myGroupRole() === 'admin';
  $('btn-group-change-photo').classList.toggle('hidden', !isAdmin);
  $('btn-group-remove-photo').classList.toggle('hidden', !(isAdmin && g.avatar));
  const list = $('group-members-list');
  list.innerHTML = '';
  for (const m of state.groupMembers) {
    const mine = state.me && m.phone === state.me.phone;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(m) +
      '</span><span class="presence-dot' + (m.online ? ' online' : '') + '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(mine ? personName(m) + ' (ou)' : personName(m)) + '</span>' +
      '<div class="contact-status' + (m.online ? ' online' : '') + '">' +
      (m.online ? 'An liy' : escapeHtml(fmtLastSeen(m.lastSeen))) +
      '</div></span>' +
      (m.role === 'admin' ? '<span class="admin-badge">Admin</span>' : '');
    const memberAvatar = row.querySelector('.avatar-wrap');
    if (memberAvatar && !mine) {
      memberAvatar.addEventListener('click', () => openUserProfile(m.phone, 'group-info'));
    }
    if (isAdmin && !mine) {
      const btn = document.createElement('button');
      btn.className = 'contact-remove';
      btn.textContent = '✕';
      btn.title = 'Retire ' + personName(m) + ' nan gwoup la';
      btn.setAttribute('aria-label', 'Retire ' + personName(m));
      btn.addEventListener('click', async () => {
        if (!confirm(trText('Retire ') + personName(m) + trText(' nan gwoup la ?'))) return;
        try {
          await api('/groups/' + encodeURIComponent(g.id) + '/members/' +
            encodeURIComponent(m.phone), { method: 'DELETE' });
          toast(personName(m) + ' retire nan gwoup la.');
          openGroupInfo();
          loadGroups().catch(() => {});
        } catch (e) { toast(e.message); }
      });
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
}
$('btn-back-group-info').addEventListener('click', () => {
  if (state.currentGroup) showScreen('chat');
  else switchTab('diskisyon');
});
$('btn-group-leave').addEventListener('click', async () => {
  const g = state.currentGroup;
  if (!g || !state.me) return;
  if (!confirm(trText('Ou sèten ou vle kite gwoup « ') + g.name + trText(' » la ?'))) return;
  try {
    await api('/groups/' + encodeURIComponent(g.id) + '/members/' +
      encodeURIComponent(state.me.phone), { method: 'DELETE' });
    state.currentGroup = null;
    state.groupMembers = [];
    toast('Ou kite gwoup la.');
    await loadGroups().catch(() => {});
    switchTab('diskisyon');
  } catch (e) { toast(e.message); }
});
$('btn-group-change-photo').addEventListener('click', () =>
  $('group-avatar-input').click());
$('group-avatar-input').addEventListener('change', () => {
  const file = $('group-avatar-input').files[0];
  $('group-avatar-input').value = '';
  if (!file || !state.currentGroup) return;
  downscaleSquarePhoto(file, async (dataUrl) => {
    try {
      await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/avatar', {
        method: 'POST', body: { avatar: dataUrl },
      });
      state.currentGroup.avatar = dataUrl;
      renderGroupInfo();
      renderChatHeader();
      loadGroups().catch(() => {});
      toast('Foto gwoup la chanje ✅');
    } catch (e) { toast(e.message); }
  });
});
$('btn-group-remove-photo').addEventListener('click', async () => {
  if (!state.currentGroup) return;
  try {
    await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/avatar', {
      method: 'POST', body: { avatar: null },
    });
    state.currentGroup.avatar = null;
    renderGroupInfo();
    renderChatHeader();
    loadGroups().catch(() => {});
    toast('Foto gwoup la retire.');
  } catch (e) { toast(e.message); }
});

/* Ajoute manm nan gwoup la */
function openAddMember() {
  $('add-member-search').value = '';
  renderAddMemberList();
  $('add-member-overlay').classList.remove('hidden');
  loadContacts().then(renderAddMemberList).catch(() => {});
}
function closeAddMember() { $('add-member-overlay').classList.add('hidden'); }
$('btn-group-add-member').addEventListener('click', openAddMember);
$('btn-close-add-member').addEventListener('click', closeAddMember);
$('add-member-overlay').addEventListener('click', (e) => {
  if (e.target === $('add-member-overlay')) closeAddMember();
});
$('add-member-search').addEventListener('input', renderAddMemberList);
function renderAddMemberList() {
  const q = $('add-member-search').value;
  const inGroup = new Set(state.groupMembers.map((m) => m.phone));
  const list = $('add-member-list');
  list.innerHTML = '';
  let shown = 0;
  for (const c of state.contacts) {
    if (inGroup.has(c.phone) || !matchesQuery(c, q) || isBlockedPhone(c.phone)) continue;
    shown++;
    list.appendChild(contactRow(c, {
      onPick: async (contact) => {
        try {
          await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/members', {
            method: 'POST', body: { phone: contact.phone },
          });
          toast(personName(contact) + ' ajoute nan gwoup la ✅');
          closeAddMember();
          openGroupInfo();
          loadGroups().catch(() => {});
        } catch (e) { toast(e.message); }
      },
    }));
  }
  $('add-member-empty').classList.toggle('hidden', shown > 0);
}

/* ---------------- Chèn ---------------- */
async function loadChannels() {
  if (!state.token) return;
  try {
    const data = await api('/channels');
    state.channels = data.channels || [];
  } catch (e) {
    if (e.status === 401) throw e;
    state.channels = state.channels || [];
  }
  renderChannels();
}
function channelIsMine(channel) {
  return !!(channel && (channel.mine ||
    (state.me && channel.createdBy === state.me.phone)));
}
function channelRow(channel) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = channel.lastPost;
  const preview = last
    ? (last.type === 'text'
      ? escapeHtml(last.preview || '')
      : escapeHtml({ photo: '📷 Foto', video: '🎬 Videyo', audio: '🎤 Audio' }[last.type] || last.type))
    : escapeHtml(channel.description || 'Chèn NEVIATALK');
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' +
    entityAvatarInner(channel, '📢') + '</span></span>' +
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(channel.name) + '</span>' +
    '<div class="contact-status">' + (channel.followerCount || 0) +
    ' moun ap swiv · ' + preview + '</div></span>';
  const btn = document.createElement('button');
  const following = !!channel.following;
  btn.className = 'follow-btn-small' + (following ? ' following' : '');
  btn.textContent = channelIsMine(channel) ? 'Pa w' : (following ? 'Sispann suiv' : 'Suiv');
  btn.disabled = channelIsMine(channel);
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFollowChannel(channel);
  });
  row.appendChild(btn);
  row.addEventListener('click', () => openChannel(channel));
  return row;
}
function renderChannels() {
  for (const [listId, emptyId] of [
    ['channels-list', 'channels-empty'],
    ['channels-list-estati', 'channels-empty-estati'],
  ]) {
    const list = $(listId);
    if (!list) continue;
    list.innerHTML = '';
    for (const channel of state.channels || []) list.appendChild(channelRow(channel));
    const empty = $(emptyId);
    if (empty) empty.classList.toggle('hidden', (state.channels || []).length > 0);
  }
}
async function toggleFollowChannel(channel) {
  try {
    if (channel.following) {
      await api('/channels/' + encodeURIComponent(channel.id) + '/follow',
        { method: 'DELETE' });
      toast('Ou sispann suiv chèn « ' + channel.name + ' » la.');
    } else {
      await api('/channels/' + encodeURIComponent(channel.id) + '/follow',
        { method: 'POST' });
      toast('Ou ap suiv chèn « ' + channel.name + ' » la ✅');
    }
    await loadChannels().catch(() => {});
    if (state.currentChannel &&
        String(state.currentChannel.id) === String(channel.id)) {
      const fresh = (state.channels || [])
        .find((c) => String(c.id) === String(channel.id));
      if (fresh) {
        state.currentChannel = { ...state.currentChannel, ...fresh };
        renderChannelHeader();
      }
    }
  } catch (e) { toast(e.message); }
}
let channelReturnTo = 'channels';
async function openChannel(channel, keepScreen) {
  if (!keepScreen) {
    channelReturnTo = $('screen-status').classList.contains('hidden')
      ? 'channels' : 'status';
  }
  state.currentChannel = channel;
  if (!keepScreen) {
    state.channelPosts = [];
    renderChannelHeader();
    renderChannelPosts();
    showScreen('channel');
  }
  try {
    const data = await api('/channels/' + encodeURIComponent(channel.id));
    if (data.channel) state.currentChannel = { ...channel, ...data.channel };
    state.channelPosts = data.posts || [];
    renderChannelHeader();
    renderChannelPosts(true);
  } catch (e) { toast(e.message); }
}
function renderChannelHeader() {
  const c = state.currentChannel;
  if (!c) return;
  $('channel-avatar').innerHTML = entityAvatarInner(c, '📢');
  $('channel-name').textContent = c.name;
  $('channel-sub').textContent = (c.followerCount || 0) + ' moun ap swiv';
  const desc = $('channel-desc');
  desc.textContent = c.description || '';
  desc.classList.toggle('hidden', !c.description);
  const mine = channelIsMine(c);
  const followBtn = $('btn-channel-follow');
  followBtn.textContent = mine ? 'Pa w' : (c.following ? 'Sispann suiv' : 'Suiv');
  followBtn.classList.toggle('following', !!c.following || mine);
  followBtn.disabled = mine;
  $('btn-channel-change-photo').classList.toggle('hidden', !mine);
  $('btn-channel-remove-photo').classList.toggle('hidden', !(mine && c.avatar));
  $('channel-composer').classList.toggle('hidden', !mine);
  $('channel-readonly-note').classList.toggle('hidden', mine);
}
function channelPostBodyHtml(post) {
  if (post.type === 'photo') {
    return '<img class="msg-img" alt="Foto" src="' + post.content + '">';
  }
  if (post.type === 'video') {
    return '<video class="msg-video" controls playsinline src="' + post.content + '"></video>';
  }
  if (post.type === 'audio') {
    return '<audio controls preload="metadata" src="' + post.content + '"></audio>';
  }
  return escapeHtml(post.content || '').replace(/\n/g, '<br>');
}
function renderChannelPosts(scrollBottom) {
  const box = $('channel-posts');
  if (!box) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  box.innerHTML = '';
  const mine = channelIsMine(state.currentChannel);
  for (const post of state.channelPosts) {
    const div = document.createElement('div');
    div.className = 'bubble theirs channel-post';
    div.innerHTML = channelPostBodyHtml(post) +
      '<div class="post-actions">' +
      (post.type !== 'text'
        ? '<button class="msg-download" title="Telechaje" aria-label="Telechaje">⬇️ Telechaje</button>'
        : '') +
      (mine
        ? '<button class="post-delete" title="Efase piblikasyon an" aria-label="Efase piblikasyon an">🗑️ Efase</button>'
        : '') +
      '</div>' +
      '<div class="bubble-meta">' + fmtChatTime(post.createdAt) + ' ' +
      fmtTime(post.createdAt) + '</div>';
    const dl = div.querySelector('.msg-download');
    if (dl) dl.addEventListener('click', () => downloadChannelPost(post));
    const del = div.querySelector('.post-delete');
    if (del) {
      del.addEventListener('click', async () => {
        if (!confirm(trText('Ou sèten ou vle efase piblikasyon sa a ?'))) return;
        try {
          await api('/channels/' + encodeURIComponent(state.currentChannel.id) +
            '/posts/' + encodeURIComponent(post.id), { method: 'DELETE' });
          state.channelPosts = state.channelPosts
            .filter((x) => String(x.id) !== String(post.id));
          renderChannelPosts();
          loadChannels().catch(() => {});
          toast('Piblikasyon an efase.');
        } catch (e) { toast(e.message); }
      });
    }
    box.appendChild(div);
  }
  $('channel-posts-empty').classList.toggle('hidden', state.channelPosts.length > 0);
  if (scrollBottom || nearBottom) box.scrollTop = box.scrollHeight;
}
$('btn-back-channel').addEventListener('click', () => {
  state.currentChannel = null;
  closeEmojiPanel();
  if (channelReturnTo === 'status') switchTab('estati');
  else showScreen('channels');
  loadChannels().catch(() => {});
});
$('btn-back-channels').addEventListener('click', () => switchTab('diskisyon'));
$('btn-channel-follow').addEventListener('click', () => {
  if (state.currentChannel && !channelIsMine(state.currentChannel)) {
    toggleFollowChannel(state.currentChannel);
  }
});
async function publishChannelPost(type, content) {
  const channel = state.currentChannel;
  if (!channel) return;
  try {
    const data = await api('/channels/' + encodeURIComponent(channel.id) + '/posts', {
      method: 'POST', body: { type, content },
    });
    if (data.post) {
      state.channelPosts.push(data.post);
      renderChannelPosts(true);
    } else {
      await openChannel(channel, true);
    }
    loadChannels().catch(() => {});
    toast('Piblikasyon an parèt nan chèn nan ✅');
  } catch (e) { toast(e.message); }
}
const channelComposer = $('channel-composer-text');
channelComposer.addEventListener('input', () => {
  channelComposer.style.height = 'auto';
  channelComposer.style.height = Math.min(channelComposer.scrollHeight, 110) + 'px';
  $('btn-channel-send').classList.toggle('hidden',
    channelComposer.value.trim().length === 0);
});
$('btn-channel-send').addEventListener('click', () => {
  const text = channelComposer.value.trim();
  if (!text) return;
  channelComposer.value = '';
  channelComposer.dispatchEvent(new Event('input'));
  closeEmojiPanel();
  publishChannelPost('text', text);
});
channelComposer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('btn-channel-send').click();
  }
});
$('btn-channel-attach').addEventListener('click', () =>
  $('channel-file-input').click());
$('channel-file-input').addEventListener('change', () => {
  const file = $('channel-file-input').files[0];
  $('channel-file-input').value = '';
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) return toast('Fichye a twò gwo (limit 8 Mo).');
  let type = null;
  if (file.type.startsWith('image/')) type = 'photo';
  else if (file.type.startsWith('video/')) type = 'video';
  else if (file.type.startsWith('audio/')) type = 'audio';
  if (!type) return toast('Chwazi yon foto, yon videyo oswa yon audio.');
  const reader = new FileReader();
  reader.onload = () => publishChannelPost(type, reader.result);
  reader.readAsDataURL(file);
});
$('btn-channel-change-photo').addEventListener('click', () =>
  $('channel-avatar-input').click());
$('channel-avatar-input').addEventListener('change', () => {
  const file = $('channel-avatar-input').files[0];
  $('channel-avatar-input').value = '';
  if (!file || !state.currentChannel) return;
  downscaleSquarePhoto(file, async (dataUrl) => {
    try {
      await api('/channels/' + encodeURIComponent(state.currentChannel.id) + '/avatar', {
        method: 'POST', body: { avatar: dataUrl },
      });
      state.currentChannel.avatar = dataUrl;
      renderChannelHeader();
      loadChannels().catch(() => {});
      toast('Foto chèn nan chanje ✅');
    } catch (e) { toast(e.message); }
  });
});
$('btn-channel-remove-photo').addEventListener('click', async () => {
  if (!state.currentChannel) return;
  try {
    await api('/channels/' + encodeURIComponent(state.currentChannel.id) + '/avatar', {
      method: 'POST', body: { avatar: null },
    });
    state.currentChannel.avatar = null;
    renderChannelHeader();
    loadChannels().catch(() => {});
    toast('Foto chèn nan retire.');
  } catch (e) { toast(e.message); }
});

/* Kreye chèn */
function openCreateChannel() {
  $('create-channel-name').value = '';
  $('create-channel-desc').value = '';
  $('create-channel-overlay').classList.remove('hidden');
}
function closeCreateChannel() { $('create-channel-overlay').classList.add('hidden'); }
$('btn-close-create-channel').addEventListener('click', closeCreateChannel);
$('create-channel-overlay').addEventListener('click', (e) => {
  if (e.target === $('create-channel-overlay')) closeCreateChannel();
});
$('btn-create-channel').addEventListener('click', async () => {
  const name = $('create-channel-name').value.trim();
  const description = $('create-channel-desc').value.trim();
  if (!name) return toast('Ekri non chèn nan anvan.');
  const btn = $('btn-create-channel');
  btn.disabled = true; btn.textContent = 'Ap kreye chèn nan…';
  try {
    const data = await api('/channels', {
      method: 'POST', body: { name, description },
    });
    closeCreateChannel();
    toast('Chèn « ' + name + ' » kreye ✅');
    await loadChannels().catch(() => {});
    if (data.channel) openChannel({ ...data.channel, mine: true });
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = 'Kreye chèn nan';
});

/* ---------------- Estati : moun ki wè l + telechaje ---------------- */
const viewedStatusIds = new Set();
function updateStatusViewerExtras(s, mine) {
  const dlBtn = $('btn-viewer-download');
  dlBtn.classList.toggle('hidden', s.type === 'text');
  dlBtn.onclick = () => downloadStatusMedia(s);
  const viewsBtn = $('btn-viewer-views');
  viewsBtn.classList.toggle('hidden', !mine);
  if (mine) {
    viewsBtn.textContent = '👁 ' + (s.viewCount || 0) + ' moun wè l';
    viewsBtn.onclick = () => openStatusViews(s);
    // Rafrechi kantite a depi sèvè a
    api('/status/' + encodeURIComponent(s.id) + '/views')
      .then((data) => {
        s.viewCount = data.count;
        if (viewerGroup && viewerGroup.items[viewerIndex] === s) {
          viewsBtn.textContent = '👁 ' + (data.count || 0) + ' moun wè l';
        }
      })
      .catch(() => {});
  } else if (!viewedStatusIds.has(String(s.id))) {
    viewedStatusIds.add(String(s.id));
    api('/status/' + encodeURIComponent(s.id) + '/view', { method: 'POST' })
      .catch(() => {});
  }
}
async function openStatusViews(s) {
  $('status-views-list').innerHTML = '';
  $('status-views-count').textContent = 'Ap chaje…';
  $('status-views-empty').classList.add('hidden');
  $('status-views-overlay').classList.remove('hidden');
  try {
    const data = await api('/status/' + encodeURIComponent(s.id) + '/views');
    const viewers = data.viewers || [];
    $('status-views-count').textContent =
      '👁 ' + (data.count || 0) + ' moun wè estati sa a';
    const list = $('status-views-list');
    list.innerHTML = '';
    for (const v of viewers) {
      const row = document.createElement('div');
      row.className = 'contact-row';
      row.innerHTML =
        '<span class="avatar-wrap"><span class="avatar">' + avatarInner(v) + '</span></span>' +
        '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(v)) +
        '</span><div class="contact-status">' + escapeHtml(fmtTimeAgo(v.viewedAt)) +
        '</div></span>';
      list.appendChild(row);
    }
    $('status-views-empty').classList.toggle('hidden', viewers.length > 0);
  } catch (e) {
    $('status-views-count').textContent = '';
    toast(e.message);
  }
}
$('btn-close-status-views').addEventListener('click', () =>
  $('status-views-overlay').classList.add('hidden'));
$('status-views-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-views-overlay')) {
    $('status-views-overlay').classList.add('hidden');
  }
});

/* ---------------- Meni ⋮ + bouton 1.6.0 yo ---------------- */
$('menu-new-group').addEventListener('click', openCreateGroup);
$('btn-new-group-kontak').addEventListener('click', openCreateGroup);
$('menu-new-channel').addEventListener('click', openCreateChannel);
$('btn-new-channel-estati').addEventListener('click', openCreateChannel);
$('btn-new-channel-main').addEventListener('click', openCreateChannel);
$('menu-channels').addEventListener('click', () => {
  showScreen('channels');
  loadChannels().catch((e) => toast(e.message));
});

/* ============================================================
   1.7.0 : SONRI PA KONTAK, KONVÈSASYON VEROUYE, ABÒNE,
   APÈL GWOUP (maksimòm 4), LIVE (1000 abòne)
   ============================================================ */
function sendWs(obj) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify(obj));
    return true;
  }
  return false;
}

/* ---------------- Chwa sonri (pa kontak / pa defo) ---------------- */
let ringtoneTargetPhone = null; // null = sonri pa defo a
let ringtonePending = null;
function openRingtonePicker(phone, name) {
  ringtoneTargetPhone = phone || null;
  ringtonePending = phone
    ? (validRingtoneChoice(store.get('ringtone_' + phone, null)) ||
       getRingtoneChoice(null))
    : getRingtoneChoice(null);
  $('ringtone-title').textContent = phone
    ? '🔔 Sonri ' + (name || contactName(phone))
    : '🔔 Sonri pa defo';
  $('ringtone-note').textContent = phone
    ? 'Son sa a ap sone lè ' + (name || contactName(phone)) +
      ' rele w. Peze ▶ pou w teste yon son.'
    : 'Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.';
  $('btn-ringtone-remove').textContent = phone
    ? 'Retire sonri espesyal la (retounen sou pa defo a)'
    : 'Retire chwa a (retounen sou Klasik)';
  renderRingtoneList();
  $('ringtone-overlay').classList.remove('hidden');
}
function closeRingtonePicker() {
  stopRingtone();
  $('ringtone-overlay').classList.add('hidden');
}
function ringtoneRow(choice, label, sub) {
  const selected = ringtonePending &&
    ((choice.type === 'builtin' && ringtonePending.type === 'builtin' &&
      ringtonePending.id === choice.id) ||
     (choice.type === 'custom' && ringtonePending.type === 'custom' &&
      ringtonePending.data === choice.data));
  const row = document.createElement('div');
  row.className = 'ringtone-row' + (selected ? ' selected' : '');
  row.setAttribute('role', 'button');
  row.innerHTML =
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(label) + '</span>' +
    (sub ? '<div class="contact-status">' + escapeHtml(sub) + '</div>' : '') +
    '</span><span class="pick-check">' + (selected ? '✓' : '') + '</span>';
  const play = document.createElement('button');
  play.className = 'ringtone-play';
  play.textContent = '▶';
  play.title = 'Teste son an';
  play.setAttribute('aria-label', 'Teste ' + label);
  play.addEventListener('click', (e) => {
    e.stopPropagation();
    previewRingtone(choice);
  });
  row.insertBefore(play, row.firstChild);
  row.addEventListener('click', () => {
    ringtonePending = choice;
    renderRingtoneList();
  });
  return row;
}
function renderRingtoneList() {
  const list = $('ringtone-list');
  list.innerHTML = '';
  for (const tone of RINGTONE_TONES) {
    list.appendChild(ringtoneRow(
      { type: 'builtin', id: tone.id }, '🔔 ' + tone.name, 'Son entegre NEVIATALK'));
  }
  const savedCustom = ringtoneTargetPhone
    ? validRingtoneChoice(store.get('ringtone_' + ringtoneTargetPhone, null))
    : validRingtoneChoice(store.get('ringtone_default', null));
  const custom = (ringtonePending && ringtonePending.type === 'custom')
    ? ringtonePending
    : (savedCustom && savedCustom.type === 'custom' ? savedCustom : null);
  if (custom) {
    list.appendChild(ringtoneRow(custom, '🎵 ' + (custom.name || 'Son pa m'),
      'Fichye pa w — sere sou telefòn sa a sèlman'));
  }
}
$('btn-close-ringtone').addEventListener('click', closeRingtonePicker);
$('ringtone-overlay').addEventListener('click', (e) => {
  if (e.target === $('ringtone-overlay')) closeRingtonePicker();
});
$('btn-ringtone-custom').addEventListener('click', () =>
  $('ringtone-file-input').click());
$('ringtone-file-input').addEventListener('change', () => {
  const file = $('ringtone-file-input').files[0];
  $('ringtone-file-input').value = '';
  if (!file) return;
  if (file.size > 1024 * 1024) {
    return toast('Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.');
  }
  if (file.type && !file.type.startsWith('audio/')) {
    return toast('Chwazi yon fichye audio (mp3, ogg, wav…).');
  }
  const reader = new FileReader();
  reader.onload = () => {
    ringtonePending = { type: 'custom', name: file.name, data: reader.result };
    try {
      // Verifye li ka sere nan localStorage anvan n pwomèt anyen
      localStorage.setItem('whatching_ringtone_tmp', JSON.stringify(ringtonePending));
      localStorage.removeItem('whatching_ringtone_tmp');
    } catch {
      ringtonePending = getRingtoneChoice(ringtoneTargetPhone);
      return toast('Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.');
    }
    renderRingtoneList();
    previewRingtone(ringtonePending);
    toast('Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.');
  };
  reader.readAsDataURL(file);
});
$('btn-ringtone-save').addEventListener('click', () => {
  if (!ringtonePending) return;
  const key = ringtoneTargetPhone
    ? 'ringtone_' + ringtoneTargetPhone : 'ringtone_default';
  try {
    localStorage.setItem('whatching_' + key, JSON.stringify(ringtonePending));
  } catch {
    return toast('Pa ka sere sonri a sou telefòn nan (espas plen ?).');
  }
  const label = ringtoneChoiceLabel(ringtonePending);
  closeRingtonePicker();
  updateSettings170();
  toast('Sonri a anrejistre : ' + label + ' 🔔');
});
$('btn-ringtone-remove').addEventListener('click', () => {
  store.del(ringtoneTargetPhone
    ? 'ringtone_' + ringtoneTargetPhone : 'ringtone_default');
  closeRingtonePicker();
  updateSettings170();
  toast(ringtoneTargetPhone
    ? 'Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.'
    : 'Sonri pa defo a retounen sou Klasik.');
});
$('btn-ringtone-default').addEventListener('click', () =>
  openRingtonePicker(null));

/* ---------------- Konvèsasyon verouye (PIN lokal) ----------------
   Kle : whatching_lock_pin_hash (SHA-256), whatching_locked_chats.
   Tout bagay lokal sou telefòn sa a sèlman. */
let lockedSessionUnlocked = false;
function getLockedChats() {
  const list = store.get('locked_chats', []);
  return Array.isArray(list) ? list : [];
}
function isLockedKey(key) { return getLockedChats().includes(key); }
function setLockedKey(key, locked) {
  const list = getLockedChats().filter((k) => k !== key);
  if (locked) list.push(key);
  store.set('locked_chats', list);
}
function lockedChatCount() {
  const locked = getLockedChats();
  if (!locked.length) return 0;
  return locked.length;
}
function currentChatLockKey() {
  if (state.currentGroup) return 'g:' + state.currentGroup.id;
  if (state.currentPeer) return 'c:' + state.currentPeer.phone;
  return null;
}
function hasLockPin() { return !!store.get('lock_pin_hash', null); }
async function hashPin(pin) {
  if (!(window.crypto && crypto.subtle && crypto.subtle.digest)) {
    throw new Error('Telefòn/navigatè sa a pa sipòte PIN sekirize a.');
  }
  const bytes = new TextEncoder().encode('neviatalk-lock:' + pin);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0')).join('');
}
function updateChatMenu170() {
  const isGroup = !!state.currentGroup;
  $('chat-menu-profile').classList.toggle('hidden', isGroup);
  $('chat-menu-ringtone').classList.toggle('hidden', isGroup);
  $('chat-menu-block').classList.toggle('hidden', isGroup);
  if (!isGroup && state.currentPeer) {
    $('chat-menu-block').textContent = isBlockedPhone(state.currentPeer.phone)
      ? '✅ Debloke kontak la' : '🚫 Bloke kontak la';
  }
  const key = currentChatLockKey();
  $('chat-menu-lock').textContent = (key && isLockedKey(key))
    ? '🔓 Deverouye konvèsasyon' : '🔒 Verouye konvèsasyon';
}
$('chat-menu-profile').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  if (state.currentPeer) openUserProfile(state.currentPeer.phone, 'chat');
});
$('chat-menu-ringtone').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  if (state.currentPeer) {
    openRingtonePicker(state.currentPeer.phone, state.currentPeer.name);
  }
});
$('chat-menu-lock').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  toggleLockCurrentChat();
});
function toggleLockCurrentChat() {
  const key = currentChatLockKey();
  if (!key) return;
  const name = state.currentGroup
    ? state.currentGroup.name : state.currentPeer.name;
  if (isLockedKey(key)) {
    const unlock = () => {
      setLockedKey(key, false);
      updateChatMenu170();
      renderChats();
      toast('Konvèsasyon « ' + name + ' » la deverouye 🔓');
    };
    if (lockedSessionUnlocked || !hasLockPin()) unlock();
    else openPinFlow('verify', unlock);
    return;
  }
  const lock = () => {
    setLockedKey(key, true);
    updateChatMenu170();
    renderChats();
    toast('Konvèsasyon « ' + name + ' » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.');
    switchTab('diskisyon');
  };
  if (!hasLockPin()) {
    toast('Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.');
    openPinFlow('set', lock);
  } else if (lockedSessionUnlocked) {
    lock();
  } else {
    openPinFlow('verify', lock);
  }
}
function openLockedChats() {
  if (!getLockedChats().length) return toast('Pa gen konvèsasyon verouye.');
  if (!hasLockPin()) {
    return toast('Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.');
  }
  if (lockedSessionUnlocked) {
    renderLockedChats();
    showScreen('locked');
    return;
  }
  openPinFlow('verify', () => {
    lockedSessionUnlocked = true;
    renderChats();
    renderLockedChats();
    showScreen('locked');
  });
}
function renderLockedChats() {
  const list = $('locked-list');
  list.innerHTML = '';
  let shown = 0;
  for (const conv of state.conversations) {
    if (!isLockedKey('c:' + conv.phone)) continue;
    shown++;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    // Pa gen apèsi mesaj ni badj : non an sèlman, apre PIN lan
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(conv) +
      '</span></span><span class="contact-main"><span class="contact-name">' +
      escapeHtml(personName(conv)) + '</span>' +
      '<div class="contact-status">🔒 Konvèsasyon verouye</div></span>';
    row.addEventListener('click', () => openChat(conv));
    const unlockBtn = document.createElement('button');
    unlockBtn.className = 'apel-btn';
    unlockBtn.textContent = '🔓';
    unlockBtn.title = 'Deverouye konvèsasyon sa a';
    unlockBtn.setAttribute('aria-label', 'Deverouye ' + personName(conv));
    unlockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLockedKey('c:' + conv.phone, false);
      renderLockedChats(); renderChats();
      toast('Konvèsasyon « ' + personName(conv) + ' » la deverouye 🔓');
    });
    row.appendChild(unlockBtn);
    list.appendChild(row);
  }
  for (const group of state.groups || []) {
    if (!isLockedKey('g:' + group.id)) continue;
    shown++;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' +
      entityAvatarInner(group, '👥') +
      '</span></span><span class="contact-main"><span class="contact-name">' +
      escapeHtml(group.name) + '</span>' +
      '<div class="contact-status">🔒 Gwoup verouye</div></span>';
    row.addEventListener('click', () => openGroupChat(group));
    const unlockBtn = document.createElement('button');
    unlockBtn.className = 'apel-btn';
    unlockBtn.textContent = '🔓';
    unlockBtn.title = 'Deverouye gwoup sa a';
    unlockBtn.setAttribute('aria-label', 'Deverouye ' + group.name);
    unlockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLockedKey('g:' + group.id, false);
      renderLockedChats(); renderChats();
      toast('Gwoup « ' + group.name + ' » la deverouye 🔓');
    });
    row.appendChild(unlockBtn);
    list.appendChild(row);
  }
  $('locked-empty').classList.toggle('hidden', shown > 0);
}
$('btn-back-locked').addEventListener('click', () => switchTab('diskisyon'));
function relockChats() {
  const wasUnlocked = lockedSessionUnlocked;
  lockedSessionUnlocked = false;
  if (!$('screen-locked').classList.contains('hidden')) switchTab('diskisyon');
  const key = currentChatLockKey();
  if (key && isLockedKey(key) &&
      !$('screen-chat').classList.contains('hidden')) {
    state.currentPeer = null;
    state.currentGroup = null;
    switchTab('diskisyon');
  }
  if (wasUnlocked) renderChats();
}
/* Reverouye lè app la pase an aryèplan / fèmen */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) relockChats();
});

/* ---- Pad PIN lan ---- */
let pinFlow = null; // { flow, stage, first, after }
let pinEntered = '';
let pinBusy = false;
let pinLockTimer = null;
function openPinFlow(flow, after) {
  pinFlow = { flow, stage: flow === 'set' ? 'new' : 'current', first: '', after };
  pinEntered = '';
  $('pin-error').classList.add('hidden');
  $('pin-overlay').classList.remove('hidden');
  renderPinStep();
}
function closePinFlow() {
  pinFlow = null;
  pinEntered = '';
  clearInterval(pinLockTimer); pinLockTimer = null;
  $('pin-overlay').classList.add('hidden');
}
function renderPinStep() {
  if (!pinFlow) return;
  const titles = {
    set: '🔒 Mete PIN', change: '🔒 Chanje PIN',
    remove: '🔒 Retire PIN', verify: '🔒 Konvèsasyon verouye',
  };
  $('pin-title').textContent = titles[pinFlow.flow] || '🔒 PIN';
  $('pin-subtitle').textContent = pinFlow.stage === 'current'
    ? 'Antre PIN 4 chif ou a.'
    : pinFlow.stage === 'new'
      ? 'Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.'
      : 'Antre menm PIN lan ankò pou w konfime.';
  renderPinDots();
  updatePinLockoutUI();
}
function renderPinDots() {
  const dots = $('pin-dots').children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle('filled', i < pinEntered.length);
  }
}
function pinError(text) {
  const el = $('pin-error');
  el.textContent = text;
  el.classList.remove('hidden');
  const dots = $('pin-dots');
  dots.classList.remove('shake');
  void dots.offsetWidth; // rekòmanse animasyon an
  dots.classList.add('shake');
  if (navigator.vibrate) navigator.vibrate(120);
}
function pinLockRemainingMs() {
  return Math.max(0, (store.get('lock_until', 0) || 0) - Date.now());
}
function updatePinLockoutUI() {
  const remaining = pinLockRemainingMs();
  const locked = remaining > 0;
  for (const btn of document.querySelectorAll('[data-pin-key]')) {
    btn.disabled = locked;
  }
  clearInterval(pinLockTimer); pinLockTimer = null;
  if (locked) {
    const show = () => {
      const secs = Math.ceil(pinLockRemainingMs() / 1000);
      if (secs <= 0) {
        clearInterval(pinLockTimer); pinLockTimer = null;
        $('pin-error').classList.add('hidden');
        for (const btn of document.querySelectorAll('[data-pin-key]')) {
          btn.disabled = false;
        }
        return;
      }
      const el = $('pin-error');
      el.textContent = 'Twòp PIN ki pa bon. Rete tann ' + secs + ' segonn.';
      el.classList.remove('hidden');
    };
    show();
    pinLockTimer = setInterval(show, 500);
  }
}
async function submitPin(pin) {
  if (!pinFlow || pinBusy) return;
  pinBusy = true;
  try {
    if (pinFlow.stage === 'current') {
      if (pinLockRemainingMs() > 0) { updatePinLockoutUI(); return; }
      const hash = await hashPin(pin);
      if (hash !== store.get('lock_pin_hash', null)) {
        const fails = (store.get('lock_fail_count', 0) || 0) + 1;
        store.set('lock_fail_count', fails);
        pinEntered = ''; renderPinDots();
        if (fails >= 5) {
          const delaySec = Math.min(300, 30 * Math.pow(2, fails - 5));
          store.set('lock_until', Date.now() + delaySec * 1000);
          pinError('PIN lan pa bon. Rete tann ' + delaySec + ' segonn.');
          updatePinLockoutUI();
        } else {
          pinError('PIN lan pa bon. Eseye ankò (' + fails + '/5).');
        }
        return;
      }
      store.set('lock_fail_count', 0);
      store.set('lock_until', 0);
      if (pinFlow.flow === 'verify') {
        const after = pinFlow.after;
        closePinFlow();
        if (after) after();
      } else if (pinFlow.flow === 'change') {
        pinFlow.stage = 'new'; pinEntered = '';
        $('pin-error').classList.add('hidden');
        renderPinStep();
      } else if (pinFlow.flow === 'remove') {
        if (!confirm(trText('Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.'))) {
          closePinFlow();
          return;
        }
        store.del('lock_pin_hash');
        store.set('locked_chats', []);
        lockedSessionUnlocked = false;
        closePinFlow();
        renderChats();
        updateSettings170();
        toast('PIN lan retire. Konvèsasyon yo pa verouye ankò.');
      }
      return;
    }
    if (pinFlow.stage === 'new') {
      pinFlow.first = pin;
      pinFlow.stage = 'confirm';
      pinEntered = '';
      $('pin-error').classList.add('hidden');
      renderPinStep();
      return;
    }
    // confirm
    if (pin !== pinFlow.first) {
      pinFlow.stage = 'new'; pinFlow.first = ''; pinEntered = '';
      renderPinStep();
      pinError('De PIN yo pa menm. Rekòmanse.');
      return;
    }
    store.set('lock_pin_hash', await hashPin(pin));
    store.set('lock_fail_count', 0);
    store.set('lock_until', 0);
    const after = pinFlow.after;
    const wasSet = pinFlow.flow === 'set';
    closePinFlow();
    updateSettings170();
    toast(wasSet ? 'PIN lan mete 🔒' : 'PIN lan chanje 🔒');
    if (after) after();
  } catch (e) {
    pinEntered = ''; renderPinDots();
    pinError(e.message);
  } finally {
    pinBusy = false;
  }
}
for (const btn of document.querySelectorAll('[data-pin-key]')) {
  btn.addEventListener('click', () => {
    if (!pinFlow || pinBusy || pinLockRemainingMs() > 0) return;
    const key = btn.dataset.pinKey;
    if (key === 'back') pinEntered = pinEntered.slice(0, -1);
    else if (pinEntered.length < 4) pinEntered += key;
    renderPinDots();
    if (pinEntered.length === 4) {
      const pin = pinEntered;
      setTimeout(() => submitPin(pin), 120);
    }
  });
}
$('btn-close-pin').addEventListener('click', closePinFlow);
$('pin-overlay').addEventListener('click', (e) => {
  if (e.target === $('pin-overlay')) closePinFlow();
});
$('btn-lock-set-pin').addEventListener('click', () =>
  openPinFlow(hasLockPin() ? 'change' : 'set'));
$('btn-lock-remove-pin').addEventListener('click', () => {
  if (hasLockPin()) openPinFlow('remove');
});

/* ---------------- Profil itilizatè + abòne ---------------- */
let currentProfile = null;
let profileReturnTo = 'kontak';
let followListState = null; // { phone, kind:'followers'|'following', returnTo, name }
function visibleScreenName() {
  for (const s of ['chat', 'follow-list', 'group-info', 'settings', 'status', 'blocked',
      'channels', 'channel', 'locked', 'live', 'kontak', 'apel', 'contacts']) {
    if (!$('screen-' + s).classList.contains('hidden')) return s;
  }
  return 'contacts';
}
async function openUserProfile(phone, returnTo) {
  if (!phone) return;
  profileReturnTo = returnTo || visibleScreenName();
  if (profileReturnTo === 'user-profile') profileReturnTo = 'kontak';
  const known = (state.me && samePhone(phone, state.me.phone))
    ? state.me
    : (state.contacts.find((c) => samePhone(c.phone, phone)) || { phone, name: contactName(phone) });
  currentProfile = { ...known, phone, channels: [] };
  renderUserProfile();
  showScreen('user-profile');
  try {
    const data = await api('/profile/' + encodeURIComponent(phone));
    const profile = data.profile || data;
    currentProfile = { ...currentProfile, ...profile, phone: profile.phone || phone };
    renderUserProfile();
  } catch (e) {
    if (e.status !== 401) toast(e.message);
  }
}
function isMyPhone(phone) {
  return !!(state.me && phone && samePhone(phone, state.me.phone));
}
function renderUserProfile() {
  const p = currentProfile;
  if (!p) return;
  setAvatarEl($('user-profile-avatar'), p);
  $('user-profile-presence').className =
    'presence-dot' + (p.online ? ' online' : '');
  $('user-profile-name').textContent =
    personName(p) + (isMyPhone(p.phone) ? ' (ou)' : '');
  $('user-profile-sub').textContent =
    p.online ? 'An liy' : fmtLastSeen(p.lastSeen);
  $('user-profile-followers-count').textContent = p.followersCount || 0;
  $('user-profile-following-count').textContent = p.followingCount || 0;
  const followBtn = $('btn-profile-follow');
  const mine = isMyPhone(p.phone);
  followBtn.classList.toggle('hidden', mine);
  $('btn-profile-message').classList.toggle('hidden', mine);
  $('btn-profile-ringtone').classList.toggle('hidden', mine);
  $('btn-profile-block').classList.toggle('hidden', mine);
  $('btn-profile-block').textContent = isBlockedPhone(p.phone)
    ? '✅ Debloke kontak la' : '🚫 Bloke kontak la';
  if (!mine) {
    followBtn.textContent = p.amIFollowing
      ? 'Sispann suiv'
      : (p.isFollowingMe ? 'Suiv an retou' : 'Suiv');
    followBtn.classList.toggle('following', !!p.amIFollowing);
  }
  const list = $('user-profile-channels');
  list.innerHTML = '';
  const channels = p.channels || [];
  for (const channel of channels) list.appendChild(channelRow(channel));
  $('user-profile-channels-empty').classList.toggle('hidden', channels.length > 0);
}
async function toggleFollowUser(phone, following) {
  if (following) {
    await api('/follow/' + encodeURIComponent(phone), { method: 'DELETE' });
    toast('Ou sispann suiv ' + contactName(phone) + '.');
  } else {
    await api('/follow/' + encodeURIComponent(phone), { method: 'POST' });
    toast('Ou ap suiv ' + contactName(phone) + ' ✅');
  }
}
$('btn-profile-follow').addEventListener('click', async () => {
  const p = currentProfile;
  if (!p || isMyPhone(p.phone)) return;
  const btn = $('btn-profile-follow');
  btn.disabled = true;
  try {
    await toggleFollowUser(p.phone, !!p.amIFollowing);
    await openUserProfile(p.phone, profileReturnTo);
  } catch (e) { toast(e.message); }
  btn.disabled = false;
});
$('btn-profile-message').addEventListener('click', () => {
  const p = currentProfile;
  if (!p) return;
  const contact = state.contacts.find((c) => samePhone(c.phone, p.phone)) ||
    { phone: p.phone, name: p.name, avatar: p.avatar, online: p.online, lastSeen: p.lastSeen };
  openChat(contact);
});
$('btn-profile-ringtone').addEventListener('click', () => {
  if (currentProfile) {
    openRingtonePicker(currentProfile.phone, currentProfile.name);
  }
});
$('btn-profile-followers').addEventListener('click', () => {
  if (currentProfile) {
    openFollowList(currentProfile.phone, 'followers', 'user-profile', currentProfile.name);
  }
});
$('btn-profile-following').addEventListener('click', () => {
  if (currentProfile) {
    openFollowList(currentProfile.phone, 'following', 'user-profile', currentProfile.name);
  }
});
$('btn-back-user-profile').addEventListener('click', () => {
  if (profileReturnTo === 'follow-list' && followListState) {
    openFollowList(followListState.phone, followListState.kind,
      followListState.returnTo, followListState.name);
  } else {
    showScreen(profileReturnTo);
  }
});
async function openFollowList(phone, kind, returnTo, name) {
  followListState = { phone, kind, returnTo: returnTo || 'contacts', name };
  $('follow-list-title').textContent =
    kind === 'followers' ? '👥 Abòne' : '➡️ Moun l ap swiv';
  if (isMyPhone(phone)) {
    $('follow-list-title').textContent =
      kind === 'followers' ? '👥 Abòne m yo' : '➡️ Moun m ap swiv';
  }
  $('follow-list-sub').textContent = personName(name || contactName(phone));
  $('follow-list').innerHTML = '';
  $('follow-list-empty').classList.add('hidden');
  $('follow-list-loading').classList.remove('hidden');
  showScreen('follow-list');
  try {
    const data = await api('/' + kind + '/' + encodeURIComponent(phone));
    const people = data[kind] || data.users || data.list || [];
    const count = (data.count != null) ? data.count : people.length;
    $('follow-list-sub').textContent =
      personName(name || contactName(phone)) + ' · ' + count +
      (kind === 'followers' ? ' abòne' : ' moun l ap swiv');
    renderFollowList(people, kind);
  } catch (e) {
    if (e.status !== 401) toast(e.message);
    renderFollowList([], kind);
  } finally {
    $('follow-list-loading').classList.add('hidden');
  }
}
function renderFollowList(people, kind) {
  const list = $('follow-list');
  list.innerHTML = '';
  for (const person of people) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(person) +
      '</span><span class="presence-dot' + (person.online ? ' online' : '') +
      '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(personName(person)) + '</span>' +
      '<div class="contact-status' + (person.online ? ' online' : '') + '">' +
      (person.online ? 'An liy' : escapeHtml(fmtLastSeen(person.lastSeen))) +
      '</div></span>';
    row.addEventListener('click', () => openUserProfile(person.phone, 'follow-list'));
    if (!isMyPhone(person.phone)) {
      const btn = document.createElement('button');
      const following = !!person.followedByMe;
      btn.className = 'follow-btn-small' + (following ? ' following' : '');
      btn.textContent = following
        ? 'Sispann suiv'
        : (person.followsMe ? 'Suiv an retou' : 'Suiv');
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        btn.disabled = true;
        try {
          await toggleFollowUser(person.phone, following);
          if (followListState) {
            openFollowList(followListState.phone, followListState.kind,
              followListState.returnTo, followListState.name);
          }
        } catch (err) {
          toast(err.message);
          btn.disabled = false;
        }
      });
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
  const empty = $('follow-list-empty');
  empty.classList.toggle('hidden', people.length > 0);
  if (!people.length) {
    empty.textContent = kind === 'followers'
      ? 'Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !'
      : 'Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».';
  }
}
$('btn-back-follow-list').addEventListener('click', () => {
  const back = followListState ? followListState.returnTo : 'contacts';
  if (back === 'user-profile' && currentProfile) {
    openUserProfile(currentProfile.phone, profileReturnTo);
  } else {
    showScreen(back);
  }
});
function openMyFollowList(kind, returnTo) {
  if (!state.me) return toast('Konekte anvan.');
  openFollowList(state.me.phone, kind, returnTo, state.me.name);
}
$('menu-followers').addEventListener('click', () => openMyFollowList('followers', 'contacts'));
$('menu-following').addEventListener('click', () => openMyFollowList('following', 'contacts'));
$('btn-my-followers').addEventListener('click', () => openMyFollowList('followers', 'settings'));
$('btn-my-following').addEventListener('click', () => openMyFollowList('following', 'settings'));
function handleNewFollower(msg) {
  const phone = msg.from || msg.phone ||
    (msg.follower && msg.follower.phone) || null;
  const name = msg.name || msg.fromName ||
    (msg.follower && msg.follower.name) ||
    (phone ? contactName(phone) : 'Yon moun');
  toast('👥 ' + name + ' kòmanse suiv ou !');
  if (currentProfile && isMyPhone(currentProfile.phone) &&
      !$('screen-user-profile').classList.contains('hidden')) {
    openUserProfile(currentProfile.phone, profileReturnTo).catch(() => {});
  }
  if (followListState && isMyPhone(followListState.phone) &&
      !$('screen-follow-list').classList.contains('hidden')) {
    openFollowList(followListState.phone, followListState.kind,
      followListState.returnTo, followListState.name).catch(() => {});
  }
}

/* ---------------- Apèl gwoup / konferans (maksimòm 4 moun) ----------------
   Mesh WebRTC : yon RTCPeerConnection pou chak patisipan.
   Siyal WS :
     { kind:'group-call-invite', groupId, groupName, video, participants }
     { kind:'group-call-join',   groupId, video }
     { kind:'group-call-leave',  groupId, declined? }
     { kind:'group-call-signal', groupId, to, signal:{type:'offer'|'answer',sdp,video}
                                                  | {type:'ice',candidate} }
     { kind:'group-call-full',   groupId, to }
   Sèvè a ajoute from = nimewo moun k ap voye a. */
const GROUP_CALL_MAX = 4;
let groupCall = null; // { groupId, groupName, video, stream, peers:Map, participants:Set }
let pendingGroupInvite = null;
let groupInviteTimer = null;
function groupCallBusy() {
  return !!(state.call || groupCall || liveSession);
}
function setupGroupCall(groupId, groupName, video, stream, seedParticipants) {
  groupCall = {
    groupId, groupName, video, stream,
    peers: new Map(),
    participants: new Set([
      ...(state.me ? [state.me.phone] : []),
      ...(seedParticipants || []),
    ]),
  };
  $('btn-group-mute').classList.remove('off');
  $('btn-group-camera').classList.remove('off');
  $('btn-group-camera').classList.toggle('hidden', !video);
  $('group-call-screen').classList.remove('hidden');
  renderGroupCall();
}
function groupCallTile(phone, stream, isLocal) {
  const tile = document.createElement('div');
  tile.className = 'group-call-tile';
  const person = isLocal
    ? state.me
    : (state.contacts.find((c) => c.phone === phone) ||
       state.groupMembers.find((c) => c.phone === phone) ||
       { phone, name: contactName(phone) });
  const hasVideo = groupCall.video && stream &&
    stream.getVideoTracks().length > 0;
  if (hasVideo) {
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.muted = !!isLocal;
    video.srcObject = stream;
    tile.appendChild(video);
  } else {
    const avatar = document.createElement('span');
    avatar.className = 'avatar tile-avatar';
    avatar.innerHTML = avatarInner(person);
    tile.appendChild(avatar);
  }
  const label = document.createElement('span');
  label.className = 'tile-name';
  label.textContent = personName(person) + (isLocal ? ' (ou)' : '');
  tile.appendChild(label);
  return tile;
}
function renderGroupCall() {
  if (!groupCall) return;
  $('group-call-title').textContent =
    (groupCall.video ? '📹 ' : '📞 ') + groupCall.groupName;
  const count = groupCall.participants.size;
  $('group-call-status').textContent =
    count + ' / ' + GROUP_CALL_MAX + ' moun · maksimòm 4 moun' +
    (count < 2 ? ' · ap tann lòt manm yo…' : '');
  const grid = $('group-call-grid');
  grid.innerHTML = '';
  grid.appendChild(groupCallTile(
    state.me ? state.me.phone : '', groupCall.stream, true));
  for (const [phone, peer] of groupCall.peers) {
    grid.appendChild(groupCallTile(phone, peer.stream, false));
  }
  const names = [...groupCall.participants].map((phone) =>
    isMyPhone(phone) ? (personName(state.me) + ' (ou)') : contactName(phone));
  $('group-call-participants').textContent =
    'Patisipan : ' + names.join(', ');
}
async function startGroupCall(video) {
  const group = state.currentGroup;
  if (!group) return;
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  if (!state.groupMembers.length) {
    try {
      const detail = await api('/groups/' + encodeURIComponent(group.id));
      if (detail.group) state.groupMembers = detail.group.members || [];
    } catch {}
  }
  const others = state.groupMembers.filter((m) => !isMyPhone(m.phone));
  if (state.groupMembers.length && !others.length) {
    return toast('Pa gen lòt manm nan gwoup la pou w rele.');
  }
  let stream;
  try { stream = await getLocalStream(video); }
  catch {
    return toast(video
      ? 'Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.'
      : 'Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
  setupGroupCall(group.id, group.name, video, stream);
  sendWs({
    kind: 'group-call-invite', groupId: group.id, groupName: group.name,
    video, participants: [state.me.phone],
  });
  toast('Ap envite manm gwoup la… (maksimòm 4 moun)');
}
function createGroupPeer(phone) {
  let peer = groupCall.peers.get(phone);
  if (peer) return peer;
  const pc = new RTCPeerConnection(RTC_CONFIG);
  peer = { pc, stream: null, iceQueue: [] };
  groupCall.peers.set(phone, peer);
  groupCall.participants.add(phone);
  if (groupCall.stream) {
    groupCall.stream.getTracks().forEach((t) => pc.addTrack(t, groupCall.stream));
  }
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendWs({
        kind: 'group-call-signal', groupId: groupCall.groupId, to: phone,
        signal: { type: 'ice', candidate: e.candidate.toJSON() },
      });
    }
  };
  pc.ontrack = (e) => {
    peer.stream = e.streams[0];
    renderGroupCall();
  };
  pc.onconnectionstatechange = () => {
    if (!groupCall || groupCall.peers.get(phone) !== peer) return;
    if (pc.connectionState === 'failed') {
      removeGroupPeer(phone);
      toast('Koneksyon ak ' + contactName(phone) + ' koupe.');
    }
  };
  renderGroupCall();
  return peer;
}
function removeGroupPeer(phone) {
  if (!groupCall) return;
  const peer = groupCall.peers.get(phone);
  if (peer) {
    try { peer.pc.close(); } catch {}
    groupCall.peers.delete(phone);
  }
  groupCall.participants.delete(phone);
  renderGroupCall();
}
function handleGroupCallInvite(msg) {
  const from = msg.from;
  if (!from || isMyPhone(from) || isBlockedPhone(from)) return;
  if (groupCall && String(groupCall.groupId) === String(msg.groupId)) return;
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId)) return;
  if (groupCallBusy()) {
    sendWs({ kind: 'group-call-leave', groupId: msg.groupId, to: from,
      declined: true, reason: 'busy' });
    return;
  }
  const participants = Array.isArray(msg.participants) ? msg.participants : [];
  if (participants.length >= GROUP_CALL_MAX) {
    return toast('Apèl gwoup la plen (maksimòm 4 moun).');
  }
  const group = (state.groups || [])
    .find((g) => String(g.id) === String(msg.groupId));
  pendingGroupInvite = {
    groupId: msg.groupId,
    groupName: msg.groupName || (group ? group.name : 'Gwoup'),
    video: !!msg.video, from, participants,
  };
  $('incoming-group-name').textContent = pendingGroupInvite.groupName;
  $('incoming-group-type').textContent =
    contactName(from) + ' ap envite w nan yon apèl gwoup ' +
    (msg.video ? 'videyo' : 'vwa') + ' (maksimòm 4 moun)…';
  $('incoming-group-call').classList.remove('hidden');
  startRingtone(from);
  clearTimeout(groupInviteTimer);
  groupInviteTimer = setTimeout(() => declineGroupInvite(false), 45000);
}
function clearGroupInvite() {
  pendingGroupInvite = null;
  clearTimeout(groupInviteTimer); groupInviteTimer = null;
  $('incoming-group-call').classList.add('hidden');
  stopRingtone();
}
function declineGroupInvite(notify = true) {
  if (!pendingGroupInvite) return;
  if (notify) {
    sendWs({ kind: 'group-call-leave', groupId: pendingGroupInvite.groupId,
      to: pendingGroupInvite.from, declined: true });
  }
  clearGroupInvite();
}
$('btn-decline-group').addEventListener('click', () => declineGroupInvite(true));
$('btn-accept-group').addEventListener('click', async () => {
  const invite = pendingGroupInvite;
  if (!invite) return;
  clearGroupInvite();
  let stream;
  try { stream = await getLocalStream(invite.video); }
  catch {
    toast('Kamera/mikwo a pa disponib.');
    sendWs({ kind: 'group-call-leave', groupId: invite.groupId,
      to: invite.from, declined: true, reason: 'no-media' });
    return;
  }
  setupGroupCall(invite.groupId, invite.groupName, invite.video, stream,
    [...(invite.participants || []), invite.from]);
  // Patisipan ki deja la yo ap voye offer ba nou (group-call-signal)
  sendWs({ kind: 'group-call-join', groupId: invite.groupId, video: invite.video });
});
async function handleGroupCallJoin(msg) {
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  const from = msg.from;
  if (!from || isMyPhone(from) || groupCall.peers.has(from)) return;
  if (groupCall.participants.size >= GROUP_CALL_MAX) {
    sendWs({ kind: 'group-call-full', groupId: groupCall.groupId, to: from });
    toast(contactName(from) + ' pa ka antre : apèl la plen (maksimòm 4 moun).');
    return;
  }
  const peer = createGroupPeer(from);
  toast(contactName(from) + ' antre nan apèl gwoup la.');
  try {
    const offer = await peer.pc.createOffer();
    await peer.pc.setLocalDescription(offer);
    sendWs({
      kind: 'group-call-signal', groupId: groupCall.groupId, to: from,
      signal: { type: 'offer', sdp: peer.pc.localDescription, video: groupCall.video },
    });
  } catch {}
}
async function flushGroupIce(peer) {
  for (const candidate of peer.iceQueue) {
    try { await peer.pc.addIceCandidate(candidate); } catch {}
  }
  peer.iceQueue = [];
}
async function handleGroupCallSignal(msg) {
  const signal = msg.signal || msg.data;
  const from = msg.from;
  if (!signal || !signal.type || !from || isMyPhone(from)) return;
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  if (signal.type === 'offer') {
    if (!groupCall.peers.has(from) &&
        groupCall.participants.size >= GROUP_CALL_MAX) {
      sendWs({ kind: 'group-call-full', groupId: groupCall.groupId, to: from });
      return toast('Apèl gwoup la plen (maksimòm 4 moun).');
    }
    const peer = createGroupPeer(from);
    try {
      await peer.pc.setRemoteDescription(signal.sdp);
      await flushGroupIce(peer);
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription(answer);
      sendWs({
        kind: 'group-call-signal', groupId: groupCall.groupId, to: from,
        signal: { type: 'answer', sdp: peer.pc.localDescription },
      });
    } catch {}
  } else if (signal.type === 'answer') {
    const peer = groupCall.peers.get(from);
    if (peer) {
      try {
        await peer.pc.setRemoteDescription(signal.sdp);
        await flushGroupIce(peer);
      } catch {}
    }
  } else if (signal.type === 'ice') {
    const peer = groupCall.peers.get(from) || createGroupPeer(from);
    if (peer.pc.remoteDescription) {
      try { await peer.pc.addIceCandidate(signal.candidate); } catch {}
    } else {
      peer.iceQueue.push(signal.candidate);
    }
  }
}
function handleGroupCallLeave(msg) {
  const from = msg.from;
  if (!from || isMyPhone(from)) return;
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId) &&
      pendingGroupInvite.from === from && !msg.declined) {
    clearGroupInvite();
    toast('Apèl gwoup la anile.');
    return;
  }
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  if (msg.declined) {
    toast(contactName(from) + ' refize apèl gwoup la.');
    return;
  }
  if (groupCall.participants.has(from)) {
    removeGroupPeer(from);
    toast(contactName(from) + ' kite apèl gwoup la.');
  }
}
function handleGroupCallFull(msg) {
  toast('Apèl gwoup la plen (maksimòm 4 moun).');
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId)) {
    clearGroupInvite();
  }
  if (groupCall && String(groupCall.groupId) === String(msg.groupId) &&
      groupCall.peers.size === 0) {
    endGroupCall(true);
  }
}
function endGroupCall(notify = true) {
  if (pendingGroupInvite) clearGroupInvite();
  $('group-call-screen').classList.add('hidden');
  if (!groupCall) return;
  if (notify) {
    sendWs({ kind: 'group-call-leave', groupId: groupCall.groupId });
  }
  for (const peer of groupCall.peers.values()) {
    try { peer.pc.close(); } catch {}
  }
  if (groupCall.stream) {
    groupCall.stream.getTracks().forEach((t) => t.stop());
  }
  groupCall = null;
  $('btn-group-mute').classList.remove('off');
  $('btn-group-camera').classList.remove('off');
}
$('btn-group-hangup').addEventListener('click', () => {
  endGroupCall(true);
  toast('Ou kite apèl gwoup la.');
});
$('btn-group-mute').addEventListener('click', () => {
  if (!groupCall || !groupCall.stream) return;
  const track = groupCall.stream.getAudioTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-group-mute').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Mikwo a louvri.' : 'Mikwo a koupe.');
  }
});
$('btn-group-camera').addEventListener('click', () => {
  if (!groupCall || !groupCall.stream) return;
  const track = groupCall.stream.getVideoTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-group-camera').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Kamera a louvri.' : 'Kamera a koupe.');
  }
});
$('btn-group-call-voice').addEventListener('click', () => {
  showScreen('chat');
  startGroupCall(false);
});
$('btn-group-call-video').addEventListener('click', () => {
  showScreen('chat');
  startGroupCall(true);
});

/* ---------------- Live NEVIATALK (1000 abòne) + YouTube/Facebook ----------------
   Siyal WS :
     { kind:'live-signal', liveId, to, signal:{type:'join'|'leave'|'full'|'ended'}
       | {type:'offer'|'answer',sdp} | {type:'ice',candidate} }
     { kind:'live-started', live:{id,title,hostPhone,name,avatar,platform,link} }
     { kind:'live-ended', liveId }
   Animatè a kreye yon RTCPeerConnection pou chak espektatè
   (maksimòm 10 espektatè). */
const LIVE_MAX_VIEWERS = 10;
let liveSession = null; // { role:'host'|'viewer', id, title, stream, peers:Map, pc, hostPhone, iceQueue }
let liveEligibility = null;
let activeLives = [];
let liveBannerTimer = null;
function openLiveScreen() {
  showScreen('live');
  refreshLiveScreen();
}
async function refreshLiveScreen() {
  loadLiveEligibility().catch(() => {});
  loadActiveLives().catch(() => {});
}
async function loadLiveEligibility() {
  try {
    const data = await api('/live/eligibility');
    liveEligibility = {
      followers: data.followers != null ? data.followers
        : (data.followersCount || 0),
      required: data.required || 1000,
      eligible: !!data.eligible,
    };
  } catch (e) {
    if (e.status === 401) throw e;
    liveEligibility = null;
  }
  renderLiveEligibility();
}
function renderLiveEligibility() {
  const label = $('live-progress-label');
  const bar = $('live-progress-bar');
  const note = $('live-eligibility-note');
  const btn = $('btn-start-live');
  if (!liveEligibility) {
    label.textContent = 'Pa ka verifye abòne w yo kounye a.';
    bar.style.width = '0%';
    note.textContent = 'Verifye koneksyon w epi peze ↻ anlè a.';
    btn.disabled = true;
    return;
  }
  const { followers, required, eligible } = liveEligibility;
  label.textContent = followers + ' / ' + required + ' abòne pou live NEVIATALK';
  bar.style.width = Math.min(100, Math.round(followers * 100 / required)) + '%';
  if (eligible) {
    note.textContent = '✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».';
    btn.disabled = false;
    btn.textContent = '🔴 Kòmanse live';
  } else {
    note.textContent = 'Ou bezwen ' + required + ' abòne pou w fè live dirèkteman ' +
      'sou NEVIATALK. Ou manke ' + Math.max(0, required - followers) +
      ' abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.';
    btn.disabled = true;
    btn.textContent = '🔴 Kòmanse live (' + required + ' abòne obligatwa)';
  }
}
function liveHostPhone(live) {
  return live.hostPhone || live.phone || live.createdBy ||
    (live.host && live.host.phone) || null;
}
function liveHostName(live) {
  return personName(live.name || live.hostName ||
    (live.host && live.host.name) ||
    (liveHostPhone(live) ? contactName(liveHostPhone(live)) : ''));
}
async function loadActiveLives() {
  try {
    const data = await api('/live/active');
    activeLives = data.lives || data.active || data.list || [];
  } catch (e) {
    if (e.status === 401) throw e;
    activeLives = [];
  }
  renderActiveLives();
}
function renderActiveLives() {
  const list = $('live-active-list');
  if (!list) return;
  list.innerHTML = '';
  for (const live of activeLives) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    const platform = live.platform || 'neviatalk';
    const platformLabel = platform === 'youtube' ? 'YouTube'
      : platform === 'facebook' ? 'Facebook' : 'NEVIATALK';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' +
      avatarInner({ name: liveHostName(live), avatar: live.avatar ||
        (live.host && live.host.avatar) }) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(live.title || 'Live') + '</span>' +
      '<div class="contact-status">🔴 ' + escapeHtml(liveHostName(live)) +
      ' · ' + platformLabel +
      (live.viewerCount != null ? ' · ' + live.viewerCount + ' espektatè' : '') +
      '</div></span><span class="live-row-badge">LIVE</span>';
    const btn = document.createElement('button');
    btn.className = 'follow-btn-small';
    const mine = isMyPhone(liveHostPhone(live));
    btn.textContent = mine ? 'Pa w' : (platform === 'neviatalk' ? 'Gade' : 'Ouvri');
    btn.disabled = mine;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (platform === 'neviatalk') joinLive(live);
      else if (live.link) window.open(live.link, '_system');
    });
    row.appendChild(btn);
    row.addEventListener('click', () => {
      if (!mine && platform === 'neviatalk') joinLive(live);
      else if (!mine && live.link) window.open(live.link, '_system');
    });
    list.appendChild(row);
  }
  $('live-active-empty').classList.toggle('hidden', activeLives.length > 0);
}
function showLiveOverlay(title, status, actionLabel) {
  $('live-screen-title').textContent = '🔴 ' + title;
  $('live-screen-status').textContent = status;
  $('live-screen-action-label').textContent = actionLabel;
  $('live-screen').classList.remove('hidden');
}
function updateLiveHostStatus() {
  if (!liveSession || liveSession.role !== 'host') return;
  $('live-screen-status').textContent =
    liveSession.peers.size + ' espektatè · maksimòm ' + LIVE_MAX_VIEWERS +
    ' espektatè';
}
async function startLive() {
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  if (!liveEligibility || !liveEligibility.eligible) {
    return toast('Ou bezwen 1000 abòne pou live NEVIATALK.');
  }
  const title = $('live-title').value.trim() || 'Live mwen';
  let stream;
  try { stream = await getLocalStream(true); }
  catch {
    return toast('Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.');
  }
  const btn = $('btn-start-live');
  btn.disabled = true; btn.textContent = 'Ap kòmanse live la…';
  try {
    const data = await api('/live/start', {
      method: 'POST', body: { title, platform: 'neviatalk' },
    });
    const live = data.live || data;
    liveSession = {
      role: 'host', id: live.id, title: live.title || title,
      stream, peers: new Map(), pc: null, hostPhone: state.me.phone,
      iceQueue: [],
    };
    const video = $('live-video');
    video.muted = true;
    video.srcObject = stream;
    showLiveOverlay(liveSession.title, '', 'Fini live la');
    updateLiveHostStatus();
    toast('Ou an live 🔴 Abòne w yo ap resevwa anons la.');
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    toast(e.message);
  }
  btn.disabled = !(liveEligibility && liveEligibility.eligible);
  renderLiveEligibility();
}
async function joinLive(live) {
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  const hostPhone = liveHostPhone(live);
  liveSession = {
    role: 'viewer', id: live.id, title: live.title || 'Live',
    stream: null, peers: new Map(), pc: null, hostPhone, iceQueue: [],
  };
  try {
    const data = await api('/live/' + encodeURIComponent(live.id) + '/join',
      { method: 'POST' });
    const video = $('live-video');
    video.muted = false;
    video.srcObject = null;
    showLiveOverlay(liveSession.title,
      'Ap konekte ak live ' + liveHostName(live) + '…' +
      (data.viewerCount != null ? ' · ' + data.viewerCount + ' espektatè' : ''),
      'Kite live la');
    if (hostPhone) {
      sendWs({ kind: 'live-signal', liveId: live.id, to: hostPhone,
        signal: { type: 'join' } });
    }
  } catch (e) {
    cleanupLiveLocal();
    toast(e.message);
  }
}
function createLiveHostPeer(viewerPhone) {
  let peer = liveSession.peers.get(viewerPhone);
  if (peer) return peer;
  const pc = new RTCPeerConnection(RTC_CONFIG);
  peer = { pc, iceQueue: [] };
  liveSession.peers.set(viewerPhone, peer);
  if (liveSession.stream) {
    liveSession.stream.getTracks()
      .forEach((t) => pc.addTrack(t, liveSession.stream));
  }
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendWs({ kind: 'live-signal', liveId: liveSession.id, to: viewerPhone,
        signal: { type: 'ice', candidate: e.candidate.toJSON() } });
    }
  };
  pc.onconnectionstatechange = () => {
    if (!liveSession || liveSession.peers.get(viewerPhone) !== peer) return;
    if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) {
      try { pc.close(); } catch {}
      liveSession.peers.delete(viewerPhone);
      updateLiveHostStatus();
    }
  };
  updateLiveHostStatus();
  return peer;
}
async function flushLiveIce(peer) {
  for (const candidate of peer.iceQueue) {
    try { await peer.pc.addIceCandidate(candidate); } catch {}
  }
  peer.iceQueue = [];
}
async function handleLiveSignal(msg) {
  const signal = msg.signal || msg.data;
  const from = msg.from;
  if (!signal || !signal.type || !from || isMyPhone(from)) return;
  if (!liveSession || String(liveSession.id) !== String(msg.liveId)) return;
  if (liveSession.role === 'host') {
    if (signal.type === 'join') {
      if (!liveSession.peers.has(from) &&
          liveSession.peers.size >= LIVE_MAX_VIEWERS) {
        sendWs({ kind: 'live-signal', liveId: liveSession.id, to: from,
          signal: { type: 'full' } });
        return toast('Live la plen (maksimòm ' + LIVE_MAX_VIEWERS + ' espektatè).');
      }
      const alreadyPeer = liveSession.peers.has(from);
      const peer = createLiveHostPeer(from);
      if (alreadyPeer && peer.pc.signalingState !== 'stable') return;
      try {
        const offer = await peer.pc.createOffer();
        await peer.pc.setLocalDescription(offer);
        sendWs({ kind: 'live-signal', liveId: liveSession.id, to: from,
          signal: { type: 'offer', sdp: peer.pc.localDescription } });
      } catch {}
      toast(contactName(from) + ' antre nan live la 🔴');
    } else if (signal.type === 'answer') {
      const peer = liveSession.peers.get(from);
      if (peer) {
        try {
          await peer.pc.setRemoteDescription(signal.sdp);
          await flushLiveIce(peer);
        } catch {}
      }
    } else if (signal.type === 'ice') {
      const peer = liveSession.peers.get(from) || createLiveHostPeer(from);
      if (peer.pc.remoteDescription) {
        try { await peer.pc.addIceCandidate(signal.candidate); } catch {}
      } else peer.iceQueue.push(signal.candidate);
    } else if (signal.type === 'leave') {
      const peer = liveSession.peers.get(from);
      if (peer) {
        try { peer.pc.close(); } catch {}
        liveSession.peers.delete(from);
        updateLiveHostStatus();
      }
    }
    return;
  }
  // Espektatè
  if (signal.type === 'offer') {
    if (!liveSession.pc) {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      liveSession.pc = pc;
      pc.onicecandidate = (e) => {
        if (e.candidate && liveSession && liveSession.hostPhone) {
          sendWs({ kind: 'live-signal', liveId: liveSession.id,
            to: liveSession.hostPhone,
            signal: { type: 'ice', candidate: e.candidate.toJSON() } });
        }
      };
      pc.ontrack = (e) => {
        $('live-video').srcObject = e.streams[0];
        $('live-screen-status').textContent =
          '🔴 An dirèk — ' + liveSession.title;
      };
    }
    try {
      await liveSession.pc.setRemoteDescription(signal.sdp);
      await flushLiveIce(liveSession);
      const answer = await liveSession.pc.createAnswer();
      await liveSession.pc.setLocalDescription(answer);
      sendWs({ kind: 'live-signal', liveId: liveSession.id,
        to: liveSession.hostPhone,
        signal: { type: 'answer', sdp: liveSession.pc.localDescription } });
    } catch {}
  } else if (signal.type === 'ice') {
    if (liveSession.pc && liveSession.pc.remoteDescription) {
      try { await liveSession.pc.addIceCandidate(signal.candidate); } catch {}
    } else liveSession.iceQueue.push(signal.candidate);
  } else if (signal.type === 'full') {
    toast('Live la plen (maksimòm ' + LIVE_MAX_VIEWERS + ' espektatè).');
    endLiveSession(true);
  } else if (signal.type === 'ended') {
    toast('Live la fini.');
    cleanupLiveLocal();
    if (!$('screen-live').classList.contains('hidden')) loadActiveLives().catch(() => {});
  }
}
function cleanupLiveLocal() {
  $('live-screen').classList.add('hidden');
  $('live-video').srcObject = null;
  if (!liveSession) return;
  for (const peer of liveSession.peers.values()) {
    try { peer.pc.close(); } catch {}
  }
  if (liveSession.pc) { try { liveSession.pc.close(); } catch {} }
  if (liveSession.stream) {
    liveSession.stream.getTracks().forEach((t) => t.stop());
  }
  liveSession = null;
}
function endLiveSession(notify = true) {
  if (!liveSession) { cleanupLiveLocal(); return; }
  const session = liveSession;
  if (notify && session.id) {
    if (session.role === 'host') {
      for (const viewerPhone of session.peers.keys()) {
        sendWs({ kind: 'live-signal', liveId: session.id, to: viewerPhone,
          signal: { type: 'ended' } });
      }
      api('/live/' + encodeURIComponent(session.id) + '/end',
        { method: 'POST' }).catch(() => {});
    } else {
      if (session.hostPhone) {
        sendWs({ kind: 'live-signal', liveId: session.id,
          to: session.hostPhone, signal: { type: 'leave' } });
      }
      api('/live/' + encodeURIComponent(session.id) + '/join',
        { method: 'DELETE' }).catch(() => {});
    }
  }
  cleanupLiveLocal();
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
    loadLiveEligibility().catch(() => {});
  }
}
$('btn-live-end').addEventListener('click', () => {
  const wasHost = liveSession && liveSession.role === 'host';
  endLiveSession(true);
  toast(wasHost ? 'Live la fini.' : 'Ou kite live la.');
});
$('btn-start-live').addEventListener('click', startLive);
$('btn-back-live').addEventListener('click', () => switchTab('diskisyon'));
$('btn-refresh-live').addEventListener('click', refreshLiveScreen);
$('menu-live').addEventListener('click', openLiveScreen);
$('btn-open-live-estati').addEventListener('click', openLiveScreen);
$('btn-open-live-settings').addEventListener('click', openLiveScreen);
function handleLiveStarted(msg) {
  const live = msg.live || msg;
  if (isMyPhone(liveHostPhone(live)) || isBlockedPhone(liveHostPhone(live))) return;
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
  }
  // Pa deranje moun nan pandan yon apèl / live
  if (groupCallBusy()) return;
  const banner = $('live-banner');
  banner.textContent = '🔴 ' + liveHostName(live) + ' ap fè live : ' +
    (live.title || 'Live') + ' — peze pou w gade';
  banner.classList.remove('hidden');
  clearTimeout(liveBannerTimer);
  liveBannerTimer = setTimeout(() => banner.classList.add('hidden'), 10000);
}
$('live-banner').addEventListener('click', () => {
  $('live-banner').classList.add('hidden');
  openLiveScreen();
});
function handleLiveEnded(msg) {
  const liveId = msg.liveId || (msg.live && msg.live.id) || msg.id;
  $('live-banner').classList.add('hidden');
  if (liveSession && liveSession.role === 'viewer' &&
      String(liveSession.id) === String(liveId)) {
    toast('Live la fini.');
    cleanupLiveLocal();
  }
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
  }
}

/* ---- Live YouTube / Facebook : lyen + anons (streaming la fèt la-bas) ---- */
function liveLinkKey(platform) {
  return platform === 'youtube' ? 'live_youtube_link' : 'live_facebook_link';
}
function getLiveLink(platform) {
  return store.get(liveLinkKey(platform), '') || '';
}
function validateLiveLink(platform, url) {
  let parsed;
  try { parsed = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(parsed.protocol)) return false;
  const host = parsed.hostname.toLowerCase();
  if (platform === 'youtube') {
    return host === 'youtu.be' || host.endsWith('youtube.com');
  }
  return host === 'fb.watch' || host.endsWith('facebook.com');
}
function readLiveLinkInput(platform) {
  const input = $(platform === 'youtube' ? 'set-live-youtube' : 'set-live-facebook');
  const fromInput = input ? input.value.trim() : '';
  return fromInput || getLiveLink(platform);
}
$('btn-save-live-links').addEventListener('click', () => {
  const youtube = $('set-live-youtube').value.trim();
  const facebook = $('set-live-facebook').value.trim();
  if (youtube && !validateLiveLink('youtube', youtube)) {
    return toast('Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).');
  }
  if (facebook && !validateLiveLink('facebook', facebook)) {
    return toast('Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).');
  }
  store.set('live_youtube_link', youtube);
  store.set('live_facebook_link', facebook);
  toast('Lyen live yo anrejistre ✅');
});
async function shareExternalLive(platform) {
  const label = platform === 'youtube' ? 'YouTube' : 'Facebook';
  const link = readLiveLinkInput(platform);
  if (!link) {
    toast('Mete lyen live ' + label + ' ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).');
    if ($('screen-settings').classList.contains('hidden')) openSettings('live');
    return;
  }
  if (!validateLiveLink(platform, link)) {
    return toast('Lyen ' + label + ' la pa valab. Verifye l nan Anviwònman.');
  }
  store.set(liveLinkKey(platform), link);
  const text = '🔴 Mwen an live sou ' + label + ' kounye a ! Vin gade : ' + link;
  let shared = [];
  // 1) Anons sou sèvè a (live ekstèn)
  try {
    await api('/live/start', {
      method: 'POST',
      body: { title: 'Live mwen sou ' + label, platform, link },
    });
    shared.push('anons live');
  } catch {}
  // 2) Piblikasyon nan chèn mwen an (si m genyen)
  try {
    await loadChannels();
    const mine = (state.channels || []).find((c) => channelIsMine(c));
    if (mine) {
      await api('/channels/' + encodeURIComponent(mine.id) + '/posts', {
        method: 'POST', body: { type: 'text', content: text },
      });
      shared.push('chèn ou a');
    }
  } catch {}
  // 3) Estati tèks ak lyen an
  try {
    await api('/status', { method: 'POST', body: { type: 'text', content: text } });
    shared.push('estati w');
    loadStatuses().catch(() => {});
  } catch {}
  if (shared.length) {
    toast('Live ' + label + ' ou a pataje (' + shared.join(' + ') +
      ') ✅ Kòmanse live la nan app ' + label + ' la.');
  } else {
    toast('Pa ka pataje live la kounye a. Verifye koneksyon w.');
  }
}
$('btn-share-live-youtube').addEventListener('click', () => shareExternalLive('youtube'));
$('btn-share-live-facebook').addEventListener('click', () => shareExternalLive('facebook'));
$('btn-live-share-youtube').addEventListener('click', () => shareExternalLive('youtube'));
$('btn-live-share-facebook').addEventListener('click', () => shareExternalLive('facebook'));
$('btn-live-links-settings').addEventListener('click', () => openSettings('live'));

/* ---- Anviwònman 1.7.0 : rafrechi libele yo ---- */
function updateSettings170() {
  const ringLabel = $('ringtone-default-label');
  if (ringLabel) {
    ringLabel.textContent = 'Sonri pa defo : ' +
      ringtoneChoiceLabel(getRingtoneChoice(null));
  }
  const lockLabel = $('lock-settings-label');
  if (lockLabel) {
    const count = getLockedChats().length;
    lockLabel.textContent = hasLockPin()
      ? 'PIN aktif · ' + count + ' konvèsasyon verouye (sou telefòn sa a sèlman).'
      : 'Ou poko mete PIN.';
  }
  const setPinBtn = $('btn-lock-set-pin');
  if (setPinBtn) {
    setPinBtn.textContent = hasLockPin() ? '🔒 Chanje PIN' : '🔒 Mete PIN';
  }
  const removePinBtn = $('btn-lock-remove-pin');
  if (removePinBtn) removePinBtn.classList.toggle('hidden', !hasLockPin());
  const youtubeInput = $('set-live-youtube');
  if (youtubeInput && document.activeElement !== youtubeInput) {
    youtubeInput.value = getLiveLink('youtube');
  }
  const facebookInput = $('set-live-facebook');
  if (facebookInput && document.activeElement !== facebookInput) {
    facebookInput.value = getLiveLink('facebook');
  }
}

/* ============================================================
   1.8.0 : BLOKE / LIS NWA, VI PRIVE ESTATI, REPATAJE,
   MANSYON, MODIFYE MESAJ, POLIS, KOULÈ APP LA
   ============================================================ */

/* ---------------- Bloke kontak + Lis nwa ---------------- */
function isBlockedPhone(phone) {
  return !!phone && blockedList.some((b) => samePhone(b.phone, phone));
}
async function loadBlocks() {
  if (!state.token) return;
  const data = await api('/blocks');
  blockedList = Array.isArray(data.blocked) ? data.blocked : [];
  updateBlockedSettingsLabel();
  renderBlockedList();
  renderChats();
  renderContacts();
  renderApel();
  if (state.statuses.length) renderStatuses();
  if (state.currentGroup) renderMessages();
}
function updateBlockedSettingsLabel() {
  const el = $('blocked-count-label');
  if (el) el.textContent = blockedList.length + ' moun bloke';
}
function renderBlockedList() {
  const list = $('blocked-list');
  if (!list) return;
  list.innerHTML = '';
  for (const b of blockedList) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(b) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(personName(b)) + '</span></span>';
    const btn = document.createElement('button');
    btn.className = 'unblock-btn';
    btn.textContent = 'Debloke';
    btn.addEventListener('click', () => unblockContact(b.phone, personName(b)));
    row.appendChild(btn);
    list.appendChild(row);
  }
  $('blocked-empty').classList.toggle('hidden', blockedList.length > 0);
}
function refreshAfterBlockChange() {
  renderChats();
  renderContacts();
  renderApel();
  renderStatuses();
  updateBlockedSettingsLabel();
  renderBlockedList();
  if (currentProfile) renderUserProfile();
  updateChatMenu170();
}
async function blockContact(phone, name) {
  if (!phone || isMyPhone(phone)) return;
  const who = name || contactName(phone);
  const ok = confirm(trText('Bloke ') + who + trText(
    ' ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.'));
  if (!ok) return;
  try {
    await api('/block/' + encodeURIComponent(phone), { method: 'POST' });
    if (!isBlockedPhone(phone)) {
      blockedList.push({ phone, name: who, avatar: null, createdAt: Date.now() });
    }
    const wasCurrentPeer = state.currentPeer && samePhone(state.currentPeer.phone, phone);
    const wasProfile = currentProfile && samePhone(currentProfile.phone, phone) &&
      !$('screen-user-profile').classList.contains('hidden');
    if (wasCurrentPeer) { state.currentPeer = null; state.messages = []; }
    refreshAfterBlockChange();
    loadBlocks().catch(() => {});
    if (wasCurrentPeer || wasProfile) switchTab('diskisyon');
    toast('Ou bloke ' + who + '.');
  } catch (e) { toast(e.message); }
}
async function unblockContact(phone, name) {
  if (!phone) return;
  const who = name || contactName(phone);
  const ok = confirm(trText('Debloke ') + who + trText(
    ' ? Moun sa a ap ka voye w mesaj epi rele w ankò.'));
  if (!ok) return;
  try {
    await api('/block/' + encodeURIComponent(phone), { method: 'DELETE' });
    blockedList = blockedList.filter((b) => !samePhone(b.phone, phone));
    refreshAfterBlockChange();
    loadBlocks().catch(() => {});
    loadContacts().catch(() => {});
    loadConversations().catch(() => {});
    toast('Ou debloke ' + who + '.');
  } catch (e) { toast(e.message); }
}
function toggleBlockContact(phone, name) {
  if (isBlockedPhone(phone)) unblockContact(phone, name);
  else blockContact(phone, name);
}
$('chat-menu-block').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  if (state.currentPeer) {
    toggleBlockContact(state.currentPeer.phone, personName(state.currentPeer));
  }
});
$('btn-profile-block').addEventListener('click', () => {
  if (currentProfile) toggleBlockContact(currentProfile.phone, personName(currentProfile));
});
$('btn-open-blocked').addEventListener('click', async () => {
  renderBlockedList();
  showScreen('blocked');
  $('blocked-loading').classList.remove('hidden');
  try { await loadBlocks(); } catch (e) { toast(e.message); }
  $('blocked-loading').classList.add('hidden');
});
$('btn-back-blocked').addEventListener('click', () => openSettings('contacts'));

/* ---------------- Chwazi plizyè (vi prive / mansyon) ---------------- */
let multiPicker = null; // { items, selected:Set, onDone }
function openMultiPicker(options) {
  multiPicker = {
    items: options.items || [],
    selected: new Set(options.selected || []),
    onDone: options.onDone,
  };
  $('pick-multi-title').textContent = options.title || '';
  $('pick-multi-note').textContent = options.note || '';
  $('pick-multi-search').value = '';
  renderMultiPicker();
  $('pick-multi-overlay').classList.remove('hidden');
}
function closeMultiPicker() {
  $('pick-multi-overlay').classList.add('hidden');
  multiPicker = null;
}
function renderMultiPicker() {
  if (!multiPicker) return;
  const q = $('pick-multi-search').value.trim().toLowerCase();
  const list = $('pick-multi-list');
  list.innerHTML = '';
  let shown = 0;
  for (const item of multiPicker.items) {
    if (q && !(item.name || '').toLowerCase().includes(q)) continue;
    shown++;
    const selected = multiPicker.selected.has(item.key);
    const row = document.createElement('button');
    row.className = 'pick-row' + (selected ? ' selected' : '');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + item.avatarHtml + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(item.name) +
      '</span><div class="contact-status">' + escapeHtml(item.sub || '') + '</div></span>' +
      '<span class="pick-check">' + (selected ? '✓' : '') + '</span>';
    row.addEventListener('click', () => {
      if (multiPicker.selected.has(item.key)) multiPicker.selected.delete(item.key);
      else multiPicker.selected.add(item.key);
      renderMultiPicker();
    });
    list.appendChild(row);
  }
  $('pick-multi-empty').classList.toggle('hidden', shown > 0);
  $('pick-multi-count').textContent = multiPicker.selected.size + ' chwazi';
}
$('pick-multi-search').addEventListener('input', renderMultiPicker);
$('btn-close-pick-multi').addEventListener('click', closeMultiPicker);
$('pick-multi-overlay').addEventListener('click', (e) => {
  if (e.target === $('pick-multi-overlay')) closeMultiPicker();
});
$('btn-pick-multi-done').addEventListener('click', () => {
  if (!multiPicker) return;
  const chosen = multiPicker.items.filter((i) => multiPicker.selected.has(i.key));
  const onDone = multiPicker.onDone;
  if (onDone && onDone(chosen) === false) return; // rete louvri (validasyon)
  closeMultiPicker();
});
function contactPickerItems() {
  return state.contacts
    .filter((c) => !isBlockedPhone(c.phone) && !isMyPhone(c.phone))
    .map((c) => ({
      key: 'u:' + c.phone, type: 'user', phone: c.phone,
      name: personName(c), avatarHtml: avatarInner(c),
      sub: c.online ? 'An liy' : fmtLastSeen(c.lastSeen),
    }));
}

/* ---------------- Vi prive estati ---------------- */
function audienceLabel() {
  const n = (statusPrivacy.phones || []).length;
  if (statusPrivacy.mode === 'contacts') return 'Kontak mwen yo';
  if (statusPrivacy.mode === 'except') return 'Eksepte ' + n + ' kontak';
  if (statusPrivacy.mode === 'only') return 'Sèlman ' + n + ' kontak';
  return 'Tout moun';
}
function updateAudienceLabels() {
  const label = audienceLabel();
  const entry = $('btn-status-privacy');
  if (entry) entry.textContent = '👁 Vi prive estati : ' + label;
  for (const id of ['btn-audience-text', 'btn-audience-photo',
      'btn-audience-video', 'btn-audience-audio']) {
    const btn = $(id);
    if (btn) btn.textContent = '👁 Odyans : ' + label;
  }
  for (const btn of document.querySelectorAll('.privacy-option')) {
    btn.classList.toggle('selected', btn.dataset.privacyMode === statusPrivacy.mode);
  }
}
async function loadStatusPrivacy() {
  if (!state.token) return;
  const data = await api('/status-privacy');
  if (data && ['all', 'contacts', 'except', 'only'].includes(data.mode)) {
    statusPrivacy = {
      mode: data.mode,
      phones: Array.isArray(data.phones) ? data.phones : [],
    };
  }
  updateAudienceLabels();
}
async function saveStatusPrivacy(mode, phones) {
  await api('/status-privacy', { method: 'POST', body: { mode, phones } });
  statusPrivacy = { mode, phones };
  updateAudienceLabels();
  toast('Vi prive estati a anrejistre ✅');
}
function openStatusPrivacy() {
  updateAudienceLabels();
  $('status-privacy-overlay').classList.remove('hidden');
  loadStatusPrivacy().catch(() => {});
}
function closeStatusPrivacy() { $('status-privacy-overlay').classList.add('hidden'); }
$('btn-status-privacy').addEventListener('click', openStatusPrivacy);
for (const id of ['btn-audience-text', 'btn-audience-photo',
    'btn-audience-video', 'btn-audience-audio']) {
  $(id).addEventListener('click', openStatusPrivacy);
}
$('btn-close-status-privacy').addEventListener('click', closeStatusPrivacy);
$('status-privacy-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-privacy-overlay')) closeStatusPrivacy();
});
for (const btn of document.querySelectorAll('.privacy-option')) {
  btn.addEventListener('click', async () => {
    const mode = btn.dataset.privacyMode;
    if (mode === 'all' || mode === 'contacts') {
      try {
        await saveStatusPrivacy(mode, []);
        closeStatusPrivacy();
      } catch (e) { toast(e.message); }
      return;
    }
    // Eksepte... / Sèlman... : chwazi kontak yo
    try { await loadContacts(); } catch {}
    const preselected = statusPrivacy.mode === mode
      ? (statusPrivacy.phones || []).map((phone) => {
          const found = state.contacts.find((c) => samePhone(c.phone, phone));
          return 'u:' + (found ? found.phone : phone);
        })
      : [];
    openMultiPicker({
      title: mode === 'except' ? 'Eksepte moun sa yo' : 'Sèlman moun sa yo',
      note: mode === 'except'
        ? 'Moun ou chwazi yo pa ap wè estati w yo.'
        : 'Sèlman moun ou chwazi yo ap wè estati w yo.',
      items: contactPickerItems(),
      selected: preselected,
      onDone: (chosen) => {
        if (mode === 'only' && !chosen.length) {
          toast('Chwazi omwen yon kontak pou « Sèlman... ».');
          return false;
        }
        saveStatusPrivacy(mode, chosen.map((i) => i.phone))
          .then(closeStatusPrivacy)
          .catch((e) => toast(e.message));
        return true;
      },
    });
  });
}

/* ---------------- Mansyon nan estati ---------------- */
function clearStatusMentions() {
  statusMentions = [];
  renderMentionChips();
}
function renderMentionChips() {
  for (const id of ['mention-chips-text', 'mention-chips-photo', 'mention-chips-video']) {
    const box = $(id);
    if (!box) continue;
    box.innerHTML = '';
    statusMentions.forEach((m, index) => {
      const chip = document.createElement('span');
      chip.className = 'mention-chip';
      const label = document.createElement('span');
      label.setAttribute('data-no-i18n', '');
      label.textContent = '@' + m.name;
      const x = document.createElement('button');
      x.className = 'chip-x';
      x.textContent = '✕';
      x.title = 'Retire mansyon an';
      x.setAttribute('aria-label', 'Retire mansyon an');
      x.addEventListener('click', () => {
        statusMentions.splice(index, 1);
        renderMentionChips();
      });
      chip.appendChild(label);
      chip.appendChild(x);
      box.appendChild(chip);
    });
  }
  for (const id of ['btn-mention-text', 'btn-mention-photo', 'btn-mention-video']) {
    const btn = $(id);
    if (btn) {
      btn.textContent = '@ Mansyone' +
        (statusMentions.length ? ' (' + statusMentions.length + ')' : '');
    }
  }
}
async function openMentionPicker() {
  try { await Promise.all([loadContacts(), loadGroups()]); } catch {}
  const groupItems = (state.groups || []).map((g) => ({
    key: 'g:' + g.id, type: 'group', groupId: g.id,
    name: g.name, avatarHtml: entityAvatarInner(g, '👥'),
    sub: '👥 Gwoup · ' + (g.memberCount || 0) + ' manm',
  }));
  openMultiPicker({
    title: 'Mansyone nan estati a',
    note: 'Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.',
    items: [...contactPickerItems(), ...groupItems],
    selected: statusMentions.map((m) =>
      m.type === 'user' ? 'u:' + m.phone : 'g:' + m.groupId),
    onDone: (chosen) => {
      statusMentions = chosen.map((i) => i.type === 'user'
        ? { type: 'user', phone: i.phone, name: i.name }
        : { type: 'group', groupId: i.groupId, name: i.name });
      renderMentionChips();
      return true;
    },
  });
}
for (const id of ['btn-mention-text', 'btn-mention-photo', 'btn-mention-video']) {
  $(id).addEventListener('click', openMentionPicker);
}
function renderViewerMentions(s) {
  const box = $('viewer-mentions');
  box.innerHTML = '';
  for (const m of s.mentions || []) {
    if (!m || !m.name) continue;
    const chip = document.createElement('button');
    chip.className = 'mention-chip';
    chip.setAttribute('data-no-i18n', '');
    chip.textContent = '@' + m.name;
    chip.addEventListener('click', async () => {
      if (m.type === 'group') {
        let group = (state.groups || []).find(
          (g) => String(g.id) === String(m.groupId));
        if (!group) {
          try { await loadGroups(); } catch {}
          group = (state.groups || []).find(
            (g) => String(g.id) === String(m.groupId));
        }
        if (!group) return toast('Gwoup sa a pa disponib.');
        closeStatusViewer();
        openGroupChat(group);
      } else if (m.phone) {
        closeStatusViewer();
        openUserProfile(m.phone, 'status');
      }
    });
    box.appendChild(chip);
  }
}
function handleStatusMention(msg) {
  if (msg.fromPhone && isBlockedPhone(msg.fromPhone)) return;
  const who = msg.fromName || (msg.fromPhone ? contactName(msg.fromPhone) : 'Yon moun');
  const text = msg.groupName
    ? who + ' mansyone gwoup ' + msg.groupName + ' nan estati li 📣'
    : who + ' mansyone w nan estati li 📣';
  loadStatuses().catch(() => {});
  toast(text, () => switchTab('estati'));
}

/* ---------------- Repataje estati ---------------- */
$('btn-viewer-reshare').addEventListener('click', async () => {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  if (!s || (state.me && s.phone === state.me.phone)) return;
  const btn = $('btn-viewer-reshare');
  btn.disabled = true;
  btn.textContent = 'Ap repataje…';
  try {
    await api('/status/' + encodeURIComponent(s.id) + '/reshare', { method: 'POST' });
    toast('Estati a repataje ✅ Li parèt nan estati pa w kounye a.');
    await loadStatuses().catch(() => {});
  } catch (e) { toast(e.message); }
  btn.disabled = false;
  btn.textContent = '↪️ Repataje';
});

/* ---------------- Modifye mesaj (15 minit) ---------------- */
const EDIT_WINDOW_MS = 15 * 60 * 1000;
function messageEditable(message) {
  const at = new Date(message && message.createdAt).getTime();
  return Number.isFinite(at) && Date.now() - at < EDIT_WINDOW_MS;
}
let editingMessage = null; // { message, groupId|null }
function openEditMessage() {
  if (!menuMessage) return;
  editingMessage = menuMessage;
  $('edit-message-input').value = editingMessage.message.body || '';
  closeMessageMenu();
  $('edit-message-overlay').classList.remove('hidden');
  $('edit-message-input').focus();
}
function closeEditMessage() {
  $('edit-message-overlay').classList.add('hidden');
  editingMessage = null;
}
$('msg-menu-edit').addEventListener('click', openEditMessage);
$('btn-close-edit-message').addEventListener('click', closeEditMessage);
$('btn-cancel-edit-message').addEventListener('click', closeEditMessage);
$('edit-message-overlay').addEventListener('click', (e) => {
  if (e.target === $('edit-message-overlay')) closeEditMessage();
});
$('btn-save-edit-message').addEventListener('click', async () => {
  if (!editingMessage) return;
  const { message, groupId } = editingMessage;
  const body = $('edit-message-input').value.trim();
  if (!body) return toast('Mesaj la pa ka vid.');
  if (body === (message.body || '')) return closeEditMessage();
  if (!messageEditable(message)) {
    return toast('15 minit yo pase : ou pa ka modifye mesaj sa a ankò.');
  }
  const btn = $('btn-save-edit-message');
  btn.disabled = true;
  btn.textContent = 'Ap anrejistre…';
  try {
    const path = groupId
      ? '/groups/' + encodeURIComponent(groupId) + '/messages/' +
        encodeURIComponent(message.id)
      : '/messages/' + encodeURIComponent(message.id);
    const data = await api(path, { method: 'PATCH', body: { body } });
    const updated = (data && data.message) || {};
    const local = state.messages.find((x) => String(x.id) === String(message.id));
    if (local) {
      Object.assign(local, updated);
      local.body = updated.body != null ? updated.body : body;
      if (!local.editedAt) local.editedAt = Date.now();
    }
    renderMessages();
    loadConversations().catch(() => {});
    loadGroups().catch(() => {});
    closeEditMessage();
    toast('Mesaj la modifye ✅');
  } catch (e) { toast(e.message); }
  btn.disabled = false;
  btn.textContent = 'Anrejistre';
});
function handleMessageEdited(message) {
  if (!message || message.id == null) return;
  const local = state.messages.find((x) => String(x.id) === String(message.id));
  if (local) {
    Object.assign(local, message);
    renderMessages();
  }
}

/* ---------------- Polis + koulè app la (Anviwònman) ---------------- */
function fontSizeLabel(size) {
  if (size <= 14) return 'Gwosè tèks : Ti';
  if (size >= 18) return 'Gwosè tèks : Gwo';
  return 'Gwosè tèks : Nòmal';
}
function updateAppearanceUI() {
  const font = FONT_PRESETS[store.get('font', 'defo')] ? store.get('font', 'defo') : 'defo';
  let size = parseInt(store.get('font_size', 16), 10);
  if (!(size >= 14 && size <= 19)) size = 16;
  const accent = ACCENT_PRESETS[store.get('accent', 'mov')] ? store.get('accent', 'mov') : 'mov';
  for (const btn of document.querySelectorAll('#font-list .choice-row')) {
    btn.classList.toggle('selected', btn.dataset.font === font);
  }
  const range = $('font-size-range');
  if (range) range.value = size;
  const label = $('font-size-label');
  if (label) label.textContent = fontSizeLabel(size) + ' (' + size + ')';
  for (const btn of document.querySelectorAll('#accent-swatches .accent-swatch')) {
    btn.classList.toggle('selected', btn.dataset.accent === accent);
  }
}
for (const btn of document.querySelectorAll('#font-list .choice-row')) {
  btn.addEventListener('click', () => {
    store.set('font', btn.dataset.font);
    applyAppearance();
    updateAppearanceUI();
  });
}
$('font-size-range').addEventListener('input', (e) => {
  store.set('font_size', parseInt(e.target.value, 10));
  applyAppearance();
  updateAppearanceUI();
});
for (const btn of document.querySelectorAll('#accent-swatches .accent-swatch')) {
  btn.addEventListener('click', () => {
    store.set('accent', btn.dataset.accent);
    applyAppearance();
    updateAppearanceUI();
  });
}
updateAudienceLabels();
renderMentionChips();
updateAppearanceUI();

/* Lang : aplike lang ki sere a epi tradui ekran yo an dirèk */
initCountrySelectors();
initI18n();
