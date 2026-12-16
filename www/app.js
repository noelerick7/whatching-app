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
const APP_VERSION = '2.2.0';
const DOWNLOAD_LINK = 'https://github.com/noelerick7/whatching-app/releases/tag/v2.2.0';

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
   LANG (1.7.2, 13 lang depi 1.9.0) : Kreyòl Ayisyen (pa defo toujou),
   Français, English, Español, Português, Deutsch, Italiano,
   Nederlands, العربية (RTL), 中文, 日本語, 한국어, Русский.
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
/* 1.9.0 : 10 nouvo lang (13 total, Kreyòl pa defo toujou) */
Object.assign(I18N_DICT.fr, {"NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK version 1.9.0 — discutez en temps réel avec les personnes qui ont la même application. Nouveau dans 1.9.0 : 13 langues — Kreyòl Ayisyen (par défaut), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chacun peut mettre l’app dans la langue de sa région. Avant : inscription internationale avec sélecteur de pays, blocage de contacts et liste noire, confidentialité des statuts, repartage et mentions dans les statuts, modification des messages pendant 15 minutes, police du texte, couleur de l’application, logo NEVIATALK, seuls les noms s’affichent, sonnerie par contact, appels de groupe, conversations verrouillées, abonnés et live."});
Object.assign(I18N_DICT.en, {"NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK version 1.9.0 — chat in real time with people who have the same app. New in 1.9.0: 13 languages — Kreyòl Ayisyen (default), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — everyone can set the app to the language of their region. Before: international registration with a country selector, blocking contacts and blacklist, status privacy, resharing and mentions in statuses, editing messages for 15 minutes, text font, app color, NEVIATALK logo, only people’s names are shown, ringtone per contact, group calls, locked conversations, followers and live."});
I18N_DICT.es = {"0 chwazi / 10":"0 seleccionado / 10","0 manm chwazi":"0 miembro seleccionado","Abòne":"Seguidores","Adrès sèvè NEVIATALK la":"Dirección del servidor NEVIATALK","Ajoute estati":"Añadir un estado","Ajoute kontak":"Añadir un contacto","Ajoute kontak la":"Añadir el contacto","Aktalizasyon":"Actualización","Anile":"Cancelar","Anrejistre adrès la":"Guardar la dirección","Anrejistre lyen yo":"Guardar los enlaces","Anrejistre sonri a":"Guardar el tono","Anviwònman":"Ajustes","Ap chaje estati yo…":"Cargando estados…","Ap chaje…":"Cargando…","Ap sone…":"Sonando…","Ap verifye abòne w yo…":"Comprobando tus seguidores…","Apre ›":"Siguiente ›","Apèl":"Llamadas","Apèl ap antre…":"Llamada entrante…","Apèl gwoup":"Llamada grupal","Apèl gwoup ap antre…":"Llamada grupal entrante…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Llamada de conferencia con los miembros del grupo — máximo 4 personas.","Apèl videyo":"Llamada de video","Apèl vwa":"Llamada de voz","Audio":"Audio","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Cambia esta dirección solo si el administrador te da otra. Después de guardarla, la app se reiniciará.","Chanje nimewo a":"Cambiar el número","Chwazi jiska 10 moun oswa gwoup.":"Elige hasta 10 personas o grupos.","Chèn li yo":"Sus canales","Dekonekte":"Cerrar sesión","Dekouvri epi swiv chèn yo":"Descubrir y seguir canales","Deskripsyon":"Descripción","Di sa chèn nan ye…":"Describe el canal…","Diskisyon":"Chats","Efase":"Eliminar","Efase estati a":"Eliminar el estado","Efase tout bagay apre 24 èdtan":"Eliminar todo después de 24 horas","Egzanp : +509 3456 7890":"Ejemplo: +509 3456 7890","Egzanp : Fanmi an":"Ejemplo: La familia","Egzanp : Marie":"Ejemplo: Marie","Egzanp : Nouvèl NEVIATALK":"Ejemplo: Noticias NEVIATALK","Egzanp : Pale sou fanmi an":"Ejemplo: Hablar de la familia","Egzanp : RICKS":"Ejemplo: RICKS","Egzanp : non@egzanp.com":"Ejemplo: nombre@ejemplo.com","Ekri estati ou a isit la…":"Escribe tu estado aquí…","Ekri yon mesaj…":"Escribe un mensaje…","Ekri yon piblikasyon…":"Escribe una publicación…","Email ou":"Tu correo electrónico","Emoji":"Emoji","Enfòmasyon gwoup":"Info. del grupo","Estati":"Estado","Estati foto":"Estado con foto","Fini live la":"Terminar el live","Fond ekran":"Fondo de pantalla","Fond ekran : pa defo":"Fondo de pantalla: predeterminado","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Este fondo se aplica a todas las conversaciones. Puedes poner un fondo especial para una sola conversación desde el menú ⋮ dentro de la conversación.","Foto":"Foto","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"La foto viene de la galería de tu teléfono. Mírala antes de publicarla.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"Tu foto de perfil aparece junto a tu nombre en los contactos, las conversaciones y los estados. Puedes cambiarla cuando quieras.","Fèmen":"Cerrar","Fèmen emoji yo":"Cerrar los emojis","Kite apèl la":"Salir de la llamada","Kite gwoup la":"Salir del grupo","Konfidansyalite":"Privacidad","Konfime epi kreye kont mwen":"Confirmar y crear mi cuenta","Konsènan":"Acerca de","Kont mwen an":"Mi cuenta","Kontak":"Contactos","Koupe kamera a":"Apagar la cámara","Koupe mikwo a":"Silenciar el micrófono","Kreye chèn nan":"Crear el canal","Kreye gwoup la":"Crear el grupo","Kòd konfimasyon":"Código de confirmación","Kòd konfimasyon an ap rive nan email ou a.":"El código de confirmación llegará a tu correo electrónico.","L ap swiv":"Siguiendo","Live NEVIATALK ak live moun w ap swiv yo":"Lives de NEVIATALK y lives de las personas que sigues","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"El live de NEVIATALK se transmite directamente desde tu teléfono (máximo 10 espectadores). Para más gente, haz el live en YouTube/Facebook y comparte el enlace aquí.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"El live de YouTube/Facebook se hace en la app de YouTube o Facebook. NEVIATALK sirve para anunciarlo y compartir el enlace con tus seguidores (en tu canal y en tu estado).","Live k ap fèt kounye a":"Lives en curso","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"El live se hace en la app de YouTube o Facebook; NEVIATALK lo anuncia y comparte el enlace con tus seguidores.","Live pa m (NEVIATALK)":"Mi live (NEVIATALK)","Lyen live Facebook mwen":"Enlace de mi live de Facebook","Lyen live YouTube mwen":"Enlace de mi live de YouTube","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Cuando lo actives, la app buscará en los contactos de tu teléfono a las personas que ya tienen una cuenta NEVIATALK, y aparecerán en la lista de contactos con el nombre que guardaste para ellas.","Maksimòm 4 moun":"Máximo 4 personas","Manm yo":"Miembros","Meni":"Menú","Meni konvèsasyon":"Menú de la conversación","Mesaj":"Mensaje","Mesaj vokal":"Mensaje de voz","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"Los mensajes se eliminan automáticamente del servidor después de 24 horas.","Moun ki gen NEVIATALK":"Personas en NEVIATALK","Moun sa a poko gen chèn.":"Esta persona aún no tiene canal.","Navigasyon prensipal":"Navegación principal","Nimewo telefòn li":"Su número de teléfono","Nimewo telefòn ou":"Tu número de teléfono","Non chèn nan":"Nombre del canal","Non gwoup la":"Nombre del grupo","Non moun nan":"Nombre de la persona","Non ou":"Tu nombre","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"Te enviamos un código de 6 dígitos a tu correo electrónico. Ingrésalo aquí:","Nouvo chèn":"Nuevo canal","Nouvo mesaj":"Nuevo mensaje","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"También puedes poner un tono especial para cada contacto: abre la conversación, toca ⋮ y luego «🔔 Tono de este contacto».","Ou poko mete PIN.":"Aún no has puesto un PIN.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"El PIN y la lista de conversaciones bloqueadas se guardan solo en este teléfono. Las conversaciones bloqueadas no aparecen en la lista de Chats; necesitas el PIN para verlas.","Pa gen anyen ki koresponn ak rechèch la.":"Nada coincide con la búsqueda.","Pa gen kontak ki koresponn ak rechèch la.":"Ningún contacto coincide con la búsqueda.","Pa gen konvèsasyon verouye.":"No hay conversaciones bloqueadas.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"No hay ningún live en curso de las personas que sigues.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Habla con las personas que tienen la misma app: texto, voz, imágenes, documentos, llamadas de video.","Paramèt sèvè a":"Ajustes del servidor","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Toca el botón para grabar tu voz. Puedes escucharla antes de publicarla.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Toca el botón verde cuando estés listo, descarga el archivo y luego instálalo. Tu cuenta y tus mensajes se conservarán.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Mantén presionado el texto para seleccionar la parte que quieres y luego cópiala.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Toca «Comprobar actualización» para ver si hay una nueva versión.","Pibliye":"Publicar","Pibliye estati a":"Publicar el estado","Pibliye foto, videyo oswa audio":"Publicar una foto, un video o un audio","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Publica un estado de texto, foto, audio o video (la foto y el video vienen de la galería). Todas las personas en NEVIATALK lo verán, y desaparecerá automáticamente después de 24 horas.","Poko gen chèn. Kreye premye chèn nan !":"Aún no hay canales. ¡Crea el primer canal!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Aún no hay canales. ¡Toca ➕ arriba para crear el primer canal!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Aún no hay chats. Toca el botón verde abajo a la derecha para empezar un nuevo mensaje, o invita a tus amigos a instalar NEVIATALK.","Poko gen estati. Pibliye premye estati pa w la !":"Aún no hay estados. ¡Publica tu primer estado!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Aún no hay contactos para llamar. Cuando otras personas se registren en NEVIATALK, aparecerán aquí con los botones de llamada.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Aún no hay otras personas registradas. Invita a tus amigos a instalar NEVIATALK y registrarse con su número de teléfono: aparecerán aquí automáticamente.","Poko gen moun ki wè estati sa a.":"Nadie ha visto este estado todavía.","Poko gen piblikasyon nan chèn sa a.":"Aún no hay publicaciones en este canal.","Profil":"Perfil","Profil mwen":"Mi perfil","Rafrechi":"Actualizar","Rakwoché":"Colgar","Refize":"Rechazar","Rele yon kontak an vwa oswa videyo":"Llamar a un contacto por voz o video","Reponn":"Responder","Retire PIN lan":"Quitar el PIN","Retire fond la":"Quitar el fondo","Retire foto a":"Quitar la foto","Retire sonri espesyal la":"Quitar el tono especial","Retounen":"Atrás","Sa w vle di a":"Lo que quieres decir","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Solo el propietario del canal puede publicar aquí. Tú puedes leer las publicaciones.","Sinkronize kontak telefòn mwen":"Sincronizar los contactos de mi teléfono","Son an lè w ap rele epi lè yon apèl ap antre.":"El sonido cuando llamas y cuando entra una llamada.","Son apèl":"Sonido de llamada","Son pèsonèl la sere sou telefòn sa a sèlman.":"El sonido personal se guarda solo en este teléfono.","Soneri apèl":"Tono de llamada","Sonri pa defo : Klasik":"Tono predeterminado: Clásico","Suiv":"Seguir","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Sigue canales para recibir sus publicaciones, o crea tu propio canal.","Sèvè a":"Servidor","Telechaje":"Descargar","Telechaje estati a":"Descargar el estado","Teste son an":"Probar el sonido","Tit live la":"Título del live","Tout kontak ou yo deja nan gwoup la.":"Todos tus contactos ya están en el grupo.","Transfere":"Reenviar","Tèks":"Texto","Verifye aktyalizasyon":"Comprobar actualización","Vibre pandan l ap sone":"Vibrar mientras suena","Videyo":"Video","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"El video viene de la galería de tu teléfono (límite ~8 MB). Míralo antes de publicarlo.","Voye":"Enviar","Voye foto oswa dokiman":"Enviar una foto o un documento","Voye kòd konfimasyon an":"Enviar el código de confirmación","Voye vwa a":"Enviar el audio","Yo ap reverouye lè w fèmen app la":"Se volverán a bloquear cuando cierres la app","Yo disparèt apre 24 èdtan":"Desaparecen después de 24 horas","— ap anrejistre…":"— grabando…","‹ Anvan":"‹ Anterior","↪️ Transfere":"↪️ Reenviar","↪️ Transfere bay…":"↪️ Reenviar a…","⚙️ Anviwònman":"⚙️ Ajustes","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Poner mis enlaces de YouTube/Facebook","✏️ Estati tèks":"✏️ Estado de texto","➕ Ajoute kontak":"➕ Añadir un contacto","➕ Ajoute manm":"➕ Añadir un miembro","➕ Nouvo chèn":"➕ Nuevo canal","➡️ Moun m ap swiv":"➡️ Personas que sigo","⬇️ Mete ajou kounye a":"⬇️ Actualizar ahora","⬇️ Telechaje":"⬇️ Descargar","⭕ Estati":"⭕ Estado","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Nueva versión disponible. Puedes actualizar cuando estés listo: la app seguirá funcionando normalmente mientras tanto.","🎤 Estati audio":"🎤 Estado de audio","🎬 Estati videyo":"🎬 Estado de video","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Elegir mi sonido (archivo de audio, 1 MB máximo)","👁 0 moun wè l":"👁 0 personas lo vieron","👁 Moun ki wè estati a":"👁 Personas que vieron el estado","👤 Profil kontak la":"👤 Perfil del contacto","👥 Abòne m yo":"👥 Mis seguidores","👥 Enfòmasyon gwoup":"👥 Info. del grupo","👥 Kontak":"👥 Contactos","👥 Nouvo gwoup":"👥 Nuevo grupo","💬 Voye mesaj":"💬 Enviar un mensaje","📋 Kopye":"📋 Copiar","📋 Kopye tout tèks la":"📋 Copiar todo el texto","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Llamada grupal de voz (máximo 4 personas)","📢 Chèn":"📢 Canales","📢 Nouvo chèn":"📢 Nuevo canal","📤 Pataje live Facebook mwen":"📤 Compartir mi live de Facebook","📤 Pataje live YouTube mwen":"📤 Compartir mi live de YouTube","📤 Pataje lyen telechajman an":"📤 Compartir el enlace de descarga","📷 Chanje foto chèn nan":"📷 Cambiar la foto del canal","📷 Chanje foto gwoup la":"📷 Cambiar la foto del grupo","📷 Chanje foto profil":"📷 Cambiar la foto de perfil","📷 Estati foto":"📷 Estado con foto","📷 Mete foto pa m":"📷 Poner mi foto","📷 Profil mwen":"📷 Mi perfil","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Llamada grupal de video (máximo 4 personas)","🔍 Chèche kontak…":"🔍 Buscar un contacto…","🔍 Chèche…":"🔍 Buscar…","🔒 Konvèsasyon verouye":"🔒 Conversaciones bloqueadas","🔒 Mete PIN":"🔒 Poner un PIN","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Bloquear la conversación","🔔 Chwazi sonri pa defo a":"🔔 Elegir el tono predeterminado","🔔 Sonri":"🔔 Tono","🔔 Sonri kontak sa a":"🔔 Tono de este contacto","🔤 Seleksyone tèks":"🔤 Seleccionar texto","🔴 Kòmanse anrejistre":"🔴 Empezar a grabar","🔴 Kòmanse live":"🔴 Empezar el live","🔴 Live":"🔴 Live","🔴 Live YouTube / Facebook":"🔴 Live de YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Live — empezar o ver un live","🖼️ Chanje fond ekran":"🖼️ Cambiar el fondo de pantalla","🖼️ Fond ekran":"🖼️ Fondo de pantalla","🗑️ Efase":"🗑️ Eliminar","😊 Emoji":"😊 Emoji","🚪 Kite gwoup la":"🚪 Salir del grupo"," (maksimòm 4 moun)…":" (máximo 4 personas)…"," (ou)":" (tú)"," abòne":" seguidores"," abòne obligatwa)":" seguidores necesarios)"," abòne pou live NEVIATALK":" seguidores para el live de NEVIATALK"," abòne pou w fè live dirèkteman ":" seguidores para hacer un live directamente "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" seguidores. Mientras tanto, puedes hacer un live en YouTube/Facebook y compartir el enlace aquí."," ajoute nan gwoup la ✅":" se añadió al grupo ✅"," ajoute nan kontak ou yo ✅":" se añadió a tus contactos ✅"," antre nan apèl gwoup la.":" se unió a la llamada grupal."," antre nan live la 🔴":" se unió al live 🔴"," ap ekri…":" está escribiendo…"," ap envite w nan yon apèl gwoup ":" te invita a una llamada grupal "," ap fè live : ":" está en live: "," chwazi / 10":" seleccionado / 10"," disponib — peze bouton vèt la lè w pare.":" disponible — toca el botón verde cuando estés listo."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" disponible. Puedes actualizar cuando estés listo: la app seguirá funcionando normalmente mientras tanto."," espektatè":" espectadores"," espektatè · maksimòm ":" espectadores · máximo "," espektatè).":" espectadores)."," estati · ":" estados · "," kite apèl gwoup la.":" salió de la llamada grupal."," kontak jwenn sou NEVIATALK.":" contactos encontrados en NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" de tus contactos telefónicos ya tienen una cuenta NEVIATALK — "," kontak telefòn ou sou NEVIATALK.":" de tus contactos telefónicos en NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" conversaciones bloqueadas (solo en este teléfono)."," kounye a ! Vin gade : ":" ahora! Ven a verlo: "," koupe.":" apagado."," kòmanse suiv ou !":" empezó a seguirte!"," la pa valab. Verifye l nan Anviwònman.":" no es válido. Compruébalo en Ajustes."," la.":"."," manm":" miembros"," manm chwazi":" miembro seleccionado"," minit":" minutos"," moun ap swiv":" siguiendo"," moun ap swiv · ":" siguiendo · "," moun l ap swiv":" siguiendo"," moun wè estati sa a":" personas vieron este estado"," moun wè l":" personas lo vieron"," moun · maksimòm 4 moun":" personas · máximo 4 personas"," moun/gwoup ✅":" personas/grupos ✅"," nan gwoup ":" en el grupo "," nan gwoup la":" en el grupo"," nan gwoup la ?":" en el grupo?"," nan yon gwoup":" en un grupo"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" primero (Ajustes → 🔴 Live de YouTube/Facebook)."," ou a pataje (":" compartido ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" no puede unirse: la llamada está llena (máximo 4 personas)."," pa pase.":" no se completó."," poko gen kont NEVIATALK ak nimewo sa a. ":" aún no tiene una cuenta NEVIATALK con este número. "," refize apèl gwoup la.":" rechazó la llamada grupal."," rele w. Peze ▶ pou w teste yon son.":" te está llamando. Toca ▶ para probar un sonido."," retire nan gwoup la.":" fue eliminado del grupo."," retire nan kontak ou yo.":" fue eliminado de tus contactos."," segonn.":" segundos."," · Dènye modifikasyon : ":" · Última modificación: "," · ap tann lòt manm yo…":" · esperando a los demás miembros…"," » kreye ✅":"» creado ✅"," » la ?":"»?"," » la deverouye 🔓":"» desbloqueado 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» bloqueado 🔒 No aparecerá en la lista de Chats."," » la ✅":"» ✅"," » la.":"»."," èdtan":" horas"," — peze pou w gade":" — toca para verlo","<br>Dènye vèsyon an : <strong>":"<br>Última versión: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>Tienes la última versión ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 ¡Hay una nueva versión! Toca el botón verde grande «Actualizar ahora» cuando estés listo.","Adrès la dwe kòmanse ak https://":"La dirección debe empezar con https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Dirección del servidor guardada. La app se reiniciará…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Activado: los mensajes se eliminarán después de 24 horas.","An liy":"En línea","Anrejistre vwa w anvan.":"Graba tu voz primero.","Anrejistreman an vid. Eseye ankò.":"La grabación está vacía. Inténtalo de nuevo.","Antre PIN 4 chif ou a.":"Ingresa tu PIN de 4 dígitos.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Ingresa el código de 6 dígitos aquí. Si aún no lo recibiste, ","Antre menm PIN lan ankò pou w konfime.":"Ingresa el mismo PIN otra vez para confirmar.","Ap anrejistre foto a…":"Guardando la foto…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Invitando a los miembros del grupo… (máximo 4 personas)","Ap konekte ak live ":"Conectando con el live ","Ap konekte…":"Conectando…","Ap konfime…":"Confirmando…","Ap kreye chèn nan…":"Creando el canal…","Ap kreye gwoup la…":"Creando el grupo…","Ap kòmanse live la…":"Iniciando el live…","Ap pibliye…":"Publicando…","Ap transfere…":"Reenviando…","Ap verifye…":"Comprobando…","Ap voye kòd la…":"Enviando el código…","Apèl gwoup la anile.":"La llamada grupal fue cancelada.","Apèl gwoup la plen (maksimòm 4 moun).":"La llamada grupal está llena (máximo 4 personas).","Apèl gwoup videyo (maksimòm 4 moun)":"Llamada grupal de video (máximo 4 personas)","Apèl gwoup vwa (maksimòm 4 moun)":"Llamada grupal de voz (máximo 4 personas)","Apèl la anile.":"La llamada fue cancelada.","Apèl la fini.":"La llamada terminó.","Apèl la koupe.":"La llamada se cortó.","Apèl videyo ak ":"Llamada de video con ","Apèl videyo ap antre…":"Llamada de video entrante…","Apèl vwa ak ":"Llamada de voz con ","Apèl vwa ap antre…":"Llamada de voz entrante…","Ble fonse":"Azul oscuro","Byenveni sou NEVIATALK, ":"Bienvenido a NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Elige al menos un miembro para el grupo.","Chwazi omwen yon moun oswa yon gwoup.":"Elige al menos una persona o un grupo.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Elige un PIN de 4 dígitos. Se guarda solo en este teléfono.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Elige un archivo de audio (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Elige un archivo de video de la galería.","Chwazi yon foto (imaj) nan galri a.":"Elige una foto (imagen) de la galería.","Chwazi yon foto (imaj) pou foto profil la.":"Elige una foto (imagen) para la foto de perfil.","Chwazi yon foto (imaj).":"Elige una foto (imagen).","Chwazi yon foto anvan.":"Elige una foto primero.","Chwazi yon foto, yon videyo oswa yon audio.":"Elige una foto, un video o un audio.","Chwazi yon videyo anvan.":"Elige un video primero.","Chèn NEVIATALK":"Canal de NEVIATALK","Chèn « ":"Canal «","Dans":"Baile","De PIN yo pa menm. Rekòmanse.":"Los dos PIN no coinciden. Empieza de nuevo.","Deverouye ":"Desbloquear ","Deverouye gwoup sa a":"Desbloquear este grupo","Deverouye konvèsasyon sa a":"Desbloquear esta conversación","Deverouye pou sesyon sa a — peze pou w wè yo":"Desbloqueado para esta sesión — toca para verlas","Dezaktive : mesaj yo ap rete.":"Desactivado: los mensajes se conservarán.","Dokiman":"Documento","Dènye fwa li te la : ":"Última vez: ","Dènye fwa li te la : —":"Última vez: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Escribe tu correo electrónico: ahí llegará el código de confirmación.","Ekri non chèn nan anvan.":"Escribe primero el nombre del canal.","Ekri non gwoup la anvan.":"Escribe primero el nombre del grupo.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Escribe el nombre de la persona y un número de teléfono válido.","Ekri non ou ak nimewo telefòn ou.":"Escribe tu nombre y tu número de teléfono.","Ekri yon tèks pou estati a anvan.":"Escribe primero un texto para el estado.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"El correo electrónico no es válido. Compruébalo e inténtalo de nuevo (ejemplo: nombre@ejemplo.com).","Emoji ":"Emoji ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Instala NEVIATALK para que podamos hablar en tiempo real: ","Envite yo enstale app la !":"¡Invítalos a instalar la app!","Erè sèvè (":"Error del servidor (","Estati a efase.":"Estado eliminado.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"El estado de audio es demasiado largo (límite ~2 MB). Graba uno más corto.","Estati mwen":"Mi estado","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Tu estado está publicado ✅ Desaparecerá después de 24 horas.","Fichye a twò gwo (limit 8 Mo).":"El archivo es demasiado grande (límite 8 MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"El archivo de audio es demasiado grande (límite 1 MB). Elige un sonido más corto.","Fichye pa w — sere sou telefòn sa a sèlman":"Tu archivo — guardado solo en este teléfono","Fond ekran (tout konvèsasyon) : ":"Fondo de pantalla (todas las conversaciones): ","Fond ekran an chanje 🖼️":"Fondo de pantalla cambiado 🖼️","Fond la retire.":"Fondo eliminado.","Fond sa a pou konvèsasyon sa a sèlman.":"Este fondo es solo para esta conversación.","Fond sa a pou tout konvèsasyon yo.":"Este fondo es para todas las conversaciones.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"La foto es demasiado grande para usarla como fondo de pantalla. Elige una más pequeña.","Foto chèn nan chanje ✅":"Foto del canal cambiada ✅","Foto chèn nan retire.":"Foto del canal eliminada.","Foto estati a":"Foto del estado","Foto gwoup la chanje ✅":"Foto del grupo cambiada ✅","Foto gwoup la retire.":"Foto del grupo eliminada.","Foto profil la retire.":"Foto de perfil eliminada.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"Tu foto de perfil cambió ✅ Todos tus contactos la verán.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Esta foto no se puede leer. Elige otra foto.","Gade":"Ver","Gwoup":"Grupo","Gwoup « ":"Grupo «","Itilizatè NEVIATALK":"Usuario de NEVIATALK","Kamera a koupe.":"Cámara apagada.","Kamera a louvri.":"Cámara encendida.","Kamera/mikwo a pa disponib.":"Cámara/micrófono no disponible.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Cámara/micrófono no disponible. Dale los permisos a la app para el live.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Cámara/micrófono no disponible. Dale los permisos a la app.","Kite live la":"Salir del live","Klasik":"Clásico","Klasik (pa defo)":"Clásico (predeterminado)","Klòch":"Campana","Koneksyon ak ":"Conexión con ","Konekte":"Conectado","Konekte anvan pou w chanje foto profil ou.":"Inicia sesión primero para cambiar tu foto de perfil.","Konekte anvan.":"Inicia sesión primero.","Kontak mwen yo":"Mis contactos","Kontak telefòn mwen":"Contactos de mi teléfono","Konvèsasyon verouye (":"Conversaciones bloqueadas (","Konvèsasyon « ":"Conversación «","Kopye":"Copiar","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Escucha la grabación y luego toca «Publicar el estado» si está bien.","Kòd konfimasyon an voye.":"Código de confirmación enviado.","Kòd la dwe gen 6 chif.":"El código debe tener 6 dígitos.","Kòd la voye nan email ou a 📧":"El código se envió a tu correo electrónico 📧","Live ":"Live ","Live la fini.":"El live terminó.","Live la plen (maksimòm ":"El live está lleno (máximo ","Live mwen":"Mi live","Live mwen sou ":"Mi live en ","Lyen ":"Enlace ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"El enlace de Facebook no es válido (ejemplo: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"El enlace de YouTube no es válido (ejemplo: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Enlace copiado: pégalo en un mensaje para enviarlo.","Lyen live yo anrejistre ✅":"Enlaces de live guardados ✅","Lyen telechajman an : ":"Enlace de descarga: ","Melodi dous":"Melodía suave","Mesaj la efase.":"Mensaje eliminado.","Mesaj la transfere bay ":"Mensaje reenviado a ","Mesaj vokal la twò long.":"El mensaje de voz es demasiado largo.","Mete lyen live ":"Pon el enlace del live ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Pon primero un PIN de 4 dígitos para poder bloquear conversaciones.","Mikwo a koupe.":"Micrófono silenciado.","Mikwo a louvri.":"Micrófono encendido.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Micrófono no disponible. Dale a la app el permiso del micrófono en los ajustes de tu teléfono e inténtalo de nuevo.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Micrófono no disponible. Dale a la app el permiso del micrófono.","Nou voye kòd la nan email ou a (":"Te enviamos el código a tu correo electrónico (","Nouvo mesaj de ":"Nuevo mensaje de ","Nouvo mesaj 🔒":"Nuevo mensaje 🔒","Nouvo vèsyon ":"Nueva versión ","Nwit":"Noche","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Ninguno de tus contactos telefónicos tiene aún una cuenta NEVIATALK. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Estás en live 🔴 Tus seguidores recibirán el anuncio.","Ou ap suiv ":"Sigues a ","Ou ap suiv chèn « ":"Sigues el canal «","Ou bezwen ":"Necesitas ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Necesitas 1000 seguidores para el live de NEVIATALK.","Ou deja nan yon apèl oswa yon live.":"Ya estás en una llamada o en un live.","Ou dekonekte.":"Cerraste sesión.","Ou gen dènye vèsyon an (":"Tienes la última versión (","Ou ka transfere bay 10 moun maksimòm":"Puedes reenviar a 10 personas como máximo","Ou kite apèl gwoup la.":"Saliste de la llamada grupal.","Ou kite gwoup la.":"Saliste del grupo.","Ou kite live la.":"Saliste del live.","Ou pa nan gwoup sa a ankò.":"Ya no estás en este grupo.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"No has usado NEVIATALK en 30 días. Regístrate de nuevo para continuar.","Ou poko konekte.":"Aún no has iniciado sesión.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Aún no has puesto un PIN. Ve a Ajustes → 🔒 Bloquear la conversación.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Rechazaste el permiso de contactos. Para sincronizar, dale a NEVIATALK ","Ou sispann suiv ":"Dejaste de seguir a ","Ou sispann suiv chèn « ":"Dejaste de seguir el canal «","Ou sèten ou vle efase mesaj sa a ?":"¿Seguro que quieres eliminar este mensaje?","Ou sèten ou vle efase piblikasyon sa a ?":"¿Seguro que quieres eliminar esta publicación?","Ou sèten ou vle kite gwoup « ":"¿Seguro que quieres salir del grupo «","Ouvri":"Abrir","PIN aktif · ":"PIN activo · ","PIN lan chanje 🔒":"PIN cambiado 🔒","PIN lan mete 🔒":"PIN puesto 🔒","PIN lan pa bon. Eseye ankò (":"El PIN es incorrecto. Inténtalo de nuevo (","PIN lan pa bon. Rete tann ":"El PIN es incorrecto. Espera ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN eliminado. Las conversaciones ya no están bloqueadas.","Pa gen diskisyon ki koresponn ak rechèch la.":"Ningún chat coincide con la búsqueda.","Pa gen lòt manm nan gwoup la pou w rele.":"No hay otros miembros en el grupo para llamar.","Pa ka jwenn sèvè a (":"No se puede llegar al servidor (","Pa ka kopye tèks la.":"No se puede copiar el texto.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"No se puede compartir el live ahora. Comprueba tu conexión.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"No se puede guardar el tono en el teléfono (¿espacio lleno?).","Pa ka verifye abòne w yo kounye a.":"No se pueden comprobar tus seguidores ahora.","Pa ka verifye aktyalizasyon an : ":"No se puede comprobar la actualización: ","Pa w":"El tuyo","Patisipan : ":"Participantes: ","Peze epi antre PIN ou pou w wè yo":"Toca e ingresa tu PIN para verlas","Piblikasyon an efase.":"Publicación eliminada.","Piblikasyon an parèt nan chèn nan ✅":"La publicación aparece en el canal ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Aún no sigues a nadie. Abre el perfil de un contacto y toca «Seguir».","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Aún no tienes seguidores. ¡Comparte NEVIATALK con tus amigos para que te sigan!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Aún no hay chats. Toca el botón verde abajo a la derecha para empezar ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Aún no hay otras personas registradas. Invita a tus amigos a instalar NEVIATALK y ","Pwason":"Pez","Retire ":"Quitar ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"¿Quitar el PIN? Todas las conversaciones bloqueadas se desbloquearán.","Retire chwa a (retounen sou Klasik)":"Quitar la elección (volver a Clásico)","Retire kontak la":"Quitar el contacto","Retire sonri espesyal la (retounen sou pa defo a)":"Quitar el tono especial (volver al predeterminado)","Ritm":"Ritmo","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Ese es tu propio número: no necesitas añadirte a ti mismo.","Sesyon w ekspire. Enskri ankò pou kontinye.":"Tu sesión expiró. Regístrate de nuevo para continuar.","Sinkronizasyon an pa mache : ":"La sincronización no funciona: ","Sinkronizasyon fini : ":"Sincronización terminada: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Sincronización terminada: ninguno de tus contactos está aún en NEVIATALK.","Sinkronizasyon kontak la dezaktive.":"Sincronización de contactos desactivada.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"La sincronización de contactos solo funciona en la app de Android, ","Sispann suiv":"Dejar de seguir","Sispann tès la":"Detener la prueba","Solèy kouche":"Atardecer","Solèy leve":"Amanecer","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"El sonido está listo: toca «Guardar el tono». Se guarda solo en este teléfono.","Son entegre NEVIATALK":"Sonido integrado de NEVIATALK","Son pa m":"Mi sonido","Son sa a ap sone lè ":"Este sonido sonará cuando ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Este sonido sonará para todas las llamadas sin tono especial. Toca ▶ para probar un sonido.","Sonri a anrejistre : ":"Tono guardado: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Tono especial eliminado: las llamadas de este contacto usarán el tono predeterminado.","Sonri pa defo : ":"Tono predeterminado: ","Sonri pa defo a retounen sou Klasik.":"El tono predeterminado volvió a Clásico.","Suiv an retou":"Seguir también","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Revisa tu bandeja de entrada (y Spam) e ingresa el código de 6 dígitos aquí:","Telechajman an kòmanse ⬇️ ":"Descarga iniciada ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"La descarga de la nueva versión va a empezar…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"El teléfono no tiene espacio suficiente para guardar este sonido. Elige uno más pequeño.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Este teléfono/navegador no admite el PIN seguro.","Teste ":"Probar ","Ti pwen":"Puntos","Tout itilizatè NEVIATALK":"Todos los usuarios de NEVIATALK","Transfere bay ":"Reenviar a ","Transfè a pa mache. Eseye ankò.":"El reenvío no funcionó. Inténtalo de nuevo.","Twòp PIN ki pa bon. Rete tann ":"Demasiados PIN incorrectos. Espera ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Comprueba tu conexión a Internet y la dirección del servidor en Ajustes.","Verifye koneksyon w epi peze ↻ anlè a.":"Comprueba tu conexión y toca ↻ arriba.","Videyo a pa ka li. Chwazi yon lòt videyo.":"El video no se puede leer. Elige otro video.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"El video es demasiado grande (límite ~8 MB). Elige uno más corto.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Envíale el enlace de descarga para que instale la app y se registre: ","Vyolèt":"Violeta","Vèsyon ou genyen an : <strong>":"Tu versión: <strong>","Vèt fonse":"Verde oscuro","Wouj fonse":"Rojo oscuro","Wè profil ":"Ver el perfil de ","Yon moun":"Alguien","Yè":"Ayer","anons live":"anuncio de live","ap ekri…":"está escribiendo…","chèn ou a":"tu canal","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"registrarse con su número de teléfono: aparecerán aquí automáticamente.","estati w":"tu estado","foto pa w":"tu foto","gen ":"hace ","jodi a ":"hoy ","kounye a":"ahora","mande administratè a ba w kòd la.":"pide el código al administrador.","pa defo":"predeterminado","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"no en el navegador. Instala el APK de NEVIATALK para usarlo.","pèmisyon li kontak telefòn ou yo lè l mande w.":"permiso para leer los contactos de tu teléfono cuando te lo pida.","pèsonalize":"personalizado","solèy":"sol","sou NEVIATALK. Ou manke ":" en NEVIATALK. Te faltan ","yo nan seksyon « Kontak telefòn mwen » an.":" en la sección «Contactos de mi teléfono».","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"un nuevo mensaje, o invita a tus amigos a instalar NEVIATALK.","⏹️ Sispann anrejistreman an":"⏹️ Detener la grabación","⚽ Aktivite":"⚽ Actividades","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ ¡Puedes hacer un live en NEVIATALK! Escribe un título y toca «Empezar el live».","✏️ Tèks":"✏️ Texto","❤️ Senbòl":"❤️ Símbolos","➡️ Moun l ap swiv":"➡️ Siguiendo","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Actualizar ahora (versión ","🆕 Nouvo vèsyon ":"🆕 Nueva versión ","🍔 Manje":"🍔 Comida","🎤 Audio":"🎤 Audio","🎤 Vwa":"🎤 Voz","🎬 Videyo":"🎬 Video","🐶 Bèt/Nati":"🐶 Animales/Naturaleza","👋 Moun":"👋 Personas","👥 Abòne":"👥 Seguidores","👥 Gwoup · ":"👥 Grupo · ","💡 Objè":"💡 Objetos","📄 Dokiman":"📄 Documento","📷 Foto":"📷 Foto","🔒 Chanje PIN":"🔒 Cambiar el PIN","🔒 Retire PIN":"🔒 Quitar el PIN","🔓 Deverouye konvèsasyon":"🔓 Desbloquear la conversación","🔔 Sonri ":"🔔 Tono ","🔔 Sonri pa defo":"🔔 Tono predeterminado","🔴 An dirèk — ":"🔴 En vivo — ","🔴 Kòmanse live (":"🔴 Empezar el live (","🔴 Mwen an live sou ":"🔴 Estoy en live en ","😀 Figi":"😀 Caras","🚗 Vwayaj":"🚗 Viajes","30 jou":"30 días","Admin":"Admin","Facebook":"Facebook","Live":"Live","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Idioma","Lang app la":"Idioma de la app","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Elige el idioma que quieres que hable la app. El cambio se aplica de inmediato, sin reiniciar la app.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versión 1.7.2 — habla en tiempo real con las personas que tienen la misma app. Nuevo en 1.7.2: ajuste de idioma (Kreyòl Ayisyen, Français, English) en Ajustes. Antes: solo se muestran los nombres, tono por contacto, llamadas grupales, conversaciones bloqueadas, seguidores y live.",") ✅ Kòmanse live la nan app ":") ✅ Empieza el live en la app ","Telechaje dokiman an":"Descargar el documento","Telechaje foto a":"Descargar la foto","Telechaje vwa a":"Descargar el audio","Efase piblikasyon an":"Eliminar la publicación","🔒 Gwoup verouye":"🔒 Grupo bloqueado","Li":"Leído","Rive":"Entregado","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versión 1.8.0 — habla en tiempo real con las personas que tienen la misma app. Nuevo en 1.8.0: bloqueo de contactos y lista negra, privacidad del estado, volver a compartir y menciones en los estados, edición de mensajes durante 15 minutos, fuente del texto y color de la app. Antes: logo de NEVIATALK, ajustes de idioma, solo se muestran los nombres, tono por contacto, llamadas grupales, conversaciones bloqueadas, seguidores y live.","🚫 Bloke kontak la":"🚫 Bloquear el contacto","✅ Debloke kontak la":"✅ Desbloquear el contacto","🚫 Lis nwa":"🚫 Lista negra","Debloke":"Desbloquear","🚫 Mesaj kache":"🚫 Mensaje oculto","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"Las personas que bloqueas ya no pueden enviarte mensajes ni llamarte, y ya no aparecen en tus contactos ni en tus chats.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"En los grupos, los mensajes de las personas que bloqueaste se ocultan solo en tu pantalla; los demás miembros seguirán viéndolos.","Poko gen moun ou bloke.":"Aún no has bloqueado a nadie.","Wè epi debloke moun ou te bloke yo.":"Ver y desbloquear a las personas que bloqueaste."," moun bloke":" personas bloqueadas","Bloke ":"Bloquear a "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Esta persona ya no podrá enviarte mensajes ni llamarte, y ya no aparecerá en tus contactos ni en tus chats. En los grupos, sus mensajes se ocultarán en tu pantalla. Puedes desbloquearla en cualquier momento en Ajustes → 🚫 Lista negra.","Debloke ":"Desbloquear a "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Esta persona podrá enviarte mensajes y llamarte de nuevo.","Ou bloke ":"Bloqueaste a ","Ou debloke ":"Desbloqueaste a ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Desbloquéala en Ajustes → 🚫 Lista negra para hablar con ella de nuevo.","👁 Vi prive estati":"👁 Privacidad del estado","👁 Vi prive estati : ":"👁 Privacidad del estado: ","👁 Odyans : ":"👁 Audiencia: ","Chwazi odyans estati a":"Elegir la audiencia del estado","Tout moun":"Todos","Eksepte...":"Excepto...","Sèlman...":"Solo...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Todas las personas que tienen NEVIATALK pueden ver tus estados.","Sèlman kontak ou yo ka wè estati w yo.":"Solo tus contactos pueden ver tus estados.","Tout moun eksepte moun ou chwazi yo.":"Todos excepto las personas que elijas.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Solo las personas que elijas pueden ver tus estados.","Chwazi ki moun ki ka wè estati w yo.":"Elige quién puede ver tus estados.","Eksepte ":"Excepto ","Sèlman ":"Solo "," kontak":" contacto(s)","Eksepte moun sa yo":"Excepto estas personas","Sèlman moun sa yo":"Solo estas personas","Moun ou chwazi yo pa ap wè estati w yo.":"Las personas que elijas no verán tus estados.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Solo las personas que elijas verán tus estados.","Chwazi omwen yon kontak pou « Sèlman... ».":"Elige al menos un contacto para «Solo...».","Vi prive estati a anrejistre ✅":"Privacidad del estado guardada ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Publica un estado de texto, foto, audio o video (la foto y el video vienen de la galería). Elige quién puede verlo con el botón Privacidad, y desaparecerá automáticamente después de 24 horas.","@ Mansyone":"@ Mencionar","Mansyone nan estati a":"Mencionar en el estado","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Elige los contactos y grupos que quieres mencionar. Recibirán una notificación.","Retire mansyon an":"Quitar la mención"," mansyone w nan estati li 📣":" te mencionó en su estado 📣"," mansyone gwoup ":" mencionó el grupo "," nan estati li 📣":" en su estado 📣","Gwoup sa a pa disponib.":"Este grupo no está disponible.","↪️ Repataje":"↪️ Volver a compartir","↪️ Repataje depi":"↪️ Compartido desde","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Estado compartido de nuevo ✅ Ahora aparece en tus estados.","Ap repataje…":"Compartiendo de nuevo…","✏️ Modifye":"✏️ Editar","✏️ Modifye mesaj la":"✏️ Editar el mensaje","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Puedes editar un mensaje durante 15 minutos después de enviarlo.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"Ya pasaron los 15 minutos: ya no puedes editar este mensaje.","Anrejistre":"Guardar","Ap anrejistre…":"Guardando…","Mesaj la pa ka vid.":"El mensaje no puede estar vacío.","Mesaj la modifye ✅":"Mensaje editado ✅","modifye":"editado","🔤 Polis":"🔤 Fuente","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Elige tu fuente y tu tamaño de texto favoritos. Se aplican en toda la app.","Defò":"Predeterminada","Serif":"Serif","Monospace":"Monoespaciada","Awondi":"Redondeada","Elegan":"Elegante","Gwosè tèks":"Tamaño del texto","Gwosè tèks : Ti":"Tamaño del texto: Pequeño","Gwosè tèks : Nòmal":"Tamaño del texto: Normal","Gwosè tèks : Gwo":"Tamaño del texto: Grande","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"¡Hola! Este es un ejemplo de texto de NEVIATALK.","🎨 Koulè app la":"🎨 Color de la app","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"El color del teclado del teléfono depende de los ajustes de tu teléfono; aquí cambias el color de NEVIATALK, incluida la barra donde escribes tus mensajes.","Mov":"Morado","Vèt":"Verde","Ble":"Azul","Woz":"Rosa","Oranj":"Naranja","Wouj":"Rojo","Fini":"Listo"," chwazi":" seleccionado(s)","Peyi ou":"Tu país","Peyi moun nan":"País de la persona","Kòd peyi a":"Código del país","Egzanp : +351":"Ejemplo: +351","Egzanp : 3456 7890":"Ejemplo: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Puedes registrarte desde cualquier país con tu número y tu correo electrónico. Elige tu país y luego escribe tu número sin el código del país. Si ya escribiste el número completo con +, lo respetaremos.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Puedes añadir a una persona desde cualquier país con su número. Elige el país de la persona y luego escribe su número sin el código del país. Si ya escribiste el número completo con +, lo respetaremos.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Escribe un número de teléfono válido para el país que elegiste.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Escribe el código del país (ejemplo: +351) y un número de teléfono válido.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Escribe el nombre de la persona y un número de teléfono válido para el país que elegiste.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Escribe el código del país (ejemplo: +351) y el número de la persona.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versión 1.8.1 — habla en tiempo real con las personas que tienen la misma app. Nuevo en 1.8.1: registro internacional con selector de país, para que las personas de todos los países usen su número y su correo electrónico. Antes: bloqueo de contactos y lista negra, privacidad del estado, volver a compartir y menciones en los estados, edición de mensajes durante 15 minutos, fuente del texto, color de la app, logo de NEVIATALK, ajustes de idioma, solo se muestran los nombres de las personas, tono por contacto, llamadas grupales, conversaciones bloqueadas, seguidores y live.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versión 1.9.0 — habla en tiempo real con las personas que tienen la misma app. Nuevo en 1.9.0: 13 idiomas — Kreyòl Ayisyen (predeterminado), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — cada persona puede poner la app en el idioma de su región. Antes: registro internacional con selector de país, bloqueo de contactos y lista negra, privacidad del estado, volver a compartir y menciones en los estados, edición de mensajes durante 15 minutos, fuente del texto, color de la app, logo de NEVIATALK, solo se muestran los nombres de las personas, tono por contacto, llamadas grupales, conversaciones bloqueadas, seguidores y live."};
I18N_DICT.pt = {"0 chwazi / 10":"0 selecionado / 10","0 manm chwazi":"0 membro selecionado","Abòne":"Seguidores","Adrès sèvè NEVIATALK la":"Endereço do servidor NEVIATALK","Ajoute estati":"Adicionar um status","Ajoute kontak":"Adicionar um contato","Ajoute kontak la":"Adicionar o contato","Aktalizasyon":"Atualização","Anile":"Cancelar","Anrejistre adrès la":"Salvar o endereço","Anrejistre lyen yo":"Salvar os links","Anrejistre sonri a":"Salvar o toque","Anviwònman":"Configurações","Ap chaje estati yo…":"Carregando os status…","Ap chaje…":"Carregando…","Ap sone…":"Tocando…","Ap verifye abòne w yo…":"Verificando seus seguidores…","Apre ›":"Próximo ›","Apèl":"Chamadas","Apèl ap antre…":"Chamada recebida…","Apèl gwoup":"Chamada em grupo","Apèl gwoup ap antre…":"Chamada em grupo recebida…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Chamada de conferência com os membros do grupo — no máximo 4 pessoas.","Apèl videyo":"Chamada de vídeo","Apèl vwa":"Chamada de voz","Audio":"Áudio","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Só mude este endereço se o administrador te der outro. Depois de salvar, o app vai reiniciar.","Chanje nimewo a":"Mudar o número","Chwazi jiska 10 moun oswa gwoup.":"Escolha até 10 pessoas ou grupos.","Chèn li yo":"Canais dele(a)","Dekonekte":"Sair","Dekouvri epi swiv chèn yo":"Descobrir e seguir canais","Deskripsyon":"Descrição","Di sa chèn nan ye…":"Descreva o canal…","Diskisyon":"Conversas","Efase":"Excluir","Efase estati a":"Excluir o status","Efase tout bagay apre 24 èdtan":"Excluir tudo depois de 24 horas","Egzanp : +509 3456 7890":"Exemplo: +509 3456 7890","Egzanp : Fanmi an":"Exemplo: A família","Egzanp : Marie":"Exemplo: Marie","Egzanp : Nouvèl NEVIATALK":"Exemplo: Notícias NEVIATALK","Egzanp : Pale sou fanmi an":"Exemplo: Falar sobre a família","Egzanp : RICKS":"Exemplo: RICKS","Egzanp : non@egzanp.com":"Exemplo: nome@exemplo.com","Ekri estati ou a isit la…":"Escreva seu status aqui…","Ekri yon mesaj…":"Escreva uma mensagem…","Ekri yon piblikasyon…":"Escreva uma publicação…","Email ou":"Seu e-mail","Emoji":"Emoji","Enfòmasyon gwoup":"Dados do grupo","Estati":"Status","Estati foto":"Status com foto","Fini live la":"Encerrar a live","Fond ekran":"Papel de parede","Fond ekran : pa defo":"Papel de parede: padrão","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Este papel de parede vale para todas as conversas. Você pode colocar um papel de parede especial para uma única conversa no menu ⋮ dentro da conversa.","Foto":"Foto","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"A foto vem da galeria do seu celular. Veja antes de publicar.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"Sua foto de perfil aparece ao lado do seu nome nos contatos, nas conversas e nos status. Você pode mudá-la quando quiser.","Fèmen":"Fechar","Fèmen emoji yo":"Fechar os emojis","Kite apèl la":"Sair da chamada","Kite gwoup la":"Sair do grupo","Konfidansyalite":"Privacidade","Konfime epi kreye kont mwen":"Confirmar e criar minha conta","Konsènan":"Sobre","Kont mwen an":"Minha conta","Kontak":"Contatos","Koupe kamera a":"Desligar a câmera","Koupe mikwo a":"Silenciar o microfone","Kreye chèn nan":"Criar o canal","Kreye gwoup la":"Criar o grupo","Kòd konfimasyon":"Código de confirmação","Kòd konfimasyon an ap rive nan email ou a.":"O código de confirmação vai chegar no seu e-mail.","L ap swiv":"Seguindo","Live NEVIATALK ak live moun w ap swiv yo":"Lives do NEVIATALK e lives das pessoas que você segue","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"A live do NEVIATALK é transmitida direto do seu celular (no máximo 10 espectadores). Para mais gente, faça a live no YouTube/Facebook e compartilhe o link aqui.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"A live do YouTube/Facebook é feita no app do YouTube ou do Facebook. O NEVIATALK serve para anunciar e compartilhar o link com seus seguidores (no seu canal e no seu status).","Live k ap fèt kounye a":"Lives acontecendo agora","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"A live é feita no app do YouTube ou do Facebook; o NEVIATALK anuncia e compartilha o link com seus seguidores.","Live pa m (NEVIATALK)":"Minha live (NEVIATALK)","Lyen live Facebook mwen":"Link da minha live do Facebook","Lyen live YouTube mwen":"Link da minha live do YouTube","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Quando você ativar, o app vai procurar nos contatos do seu celular as pessoas que já têm conta no NEVIATALK, e elas vão aparecer na lista de contatos com o nome que você salvou para elas.","Maksimòm 4 moun":"No máximo 4 pessoas","Manm yo":"Membros","Meni":"Menu","Meni konvèsasyon":"Menu da conversa","Mesaj":"Mensagem","Mesaj vokal":"Mensagem de voz","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"As mensagens são excluídas automaticamente do servidor depois de 24 horas.","Moun ki gen NEVIATALK":"Pessoas no NEVIATALK","Moun sa a poko gen chèn.":"Esta pessoa ainda não tem canal.","Navigasyon prensipal":"Navegação principal","Nimewo telefòn li":"Número de telefone dele(a)","Nimewo telefòn ou":"Seu número de telefone","Non chèn nan":"Nome do canal","Non gwoup la":"Nome do grupo","Non moun nan":"Nome da pessoa","Non ou":"Seu nome","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"Enviamos um código de 6 dígitos para o seu e-mail. Digite aqui:","Nouvo chèn":"Novo canal","Nouvo mesaj":"Nova mensagem","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"Você também pode colocar um toque especial para cada contato: abra a conversa, toque em ⋮ e depois em «🔔 Toque deste contato».","Ou poko mete PIN.":"Você ainda não definiu um PIN.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"O PIN e a lista de conversas bloqueadas ficam salvos só neste celular. As conversas bloqueadas não aparecem na lista de Conversas; você precisa do PIN para vê-las.","Pa gen anyen ki koresponn ak rechèch la.":"Nada corresponde à busca.","Pa gen kontak ki koresponn ak rechèch la.":"Nenhum contato corresponde à busca.","Pa gen konvèsasyon verouye.":"Nenhuma conversa bloqueada.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"Nenhuma live acontecendo agora das pessoas que você segue.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Fale com as pessoas que têm o mesmo app: texto, voz, imagens, documentos, chamadas de vídeo.","Paramèt sèvè a":"Configurações do servidor","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Toque no botão para gravar sua voz. Você pode ouvir antes de publicar.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Toque no botão verde quando estiver pronto, baixe o arquivo e depois instale. Sua conta e suas mensagens vão continuar.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Pressione e segure o texto para selecionar a parte que você quer e depois copie.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Toque em «Verificar atualização» para ver se há uma nova versão.","Pibliye":"Publicar","Pibliye estati a":"Publicar o status","Pibliye foto, videyo oswa audio":"Publicar uma foto, um vídeo ou um áudio","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Publique um status de texto, foto, áudio ou vídeo (a foto e o vídeo vêm da galeria). Todas as pessoas no NEVIATALK vão ver, e ele vai desaparecer automaticamente depois de 24 horas.","Poko gen chèn. Kreye premye chèn nan !":"Ainda não há canais. Crie o primeiro canal!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Ainda não há canais. Toque em ➕ no topo para criar o primeiro canal!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Ainda não há conversas. Toque no botão verde no canto inferior direito para começar uma nova mensagem, ou convide seus amigos a instalar o NEVIATALK.","Poko gen estati. Pibliye premye estati pa w la !":"Ainda não há status. Publique seu primeiro status!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Ainda não há contatos para ligar. Quando outras pessoas se cadastrarem no NEVIATALK, elas vão aparecer aqui com os botões de chamada.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Ainda não há outras pessoas cadastradas. Convide seus amigos a instalar o NEVIATALK e se cadastrar com o número de telefone deles — eles vão aparecer aqui automaticamente.","Poko gen moun ki wè estati sa a.":"Ninguém viu este status ainda.","Poko gen piblikasyon nan chèn sa a.":"Ainda não há publicações neste canal.","Profil":"Perfil","Profil mwen":"Meu perfil","Rafrechi":"Atualizar","Rakwoché":"Desligar","Refize":"Recusar","Rele yon kontak an vwa oswa videyo":"Ligar para um contato por voz ou vídeo","Reponn":"Atender","Retire PIN lan":"Remover o PIN","Retire fond la":"Remover o papel de parede","Retire foto a":"Remover a foto","Retire sonri espesyal la":"Remover o toque especial","Retounen":"Voltar","Sa w vle di a":"O que você quer dizer","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Só o dono do canal pode publicar aqui. Você pode ler as publicações.","Sinkronize kontak telefòn mwen":"Sincronizar os contatos do meu celular","Son an lè w ap rele epi lè yon apèl ap antre.":"O som quando você liga e quando uma chamada chega.","Son apèl":"Som da chamada","Son pèsonèl la sere sou telefòn sa a sèlman.":"O som pessoal fica salvo só neste celular.","Soneri apèl":"Toque de chamada","Sonri pa defo : Klasik":"Toque padrão: Clássico","Suiv":"Seguir","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Siga canais para receber as publicações deles, ou crie seu próprio canal.","Sèvè a":"Servidor","Telechaje":"Baixar","Telechaje estati a":"Baixar o status","Teste son an":"Testar o som","Tit live la":"Título da live","Tout kontak ou yo deja nan gwoup la.":"Todos os seus contatos já estão no grupo.","Transfere":"Encaminhar","Tèks":"Texto","Verifye aktyalizasyon":"Verificar atualização","Vibre pandan l ap sone":"Vibrar enquanto toca","Videyo":"Vídeo","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"O vídeo vem da galeria do seu celular (limite ~8 MB). Veja antes de publicar.","Voye":"Enviar","Voye foto oswa dokiman":"Enviar uma foto ou um documento","Voye kòd konfimasyon an":"Enviar o código de confirmação","Voye vwa a":"Enviar o áudio","Yo ap reverouye lè w fèmen app la":"Elas vão bloquear de novo quando você fechar o app","Yo disparèt apre 24 èdtan":"Elas desaparecem depois de 24 horas","— ap anrejistre…":"— gravando…","‹ Anvan":"‹ Anterior","↪️ Transfere":"↪️ Encaminhar","↪️ Transfere bay…":"↪️ Encaminhar para…","⚙️ Anviwònman":"⚙️ Configurações","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Definir meus links do YouTube/Facebook","✏️ Estati tèks":"✏️ Status de texto","➕ Ajoute kontak":"➕ Adicionar um contato","➕ Ajoute manm":"➕ Adicionar um membro","➕ Nouvo chèn":"➕ Novo canal","➡️ Moun m ap swiv":"➡️ Pessoas que eu sigo","⬇️ Mete ajou kounye a":"⬇️ Atualizar agora","⬇️ Telechaje":"⬇️ Baixar","⭕ Estati":"⭕ Status","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Nova versão disponível. Você pode atualizar quando estiver pronto — o app vai continuar funcionando normalmente enquanto isso.","🎤 Estati audio":"🎤 Status de áudio","🎬 Estati videyo":"🎬 Status de vídeo","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Escolher meu som (arquivo de áudio, no máximo 1 MB)","👁 0 moun wè l":"👁 0 pessoas viram","👁 Moun ki wè estati a":"👁 Pessoas que viram o status","👤 Profil kontak la":"👤 Perfil do contato","👥 Abòne m yo":"👥 Meus seguidores","👥 Enfòmasyon gwoup":"👥 Dados do grupo","👥 Kontak":"👥 Contatos","👥 Nouvo gwoup":"👥 Novo grupo","💬 Voye mesaj":"💬 Enviar uma mensagem","📋 Kopye":"📋 Copiar","📋 Kopye tout tèks la":"📋 Copiar todo o texto","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Chamada em grupo de voz (no máximo 4 pessoas)","📢 Chèn":"📢 Canais","📢 Nouvo chèn":"📢 Novo canal","📤 Pataje live Facebook mwen":"📤 Compartilhar minha live do Facebook","📤 Pataje live YouTube mwen":"📤 Compartilhar minha live do YouTube","📤 Pataje lyen telechajman an":"📤 Compartilhar o link de download","📷 Chanje foto chèn nan":"📷 Mudar a foto do canal","📷 Chanje foto gwoup la":"📷 Mudar a foto do grupo","📷 Chanje foto profil":"📷 Mudar a foto de perfil","📷 Estati foto":"📷 Status com foto","📷 Mete foto pa m":"📷 Colocar minha foto","📷 Profil mwen":"📷 Meu perfil","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Chamada em grupo de vídeo (no máximo 4 pessoas)","🔍 Chèche kontak…":"🔍 Buscar um contato…","🔍 Chèche…":"🔍 Buscar…","🔒 Konvèsasyon verouye":"🔒 Conversas bloqueadas","🔒 Mete PIN":"🔒 Definir um PIN","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Bloquear a conversa","🔔 Chwazi sonri pa defo a":"🔔 Escolher o toque padrão","🔔 Sonri":"🔔 Toque","🔔 Sonri kontak sa a":"🔔 Toque deste contato","🔤 Seleksyone tèks":"🔤 Selecionar texto","🔴 Kòmanse anrejistre":"🔴 Começar a gravar","🔴 Kòmanse live":"🔴 Começar a live","🔴 Live":"🔴 Live","🔴 Live YouTube / Facebook":"🔴 Live do YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Live — começar ou assistir a uma live","🖼️ Chanje fond ekran":"🖼️ Mudar o papel de parede","🖼️ Fond ekran":"🖼️ Papel de parede","🗑️ Efase":"🗑️ Excluir","😊 Emoji":"😊 Emoji","🚪 Kite gwoup la":"🚪 Sair do grupo"," (maksimòm 4 moun)…":" (no máximo 4 pessoas)…"," (ou)":" (você)"," abòne":" seguidores"," abòne obligatwa)":" seguidores necessários)"," abòne pou live NEVIATALK":" seguidores para a live do NEVIATALK"," abòne pou w fè live dirèkteman ":" seguidores para fazer uma live diretamente "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" seguidores. Enquanto isso, você pode fazer uma live no YouTube/Facebook e compartilhar o link aqui."," ajoute nan gwoup la ✅":" foi adicionado ao grupo ✅"," ajoute nan kontak ou yo ✅":" foi adicionado aos seus contatos ✅"," antre nan apèl gwoup la.":" entrou na chamada em grupo."," antre nan live la 🔴":" entrou na live 🔴"," ap ekri…":" está digitando…"," ap envite w nan yon apèl gwoup ":" está te convidando para uma chamada em grupo "," ap fè live : ":" está em live: "," chwazi / 10":" selecionado / 10"," disponib — peze bouton vèt la lè w pare.":" disponível — toque no botão verde quando estiver pronto."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" disponível. Você pode atualizar quando estiver pronto — o app vai continuar funcionando normalmente enquanto isso."," espektatè":" espectadores"," espektatè · maksimòm ":" espectadores · no máximo "," espektatè).":" espectadores)."," estati · ":" status · "," kite apèl gwoup la.":" saiu da chamada em grupo."," kontak jwenn sou NEVIATALK.":" contatos encontrados no NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" dos seus contatos do celular já têm conta no NEVIATALK — "," kontak telefòn ou sou NEVIATALK.":" dos seus contatos do celular no NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" conversas bloqueadas (só neste celular)."," kounye a ! Vin gade : ":" agora! Venha assistir: "," koupe.":" desligado."," kòmanse suiv ou !":" começou a te seguir!"," la pa valab. Verifye l nan Anviwònman.":" não é válido. Verifique em Configurações."," la.":"."," manm":" membros"," manm chwazi":" membro selecionado"," minit":" minutos"," moun ap swiv":" seguindo"," moun ap swiv · ":" seguindo · "," moun l ap swiv":" seguindo"," moun wè estati sa a":" pessoas viram este status"," moun wè l":" pessoas viram"," moun · maksimòm 4 moun":" pessoas · no máximo 4 pessoas"," moun/gwoup ✅":" pessoas/grupos ✅"," nan gwoup ":" no grupo "," nan gwoup la":" no grupo"," nan gwoup la ?":" no grupo?"," nan yon gwoup":" em um grupo"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" primeiro (Configurações → 🔴 Live do YouTube/Facebook)."," ou a pataje (":" compartilhado ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" não pode entrar: a chamada está cheia (no máximo 4 pessoas)."," pa pase.":" não foi concluída."," poko gen kont NEVIATALK ak nimewo sa a. ":" ainda não tem conta no NEVIATALK com este número. "," refize apèl gwoup la.":" recusou a chamada em grupo."," rele w. Peze ▶ pou w teste yon son.":" está te ligando. Toque em ▶ para testar um som."," retire nan gwoup la.":" foi removido do grupo."," retire nan kontak ou yo.":" foi removido dos seus contatos."," segonn.":" segundos."," · Dènye modifikasyon : ":" · Última alteração: "," · ap tann lòt manm yo…":" · aguardando os outros membros…"," » kreye ✅":"» criado ✅"," » la ?":"»?"," » la deverouye 🔓":"» desbloqueado 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» bloqueado 🔒 Não vai aparecer na lista de Conversas."," » la ✅":"» ✅"," » la.":"»."," èdtan":" horas"," — peze pou w gade":" — toque para assistir","<br>Dènye vèsyon an : <strong>":"<br>Última versão: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>Você tem a última versão ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 Há uma nova versão! Toque no botão verde grande «Atualizar agora» quando estiver pronto.","Adrès la dwe kòmanse ak https://":"O endereço precisa começar com https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Endereço do servidor salvo. O app vai reiniciar…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Ativado: as mensagens serão excluídas depois de 24 horas.","An liy":"Online","Anrejistre vwa w anvan.":"Grave sua voz primeiro.","Anrejistreman an vid. Eseye ankò.":"A gravação está vazia. Tente de novo.","Antre PIN 4 chif ou a.":"Digite seu PIN de 4 dígitos.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Digite o código de 6 dígitos aqui. Se você ainda não recebeu, ","Antre menm PIN lan ankò pou w konfime.":"Digite o mesmo PIN de novo para confirmar.","Ap anrejistre foto a…":"Salvando a foto…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Convidando os membros do grupo… (no máximo 4 pessoas)","Ap konekte ak live ":"Conectando à live ","Ap konekte…":"Conectando…","Ap konfime…":"Confirmando…","Ap kreye chèn nan…":"Criando o canal…","Ap kreye gwoup la…":"Criando o grupo…","Ap kòmanse live la…":"Iniciando a live…","Ap pibliye…":"Publicando…","Ap transfere…":"Encaminhando…","Ap verifye…":"Verificando…","Ap voye kòd la…":"Enviando o código…","Apèl gwoup la anile.":"A chamada em grupo foi cancelada.","Apèl gwoup la plen (maksimòm 4 moun).":"A chamada em grupo está cheia (no máximo 4 pessoas).","Apèl gwoup videyo (maksimòm 4 moun)":"Chamada em grupo de vídeo (no máximo 4 pessoas)","Apèl gwoup vwa (maksimòm 4 moun)":"Chamada em grupo de voz (no máximo 4 pessoas)","Apèl la anile.":"A chamada foi cancelada.","Apèl la fini.":"A chamada terminou.","Apèl la koupe.":"A chamada caiu.","Apèl videyo ak ":"Chamada de vídeo com ","Apèl videyo ap antre…":"Chamada de vídeo recebida…","Apèl vwa ak ":"Chamada de voz com ","Apèl vwa ap antre…":"Chamada de voz recebida…","Ble fonse":"Azul escuro","Byenveni sou NEVIATALK, ":"Bem-vindo ao NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Escolha pelo menos um membro para o grupo.","Chwazi omwen yon moun oswa yon gwoup.":"Escolha pelo menos uma pessoa ou um grupo.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Escolha um PIN de 4 dígitos. Ele fica salvo só neste celular.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Escolha um arquivo de áudio (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Escolha um arquivo de vídeo da galeria.","Chwazi yon foto (imaj) nan galri a.":"Escolha uma foto (imagem) da galeria.","Chwazi yon foto (imaj) pou foto profil la.":"Escolha uma foto (imagem) para a foto de perfil.","Chwazi yon foto (imaj).":"Escolha uma foto (imagem).","Chwazi yon foto anvan.":"Escolha uma foto primeiro.","Chwazi yon foto, yon videyo oswa yon audio.":"Escolha uma foto, um vídeo ou um áudio.","Chwazi yon videyo anvan.":"Escolha um vídeo primeiro.","Chèn NEVIATALK":"Canal do NEVIATALK","Chèn « ":"Canal «","Dans":"Dança","De PIN yo pa menm. Rekòmanse.":"Os dois PINs não são iguais. Comece de novo.","Deverouye ":"Desbloquear ","Deverouye gwoup sa a":"Desbloquear este grupo","Deverouye konvèsasyon sa a":"Desbloquear esta conversa","Deverouye pou sesyon sa a — peze pou w wè yo":"Desbloqueado para esta sessão — toque para ver","Dezaktive : mesaj yo ap rete.":"Desativado: as mensagens vão ficar.","Dokiman":"Documento","Dènye fwa li te la : ":"Visto por último: ","Dènye fwa li te la : —":"Visto por último: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Escreva seu e-mail — é lá que o código de confirmação vai chegar.","Ekri non chèn nan anvan.":"Escreva primeiro o nome do canal.","Ekri non gwoup la anvan.":"Escreva primeiro o nome do grupo.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Escreva o nome da pessoa e um número de telefone válido.","Ekri non ou ak nimewo telefòn ou.":"Escreva seu nome e seu número de telefone.","Ekri yon tèks pou estati a anvan.":"Escreva primeiro um texto para o status.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"O e-mail não é válido. Verifique e tente de novo (exemplo: nome@exemplo.com).","Emoji ":"Emoji ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Instale o NEVIATALK para a gente poder falar em tempo real: ","Envite yo enstale app la !":"Convide eles a instalar o app!","Erè sèvè (":"Erro do servidor (","Estati a efase.":"Status excluído.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"O status de áudio é muito longo (limite ~2 MB). Grave um mais curto.","Estati mwen":"Meu status","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Seu status foi publicado ✅ Ele vai desaparecer depois de 24 horas.","Fichye a twò gwo (limit 8 Mo).":"O arquivo é muito grande (limite 8 MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"O arquivo de áudio é muito grande (limite 1 MB). Escolha um som mais curto.","Fichye pa w — sere sou telefòn sa a sèlman":"Seu arquivo — salvo só neste celular","Fond ekran (tout konvèsasyon) : ":"Papel de parede (todas as conversas): ","Fond ekran an chanje 🖼️":"Papel de parede alterado 🖼️","Fond la retire.":"Papel de parede removido.","Fond sa a pou konvèsasyon sa a sèlman.":"Este papel de parede é só para esta conversa.","Fond sa a pou tout konvèsasyon yo.":"Este papel de parede é para todas as conversas.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"A foto é muito grande para usar como papel de parede. Escolha uma menor.","Foto chèn nan chanje ✅":"Foto do canal alterada ✅","Foto chèn nan retire.":"Foto do canal removida.","Foto estati a":"Foto do status","Foto gwoup la chanje ✅":"Foto do grupo alterada ✅","Foto gwoup la retire.":"Foto do grupo removida.","Foto profil la retire.":"Foto de perfil removida.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"Sua foto de perfil foi alterada ✅ Todos os seus contatos vão ver.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Esta foto não pode ser lida. Escolha outra foto.","Gade":"Assistir","Gwoup":"Grupo","Gwoup « ":"Grupo «","Itilizatè NEVIATALK":"Usuário do NEVIATALK","Kamera a koupe.":"Câmera desligada.","Kamera a louvri.":"Câmera ligada.","Kamera/mikwo a pa disponib.":"Câmera/microfone não disponível.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Câmera/microfone não disponível. Dê as permissões ao app para a live.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Câmera/microfone não disponível. Dê as permissões ao app.","Kite live la":"Sair da live","Klasik":"Clássico","Klasik (pa defo)":"Clássico (padrão)","Klòch":"Sino","Koneksyon ak ":"Conexão com ","Konekte":"Conectado","Konekte anvan pou w chanje foto profil ou.":"Entre primeiro para mudar sua foto de perfil.","Konekte anvan.":"Entre primeiro.","Kontak mwen yo":"Meus contatos","Kontak telefòn mwen":"Contatos do meu celular","Konvèsasyon verouye (":"Conversas bloqueadas (","Konvèsasyon « ":"Conversa «","Kopye":"Copiar","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Ouça a gravação e depois toque em «Publicar o status» se estiver bom.","Kòd konfimasyon an voye.":"Código de confirmação enviado.","Kòd la dwe gen 6 chif.":"O código precisa ter 6 dígitos.","Kòd la voye nan email ou a 📧":"O código foi enviado para o seu e-mail 📧","Live ":"Live ","Live la fini.":"A live terminou.","Live la plen (maksimòm ":"A live está cheia (no máximo ","Live mwen":"Minha live","Live mwen sou ":"Minha live em ","Lyen ":"Link ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"O link do Facebook não é válido (exemplo: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"O link do YouTube não é válido (exemplo: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Link copiado — cole em uma mensagem para enviar.","Lyen live yo anrejistre ✅":"Links da live salvos ✅","Lyen telechajman an : ":"Link de download: ","Melodi dous":"Melodia suave","Mesaj la efase.":"Mensagem excluída.","Mesaj la transfere bay ":"Mensagem encaminhada para ","Mesaj vokal la twò long.":"A mensagem de voz é muito longa.","Mete lyen live ":"Defina o link da live ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Defina primeiro um PIN de 4 dígitos para poder bloquear conversas.","Mikwo a koupe.":"Microfone silenciado.","Mikwo a louvri.":"Microfone ligado.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Microfone não disponível. Dê ao app a permissão do microfone nas configurações do seu celular e tente de novo.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Microfone não disponível. Dê ao app a permissão do microfone.","Nou voye kòd la nan email ou a (":"Enviamos o código para o seu e-mail (","Nouvo mesaj de ":"Nova mensagem de ","Nouvo mesaj 🔒":"Nova mensagem 🔒","Nouvo vèsyon ":"Nova versão ","Nwit":"Noite","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Nenhum dos seus contatos do celular tem conta no NEVIATALK ainda. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Você está em live 🔴 Seus seguidores vão receber o anúncio.","Ou ap suiv ":"Você segue ","Ou ap suiv chèn « ":"Você segue o canal «","Ou bezwen ":"Você precisa de ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Você precisa de 1000 seguidores para a live do NEVIATALK.","Ou deja nan yon apèl oswa yon live.":"Você já está em uma chamada ou em uma live.","Ou dekonekte.":"Você saiu.","Ou gen dènye vèsyon an (":"Você tem a última versão (","Ou ka transfere bay 10 moun maksimòm":"Você pode encaminhar para no máximo 10 pessoas","Ou kite apèl gwoup la.":"Você saiu da chamada em grupo.","Ou kite gwoup la.":"Você saiu do grupo.","Ou kite live la.":"Você saiu da live.","Ou pa nan gwoup sa a ankò.":"Você não está mais neste grupo.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"Você não usou o NEVIATALK há 30 dias. Cadastre-se de novo para continuar.","Ou poko konekte.":"Você ainda não entrou.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Você ainda não definiu um PIN. Vá em Configurações → 🔒 Bloquear a conversa.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Você recusou a permissão de contatos. Para sincronizar, dê ao NEVIATALK ","Ou sispann suiv ":"Você deixou de seguir ","Ou sispann suiv chèn « ":"Você deixou de seguir o canal «","Ou sèten ou vle efase mesaj sa a ?":"Tem certeza de que quer excluir esta mensagem?","Ou sèten ou vle efase piblikasyon sa a ?":"Tem certeza de que quer excluir esta publicação?","Ou sèten ou vle kite gwoup « ":"Tem certeza de que quer sair do grupo «","Ouvri":"Abrir","PIN aktif · ":"PIN ativo · ","PIN lan chanje 🔒":"PIN alterado 🔒","PIN lan mete 🔒":"PIN definido 🔒","PIN lan pa bon. Eseye ankò (":"O PIN está errado. Tente de novo (","PIN lan pa bon. Rete tann ":"O PIN está errado. Aguarde ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN removido. As conversas não estão mais bloqueadas.","Pa gen diskisyon ki koresponn ak rechèch la.":"Nenhuma conversa corresponde à busca.","Pa gen lòt manm nan gwoup la pou w rele.":"Não há outros membros no grupo para ligar.","Pa ka jwenn sèvè a (":"Não foi possível chegar ao servidor (","Pa ka kopye tèks la.":"Não foi possível copiar o texto.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"Não foi possível compartilhar a live agora. Verifique sua conexão.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"Não foi possível salvar o toque no celular (espaço cheio?).","Pa ka verifye abòne w yo kounye a.":"Não foi possível verificar seus seguidores agora.","Pa ka verifye aktyalizasyon an : ":"Não foi possível verificar a atualização: ","Pa w":"Seu","Patisipan : ":"Participantes: ","Peze epi antre PIN ou pou w wè yo":"Toque e digite seu PIN para ver","Piblikasyon an efase.":"Publicação excluída.","Piblikasyon an parèt nan chèn nan ✅":"A publicação aparece no canal ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Você ainda não segue ninguém. Abra o perfil de um contato e toque em «Seguir».","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Ainda não há seguidores. Compartilhe o NEVIATALK com seus amigos para eles te seguirem!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Ainda não há conversas. Toque no botão verde no canto inferior direito para começar ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Ainda não há outras pessoas cadastradas. Convide seus amigos a instalar o NEVIATALK e ","Pwason":"Peixe","Retire ":"Remover ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"Remover o PIN? Todas as conversas bloqueadas serão desbloqueadas.","Retire chwa a (retounen sou Klasik)":"Remover a escolha (voltar para Clássico)","Retire kontak la":"Remover o contato","Retire sonri espesyal la (retounen sou pa defo a)":"Remover o toque especial (voltar para o padrão)","Ritm":"Ritmo","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Esse é o seu próprio número — você não precisa se adicionar.","Sesyon w ekspire. Enskri ankò pou kontinye.":"Sua sessão expirou. Cadastre-se de novo para continuar.","Sinkronizasyon an pa mache : ":"A sincronização não funciona: ","Sinkronizasyon fini : ":"Sincronização concluída: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Sincronização concluída: nenhum dos seus contatos está no NEVIATALK ainda.","Sinkronizasyon kontak la dezaktive.":"Sincronização de contatos desativada.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"A sincronização de contatos só funciona no app Android, ","Sispann suiv":"Deixar de seguir","Sispann tès la":"Parar o teste","Solèy kouche":"Pôr do sol","Solèy leve":"Nascer do sol","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"O som está pronto — toque em «Salvar o toque». Ele fica salvo só neste celular.","Son entegre NEVIATALK":"Som integrado do NEVIATALK","Son pa m":"Meu som","Son sa a ap sone lè ":"Este som vai tocar quando ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Este som vai tocar para todas as chamadas sem toque especial. Toque em ▶ para testar um som.","Sonri a anrejistre : ":"Toque salvo: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Toque especial removido — as chamadas deste contato vão usar o toque padrão.","Sonri pa defo : ":"Toque padrão: ","Sonri pa defo a retounen sou Klasik.":"O toque padrão voltou para Clássico.","Suiv an retou":"Seguir de volta","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Veja sua caixa de entrada (e o Spam) e digite o código de 6 dígitos aqui:","Telechajman an kòmanse ⬇️ ":"Download iniciado ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"O download da nova versão vai começar…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"O celular não tem espaço suficiente para salvar este som. Escolha um menor.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Este celular/navegador não suporta o PIN seguro.","Teste ":"Testar ","Ti pwen":"Pontinhos","Tout itilizatè NEVIATALK":"Todos os usuários do NEVIATALK","Transfere bay ":"Encaminhar para ","Transfè a pa mache. Eseye ankò.":"O encaminhamento não funcionou. Tente de novo.","Twòp PIN ki pa bon. Rete tann ":"Muitos PINs errados. Aguarde ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Verifique sua conexão com a internet e o endereço do servidor em Configurações.","Verifye koneksyon w epi peze ↻ anlè a.":"Verifique sua conexão e toque em ↻ no topo.","Videyo a pa ka li. Chwazi yon lòt videyo.":"O vídeo não pode ser lido. Escolha outro vídeo.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"O vídeo é muito grande (limite ~8 MB). Escolha um mais curto.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Envie o link de download para ele(a) instalar o app e se cadastrar: ","Vyolèt":"Violeta","Vèsyon ou genyen an : <strong>":"Sua versão: <strong>","Vèt fonse":"Verde escuro","Wouj fonse":"Vermelho escuro","Wè profil ":"Ver o perfil de ","Yon moun":"Alguém","Yè":"Ontem","anons live":"anúncio de live","ap ekri…":"está digitando…","chèn ou a":"seu canal","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"se cadastrar com o número de telefone deles — eles vão aparecer aqui automaticamente.","estati w":"seu status","foto pa w":"sua foto","gen ":"há ","jodi a ":"hoje ","kounye a":"agora","mande administratè a ba w kòd la.":"peça o código ao administrador.","pa defo":"padrão","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"não no navegador. Instale o APK do NEVIATALK para usar.","pèmisyon li kontak telefòn ou yo lè l mande w.":"permissão para ler os contatos do seu celular quando ele pedir.","pèsonalize":"personalizado","solèy":"sol","sou NEVIATALK. Ou manke ":" no NEVIATALK. Faltam ","yo nan seksyon « Kontak telefòn mwen » an.":" na seção «Contatos do meu celular».","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"uma nova mensagem, ou convide seus amigos a instalar o NEVIATALK.","⏹️ Sispann anrejistreman an":"⏹️ Parar a gravação","⚽ Aktivite":"⚽ Atividades","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ Você pode fazer uma live no NEVIATALK! Escreva um título e toque em «Começar a live».","✏️ Tèks":"✏️ Texto","❤️ Senbòl":"❤️ Símbolos","➡️ Moun l ap swiv":"➡️ Seguindo","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Atualizar agora (versão ","🆕 Nouvo vèsyon ":"🆕 Nova versão ","🍔 Manje":"🍔 Comida","🎤 Audio":"🎤 Áudio","🎤 Vwa":"🎤 Voz","🎬 Videyo":"🎬 Vídeo","🐶 Bèt/Nati":"🐶 Animais/Natureza","👋 Moun":"👋 Pessoas","👥 Abòne":"👥 Seguidores","👥 Gwoup · ":"👥 Grupo · ","💡 Objè":"💡 Objetos","📄 Dokiman":"📄 Documento","📷 Foto":"📷 Foto","🔒 Chanje PIN":"🔒 Mudar o PIN","🔒 Retire PIN":"🔒 Remover o PIN","🔓 Deverouye konvèsasyon":"🔓 Desbloquear a conversa","🔔 Sonri ":"🔔 Toque ","🔔 Sonri pa defo":"🔔 Toque padrão","🔴 An dirèk — ":"🔴 Ao vivo — ","🔴 Kòmanse live (":"🔴 Começar a live (","🔴 Mwen an live sou ":"🔴 Estou em live em ","😀 Figi":"😀 Rostos","🚗 Vwayaj":"🚗 Viagens","30 jou":"30 dias","Admin":"Admin","Facebook":"Facebook","Live":"Live","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Idioma","Lang app la":"Idioma do app","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Escolha o idioma que você quer que o app fale. A mudança vale na hora, sem reiniciar o app.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versão 1.7.2 — fale em tempo real com as pessoas que têm o mesmo app. Novo na 1.7.2: configuração de idioma (Kreyòl Ayisyen, Français, English) em Configurações. Antes: só os nomes aparecem, toque por contato, chamadas em grupo, conversas bloqueadas, seguidores e live.",") ✅ Kòmanse live la nan app ":") ✅ Comece a live no app ","Telechaje dokiman an":"Baixar o documento","Telechaje foto a":"Baixar a foto","Telechaje vwa a":"Baixar o áudio","Efase piblikasyon an":"Excluir a publicação","🔒 Gwoup verouye":"🔒 Grupo bloqueado","Li":"Lida","Rive":"Entregue","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versão 1.8.0 — fale em tempo real com as pessoas que têm o mesmo app. Novo na 1.8.0: bloqueio de contatos e lista negra, privacidade do status, compartilhar de novo e menções nos status, editar mensagens por 15 minutos, fonte do texto e cor do app. Antes: logo do NEVIATALK, configurações de idioma, só os nomes aparecem, toque por contato, chamadas em grupo, conversas bloqueadas, seguidores e live.","🚫 Bloke kontak la":"🚫 Bloquear o contato","✅ Debloke kontak la":"✅ Desbloquear o contato","🚫 Lis nwa":"🚫 Lista negra","Debloke":"Desbloquear","🚫 Mesaj kache":"🚫 Mensagem oculta","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"As pessoas que você bloqueia não podem mais te enviar mensagens nem te ligar, e não aparecem mais nos seus contatos nem nas suas conversas.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"Nos grupos, as mensagens das pessoas que você bloqueou ficam ocultas só na sua tela; os outros membros vão continuar vendo.","Poko gen moun ou bloke.":"Você ainda não bloqueou ninguém.","Wè epi debloke moun ou te bloke yo.":"Ver e desbloquear as pessoas que você bloqueou."," moun bloke":" pessoas bloqueadas","Bloke ":"Bloquear "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Esta pessoa não vai mais poder te enviar mensagens nem te ligar, e não vai mais aparecer nos seus contatos nem nas suas conversas. Nos grupos, as mensagens dela vão ficar ocultas na sua tela. Você pode desbloqueá-la quando quiser em Configurações → 🚫 Lista negra.","Debloke ":"Desbloquear "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Esta pessoa vai poder te enviar mensagens e te ligar de novo.","Ou bloke ":"Você bloqueou ","Ou debloke ":"Você desbloqueou ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Desbloqueie em Configurações → 🚫 Lista negra para falar com ele(a) de novo.","👁 Vi prive estati":"👁 Privacidade do status","👁 Vi prive estati : ":"👁 Privacidade do status: ","👁 Odyans : ":"👁 Público: ","Chwazi odyans estati a":"Escolher o público do status","Tout moun":"Todo mundo","Eksepte...":"Exceto...","Sèlman...":"Só...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Todas as pessoas que têm NEVIATALK podem ver seus status.","Sèlman kontak ou yo ka wè estati w yo.":"Só seus contatos podem ver seus status.","Tout moun eksepte moun ou chwazi yo.":"Todo mundo, exceto as pessoas que você escolher.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Só as pessoas que você escolher podem ver seus status.","Chwazi ki moun ki ka wè estati w yo.":"Escolha quem pode ver seus status.","Eksepte ":"Exceto ","Sèlman ":"Só "," kontak":" contato(s)","Eksepte moun sa yo":"Exceto estas pessoas","Sèlman moun sa yo":"Só estas pessoas","Moun ou chwazi yo pa ap wè estati w yo.":"As pessoas que você escolher não vão ver seus status.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Só as pessoas que você escolher vão ver seus status.","Chwazi omwen yon kontak pou « Sèlman... ».":"Escolha pelo menos um contato para «Só...».","Vi prive estati a anrejistre ✅":"Privacidade do status salva ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Publique um status de texto, foto, áudio ou vídeo (a foto e o vídeo vêm da galeria). Escolha quem pode ver com o botão Privacidade, e ele vai desaparecer automaticamente depois de 24 horas.","@ Mansyone":"@ Mencionar","Mansyone nan estati a":"Mencionar no status","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Escolha os contatos e grupos que você quer mencionar. Eles vão receber uma notificação.","Retire mansyon an":"Remover a menção"," mansyone w nan estati li 📣":" te mencionou no status dele(a) 📣"," mansyone gwoup ":" mencionou o grupo "," nan estati li 📣":" no status dele(a) 📣","Gwoup sa a pa disponib.":"Este grupo não está disponível.","↪️ Repataje":"↪️ Compartilhar de novo","↪️ Repataje depi":"↪️ Compartilhado de","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Status compartilhado de novo ✅ Agora ele aparece nos seus status.","Ap repataje…":"Compartilhando de novo…","✏️ Modifye":"✏️ Editar","✏️ Modifye mesaj la":"✏️ Editar a mensagem","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Você pode editar uma mensagem por 15 minutos depois de enviar.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"Os 15 minutos passaram: você não pode mais editar esta mensagem.","Anrejistre":"Salvar","Ap anrejistre…":"Salvando…","Mesaj la pa ka vid.":"A mensagem não pode estar vazia.","Mesaj la modifye ✅":"Mensagem editada ✅","modifye":"editada","🔤 Polis":"🔤 Fonte","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Escolha sua fonte e seu tamanho de texto favoritos. Vale para todo o app.","Defò":"Padrão","Serif":"Serif","Monospace":"Monoespaçada","Awondi":"Arredondada","Elegan":"Elegante","Gwosè tèks":"Tamanho do texto","Gwosè tèks : Ti":"Tamanho do texto: Pequeno","Gwosè tèks : Nòmal":"Tamanho do texto: Normal","Gwosè tèks : Gwo":"Tamanho do texto: Grande","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"Olá! Este é um exemplo de texto do NEVIATALK.","🎨 Koulè app la":"🎨 Cor do app","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"A cor do teclado do celular depende das configurações do seu celular; aqui você muda a cor do NEVIATALK, incluindo a barra onde você escreve suas mensagens.","Mov":"Roxo","Vèt":"Verde","Ble":"Azul","Woz":"Rosa","Oranj":"Laranja","Wouj":"Vermelho","Fini":"Concluir"," chwazi":" selecionado(s)","Peyi ou":"Seu país","Peyi moun nan":"País da pessoa","Kòd peyi a":"Código do país","Egzanp : +351":"Exemplo: +351","Egzanp : 3456 7890":"Exemplo: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Você pode se cadastrar de qualquer país com seu número e seu e-mail. Escolha seu país e depois escreva seu número sem o código do país. Se você já escreveu o número completo com +, vamos respeitar.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Você pode adicionar uma pessoa de qualquer país com o número dela. Escolha o país da pessoa e depois escreva o número dela sem o código do país. Se você já escreveu o número completo com +, vamos respeitar.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Escreva um número de telefone válido para o país que você escolheu.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Escreva o código do país (exemplo: +351) e um número de telefone válido.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Escreva o nome da pessoa e um número de telefone válido para o país que você escolheu.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Escreva o código do país (exemplo: +351) e o número da pessoa.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versão 1.8.1 — fale em tempo real com as pessoas que têm o mesmo app. Novo na 1.8.1: cadastro internacional com seletor de país, para pessoas de todos os países usarem o número e o e-mail delas. Antes: bloqueio de contatos e lista negra, privacidade do status, compartilhar de novo e menções nos status, editar mensagens por 15 minutos, fonte do texto, cor do app, logo do NEVIATALK, configurações de idioma, só os nomes das pessoas aparecem, toque por contato, chamadas em grupo, conversas bloqueadas, seguidores e live.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versão 1.9.0 — fale em tempo real com as pessoas que têm o mesmo app. Novo na 1.9.0: 13 idiomas — Kreyòl Ayisyen (padrão), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — cada pessoa pode colocar o app no idioma da sua região. Antes: cadastro internacional com seletor de país, bloqueio de contatos e lista negra, privacidade do status, compartilhar de novo e menções nos status, editar mensagens por 15 minutos, fonte do texto, cor do app, logo do NEVIATALK, só os nomes das pessoas aparecem, toque por contato, chamadas em grupo, conversas bloqueadas, seguidores e live."};
I18N_DICT.de = {"0 chwazi / 10":"0 ausgewählt / 10","0 manm chwazi":"0 Mitglied ausgewählt","Abòne":"Follower","Adrès sèvè NEVIATALK la":"NEVIATALK-Serveradresse","Ajoute estati":"Status hinzufügen","Ajoute kontak":"Kontakt hinzufügen","Ajoute kontak la":"Kontakt hinzufügen","Aktalizasyon":"Update","Anile":"Abbrechen","Anrejistre adrès la":"Adresse speichern","Anrejistre lyen yo":"Links speichern","Anrejistre sonri a":"Klingelton speichern","Anviwònman":"Einstellungen","Ap chaje estati yo…":"Status werden geladen…","Ap chaje…":"Wird geladen…","Ap sone…":"Es klingelt…","Ap verifye abòne w yo…":"Deine Follower werden geprüft…","Apre ›":"Weiter ›","Apèl":"Anrufe","Apèl ap antre…":"Eingehender Anruf…","Apèl gwoup":"Gruppenanruf","Apèl gwoup ap antre…":"Eingehender Gruppenanruf…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Konferenzanruf mit Gruppenmitgliedern — maximal 4 Personen.","Apèl videyo":"Videoanruf","Apèl vwa":"Sprachanruf","Audio":"Audio","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Ändere diese Adresse nur, wenn der Administrator dir eine andere gibt. Nach dem Speichern startet die App neu.","Chanje nimewo a":"Nummer ändern","Chwazi jiska 10 moun oswa gwoup.":"Wähle bis zu 10 Personen oder Gruppen.","Chèn li yo":"Kanäle","Dekonekte":"Abmelden","Dekouvri epi swiv chèn yo":"Kanäle entdecken und folgen","Deskripsyon":"Beschreibung","Di sa chèn nan ye…":"Beschreibe den Kanal…","Diskisyon":"Chats","Efase":"Löschen","Efase estati a":"Status löschen","Efase tout bagay apre 24 èdtan":"Alles nach 24 Stunden löschen","Egzanp : +509 3456 7890":"Beispiel: +509 3456 7890","Egzanp : Fanmi an":"Beispiel: Die Familie","Egzanp : Marie":"Beispiel: Marie","Egzanp : Nouvèl NEVIATALK":"Beispiel: NEVIATALK News","Egzanp : Pale sou fanmi an":"Beispiel: Über die Familie sprechen","Egzanp : RICKS":"Beispiel: RICKS","Egzanp : non@egzanp.com":"Beispiel: name@beispiel.com","Ekri estati ou a isit la…":"Schreib deinen Status hier…","Ekri yon mesaj…":"Schreib eine Nachricht…","Ekri yon piblikasyon…":"Schreib einen Beitrag…","Email ou":"Deine E-Mail","Emoji":"Emoji","Enfòmasyon gwoup":"Gruppeninfo","Estati":"Status","Estati foto":"Foto-Status","Fini live la":"Live beenden","Fond ekran":"Hintergrundbild","Fond ekran : pa defo":"Hintergrundbild: Standard","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Dieses Hintergrundbild gilt für alle Chats. Du kannst ein spezielles Hintergrundbild für einen einzelnen Chat über das ⋮-Menü im Chat festlegen.","Foto":"Foto","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"Das Foto kommt aus deiner Telefongalerie. Schau es dir an, bevor du es veröffentlichst.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"Dein Profilfoto erscheint neben deinem Namen in Kontakten, Chats und Status. Du kannst es jederzeit ändern.","Fèmen":"Schließen","Fèmen emoji yo":"Emojis schließen","Kite apèl la":"Anruf verlassen","Kite gwoup la":"Gruppe verlassen","Konfidansyalite":"Privatsphäre","Konfime epi kreye kont mwen":"Bestätigen und mein Konto erstellen","Konsènan":"Über","Kont mwen an":"Mein Konto","Kontak":"Kontakte","Koupe kamera a":"Kamera ausschalten","Koupe mikwo a":"Mikrofon stummschalten","Kreye chèn nan":"Kanal erstellen","Kreye gwoup la":"Gruppe erstellen","Kòd konfimasyon":"Bestätigungscode","Kòd konfimasyon an ap rive nan email ou a.":"Der Bestätigungscode kommt per E-Mail.","L ap swiv":"Folgt","Live NEVIATALK ak live moun w ap swiv yo":"NEVIATALK-Lives und Lives von Personen, denen du folgst","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"NEVIATALK-Live wird direkt von deinem Telefon gestreamt (maximal 10 Zuschauer). Für mehr Personen geh auf YouTube/Facebook live und teile den Link hier.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"YouTube/Facebook-Live findet in der YouTube- oder Facebook-App statt. NEVIATALK dient dazu, es anzukündigen und den Link mit deinen Followern zu teilen (in deinem Kanal und deinem Status).","Live k ap fèt kounye a":"Lives, die gerade laufen","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"Das Live findet in der YouTube- oder Facebook-App statt; NEVIATALK kündigt es an und teilt den Link mit deinen Followern.","Live pa m (NEVIATALK)":"Mein Live (NEVIATALK)","Lyen live Facebook mwen":"Mein Facebook-Live-Link","Lyen live YouTube mwen":"Mein YouTube-Live-Link","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Wenn du es einschaltest, sucht die App in deinen Telefonkontakten nach Personen, die bereits ein NEVIATALK-Konto haben, und sie erscheinen in der Kontaktliste mit dem Namen, den du für sie gespeichert hast.","Maksimòm 4 moun":"Maximal 4 Personen","Manm yo":"Mitglieder","Meni":"Menü","Meni konvèsasyon":"Chat-Menü","Mesaj":"Nachricht","Mesaj vokal":"Sprachnachricht","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"Nachrichten werden nach 24 Stunden automatisch vom Server gelöscht.","Moun ki gen NEVIATALK":"Personen auf NEVIATALK","Moun sa a poko gen chèn.":"Diese Person hat noch keinen Kanal.","Navigasyon prensipal":"Hauptnavigation","Nimewo telefòn li":"Telefonnummer","Nimewo telefòn ou":"Deine Telefonnummer","Non chèn nan":"Kanalname","Non gwoup la":"Gruppenname","Non moun nan":"Name der Person","Non ou":"Dein Name","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"Wir haben einen 6-stelligen Code an deine E-Mail gesendet. Gib ihn hier ein:","Nouvo chèn":"Neuer Kanal","Nouvo mesaj":"Neue Nachricht","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"Du kannst auch einen speziellen Klingelton für jeden Kontakt festlegen: Öffne den Chat, tippe auf ⋮ und dann auf „🔔 Klingelton dieses Kontakts“.","Ou poko mete PIN.":"Du hast noch keine PIN festgelegt.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"Die PIN und die Liste der gesperrten Chats werden nur auf diesem Telefon gespeichert. Gesperrte Chats erscheinen nicht in der Chatliste; du brauchst die PIN, um sie zu sehen.","Pa gen anyen ki koresponn ak rechèch la.":"Nichts entspricht der Suche.","Pa gen kontak ki koresponn ak rechèch la.":"Kein Kontakt entspricht der Suche.","Pa gen konvèsasyon verouye.":"Keine gesperrten Chats.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"Gerade läuft kein Live von Personen, denen du folgst.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Sprich mit Personen, die dieselbe App haben: Text, Sprache, Bilder, Dokumente, Videoanrufe.","Paramèt sèvè a":"Servereinstellungen","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Tippe auf die Schaltfläche, um deine Stimme aufzunehmen. Du kannst sie anhören, bevor du sie veröffentlichst.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Tippe auf die grüne Schaltfläche, wenn du bereit bist, lade die Datei herunter und installiere sie. Dein Konto und deine Nachrichten bleiben erhalten.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Drücke lange auf den Text, um den gewünschten Teil auszuwählen, und kopiere ihn dann.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Tippe auf „Nach Updates suchen“, um zu sehen, ob es eine neue Version gibt.","Pibliye":"Veröffentlichen","Pibliye estati a":"Status veröffentlichen","Pibliye foto, videyo oswa audio":"Foto, Video oder Audio veröffentlichen","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Veröffentliche einen Text-, Foto-, Audio- oder Video-Status (Foto und Video kommen aus der Galerie). Alle auf NEVIATALK werden ihn sehen, und er verschwindet automatisch nach 24 Stunden.","Poko gen chèn. Kreye premye chèn nan !":"Noch keine Kanäle. Erstelle den ersten Kanal!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Noch keine Kanäle. Tippe oben auf ➕, um den ersten Kanal zu erstellen!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Noch keine Chats. Tippe auf die grüne Schaltfläche unten rechts, um eine neue Nachricht zu beginnen, oder lade deine Freunde ein, NEVIATALK zu installieren.","Poko gen estati. Pibliye premye estati pa w la !":"Noch kein Status. Veröffentliche deinen ersten Status!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Noch keine Kontakte zum Anrufen. Wenn sich andere Personen auf NEVIATALK registrieren, erscheinen sie hier mit Anrufschaltflächen.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Noch keine anderen registrierten Personen. Lade deine Freunde ein, NEVIATALK zu installieren und sich mit ihrer Telefonnummer zu registrieren — sie erscheinen hier automatisch.","Poko gen moun ki wè estati sa a.":"Noch niemand hat diesen Status gesehen.","Poko gen piblikasyon nan chèn sa a.":"Noch keine Beiträge in diesem Kanal.","Profil":"Profil","Profil mwen":"Mein Profil","Rafrechi":"Aktualisieren","Rakwoché":"Auflegen","Refize":"Ablehnen","Rele yon kontak an vwa oswa videyo":"Einen Kontakt per Sprache oder Video anrufen","Reponn":"Annehmen","Retire PIN lan":"PIN entfernen","Retire fond la":"Hintergrundbild entfernen","Retire foto a":"Foto entfernen","Retire sonri espesyal la":"Speziellen Klingelton entfernen","Retounen":"Zurück","Sa w vle di a":"Was du sagen möchtest","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Nur der Kanalinhaber kann hier veröffentlichen. Du kannst die Beiträge lesen.","Sinkronize kontak telefòn mwen":"Meine Telefonkontakte synchronisieren","Son an lè w ap rele epi lè yon apèl ap antre.":"Der Ton, wenn du anrufst und wenn ein Anruf eingeht.","Son apèl":"Anrufton","Son pèsonèl la sere sou telefòn sa a sèlman.":"Der persönliche Ton wird nur auf diesem Telefon gespeichert.","Soneri apèl":"Anruf-Klingelton","Sonri pa defo : Klasik":"Standard-Klingelton: Klassisch","Suiv":"Folgen","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Folge Kanälen, um ihre Beiträge zu erhalten, oder erstelle deinen eigenen Kanal.","Sèvè a":"Server","Telechaje":"Herunterladen","Telechaje estati a":"Status herunterladen","Teste son an":"Ton testen","Tit live la":"Live-Titel","Tout kontak ou yo deja nan gwoup la.":"Alle deine Kontakte sind bereits in der Gruppe.","Transfere":"Weiterleiten","Tèks":"Text","Verifye aktyalizasyon":"Nach Updates suchen","Vibre pandan l ap sone":"Während des Klingelns vibrieren","Videyo":"Video","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"Das Video kommt aus deiner Telefongalerie (Limit ~8 MB). Schau es dir an, bevor du es veröffentlichst.","Voye":"Senden","Voye foto oswa dokiman":"Foto oder Dokument senden","Voye kòd konfimasyon an":"Bestätigungscode senden","Voye vwa a":"Sprache senden","Yo ap reverouye lè w fèmen app la":"Sie werden wieder gesperrt, wenn du die App schließt","Yo disparèt apre 24 èdtan":"Sie verschwinden nach 24 Stunden","— ap anrejistre…":"— Aufnahme läuft…","‹ Anvan":"‹ Zurück","↪️ Transfere":"↪️ Weiterleiten","↪️ Transfere bay…":"↪️ Weiterleiten an…","⚙️ Anviwònman":"⚙️ Einstellungen","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Meine YouTube/Facebook-Links festlegen","✏️ Estati tèks":"✏️ Text-Status","➕ Ajoute kontak":"➕ Kontakt hinzufügen","➕ Ajoute manm":"➕ Mitglied hinzufügen","➕ Nouvo chèn":"➕ Neuer Kanal","➡️ Moun m ap swiv":"➡️ Personen, denen ich folge","⬇️ Mete ajou kounye a":"⬇️ Jetzt aktualisieren","⬇️ Telechaje":"⬇️ Herunterladen","⭕ Estati":"⭕ Status","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Neue Version verfügbar. Du kannst aktualisieren, wenn du bereit bist — die App funktioniert normal weiter, während du wartest.","🎤 Estati audio":"🎤 Audio-Status","🎬 Estati videyo":"🎬 Video-Status","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Meinen Ton auswählen (Audiodatei, maximal 1 MB)","👁 0 moun wè l":"👁 0 Personen haben ihn gesehen","👁 Moun ki wè estati a":"👁 Personen, die den Status gesehen haben","👤 Profil kontak la":"👤 Kontaktprofil","👥 Abòne m yo":"👥 Meine Follower","👥 Enfòmasyon gwoup":"👥 Gruppeninfo","👥 Kontak":"👥 Kontakte","👥 Nouvo gwoup":"👥 Neue Gruppe","💬 Voye mesaj":"💬 Nachricht senden","📋 Kopye":"📋 Kopieren","📋 Kopye tout tèks la":"📋 Gesamten Text kopieren","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Gruppen-Sprachanruf (maximal 4 Personen)","📢 Chèn":"📢 Kanäle","📢 Nouvo chèn":"📢 Neuer Kanal","📤 Pataje live Facebook mwen":"📤 Mein Facebook-Live teilen","📤 Pataje live YouTube mwen":"📤 Mein YouTube-Live teilen","📤 Pataje lyen telechajman an":"📤 Download-Link teilen","📷 Chanje foto chèn nan":"📷 Kanalfoto ändern","📷 Chanje foto gwoup la":"📷 Gruppenfoto ändern","📷 Chanje foto profil":"📷 Profilfoto ändern","📷 Estati foto":"📷 Foto-Status","📷 Mete foto pa m":"📷 Mein Foto festlegen","📷 Profil mwen":"📷 Mein Profil","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Gruppen-Videoanruf (maximal 4 Personen)","🔍 Chèche kontak…":"🔍 Kontakte suchen…","🔍 Chèche…":"🔍 Suchen…","🔒 Konvèsasyon verouye":"🔒 Gesperrte Chats","🔒 Mete PIN":"🔒 PIN festlegen","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Chat sperren","🔔 Chwazi sonri pa defo a":"🔔 Standard-Klingelton auswählen","🔔 Sonri":"🔔 Klingelton","🔔 Sonri kontak sa a":"🔔 Klingelton dieses Kontakts","🔤 Seleksyone tèks":"🔤 Text auswählen","🔴 Kòmanse anrejistre":"🔴 Aufnahme starten","🔴 Kòmanse live":"🔴 Live starten","🔴 Live":"🔴 Live","🔴 Live YouTube / Facebook":"🔴 Live YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Live — ein Live starten oder ansehen","🖼️ Chanje fond ekran":"🖼️ Hintergrundbild ändern","🖼️ Fond ekran":"🖼️ Hintergrundbild","🗑️ Efase":"🗑️ Löschen","😊 Emoji":"😊 Emoji","🚪 Kite gwoup la":"🚪 Gruppe verlassen"," (maksimòm 4 moun)…":" (maximal 4 Personen)…"," (ou)":" (du)"," abòne":" Follower"," abòne obligatwa)":" Follower erforderlich)"," abòne pou live NEVIATALK":" Follower für NEVIATALK-Live"," abòne pou w fè live dirèkteman ":" Follower, um direkt live zu gehen "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" Follower. In der Zwischenzeit kannst du auf YouTube/Facebook live gehen und den Link hier teilen."," ajoute nan gwoup la ✅":" wurde zur Gruppe hinzugefügt ✅"," ajoute nan kontak ou yo ✅":" wurde zu deinen Kontakten hinzugefügt ✅"," antre nan apèl gwoup la.":" ist dem Gruppenanruf beigetreten."," antre nan live la 🔴":" ist dem Live beigetreten 🔴"," ap ekri…":" schreibt…"," ap envite w nan yon apèl gwoup ":" lädt dich zu einem Gruppenanruf ein "," ap fè live : ":" ist live: "," chwazi / 10":" ausgewählt / 10"," disponib — peze bouton vèt la lè w pare.":" verfügbar — tippe auf die grüne Schaltfläche, wenn du bereit bist."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" verfügbar. Du kannst aktualisieren, wenn du bereit bist — die App funktioniert normal weiter, während du wartest."," espektatè":" Zuschauer"," espektatè · maksimòm ":" Zuschauer · maximal "," espektatè).":" Zuschauer)."," estati · ":" Status · "," kite apèl gwoup la.":" hat den Gruppenanruf verlassen."," kontak jwenn sou NEVIATALK.":" Kontakte auf NEVIATALK gefunden."," kontak telefòn ou gen kont NEVIATALK deja — ":" deiner Telefonkontakte haben bereits ein NEVIATALK-Konto — "," kontak telefòn ou sou NEVIATALK.":" deiner Telefonkontakte auf NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" gesperrte Chats (nur auf diesem Telefon)."," kounye a ! Vin gade : ":" jetzt! Komm und schau zu: "," koupe.":" aus."," kòmanse suiv ou !":" hat begonnen, dir zu folgen!"," la pa valab. Verifye l nan Anviwònman.":" ist nicht gültig. Prüfe es in den Einstellungen."," la.":"."," manm":" Mitglieder"," manm chwazi":" Mitglied ausgewählt"," minit":" Minuten"," moun ap swiv":" folgt"," moun ap swiv · ":" folgt · "," moun l ap swiv":" folgt"," moun wè estati sa a":" Personen haben diesen Status gesehen"," moun wè l":" Personen haben ihn gesehen"," moun · maksimòm 4 moun":" Personen · maximal 4 Personen"," moun/gwoup ✅":" Personen/Gruppen ✅"," nan gwoup ":" in der Gruppe "," nan gwoup la":" in der Gruppe"," nan gwoup la ?":" in der Gruppe?"," nan yon gwoup":" in einer Gruppe"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" zuerst (Einstellungen → 🔴 Live YouTube/Facebook)."," ou a pataje (":" geteilt ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" kann nicht beitreten: Der Anruf ist voll (maximal 4 Personen)."," pa pase.":" ist nicht durchgegangen."," poko gen kont NEVIATALK ak nimewo sa a. ":" hat noch kein NEVIATALK-Konto mit dieser Nummer. "," refize apèl gwoup la.":" hat den Gruppenanruf abgelehnt."," rele w. Peze ▶ pou w teste yon son.":" ruft dich an. Tippe auf ▶, um einen Ton zu testen."," retire nan gwoup la.":" wurde aus der Gruppe entfernt."," retire nan kontak ou yo.":" wurde aus deinen Kontakten entfernt."," segonn.":" Sekunden."," · Dènye modifikasyon : ":" · Zuletzt geändert: "," · ap tann lòt manm yo…":" · wartet auf andere Mitglieder…"," » kreye ✅":"“ erstellt ✅"," » la ?":"“?"," » la deverouye 🔓":"“ entsperrt 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"“ gesperrt 🔒 Er wird nicht in der Chatliste erscheinen."," » la ✅":"“ ✅"," » la.":"“."," èdtan":" Stunden"," — peze pou w gade":" — tippen, um anzusehen","<br>Dènye vèsyon an : <strong>":"<br>Neueste Version: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>Du hast die neueste Version ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 Es gibt eine neue Version! Tippe auf die große grüne Schaltfläche „Jetzt aktualisieren“, wenn du bereit bist.","Adrès la dwe kòmanse ak https://":"Die Adresse muss mit https:// beginnen","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Serveradresse gespeichert. Die App startet neu…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Ein: Nachrichten werden nach 24 Stunden gelöscht.","An liy":"Online","Anrejistre vwa w anvan.":"Nimm zuerst deine Stimme auf.","Anrejistreman an vid. Eseye ankò.":"Die Aufnahme ist leer. Versuch es noch einmal.","Antre PIN 4 chif ou a.":"Gib deine 4-stellige PIN ein.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Gib den 6-stelligen Code hier ein. Wenn du ihn noch nicht erhalten hast, ","Antre menm PIN lan ankò pou w konfime.":"Gib dieselbe PIN noch einmal ein, um zu bestätigen.","Ap anrejistre foto a…":"Foto wird gespeichert…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Gruppenmitglieder werden eingeladen… (maximal 4 Personen)","Ap konekte ak live ":"Verbindung zum Live ","Ap konekte…":"Verbinden…","Ap konfime…":"Bestätigen…","Ap kreye chèn nan…":"Kanal wird erstellt…","Ap kreye gwoup la…":"Gruppe wird erstellt…","Ap kòmanse live la…":"Live wird gestartet…","Ap pibliye…":"Veröffentlichen…","Ap transfere…":"Weiterleiten…","Ap verifye…":"Prüfen…","Ap voye kòd la…":"Code wird gesendet…","Apèl gwoup la anile.":"Der Gruppenanruf wurde abgebrochen.","Apèl gwoup la plen (maksimòm 4 moun).":"Der Gruppenanruf ist voll (maximal 4 Personen).","Apèl gwoup videyo (maksimòm 4 moun)":"Gruppen-Videoanruf (maximal 4 Personen)","Apèl gwoup vwa (maksimòm 4 moun)":"Gruppen-Sprachanruf (maximal 4 Personen)","Apèl la anile.":"Der Anruf wurde abgebrochen.","Apèl la fini.":"Der Anruf ist beendet.","Apèl la koupe.":"Der Anruf wurde unterbrochen.","Apèl videyo ak ":"Videoanruf mit ","Apèl videyo ap antre…":"Eingehender Videoanruf…","Apèl vwa ak ":"Sprachanruf mit ","Apèl vwa ap antre…":"Eingehender Sprachanruf…","Ble fonse":"Dunkelblau","Byenveni sou NEVIATALK, ":"Willkommen bei NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Wähle mindestens ein Mitglied für die Gruppe.","Chwazi omwen yon moun oswa yon gwoup.":"Wähle mindestens eine Person oder Gruppe.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Wähle eine 4-stellige PIN. Sie wird nur auf diesem Telefon gespeichert.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Wähle eine Audiodatei (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Wähle eine Videodatei aus der Galerie.","Chwazi yon foto (imaj) nan galri a.":"Wähle ein Foto (Bild) aus der Galerie.","Chwazi yon foto (imaj) pou foto profil la.":"Wähle ein Foto (Bild) für das Profilfoto.","Chwazi yon foto (imaj).":"Wähle ein Foto (Bild).","Chwazi yon foto anvan.":"Wähle zuerst ein Foto.","Chwazi yon foto, yon videyo oswa yon audio.":"Wähle ein Foto, Video oder Audio.","Chwazi yon videyo anvan.":"Wähle zuerst ein Video.","Chèn NEVIATALK":"NEVIATALK-Kanal","Chèn « ":"Kanal „","Dans":"Tanz","De PIN yo pa menm. Rekòmanse.":"Die beiden PINs stimmen nicht überein. Fang von vorne an.","Deverouye ":"Entsperren ","Deverouye gwoup sa a":"Diese Gruppe entsperren","Deverouye konvèsasyon sa a":"Diesen Chat entsperren","Deverouye pou sesyon sa a — peze pou w wè yo":"Für diese Sitzung entsperrt — tippen, um sie zu sehen","Dezaktive : mesaj yo ap rete.":"Aus: Nachrichten bleiben erhalten.","Dokiman":"Dokument","Dènye fwa li te la : ":"Zuletzt online: ","Dènye fwa li te la : —":"Zuletzt online: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Schreib deine E-Mail — dorthin kommt der Bestätigungscode.","Ekri non chèn nan anvan.":"Schreib zuerst den Kanalnamen.","Ekri non gwoup la anvan.":"Schreib zuerst den Gruppennamen.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Schreib den Namen der Person und eine gültige Telefonnummer.","Ekri non ou ak nimewo telefòn ou.":"Schreib deinen Namen und deine Telefonnummer.","Ekri yon tèks pou estati a anvan.":"Schreib zuerst einen Text für den Status.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"Die E-Mail ist nicht gültig. Prüfe sie und versuch es noch einmal (Beispiel: name@beispiel.com).","Emoji ":"Emoji ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Installiere NEVIATALK, damit wir in Echtzeit sprechen können: ","Envite yo enstale app la !":"Lade sie ein, die App zu installieren!","Erè sèvè (":"Serverfehler (","Estati a efase.":"Status gelöscht.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"Der Audio-Status ist zu lang (Limit ~2 MB). Nimm einen kürzeren auf.","Estati mwen":"Mein Status","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Dein Status ist veröffentlicht ✅ Er verschwindet nach 24 Stunden.","Fichye a twò gwo (limit 8 Mo).":"Die Datei ist zu groß (Limit 8 MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"Die Audiodatei ist zu groß (Limit 1 MB). Wähle einen kürzeren Ton.","Fichye pa w — sere sou telefòn sa a sèlman":"Deine Datei — nur auf diesem Telefon gespeichert","Fond ekran (tout konvèsasyon) : ":"Hintergrundbild (alle Chats): ","Fond ekran an chanje 🖼️":"Hintergrundbild geändert 🖼️","Fond la retire.":"Hintergrundbild entfernt.","Fond sa a pou konvèsasyon sa a sèlman.":"Dieses Hintergrundbild ist nur für diesen Chat.","Fond sa a pou tout konvèsasyon yo.":"Dieses Hintergrundbild ist für alle Chats.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"Das Foto ist zu groß, um es als Hintergrundbild zu verwenden. Wähle ein kleineres.","Foto chèn nan chanje ✅":"Kanalfoto geändert ✅","Foto chèn nan retire.":"Kanalfoto entfernt.","Foto estati a":"Statusfoto","Foto gwoup la chanje ✅":"Gruppenfoto geändert ✅","Foto gwoup la retire.":"Gruppenfoto entfernt.","Foto profil la retire.":"Profilfoto entfernt.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"Dein Profilfoto wurde geändert ✅ Alle deine Kontakte werden es sehen.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Dieses Foto kann nicht gelesen werden. Wähle ein anderes Foto.","Gade":"Ansehen","Gwoup":"Gruppe","Gwoup « ":"Gruppe „","Itilizatè NEVIATALK":"NEVIATALK-Nutzer","Kamera a koupe.":"Kamera aus.","Kamera a louvri.":"Kamera ein.","Kamera/mikwo a pa disponib.":"Kamera/Mikrofon nicht verfügbar.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Kamera/Mikrofon nicht verfügbar. Gib der App die Berechtigungen für das Live.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Kamera/Mikrofon nicht verfügbar. Gib der App die Berechtigungen.","Kite live la":"Live verlassen","Klasik":"Klassisch","Klasik (pa defo)":"Klassisch (Standard)","Klòch":"Glocke","Koneksyon ak ":"Verbindung mit ","Konekte":"Verbunden","Konekte anvan pou w chanje foto profil ou.":"Melde dich zuerst an, um dein Profilfoto zu ändern.","Konekte anvan.":"Melde dich zuerst an.","Kontak mwen yo":"Meine Kontakte","Kontak telefòn mwen":"Meine Telefonkontakte","Konvèsasyon verouye (":"Gesperrte Chats (","Konvèsasyon « ":"Chat „","Kopye":"Kopieren","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Hör dir die Aufnahme an und tippe dann auf „Status veröffentlichen“, wenn sie gut ist.","Kòd konfimasyon an voye.":"Bestätigungscode gesendet.","Kòd la dwe gen 6 chif.":"Der Code muss 6 Ziffern haben.","Kòd la voye nan email ou a 📧":"Der Code wurde an deine E-Mail gesendet 📧","Live ":"Live ","Live la fini.":"Das Live ist beendet.","Live la plen (maksimòm ":"Das Live ist voll (maximal ","Live mwen":"Mein Live","Live mwen sou ":"Mein Live auf ","Lyen ":"Link ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Der Facebook-Link ist nicht gültig (Beispiel: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"Der YouTube-Link ist nicht gültig (Beispiel: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Link kopiert — füge ihn in eine Nachricht ein, um ihn zu senden.","Lyen live yo anrejistre ✅":"Live-Links gespeichert ✅","Lyen telechajman an : ":"Download-Link: ","Melodi dous":"Sanfte Melodie","Mesaj la efase.":"Nachricht gelöscht.","Mesaj la transfere bay ":"Nachricht weitergeleitet an ","Mesaj vokal la twò long.":"Die Sprachnachricht ist zu lang.","Mete lyen live ":"Live-Link festlegen ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Lege zuerst eine 4-stellige PIN fest, damit du Chats sperren kannst.","Mikwo a koupe.":"Mikrofon stummgeschaltet.","Mikwo a louvri.":"Mikrofon ein.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Mikrofon nicht verfügbar. Gib der App die Mikrofonberechtigung in deinen Telefoneinstellungen und versuch es dann noch einmal.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Mikrofon nicht verfügbar. Gib der App die Mikrofonberechtigung.","Nou voye kòd la nan email ou a (":"Wir haben den Code an deine E-Mail gesendet (","Nouvo mesaj de ":"Neue Nachricht von ","Nouvo mesaj 🔒":"Neue Nachricht 🔒","Nouvo vèsyon ":"Neue Version ","Nwit":"Nacht","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Keiner deiner Telefonkontakte hat noch ein NEVIATALK-Konto. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Du bist live 🔴 Deine Follower erhalten die Ankündigung.","Ou ap suiv ":"Du folgst ","Ou ap suiv chèn « ":"Du folgst dem Kanal „","Ou bezwen ":"Du brauchst ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Du brauchst 1000 Follower für NEVIATALK-Live.","Ou deja nan yon apèl oswa yon live.":"Du bist bereits in einem Anruf oder einem Live.","Ou dekonekte.":"Du bist abgemeldet.","Ou gen dènye vèsyon an (":"Du hast die neueste Version (","Ou ka transfere bay 10 moun maksimòm":"Du kannst an maximal 10 Personen weiterleiten","Ou kite apèl gwoup la.":"Du hast den Gruppenanruf verlassen.","Ou kite gwoup la.":"Du hast die Gruppe verlassen.","Ou kite live la.":"Du hast das Live verlassen.","Ou pa nan gwoup sa a ankò.":"Du bist nicht mehr in dieser Gruppe.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"Du hast NEVIATALK seit 30 Tagen nicht genutzt. Registriere dich erneut, um fortzufahren.","Ou poko konekte.":"Du bist noch nicht angemeldet.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Du hast noch keine PIN festgelegt. Geh zu Einstellungen → 🔒 Chats sperren.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Du hast die Kontaktberechtigung abgelehnt. Um zu synchronisieren, gib NEVIATALK ","Ou sispann suiv ":"Du folgst nicht mehr ","Ou sispann suiv chèn « ":"Du folgst dem Kanal nicht mehr „","Ou sèten ou vle efase mesaj sa a ?":"Bist du sicher, dass du diese Nachricht löschen möchtest?","Ou sèten ou vle efase piblikasyon sa a ?":"Bist du sicher, dass du diesen Beitrag löschen möchtest?","Ou sèten ou vle kite gwoup « ":"Bist du sicher, dass du die Gruppe verlassen möchtest „","Ouvri":"Öffnen","PIN aktif · ":"PIN aktiv · ","PIN lan chanje 🔒":"PIN geändert 🔒","PIN lan mete 🔒":"PIN festgelegt 🔒","PIN lan pa bon. Eseye ankò (":"Die PIN ist falsch. Versuch es noch einmal (","PIN lan pa bon. Rete tann ":"Die PIN ist falsch. Warte ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN entfernt. Chats sind nicht mehr gesperrt.","Pa gen diskisyon ki koresponn ak rechèch la.":"Keine Chats entsprechen der Suche.","Pa gen lòt manm nan gwoup la pou w rele.":"Es gibt keine anderen Gruppenmitglieder zum Anrufen.","Pa ka jwenn sèvè a (":"Server kann nicht erreicht werden (","Pa ka kopye tèks la.":"Text kann nicht kopiert werden.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"Das Live kann jetzt nicht geteilt werden. Prüfe deine Verbindung.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"Klingelton kann nicht auf dem Telefon gespeichert werden (Speicher voll?).","Pa ka verifye abòne w yo kounye a.":"Deine Follower können jetzt nicht geprüft werden.","Pa ka verifye aktyalizasyon an : ":"Nach Updates kann nicht gesucht werden: ","Pa w":"Deins","Patisipan : ":"Teilnehmer: ","Peze epi antre PIN ou pou w wè yo":"Tippe und gib deine PIN ein, um sie zu sehen","Piblikasyon an efase.":"Beitrag gelöscht.","Piblikasyon an parèt nan chèn nan ✅":"Der Beitrag erscheint im Kanal ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Du folgst noch niemandem. Öffne ein Kontaktprofil und tippe auf „Folgen“.","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Noch keine Follower. Teile NEVIATALK mit deinen Freunden, damit sie dir folgen!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Noch keine Chats. Tippe auf die grüne Schaltfläche unten rechts, um zu beginnen ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Noch keine anderen registrierten Personen. Lade deine Freunde ein, NEVIATALK zu installieren und ","Pwason":"Fisch","Retire ":"Entfernen ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"PIN entfernen? Alle gesperrten Chats werden entsperrt.","Retire chwa a (retounen sou Klasik)":"Auswahl entfernen (zurück zu Klassisch)","Retire kontak la":"Kontakt entfernen","Retire sonri espesyal la (retounen sou pa defo a)":"Speziellen Klingelton entfernen (zurück zum Standard)","Ritm":"Rhythmus","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Das ist deine eigene Nummer — du musst dich nicht selbst hinzufügen.","Sesyon w ekspire. Enskri ankò pou kontinye.":"Deine Sitzung ist abgelaufen. Registriere dich erneut, um fortzufahren.","Sinkronizasyon an pa mache : ":"Synchronisierung funktioniert nicht: ","Sinkronizasyon fini : ":"Synchronisierung abgeschlossen: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Synchronisierung abgeschlossen: Keiner deiner Kontakte ist noch auf NEVIATALK.","Sinkronizasyon kontak la dezaktive.":"Kontaktsynchronisierung ausgeschaltet.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"Kontaktsynchronisierung funktioniert nur in der Android-App, ","Sispann suiv":"Nicht mehr folgen","Sispann tès la":"Test stoppen","Solèy kouche":"Sonnenuntergang","Solèy leve":"Sonnenaufgang","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"Der Ton ist bereit — tippe auf „Klingelton speichern“. Er wird nur auf diesem Telefon gespeichert.","Son entegre NEVIATALK":"Eingebauter NEVIATALK-Ton","Son pa m":"Mein Ton","Son sa a ap sone lè ":"Dieser Ton klingelt, wenn ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Dieser Ton klingelt für alle Anrufe ohne speziellen Klingelton. Tippe auf ▶, um einen Ton zu testen.","Sonri a anrejistre : ":"Klingelton gespeichert: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Spezieller Klingelton entfernt — die Anrufe dieses Kontakts verwenden den Standard-Klingelton.","Sonri pa defo : ":"Standard-Klingelton: ","Sonri pa defo a retounen sou Klasik.":"Der Standard-Klingelton ist wieder Klassisch.","Suiv an retou":"Zurückfolgen","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Prüfe deinen Posteingang (und Spam) und gib dann den 6-stelligen Code hier ein:","Telechajman an kòmanse ⬇️ ":"Download gestartet ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"Der Download der neuen Version beginnt…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"Das Telefon hat nicht genug Speicherplatz, um diesen Ton zu speichern. Wähle einen kleineren.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Dieses Telefon/dieser Browser unterstützt die sichere PIN nicht.","Teste ":"Testen ","Ti pwen":"Punkte","Tout itilizatè NEVIATALK":"Alle NEVIATALK-Nutzer","Transfere bay ":"Weiterleiten an ","Transfè a pa mache. Eseye ankò.":"Weiterleiten hat nicht funktioniert. Versuch es noch einmal.","Twòp PIN ki pa bon. Rete tann ":"Zu viele falsche PINs. Warte ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Prüfe deine Internetverbindung und die Serveradresse in den Einstellungen.","Verifye koneksyon w epi peze ↻ anlè a.":"Prüfe deine Verbindung und tippe oben auf ↻.","Videyo a pa ka li. Chwazi yon lòt videyo.":"Das Video kann nicht gelesen werden. Wähle ein anderes Video.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"Das Video ist zu groß (Limit ~8 MB). Wähle ein kürzeres.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Sende ihnen den Download-Link, damit sie die App installieren und sich registrieren können: ","Vyolèt":"Lila","Vèsyon ou genyen an : <strong>":"Deine Version: <strong>","Vèt fonse":"Dunkelgrün","Wouj fonse":"Dunkelrot","Wè profil ":"Profil ansehen ","Yon moun":"Jemand","Yè":"Gestern","anons live":"Live-Ankündigung","ap ekri…":"schreibt…","chèn ou a":"dein Kanal","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"sich mit ihrer Telefonnummer zu registrieren — sie erscheinen hier automatisch.","estati w":"dein Status","foto pa w":"dein Foto","gen ":"vor ","jodi a ":"heute ","kounye a":"jetzt","mande administratè a ba w kòd la.":"bitte den Administrator um den Code.","pa defo":"Standard","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"nicht im Browser. Installiere die NEVIATALK-APK, um sie zu nutzen.","pèmisyon li kontak telefòn ou yo lè l mande w.":"die Berechtigung, deine Telefonkontakte zu lesen, wenn sie dich fragt.","pèsonalize":"benutzerdefiniert","solèy":"Sonne","sou NEVIATALK. Ou manke ":" auf NEVIATALK. Dir fehlen ","yo nan seksyon « Kontak telefòn mwen » an.":" im Bereich „Meine Telefonkontakte“.","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"eine neue Nachricht oder lade deine Freunde ein, NEVIATALK zu installieren.","⏹️ Sispann anrejistreman an":"⏹️ Aufnahme stoppen","⚽ Aktivite":"⚽ Aktivitäten","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ Du kannst auf NEVIATALK live gehen! Schreib einen Titel und tippe auf „Live starten“.","✏️ Tèks":"✏️ Text","❤️ Senbòl":"❤️ Symbole","➡️ Moun l ap swiv":"➡️ Folgt","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Jetzt aktualisieren (Version ","🆕 Nouvo vèsyon ":"🆕 Neue Version ","🍔 Manje":"🍔 Essen","🎤 Audio":"🎤 Audio","🎤 Vwa":"🎤 Sprache","🎬 Videyo":"🎬 Video","🐶 Bèt/Nati":"🐶 Tiere/Natur","👋 Moun":"👋 Personen","👥 Abòne":"👥 Follower","👥 Gwoup · ":"👥 Gruppe · ","💡 Objè":"💡 Objekte","📄 Dokiman":"📄 Dokument","📷 Foto":"📷 Foto","🔒 Chanje PIN":"🔒 PIN ändern","🔒 Retire PIN":"🔒 PIN entfernen","🔓 Deverouye konvèsasyon":"🔓 Chat entsperren","🔔 Sonri ":"🔔 Klingelton ","🔔 Sonri pa defo":"🔔 Standard-Klingelton","🔴 An dirèk — ":"🔴 Live — ","🔴 Kòmanse live (":"🔴 Live starten (","🔴 Mwen an live sou ":"🔴 Ich bin live auf ","😀 Figi":"😀 Gesichter","🚗 Vwayaj":"🚗 Reisen","30 jou":"30 Tage","Admin":"Admin","Facebook":"Facebook","Live":"Live","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Sprache","Lang app la":"App-Sprache","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Wähle die Sprache, die die App sprechen soll. Die Änderung gilt sofort, ohne die App neu zu starten.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK Version 1.7.2 — sprich in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.7.2: Spracheinstellung (Kreyòl Ayisyen, Français, English) in den Einstellungen. Vorher: nur Namen angezeigt, Klingelton pro Kontakt, Gruppenanrufe, gesperrte Chats, Follower und Live.",") ✅ Kòmanse live la nan app ":") ✅ Starte das Live in der App ","Telechaje dokiman an":"Dokument herunterladen","Telechaje foto a":"Foto herunterladen","Telechaje vwa a":"Sprache herunterladen","Efase piblikasyon an":"Beitrag löschen","🔒 Gwoup verouye":"🔒 Gesperrte Gruppe","Li":"Gelesen","Rive":"Zugestellt","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK Version 1.8.0 — sprich in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.8.0: Kontakte blockieren und schwarze Liste, Status-Privatsphäre, erneutes Teilen und Erwähnungen im Status, Nachrichten 15 Minuten lang bearbeiten, Textschrift und App-Farbe. Vorher: NEVIATALK-Logo, Spracheinstellungen, nur Namen angezeigt, Klingelton pro Kontakt, Gruppenanrufe, gesperrte Chats, Follower und Live.","🚫 Bloke kontak la":"🚫 Kontakt blockieren","✅ Debloke kontak la":"✅ Kontakt entsperren","🚫 Lis nwa":"🚫 Schwarze Liste","Debloke":"Entsperren","🚫 Mesaj kache":"🚫 Ausgeblendete Nachricht","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"Personen, die du blockierst, können dir keine Nachrichten mehr senden oder dich anrufen und erscheinen nicht mehr in deinen Kontakten oder Chats.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"In Gruppen werden Nachrichten von Personen, die du blockiert hast, nur auf deinem Bildschirm ausgeblendet; andere Mitglieder sehen sie weiterhin.","Poko gen moun ou bloke.":"Du hast noch niemanden blockiert.","Wè epi debloke moun ou te bloke yo.":"Sieh dir die Personen an, die du blockiert hast, und entsperre sie."," moun bloke":" blockierte Personen","Bloke ":"Blockieren "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Diese Person kann dir keine Nachrichten mehr senden oder dich anrufen und wird nicht mehr in deinen Kontakten oder Chats erscheinen. In Gruppen werden ihre Nachrichten auf deinem Bildschirm ausgeblendet. Du kannst sie jederzeit in Einstellungen → 🚫 Schwarze Liste entsperren.","Debloke ":"Entsperren "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Diese Person kann dir wieder Nachrichten senden und dich anrufen.","Ou bloke ":"Du hast blockiert ","Ou debloke ":"Du hast entsperrt ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Entsperre sie in Einstellungen → 🚫 Schwarze Liste, um wieder mit ihr zu sprechen.","👁 Vi prive estati":"👁 Status-Privatsphäre","👁 Vi prive estati : ":"👁 Status-Privatsphäre: ","👁 Odyans : ":"👁 Publikum: ","Chwazi odyans estati a":"Status-Publikum auswählen","Tout moun":"Alle","Eksepte...":"Außer...","Sèlman...":"Nur...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Alle mit NEVIATALK können deinen Status sehen.","Sèlman kontak ou yo ka wè estati w yo.":"Nur deine Kontakte können deinen Status sehen.","Tout moun eksepte moun ou chwazi yo.":"Alle außer den Personen, die du auswählst.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Nur die Personen, die du auswählst, können deinen Status sehen.","Chwazi ki moun ki ka wè estati w yo.":"Wähle, wer deinen Status sehen kann.","Eksepte ":"Außer ","Sèlman ":"Nur "," kontak":" Kontakt(e)","Eksepte moun sa yo":"Außer diesen Personen","Sèlman moun sa yo":"Nur diese Personen","Moun ou chwazi yo pa ap wè estati w yo.":"Die Personen, die du auswählst, werden deinen Status nicht sehen.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Nur die Personen, die du auswählst, werden deinen Status sehen.","Chwazi omwen yon kontak pou « Sèlman... ».":"Wähle mindestens einen Kontakt für „Nur...“.","Vi prive estati a anrejistre ✅":"Status-Privatsphäre gespeichert ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Veröffentliche einen Text-, Foto-, Audio- oder Video-Status (Foto und Video aus der Galerie). Wähle mit der Schaltfläche Privatsphäre, wer ihn sehen kann, und er verschwindet automatisch nach 24 Stunden.","@ Mansyone":"@ Erwähnen","Mansyone nan estati a":"Im Status erwähnen","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Wähle die Kontakte und Gruppen, die du erwähnen möchtest. Sie erhalten eine Benachrichtigung.","Retire mansyon an":"Erwähnung entfernen"," mansyone w nan estati li 📣":" hat dich in seinem Status erwähnt 📣"," mansyone gwoup ":" hat die Gruppe erwähnt "," nan estati li 📣":" in seinem Status 📣","Gwoup sa a pa disponib.":"Diese Gruppe ist nicht verfügbar.","↪️ Repataje":"↪️ Erneut teilen","↪️ Repataje depi":"↪️ Erneut geteilt von","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Status erneut geteilt ✅ Er erscheint jetzt in deinem Status.","Ap repataje…":"Erneut teilen…","✏️ Modifye":"✏️ Bearbeiten","✏️ Modifye mesaj la":"✏️ Nachricht bearbeiten","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Du kannst eine Nachricht 15 Minuten lang nach dem Senden bearbeiten.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"Die 15 Minuten sind vorbei: Du kannst diese Nachricht nicht mehr bearbeiten.","Anrejistre":"Speichern","Ap anrejistre…":"Speichern…","Mesaj la pa ka vid.":"Die Nachricht darf nicht leer sein.","Mesaj la modifye ✅":"Nachricht bearbeitet ✅","modifye":"bearbeitet","🔤 Polis":"🔤 Schriftart","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Wähle deine Lieblingsschriftart und Textgröße. Sie gilt in der ganzen App.","Defò":"Standard","Serif":"Serif","Monospace":"Monospace","Awondi":"Abgerundet","Elegan":"Elegant","Gwosè tèks":"Textgröße","Gwosè tèks : Ti":"Textgröße: Klein","Gwosè tèks : Nòmal":"Textgröße: Normal","Gwosè tèks : Gwo":"Textgröße: Groß","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"Hallo! Dies ist ein Beispiel für NEVIATALK-Text.","🎨 Koulè app la":"🎨 App-Farbe","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"Die Farbe der Telefontastatur selbst hängt von deinen Telefoneinstellungen ab; hier änderst du die Farbe von NEVIATALK, einschließlich der Leiste, in der du Nachrichten schreibst.","Mov":"Lila","Vèt":"Grün","Ble":"Blau","Woz":"Rosa","Oranj":"Orange","Wouj":"Rot","Fini":"Fertig"," chwazi":" ausgewählt","Peyi ou":"Dein Land","Peyi moun nan":"Land der Person","Kòd peyi a":"Ländervorwahl","Egzanp : +351":"Beispiel: +351","Egzanp : 3456 7890":"Beispiel: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Du kannst dich aus jedem Land mit deiner Nummer und deiner E-Mail registrieren. Wähle dein Land und gib dann deine Nummer ohne Ländervorwahl ein. Wenn du die vollständige Nummer bereits mit + eingegeben hast, respektieren wir sie.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Du kannst eine Person aus jedem Land mit ihrer Nummer hinzufügen. Wähle das Land der Person und gib dann ihre Nummer ohne Ländervorwahl ein. Wenn du die vollständige Nummer bereits mit + eingegeben hast, respektieren wir sie.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Gib eine gültige Telefonnummer für das Land ein, das du ausgewählt hast.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Gib die Ländervorwahl (Beispiel: +351) und eine gültige Telefonnummer ein.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Gib den Namen der Person und eine gültige Telefonnummer für das Land ein, das du ausgewählt hast.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Gib die Ländervorwahl (Beispiel: +351) und die Nummer der Person ein.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK Version 1.8.1 — chatte in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.8.1: internationale Registrierung mit Länderauswahl, damit Personen in jedem Land ihre Nummer und E-Mail nutzen können. Vorher: Kontakte blockieren und schwarze Liste, Status-Privatsphäre, erneutes Teilen und Erwähnungen im Status, Nachrichten 15 Minuten lang bearbeiten, Textschrift, App-Farbe, NEVIATALK-Logo, Spracheinstellungen, nur die Namen der Personen werden angezeigt, Klingelton pro Kontakt, Gruppenanrufe, gesperrte Chats, Follower und Live.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK Version 1.9.0 — chatte in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.9.0: 13 Sprachen — Kreyòl Ayisyen (Standard), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — jede Person kann die App auf die Sprache ihrer Region einstellen. Vorher: internationale Registrierung mit Länderauswahl, Kontakte blockieren und schwarze Liste, Status-Privatsphäre, erneutes Teilen und Erwähnungen im Status, Nachrichten 15 Minuten lang bearbeiten, Textschrift, App-Farbe, NEVIATALK-Logo, nur die Namen der Personen werden angezeigt, Klingelton pro Kontakt, Gruppenanrufe, gesperrte Chats, Follower und Live."};
I18N_DICT.it = {"0 chwazi / 10":"0 selezionati / 10","0 manm chwazi":"0 membro selezionato","Abòne":"Follower","Adrès sèvè NEVIATALK la":"Indirizzo del server NEVIATALK","Ajoute estati":"Aggiungi stato","Ajoute kontak":"Aggiungi contatto","Ajoute kontak la":"Aggiungi il contatto","Aktalizasyon":"Aggiornamento","Anile":"Annulla","Anrejistre adrès la":"Salva l'indirizzo","Anrejistre lyen yo":"Salva i link","Anrejistre sonri a":"Salva la suoneria","Anviwònman":"Impostazioni","Ap chaje estati yo…":"Caricamento degli stati…","Ap chaje…":"Caricamento…","Ap sone…":"Sta squillando…","Ap verifye abòne w yo…":"Verifica dei tuoi follower…","Apre ›":"Avanti ›","Apèl":"Chiamate","Apèl ap antre…":"Chiamata in arrivo…","Apèl gwoup":"Chiamata di gruppo","Apèl gwoup ap antre…":"Chiamata di gruppo in arrivo…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Chiamata in conferenza con i membri del gruppo — massimo 4 persone.","Apèl videyo":"Videochiamata","Apèl vwa":"Chiamata vocale","Audio":"Audio","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Cambia questo indirizzo solo se l'amministratore te ne dà un altro. Dopo il salvataggio, l'app si riavvierà.","Chanje nimewo a":"Cambia il numero","Chwazi jiska 10 moun oswa gwoup.":"Scegli fino a 10 persone o gruppi.","Chèn li yo":"I suoi canali","Dekonekte":"Esci","Dekouvri epi swiv chèn yo":"Scopri e segui i canali","Deskripsyon":"Descrizione","Di sa chèn nan ye…":"Descrivi il canale…","Diskisyon":"Chat","Efase":"Elimina","Efase estati a":"Elimina lo stato","Efase tout bagay apre 24 èdtan":"Elimina tutto dopo 24 ore","Egzanp : +509 3456 7890":"Esempio: +509 3456 7890","Egzanp : Fanmi an":"Esempio: La famiglia","Egzanp : Marie":"Esempio: Marie","Egzanp : Nouvèl NEVIATALK":"Esempio: Notizie NEVIATALK","Egzanp : Pale sou fanmi an":"Esempio: Parlare della famiglia","Egzanp : RICKS":"Esempio: RICKS","Egzanp : non@egzanp.com":"Esempio: nome@esempio.com","Ekri estati ou a isit la…":"Scrivi il tuo stato qui…","Ekri yon mesaj…":"Scrivi un messaggio…","Ekri yon piblikasyon…":"Scrivi un post…","Email ou":"La tua e-mail","Emoji":"Emoji","Enfòmasyon gwoup":"Info gruppo","Estati":"Stato","Estati foto":"Stato foto","Fini live la":"Termina la diretta","Fond ekran":"Sfondo","Fond ekran : pa defo":"Sfondo: predefinito","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Questo sfondo si applica a tutte le chat. Puoi impostare uno sfondo speciale per una singola chat dal menu ⋮ dentro la chat.","Foto":"Foto","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"La foto proviene dalla galleria del tuo telefono. Guardala prima di pubblicarla.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"La tua foto del profilo appare accanto al tuo nome nei contatti, nelle chat e negli stati. Puoi cambiarla quando vuoi.","Fèmen":"Chiudi","Fèmen emoji yo":"Chiudi le emoji","Kite apèl la":"Abbandona la chiamata","Kite gwoup la":"Abbandona il gruppo","Konfidansyalite":"Privacy","Konfime epi kreye kont mwen":"Conferma e crea il mio account","Konsènan":"Informazioni","Kont mwen an":"Il mio account","Kontak":"Contatti","Koupe kamera a":"Disattiva la fotocamera","Koupe mikwo a":"Disattiva il microfono","Kreye chèn nan":"Crea il canale","Kreye gwoup la":"Crea il gruppo","Kòd konfimasyon":"Codice di conferma","Kòd konfimasyon an ap rive nan email ou a.":"Il codice di conferma arriverà nella tua e-mail.","L ap swiv":"Seguiti","Live NEVIATALK ak live moun w ap swiv yo":"Dirette NEVIATALK e dirette delle persone che segui","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"La diretta NEVIATALK viene trasmessa direttamente dal tuo telefono (massimo 10 spettatori). Per più persone, vai in diretta su YouTube/Facebook e condividi il link qui.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"La diretta YouTube/Facebook avviene nell'app YouTube o Facebook. NEVIATALK serve ad annunciarla e a condividere il link con i tuoi follower (nel tuo canale e nel tuo stato).","Live k ap fèt kounye a":"Dirette in corso ora","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"La diretta avviene nell'app YouTube o Facebook; NEVIATALK la annuncia e condivide il link con i tuoi follower.","Live pa m (NEVIATALK)":"La mia diretta (NEVIATALK)","Lyen live Facebook mwen":"Link della mia diretta Facebook","Lyen live YouTube mwen":"Link della mia diretta YouTube","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Quando lo attivi, l'app cerca nei contatti del tuo telefono le persone che hanno già un account NEVIATALK, e appariranno nell'elenco dei contatti con il nome che hai salvato per loro.","Maksimòm 4 moun":"Massimo 4 persone","Manm yo":"Membri","Meni":"Menu","Meni konvèsasyon":"Menu della chat","Mesaj":"Messaggio","Mesaj vokal":"Messaggio vocale","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"I messaggi vengono eliminati automaticamente dal server dopo 24 ore.","Moun ki gen NEVIATALK":"Persone su NEVIATALK","Moun sa a poko gen chèn.":"Questa persona non ha ancora un canale.","Navigasyon prensipal":"Navigazione principale","Nimewo telefòn li":"Il suo numero di telefono","Nimewo telefòn ou":"Il tuo numero di telefono","Non chèn nan":"Nome del canale","Non gwoup la":"Nome del gruppo","Non moun nan":"Nome della persona","Non ou":"Il tuo nome","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"Abbiamo inviato un codice di 6 cifre alla tua e-mail. Inseriscilo qui:","Nouvo chèn":"Nuovo canale","Nouvo mesaj":"Nuovo messaggio","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"Puoi anche impostare una suoneria speciale per ogni contatto: apri la chat, tocca ⋮, poi «🔔 Suoneria di questo contatto».","Ou poko mete PIN.":"Non hai ancora impostato un PIN.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"Il PIN e l'elenco delle chat bloccate sono conservati solo su questo telefono. Le chat bloccate non appaiono nell'elenco Chat; ti serve il PIN per vederle.","Pa gen anyen ki koresponn ak rechèch la.":"Niente corrisponde alla ricerca.","Pa gen kontak ki koresponn ak rechèch la.":"Nessun contatto corrisponde alla ricerca.","Pa gen konvèsasyon verouye.":"Nessuna chat bloccata.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"Nessuna diretta in corso ora dalle persone che segui.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Parla con le persone che hanno la stessa app: testo, voce, immagini, documenti, videochiamate.","Paramèt sèvè a":"Impostazioni del server","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Tocca il pulsante per registrare la tua voce. Puoi ascoltarla prima di pubblicarla.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Tocca il pulsante verde quando sei pronto, scarica il file, poi installalo. Il tuo account e i tuoi messaggi rimarranno.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Tieni premuto il testo per selezionare la parte che vuoi, poi copiala.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Tocca «Verifica aggiornamenti» per vedere se c'è una nuova versione.","Pibliye":"Pubblica","Pibliye estati a":"Pubblica stato","Pibliye foto, videyo oswa audio":"Pubblica foto, video o audio","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Pubblica uno stato di testo, foto, audio o video (foto e video provengono dalla galleria). Tutti su NEVIATALK lo vedranno, e scomparirà automaticamente dopo 24 ore.","Poko gen chèn. Kreye premye chèn nan !":"Ancora nessun canale. Crea il primo canale!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Ancora nessun canale. Tocca ➕ in alto per creare il primo canale!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Ancora nessuna chat. Tocca il pulsante verde in basso a destra per iniziare un nuovo messaggio, o invita i tuoi amici a installare NEVIATALK.","Poko gen estati. Pibliye premye estati pa w la !":"Ancora nessuno stato. Pubblica il tuo primo stato!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Ancora nessun contatto da chiamare. Quando altre persone si registreranno su NEVIATALK, appariranno qui con i pulsanti di chiamata.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Ancora nessun'altra persona registrata. Invita i tuoi amici a installare NEVIATALK e a registrarsi con il loro numero di telefono — appariranno qui automaticamente.","Poko gen moun ki wè estati sa a.":"Ancora nessuno ha visto questo stato.","Poko gen piblikasyon nan chèn sa a.":"Ancora nessun post in questo canale.","Profil":"Profilo","Profil mwen":"Il mio profilo","Rafrechi":"Aggiorna","Rakwoché":"Riaggancia","Refize":"Rifiuta","Rele yon kontak an vwa oswa videyo":"Chiama un contatto in voce o video","Reponn":"Rispondi","Retire PIN lan":"Rimuovi il PIN","Retire fond la":"Rimuovi sfondo","Retire foto a":"Rimuovi foto","Retire sonri espesyal la":"Rimuovi suoneria speciale","Retounen":"Indietro","Sa w vle di a":"Cosa vuoi dire","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Solo il proprietario del canale può pubblicare qui. Tu puoi leggere i post.","Sinkronize kontak telefòn mwen":"Sincronizza i contatti del mio telefono","Son an lè w ap rele epi lè yon apèl ap antre.":"Il suono quando chiami e quando arriva una chiamata.","Son apèl":"Suono di chiamata","Son pèsonèl la sere sou telefòn sa a sèlman.":"Il suono personale è conservato solo su questo telefono.","Soneri apèl":"Suoneria di chiamata","Sonri pa defo : Klasik":"Suoneria predefinita: Classica","Suiv":"Segui","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Segui i canali per ricevere i loro post, o crea il tuo canale.","Sèvè a":"Server","Telechaje":"Scarica","Telechaje estati a":"Scarica stato","Teste son an":"Prova il suono","Tit live la":"Titolo della diretta","Tout kontak ou yo deja nan gwoup la.":"Tutti i tuoi contatti sono già nel gruppo.","Transfere":"Inoltra","Tèks":"Testo","Verifye aktyalizasyon":"Verifica aggiornamenti","Vibre pandan l ap sone":"Vibra mentre squilla","Videyo":"Video","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"Il video proviene dalla galleria del tuo telefono (limite ~8 MB). Guardalo prima di pubblicarlo.","Voye":"Invia","Voye foto oswa dokiman":"Invia foto o documento","Voye kòd konfimasyon an":"Invia codice di conferma","Voye vwa a":"Invia voce","Yo ap reverouye lè w fèmen app la":"Si bloccheranno di nuovo quando chiuderai l'app","Yo disparèt apre 24 èdtan":"Scompaiono dopo 24 ore","— ap anrejistre…":"— registrazione…","‹ Anvan":"‹ Precedente","↪️ Transfere":"↪️ Inoltra","↪️ Transfere bay…":"↪️ Inoltra a…","⚙️ Anviwònman":"⚙️ Impostazioni","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Imposta i miei link YouTube/Facebook","✏️ Estati tèks":"✏️ Stato di testo","➕ Ajoute kontak":"➕ Aggiungi contatto","➕ Ajoute manm":"➕ Aggiungi membro","➕ Nouvo chèn":"➕ Nuovo canale","➡️ Moun m ap swiv":"➡️ Persone che seguo","⬇️ Mete ajou kounye a":"⬇️ Aggiorna ora","⬇️ Telechaje":"⬇️ Scarica","⭕ Estati":"⭕ Stato","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Nuova versione disponibile. Puoi aggiornare quando sei pronto — l'app continuerà a funzionare normalmente mentre aspetti.","🎤 Estati audio":"🎤 Stato audio","🎬 Estati videyo":"🎬 Stato video","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Scegli il mio suono (file audio, massimo 1 MB)","👁 0 moun wè l":"👁 0 persone lo hanno visto","👁 Moun ki wè estati a":"👁 Persone che hanno visto lo stato","👤 Profil kontak la":"👤 Profilo del contatto","👥 Abòne m yo":"👥 I miei follower","👥 Enfòmasyon gwoup":"👥 Info gruppo","👥 Kontak":"👥 Contatti","👥 Nouvo gwoup":"👥 Nuovo gruppo","💬 Voye mesaj":"💬 Invia messaggio","📋 Kopye":"📋 Copia","📋 Kopye tout tèks la":"📋 Copia tutto il testo","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Chiamata vocale di gruppo (massimo 4 persone)","📢 Chèn":"📢 Canali","📢 Nouvo chèn":"📢 Nuovo canale","📤 Pataje live Facebook mwen":"📤 Condividi la mia diretta Facebook","📤 Pataje live YouTube mwen":"📤 Condividi la mia diretta YouTube","📤 Pataje lyen telechajman an":"📤 Condividi link di download","📷 Chanje foto chèn nan":"📷 Cambia foto del canale","📷 Chanje foto gwoup la":"📷 Cambia foto del gruppo","📷 Chanje foto profil":"📷 Cambia foto del profilo","📷 Estati foto":"📷 Stato foto","📷 Mete foto pa m":"📷 Imposta la mia foto","📷 Profil mwen":"📷 Il mio profilo","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Videochiamata di gruppo (massimo 4 persone)","🔍 Chèche kontak…":"🔍 Cerca contatti…","🔍 Chèche…":"🔍 Cerca…","🔒 Konvèsasyon verouye":"🔒 Chat bloccate","🔒 Mete PIN":"🔒 Imposta PIN","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Blocca chat","🔔 Chwazi sonri pa defo a":"🔔 Scegli suoneria predefinita","🔔 Sonri":"🔔 Suoneria","🔔 Sonri kontak sa a":"🔔 Suoneria di questo contatto","🔤 Seleksyone tèks":"🔤 Seleziona testo","🔴 Kòmanse anrejistre":"🔴 Inizia registrazione","🔴 Kòmanse live":"🔴 Inizia diretta","🔴 Live":"🔴 Diretta","🔴 Live YouTube / Facebook":"🔴 Diretta YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Diretta — inizia o guarda una diretta","🖼️ Chanje fond ekran":"🖼️ Cambia sfondo","🖼️ Fond ekran":"🖼️ Sfondo","🗑️ Efase":"🗑️ Elimina","😊 Emoji":"😊 Emoji","🚪 Kite gwoup la":"🚪 Abbandona il gruppo"," (maksimòm 4 moun)…":" (massimo 4 persone)…"," (ou)":" (tu)"," abòne":" follower"," abòne obligatwa)":" follower richiesti)"," abòne pou live NEVIATALK":" follower per la diretta NEVIATALK"," abòne pou w fè live dirèkteman ":" follower per andare in diretta direttamente "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" follower. Nel frattempo, puoi andare in diretta su YouTube/Facebook e condividere il link qui."," ajoute nan gwoup la ✅":" aggiunto al gruppo ✅"," ajoute nan kontak ou yo ✅":" aggiunto ai tuoi contatti ✅"," antre nan apèl gwoup la.":" si è unito alla chiamata di gruppo."," antre nan live la 🔴":" si è unito alla diretta 🔴"," ap ekri…":" sta scrivendo…"," ap envite w nan yon apèl gwoup ":" ti invita a una chiamata di gruppo "," ap fè live : ":" è in diretta: "," chwazi / 10":" selezionati / 10"," disponib — peze bouton vèt la lè w pare.":" disponibile — tocca il pulsante verde quando sei pronto."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" disponibile. Puoi aggiornare quando sei pronto — l'app continuerà a funzionare normalmente mentre aspetti."," espektatè":" spettatori"," espektatè · maksimòm ":" spettatori · massimo "," espektatè).":" spettatori)."," estati · ":" stati · "," kite apèl gwoup la.":" ha abbandonato la chiamata di gruppo."," kontak jwenn sou NEVIATALK.":" contatti trovati su NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" dei contatti del tuo telefono hanno già un account NEVIATALK — "," kontak telefòn ou sou NEVIATALK.":" dei contatti del tuo telefono su NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" chat bloccate (solo su questo telefono)."," kounye a ! Vin gade : ":" ora! Vieni a guardare: "," koupe.":" disattivato."," kòmanse suiv ou !":" ha iniziato a seguirti!"," la pa valab. Verifye l nan Anviwònman.":" non è valido. Verificalo nelle Impostazioni."," la.":"."," manm":" membri"," manm chwazi":" membro selezionato"," minit":" minuti fa"," moun ap swiv":" seguiti"," moun ap swiv · ":" seguiti · "," moun l ap swiv":" seguiti"," moun wè estati sa a":" persone hanno visto questo stato"," moun wè l":" persone lo hanno visto"," moun · maksimòm 4 moun":" persone · massimo 4 persone"," moun/gwoup ✅":" persone/gruppi ✅"," nan gwoup ":" nel gruppo "," nan gwoup la":" nel gruppo"," nan gwoup la ?":" nel gruppo?"," nan yon gwoup":" in un gruppo"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" prima (Impostazioni → 🔴 Diretta YouTube/Facebook)."," ou a pataje (":" condiviso ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" non può unirsi: la chiamata è piena (massimo 4 persone)."," pa pase.":" non è andata a buon fine."," poko gen kont NEVIATALK ak nimewo sa a. ":" non ha ancora un account NEVIATALK con questo numero. "," refize apèl gwoup la.":" ha rifiutato la chiamata di gruppo."," rele w. Peze ▶ pou w teste yon son.":" ti sta chiamando. Tocca ▶ per provare un suono."," retire nan gwoup la.":" rimosso dal gruppo."," retire nan kontak ou yo.":" rimosso dai tuoi contatti."," segonn.":" secondi."," · Dènye modifikasyon : ":" · Ultima modifica: "," · ap tann lòt manm yo…":" · in attesa degli altri membri…"," » kreye ✅":"» creato ✅"," » la ?":"»?"," » la deverouye 🔓":"» sbloccato 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» bloccato 🔒 Non apparirà nell'elenco Chat."," » la ✅":"» ✅"," » la.":"»."," èdtan":" ore fa"," — peze pou w gade":" — tocca per guardare","<br>Dènye vèsyon an : <strong>":"<br>Ultima versione: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>Hai l'ultima versione ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 C'è una nuova versione! Tocca il grande pulsante verde «Aggiorna ora» quando sei pronto.","Adrès la dwe kòmanse ak https://":"L'indirizzo deve iniziare con https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Indirizzo del server salvato. L'app si riavvierà…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Attivo: i messaggi saranno eliminati dopo 24 ore.","An liy":"Online","Anrejistre vwa w anvan.":"Registra prima la tua voce.","Anrejistreman an vid. Eseye ankò.":"La registrazione è vuota. Riprova.","Antre PIN 4 chif ou a.":"Inserisci il tuo PIN di 4 cifre.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Inserisci il codice di 6 cifre qui. Se non lo hai ancora ricevuto, ","Antre menm PIN lan ankò pou w konfime.":"Inserisci di nuovo lo stesso PIN per confermare.","Ap anrejistre foto a…":"Salvataggio della foto…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Invito ai membri del gruppo… (massimo 4 persone)","Ap konekte ak live ":"Connessione alla diretta ","Ap konekte…":"Connessione…","Ap konfime…":"Conferma…","Ap kreye chèn nan…":"Creazione del canale…","Ap kreye gwoup la…":"Creazione del gruppo…","Ap kòmanse live la…":"Avvio della diretta…","Ap pibliye…":"Pubblicazione…","Ap transfere…":"Inoltro…","Ap verifye…":"Verifica…","Ap voye kòd la…":"Invio del codice…","Apèl gwoup la anile.":"La chiamata di gruppo è stata annullata.","Apèl gwoup la plen (maksimòm 4 moun).":"La chiamata di gruppo è piena (massimo 4 persone).","Apèl gwoup videyo (maksimòm 4 moun)":"Videochiamata di gruppo (massimo 4 persone)","Apèl gwoup vwa (maksimòm 4 moun)":"Chiamata vocale di gruppo (massimo 4 persone)","Apèl la anile.":"La chiamata è stata annullata.","Apèl la fini.":"La chiamata è terminata.","Apèl la koupe.":"La chiamata è stata interrotta.","Apèl videyo ak ":"Videochiamata con ","Apèl videyo ap antre…":"Videochiamata in arrivo…","Apèl vwa ak ":"Chiamata vocale con ","Apèl vwa ap antre…":"Chiamata vocale in arrivo…","Ble fonse":"Blu scuro","Byenveni sou NEVIATALK, ":"Benvenuto su NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Scegli almeno un membro per il gruppo.","Chwazi omwen yon moun oswa yon gwoup.":"Scegli almeno una persona o un gruppo.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Scegli un PIN di 4 cifre. È conservato solo su questo telefono.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Scegli un file audio (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Scegli un file video dalla galleria.","Chwazi yon foto (imaj) nan galri a.":"Scegli una foto (immagine) dalla galleria.","Chwazi yon foto (imaj) pou foto profil la.":"Scegli una foto (immagine) per la foto del profilo.","Chwazi yon foto (imaj).":"Scegli una foto (immagine).","Chwazi yon foto anvan.":"Scegli prima una foto.","Chwazi yon foto, yon videyo oswa yon audio.":"Scegli una foto, un video o un audio.","Chwazi yon videyo anvan.":"Scegli prima un video.","Chèn NEVIATALK":"Canale NEVIATALK","Chèn « ":"Canale «","Dans":"Danza","De PIN yo pa menm. Rekòmanse.":"I due PIN non corrispondono. Ricomincia.","Deverouye ":"Sblocca ","Deverouye gwoup sa a":"Sblocca questo gruppo","Deverouye konvèsasyon sa a":"Sblocca questa chat","Deverouye pou sesyon sa a — peze pou w wè yo":"Sbloccato per questa sessione — tocca per vederle","Dezaktive : mesaj yo ap rete.":"Disattivo: i messaggi rimarranno.","Dokiman":"Documento","Dènye fwa li te la : ":"Ultimo accesso: ","Dènye fwa li te la : —":"Ultimo accesso: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Scrivi la tua e-mail — è lì che arriverà il codice di conferma.","Ekri non chèn nan anvan.":"Scrivi prima il nome del canale.","Ekri non gwoup la anvan.":"Scrivi prima il nome del gruppo.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Scrivi il nome della persona e un numero di telefono valido.","Ekri non ou ak nimewo telefòn ou.":"Scrivi il tuo nome e il tuo numero di telefono.","Ekri yon tèks pou estati a anvan.":"Scrivi prima un testo per lo stato.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"L'e-mail non è valida. Verificala e riprova (esempio: nome@esempio.com).","Emoji ":"Emoji ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Installa NEVIATALK così possiamo parlare in tempo reale: ","Envite yo enstale app la !":"Invitali a installare l'app!","Erè sèvè (":"Errore del server (","Estati a efase.":"Stato eliminato.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"Lo stato audio è troppo lungo (limite ~2 MB). Registrane uno più corto.","Estati mwen":"Il mio stato","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Il tuo stato è pubblicato ✅ Scomparirà dopo 24 ore.","Fichye a twò gwo (limit 8 Mo).":"Il file è troppo grande (limite 8 MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"Il file audio è troppo grande (limite 1 MB). Scegli un suono più corto.","Fichye pa w — sere sou telefòn sa a sèlman":"Il tuo file — conservato solo su questo telefono","Fond ekran (tout konvèsasyon) : ":"Sfondo (tutte le chat): ","Fond ekran an chanje 🖼️":"Sfondo cambiato 🖼️","Fond la retire.":"Sfondo rimosso.","Fond sa a pou konvèsasyon sa a sèlman.":"Questo sfondo è solo per questa chat.","Fond sa a pou tout konvèsasyon yo.":"Questo sfondo è per tutte le chat.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"La foto è troppo grande per essere usata come sfondo. Scegline una più piccola.","Foto chèn nan chanje ✅":"Foto del canale cambiata ✅","Foto chèn nan retire.":"Foto del canale rimossa.","Foto estati a":"Foto dello stato","Foto gwoup la chanje ✅":"Foto del gruppo cambiata ✅","Foto gwoup la retire.":"Foto del gruppo rimossa.","Foto profil la retire.":"Foto del profilo rimossa.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"La tua foto del profilo è stata cambiata ✅ Tutti i tuoi contatti la vedranno.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Questa foto non può essere letta. Scegli un'altra foto.","Gade":"Guarda","Gwoup":"Gruppo","Gwoup « ":"Gruppo «","Itilizatè NEVIATALK":"Utente NEVIATALK","Kamera a koupe.":"Fotocamera disattivata.","Kamera a louvri.":"Fotocamera attivata.","Kamera/mikwo a pa disponib.":"Fotocamera/microfono non disponibili.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Fotocamera/microfono non disponibili. Dai all'app i permessi per la diretta.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Fotocamera/microfono non disponibili. Dai all'app i permessi.","Kite live la":"Abbandona la diretta","Klasik":"Classica","Klasik (pa defo)":"Classica (predefinita)","Klòch":"Campana","Koneksyon ak ":"Connessione con ","Konekte":"Connesso","Konekte anvan pou w chanje foto profil ou.":"Accedi prima per cambiare la tua foto del profilo.","Konekte anvan.":"Accedi prima.","Kontak mwen yo":"I miei contatti","Kontak telefòn mwen":"I contatti del mio telefono","Konvèsasyon verouye (":"Chat bloccate (","Konvèsasyon « ":"Chat «","Kopye":"Copia","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Ascolta la registrazione, poi tocca «Pubblica stato» se va bene.","Kòd konfimasyon an voye.":"Codice di conferma inviato.","Kòd la dwe gen 6 chif.":"Il codice deve avere 6 cifre.","Kòd la voye nan email ou a 📧":"Il codice è stato inviato alla tua e-mail 📧","Live ":"Diretta ","Live la fini.":"La diretta è terminata.","Live la plen (maksimòm ":"La diretta è piena (massimo ","Live mwen":"La mia diretta","Live mwen sou ":"La mia diretta su ","Lyen ":"Link ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Il link Facebook non è valido (esempio: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"Il link YouTube non è valido (esempio: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Link copiato — incollalo in un messaggio per inviarlo.","Lyen live yo anrejistre ✅":"Link delle dirette salvati ✅","Lyen telechajman an : ":"Link di download: ","Melodi dous":"Melodia dolce","Mesaj la efase.":"Messaggio eliminato.","Mesaj la transfere bay ":"Messaggio inoltrato a ","Mesaj vokal la twò long.":"Il messaggio vocale è troppo lungo.","Mete lyen live ":"Imposta il link della diretta ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Imposta prima un PIN di 4 cifre per poter bloccare le chat.","Mikwo a koupe.":"Microfono disattivato.","Mikwo a louvri.":"Microfono attivato.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Microfono non disponibile. Dai all'app il permesso del microfono nelle impostazioni del tuo telefono, poi riprova.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Microfono non disponibile. Dai all'app il permesso del microfono.","Nou voye kòd la nan email ou a (":"Abbiamo inviato il codice alla tua e-mail (","Nouvo mesaj de ":"Nuovo messaggio da ","Nouvo mesaj 🔒":"Nuovo messaggio 🔒","Nouvo vèsyon ":"Nuova versione ","Nwit":"Notte","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Nessuno dei contatti del tuo telefono ha ancora un account NEVIATALK. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Sei in diretta 🔴 I tuoi follower riceveranno l'annuncio.","Ou ap suiv ":"Segui ","Ou ap suiv chèn « ":"Segui il canale «","Ou bezwen ":"Ti servono ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Ti servono 1000 follower per la diretta NEVIATALK.","Ou deja nan yon apèl oswa yon live.":"Sei già in una chiamata o in una diretta.","Ou dekonekte.":"Sei uscito.","Ou gen dènye vèsyon an (":"Hai l'ultima versione (","Ou ka transfere bay 10 moun maksimòm":"Puoi inoltrare a massimo 10 persone","Ou kite apèl gwoup la.":"Hai abbandonato la chiamata di gruppo.","Ou kite gwoup la.":"Hai abbandonato il gruppo.","Ou kite live la.":"Hai abbandonato la diretta.","Ou pa nan gwoup sa a ankò.":"Non sei più in questo gruppo.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"Non usi NEVIATALK da 30 giorni. Registrati di nuovo per continuare.","Ou poko konekte.":"Non hai ancora effettuato l'accesso.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Non hai ancora impostato un PIN. Vai in Impostazioni → 🔒 Blocca chat.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Hai rifiutato il permesso dei contatti. Per sincronizzare, dai a NEVIATALK ","Ou sispann suiv ":"Hai smesso di seguire ","Ou sispann suiv chèn « ":"Hai smesso di seguire il canale «","Ou sèten ou vle efase mesaj sa a ?":"Sei sicuro di voler eliminare questo messaggio?","Ou sèten ou vle efase piblikasyon sa a ?":"Sei sicuro di voler eliminare questo post?","Ou sèten ou vle kite gwoup « ":"Sei sicuro di voler abbandonare il gruppo «","Ouvri":"Apri","PIN aktif · ":"PIN attivo · ","PIN lan chanje 🔒":"PIN cambiato 🔒","PIN lan mete 🔒":"PIN impostato 🔒","PIN lan pa bon. Eseye ankò (":"Il PIN è sbagliato. Riprova (","PIN lan pa bon. Rete tann ":"Il PIN è sbagliato. Aspetta ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN rimosso. Le chat non sono più bloccate.","Pa gen diskisyon ki koresponn ak rechèch la.":"Nessuna chat corrisponde alla ricerca.","Pa gen lòt manm nan gwoup la pou w rele.":"Non ci sono altri membri del gruppo da chiamare.","Pa ka jwenn sèvè a (":"Impossibile raggiungere il server (","Pa ka kopye tèks la.":"Impossibile copiare il testo.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"Impossibile condividere la diretta ora. Verifica la tua connessione.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"Impossibile conservare la suoneria sul telefono (spazio pieno?).","Pa ka verifye abòne w yo kounye a.":"Impossibile verificare i tuoi follower ora.","Pa ka verifye aktyalizasyon an : ":"Impossibile verificare gli aggiornamenti: ","Pa w":"Il tuo","Patisipan : ":"Partecipanti: ","Peze epi antre PIN ou pou w wè yo":"Tocca e inserisci il tuo PIN per vederle","Piblikasyon an efase.":"Post eliminato.","Piblikasyon an parèt nan chèn nan ✅":"Il post appare nel canale ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Non segui ancora nessuno. Apri il profilo di un contatto e tocca «Segui».","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Ancora nessun follower. Condividi NEVIATALK con i tuoi amici così ti seguiranno!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Ancora nessuna chat. Tocca il pulsante verde in basso a destra per iniziare ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Ancora nessun'altra persona registrata. Invita i tuoi amici a installare NEVIATALK e ","Pwason":"Pesce","Retire ":"Rimuovi ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"Rimuovere il PIN? Tutte le chat bloccate saranno sbloccate.","Retire chwa a (retounen sou Klasik)":"Rimuovi la scelta (torna a Classica)","Retire kontak la":"Rimuovi il contatto","Retire sonri espesyal la (retounen sou pa defo a)":"Rimuovi suoneria speciale (torna alla predefinita)","Ritm":"Ritmo","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Questo è il tuo numero — non devi aggiungere te stesso.","Sesyon w ekspire. Enskri ankò pou kontinye.":"La tua sessione è scaduta. Registrati di nuovo per continuare.","Sinkronizasyon an pa mache : ":"La sincronizzazione non funziona: ","Sinkronizasyon fini : ":"Sincronizzazione terminata: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Sincronizzazione terminata: nessuno dei tuoi contatti è ancora su NEVIATALK.","Sinkronizasyon kontak la dezaktive.":"Sincronizzazione dei contatti disattivata.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"La sincronizzazione dei contatti funziona solo nell'app Android, ","Sispann suiv":"Smetti di seguire","Sispann tès la":"Ferma la prova","Solèy kouche":"Tramonto","Solèy leve":"Alba","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"Il suono è pronto — tocca «Salva la suoneria». È conservato solo su questo telefono.","Son entegre NEVIATALK":"Suono integrato NEVIATALK","Son pa m":"Il mio suono","Son sa a ap sone lè ":"Questo suono squillerà quando ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Questo suono squillerà per tutte le chiamate senza suoneria speciale. Tocca ▶ per provare un suono.","Sonri a anrejistre : ":"Suoneria salvata: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Suoneria speciale rimossa — le chiamate di questo contatto useranno la suoneria predefinita.","Sonri pa defo : ":"Suoneria predefinita: ","Sonri pa defo a retounen sou Klasik.":"La suoneria predefinita è tornata a Classica.","Suiv an retou":"Segui a tua volta","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Controlla la tua casella di posta (e Spam), poi inserisci il codice di 6 cifre qui:","Telechajman an kòmanse ⬇️ ":"Download iniziato ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"Il download della nuova versione inizierà…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"Il telefono non ha abbastanza spazio per conservare questo suono. Scegline uno più piccolo.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Questo telefono/browser non supporta il PIN sicuro.","Teste ":"Prova ","Ti pwen":"Punti","Tout itilizatè NEVIATALK":"Tutti gli utenti NEVIATALK","Transfere bay ":"Inoltra a ","Transfè a pa mache. Eseye ankò.":"L'inoltro non ha funzionato. Riprova.","Twòp PIN ki pa bon. Rete tann ":"Troppi PIN sbagliati. Aspetta ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Verifica la tua connessione Internet e l'indirizzo del server nelle Impostazioni.","Verifye koneksyon w epi peze ↻ anlè a.":"Verifica la tua connessione e tocca ↻ in alto.","Videyo a pa ka li. Chwazi yon lòt videyo.":"Il video non può essere letto. Scegli un altro video.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"Il video è troppo grande (limite ~8 MB). Scegline uno più corto.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Invia loro il link di download così possono installare l'app e registrarsi: ","Vyolèt":"Viola","Vèsyon ou genyen an : <strong>":"La tua versione: <strong>","Vèt fonse":"Verde scuro","Wouj fonse":"Rosso scuro","Wè profil ":"Vedi profilo ","Yon moun":"Qualcuno","Yè":"Ieri","anons live":"annuncio della diretta","ap ekri…":"sta scrivendo…","chèn ou a":"il tuo canale","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"registrarsi con il loro numero di telefono — appariranno qui automaticamente.","estati w":"il tuo stato","foto pa w":"la tua foto","gen ":"","jodi a ":"oggi ","kounye a":"ora","mande administratè a ba w kòd la.":"chiedi il codice all'amministratore.","pa defo":"predefinito","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"non nel browser. Installa l'APK NEVIATALK per usarla.","pèmisyon li kontak telefòn ou yo lè l mande w.":"il permesso di leggere i contatti del tuo telefono quando te lo chiede.","pèsonalize":"personalizzato","solèy":"sole","sou NEVIATALK. Ou manke ":" su NEVIATALK. Ti mancano ","yo nan seksyon « Kontak telefòn mwen » an.":" nella sezione «I contatti del mio telefono».","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"un nuovo messaggio, o invita i tuoi amici a installare NEVIATALK.","⏹️ Sispann anrejistreman an":"⏹️ Ferma registrazione","⚽ Aktivite":"⚽ Attività","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ Puoi andare in diretta su NEVIATALK! Scrivi un titolo e tocca «Inizia diretta».","✏️ Tèks":"✏️ Testo","❤️ Senbòl":"❤️ Simboli","➡️ Moun l ap swiv":"➡️ Seguiti","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Aggiorna ora (versione ","🆕 Nouvo vèsyon ":"🆕 Nuova versione ","🍔 Manje":"🍔 Cibo","🎤 Audio":"🎤 Audio","🎤 Vwa":"🎤 Voce","🎬 Videyo":"🎬 Video","🐶 Bèt/Nati":"🐶 Animali/Natura","👋 Moun":"👋 Persone","👥 Abòne":"👥 Follower","👥 Gwoup · ":"👥 Gruppo · ","💡 Objè":"💡 Oggetti","📄 Dokiman":"📄 Documento","📷 Foto":"📷 Foto","🔒 Chanje PIN":"🔒 Cambia PIN","🔒 Retire PIN":"🔒 Rimuovi PIN","🔓 Deverouye konvèsasyon":"🔓 Sblocca chat","🔔 Sonri ":"🔔 Suoneria ","🔔 Sonri pa defo":"🔔 Suoneria predefinita","🔴 An dirèk — ":"🔴 In diretta — ","🔴 Kòmanse live (":"🔴 Inizia diretta (","🔴 Mwen an live sou ":"🔴 Sono in diretta su ","😀 Figi":"😀 Volti","🚗 Vwayaj":"🚗 Viaggi","30 jou":"30 giorni","Admin":"Admin","Facebook":"Facebook","Live":"Diretta","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Lingua","Lang app la":"Lingua dell'app","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Scegli la lingua che vuoi che l'app parli. Il cambiamento si applica immediatamente, senza riavviare l'app.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versione 1.7.2 — parla in tempo reale con le persone che hanno la stessa app. Novità nella 1.7.2: impostazione della lingua (Kreyòl Ayisyen, Français, English) nelle Impostazioni. Prima: solo i nomi mostrati, suoneria per contatto, chiamate di gruppo, chat bloccate, follower e dirette.",") ✅ Kòmanse live la nan app ":") ✅ Inizia la diretta nell'app ","Telechaje dokiman an":"Scarica documento","Telechaje foto a":"Scarica foto","Telechaje vwa a":"Scarica voce","Efase piblikasyon an":"Elimina post","🔒 Gwoup verouye":"🔒 Gruppo bloccato","Li":"Letto","Rive":"Consegnato","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versione 1.8.0 — parla in tempo reale con le persone che hanno la stessa app. Novità nella 1.8.0: blocco dei contatti e lista nera, privacy dello stato, ricondivisione e menzioni negli stati, modifica dei messaggi per 15 minuti, carattere del testo e colore dell'app. Prima: logo NEVIATALK, impostazioni della lingua, solo i nomi mostrati, suoneria per contatto, chiamate di gruppo, chat bloccate, follower e dirette.","🚫 Bloke kontak la":"🚫 Blocca contatto","✅ Debloke kontak la":"✅ Sblocca contatto","🚫 Lis nwa":"🚫 Lista nera","Debloke":"Sblocca","🚫 Mesaj kache":"🚫 Messaggio nascosto","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"Le persone che blocchi non possono più inviarti messaggi o chiamarti, e non appariranno più nei tuoi contatti o nelle tue chat.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"Nei gruppi, i messaggi delle persone che hai bloccato sono nascosti solo sul tuo schermo; gli altri membri continueranno a vederli.","Poko gen moun ou bloke.":"Non hai ancora bloccato nessuno.","Wè epi debloke moun ou te bloke yo.":"Vedi e sblocca le persone che hai bloccato."," moun bloke":" persone bloccate","Bloke ":"Bloccare "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Questa persona non potrà più inviarti messaggi o chiamarti, e non apparirà più nei tuoi contatti o nelle tue chat. Nei gruppi, i suoi messaggi saranno nascosti sul tuo schermo. Puoi sbloccarla in qualsiasi momento in Impostazioni → 🚫 Lista nera.","Debloke ":"Sbloccare "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Questa persona potrà di nuovo inviarti messaggi e chiamarti.","Ou bloke ":"Hai bloccato ","Ou debloke ":"Hai sbloccato ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Sbloccala in Impostazioni → 🚫 Lista nera per parlarle di nuovo.","👁 Vi prive estati":"👁 Privacy dello stato","👁 Vi prive estati : ":"👁 Privacy dello stato: ","👁 Odyans : ":"👁 Pubblico: ","Chwazi odyans estati a":"Scegli il pubblico dello stato","Tout moun":"Tutti","Eksepte...":"Tranne...","Sèlman...":"Solo...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Tutti con NEVIATALK possono vedere i tuoi stati.","Sèlman kontak ou yo ka wè estati w yo.":"Solo i tuoi contatti possono vedere i tuoi stati.","Tout moun eksepte moun ou chwazi yo.":"Tutti tranne le persone che scegli.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Solo le persone che scegli possono vedere i tuoi stati.","Chwazi ki moun ki ka wè estati w yo.":"Scegli chi può vedere i tuoi stati.","Eksepte ":"Tranne ","Sèlman ":"Solo "," kontak":" contatto/i","Eksepte moun sa yo":"Tranne queste persone","Sèlman moun sa yo":"Solo queste persone","Moun ou chwazi yo pa ap wè estati w yo.":"Le persone che scegli non vedranno i tuoi stati.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Solo le persone che scegli vedranno i tuoi stati.","Chwazi omwen yon kontak pou « Sèlman... ».":"Scegli almeno un contatto per «Solo...».","Vi prive estati a anrejistre ✅":"Privacy dello stato salvata ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Pubblica uno stato di testo, foto, audio o video (foto e video dalla galleria). Scegli chi può vederlo con il pulsante Privacy, e scomparirà automaticamente dopo 24 ore.","@ Mansyone":"@ Menziona","Mansyone nan estati a":"Menziona nello stato","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Scegli i contatti e i gruppi che vuoi menzionare. Riceveranno una notifica.","Retire mansyon an":"Rimuovi menzione"," mansyone w nan estati li 📣":" ti ha menzionato nel suo stato 📣"," mansyone gwoup ":" ha menzionato il gruppo "," nan estati li 📣":" nel suo stato 📣","Gwoup sa a pa disponib.":"Questo gruppo non è disponibile.","↪️ Repataje":"↪️ Ricondividi","↪️ Repataje depi":"↪️ Ricondiviso da","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Stato ricondiviso ✅ Ora appare nei tuoi stati.","Ap repataje…":"Ricondivisione…","✏️ Modifye":"✏️ Modifica","✏️ Modifye mesaj la":"✏️ Modifica messaggio","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Puoi modificare un messaggio per 15 minuti dopo averlo inviato.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"I 15 minuti sono passati: non puoi più modificare questo messaggio.","Anrejistre":"Salva","Ap anrejistre…":"Salvataggio…","Mesaj la pa ka vid.":"Il messaggio non può essere vuoto.","Mesaj la modifye ✅":"Messaggio modificato ✅","modifye":"modificato","🔤 Polis":"🔤 Carattere","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Scegli il tuo carattere e la dimensione del testo preferiti. Si applica in tutta l'app.","Defò":"Predefinito","Serif":"Serif","Monospace":"Monospace","Awondi":"Arrotondato","Elegan":"Elegante","Gwosè tèks":"Dimensione del testo","Gwosè tèks : Ti":"Dimensione del testo: Piccola","Gwosè tèks : Nòmal":"Dimensione del testo: Normale","Gwosè tèks : Gwo":"Dimensione del testo: Grande","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"Ciao! Questo è un esempio di testo NEVIATALK.","🎨 Koulè app la":"🎨 Colore dell'app","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"Il colore della tastiera del telefono dipende dalle impostazioni del tuo telefono; qui cambi il colore di NEVIATALK, inclusa la barra dove scrivi i messaggi.","Mov":"Viola","Vèt":"Verde","Ble":"Blu","Woz":"Rosa","Oranj":"Arancione","Wouj":"Rosso","Fini":"Fatto"," chwazi":" selezionati","Peyi ou":"Il tuo paese","Peyi moun nan":"Paese della persona","Kòd peyi a":"Prefisso internazionale","Egzanp : +351":"Esempio: +351","Egzanp : 3456 7890":"Esempio: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Puoi registrarti da qualsiasi paese con il tuo numero e la tua e-mail. Scegli il tuo paese, poi inserisci il tuo numero senza il prefisso internazionale. Se hai già inserito il numero completo con +, lo rispetteremo.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Puoi aggiungere una persona da qualsiasi paese con il suo numero. Scegli il paese della persona, poi inserisci il suo numero senza il prefisso internazionale. Se hai già inserito il numero completo con +, lo rispetteremo.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Inserisci un numero di telefono valido per il paese che hai scelto.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Inserisci il prefisso internazionale (esempio: +351) e un numero di telefono valido.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Inserisci il nome della persona e un numero di telefono valido per il paese che hai scelto.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Inserisci il prefisso internazionale (esempio: +351) e il numero della persona.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versione 1.8.1 — chatta in tempo reale con le persone che hanno la stessa app. Novità nella 1.8.1: registrazione internazionale con selettore di paese, così le persone in ogni paese possono usare il loro numero e la loro e-mail. Prima: blocco dei contatti e lista nera, privacy dello stato, ricondivisione e menzioni negli stati, modifica dei messaggi per 15 minuti, carattere del testo, colore dell'app, logo NEVIATALK, impostazioni della lingua, mostrati solo i nomi delle persone, suoneria per contatto, chiamate di gruppo, chat bloccate, follower e dirette.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versione 1.9.0 — chatta in tempo reale con le persone che hanno la stessa app. Novità nella 1.9.0: 13 lingue — Kreyòl Ayisyen (predefinita), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — ognuno può impostare l'app nella lingua della sua regione. Prima: registrazione internazionale con selettore di paese, blocco dei contatti e lista nera, privacy dello stato, ricondivisione e menzioni negli stati, modifica dei messaggi per 15 minuti, carattere del testo, colore dell'app, logo NEVIATALK, mostrati solo i nomi delle persone, suoneria per contatto, chiamate di gruppo, chat bloccate, follower e dirette."};
I18N_DICT.nl = {"0 chwazi / 10":"0 geselecteerd / 10","0 manm chwazi":"0 lid geselecteerd","Abòne":"Volgers","Adrès sèvè NEVIATALK la":"NEVIATALK-serveradres","Ajoute estati":"Status toevoegen","Ajoute kontak":"Contact toevoegen","Ajoute kontak la":"Het contact toevoegen","Aktalizasyon":"Update","Anile":"Annuleren","Anrejistre adrès la":"Het adres opslaan","Anrejistre lyen yo":"De links opslaan","Anrejistre sonri a":"De beltoon opslaan","Anviwònman":"Instellingen","Ap chaje estati yo…":"Statussen laden…","Ap chaje…":"Laden…","Ap sone…":"Overgaan…","Ap verifye abòne w yo…":"Je volgers controleren…","Apre ›":"Volgende ›","Apèl":"Oproepen","Apèl ap antre…":"Inkomende oproep…","Apèl gwoup":"Groepsoproep","Apèl gwoup ap antre…":"Inkomende groepsoproep…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Conferentieoproep met groepsleden — maximaal 4 personen.","Apèl videyo":"Video-oproep","Apèl vwa":"Spraakoproep","Audio":"Audio","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Wijzig dit adres alleen als de beheerder je een ander adres geeft. Na het opslaan start de app opnieuw.","Chanje nimewo a":"Het nummer wijzigen","Chwazi jiska 10 moun oswa gwoup.":"Kies maximaal 10 personen of groepen.","Chèn li yo":"Hun kanalen","Dekonekte":"Uitloggen","Dekouvri epi swiv chèn yo":"Kanalen ontdekken en volgen","Deskripsyon":"Beschrijving","Di sa chèn nan ye…":"Beschrijf het kanaal…","Diskisyon":"Chats","Efase":"Verwijderen","Efase estati a":"De status verwijderen","Efase tout bagay apre 24 èdtan":"Alles verwijderen na 24 uur","Egzanp : +509 3456 7890":"Voorbeeld: +509 3456 7890","Egzanp : Fanmi an":"Voorbeeld: De familie","Egzanp : Marie":"Voorbeeld: Marie","Egzanp : Nouvèl NEVIATALK":"Voorbeeld: NEVIATALK-nieuws","Egzanp : Pale sou fanmi an":"Voorbeeld: Praten over de familie","Egzanp : RICKS":"Voorbeeld: RICKS","Egzanp : non@egzanp.com":"Voorbeeld: naam@voorbeeld.com","Ekri estati ou a isit la…":"Schrijf je status hier…","Ekri yon mesaj…":"Schrijf een bericht…","Ekri yon piblikasyon…":"Schrijf een bericht…","Email ou":"Je e-mailadres","Emoji":"Emoji","Enfòmasyon gwoup":"Groepsinfo","Estati":"Status","Estati foto":"Fotostatus","Fini live la":"De live beëindigen","Fond ekran":"Achtergrond","Fond ekran : pa defo":"Achtergrond: standaard","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Deze achtergrond geldt voor alle gesprekken. Je kunt een speciale achtergrond voor één gesprek instellen via het ⋮-menu in het gesprek.","Foto":"Foto","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"De foto komt uit de galerij van je telefoon. Bekijk hem voordat je hem publiceert.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"Je profielfoto verschijnt naast je naam in contacten, gesprekken en statussen. Je kunt hem wijzigen wanneer je wilt.","Fèmen":"Sluiten","Fèmen emoji yo":"Emoji's sluiten","Kite apèl la":"De oproep verlaten","Kite gwoup la":"De groep verlaten","Konfidansyalite":"Privacy","Konfime epi kreye kont mwen":"Bevestigen en mijn account aanmaken","Konsènan":"Over","Kont mwen an":"Mijn account","Kontak":"Contacten","Koupe kamera a":"Camera uitschakelen","Koupe mikwo a":"Microfoon dempen","Kreye chèn nan":"Het kanaal aanmaken","Kreye gwoup la":"De groep aanmaken","Kòd konfimasyon":"Bevestigingscode","Kòd konfimasyon an ap rive nan email ou a.":"De bevestigingscode komt in je e-mail.","L ap swiv":"Volgend","Live NEVIATALK ak live moun w ap swiv yo":"NEVIATALK-lives en lives van mensen die je volgt","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"NEVIATALK-live streamt rechtstreeks vanaf je telefoon (maximaal 10 kijkers). Ga voor meer mensen live op YouTube/Facebook en deel de link hier.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"YouTube/Facebook-live vindt plaats in de YouTube- of Facebook-app. NEVIATALK is om het aan te kondigen en de link te delen met je volgers (in je kanaal en je status).","Live k ap fèt kounye a":"Lives die nu plaatsvinden","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"De live vindt plaats in de YouTube- of Facebook-app; NEVIATALK kondigt hem aan en deelt de link met je volgers.","Live pa m (NEVIATALK)":"Mijn live (NEVIATALK)","Lyen live Facebook mwen":"Link van mijn Facebook-live","Lyen live YouTube mwen":"Link van mijn YouTube-live","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Wanneer je dit inschakelt, zoekt de app in je telefooncontacten naar mensen die al een NEVIATALK-account hebben, en zij verschijnen in de contactenlijst met de naam die je voor hen hebt opgeslagen.","Maksimòm 4 moun":"Maximaal 4 personen","Manm yo":"Leden","Meni":"Menu","Meni konvèsasyon":"Gespreksmenu","Mesaj":"Bericht","Mesaj vokal":"Spraakbericht","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"Berichten worden na 24 uur automatisch van de server verwijderd.","Moun ki gen NEVIATALK":"Mensen op NEVIATALK","Moun sa a poko gen chèn.":"Deze persoon heeft nog geen kanaal.","Navigasyon prensipal":"Hoofdnavigatie","Nimewo telefòn li":"Hun telefoonnummer","Nimewo telefòn ou":"Je telefoonnummer","Non chèn nan":"Kanaalnaam","Non gwoup la":"Groepsnaam","Non moun nan":"Naam van de persoon","Non ou":"Je naam","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"We hebben een 6-cijferige code naar je e-mail gestuurd. Voer hem hier in:","Nouvo chèn":"Nieuw kanaal","Nouvo mesaj":"Nieuw bericht","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"Je kunt ook een speciale beltoon voor elk contact instellen: open het gesprek, tik op ⋮ en vervolgens op “🔔 Beltoon van dit contact”.","Ou poko mete PIN.":"Je hebt nog geen PIN ingesteld.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"De PIN en de lijst met vergrendelde gesprekken worden alleen op deze telefoon bewaard. Vergrendelde gesprekken verschijnen niet in de Chats-lijst; je hebt de PIN nodig om ze te zien.","Pa gen anyen ki koresponn ak rechèch la.":"Niets komt overeen met de zoekopdracht.","Pa gen kontak ki koresponn ak rechèch la.":"Geen contact komt overeen met de zoekopdracht.","Pa gen konvèsasyon verouye.":"Geen vergrendelde gesprekken.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"Geen live nu van mensen die je volgt.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Praat met mensen die dezelfde app hebben: tekst, stem, afbeeldingen, documenten, video-oproepen.","Paramèt sèvè a":"Serverinstellingen","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Tik op de knop om je stem op te nemen. Je kunt ernaar luisteren voordat je publiceert.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Tik op de groene knop als je klaar bent, download het bestand en installeer het. Je account en berichten blijven behouden.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Houd de tekst ingedrukt om het gewenste deel te selecteren en kopieer het dan.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Tik op “Controleren op update” om te zien of er een nieuwe versie is.","Pibliye":"Publiceren","Pibliye estati a":"Status publiceren","Pibliye foto, videyo oswa audio":"Foto, video of audio publiceren","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Publiceer een tekst-, foto-, audio- of videostatus (foto en video komen uit de galerij). Iedereen op NEVIATALK zal hem zien, en hij verdwijnt automatisch na 24 uur.","Poko gen chèn. Kreye premye chèn nan !":"Nog geen kanalen. Maak het eerste kanaal aan!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Nog geen kanalen. Tik bovenaan op ➕ om het eerste kanaal aan te maken!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Nog geen chats. Tik op de groene knop rechtsonder om een nieuw bericht te starten, of nodig je vrienden uit om NEVIATALK te installeren.","Poko gen estati. Pibliye premye estati pa w la !":"Nog geen statussen. Publiceer je eerste status!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Nog geen contacten om te bellen. Wanneer andere mensen zich registreren op NEVIATALK, verschijnen ze hier met oproepknoppen.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Nog geen andere geregistreerde mensen. Nodig je vrienden uit om NEVIATALK te installeren en zich te registreren met hun telefoonnummer — ze verschijnen hier automatisch.","Poko gen moun ki wè estati sa a.":"Niemand heeft deze status nog gezien.","Poko gen piblikasyon nan chèn sa a.":"Nog geen berichten in dit kanaal.","Profil":"Profiel","Profil mwen":"Mijn profiel","Rafrechi":"Vernieuwen","Rakwoché":"Ophangen","Refize":"Weigeren","Rele yon kontak an vwa oswa videyo":"Een contact bellen via stem of video","Reponn":"Beantwoorden","Retire PIN lan":"De PIN verwijderen","Retire fond la":"Achtergrond verwijderen","Retire foto a":"Foto verwijderen","Retire sonri espesyal la":"Speciale beltoon verwijderen","Retounen":"Terug","Sa w vle di a":"Wat je wilt zeggen","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Alleen de kanaaleigenaar kan hier publiceren. Jij kunt de berichten lezen.","Sinkronize kontak telefòn mwen":"Mijn telefooncontacten synchroniseren","Son an lè w ap rele epi lè yon apèl ap antre.":"Het geluid wanneer je belt en wanneer een oproep binnenkomt.","Son apèl":"Oproepgeluid","Son pèsonèl la sere sou telefòn sa a sèlman.":"Het persoonlijke geluid wordt alleen op deze telefoon bewaard.","Soneri apèl":"Oproepbeltoon","Sonri pa defo : Klasik":"Standaardbeltoon: Klassiek","Suiv":"Volgen","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Volg kanalen om hun berichten te ontvangen, of maak je eigen kanaal aan.","Sèvè a":"Server","Telechaje":"Downloaden","Telechaje estati a":"Status downloaden","Teste son an":"Het geluid testen","Tit live la":"Titel van de live","Tout kontak ou yo deja nan gwoup la.":"Al je contacten zitten al in de groep.","Transfere":"Doorsturen","Tèks":"Tekst","Verifye aktyalizasyon":"Controleren op update","Vibre pandan l ap sone":"Trillen tijdens het overgaan","Videyo":"Video","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"De video komt uit de galerij van je telefoon (limiet ~8 MB). Bekijk hem voordat je hem publiceert.","Voye":"Verzenden","Voye foto oswa dokiman":"Foto of document verzenden","Voye kòd konfimasyon an":"Bevestigingscode verzenden","Voye vwa a":"Spraak verzenden","Yo ap reverouye lè w fèmen app la":"Ze worden opnieuw vergrendeld wanneer je de app sluit","Yo disparèt apre 24 èdtan":"Ze verdwijnen na 24 uur","— ap anrejistre…":"— opnemen…","‹ Anvan":"‹ Vorige","↪️ Transfere":"↪️ Doorsturen","↪️ Transfere bay…":"↪️ Doorsturen naar…","⚙️ Anviwònman":"⚙️ Instellingen","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Mijn YouTube/Facebook-links instellen","✏️ Estati tèks":"✏️ Tekststatus","➕ Ajoute kontak":"➕ Contact toevoegen","➕ Ajoute manm":"➕ Lid toevoegen","➕ Nouvo chèn":"➕ Nieuw kanaal","➡️ Moun m ap swiv":"➡️ Mensen die ik volg","⬇️ Mete ajou kounye a":"⬇️ Nu bijwerken","⬇️ Telechaje":"⬇️ Downloaden","⭕ Estati":"⭕ Status","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Nieuwe versie beschikbaar. Je kunt bijwerken wanneer je klaar bent — de app blijft normaal werken terwijl je wacht.","🎤 Estati audio":"🎤 Audiostatus","🎬 Estati videyo":"🎬 Videostatus","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Mijn geluid kiezen (audiobestand, maximaal 1 MB)","👁 0 moun wè l":"👁 0 mensen hebben het gezien","👁 Moun ki wè estati a":"👁 Mensen die de status hebben gezien","👤 Profil kontak la":"👤 Contactprofiel","👥 Abòne m yo":"👥 Mijn volgers","👥 Enfòmasyon gwoup":"👥 Groepsinfo","👥 Kontak":"👥 Contacten","👥 Nouvo gwoup":"👥 Nieuwe groep","💬 Voye mesaj":"💬 Bericht verzenden","📋 Kopye":"📋 Kopiëren","📋 Kopye tout tèks la":"📋 Alle tekst kopiëren","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Groepsspraakoproep (maximaal 4 personen)","📢 Chèn":"📢 Kanalen","📢 Nouvo chèn":"📢 Nieuw kanaal","📤 Pataje live Facebook mwen":"📤 Mijn Facebook-live delen","📤 Pataje live YouTube mwen":"📤 Mijn YouTube-live delen","📤 Pataje lyen telechajman an":"📤 Downloadlink delen","📷 Chanje foto chèn nan":"📷 Kanaalfoto wijzigen","📷 Chanje foto gwoup la":"📷 Groepsfoto wijzigen","📷 Chanje foto profil":"📷 Profielfoto wijzigen","📷 Estati foto":"📷 Fotostatus","📷 Mete foto pa m":"📷 Mijn foto instellen","📷 Profil mwen":"📷 Mijn profiel","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Groepsvideo-oproep (maximaal 4 personen)","🔍 Chèche kontak…":"🔍 Contacten zoeken…","🔍 Chèche…":"🔍 Zoeken…","🔒 Konvèsasyon verouye":"🔒 Vergrendelde gesprekken","🔒 Mete PIN":"🔒 PIN instellen","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Gesprek vergrendelen","🔔 Chwazi sonri pa defo a":"🔔 Standaardbeltoon kiezen","🔔 Sonri":"🔔 Beltoon","🔔 Sonri kontak sa a":"🔔 Beltoon van dit contact","🔤 Seleksyone tèks":"🔤 Tekst selecteren","🔴 Kòmanse anrejistre":"🔴 Opname starten","🔴 Kòmanse live":"🔴 Live starten","🔴 Live":"🔴 Live","🔴 Live YouTube / Facebook":"🔴 Live YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Live — een live starten of bekijken","🖼️ Chanje fond ekran":"🖼️ Achtergrond wijzigen","🖼️ Fond ekran":"🖼️ Achtergrond","🗑️ Efase":"🗑️ Verwijderen","😊 Emoji":"😊 Emoji","🚪 Kite gwoup la":"🚪 De groep verlaten"," (maksimòm 4 moun)…":" (maximaal 4 personen)…"," (ou)":" (jij)"," abòne":" volgers"," abòne obligatwa)":" volgers vereist)"," abòne pou live NEVIATALK":" volgers voor NEVIATALK-live"," abòne pou w fè live dirèkteman ":" volgers om rechtstreeks live te gaan "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" volgers. Ondertussen kun je live gaan op YouTube/Facebook en de link hier delen."," ajoute nan gwoup la ✅":" toegevoegd aan de groep ✅"," ajoute nan kontak ou yo ✅":" toegevoegd aan je contacten ✅"," antre nan apèl gwoup la.":" is lid geworden van de groepsoproep."," antre nan live la 🔴":" is lid geworden van de live 🔴"," ap ekri…":" is aan het typen…"," ap envite w nan yon apèl gwoup ":" nodigt je uit voor een groepsoproep "," ap fè live : ":" is live: "," chwazi / 10":" geselecteerd / 10"," disponib — peze bouton vèt la lè w pare.":" beschikbaar — tik op de groene knop als je klaar bent."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" beschikbaar. Je kunt bijwerken wanneer je klaar bent — de app blijft normaal werken terwijl je wacht."," espektatè":" kijkers"," espektatè · maksimòm ":" kijkers · maximaal "," espektatè).":" kijkers)."," estati · ":" statussen · "," kite apèl gwoup la.":" heeft de groepsoproep verlaten."," kontak jwenn sou NEVIATALK.":" contacten gevonden op NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" van je telefooncontacten hebben al een NEVIATALK-account — "," kontak telefòn ou sou NEVIATALK.":" van je telefooncontacten op NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" vergrendelde gesprekken (alleen op deze telefoon)."," kounye a ! Vin gade : ":" nu! Kom kijken: "," koupe.":" uit."," kòmanse suiv ou !":" is je gaan volgen!"," la pa valab. Verifye l nan Anviwònman.":" is niet geldig. Controleer het in Instellingen."," la.":"."," manm":" leden"," manm chwazi":" lid geselecteerd"," minit":" minuten geleden"," moun ap swiv":" volgend"," moun ap swiv · ":" volgend · "," moun l ap swiv":" volgend"," moun wè estati sa a":" mensen hebben deze status gezien"," moun wè l":" mensen hebben het gezien"," moun · maksimòm 4 moun":" mensen · maximaal 4 mensen"," moun/gwoup ✅":" mensen/groepen ✅"," nan gwoup ":" in de groep "," nan gwoup la":" in de groep"," nan gwoup la ?":" in de groep?"," nan yon gwoup":" in een groep"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" eerst (Instellingen → 🔴 Live YouTube/Facebook)."," ou a pataje (":" gedeeld ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" kan niet meedoen: de oproep is vol (maximaal 4 personen)."," pa pase.":" is niet doorgegaan."," poko gen kont NEVIATALK ak nimewo sa a. ":" heeft nog geen NEVIATALK-account met dit nummer. "," refize apèl gwoup la.":" heeft de groepsoproep geweigerd."," rele w. Peze ▶ pou w teste yon son.":" belt je. Tik op ▶ om een geluid te testen."," retire nan gwoup la.":" verwijderd uit de groep."," retire nan kontak ou yo.":" verwijderd uit je contacten."," segonn.":" seconden."," · Dènye modifikasyon : ":" · Laatst gewijzigd: "," · ap tann lòt manm yo…":" · wachten op andere leden…"," » kreye ✅":"” aangemaakt ✅"," » la ?":"”?"," » la deverouye 🔓":"” ontgrendeld 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"” vergrendeld 🔒 Het verschijnt niet in de Chats-lijst."," » la ✅":"” ✅"," » la.":"”."," èdtan":" uur geleden"," — peze pou w gade":" — tik om te kijken","<br>Dènye vèsyon an : <strong>":"<br>Laatste versie: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>Je hebt de laatste versie ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 Er is een nieuwe versie! Tik op de grote groene knop “Nu bijwerken” als je klaar bent.","Adrès la dwe kòmanse ak https://":"Het adres moet beginnen met https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Serveradres opgeslagen. De app start opnieuw…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Aan: berichten worden na 24 uur verwijderd.","An liy":"Online","Anrejistre vwa w anvan.":"Neem eerst je stem op.","Anrejistreman an vid. Eseye ankò.":"De opname is leeg. Probeer het opnieuw.","Antre PIN 4 chif ou a.":"Voer je 4-cijferige PIN in.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Voer hier de 6-cijferige code in. Als je hem nog niet hebt ontvangen, ","Antre menm PIN lan ankò pou w konfime.":"Voer dezelfde PIN opnieuw in om te bevestigen.","Ap anrejistre foto a…":"De foto opslaan…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Groepsleden uitnodigen… (maximaal 4 personen)","Ap konekte ak live ":"Verbinden met live ","Ap konekte…":"Verbinden…","Ap konfime…":"Bevestigen…","Ap kreye chèn nan…":"Het kanaal aanmaken…","Ap kreye gwoup la…":"De groep aanmaken…","Ap kòmanse live la…":"De live starten…","Ap pibliye…":"Publiceren…","Ap transfere…":"Doorsturen…","Ap verifye…":"Controleren…","Ap voye kòd la…":"De code verzenden…","Apèl gwoup la anile.":"De groepsoproep is geannuleerd.","Apèl gwoup la plen (maksimòm 4 moun).":"De groepsoproep is vol (maximaal 4 personen).","Apèl gwoup videyo (maksimòm 4 moun)":"Groepsvideo-oproep (maximaal 4 personen)","Apèl gwoup vwa (maksimòm 4 moun)":"Groepsspraakoproep (maximaal 4 personen)","Apèl la anile.":"De oproep is geannuleerd.","Apèl la fini.":"De oproep is beëindigd.","Apèl la koupe.":"De oproep is verbroken.","Apèl videyo ak ":"Video-oproep met ","Apèl videyo ap antre…":"Inkomende video-oproep…","Apèl vwa ak ":"Spraakoproep met ","Apèl vwa ap antre…":"Inkomende spraakoproep…","Ble fonse":"Donkerblauw","Byenveni sou NEVIATALK, ":"Welkom bij NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Kies ten minste één lid voor de groep.","Chwazi omwen yon moun oswa yon gwoup.":"Kies ten minste één persoon of groep.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Kies een 4-cijferige PIN. Deze wordt alleen op deze telefoon bewaard.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Kies een audiobestand (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Kies een videobestand uit de galerij.","Chwazi yon foto (imaj) nan galri a.":"Kies een foto (afbeelding) uit de galerij.","Chwazi yon foto (imaj) pou foto profil la.":"Kies een foto (afbeelding) voor de profielfoto.","Chwazi yon foto (imaj).":"Kies een foto (afbeelding).","Chwazi yon foto anvan.":"Kies eerst een foto.","Chwazi yon foto, yon videyo oswa yon audio.":"Kies een foto, video of audio.","Chwazi yon videyo anvan.":"Kies eerst een video.","Chèn NEVIATALK":"NEVIATALK-kanaal","Chèn « ":"Kanaal “","Dans":"Dans","De PIN yo pa menm. Rekòmanse.":"De twee PIN's komen niet overeen. Begin opnieuw.","Deverouye ":"Ontgrendelen ","Deverouye gwoup sa a":"Deze groep ontgrendelen","Deverouye konvèsasyon sa a":"Dit gesprek ontgrendelen","Deverouye pou sesyon sa a — peze pou w wè yo":"Ontgrendeld voor deze sessie — tik om ze te zien","Dezaktive : mesaj yo ap rete.":"Uit: berichten blijven staan.","Dokiman":"Document","Dènye fwa li te la : ":"Laatst gezien: ","Dènye fwa li te la : —":"Laatst gezien: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Schrijf je e-mailadres — daar komt de bevestigingscode aan.","Ekri non chèn nan anvan.":"Schrijf eerst de kanaalnaam.","Ekri non gwoup la anvan.":"Schrijf eerst de groepsnaam.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Schrijf de naam van de persoon en een geldig telefoonnummer.","Ekri non ou ak nimewo telefòn ou.":"Schrijf je naam en je telefoonnummer.","Ekri yon tèks pou estati a anvan.":"Schrijf eerst een tekst voor de status.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"Het e-mailadres is niet geldig. Controleer het en probeer het opnieuw (voorbeeld: naam@voorbeeld.com).","Emoji ":"Emoji ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Installeer NEVIATALK zodat we in realtime kunnen praten: ","Envite yo enstale app la !":"Nodig ze uit om de app te installeren!","Erè sèvè (":"Serverfout (","Estati a efase.":"Status verwijderd.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"De audiostatus is te lang (limiet ~2 MB). Neem een kortere op.","Estati mwen":"Mijn status","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Je status is gepubliceerd ✅ Hij verdwijnt na 24 uur.","Fichye a twò gwo (limit 8 Mo).":"Het bestand is te groot (limiet 8 MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"Het audiobestand is te groot (limiet 1 MB). Kies een korter geluid.","Fichye pa w — sere sou telefòn sa a sèlman":"Jouw bestand — alleen op deze telefoon bewaard","Fond ekran (tout konvèsasyon) : ":"Achtergrond (alle gesprekken): ","Fond ekran an chanje 🖼️":"Achtergrond gewijzigd 🖼️","Fond la retire.":"Achtergrond verwijderd.","Fond sa a pou konvèsasyon sa a sèlman.":"Deze achtergrond is alleen voor dit gesprek.","Fond sa a pou tout konvèsasyon yo.":"Deze achtergrond is voor alle gesprekken.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"De foto is te groot om als achtergrond te gebruiken. Kies een kleinere.","Foto chèn nan chanje ✅":"Kanaalfoto gewijzigd ✅","Foto chèn nan retire.":"Kanaalfoto verwijderd.","Foto estati a":"Statusfoto","Foto gwoup la chanje ✅":"Groepsfoto gewijzigd ✅","Foto gwoup la retire.":"Groepsfoto verwijderd.","Foto profil la retire.":"Profielfoto verwijderd.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"Je profielfoto is gewijzigd ✅ Al je contacten zullen hem zien.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Deze foto kan niet worden gelezen. Kies een andere foto.","Gade":"Kijken","Gwoup":"Groep","Gwoup « ":"Groep “","Itilizatè NEVIATALK":"NEVIATALK-gebruiker","Kamera a koupe.":"Camera uit.","Kamera a louvri.":"Camera aan.","Kamera/mikwo a pa disponib.":"Camera/microfoon niet beschikbaar.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Camera/microfoon niet beschikbaar. Geef de app toestemmingen voor de live.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Camera/microfoon niet beschikbaar. Geef de app toestemmingen.","Kite live la":"De live verlaten","Klasik":"Klassiek","Klasik (pa defo)":"Klassiek (standaard)","Klòch":"Bel","Koneksyon ak ":"Verbinding met ","Konekte":"Verbonden","Konekte anvan pou w chanje foto profil ou.":"Log eerst in om je profielfoto te wijzigen.","Konekte anvan.":"Log eerst in.","Kontak mwen yo":"Mijn contacten","Kontak telefòn mwen":"Mijn telefooncontacten","Konvèsasyon verouye (":"Vergrendelde gesprekken (","Konvèsasyon « ":"Gesprek “","Kopye":"Kopiëren","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Luister naar de opname en tik vervolgens op “Status publiceren” als het goed is.","Kòd konfimasyon an voye.":"Bevestigingscode verzonden.","Kòd la dwe gen 6 chif.":"De code moet 6 cijfers hebben.","Kòd la voye nan email ou a 📧":"De code is naar je e-mail verzonden 📧","Live ":"Live ","Live la fini.":"De live is beëindigd.","Live la plen (maksimòm ":"De live is vol (maximaal ","Live mwen":"Mijn live","Live mwen sou ":"Mijn live op ","Lyen ":"Link ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"De Facebook-link is niet geldig (voorbeeld: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"De YouTube-link is niet geldig (voorbeeld: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Link gekopieerd — plak hem in een bericht om hem te verzenden.","Lyen live yo anrejistre ✅":"Live-links opgeslagen ✅","Lyen telechajman an : ":"Downloadlink: ","Melodi dous":"Zachte melodie","Mesaj la efase.":"Bericht verwijderd.","Mesaj la transfere bay ":"Bericht doorgestuurd naar ","Mesaj vokal la twò long.":"Het spraakbericht is te lang.","Mete lyen live ":"De live-link instellen ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Stel eerst een 4-cijferige PIN in om gesprekken te kunnen vergrendelen.","Mikwo a koupe.":"Microfoon gedempt.","Mikwo a louvri.":"Microfoon aan.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Microfoon niet beschikbaar. Geef de app microfoontoestemming in je telefooninstellingen en probeer het opnieuw.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Microfoon niet beschikbaar. Geef de app microfoontoestemming.","Nou voye kòd la nan email ou a (":"We hebben de code naar je e-mail gestuurd (","Nouvo mesaj de ":"Nieuw bericht van ","Nouvo mesaj 🔒":"Nieuw bericht 🔒","Nouvo vèsyon ":"Nieuwe versie ","Nwit":"Nacht","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Geen van je telefooncontacten heeft nog een NEVIATALK-account. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Je bent live 🔴 Je volgers ontvangen de aankondiging.","Ou ap suiv ":"Je volgt ","Ou ap suiv chèn « ":"Je volgt het kanaal “","Ou bezwen ":"Je hebt nodig: ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Je hebt 1000 volgers nodig voor NEVIATALK-live.","Ou deja nan yon apèl oswa yon live.":"Je zit al in een oproep of een live.","Ou dekonekte.":"Je bent uitgelogd.","Ou gen dènye vèsyon an (":"Je hebt de laatste versie (","Ou ka transfere bay 10 moun maksimòm":"Je kunt doorsturen naar maximaal 10 mensen","Ou kite apèl gwoup la.":"Je hebt de groepsoproep verlaten.","Ou kite gwoup la.":"Je hebt de groep verlaten.","Ou kite live la.":"Je hebt de live verlaten.","Ou pa nan gwoup sa a ankò.":"Je zit niet meer in deze groep.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"Je hebt NEVIATALK 30 dagen niet gebruikt. Registreer je opnieuw om door te gaan.","Ou poko konekte.":"Je bent nog niet ingelogd.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Je hebt nog geen PIN ingesteld. Ga naar Instellingen → 🔒 Gesprekken vergrendelen.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Je hebt de contactentoestemming geweigerd. Geef NEVIATALK om te synchroniseren ","Ou sispann suiv ":"Je bent gestopt met volgen van ","Ou sispann suiv chèn « ":"Je bent gestopt met het volgen van het kanaal “","Ou sèten ou vle efase mesaj sa a ?":"Weet je zeker dat je dit bericht wilt verwijderen?","Ou sèten ou vle efase piblikasyon sa a ?":"Weet je zeker dat je dit kanaalbericht wilt verwijderen?","Ou sèten ou vle kite gwoup « ":"Weet je zeker dat je de groep “ wilt verlaten","Ouvri":"Openen","PIN aktif · ":"PIN actief · ","PIN lan chanje 🔒":"PIN gewijzigd 🔒","PIN lan mete 🔒":"PIN ingesteld 🔒","PIN lan pa bon. Eseye ankò (":"De PIN is onjuist. Probeer het opnieuw (","PIN lan pa bon. Rete tann ":"De PIN is onjuist. Wacht ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN verwijderd. Gesprekken zijn niet langer vergrendeld.","Pa gen diskisyon ki koresponn ak rechèch la.":"Geen chats komen overeen met de zoekopdracht.","Pa gen lòt manm nan gwoup la pou w rele.":"Er zijn geen andere groepsleden om te bellen.","Pa ka jwenn sèvè a (":"Kan de server niet bereiken (","Pa ka kopye tèks la.":"Kan de tekst niet kopiëren.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"Kan de live nu niet delen. Controleer je verbinding.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"Kan de beltoon niet op de telefoon opslaan (ruimte vol?).","Pa ka verifye abòne w yo kounye a.":"Kan je volgers nu niet controleren.","Pa ka verifye aktyalizasyon an : ":"Kan niet controleren op update: ","Pa w":"Van jou","Patisipan : ":"Deelnemers: ","Peze epi antre PIN ou pou w wè yo":"Tik en voer je PIN in om ze te zien","Piblikasyon an efase.":"Kanaalbericht verwijderd.","Piblikasyon an parèt nan chèn nan ✅":"Het bericht verschijnt in het kanaal ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Je volgt nog niemand. Open een contactprofiel en tik op “Volgen”.","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Nog geen volgers. Deel NEVIATALK met je vrienden zodat ze je volgen!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Nog geen chats. Tik op de groene knop rechtsonder om te starten ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Nog geen andere geregistreerde mensen. Nodig je vrienden uit om NEVIATALK te installeren en ","Pwason":"Vis","Retire ":"Verwijderen ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"De PIN verwijderen? Alle vergrendelde gesprekken worden ontgrendeld.","Retire chwa a (retounen sou Klasik)":"De keuze verwijderen (terug naar Klassiek)","Retire kontak la":"Het contact verwijderen","Retire sonri espesyal la (retounen sou pa defo a)":"De speciale beltoon verwijderen (terug naar standaard)","Ritm":"Ritme","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Dat is je eigen nummer — je hoeft jezelf niet toe te voegen.","Sesyon w ekspire. Enskri ankò pou kontinye.":"Je sessie is verlopen. Registreer je opnieuw om door te gaan.","Sinkronizasyon an pa mache : ":"Synchronisatie werkt niet: ","Sinkronizasyon fini : ":"Synchronisatie voltooid: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Synchronisatie voltooid: geen van je contacten zit nog op NEVIATALK.","Sinkronizasyon kontak la dezaktive.":"Contactensynchronisatie uitgeschakeld.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"Contactensynchronisatie werkt alleen in de Android-app, ","Sispann suiv":"Ontvolgen","Sispann tès la":"De test stoppen","Solèy kouche":"Zonsondergang","Solèy leve":"Zonsopgang","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"Het geluid is klaar — tik op “Beltoon opslaan”. Het wordt alleen op deze telefoon bewaard.","Son entegre NEVIATALK":"Ingebouwd NEVIATALK-geluid","Son pa m":"Mijn geluid","Son sa a ap sone lè ":"Dit geluid gaat over wanneer ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Dit geluid gaat over voor alle oproepen zonder speciale beltoon. Tik op ▶ om een geluid te testen.","Sonri a anrejistre : ":"Beltoon opgeslagen: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Speciale beltoon verwijderd — oproepen van dit contact gebruiken de standaardbeltoon.","Sonri pa defo : ":"Standaardbeltoon: ","Sonri pa defo a retounen sou Klasik.":"De standaardbeltoon is terug naar Klassiek.","Suiv an retou":"Terugvolgen","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Controleer je inbox (en Spam) en voer vervolgens hier de 6-cijferige code in:","Telechajman an kòmanse ⬇️ ":"Download gestart ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"De download van de nieuwe versie start…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"De telefoon heeft niet genoeg ruimte om dit geluid op te slaan. Kies een kleiner geluid.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Deze telefoon/browser ondersteunt de beveiligde PIN niet.","Teste ":"Testen ","Ti pwen":"Stippen","Tout itilizatè NEVIATALK":"Alle NEVIATALK-gebruikers","Transfere bay ":"Doorsturen naar ","Transfè a pa mache. Eseye ankò.":"Doorsturen is niet gelukt. Probeer het opnieuw.","Twòp PIN ki pa bon. Rete tann ":"Te veel onjuiste PIN's. Wacht ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Controleer je internetverbinding en het serveradres in Instellingen.","Verifye koneksyon w epi peze ↻ anlè a.":"Controleer je verbinding en tik bovenaan op ↻.","Videyo a pa ka li. Chwazi yon lòt videyo.":"De video kan niet worden gelezen. Kies een andere video.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"De video is te groot (limiet ~8 MB). Kies een kortere.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Stuur ze de downloadlink zodat ze de app kunnen installeren en zich kunnen registreren: ","Vyolèt":"Paars","Vèsyon ou genyen an : <strong>":"Jouw versie: <strong>","Vèt fonse":"Donkergroen","Wouj fonse":"Donkerrood","Wè profil ":"Profiel bekijken ","Yon moun":"Iemand","Yè":"Gisteren","anons live":"live-aankondiging","ap ekri…":"is aan het typen…","chèn ou a":"jouw kanaal","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"registreren met hun telefoonnummer — ze verschijnen hier automatisch.","estati w":"je status","foto pa w":"je foto","gen ":"","jodi a ":"vandaag ","kounye a":"nu","mande administratè a ba w kòd la.":"vraag de beheerder om de code.","pa defo":"standaard","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"niet in de browser. Installeer de NEVIATALK-APK om het te gebruiken.","pèmisyon li kontak telefòn ou yo lè l mande w.":"toestemming om je telefooncontacten te lezen wanneer daarom wordt gevraagd.","pèsonalize":"aangepast","solèy":"zon","sou NEVIATALK. Ou manke ":" op NEVIATALK. Je mist ","yo nan seksyon « Kontak telefòn mwen » an.":" in het gedeelte “Mijn telefooncontacten”.","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"een nieuw bericht, of nodig je vrienden uit om NEVIATALK te installeren.","⏹️ Sispann anrejistreman an":"⏹️ Opname stoppen","⚽ Aktivite":"⚽ Activiteiten","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ Je kunt live gaan op NEVIATALK! Schrijf een titel en tik op “Live starten”.","✏️ Tèks":"✏️ Tekst","❤️ Senbòl":"❤️ Symbolen","➡️ Moun l ap swiv":"➡️ Volgend","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Nu bijwerken (versie ","🆕 Nouvo vèsyon ":"🆕 Nieuwe versie ","🍔 Manje":"🍔 Eten","🎤 Audio":"🎤 Audio","🎤 Vwa":"🎤 Stem","🎬 Videyo":"🎬 Video","🐶 Bèt/Nati":"🐶 Dieren/Natuur","👋 Moun":"👋 Mensen","👥 Abòne":"👥 Volgers","👥 Gwoup · ":"👥 Groep · ","💡 Objè":"💡 Voorwerpen","📄 Dokiman":"📄 Document","📷 Foto":"📷 Foto","🔒 Chanje PIN":"🔒 PIN wijzigen","🔒 Retire PIN":"🔒 PIN verwijderen","🔓 Deverouye konvèsasyon":"🔓 Gesprek ontgrendelen","🔔 Sonri ":"🔔 Beltoon ","🔔 Sonri pa defo":"🔔 Standaardbeltoon","🔴 An dirèk — ":"🔴 Live — ","🔴 Kòmanse live (":"🔴 Live starten (","🔴 Mwen an live sou ":"🔴 Ik ben live op ","😀 Figi":"😀 Gezichten","🚗 Vwayaj":"🚗 Reizen","30 jou":"30 dagen","Admin":"Beheerder","Facebook":"Facebook","Live":"Live","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Taal","Lang app la":"App-taal","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Kies de taal die de app moet spreken. De wijziging wordt onmiddellijk toegepast, zonder de app opnieuw te starten.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versie 1.7.2 — praat in realtime met mensen die dezelfde app hebben. Nieuw in 1.7.2: taalinstelling (Kreyòl Ayisyen, Français, English) in Instellingen. Daarvoor: alleen namen weergegeven, beltoon per contact, groepsoproepen, vergrendelde gesprekken, volgers en live.",") ✅ Kòmanse live la nan app ":") ✅ Start de live in de app ","Telechaje dokiman an":"Document downloaden","Telechaje foto a":"Foto downloaden","Telechaje vwa a":"Spraak downloaden","Efase piblikasyon an":"Bericht verwijderen","🔒 Gwoup verouye":"🔒 Vergrendelde groep","Li":"Gelezen","Rive":"Afgeleverd","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versie 1.8.0 — praat in realtime met mensen die dezelfde app hebben. Nieuw in 1.8.0: contacten blokkeren en zwarte lijst, statusprivacy, opnieuw delen en vermeldingen in statussen, berichten bewerken gedurende 15 minuten, tekstlettertype en app-kleur. Daarvoor: NEVIATALK-logo, taalinstellingen, alleen namen weergegeven, beltoon per contact, groepsoproepen, vergrendelde gesprekken, volgers en live.","🚫 Bloke kontak la":"🚫 Contact blokkeren","✅ Debloke kontak la":"✅ Contact deblokkeren","🚫 Lis nwa":"🚫 Zwarte lijst","Debloke":"Deblokkeren","🚫 Mesaj kache":"🚫 Verborgen bericht","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"Mensen die je blokkeert, kunnen je niet langer berichten sturen of bellen, en ze verschijnen niet meer in je contacten of chats.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"In groepen worden berichten van mensen die je hebt geblokkeerd alleen op jouw scherm verborgen; andere leden blijven ze zien.","Poko gen moun ou bloke.":"Je hebt nog niemand geblokkeerd.","Wè epi debloke moun ou te bloke yo.":"Bekijk en deblokkeer de mensen die je hebt geblokkeerd."," moun bloke":" geblokkeerde mensen","Bloke ":"Blokkeren "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Deze persoon kan je niet langer berichten sturen of bellen, en verschijnt niet meer in je contacten of chats. In groepen worden hun berichten op jouw scherm verborgen. Je kunt ze op elk moment deblokkeren in Instellingen → 🚫 Zwarte lijst.","Debloke ":"Deblokkeren "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Deze persoon kan je weer berichten sturen en bellen.","Ou bloke ":"Je hebt geblokkeerd: ","Ou debloke ":"Je hebt gedeblokkeerd: ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Deblokkeer ze in Instellingen → 🚫 Zwarte lijst om weer met ze te praten.","👁 Vi prive estati":"👁 Statusprivacy","👁 Vi prive estati : ":"👁 Statusprivacy: ","👁 Odyans : ":"👁 Publiek: ","Chwazi odyans estati a":"Statuspubliek kiezen","Tout moun":"Iedereen","Eksepte...":"Behalve...","Sèlman...":"Alleen...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Iedereen met NEVIATALK kan je statussen zien.","Sèlman kontak ou yo ka wè estati w yo.":"Alleen je contacten kunnen je statussen zien.","Tout moun eksepte moun ou chwazi yo.":"Iedereen behalve de mensen die je kiest.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Alleen de mensen die je kiest, kunnen je statussen zien.","Chwazi ki moun ki ka wè estati w yo.":"Kies wie je statussen kan zien.","Eksepte ":"Behalve ","Sèlman ":"Alleen "," kontak":" contact(en)","Eksepte moun sa yo":"Behalve deze mensen","Sèlman moun sa yo":"Alleen deze mensen","Moun ou chwazi yo pa ap wè estati w yo.":"De mensen die je kiest, zullen je statussen niet zien.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Alleen de mensen die je kiest, zullen je statussen zien.","Chwazi omwen yon kontak pou « Sèlman... ».":"Kies ten minste één contact voor “Alleen...”.","Vi prive estati a anrejistre ✅":"Statusprivacy opgeslagen ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Plaats een tekst-, foto-, audio- of videostatus (foto en video uit de galerij). Kies wie hem kan zien met de Privacyknop, en hij verdwijnt automatisch na 24 uur.","@ Mansyone":"@ Vermelden","Mansyone nan estati a":"Vermelden in status","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Kies de contacten en groepen die je wilt vermelden. Ze krijgen een melding.","Retire mansyon an":"Vermelding verwijderen"," mansyone w nan estati li 📣":" heeft je vermeld in hun status 📣"," mansyone gwoup ":" heeft de groep vermeld "," nan estati li 📣":" in hun status 📣","Gwoup sa a pa disponib.":"Deze groep is niet beschikbaar.","↪️ Repataje":"↪️ Opnieuw delen","↪️ Repataje depi":"↪️ Opnieuw gedeeld van","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Status opnieuw gedeeld ✅ Hij verschijnt nu in je statussen.","Ap repataje…":"Opnieuw delen…","✏️ Modifye":"✏️ Bewerken","✏️ Modifye mesaj la":"✏️ Bericht bewerken","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Je kunt een bericht gedurende 15 minuten na verzending bewerken.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"De 15 minuten zijn voorbij: je kunt dit bericht niet langer bewerken.","Anrejistre":"Opslaan","Ap anrejistre…":"Opslaan…","Mesaj la pa ka vid.":"Het bericht kan niet leeg zijn.","Mesaj la modifye ✅":"Bericht bewerkt ✅","modifye":"bewerkt","🔤 Polis":"🔤 Lettertype","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Kies je favoriete lettertype en tekstgrootte. Het geldt voor de hele app.","Defò":"Standaard","Serif":"Serif","Monospace":"Monospace","Awondi":"Afgerond","Elegan":"Elegant","Gwosè tèks":"Tekstgrootte","Gwosè tèks : Ti":"Tekstgrootte: Klein","Gwosè tèks : Nòmal":"Tekstgrootte: Normaal","Gwosè tèks : Gwo":"Tekstgrootte: Groot","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"Hallo! Dit is een voorbeeld van NEVIATALK-tekst.","🎨 Koulè app la":"🎨 App-kleur","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"De kleur van het telefoontoetsenbord zelf hangt af van je telefooninstellingen; hier wijzig je de kleur van NEVIATALK, inclusief de balk waar je berichten schrijft.","Mov":"Paars","Vèt":"Groen","Ble":"Blauw","Woz":"Roze","Oranj":"Oranje","Wouj":"Rood","Fini":"Klaar"," chwazi":" geselecteerd","Peyi ou":"Jouw land","Peyi moun nan":"Land van de persoon","Kòd peyi a":"Landcode","Egzanp : +351":"Voorbeeld: +351","Egzanp : 3456 7890":"Voorbeeld: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Je kunt je vanuit elk land registreren met je nummer en je e-mail. Kies je land en voer vervolgens je nummer in zonder landcode. Als je het volledige nummer al met + hebt ingevoerd, respecteren we dat.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Je kunt een persoon uit elk land toevoegen met hun nummer. Kies het land van de persoon en voer vervolgens hun nummer in zonder landcode. Als je het volledige nummer al met + hebt ingevoerd, respecteren we dat.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Voer een geldig telefoonnummer in voor het land dat je hebt gekozen.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Voer de landcode in (voorbeeld: +351) en een geldig telefoonnummer.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Voer de naam van de persoon in en een geldig telefoonnummer voor het land dat je hebt gekozen.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Voer de landcode in (voorbeeld: +351) en het nummer van de persoon.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versie 1.8.1 — chat in realtime met mensen die dezelfde app hebben. Nieuw in 1.8.1: internationale registratie met een landkiezer, zodat mensen in elk land hun nummer en e-mail kunnen gebruiken. Daarvoor: contacten blokkeren en zwarte lijst, statusprivacy, opnieuw delen en vermeldingen in statussen, berichten bewerken gedurende 15 minuten, tekstlettertype, app-kleur, NEVIATALK-logo, taalinstellingen, alleen namen van mensen worden weergegeven, beltoon per contact, groepsoproepen, vergrendelde gesprekken, volgers en live.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versie 1.9.0 — chat in realtime met mensen die dezelfde app hebben. Nieuw in 1.9.0: 13 talen — Kreyòl Ayisyen (standaard), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — iedereen kan de app instellen op de taal van zijn regio. Daarvoor: internationale registratie met een landkiezer, contacten blokkeren en zwarte lijst, statusprivacy, opnieuw delen en vermeldingen in statussen, berichten bewerken gedurende 15 minuten, tekstlettertype, app-kleur, NEVIATALK-logo, alleen namen van mensen worden weergegeven, beltoon per contact, groepsoproepen, vergrendelde gesprekken, volgers en live."};
I18N_DICT.ar = {"0 chwazi / 10":"0 تم اختياره / 10","0 manm chwazi":"0 عضو تم اختياره","Abòne":"المتابِعون","Adrès sèvè NEVIATALK la":"عنوان خادم NEVIATALK","Ajoute estati":"إضافة حالة","Ajoute kontak":"إضافة جهة اتصال","Ajoute kontak la":"إضافة جهة الاتصال","Aktalizasyon":"التحديث","Anile":"إلغاء","Anrejistre adrès la":"حفظ العنوان","Anrejistre lyen yo":"حفظ الروابط","Anrejistre sonri a":"حفظ نغمة الرنين","Anviwònman":"الإعدادات","Ap chaje estati yo…":"جارٍ تحميل الحالات…","Ap chaje…":"جارٍ التحميل…","Ap sone…":"جارٍ الرنين…","Ap verifye abòne w yo…":"جارٍ التحقق من متابِعيك…","Apre ›":"التالي ›","Apèl":"المكالمات","Apèl ap antre…":"مكالمة واردة…","Apèl gwoup":"مكالمة جماعية","Apèl gwoup ap antre…":"مكالمة جماعية واردة…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"مكالمة مؤتمر مع أعضاء المجموعة — 4 أشخاص كحد أقصى.","Apèl videyo":"مكالمة فيديو","Apèl vwa":"مكالمة صوتية","Audio":"الصوت","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"لا تغيّر هذا العنوان إلا إذا أعطاك المسؤول عنوانًا آخر. بعد الحفظ، سيعيد التطبيق التشغيل.","Chanje nimewo a":"تغيير الرقم","Chwazi jiska 10 moun oswa gwoup.":"اختر حتى 10 أشخاص أو مجموعات.","Chèn li yo":"قنواته","Dekonekte":"تسجيل الخروج","Dekouvri epi swiv chèn yo":"اكتشاف القنوات ومتابعتها","Deskripsyon":"الوصف","Di sa chèn nan ye…":"صِف القناة…","Diskisyon":"الدردشات","Efase":"حذف","Efase estati a":"حذف الحالة","Efase tout bagay apre 24 èdtan":"حذف كل شيء بعد 24 ساعة","Egzanp : +509 3456 7890":"مثال: +509 3456 7890","Egzanp : Fanmi an":"مثال: العائلة","Egzanp : Marie":"مثال: Marie","Egzanp : Nouvèl NEVIATALK":"مثال: أخبار NEVIATALK","Egzanp : Pale sou fanmi an":"مثال: الحديث عن العائلة","Egzanp : RICKS":"مثال: RICKS","Egzanp : non@egzanp.com":"مثال: name@example.com","Ekri estati ou a isit la…":"اكتب حالتك هنا…","Ekri yon mesaj…":"اكتب رسالة…","Ekri yon piblikasyon…":"اكتب منشورًا…","Email ou":"بريدك الإلكتروني","Emoji":"الرموز التعبيرية","Enfòmasyon gwoup":"معلومات المجموعة","Estati":"الحالة","Estati foto":"حالة صورة","Fini live la":"إنهاء البث المباشر","Fond ekran":"خلفية الشاشة","Fond ekran : pa defo":"خلفية الشاشة: الافتراضية","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"تنطبق هذه الخلفية على جميع المحادثات. يمكنك تعيين خلفية خاصة لمحادثة واحدة من قائمة ⋮ داخل المحادثة.","Foto":"صورة","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"الصورة من معرض هاتفك. انظر إليها قبل نشرها.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"تظهر صورة ملفك الشخصي بجانب اسمك في جهات الاتصال والمحادثات والحالات. يمكنك تغييرها متى شئت.","Fèmen":"إغلاق","Fèmen emoji yo":"إغلاق الرموز التعبيرية","Kite apèl la":"مغادرة المكالمة","Kite gwoup la":"مغادرة المجموعة","Konfidansyalite":"الخصوصية","Konfime epi kreye kont mwen":"التأكيد وإنشاء حسابي","Konsènan":"حول","Kont mwen an":"حسابي","Kontak":"جهات الاتصال","Koupe kamera a":"إيقاف الكاميرا","Koupe mikwo a":"كتم الميكروفون","Kreye chèn nan":"إنشاء القناة","Kreye gwoup la":"إنشاء المجموعة","Kòd konfimasyon":"رمز التأكيد","Kòd konfimasyon an ap rive nan email ou a.":"سيصل رمز التأكيد إلى بريدك الإلكتروني.","L ap swiv":"أتابعهم","Live NEVIATALK ak live moun w ap swiv yo":"بثوث NEVIATALK المباشرة وبثوث الأشخاص الذين تتابعهم","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"يُبث NEVIATALK المباشر مباشرة من هاتفك (10 مشاهدين كحد أقصى). لعدد أكبر من الأشخاص، ابثث مباشرة على YouTube/Facebook وشارك الرابط هنا.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"يتم بث YouTube/Facebook المباشر في تطبيق YouTube أو Facebook. أما NEVIATALK فهو للإعلان عنه ومشاركة الرابط مع متابِعيك (في قناتك وحالتك).","Live k ap fèt kounye a":"بثوث مباشرة جارية الآن","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"يتم البث المباشر في تطبيق YouTube أو Facebook؛ ويعلن عنه NEVIATALK ويشارك الرابط مع متابِعيك.","Live pa m (NEVIATALK)":"بثي المباشر (NEVIATALK)","Lyen live Facebook mwen":"رابط بثي المباشر على Facebook","Lyen live YouTube mwen":"رابط بثي المباشر على YouTube","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"عند تشغيله، يبحث التطبيق في جهات اتصال هاتفك عن الأشخاص الذين لديهم حساب NEVIATALK بالفعل، ويظهرون في قائمة جهات الاتصال بالاسم الذي حفظته لهم.","Maksimòm 4 moun":"4 أشخاص كحد أقصى","Manm yo":"الأعضاء","Meni":"القائمة","Meni konvèsasyon":"قائمة المحادثة","Mesaj":"رسالة","Mesaj vokal":"رسالة صوتية","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"تُحذف الرسائل تلقائيًا من الخادم بعد 24 ساعة.","Moun ki gen NEVIATALK":"أشخاص على NEVIATALK","Moun sa a poko gen chèn.":"ليس لدى هذا الشخص قناة بعد.","Navigasyon prensipal":"التنقل الرئيسي","Nimewo telefòn li":"رقم هاتفه","Nimewo telefòn ou":"رقم هاتفك","Non chèn nan":"اسم القناة","Non gwoup la":"اسم المجموعة","Non moun nan":"اسم الشخص","Non ou":"اسمك","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"أرسلنا رمزًا من 6 أرقام إلى بريدك الإلكتروني. أدخله هنا:","Nouvo chèn":"قناة جديدة","Nouvo mesaj":"رسالة جديدة","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"يمكنك أيضًا تعيين نغمة رنين خاصة لكل جهة اتصال: افتح المحادثة، واضغط ⋮، ثم «🔔 نغمة رنين جهة الاتصال هذه».","Ou poko mete PIN.":"لم تعيّن رمز PIN بعد.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"يُحفظ رمز PIN وقائمة المحادثات المقفلة على هذا الهاتف فقط. لا تظهر المحادثات المقفلة في قائمة الدردشات؛ تحتاج إلى رمز PIN لرؤيتها.","Pa gen anyen ki koresponn ak rechèch la.":"لا شيء يطابق البحث.","Pa gen kontak ki koresponn ak rechèch la.":"لا توجد جهة اتصال تطابق البحث.","Pa gen konvèsasyon verouye.":"لا توجد محادثات مقفلة.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"لا يوجد بث مباشر الآن من الأشخاص الذين تتابعهم.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"تحدث مع الأشخاص الذين لديهم التطبيق نفسه: نص، صوت، صور، مستندات، مكالمات فيديو.","Paramèt sèvè a":"إعدادات الخادم","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"اضغط الزر لتسجيل صوتك. يمكنك الاستماع إليه قبل النشر.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"اضغط الزر الأخضر عندما تكون جاهزًا، ونزّل الملف، ثم ثبّته. سيبقى حسابك ورسائلك.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"اضغط مطولًا على النص لتحديد الجزء الذي تريده، ثم انسخه.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"اضغط «التحقق من وجود تحديث» لمعرفة ما إذا كان هناك إصدار جديد.","Pibliye":"نشر","Pibliye estati a":"نشر الحالة","Pibliye foto, videyo oswa audio":"نشر صورة أو فيديو أو صوت","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"انشر حالة نص أو صورة أو صوت أو فيديو (الصورة والفيديو من المعرض). سيراها الجميع على NEVIATALK، وستختفي تلقائيًا بعد 24 ساعة.","Poko gen chèn. Kreye premye chèn nan !":"لا توجد قنوات بعد. أنشئ القناة الأولى!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"لا توجد قنوات بعد. اضغط ➕ في الأعلى لإنشاء القناة الأولى!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"لا توجد دردشات بعد. اضغط الزر الأخضر في الأسفل على اليمين لبدء رسالة جديدة، أو ادعُ أصدقاءك لتثبيت NEVIATALK.","Poko gen estati. Pibliye premye estati pa w la !":"لا توجد حالات بعد. انشر حالتك الأولى!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"لا توجد جهات اتصال للاتصال بها بعد. عندما يسجّل أشخاص آخرون في NEVIATALK، سيظهرون هنا مع أزرار الاتصال.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"لا يوجد أشخاص مسجلون آخرون بعد. ادعُ أصدقاءك لتثبيت NEVIATALK والتسجيل برقم هاتفهم — سيظهرون هنا تلقائيًا.","Poko gen moun ki wè estati sa a.":"لم يشاهد أحد هذه الحالة بعد.","Poko gen piblikasyon nan chèn sa a.":"لا توجد منشورات في هذه القناة بعد.","Profil":"الملف الشخصي","Profil mwen":"ملفي الشخصي","Rafrechi":"تحديث","Rakwoché":"إنهاء المكالمة","Refize":"رفض","Rele yon kontak an vwa oswa videyo":"الاتصال بجهة اتصال صوتيًا أو بالفيديو","Reponn":"رد","Retire PIN lan":"إزالة رمز PIN","Retire fond la":"إزالة الخلفية","Retire foto a":"إزالة الصورة","Retire sonri espesyal la":"إزالة نغمة الرنين الخاصة","Retounen":"رجوع","Sa w vle di a":"ما تريد قوله","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"يمكن لمالك القناة فقط النشر هنا. يمكنك قراءة المنشورات.","Sinkronize kontak telefòn mwen":"مزامنة جهات اتصال هاتفي","Son an lè w ap rele epi lè yon apèl ap antre.":"الصوت عند الاتصال وعند ورود مكالمة.","Son apèl":"صوت المكالمة","Son pèsonèl la sere sou telefòn sa a sèlman.":"يُحفظ الصوت الشخصي على هذا الهاتف فقط.","Soneri apèl":"نغمة رنين المكالمة","Sonri pa defo : Klasik":"نغمة الرنين الافتراضية: كلاسيكية","Suiv":"متابعة","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"تابع القنوات لتلقي منشوراتها، أو أنشئ قناتك الخاصة.","Sèvè a":"الخادم","Telechaje":"تنزيل","Telechaje estati a":"تنزيل الحالة","Teste son an":"اختبار الصوت","Tit live la":"عنوان البث المباشر","Tout kontak ou yo deja nan gwoup la.":"جميع جهات اتصالك في المجموعة بالفعل.","Transfere":"إعادة توجيه","Tèks":"نص","Verifye aktyalizasyon":"التحقق من وجود تحديث","Vibre pandan l ap sone":"الاهتزاز أثناء الرنين","Videyo":"فيديو","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"الفيديو من معرض هاتفك (الحد ~8 ميغابايت). شاهده قبل نشره.","Voye":"إرسال","Voye foto oswa dokiman":"إرسال صورة أو مستند","Voye kòd konfimasyon an":"إرسال رمز التأكيد","Voye vwa a":"إرسال الصوت","Yo ap reverouye lè w fèmen app la":"ستُقفل مجددًا عند إغلاق التطبيق","Yo disparèt apre 24 èdtan":"تختفي بعد 24 ساعة","— ap anrejistre…":"— جارٍ التسجيل…","‹ Anvan":"‹ السابق","↪️ Transfere":"↪️ إعادة توجيه","↪️ Transfere bay…":"↪️ إعادة توجيه إلى…","⚙️ Anviwònman":"⚙️ الإعدادات","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ تعيين روابط YouTube/Facebook الخاصة بي","✏️ Estati tèks":"✏️ حالة نصية","➕ Ajoute kontak":"➕ إضافة جهة اتصال","➕ Ajoute manm":"➕ إضافة عضو","➕ Nouvo chèn":"➕ قناة جديدة","➡️ Moun m ap swiv":"➡️ الأشخاص الذين أتابعهم","⬇️ Mete ajou kounye a":"⬇️ التحديث الآن","⬇️ Telechaje":"⬇️ تنزيل","⭕ Estati":"⭕ الحالة","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 إصدار جديد متاح. يمكنك التحديث عندما تكون جاهزًا — سيستمر التطبيق في العمل بشكل طبيعي أثناء الانتظار.","🎤 Estati audio":"🎤 حالة صوتية","🎬 Estati videyo":"🎬 حالة فيديو","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 اختيار الصوت الخاص بي (ملف صوتي، 1 ميغابايت كحد أقصى)","👁 0 moun wè l":"👁 0 شخص شاهده","👁 Moun ki wè estati a":"👁 الأشخاص الذين شاهدوا الحالة","👤 Profil kontak la":"👤 ملف جهة الاتصال","👥 Abòne m yo":"👥 متابِعوني","👥 Enfòmasyon gwoup":"👥 معلومات المجموعة","👥 Kontak":"👥 جهات الاتصال","👥 Nouvo gwoup":"👥 مجموعة جديدة","💬 Voye mesaj":"💬 إرسال رسالة","📋 Kopye":"📋 نسخ","📋 Kopye tout tèks la":"📋 نسخ كل النص","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 مكالمة صوتية جماعية (4 أشخاص كحد أقصى)","📢 Chèn":"📢 القنوات","📢 Nouvo chèn":"📢 قناة جديدة","📤 Pataje live Facebook mwen":"📤 مشاركة بثي المباشر على Facebook","📤 Pataje live YouTube mwen":"📤 مشاركة بثي المباشر على YouTube","📤 Pataje lyen telechajman an":"📤 مشاركة رابط التنزيل","📷 Chanje foto chèn nan":"📷 تغيير صورة القناة","📷 Chanje foto gwoup la":"📷 تغيير صورة المجموعة","📷 Chanje foto profil":"📷 تغيير صورة الملف الشخصي","📷 Estati foto":"📷 حالة صورة","📷 Mete foto pa m":"📷 تعيين صورتي","📷 Profil mwen":"📷 ملفي الشخصي","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 مكالمة فيديو جماعية (4 أشخاص كحد أقصى)","🔍 Chèche kontak…":"🔍 البحث في جهات الاتصال…","🔍 Chèche…":"🔍 بحث…","🔒 Konvèsasyon verouye":"🔒 المحادثات المقفلة","🔒 Mete PIN":"🔒 تعيين رمز PIN","🔒 PIN":"🔒 رمز PIN","🔒 Verouye konvèsasyon":"🔒 قفل المحادثة","🔔 Chwazi sonri pa defo a":"🔔 اختيار نغمة الرنين الافتراضية","🔔 Sonri":"🔔 نغمة الرنين","🔔 Sonri kontak sa a":"🔔 نغمة رنين جهة الاتصال هذه","🔤 Seleksyone tèks":"🔤 تحديد النص","🔴 Kòmanse anrejistre":"🔴 بدء التسجيل","🔴 Kòmanse live":"🔴 بدء البث المباشر","🔴 Live":"🔴 مباشر","🔴 Live YouTube / Facebook":"🔴 بث مباشر YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 مباشر — بدء بث مباشر أو مشاهدته","🖼️ Chanje fond ekran":"🖼️ تغيير الخلفية","🖼️ Fond ekran":"🖼️ الخلفية","🗑️ Efase":"🗑️ حذف","😊 Emoji":"😊 الرموز التعبيرية","🚪 Kite gwoup la":"🚪 مغادرة المجموعة"," (maksimòm 4 moun)…":" (4 أشخاص كحد أقصى)…"," (ou)":" (أنت)"," abòne":" متابِع"," abòne obligatwa)":" متابِع مطلوب)"," abòne pou live NEVIATALK":" متابِع لبث NEVIATALK المباشر"," abòne pou w fè live dirèkteman ":" متابِع للبث المباشر مباشرة "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" متابِع. في هذه الأثناء، يمكنك البث المباشر على YouTube/Facebook ومشاركة الرابط هنا."," ajoute nan gwoup la ✅":" أُضيف إلى المجموعة ✅"," ajoute nan kontak ou yo ✅":" أُضيف إلى جهات اتصالك ✅"," antre nan apèl gwoup la.":" انضم إلى المكالمة الجماعية."," antre nan live la 🔴":" انضم إلى البث المباشر 🔴"," ap ekri…":" يكتب الآن…"," ap envite w nan yon apèl gwoup ":" يدعوك إلى مكالمة جماعية "," ap fè live : ":" يبث مباشرة: "," chwazi / 10":" تم اختياره / 10"," disponib — peze bouton vèt la lè w pare.":" متاح — اضغط الزر الأخضر عندما تكون جاهزًا."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" متاح. يمكنك التحديث عندما تكون جاهزًا — سيستمر التطبيق في العمل بشكل طبيعي أثناء الانتظار."," espektatè":" مشاهد"," espektatè · maksimòm ":" مشاهد · كحد أقصى "," espektatè).":" مشاهد)."," estati · ":" حالة · "," kite apèl gwoup la.":" غادر المكالمة الجماعية."," kontak jwenn sou NEVIATALK.":" جهة اتصال وُجدت على NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" من جهات اتصال هاتفك لديهم حساب NEVIATALK بالفعل — "," kontak telefòn ou sou NEVIATALK.":" من جهات اتصال هاتفك على NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" محادثة مقفلة (على هذا الهاتف فقط)."," kounye a ! Vin gade : ":" الآن! تعال وشاهد: "," koupe.":" متوقف."," kòmanse suiv ou !":" بدأ بمتابعتك!"," la pa valab. Verifye l nan Anviwònman.":" غير صالح. تحقق منه في الإعدادات."," la.":"."," manm":" عضو"," manm chwazi":" عضو تم اختياره"," minit":" دقيقة مضت"," moun ap swiv":" أتابعهم"," moun ap swiv · ":" أتابعهم · "," moun l ap swiv":" يتابعهم"," moun wè estati sa a":" شخص شاهد هذه الحالة"," moun wè l":" شخص شاهده"," moun · maksimòm 4 moun":" شخص · 4 أشخاص كحد أقصى"," moun/gwoup ✅":" شخص/مجموعة ✅"," nan gwoup ":" في المجموعة "," nan gwoup la":" في المجموعة"," nan gwoup la ?":" في المجموعة؟"," nan yon gwoup":" في مجموعة"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" أولًا (الإعدادات ← 🔴 بث مباشر YouTube/Facebook)."," ou a pataje (":" تمت مشاركته ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" لا يمكنه الانضمام: المكالمة ممتلئة (4 أشخاص كحد أقصى)."," pa pase.":" لم تتم."," poko gen kont NEVIATALK ak nimewo sa a. ":" ليس لديه حساب NEVIATALK بهذا الرقم بعد. "," refize apèl gwoup la.":" رفض المكالمة الجماعية."," rele w. Peze ▶ pou w teste yon son.":" يتصل بك. اضغط ▶ لاختبار صوت."," retire nan gwoup la.":" أُزيل من المجموعة."," retire nan kontak ou yo.":" أُزيل من جهات اتصالك."," segonn.":" ثانية."," · Dènye modifikasyon : ":" · آخر تعديل: "," · ap tann lòt manm yo…":" · بانتظار الأعضاء الآخرين…"," » kreye ✅":"» تم إنشاؤه ✅"," » la ?":"»؟"," » la deverouye 🔓":"» تم فتح قفله 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» مقفل 🔒 لن يظهر في قائمة الدردشات."," » la ✅":"» ✅"," » la.":"»."," èdtan":" ساعة مضت"," — peze pou w gade":" — اضغط للمشاهدة","<br>Dènye vèsyon an : <strong>":"<br>أحدث إصدار: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>لديك أحدث إصدار ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 يوجد إصدار جديد! اضغط الزر الأخضر الكبير «التحديث الآن» عندما تكون جاهزًا.","Adrès la dwe kòmanse ak https://":"يجب أن يبدأ العنوان بـ https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"تم حفظ عنوان الخادم. سيعيد التطبيق التشغيل…","Aktive : mesaj yo ap efase apre 24 èdtan.":"مفعّل: ستُحذف الرسائل بعد 24 ساعة.","An liy":"متصل الآن","Anrejistre vwa w anvan.":"سجّل صوتك أولًا.","Anrejistreman an vid. Eseye ankò.":"التسجيل فارغ. حاول مجددًا.","Antre PIN 4 chif ou a.":"أدخل رمز PIN المكون من 4 أرقام.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"أدخل الرمز المكون من 6 أرقام هنا. إذا لم تستلمه بعد، ","Antre menm PIN lan ankò pou w konfime.":"أدخل رمز PIN نفسه مجددًا للتأكيد.","Ap anrejistre foto a…":"جارٍ حفظ الصورة…","Ap envite manm gwoup la… (maksimòm 4 moun)":"جارٍ دعوة أعضاء المجموعة… (4 أشخاص كحد أقصى)","Ap konekte ak live ":"جارٍ الاتصال بالبث المباشر ","Ap konekte…":"جارٍ الاتصال…","Ap konfime…":"جارٍ التأكيد…","Ap kreye chèn nan…":"جارٍ إنشاء القناة…","Ap kreye gwoup la…":"جارٍ إنشاء المجموعة…","Ap kòmanse live la…":"جارٍ بدء البث المباشر…","Ap pibliye…":"جارٍ النشر…","Ap transfere…":"جارٍ إعادة التوجيه…","Ap verifye…":"جارٍ التحقق…","Ap voye kòd la…":"جارٍ إرسال الرمز…","Apèl gwoup la anile.":"أُلغيت المكالمة الجماعية.","Apèl gwoup la plen (maksimòm 4 moun).":"المكالمة الجماعية ممتلئة (4 أشخاص كحد أقصى).","Apèl gwoup videyo (maksimòm 4 moun)":"مكالمة فيديو جماعية (4 أشخاص كحد أقصى)","Apèl gwoup vwa (maksimòm 4 moun)":"مكالمة صوتية جماعية (4 أشخاص كحد أقصى)","Apèl la anile.":"أُلغيت المكالمة.","Apèl la fini.":"انتهت المكالمة.","Apèl la koupe.":"انقطعت المكالمة.","Apèl videyo ak ":"مكالمة فيديو مع ","Apèl videyo ap antre…":"مكالمة فيديو واردة…","Apèl vwa ak ":"مكالمة صوتية مع ","Apèl vwa ap antre…":"مكالمة صوتية واردة…","Ble fonse":"أزرق داكن","Byenveni sou NEVIATALK, ":"مرحبًا بك في NEVIATALK، ","Chwazi omwen yon manm pou gwoup la.":"اختر عضوًا واحدًا على الأقل للمجموعة.","Chwazi omwen yon moun oswa yon gwoup.":"اختر شخصًا واحدًا أو مجموعة واحدة على الأقل.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"اختر رمز PIN من 4 أرقام. يُحفظ على هذا الهاتف فقط.","Chwazi yon fichye audio (mp3, ogg, wav…).":"اختر ملفًا صوتيًا (mp3، ogg، wav…).","Chwazi yon fichye videyo nan galri a.":"اختر ملف فيديو من المعرض.","Chwazi yon foto (imaj) nan galri a.":"اختر صورة من المعرض.","Chwazi yon foto (imaj) pou foto profil la.":"اختر صورة لصورة الملف الشخصي.","Chwazi yon foto (imaj).":"اختر صورة.","Chwazi yon foto anvan.":"اختر صورة أولًا.","Chwazi yon foto, yon videyo oswa yon audio.":"اختر صورة أو فيديو أو صوتًا.","Chwazi yon videyo anvan.":"اختر فيديو أولًا.","Chèn NEVIATALK":"قناة NEVIATALK","Chèn « ":"القناة «","Dans":"رقص","De PIN yo pa menm. Rekòmanse.":"رمزَا PIN غير متطابقين. ابدأ من جديد.","Deverouye ":"فتح قفل ","Deverouye gwoup sa a":"فتح قفل هذه المجموعة","Deverouye konvèsasyon sa a":"فتح قفل هذه المحادثة","Deverouye pou sesyon sa a — peze pou w wè yo":"تم فتح القفل لهذه الجلسة — اضغط لرؤيتها","Dezaktive : mesaj yo ap rete.":"معطّل: ستبقى الرسائل.","Dokiman":"مستند","Dènye fwa li te la : ":"آخر ظهور: ","Dènye fwa li te la : —":"آخر ظهور: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"اكتب بريدك الإلكتروني — سيصل رمز التأكيد إلى هناك.","Ekri non chèn nan anvan.":"اكتب اسم القناة أولًا.","Ekri non gwoup la anvan.":"اكتب اسم المجموعة أولًا.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"اكتب اسم الشخص ورقم هاتف صالحًا.","Ekri non ou ak nimewo telefòn ou.":"اكتب اسمك ورقم هاتفك.","Ekri yon tèks pou estati a anvan.":"اكتب نصًا للحالة أولًا.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"البريد الإلكتروني غير صالح. تحقق منه وحاول مجددًا (مثال: name@example.com).","Emoji ":"الرمز التعبيري ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"ثبّت NEVIATALK لنتحدث في الوقت الفعلي: ","Envite yo enstale app la !":"ادعُهم لتثبيت التطبيق!","Erè sèvè (":"خطأ في الخادم (","Estati a efase.":"تم حذف الحالة.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"الحالة الصوتية طويلة جدًا (الحد ~2 ميغابايت). سجّل واحدة أقصر.","Estati mwen":"حالتي","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"تم نشر حالتك ✅ ستختفي بعد 24 ساعة.","Fichye a twò gwo (limit 8 Mo).":"الملف كبير جدًا (الحد 8 ميغابايت).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"الملف الصوتي كبير جدًا (الحد 1 ميغابايت). اختر صوتًا أقصر.","Fichye pa w — sere sou telefòn sa a sèlman":"ملفك — محفوظ على هذا الهاتف فقط","Fond ekran (tout konvèsasyon) : ":"الخلفية (جميع المحادثات): ","Fond ekran an chanje 🖼️":"تم تغيير الخلفية 🖼️","Fond la retire.":"تمت إزالة الخلفية.","Fond sa a pou konvèsasyon sa a sèlman.":"هذه الخلفية لهذه المحادثة فقط.","Fond sa a pou tout konvèsasyon yo.":"هذه الخلفية لجميع المحادثات.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"الصورة كبيرة جدًا لاستخدامها خلفية. اختر صورة أصغر.","Foto chèn nan chanje ✅":"تم تغيير صورة القناة ✅","Foto chèn nan retire.":"تمت إزالة صورة القناة.","Foto estati a":"صورة الحالة","Foto gwoup la chanje ✅":"تم تغيير صورة المجموعة ✅","Foto gwoup la retire.":"تمت إزالة صورة المجموعة.","Foto profil la retire.":"تمت إزالة صورة الملف الشخصي.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"تم تغيير صورة ملفك الشخصي ✅ سيراها جميع جهات اتصالك.","Foto sa a pa ka li. Chwazi yon lòt foto.":"لا يمكن قراءة هذه الصورة. اختر صورة أخرى.","Gade":"مشاهدة","Gwoup":"مجموعة","Gwoup « ":"المجموعة «","Itilizatè NEVIATALK":"مستخدم NEVIATALK","Kamera a koupe.":"الكاميرا متوقفة.","Kamera a louvri.":"الكاميرا تعمل.","Kamera/mikwo a pa disponib.":"الكاميرا/الميكروفون غير متاح.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"الكاميرا/الميكروفون غير متاح. امنح التطبيق الأذونات للبث المباشر.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"الكاميرا/الميكروفون غير متاح. امنح التطبيق الأذونات.","Kite live la":"مغادرة البث المباشر","Klasik":"كلاسيكية","Klasik (pa defo)":"كلاسيكية (افتراضية)","Klòch":"جرس","Koneksyon ak ":"الاتصال بـ ","Konekte":"متصل","Konekte anvan pou w chanje foto profil ou.":"سجّل الدخول أولًا لتغيير صورة ملفك الشخصي.","Konekte anvan.":"سجّل الدخول أولًا.","Kontak mwen yo":"جهات اتصالي","Kontak telefòn mwen":"جهات اتصال هاتفي","Konvèsasyon verouye (":"المحادثات المقفلة (","Konvèsasyon « ":"المحادثة «","Kopye":"نسخ","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"استمع إلى التسجيل، ثم اضغط «نشر الحالة» إذا كان جيدًا.","Kòd konfimasyon an voye.":"تم إرسال رمز التأكيد.","Kòd la dwe gen 6 chif.":"يجب أن يتكون الرمز من 6 أرقام.","Kòd la voye nan email ou a 📧":"أُرسل الرمز إلى بريدك الإلكتروني 📧","Live ":"مباشر ","Live la fini.":"انتهى البث المباشر.","Live la plen (maksimòm ":"البث المباشر ممتلئ (كحد أقصى ","Live mwen":"بثي المباشر","Live mwen sou ":"بثي المباشر على ","Lyen ":"الرابط ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"رابط Facebook غير صالح (مثال: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"رابط YouTube غير صالح (مثال: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"تم نسخ الرابط — الصقه في رسالة لإرساله.","Lyen live yo anrejistre ✅":"تم حفظ روابط البث المباشر ✅","Lyen telechajman an : ":"رابط التنزيل: ","Melodi dous":"لحن هادئ","Mesaj la efase.":"تم حذف الرسالة.","Mesaj la transfere bay ":"أُعيد توجيه الرسالة إلى ","Mesaj vokal la twò long.":"الرسالة الصوتية طويلة جدًا.","Mete lyen live ":"تعيين رابط البث المباشر ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"عيّن رمز PIN من 4 أرقام أولًا لتتمكن من قفل المحادثات.","Mikwo a koupe.":"الميكروفون مكتوم.","Mikwo a louvri.":"الميكروفون يعمل.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"الميكروفون غير متاح. امنح التطبيق إذن الميكروفون في إعدادات هاتفك، ثم حاول مجددًا.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"الميكروفون غير متاح. امنح التطبيق إذن الميكروفون.","Nou voye kòd la nan email ou a (":"أرسلنا الرمز إلى بريدك الإلكتروني (","Nouvo mesaj de ":"رسالة جديدة من ","Nouvo mesaj 🔒":"رسالة جديدة 🔒","Nouvo vèsyon ":"إصدار جديد ","Nwit":"ليل","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"لا يملك أي من جهات اتصال هاتفك حساب NEVIATALK بعد. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"أنت في بث مباشر 🔴 سيتلقى متابِعوك الإعلان.","Ou ap suiv ":"أنت تتابع ","Ou ap suiv chèn « ":"أنت تتابع القناة «","Ou bezwen ":"تحتاج إلى ","Ou bezwen 1000 abòne pou live NEVIATALK.":"تحتاج إلى 1000 متابِع لبث NEVIATALK المباشر.","Ou deja nan yon apèl oswa yon live.":"أنت بالفعل في مكالمة أو بث مباشر.","Ou dekonekte.":"تم تسجيل خروجك.","Ou gen dènye vèsyon an (":"لديك أحدث إصدار (","Ou ka transfere bay 10 moun maksimòm":"يمكنك إعادة التوجيه إلى 10 أشخاص كحد أقصى","Ou kite apèl gwoup la.":"غادرت المكالمة الجماعية.","Ou kite gwoup la.":"غادرت المجموعة.","Ou kite live la.":"غادرت البث المباشر.","Ou pa nan gwoup sa a ankò.":"لم تعد في هذه المجموعة.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"لم تستخدم NEVIATALK منذ 30 يومًا. سجّل مجددًا للمتابعة.","Ou poko konekte.":"لم تسجّل الدخول بعد.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"لم تعيّن رمز PIN بعد. اذهب إلى الإعدادات ← 🔒 قفل المحادثات.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"رفضت إذن جهات الاتصال. للمزامنة، امنح NEVIATALK ","Ou sispann suiv ":"ألغيت متابعة ","Ou sispann suiv chèn « ":"ألغيت متابعة القناة «","Ou sèten ou vle efase mesaj sa a ?":"هل أنت متأكد أنك تريد حذف هذه الرسالة؟","Ou sèten ou vle efase piblikasyon sa a ?":"هل أنت متأكد أنك تريد حذف هذا المنشور؟","Ou sèten ou vle kite gwoup « ":"هل أنت متأكد أنك تريد مغادرة المجموعة «","Ouvri":"فتح","PIN aktif · ":"رمز PIN مفعّل · ","PIN lan chanje 🔒":"تم تغيير رمز PIN 🔒","PIN lan mete 🔒":"تم تعيين رمز PIN 🔒","PIN lan pa bon. Eseye ankò (":"رمز PIN خاطئ. حاول مجددًا (","PIN lan pa bon. Rete tann ":"رمز PIN خاطئ. انتظر ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"تمت إزالة رمز PIN. لم تعد المحادثات مقفلة.","Pa gen diskisyon ki koresponn ak rechèch la.":"لا توجد دردشات تطابق البحث.","Pa gen lòt manm nan gwoup la pou w rele.":"لا يوجد أعضاء آخرون في المجموعة للاتصال بهم.","Pa ka jwenn sèvè a (":"تعذر الوصول إلى الخادم (","Pa ka kopye tèks la.":"تعذر نسخ النص.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"تعذر مشاركة البث المباشر الآن. تحقق من اتصالك.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"تعذر حفظ نغمة الرنين على الهاتف (المساحة ممتلئة؟).","Pa ka verifye abòne w yo kounye a.":"تعذر التحقق من متابِعيك الآن.","Pa ka verifye aktyalizasyon an : ":"تعذر التحقق من وجود تحديث: ","Pa w":"الخاص بك","Patisipan : ":"المشاركون: ","Peze epi antre PIN ou pou w wè yo":"اضغط وأدخل رمز PIN لرؤيتها","Piblikasyon an efase.":"تم حذف المنشور.","Piblikasyon an parèt nan chèn nan ✅":"يظهر المنشور في القناة ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"لا تتابع أحدًا بعد. افتح ملف جهة اتصال واضغط «متابعة».","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"لا يوجد متابِعون بعد. شارك NEVIATALK مع أصدقائك ليتابعوك!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"لا توجد دردشات بعد. اضغط الزر الأخضر في الأسفل على اليمين لبدء ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"لا يوجد أشخاص مسجلون آخرون بعد. ادعُ أصدقاءك لتثبيت NEVIATALK و ","Pwason":"سمكة","Retire ":"إزالة ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"إزالة رمز PIN؟ سيتم فتح قفل جميع المحادثات المقفلة.","Retire chwa a (retounen sou Klasik)":"إزالة الاختيار (العودة إلى كلاسيكية)","Retire kontak la":"إزالة جهة الاتصال","Retire sonri espesyal la (retounen sou pa defo a)":"إزالة نغمة الرنين الخاصة (العودة إلى الافتراضية)","Ritm":"إيقاع","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"هذا رقمك أنت — لا تحتاج إلى إضافة نفسك.","Sesyon w ekspire. Enskri ankò pou kontinye.":"انتهت جلستك. سجّل مجددًا للمتابعة.","Sinkronizasyon an pa mache : ":"المزامنة لا تعمل: ","Sinkronizasyon fini : ":"انتهت المزامنة: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"انتهت المزامنة: لا توجد أي من جهات اتصالك على NEVIATALK بعد.","Sinkronizasyon kontak la dezaktive.":"تم إيقاف مزامنة جهات الاتصال.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"تعمل مزامنة جهات الاتصال في تطبيق Android فقط، ","Sispann suiv":"إلغاء المتابعة","Sispann tès la":"إيقاف الاختبار","Solèy kouche":"غروب الشمس","Solèy leve":"شروق الشمس","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"الصوت جاهز — اضغط «حفظ نغمة الرنين». يُحفظ على هذا الهاتف فقط.","Son entegre NEVIATALK":"صوت NEVIATALK مدمج","Son pa m":"الصوت الخاص بي","Son sa a ap sone lè ":"سيرن هذا الصوت عندما ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"سيرن هذا الصوت لجميع المكالمات دون نغمة رنين خاصة. اضغط ▶ لاختبار صوت.","Sonri a anrejistre : ":"تم حفظ نغمة الرنين: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"تمت إزالة نغمة الرنين الخاصة — ستستخدم مكالمات جهة الاتصال هذه نغمة الرنين الافتراضية.","Sonri pa defo : ":"نغمة الرنين الافتراضية: ","Sonri pa defo a retounen sou Klasik.":"عادت نغمة الرنين الافتراضية إلى كلاسيكية.","Suiv an retou":"المتابعة بالمقابل","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"تحقق من بريدك الوارد (والبريد المزعج)، ثم أدخل الرمز المكون من 6 أرقام هنا:","Telechajman an kòmanse ⬇️ ":"بدأ التنزيل ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"سيبدأ تنزيل الإصدار الجديد…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"لا توجد مساحة كافية في الهاتف لحفظ هذا الصوت. اختر صوتًا أصغر.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"هذا الهاتف/المتصفح لا يدعم رمز PIN الآمن.","Teste ":"اختبار ","Ti pwen":"نقاط","Tout itilizatè NEVIATALK":"جميع مستخدمي NEVIATALK","Transfere bay ":"إعادة التوجيه إلى ","Transfè a pa mache. Eseye ankò.":"لم تنجح إعادة التوجيه. حاول مجددًا.","Twòp PIN ki pa bon. Rete tann ":"عدد كبير جدًا من رموز PIN الخاطئة. انتظر ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"تحقق من اتصالك بالإنترنت وعنوان الخادم في الإعدادات.","Verifye koneksyon w epi peze ↻ anlè a.":"تحقق من اتصالك واضغط ↻ في الأعلى.","Videyo a pa ka li. Chwazi yon lòt videyo.":"لا يمكن قراءة الفيديو. اختر فيديو آخر.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"الفيديو كبير جدًا (الحد ~8 ميغابايت). اختر فيديو أقصر.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"أرسل إليهم رابط التنزيل ليتمكنوا من تثبيت التطبيق والتسجيل: ","Vyolèt":"بنفسجي","Vèsyon ou genyen an : <strong>":"إصدارك: <strong>","Vèt fonse":"أخضر داكن","Wouj fonse":"أحمر داكن","Wè profil ":"عرض ملف ","Yon moun":"شخص ما","Yè":"أمس","anons live":"إعلان بث مباشر","ap ekri…":"يكتب الآن…","chèn ou a":"قناتك","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"التسجيل برقم هاتفهم — سيظهرون هنا تلقائيًا.","estati w":"حالتك","foto pa w":"صورتك","gen ":"","jodi a ":"اليوم ","kounye a":"الآن","mande administratè a ba w kòd la.":"اطلب الرمز من المسؤول.","pa defo":"الافتراضي","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"ليس في المتصفح. ثبّت ملف NEVIATALK APK لاستخدامه.","pèmisyon li kontak telefòn ou yo lè l mande w.":"إذن قراءة جهات اتصال هاتفك عندما يطلب منك ذلك.","pèsonalize":"مخصص","solèy":"شمس","sou NEVIATALK. Ou manke ":" على NEVIATALK. ينقصك ","yo nan seksyon « Kontak telefòn mwen » an.":" في قسم «جهات اتصال هاتفي».","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"رسالة جديدة، أو ادعُ أصدقاءك لتثبيت NEVIATALK.","⏹️ Sispann anrejistreman an":"⏹️ إيقاف التسجيل","⚽ Aktivite":"⚽ الأنشطة","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ يمكنك البث المباشر على NEVIATALK! اكتب عنوانًا واضغط «بدء البث المباشر».","✏️ Tèks":"✏️ نص","❤️ Senbòl":"❤️ الرموز","➡️ Moun l ap swiv":"➡️ أتابعهم","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ التحديث الآن (الإصدار ","🆕 Nouvo vèsyon ":"🆕 إصدار جديد ","🍔 Manje":"🍔 الطعام","🎤 Audio":"🎤 الصوت","🎤 Vwa":"🎤 الصوت","🎬 Videyo":"🎬 الفيديو","🐶 Bèt/Nati":"🐶 الحيوانات/الطبيعة","👋 Moun":"👋 الأشخاص","👥 Abòne":"👥 المتابِعون","👥 Gwoup · ":"👥 مجموعة · ","💡 Objè":"💡 الأشياء","📄 Dokiman":"📄 مستند","📷 Foto":"📷 صورة","🔒 Chanje PIN":"🔒 تغيير رمز PIN","🔒 Retire PIN":"🔒 إزالة رمز PIN","🔓 Deverouye konvèsasyon":"🔓 فتح قفل المحادثة","🔔 Sonri ":"🔔 نغمة الرنين ","🔔 Sonri pa defo":"🔔 نغمة الرنين الافتراضية","🔴 An dirèk — ":"🔴 مباشر — ","🔴 Kòmanse live (":"🔴 بدء البث المباشر (","🔴 Mwen an live sou ":"🔴 أنا في بث مباشر على ","😀 Figi":"😀 الوجوه","🚗 Vwayaj":"🚗 السفر","30 jou":"30 يومًا","Admin":"مسؤول","Facebook":"Facebook","Live":"مباشر","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 اللغة","Lang app la":"لغة التطبيق","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"اختر اللغة التي تريد أن يتحدث بها التطبيق. يُطبق التغيير فورًا، دون إعادة تشغيل التطبيق.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK الإصدار 1.7.2 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.7.2: إعداد اللغة (Kreyòl Ayisyen، Français، English) في الإعدادات. قبل ذلك: عرض الأسماء فقط، نغمة رنين لكل جهة اتصال، مكالمات جماعية، محادثات مقفلة، متابِعون وبث مباشر.",") ✅ Kòmanse live la nan app ":") ✅ ابدأ البث المباشر في تطبيق ","Telechaje dokiman an":"تنزيل المستند","Telechaje foto a":"تنزيل الصورة","Telechaje vwa a":"تنزيل الصوت","Efase piblikasyon an":"حذف المنشور","🔒 Gwoup verouye":"🔒 مجموعة مقفلة","Li":"تمت القراءة","Rive":"تم التسليم","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK الإصدار 1.8.0 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.8.0: حظر جهات الاتصال والقائمة السوداء، خصوصية الحالة، إعادة المشاركة والإشارات في الحالات، تحرير الرسائل لمدة 15 دقيقة، خط النص ولون التطبيق. قبل ذلك: شعار NEVIATALK، إعدادات اللغة، عرض الأسماء فقط، نغمة رنين لكل جهة اتصال، مكالمات جماعية، محادثات مقفلة، متابِعون وبث مباشر.","🚫 Bloke kontak la":"🚫 حظر جهة الاتصال","✅ Debloke kontak la":"✅ إلغاء حظر جهة الاتصال","🚫 Lis nwa":"🚫 القائمة السوداء","Debloke":"إلغاء الحظر","🚫 Mesaj kache":"🚫 رسالة مخفية","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"لا يمكن للأشخاص الذين تحظرهم مراسلتك أو الاتصال بك بعد الآن، ولا يظهرون في جهات اتصالك أو دردشاتك.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"في المجموعات، تُخفى رسائل الأشخاص الذين حظرتهم على شاشتك فقط؛ وسيستمر الأعضاء الآخرون في رؤيتها.","Poko gen moun ou bloke.":"لم تحظر أي شخص بعد.","Wè epi debloke moun ou te bloke yo.":"عرض الأشخاص الذين حظرتهم وإلغاء حظرهم."," moun bloke":" شخص محظور","Bloke ":"حظر "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"؟ لن يتمكن هذا الشخص من مراسلتك أو الاتصال بك بعد الآن، ولن يظهر في جهات اتصالك أو دردشاتك. في المجموعات، ستُخفى رسائله على شاشتك. يمكنك إلغاء حظره في أي وقت في الإعدادات ← 🚫 القائمة السوداء.","Debloke ":"إلغاء حظر "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"؟ سيتمكن هذا الشخص من مراسلتك والاتصال بك مجددًا.","Ou bloke ":"لقد حظرت ","Ou debloke ":"لقد ألغيت حظر ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". ألغِ حظره في الإعدادات ← 🚫 القائمة السوداء للتحدث معه مجددًا.","👁 Vi prive estati":"👁 خصوصية الحالة","👁 Vi prive estati : ":"👁 خصوصية الحالة: ","👁 Odyans : ":"👁 الجمهور: ","Chwazi odyans estati a":"اختيار جمهور الحالة","Tout moun":"الجميع","Eksepte...":"باستثناء...","Sèlman...":"فقط...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"يمكن لجميع من لديهم NEVIATALK رؤية حالاتك.","Sèlman kontak ou yo ka wè estati w yo.":"يمكن لجهات اتصالك فقط رؤية حالاتك.","Tout moun eksepte moun ou chwazi yo.":"الجميع باستثناء الأشخاص الذين تختارهم.","Sèlman moun ou chwazi yo ka wè estati w yo.":"يمكن للأشخاص الذين تختارهم فقط رؤية حالاتك.","Chwazi ki moun ki ka wè estati w yo.":"اختر من يمكنه رؤية حالاتك.","Eksepte ":"باستثناء ","Sèlman ":"فقط "," kontak":" جهة اتصال","Eksepte moun sa yo":"باستثناء هؤلاء الأشخاص","Sèlman moun sa yo":"هؤلاء الأشخاص فقط","Moun ou chwazi yo pa ap wè estati w yo.":"لن يرى الأشخاص الذين تختارهم حالاتك.","Sèlman moun ou chwazi yo ap wè estati w yo.":"سيرى الأشخاص الذين تختارهم فقط حالاتك.","Chwazi omwen yon kontak pou « Sèlman... ».":"اختر جهة اتصال واحدة على الأقل لـ «فقط...».","Vi prive estati a anrejistre ✅":"تم حفظ خصوصية الحالة ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"انشر حالة نص أو صورة أو صوت أو فيديو (الصورة والفيديو من المعرض). اختر من يمكنه رؤيتها بزر الخصوصية، وستختفي تلقائيًا بعد 24 ساعة.","@ Mansyone":"@ إشارة","Mansyone nan estati a":"الإشارة في الحالة","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"اختر جهات الاتصال والمجموعات التي تريد الإشارة إليها. سيتلقون إشعارًا.","Retire mansyon an":"إزالة الإشارة"," mansyone w nan estati li 📣":" أشار إليك في حالته 📣"," mansyone gwoup ":" أشار إلى المجموعة "," nan estati li 📣":" في حالته 📣","Gwoup sa a pa disponib.":"هذه المجموعة غير متاحة.","↪️ Repataje":"↪️ إعادة مشاركة","↪️ Repataje depi":"↪️ أُعيدت مشاركته من","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"تمت إعادة مشاركة الحالة ✅ تظهر الآن في حالاتك.","Ap repataje…":"جارٍ إعادة المشاركة…","✏️ Modifye":"✏️ تحرير","✏️ Modifye mesaj la":"✏️ تحرير الرسالة","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"يمكنك تحرير رسالة لمدة 15 دقيقة بعد إرسالها.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"انتهت الدقائق الـ15: لا يمكنك تحرير هذه الرسالة بعد الآن.","Anrejistre":"حفظ","Ap anrejistre…":"جارٍ الحفظ…","Mesaj la pa ka vid.":"لا يمكن أن تكون الرسالة فارغة.","Mesaj la modifye ✅":"تم تحرير الرسالة ✅","modifye":"تم تحريرها","🔤 Polis":"🔤 الخط","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"اختر خطك وحجم النص المفضل لديك. ينطبق على التطبيق بأكمله.","Defò":"الافتراضي","Serif":"Serif","Monospace":"Monospace","Awondi":"مستدير","Elegan":"أنيق","Gwosè tèks":"حجم النص","Gwosè tèks : Ti":"حجم النص: صغير","Gwosè tèks : Nòmal":"حجم النص: عادي","Gwosè tèks : Gwo":"حجم النص: كبير","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"مرحبًا! هذا مثال على نص NEVIATALK.","🎨 Koulè app la":"🎨 لون التطبيق","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"يعتمد لون لوحة مفاتيح الهاتف نفسها على إعدادات هاتفك؛ هنا تغيّر لون NEVIATALK، بما في ذلك الشريط الذي تكتب فيه الرسائل.","Mov":"بنفسجي","Vèt":"أخضر","Ble":"أزرق","Woz":"وردي","Oranj":"برتقالي","Wouj":"أحمر","Fini":"تم"," chwazi":" تم اختياره","Peyi ou":"بلدك","Peyi moun nan":"بلد الشخص","Kòd peyi a":"رمز البلد","Egzanp : +351":"مثال: +351","Egzanp : 3456 7890":"مثال: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"يمكنك التسجيل من أي بلد برقمك وبريدك الإلكتروني. اختر بلدك، ثم أدخل رقمك دون رمز البلد. إذا أدخلت الرقم الكامل مع + بالفعل، فسنحترم ذلك.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"يمكنك إضافة شخص من أي بلد برقمه. اختر بلد الشخص، ثم أدخل رقمه دون رمز البلد. إذا أدخلت الرقم الكامل مع + بالفعل، فسنحترم ذلك.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"أدخل رقم هاتف صالحًا للبلد الذي اخترته.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"أدخل رمز البلد (مثال: +351) ورقم هاتف صالحًا.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"أدخل اسم الشخص ورقم هاتف صالحًا للبلد الذي اخترته.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"أدخل رمز البلد (مثال: +351) ورقم الشخص.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK الإصدار 1.8.1 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.8.1: التسجيل الدولي مع محدد البلد، حتى يتمكن الأشخاص في كل بلد من استخدام رقمهم وبريدهم الإلكتروني. قبل ذلك: حظر جهات الاتصال والقائمة السوداء، خصوصية الحالة، إعادة المشاركة والإشارات في الحالات، تحرير الرسائل لمدة 15 دقيقة، خط النص، لون التطبيق، شعار NEVIATALK، إعدادات اللغة، عرض أسماء الأشخاص فقط، نغمة رنين لكل جهة اتصال، مكالمات جماعية، محادثات مقفلة، متابِعون وبث مباشر.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK الإصدار 1.9.0 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.9.0: 13 لغة — Kreyòl Ayisyen (الافتراضية)، Français، English، Español، Português، Deutsch، Italiano، Nederlands، العربية، 中文، 日本語، 한국어، Русский — يمكن لكل شخص تعيين التطبيق بلغة منطقته. قبل ذلك: التسجيل الدولي مع محدد البلد، حظر جهات الاتصال والقائمة السوداء، خصوصية الحالة، إعادة المشاركة والإشارات في الحالات، تحرير الرسائل لمدة 15 دقيقة، خط النص، لون التطبيق، شعار NEVIATALK، عرض أسماء الأشخاص فقط، نغمة رنين لكل جهة اتصال، مكالمات جماعية، محادثات مقفلة، متابِعون وبث مباشر."};
I18N_DICT.zh = {"0 chwazi / 10":"已选 0 / 10","0 manm chwazi":"已选 0 位成员","Abòne":"粉丝","Adrès sèvè NEVIATALK la":"NEVIATALK 服务器地址","Ajoute estati":"添加动态","Ajoute kontak":"添加联系人","Ajoute kontak la":"添加联系人","Aktalizasyon":"更新","Anile":"取消","Anrejistre adrès la":"保存地址","Anrejistre lyen yo":"保存链接","Anrejistre sonri a":"保存铃声","Anviwònman":"设置","Ap chaje estati yo…":"正在加载动态…","Ap chaje…":"加载中…","Ap sone…":"正在响铃…","Ap verifye abòne w yo…":"正在查看你的粉丝…","Apre ›":"下一步 ›","Apèl":"通话","Apèl ap antre…":"来电…","Apèl gwoup":"群组通话","Apèl gwoup ap antre…":"群组来电…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"与群成员进行会议通话 — 最多 4 人。","Apèl videyo":"视频通话","Apèl vwa":"语音通话","Audio":"音频","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"只有管理员给了你其他地址时才更改此地址。保存后，应用将重新启动。","Chanje nimewo a":"更改号码","Chwazi jiska 10 moun oswa gwoup.":"最多选择 10 人或群组。","Chèn li yo":"对方的频道","Dekonekte":"退出登录","Dekouvri epi swiv chèn yo":"发现并关注频道","Deskripsyon":"简介","Di sa chèn nan ye…":"介绍一下这个频道…","Diskisyon":"聊天","Efase":"删除","Efase estati a":"删除动态","Efase tout bagay apre 24 èdtan":"24 小时后删除所有内容","Egzanp : +509 3456 7890":"例如：+509 3456 7890","Egzanp : Fanmi an":"例如：家人","Egzanp : Marie":"例如：Marie","Egzanp : Nouvèl NEVIATALK":"例如：NEVIATALK 新闻","Egzanp : Pale sou fanmi an":"例如：聊聊家人","Egzanp : RICKS":"例如：RICKS","Egzanp : non@egzanp.com":"例如：name@example.com","Ekri estati ou a isit la…":"在这里写下你的动态…","Ekri yon mesaj…":"输入消息…","Ekri yon piblikasyon…":"写一条帖子…","Email ou":"你的邮箱","Emoji":"表情","Enfòmasyon gwoup":"群组信息","Estati":"动态","Estati foto":"照片动态","Fini live la":"结束直播","Fond ekran":"壁纸","Fond ekran : pa defo":"壁纸：默认","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"此壁纸适用于所有对话。你可以在对话内的 ⋮ 菜单中为单个对话设置专属壁纸。","Foto":"照片","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"照片来自你的手机相册。发布前请先查看。","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"你的头像会显示在联系人、对话和动态中你的名字旁边。你可以随时更换。","Fèmen":"关闭","Fèmen emoji yo":"关闭表情","Kite apèl la":"离开通话","Kite gwoup la":"退出群组","Konfidansyalite":"隐私","Konfime epi kreye kont mwen":"确认并创建我的账号","Konsènan":"关于","Kont mwen an":"我的账号","Kontak":"联系人","Koupe kamera a":"关闭摄像头","Koupe mikwo a":"静音麦克风","Kreye chèn nan":"创建频道","Kreye gwoup la":"创建群组","Kòd konfimasyon":"验证码","Kòd konfimasyon an ap rive nan email ou a.":"验证码将发送到你的邮箱。","L ap swiv":"正在关注","Live NEVIATALK ak live moun w ap swiv yo":"NEVIATALK 直播和你关注的人的直播","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"NEVIATALK 直播直接从你的手机播出（最多 10 名观众）。如果想让更多人观看，请在 YouTube/Facebook 上直播，并在这里分享链接。","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"YouTube/Facebook 直播在 YouTube 或 Facebook 应用中进行。NEVIATALK 用于宣布直播并与粉丝分享链接（在你的频道和动态中）。","Live k ap fèt kounye a":"正在进行的直播","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"直播在 YouTube 或 Facebook 应用中进行；NEVIATALK 用于宣布直播并与粉丝分享链接。","Live pa m (NEVIATALK)":"我的直播（NEVIATALK）","Lyen live Facebook mwen":"我的 Facebook 直播链接","Lyen live YouTube mwen":"我的 YouTube 直播链接","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"开启后，应用会在你的手机联系人中查找已经拥有 NEVIATALK 账号的人，他们会以你保存的名字出现在联系人列表中。","Maksimòm 4 moun":"最多 4 人","Manm yo":"成员","Meni":"菜单","Meni konvèsasyon":"对话菜单","Mesaj":"消息","Mesaj vokal":"语音消息","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"消息会在 24 小时后自动从服务器删除。","Moun ki gen NEVIATALK":"NEVIATALK 上的用户","Moun sa a poko gen chèn.":"此人还没有频道。","Navigasyon prensipal":"主导航","Nimewo telefòn li":"对方的电话号码","Nimewo telefòn ou":"你的电话号码","Non chèn nan":"频道名称","Non gwoup la":"群组名称","Non moun nan":"联系人姓名","Non ou":"你的名字","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"我们已向你的邮箱发送了一个 6 位验证码。请在这里输入：","Nouvo chèn":"新频道","Nouvo mesaj":"新消息","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"你也可以为每个联系人设置专属铃声：打开对话，点击 ⋮，然后选择“🔔 此联系人的铃声”。","Ou poko mete PIN.":"你还没有设置 PIN。","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"PIN 和已锁定对话列表仅保存在这台手机上。已锁定的对话不会出现在聊天列表中；需要 PIN 才能查看。","Pa gen anyen ki koresponn ak rechèch la.":"没有与搜索匹配的结果。","Pa gen kontak ki koresponn ak rechèch la.":"没有与搜索匹配的联系人。","Pa gen konvèsasyon verouye.":"没有已锁定的对话。","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"你关注的人目前没有正在进行的直播。","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"与使用同一应用的人聊天：文字、语音、图片、文件、视频通话。","Paramèt sèvè a":"服务器设置","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"点击按钮录制你的声音。发布前可以先试听。","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"准备好后点击绿色按钮，下载文件，然后安装。你的账号和消息都会保留。","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"长按文字选择你想要的部分，然后复制。","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"点击“检查更新”，看看是否有新版本。","Pibliye":"发布","Pibliye estati a":"发布动态","Pibliye foto, videyo oswa audio":"发布照片、视频或音频","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"发布文字、照片、音频或视频动态（照片和视频来自相册）。所有 NEVIATALK 用户都能看到，它会在 24 小时后自动消失。","Poko gen chèn. Kreye premye chèn nan !":"还没有频道。创建第一个频道吧！","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"还没有频道。点击上方的 ➕ 创建第一个频道！","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"还没有聊天。点击右下角的绿色按钮开始新消息，或邀请朋友安装 NEVIATALK。","Poko gen estati. Pibliye premye estati pa w la !":"还没有动态。发布你的第一条动态吧！","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"还没有可以通话的联系人。当其他人在 NEVIATALK 注册后，他们会出现在这里，并带有通话按钮。","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"还没有其他注册用户。邀请朋友安装 NEVIATALK 并用电话号码注册 — 他们会自动出现在这里。","Poko gen moun ki wè estati sa a.":"还没有人看过这条动态。","Poko gen piblikasyon nan chèn sa a.":"这个频道还没有帖子。","Profil":"个人资料","Profil mwen":"我的个人资料","Rafrechi":"刷新","Rakwoché":"挂断","Refize":"拒绝","Rele yon kontak an vwa oswa videyo":"通过语音或视频给联系人打电话","Reponn":"接听","Retire PIN lan":"移除 PIN","Retire fond la":"移除壁纸","Retire foto a":"移除照片","Retire sonri espesyal la":"移除专属铃声","Retounen":"返回","Sa w vle di a":"你想说的话","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"只有频道主可以在这里发布。你可以阅读帖子。","Sinkronize kontak telefòn mwen":"同步我的手机联系人","Son an lè w ap rele epi lè yon apèl ap antre.":"你拨打电话和来电时的声音。","Son apèl":"通话声音","Son pèsonèl la sere sou telefòn sa a sèlman.":"个人声音仅保存在这台手机上。","Soneri apèl":"来电铃声","Sonri pa defo : Klasik":"默认铃声：经典","Suiv":"关注","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"关注频道以接收帖子，或创建你自己的频道。","Sèvè a":"服务器","Telechaje":"下载","Telechaje estati a":"下载动态","Teste son an":"试听声音","Tit live la":"直播标题","Tout kontak ou yo deja nan gwoup la.":"你的所有联系人已经在群组中了。","Transfere":"转发","Tèks":"文字","Verifye aktyalizasyon":"检查更新","Vibre pandan l ap sone":"响铃时振动","Videyo":"视频","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"视频来自你的手机相册（上限约 8 MB）。发布前请先观看。","Voye":"发送","Voye foto oswa dokiman":"发送照片或文件","Voye kòd konfimasyon an":"发送验证码","Voye vwa a":"发送语音","Yo ap reverouye lè w fèmen app la":"关闭应用时将重新锁定","Yo disparèt apre 24 èdtan":"它们会在 24 小时后消失","— ap anrejistre…":"— 正在录音…","‹ Anvan":"‹ 上一个","↪️ Transfere":"↪️ 转发","↪️ Transfere bay…":"↪️ 转发给…","⚙️ Anviwònman":"⚙️ 设置","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ 设置我的 YouTube/Facebook 链接","✏️ Estati tèks":"✏️ 文字动态","➕ Ajoute kontak":"➕ 添加联系人","➕ Ajoute manm":"➕ 添加成员","➕ Nouvo chèn":"➕ 新频道","➡️ Moun m ap swiv":"➡️ 我关注的人","⬇️ Mete ajou kounye a":"⬇️ 立即更新","⬇️ Telechaje":"⬇️ 下载","⭕ Estati":"⭕ 动态","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 有新版本可用。你可以在准备好时更新 — 等待期间应用会继续正常运行。","🎤 Estati audio":"🎤 音频动态","🎬 Estati videyo":"🎬 视频动态","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 选择我的声音（音频文件，最大 1 MB）","👁 0 moun wè l":"👁 0 人看过","👁 Moun ki wè estati a":"👁 看过动态的人","👤 Profil kontak la":"👤 联系人资料","👥 Abòne m yo":"👥 我的粉丝","👥 Enfòmasyon gwoup":"👥 群组信息","👥 Kontak":"👥 联系人","👥 Nouvo gwoup":"👥 新建群组","💬 Voye mesaj":"💬 发送消息","📋 Kopye":"📋 复制","📋 Kopye tout tèks la":"📋 复制全部文字","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 群组语音通话（最多 4 人）","📢 Chèn":"📢 频道","📢 Nouvo chèn":"📢 新频道","📤 Pataje live Facebook mwen":"📤 分享我的 Facebook 直播","📤 Pataje live YouTube mwen":"📤 分享我的 YouTube 直播","📤 Pataje lyen telechajman an":"📤 分享下载链接","📷 Chanje foto chèn nan":"📷 更换频道照片","📷 Chanje foto gwoup la":"📷 更换群组照片","📷 Chanje foto profil":"📷 更换头像","📷 Estati foto":"📷 照片动态","📷 Mete foto pa m":"📷 设置我的照片","📷 Profil mwen":"📷 我的个人资料","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 群组视频通话（最多 4 人）","🔍 Chèche kontak…":"🔍 搜索联系人…","🔍 Chèche…":"🔍 搜索…","🔒 Konvèsasyon verouye":"🔒 已锁定的对话","🔒 Mete PIN":"🔒 设置 PIN","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 锁定对话","🔔 Chwazi sonri pa defo a":"🔔 选择默认铃声","🔔 Sonri":"🔔 铃声","🔔 Sonri kontak sa a":"🔔 此联系人的铃声","🔤 Seleksyone tèks":"🔤 选择文字","🔴 Kòmanse anrejistre":"🔴 开始录音","🔴 Kòmanse live":"🔴 开始直播","🔴 Live":"🔴 直播","🔴 Live YouTube / Facebook":"🔴 YouTube / Facebook 直播","🔴 Live — kòmanse oswa gade yon live":"🔴 直播 — 开始或观看直播","🖼️ Chanje fond ekran":"🖼️ 更换壁纸","🖼️ Fond ekran":"🖼️ 壁纸","🗑️ Efase":"🗑️ 删除","😊 Emoji":"😊 表情","🚪 Kite gwoup la":"🚪 退出群组"," (maksimòm 4 moun)…":"（最多 4 人）…"," (ou)":"（你）"," abòne":" 位粉丝"," abòne obligatwa)":" 位粉丝）"," abòne pou live NEVIATALK":" 位粉丝才能使用 NEVIATALK 直播"," abòne pou w fè live dirèkteman ":" 位粉丝才能直接直播 "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" 位粉丝。同时，你可以在 YouTube/Facebook 上直播，并在这里分享链接。"," ajoute nan gwoup la ✅":" 已添加到群组 ✅"," ajoute nan kontak ou yo ✅":" 已添加到你的联系人 ✅"," antre nan apèl gwoup la.":" 加入了群组通话。"," antre nan live la 🔴":" 加入了直播 🔴"," ap ekri…":" 正在输入…"," ap envite w nan yon apèl gwoup ":" 邀请你加入群组通话 "," ap fè live : ":" 正在直播："," chwazi / 10":" 已选 / 10"," disponib — peze bouton vèt la lè w pare.":" 可用 — 准备好后点击绿色按钮。"," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" 可用。你可以在准备好时更新 — 等待期间应用会继续正常运行。"," espektatè":" 名观众"," espektatè · maksimòm ":" 名观众 · 最多 "," espektatè).":" 名观众）。"," estati · ":" 条动态 · "," kite apèl gwoup la.":" 离开了群组通话。"," kontak jwenn sou NEVIATALK.":" 个联系人在 NEVIATALK 上找到。"," kontak telefòn ou gen kont NEVIATALK deja — ":" 个手机联系人已经拥有 NEVIATALK 账号 — "," kontak telefòn ou sou NEVIATALK.":" 个手机联系人在 NEVIATALK 上。"," konvèsasyon verouye (sou telefòn sa a sèlman).":" 个已锁定的对话（仅在此手机上）。"," kounye a ! Vin gade : ":" 了！快来观看："," koupe.":" 已关闭。"," kòmanse suiv ou !":" 开始关注你了！"," la pa valab. Verifye l nan Anviwònman.":" 无效。请在设置中检查。"," la.":"。"," manm":" 位成员"," manm chwazi":" 位成员已选"," minit":"分钟前"," moun ap swiv":" 人正在关注"," moun ap swiv · ":" 人正在关注 · "," moun l ap swiv":" 人正在关注"," moun wè estati sa a":" 人看过这条动态"," moun wè l":" 人看过"," moun · maksimòm 4 moun":" 人 · 最多 4 人"," moun/gwoup ✅":" 人/群组 ✅"," nan gwoup ":" 在群组 "," nan gwoup la":" 中"," nan gwoup la ?":" 群组中吗？"," nan yon gwoup":" 在一个群组中"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":"，请先设置（设置 → 🔴 YouTube/Facebook 直播）。"," ou a pataje (":" 已分享（"," pa ka antre : apèl la plen (maksimòm 4 moun).":" 无法加入：通话已满（最多 4 人）。"," pa pase.":" 没有接通。"," poko gen kont NEVIATALK ak nimewo sa a. ":" 还没有用此号码注册 NEVIATALK 账号。 "," refize apèl gwoup la.":" 拒绝了群组通话。"," rele w. Peze ▶ pou w teste yon son.":" 正在给你打电话。点击 ▶ 试听声音。"," retire nan gwoup la.":" 已从群组中移除。"," retire nan kontak ou yo.":" 已从你的联系人中移除。"," segonn.":" 秒。"," · Dènye modifikasyon : ":" · 最后修改："," · ap tann lòt manm yo…":" · 正在等待其他成员…"," » kreye ✅":"”已创建 ✅"," » la ?":"”吗？"," » la deverouye 🔓":"”已解锁 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"”已锁定 🔒 它不会出现在聊天列表中。"," » la ✅":"” ✅"," » la.":"”。"," èdtan":"小时前"," — peze pou w gade":" — 点击观看","<br>Dènye vèsyon an : <strong>":"<br>最新版本：<strong>","<br>Ou gen dènye vèsyon an ✅":"<br>你已使用最新版本 ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 有新版本！准备好后点击绿色大按钮“立即更新”。","Adrès la dwe kòmanse ak https://":"地址必须以 https:// 开头","Adrès sèvè a anrejistre. App la ap rekòmanse…":"服务器地址已保存。应用将重新启动…","Aktive : mesaj yo ap efase apre 24 èdtan.":"已开启：消息将在 24 小时后删除。","An liy":"在线","Anrejistre vwa w anvan.":"请先录制你的声音。","Anrejistreman an vid. Eseye ankò.":"录音为空。请重试。","Antre PIN 4 chif ou a.":"输入你的 4 位 PIN。","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"在这里输入 6 位验证码。如果你还没有收到，","Antre menm PIN lan ankò pou w konfime.":"再次输入相同的 PIN 以确认。","Ap anrejistre foto a…":"正在保存照片…","Ap envite manm gwoup la… (maksimòm 4 moun)":"正在邀请群成员…（最多 4 人）","Ap konekte ak live ":"正在连接直播 ","Ap konekte…":"正在连接…","Ap konfime…":"正在确认…","Ap kreye chèn nan…":"正在创建频道…","Ap kreye gwoup la…":"正在创建群组…","Ap kòmanse live la…":"正在开始直播…","Ap pibliye…":"正在发布…","Ap transfere…":"正在转发…","Ap verifye…":"正在检查…","Ap voye kòd la…":"正在发送验证码…","Apèl gwoup la anile.":"群组通话已取消。","Apèl gwoup la plen (maksimòm 4 moun).":"群组通话已满（最多 4 人）。","Apèl gwoup videyo (maksimòm 4 moun)":"群组视频通话（最多 4 人）","Apèl gwoup vwa (maksimòm 4 moun)":"群组语音通话（最多 4 人）","Apèl la anile.":"通话已取消。","Apèl la fini.":"通话已结束。","Apèl la koupe.":"通话已中断。","Apèl videyo ak ":"视频通话：","Apèl videyo ap antre…":"视频来电…","Apèl vwa ak ":"语音通话：","Apèl vwa ap antre…":"语音来电…","Ble fonse":"深蓝色","Byenveni sou NEVIATALK, ":"欢迎来到 NEVIATALK，","Chwazi omwen yon manm pou gwoup la.":"请为群组选择至少一位成员。","Chwazi omwen yon moun oswa yon gwoup.":"请至少选择一个人或群组。","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"选择一个 4 位 PIN。它仅保存在这台手机上。","Chwazi yon fichye audio (mp3, ogg, wav…).":"选择一个音频文件（mp3、ogg、wav…）。","Chwazi yon fichye videyo nan galri a.":"从相册中选择一个视频文件。","Chwazi yon foto (imaj) nan galri a.":"从相册中选择一张照片（图片）。","Chwazi yon foto (imaj) pou foto profil la.":"为头像选择一张照片（图片）。","Chwazi yon foto (imaj).":"选择一张照片（图片）。","Chwazi yon foto anvan.":"请先选择一张照片。","Chwazi yon foto, yon videyo oswa yon audio.":"选择照片、视频或音频。","Chwazi yon videyo anvan.":"请先选择一个视频。","Chèn NEVIATALK":"NEVIATALK 频道","Chèn « ":"频道“","Dans":"舞蹈","De PIN yo pa menm. Rekòmanse.":"两个 PIN 不一致。请重新开始。","Deverouye ":"解锁 ","Deverouye gwoup sa a":"解锁此群组","Deverouye konvèsasyon sa a":"解锁此对话","Deverouye pou sesyon sa a — peze pou w wè yo":"本次会话已解锁 — 点击查看","Dezaktive : mesaj yo ap rete.":"已关闭：消息将保留。","Dokiman":"文件","Dènye fwa li te la : ":"上次在线：","Dènye fwa li te la : —":"上次在线：—","Ekri email ou — se la kòd konfimasyon an ap rive.":"输入你的邮箱 — 验证码将发送到那里。","Ekri non chèn nan anvan.":"请先输入频道名称。","Ekri non gwoup la anvan.":"请先输入群组名称。","Ekri non moun nan ak yon nimewo telefòn ki valab.":"输入联系人姓名和有效的电话号码。","Ekri non ou ak nimewo telefòn ou.":"输入你的名字和电话号码。","Ekri yon tèks pou estati a anvan.":"请先为动态输入文字。","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"邮箱无效。请检查后重试（例如：name@example.com）。","Emoji ":"表情 ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"安装 NEVIATALK，我们就可以实时聊天了：","Envite yo enstale app la !":"邀请他们安装应用！","Erè sèvè (":"服务器错误（","Estati a efase.":"动态已删除。","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"音频动态太长（上限约 2 MB）。请录制更短的。","Estati mwen":"我的动态","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"你的动态已发布 ✅ 它将在 24 小时后消失。","Fichye a twò gwo (limit 8 Mo).":"文件太大（上限 8 MB）。","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"音频文件太大（上限 1 MB）。请选择更短的声音。","Fichye pa w — sere sou telefòn sa a sèlman":"你的文件 — 仅保存在这台手机上","Fond ekran (tout konvèsasyon) : ":"壁纸（所有对话）：","Fond ekran an chanje 🖼️":"壁纸已更换 🖼️","Fond la retire.":"壁纸已移除。","Fond sa a pou konvèsasyon sa a sèlman.":"此壁纸仅适用于此对话。","Fond sa a pou tout konvèsasyon yo.":"此壁纸适用于所有对话。","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"照片太大，无法用作壁纸。请选择更小的。","Foto chèn nan chanje ✅":"频道照片已更换 ✅","Foto chèn nan retire.":"频道照片已移除。","Foto estati a":"动态照片","Foto gwoup la chanje ✅":"群组照片已更换 ✅","Foto gwoup la retire.":"群组照片已移除。","Foto profil la retire.":"头像已移除。","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"你的头像已更换 ✅ 你的所有联系人都会看到。","Foto sa a pa ka li. Chwazi yon lòt foto.":"无法读取这张照片。请选择另一张。","Gade":"观看","Gwoup":"群组","Gwoup « ":"群组“","Itilizatè NEVIATALK":"NEVIATALK 用户","Kamera a koupe.":"摄像头已关闭。","Kamera a louvri.":"摄像头已打开。","Kamera/mikwo a pa disponib.":"摄像头/麦克风不可用。","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"摄像头/麦克风不可用。请为直播给应用授权。","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"摄像头/麦克风不可用。请给应用授权。","Kite live la":"离开直播","Klasik":"经典","Klasik (pa defo)":"经典（默认）","Klòch":"铃铛","Koneksyon ak ":"连接：","Konekte":"已连接","Konekte anvan pou w chanje foto profil ou.":"请先登录再更换头像。","Konekte anvan.":"请先登录。","Kontak mwen yo":"我的联系人","Kontak telefòn mwen":"我的手机联系人","Konvèsasyon verouye (":"已锁定的对话（","Konvèsasyon « ":"对话“","Kopye":"复制","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"试听录音，如果满意，点击“发布动态”。","Kòd konfimasyon an voye.":"验证码已发送。","Kòd la dwe gen 6 chif.":"验证码必须是 6 位数字。","Kòd la voye nan email ou a 📧":"验证码已发送到你的邮箱 📧","Live ":"直播 ","Live la fini.":"直播已结束。","Live la plen (maksimòm ":"直播已满（最多 ","Live mwen":"我的直播","Live mwen sou ":"我的直播：","Lyen ":"链接 ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Facebook 链接无效（例如：https://facebook.com/…/videos/…）。","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"YouTube 链接无效（例如：https://youtube.com/live/…）。","Lyen an kopye — kole l nan yon mesaj pou voye l.":"链接已复制 — 粘贴到消息中发送。","Lyen live yo anrejistre ✅":"直播链接已保存 ✅","Lyen telechajman an : ":"下载链接：","Melodi dous":"柔和旋律","Mesaj la efase.":"消息已删除。","Mesaj la transfere bay ":"消息已转发给 ","Mesaj vokal la twò long.":"语音消息太长。","Mete lyen live ":"设置直播链接 ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"请先设置 4 位 PIN，才能锁定对话。","Mikwo a koupe.":"麦克风已静音。","Mikwo a louvri.":"麦克风已打开。","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"麦克风不可用。请在手机设置中给应用麦克风权限，然后重试。","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"麦克风不可用。请给应用麦克风权限。","Nou voye kòd la nan email ou a (":"我们已将验证码发送到你的邮箱（","Nouvo mesaj de ":"新消息来自：","Nouvo mesaj 🔒":"新消息 🔒","Nouvo vèsyon ":"新版本 ","Nwit":"夜晚","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"你的手机联系人中还没有人拥有 NEVIATALK 账号。 ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"你正在直播 🔴 你的粉丝将收到通知。","Ou ap suiv ":"你关注了 ","Ou ap suiv chèn « ":"你关注了频道“","Ou bezwen ":"你需要 ","Ou bezwen 1000 abòne pou live NEVIATALK.":"你需要 1000 位粉丝才能使用 NEVIATALK 直播。","Ou deja nan yon apèl oswa yon live.":"你已经在通话或直播中了。","Ou dekonekte.":"你已退出登录。","Ou gen dènye vèsyon an (":"你已使用最新版本（","Ou ka transfere bay 10 moun maksimòm":"你最多可以转发给 10 人","Ou kite apèl gwoup la.":"你离开了群组通话。","Ou kite gwoup la.":"你退出了群组。","Ou kite live la.":"你离开了直播。","Ou pa nan gwoup sa a ankò.":"你已不在这个群组中。","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"你已经 30 天没有使用 NEVIATALK 了。请重新注册以继续。","Ou poko konekte.":"你还没有登录。","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"你还没有设置 PIN。前往设置 → 🔒 锁定对话。","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"你拒绝了联系人权限。要同步，请给 NEVIATALK ","Ou sispann suiv ":"你取消关注了 ","Ou sispann suiv chèn « ":"你取消关注了频道“","Ou sèten ou vle efase mesaj sa a ?":"你确定要删除这条消息吗？","Ou sèten ou vle efase piblikasyon sa a ?":"你确定要删除这条帖子吗？","Ou sèten ou vle kite gwoup « ":"你确定要退出群组“","Ouvri":"打开","PIN aktif · ":"PIN 已启用 · ","PIN lan chanje 🔒":"PIN 已更改 🔒","PIN lan mete 🔒":"PIN 已设置 🔒","PIN lan pa bon. Eseye ankò (":"PIN 不正确。请重试（","PIN lan pa bon. Rete tann ":"PIN 不正确。请等待 ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN 已移除。对话不再锁定。","Pa gen diskisyon ki koresponn ak rechèch la.":"没有与搜索匹配的聊天。","Pa gen lòt manm nan gwoup la pou w rele.":"群组中没有其他成员可以通话。","Pa ka jwenn sèvè a (":"无法连接服务器（","Pa ka kopye tèks la.":"无法复制文字。","Pa ka pataje live la kounye a. Verifye koneksyon w.":"现在无法分享直播。请检查你的连接。","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"无法在手机上保存铃声（空间已满？）。","Pa ka verifye abòne w yo kounye a.":"现在无法查看你的粉丝。","Pa ka verifye aktyalizasyon an : ":"无法检查更新：","Pa w":"你的","Patisipan : ":"参与者：","Peze epi antre PIN ou pou w wè yo":"点击并输入 PIN 查看","Piblikasyon an efase.":"帖子已删除。","Piblikasyon an parèt nan chèn nan ✅":"帖子已出现在频道中 ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"你还没有关注任何人。打开联系人资料并点击“关注”。","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"还没有粉丝。与朋友分享 NEVIATALK，让他们关注你！","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"还没有聊天。点击右下角的绿色按钮开始 ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"还没有其他注册用户。邀请朋友安装 NEVIATALK 并 ","Pwason":"鱼","Retire ":"移除 ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"移除 PIN？所有已锁定的对话都将解锁。","Retire chwa a (retounen sou Klasik)":"移除选择（恢复为经典）","Retire kontak la":"移除联系人","Retire sonri espesyal la (retounen sou pa defo a)":"移除专属铃声（恢复为默认）","Ritm":"节奏","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"这是你自己的号码 — 你不需要添加自己。","Sesyon w ekspire. Enskri ankò pou kontinye.":"你的会话已过期。请重新注册以继续。","Sinkronizasyon an pa mache : ":"同步无法工作：","Sinkronizasyon fini : ":"同步完成：","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"同步完成：你的联系人还没有人在 NEVIATALK 上。","Sinkronizasyon kontak la dezaktive.":"联系人同步已关闭。","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"联系人同步仅在 Android 应用中有效，","Sispann suiv":"取消关注","Sispann tès la":"停止试听","Solèy kouche":"日落","Solèy leve":"日出","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"声音已准备好 — 点击“保存铃声”。它仅保存在这台手机上。","Son entegre NEVIATALK":"NEVIATALK 内置声音","Son pa m":"我的声音","Son sa a ap sone lè ":"此声音将在以下联系人来电时响起：","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"此声音将用于所有没有专属铃声的来电。点击 ▶ 试听声音。","Sonri a anrejistre : ":"铃声已保存：","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"专属铃声已移除 — 此联系人的来电将使用默认铃声。","Sonri pa defo : ":"默认铃声：","Sonri pa defo a retounen sou Klasik.":"默认铃声已恢复为经典。","Suiv an retou":"回关","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"查看你的收件箱（和垃圾邮件），然后在这里输入 6 位验证码：","Telechajman an kòmanse ⬇️ ":"下载已开始 ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"新版本下载即将开始…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"手机没有足够空间保存此声音。请选择更小的。","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"此手机/浏览器不支持安全 PIN。","Teste ":"试听 ","Ti pwen":"圆点","Tout itilizatè NEVIATALK":"所有 NEVIATALK 用户","Transfere bay ":"转发给 ","Transfè a pa mache. Eseye ankò.":"转发失败。请重试。","Twòp PIN ki pa bon. Rete tann ":"PIN 错误次数过多。请等待 ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"检查你的互联网连接和设置中的服务器地址。","Verifye koneksyon w epi peze ↻ anlè a.":"检查你的连接并点击上方的 ↻。","Videyo a pa ka li. Chwazi yon lòt videyo.":"无法读取视频。请选择另一个视频。","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"视频太大（上限约 8 MB）。请选择更短的。","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"把下载链接发给对方，让对方安装应用并注册：","Vyolèt":"紫色","Vèsyon ou genyen an : <strong>":"你当前的版本：<strong>","Vèt fonse":"深绿色","Wouj fonse":"深红色","Wè profil ":"查看资料 ","Yon moun":"某人","Yè":"昨天","anons live":"直播通知","ap ekri…":"正在输入…","chèn ou a":"你的频道","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"用电话号码注册 — 他们会自动出现在这里。","estati w":"你的动态","foto pa w":"你的照片","gen ":"","jodi a ":"今天 ","kounye a":"现在","mande administratè a ba w kòd la.":"请向管理员索要验证码。","pa defo":"默认","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"不在浏览器中。安装 NEVIATALK APK 来使用它。","pèmisyon li kontak telefòn ou yo lè l mande w.":"当它请求时，允许读取你的手机联系人权限。","pèsonalize":"自定义","solèy":"太阳","sou NEVIATALK. Ou manke ":" 在 NEVIATALK 上。你还差 ","yo nan seksyon « Kontak telefòn mwen » an.":" 在“我的手机联系人”部分中。","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"一条新消息，或邀请朋友安装 NEVIATALK。","⏹️ Sispann anrejistreman an":"⏹️ 停止录音","⚽ Aktivite":"⚽ 活动","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ 你可以在 NEVIATALK 上直播！输入标题并点击“开始直播”。","✏️ Tèks":"✏️ 文字","❤️ Senbòl":"❤️ 符号","➡️ Moun l ap swiv":"➡️ 对方关注的人","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ 立即更新（版本 ","🆕 Nouvo vèsyon ":"🆕 新版本 ","🍔 Manje":"🍔 食物","🎤 Audio":"🎤 音频","🎤 Vwa":"🎤 语音","🎬 Videyo":"🎬 视频","🐶 Bèt/Nati":"🐶 动物/自然","👋 Moun":"👋 人物","👥 Abòne":"👥 粉丝","👥 Gwoup · ":"👥 群组 · ","💡 Objè":"💡 物品","📄 Dokiman":"📄 文件","📷 Foto":"📷 照片","🔒 Chanje PIN":"🔒 更改 PIN","🔒 Retire PIN":"🔒 移除 PIN","🔓 Deverouye konvèsasyon":"🔓 解锁对话","🔔 Sonri ":"🔔 铃声 ","🔔 Sonri pa defo":"🔔 默认铃声","🔴 An dirèk — ":"🔴 直播中 — ","🔴 Kòmanse live (":"🔴 开始直播（","🔴 Mwen an live sou ":"🔴 我正在直播：","😀 Figi":"😀 表情脸","🚗 Vwayaj":"🚗 旅行","30 jou":"30 天","Admin":"管理员","Facebook":"Facebook","Live":"直播","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 语言","Lang app la":"应用语言","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"选择你希望应用使用的语言。更改立即生效，无需重启应用。","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 1.7.2 版 — 与使用同一应用的人实时聊天。1.7.2 新增：设置中的语言选项（Kreyòl Ayisyen、Français、English）。此前功能：仅显示姓名、每个联系人专属铃声、群组通话、锁定对话、粉丝和直播。",") ✅ Kòmanse live la nan app ":") ✅ 在以下应用中开始直播：","Telechaje dokiman an":"下载文件","Telechaje foto a":"下载照片","Telechaje vwa a":"下载语音","Efase piblikasyon an":"删除帖子","🔒 Gwoup verouye":"🔒 已锁定的群组","Li":"已读","Rive":"已送达","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 1.8.0 版 — 与使用同一应用的人实时聊天。1.8.0 新增：屏蔽联系人和黑名单、动态隐私、动态转发和提及、15 分钟内编辑消息、文字字体和应用颜色。此前功能：NEVIATALK 标志、语言设置、仅显示姓名、每个联系人专属铃声、群组通话、锁定对话、粉丝和直播。","🚫 Bloke kontak la":"🚫 屏蔽联系人","✅ Debloke kontak la":"✅ 取消屏蔽联系人","🚫 Lis nwa":"🚫 黑名单","Debloke":"取消屏蔽","🚫 Mesaj kache":"🚫 隐藏的消息","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"你屏蔽的人将无法再给你发消息或打电话，也不会再出现在你的联系人或聊天中。","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"在群组中，你屏蔽的人的消息只会在你的屏幕上隐藏；其他成员仍能看到。","Poko gen moun ou bloke.":"你还没有屏蔽任何人。","Wè epi debloke moun ou te bloke yo.":"查看并取消屏蔽你屏蔽的人。"," moun bloke":" 人已被屏蔽","Bloke ":"屏蔽 "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"？此人将无法再给你发消息或打电话，也不会再出现在你的联系人或聊天中。在群组中，对方的消息会在你的屏幕上隐藏。你可以随时在设置 → 🚫 黑名单中取消屏蔽。","Debloke ":"取消屏蔽 "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"？此人将能再次给你发消息和打电话。","Ou bloke ":"你已屏蔽 ","Ou debloke ":"你已取消屏蔽 ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":"。在设置 → 🚫 黑名单中取消屏蔽，即可再次与对方聊天。","👁 Vi prive estati":"👁 动态隐私","👁 Vi prive estati : ":"👁 动态隐私：","👁 Odyans : ":"👁 受众：","Chwazi odyans estati a":"选择动态受众","Tout moun":"所有人","Eksepte...":"除…外","Sèlman...":"仅…","Tout moun ki gen NEVIATALK ka wè estati w yo.":"所有 NEVIATALK 用户都能看到你的动态。","Sèlman kontak ou yo ka wè estati w yo.":"只有你的联系人能看到你的动态。","Tout moun eksepte moun ou chwazi yo.":"除你选择的人之外的所有人。","Sèlman moun ou chwazi yo ka wè estati w yo.":"只有你选择的人能看到你的动态。","Chwazi ki moun ki ka wè estati w yo.":"选择谁能看到你的动态。","Eksepte ":"除以下联系人外：","Sèlman ":"仅 "," kontak":" 位联系人","Eksepte moun sa yo":"除这些人外","Sèlman moun sa yo":"仅这些人","Moun ou chwazi yo pa ap wè estati w yo.":"你选择的人将看不到你的动态。","Sèlman moun ou chwazi yo ap wè estati w yo.":"只有你选择的人会看到你的动态。","Chwazi omwen yon kontak pou « Sèlman... ».":"为“仅…”至少选择一位联系人。","Vi prive estati a anrejistre ✅":"动态隐私已保存 ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"发布文字、照片、音频或视频动态（照片和视频来自相册）。用隐私按钮选择谁能看到它，它会在 24 小时后自动消失。","@ Mansyone":"@ 提及","Mansyone nan estati a":"在动态中提及","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"选择你想提及的联系人和群组。他们会收到通知。","Retire mansyon an":"移除提及"," mansyone w nan estati li 📣":" 在动态中提及了你 📣"," mansyone gwoup ":" 提及了群组 "," nan estati li 📣":" 在动态中 📣","Gwoup sa a pa disponib.":"此群组不可用。","↪️ Repataje":"↪️ 转发","↪️ Repataje depi":"↪️ 转发自","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"动态已转发 ✅ 现在它出现在你的动态中。","Ap repataje…":"正在转发…","✏️ Modifye":"✏️ 编辑","✏️ Modifye mesaj la":"✏️ 编辑消息","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"你可以在发送后 15 分钟内编辑消息。","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"15 分钟已过：你不能再编辑这条消息。","Anrejistre":"保存","Ap anrejistre…":"正在保存…","Mesaj la pa ka vid.":"消息不能为空。","Mesaj la modifye ✅":"消息已编辑 ✅","modifye":"已编辑","🔤 Polis":"🔤 字体","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"选择你喜欢的字体和文字大小。它适用于整个应用。","Defò":"默认","Serif":"衬线","Monospace":"等宽","Awondi":"圆体","Elegan":"优雅","Gwosè tèks":"文字大小","Gwosè tèks : Ti":"文字大小：小","Gwosè tèks : Nòmal":"文字大小：正常","Gwosè tèks : Gwo":"文字大小：大","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"你好！这是 NEVIATALK 文字示例。","🎨 Koulè app la":"🎨 应用颜色","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"手机键盘本身的颜色取决于你的手机设置；在这里你更改的是 NEVIATALK 的颜色，包括输入消息的栏。","Mov":"紫色","Vèt":"绿色","Ble":"蓝色","Woz":"粉色","Oranj":"橙色","Wouj":"红色","Fini":"完成"," chwazi":" 已选","Peyi ou":"你的国家","Peyi moun nan":"对方的国家","Kòd peyi a":"国家代码","Egzanp : +351":"例如：+351","Egzanp : 3456 7890":"例如：3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"你可以用你的号码和邮箱从任何国家注册。选择你的国家，然后输入不带国家代码的号码。如果你已经输入了带 + 的完整号码，我们会按它处理。","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"你可以用对方的号码添加任何国家的人。选择对方的国家，然后输入不带国家代码的号码。如果你已经输入了带 + 的完整号码，我们会按它处理。","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"输入适用于你所选国家的有效电话号码。","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"输入国家代码（例如：+351）和有效的电话号码。","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"输入联系人姓名和适用于你所选国家的有效电话号码。","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"输入国家代码（例如：+351）和对方的号码。","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 1.8.1 版 — 与使用同一应用的人实时聊天。1.8.1 新增：带国家选择器的国际注册，让每个国家的人都能用自己的号码和邮箱。此前功能：屏蔽联系人和黑名单、动态隐私、动态转发和提及、15 分钟内编辑消息、文字字体、应用颜色、NEVIATALK 标志、语言设置、仅显示姓名、每个联系人专属铃声、群组通话、锁定对话、粉丝和直播。","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 1.9.0 版 — 与使用同一应用的人实时聊天。1.9.0 新增：13 种语言 — Kreyòl Ayisyen（默认）、Français、English、Español、Português、Deutsch、Italiano、Nederlands、العربية、中文、日本語、한국어、Русский — 每个人都可以把应用设置为自己地区的语言。此前功能：带国家选择器的国际注册、屏蔽联系人和黑名单、动态隐私、动态转发和提及、15 分钟内编辑消息、文字字体、应用颜色、NEVIATALK 标志、仅显示姓名、每个联系人专属铃声、群组通话、锁定对话、粉丝和直播。"};
I18N_DICT.ja = {"0 chwazi / 10":"0 件選択中 / 10","0 manm chwazi":"0 人のメンバーを選択中","Abòne":"フォロワー","Adrès sèvè NEVIATALK la":"NEVIATALK サーバーアドレス","Ajoute estati":"ステータスを追加","Ajoute kontak":"連絡先を追加","Ajoute kontak la":"連絡先を追加","Aktalizasyon":"アップデート","Anile":"キャンセル","Anrejistre adrès la":"アドレスを保存","Anrejistre lyen yo":"リンクを保存","Anrejistre sonri a":"着信音を保存","Anviwònman":"設定","Ap chaje estati yo…":"ステータスを読み込み中…","Ap chaje…":"読み込み中…","Ap sone…":"呼び出し中…","Ap verifye abòne w yo…":"フォロワーを確認中…","Apre ›":"次へ ›","Apèl":"通話","Apèl ap antre…":"着信中…","Apèl gwoup":"グループ通話","Apèl gwoup ap antre…":"グループ着信中…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"グループメンバーとの会議通話 — 最大4人。","Apèl videyo":"ビデオ通話","Apèl vwa":"音声通話","Audio":"オーディオ","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"管理者から別のアドレスを渡された場合のみ変更してください。保存後、アプリが再起動します。","Chanje nimewo a":"番号を変更","Chwazi jiska 10 moun oswa gwoup.":"最大10人またはグループを選択してください。","Chèn li yo":"相手のチャンネル","Dekonekte":"ログアウト","Dekouvri epi swiv chèn yo":"チャンネルを見つけてフォロー","Deskripsyon":"説明","Di sa chèn nan ye…":"チャンネルの説明を入力…","Diskisyon":"チャット","Efase":"削除","Efase estati a":"ステータスを削除","Efase tout bagay apre 24 èdtan":"24時間後にすべて削除","Egzanp : +509 3456 7890":"例：+509 3456 7890","Egzanp : Fanmi an":"例：家族","Egzanp : Marie":"例：Marie","Egzanp : Nouvèl NEVIATALK":"例：NEVIATALK ニュース","Egzanp : Pale sou fanmi an":"例：家族について話す","Egzanp : RICKS":"例：RICKS","Egzanp : non@egzanp.com":"例：name@example.com","Ekri estati ou a isit la…":"ここにステータスを入力…","Ekri yon mesaj…":"メッセージを入力…","Ekri yon piblikasyon…":"投稿を入力…","Email ou":"あなたのメールアドレス","Emoji":"絵文字","Enfòmasyon gwoup":"グループ情報","Estati":"ステータス","Estati foto":"写真ステータス","Fini live la":"ライブを終了","Fond ekran":"壁紙","Fond ekran : pa defo":"壁紙：デフォルト","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"この壁紙はすべての会話に適用されます。会話内の ⋮ メニューから、特定の会話だけに専用の壁紙を設定できます。","Foto":"写真","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"写真はスマホのギャラリーから取得されます。投稿する前に確認してください。","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"プロフィール写真は、連絡先・会話・ステータスで名前の横に表示されます。いつでも変更できます。","Fèmen":"閉じる","Fèmen emoji yo":"絵文字を閉じる","Kite apèl la":"通話を退出","Kite gwoup la":"グループを退出","Konfidansyalite":"プライバシー","Konfime epi kreye kont mwen":"確認してアカウントを作成","Konsènan":"アプリについて","Kont mwen an":"マイアカウント","Kontak":"連絡先","Koupe kamera a":"カメラをオフ","Koupe mikwo a":"マイクをミュート","Kreye chèn nan":"チャンネルを作成","Kreye gwoup la":"グループを作成","Kòd konfimasyon":"確認コード","Kòd konfimasyon an ap rive nan email ou a.":"確認コードがメールに届きます。","L ap swiv":"フォロー中","Live NEVIATALK ak live moun w ap swiv yo":"NEVIATALK ライブとフォロー中の人のライブ","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"NEVIATALK ライブはスマホから直接配信されます（最大10人の視聴者）。もっと多くの人に見てもらうには、YouTube/Facebook でライブを行い、ここでリンクを共有してください。","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"YouTube/Facebook ライブは YouTube または Facebook アプリで行います。NEVIATALK は告知と、フォロワーへのリンク共有（チャンネルとステータス内）に使います。","Live k ap fèt kounye a":"配信中のライブ","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"ライブは YouTube または Facebook アプリで行います。NEVIATALK は告知とフォロワーへのリンク共有に使います。","Live pa m (NEVIATALK)":"マイライブ（NEVIATALK）","Lyen live Facebook mwen":"私の Facebook ライブリンク","Lyen live YouTube mwen":"私の YouTube ライブリンク","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"オンにすると、アプリがスマホの連絡先の中から NEVIATALK アカウントを持っている人を探し、保存した名前で連絡先リストに表示します。","Maksimòm 4 moun":"最大4人","Manm yo":"メンバー","Meni":"メニュー","Meni konvèsasyon":"会話メニュー","Mesaj":"メッセージ","Mesaj vokal":"音声メッセージ","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"メッセージは24時間後にサーバーから自動的に削除されます。","Moun ki gen NEVIATALK":"NEVIATALK のユーザー","Moun sa a poko gen chèn.":"この人にはまだチャンネルがありません。","Navigasyon prensipal":"メインナビゲーション","Nimewo telefòn li":"相手の電話番号","Nimewo telefòn ou":"あなたの電話番号","Non chèn nan":"チャンネル名","Non gwoup la":"グループ名","Non moun nan":"相手の名前","Non ou":"あなたの名前","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"6桁のコードをメールに送信しました。ここに入力してください：","Nouvo chèn":"新しいチャンネル","Nouvo mesaj":"新しいメッセージ","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"連絡先ごとに専用の着信音も設定できます：会話を開き、⋮ をタップして「🔔 この連絡先の着信音」を選択してください。","Ou poko mete PIN.":"まだ PIN を設定していません。","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"PIN とロックされた会話のリストはこのスマホにのみ保存されます。ロックされた会話はチャットリストに表示されません。見るには PIN が必要です。","Pa gen anyen ki koresponn ak rechèch la.":"検索に一致するものがありません。","Pa gen kontak ki koresponn ak rechèch la.":"検索に一致する連絡先がありません。","Pa gen konvèsasyon verouye.":"ロックされた会話はありません。","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"フォロー中の人の配信中のライブはありません。","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"同じアプリを持つ人と話しましょう：テキスト、音声、画像、ファイル、ビデオ通話。","Paramèt sèvè a":"サーバー設定","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"ボタンをタップして声を録音してください。投稿前に聞くことができます。","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"準備ができたら緑のボタンをタップし、ファイルをダウンロードしてインストールしてください。アカウントとメッセージは残ります。","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"テキストを長押しして必要な部分を選択し、コピーしてください。","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"「アップデートを確認」をタップして、新しいバージョンがあるか確認してください。","Pibliye":"投稿","Pibliye estati a":"ステータスを投稿","Pibliye foto, videyo oswa audio":"写真、動画、またはオーディオを投稿","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"テキスト、写真、オーディオ、動画のステータスを投稿できます（写真と動画はギャラリーから）。NEVIATALK の全員が見ることができ、24時間後に自動的に消えます。","Poko gen chèn. Kreye premye chèn nan !":"まだチャンネルがありません。最初のチャンネルを作成しましょう！","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"まだチャンネルがありません。上部の ➕ をタップして最初のチャンネルを作成しましょう！","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"まだチャットがありません。右下の緑のボタンをタップして新しいメッセージを始めるか、友達を NEVIATALK に招待してください。","Poko gen estati. Pibliye premye estati pa w la !":"まだステータスがありません。最初のステータスを投稿しましょう！","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"まだ通話できる連絡先がありません。他の人が NEVIATALK に登録すると、通話ボタン付きでここに表示されます。","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"まだ他の登録ユーザーがいません。友達を招待して NEVIATALK をインストールし、電話番号で登録してもらいましょう — 自動的にここに表示されます。","Poko gen moun ki wè estati sa a.":"まだ誰もこのステータスを見ていません。","Poko gen piblikasyon nan chèn sa a.":"このチャンネルにはまだ投稿がありません。","Profil":"プロフィール","Profil mwen":"マイプロフィール","Rafrechi":"更新","Rakwoché":"通話を終了","Refize":"拒否","Rele yon kontak an vwa oswa videyo":"連絡先に音声またはビデオで電話","Reponn":"応答","Retire PIN lan":"PIN を削除","Retire fond la":"壁紙を削除","Retire foto a":"写真を削除","Retire sonri espesyal la":"専用着信音を削除","Retounen":"戻る","Sa w vle di a":"伝えたいこと","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"ここに投稿できるのはチャンネルの所有者だけです。あなたは投稿を読むことができます。","Sinkronize kontak telefòn mwen":"スマホの連絡先を同期","Son an lè w ap rele epi lè yon apèl ap antre.":"電話をかけるときと着信時の音です。","Son apèl":"通話音","Son pèsonèl la sere sou telefòn sa a sèlman.":"個人の音はこのスマホにのみ保存されます。","Soneri apèl":"着信音","Sonri pa defo : Klasik":"デフォルトの着信音：クラシック","Suiv":"フォロー","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"チャンネルをフォローして投稿を受け取るか、自分のチャンネルを作成してください。","Sèvè a":"サーバー","Telechaje":"ダウンロード","Telechaje estati a":"ステータスをダウンロード","Teste son an":"音をテスト","Tit live la":"ライブのタイトル","Tout kontak ou yo deja nan gwoup la.":"あなたの連絡先は全員すでにグループに入っています。","Transfere":"転送","Tèks":"テキスト","Verifye aktyalizasyon":"アップデートを確認","Vibre pandan l ap sone":"鳴っている間バイブレーション","Videyo":"動画","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"動画はスマホのギャラリーから取得されます（上限約8 MB）。投稿前に確認してください。","Voye":"送信","Voye foto oswa dokiman":"写真またはファイルを送信","Voye kòd konfimasyon an":"確認コードを送信","Voye vwa a":"音声を送信","Yo ap reverouye lè w fèmen app la":"アプリを閉じると再びロックされます","Yo disparèt apre 24 èdtan":"24時間後に消えます","— ap anrejistre…":"— 録音中…","‹ Anvan":"‹ 前へ","↪️ Transfere":"↪️ 転送","↪️ Transfere bay…":"↪️ 転送先…","⚙️ Anviwònman":"⚙️ 設定","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ YouTube/Facebook リンクを設定","✏️ Estati tèks":"✏️ テキストステータス","➕ Ajoute kontak":"➕ 連絡先を追加","➕ Ajoute manm":"➕ メンバーを追加","➕ Nouvo chèn":"➕ 新しいチャンネル","➡️ Moun m ap swiv":"➡️ フォロー中の人","⬇️ Mete ajou kounye a":"⬇️ 今すぐアップデート","⬇️ Telechaje":"⬇️ ダウンロード","⭕ Estati":"⭕ ステータス","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 新しいバージョンがあります。準備ができたらアップデートできます — 待っている間もアプリは通常通り使えます。","🎤 Estati audio":"🎤 オーディオステータス","🎬 Estati videyo":"🎬 動画ステータス","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 自分の音を選択（オーディオファイル、最大1 MB）","👁 0 moun wè l":"👁 0人が見ました","👁 Moun ki wè estati a":"👁 ステータスを見た人","👤 Profil kontak la":"👤 連絡先プロフィール","👥 Abòne m yo":"👥 私のフォロワー","👥 Enfòmasyon gwoup":"👥 グループ情報","👥 Kontak":"👥 連絡先","👥 Nouvo gwoup":"👥 新しいグループ","💬 Voye mesaj":"💬 メッセージを送信","📋 Kopye":"📋 コピー","📋 Kopye tout tèks la":"📋 テキストをすべてコピー","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 グループ音声通話（最大4人）","📢 Chèn":"📢 チャンネル","📢 Nouvo chèn":"📢 新しいチャンネル","📤 Pataje live Facebook mwen":"📤 Facebook ライブを共有","📤 Pataje live YouTube mwen":"📤 YouTube ライブを共有","📤 Pataje lyen telechajman an":"📤 ダウンロードリンクを共有","📷 Chanje foto chèn nan":"📷 チャンネル写真を変更","📷 Chanje foto gwoup la":"📷 グループ写真を変更","📷 Chanje foto profil":"📷 プロフィール写真を変更","📷 Estati foto":"📷 写真ステータス","📷 Mete foto pa m":"📷 自分の写真を設定","📷 Profil mwen":"📷 マイプロフィール","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 グループビデオ通話（最大4人）","🔍 Chèche kontak…":"🔍 連絡先を検索…","🔍 Chèche…":"🔍 検索…","🔒 Konvèsasyon verouye":"🔒 ロックされた会話","🔒 Mete PIN":"🔒 PIN を設定","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 会話をロック","🔔 Chwazi sonri pa defo a":"🔔 デフォルトの着信音を選択","🔔 Sonri":"🔔 着信音","🔔 Sonri kontak sa a":"🔔 この連絡先の着信音","🔤 Seleksyone tèks":"🔤 テキストを選択","🔴 Kòmanse anrejistre":"🔴 録音を開始","🔴 Kòmanse live":"🔴 ライブを開始","🔴 Live":"🔴 ライブ","🔴 Live YouTube / Facebook":"🔴 YouTube / Facebook ライブ","🔴 Live — kòmanse oswa gade yon live":"🔴 ライブ — 開始または視聴","🖼️ Chanje fond ekran":"🖼️ 壁紙を変更","🖼️ Fond ekran":"🖼️ 壁紙","🗑️ Efase":"🗑️ 削除","😊 Emoji":"😊 絵文字","🚪 Kite gwoup la":"🚪 グループを退出"," (maksimòm 4 moun)…":"（最大4人）…"," (ou)":"（あなた）"," abòne":" 人のフォロワー"," abòne obligatwa)":" 人のフォロワーが必要です）"," abòne pou live NEVIATALK":" 人のフォロワーで NEVIATALK ライブ"," abòne pou w fè live dirèkteman ":" 人のフォロワーで直接ライブ "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" 人のフォロワー。その間、YouTube/Facebook でライブを行い、ここでリンクを共有できます。"," ajoute nan gwoup la ✅":" がグループに追加されました ✅"," ajoute nan kontak ou yo ✅":" が連絡先に追加されました ✅"," antre nan apèl gwoup la.":" がグループ通話に参加しました。"," antre nan live la 🔴":" がライブに参加しました 🔴"," ap ekri…":" 入力中…"," ap envite w nan yon apèl gwoup ":" がグループ通話に招待しています "," ap fè live : ":" がライブ配信中："," chwazi / 10":" 件選択中 / 10"," disponib — peze bouton vèt la lè w pare.":" が利用可能です — 準備ができたら緑のボタンをタップしてください。"," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" が利用可能です。準備ができたらアップデートできます — 待っている間もアプリは通常通り使えます。"," espektatè":" 人の視聴者"," espektatè · maksimòm ":" 人の視聴者 · 最大 "," espektatè).":" 人の視聴者）。"," estati · ":" 件のステータス · "," kite apèl gwoup la.":" がグループ通話を退出しました。"," kontak jwenn sou NEVIATALK.":" 件の連絡先が NEVIATALK で見つかりました。"," kontak telefòn ou gen kont NEVIATALK deja — ":" 件のスマホ連絡先がすでに NEVIATALK アカウントを持っています — "," kontak telefòn ou sou NEVIATALK.":" 件のスマホ連絡先が NEVIATALK にいます。"," konvèsasyon verouye (sou telefòn sa a sèlman).":" 件のロックされた会話（このスマホのみ）。"," kounye a ! Vin gade : ":" ！見に来てください："," koupe.":" オフ。"," kòmanse suiv ou !":" があなたをフォローし始めました！"," la pa valab. Verifye l nan Anviwònman.":" は無効です。設定で確認してください。"," la.":"。"," manm":" 人のメンバー"," manm chwazi":" 人のメンバーを選択中"," minit":"分前"," moun ap swiv":" 人をフォロー中"," moun ap swiv · ":" 人をフォロー中 · "," moun l ap swiv":" 人をフォロー中"," moun wè estati sa a":" 人がこのステータスを見ました"," moun wè l":" 人が見ました"," moun · maksimòm 4 moun":" 人 · 最大4人"," moun/gwoup ✅":" 人/グループ ✅"," nan gwoup ":" グループ「"," nan gwoup la":"」内"," nan gwoup la ?":" グループ内ですか？"," nan yon gwoup":" グループ内"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":"を先に設定してください（設定 → 🔴 YouTube/Facebook ライブ）。"," ou a pataje (":" を共有しました（"," pa ka antre : apèl la plen (maksimòm 4 moun).":" は参加できません：通話が満員です（最大4人）。"," pa pase.":" はつながりませんでした。"," poko gen kont NEVIATALK ak nimewo sa a. ":" はまだこの番号で NEVIATALK アカウントを持っていません。 "," refize apèl gwoup la.":" がグループ通話を拒否しました。"," rele w. Peze ▶ pou w teste yon son.":" が電話をかけています。▶ をタップして音をテストしてください。"," retire nan gwoup la.":" がグループから削除されました。"," retire nan kontak ou yo.":" が連絡先から削除されました。"," segonn.":" 秒。"," · Dènye modifikasyon : ":" · 最終変更："," · ap tann lòt manm yo…":" · 他のメンバーを待っています…"," » kreye ✅":"」を作成しました ✅"," » la ?":"」ですか？"," » la deverouye 🔓":"」のロックを解除しました 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"」をロックしました 🔒 チャットリストには表示されません。"," » la ✅":"」 ✅"," » la.":"」。"," èdtan":"時間前"," — peze pou w gade":" — タップして視聴","<br>Dènye vèsyon an : <strong>":"<br>最新バージョン：<strong>","<br>Ou gen dènye vèsyon an ✅":"<br>最新バージョンを使用中です ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 新しいバージョンがあります！準備ができたら大きな緑のボタン「今すぐアップデート」をタップしてください。","Adrès la dwe kòmanse ak https://":"アドレスは https:// で始まる必要があります","Adrès sèvè a anrejistre. App la ap rekòmanse…":"サーバーアドレスを保存しました。アプリが再起動します…","Aktive : mesaj yo ap efase apre 24 èdtan.":"オン：メッセージは24時間後に削除されます。","An liy":"オンライン","Anrejistre vwa w anvan.":"先に声を録音してください。","Anrejistreman an vid. Eseye ankò.":"録音が空です。もう一度お試しください。","Antre PIN 4 chif ou a.":"4桁の PIN を入力してください。","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"ここに6桁のコードを入力してください。まだ届いていない場合は、","Antre menm PIN lan ankò pou w konfime.":"確認のため、同じ PIN をもう一度入力してください。","Ap anrejistre foto a…":"写真を保存中…","Ap envite manm gwoup la… (maksimòm 4 moun)":"グループメンバーを招待中…（最大4人）","Ap konekte ak live ":"ライブに接続中 ","Ap konekte…":"接続中…","Ap konfime…":"確認中…","Ap kreye chèn nan…":"チャンネルを作成中…","Ap kreye gwoup la…":"グループを作成中…","Ap kòmanse live la…":"ライブを開始中…","Ap pibliye…":"投稿中…","Ap transfere…":"転送中…","Ap verifye…":"確認中…","Ap voye kòd la…":"コードを送信中…","Apèl gwoup la anile.":"グループ通話がキャンセルされました。","Apèl gwoup la plen (maksimòm 4 moun).":"グループ通話は満員です（最大4人）。","Apèl gwoup videyo (maksimòm 4 moun)":"グループビデオ通話（最大4人）","Apèl gwoup vwa (maksimòm 4 moun)":"グループ音声通話（最大4人）","Apèl la anile.":"通話がキャンセルされました。","Apèl la fini.":"通話が終了しました。","Apèl la koupe.":"通話が切断されました。","Apèl videyo ak ":"ビデオ通話：","Apèl videyo ap antre…":"ビデオ着信中…","Apèl vwa ak ":"音声通話：","Apèl vwa ap antre…":"音声着信中…","Ble fonse":"濃い青","Byenveni sou NEVIATALK, ":"NEVIATALK へようこそ、","Chwazi omwen yon manm pou gwoup la.":"グループのメンバーを少なくとも1人選んでください。","Chwazi omwen yon moun oswa yon gwoup.":"少なくとも1人または1つのグループを選んでください。","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"4桁の PIN を選んでください。このスマホにのみ保存されます。","Chwazi yon fichye audio (mp3, ogg, wav…).":"オーディオファイルを選んでください（mp3、ogg、wav…）。","Chwazi yon fichye videyo nan galri a.":"ギャラリーから動画ファイルを選んでください。","Chwazi yon foto (imaj) nan galri a.":"ギャラリーから写真（画像）を選んでください。","Chwazi yon foto (imaj) pou foto profil la.":"プロフィール写真用の写真（画像）を選んでください。","Chwazi yon foto (imaj).":"写真（画像）を選んでください。","Chwazi yon foto anvan.":"先に写真を選んでください。","Chwazi yon foto, yon videyo oswa yon audio.":"写真、動画、またはオーディオを選んでください。","Chwazi yon videyo anvan.":"先に動画を選んでください。","Chèn NEVIATALK":"NEVIATALK チャンネル","Chèn « ":"チャンネル「","Dans":"ダンス","De PIN yo pa menm. Rekòmanse.":"2つの PIN が一致しません。最初からやり直してください。","Deverouye ":"ロック解除：","Deverouye gwoup sa a":"このグループのロックを解除","Deverouye konvèsasyon sa a":"この会話のロックを解除","Deverouye pou sesyon sa a — peze pou w wè yo":"このセッションではロック解除済み — タップして表示","Dezaktive : mesaj yo ap rete.":"オフ：メッセージは残ります。","Dokiman":"ファイル","Dènye fwa li te la : ":"最終接続：","Dènye fwa li te la : —":"最終接続：—","Ekri email ou — se la kòd konfimasyon an ap rive.":"メールアドレスを入力してください — 確認コードがそこに届きます。","Ekri non chèn nan anvan.":"先にチャンネル名を入力してください。","Ekri non gwoup la anvan.":"先にグループ名を入力してください。","Ekri non moun nan ak yon nimewo telefòn ki valab.":"相手の名前と有効な電話番号を入力してください。","Ekri non ou ak nimewo telefòn ou.":"あなたの名前と電話番号を入力してください。","Ekri yon tèks pou estati a anvan.":"先にステータスのテキストを入力してください。","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"メールアドレスが無効です。確認してもう一度お試しください（例：name@example.com）。","Emoji ":"絵文字 ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"NEVIATALK をインストールして、リアルタイムで話しましょう：","Envite yo enstale app la !":"アプリのインストールに招待しましょう！","Erè sèvè (":"サーバーエラー（","Estati a efase.":"ステータスを削除しました。","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"オーディオステータスが長すぎます（上限約2 MB）。もっと短く録音してください。","Estati mwen":"マイステータス","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"ステータスを投稿しました ✅ 24時間後に消えます。","Fichye a twò gwo (limit 8 Mo).":"ファイルが大きすぎます（上限8 MB）。","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"オーディオファイルが大きすぎます（上限1 MB）。もっと短い音を選んでください。","Fichye pa w — sere sou telefòn sa a sèlman":"あなたのファイル — このスマホにのみ保存","Fond ekran (tout konvèsasyon) : ":"壁紙（すべての会話）：","Fond ekran an chanje 🖼️":"壁紙を変更しました 🖼️","Fond la retire.":"壁紙を削除しました。","Fond sa a pou konvèsasyon sa a sèlman.":"この壁紙はこの会話のみに適用されます。","Fond sa a pou tout konvèsasyon yo.":"この壁紙はすべての会話に適用されます。","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"写真が大きすぎて壁紙にできません。もっと小さいものを選んでください。","Foto chèn nan chanje ✅":"チャンネル写真を変更しました ✅","Foto chèn nan retire.":"チャンネル写真を削除しました。","Foto estati a":"ステータス写真","Foto gwoup la chanje ✅":"グループ写真を変更しました ✅","Foto gwoup la retire.":"グループ写真を削除しました。","Foto profil la retire.":"プロフィール写真を削除しました。","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"プロフィール写真を変更しました ✅ すべての連絡先に表示されます。","Foto sa a pa ka li. Chwazi yon lòt foto.":"この写真を読み取れません。別の写真を選んでください。","Gade":"視聴","Gwoup":"グループ","Gwoup « ":"グループ「","Itilizatè NEVIATALK":"NEVIATALK ユーザー","Kamera a koupe.":"カメラがオフになりました。","Kamera a louvri.":"カメラがオンになりました。","Kamera/mikwo a pa disponib.":"カメラ/マイクが利用できません。","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"カメラ/マイクが利用できません。ライブのためにアプリに権限を与えてください。","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"カメラ/マイクが利用できません。アプリに権限を与えてください。","Kite live la":"ライブを退出","Klasik":"クラシック","Klasik (pa defo)":"クラシック（デフォルト）","Klòch":"ベル","Koneksyon ak ":"接続：","Konekte":"接続済み","Konekte anvan pou w chanje foto profil ou.":"プロフィール写真を変更するには先にログインしてください。","Konekte anvan.":"先にログインしてください。","Kontak mwen yo":"私の連絡先","Kontak telefòn mwen":"私のスマホ連絡先","Konvèsasyon verouye (":"ロックされた会話（","Konvèsasyon « ":"会話「","Kopye":"コピー","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"録音を聞いて、よければ「ステータスを投稿」をタップしてください。","Kòd konfimasyon an voye.":"確認コードを送信しました。","Kòd la dwe gen 6 chif.":"コードは6桁である必要があります。","Kòd la voye nan email ou a 📧":"コードをメールに送信しました 📧","Live ":"ライブ ","Live la fini.":"ライブが終了しました。","Live la plen (maksimòm ":"ライブは満員です（最大 ","Live mwen":"マイライブ","Live mwen sou ":"私のライブ：","Lyen ":"リンク ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Facebook リンクが無効です（例：https://facebook.com/…/videos/…）。","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"YouTube リンクが無効です（例：https://youtube.com/live/…）。","Lyen an kopye — kole l nan yon mesaj pou voye l.":"リンクをコピーしました — メッセージに貼り付けて送信してください。","Lyen live yo anrejistre ✅":"ライブリンクを保存しました ✅","Lyen telechajman an : ":"ダウンロードリンク：","Melodi dous":"やさしいメロディー","Mesaj la efase.":"メッセージを削除しました。","Mesaj la transfere bay ":"メッセージを転送しました：","Mesaj vokal la twò long.":"音声メッセージが長すぎます。","Mete lyen live ":"ライブリンクを設定 ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"会話をロックするには、先に4桁の PIN を設定してください。","Mikwo a koupe.":"マイクがミュートになりました。","Mikwo a louvri.":"マイクがオンになりました。","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"マイクが利用できません。スマホの設定でアプリにマイク権限を与えて、もう一度お試しください。","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"マイクが利用できません。アプリにマイク権限を与えてください。","Nou voye kòd la nan email ou a (":"コードをメールに送信しました（","Nouvo mesaj de ":"新しいメッセージ：","Nouvo mesaj 🔒":"新しいメッセージ 🔒","Nouvo vèsyon ":"新しいバージョン ","Nwit":"夜","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"スマホの連絡先の中で、まだ誰も NEVIATALK アカウントを持っていません。 ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"ライブ配信中です 🔴 フォロワーに通知が届きます。","Ou ap suiv ":"フォローしました：","Ou ap suiv chèn « ":"チャンネルをフォローしました「","Ou bezwen ":"あと ","Ou bezwen 1000 abòne pou live NEVIATALK.":"NEVIATALK ライブには1000人のフォロワーが必要です。","Ou deja nan yon apèl oswa yon live.":"すでに通話またはライブ中です。","Ou dekonekte.":"ログアウトしました。","Ou gen dènye vèsyon an (":"最新バージョンを使用中です（","Ou ka transfere bay 10 moun maksimòm":"最大10人まで転送できます","Ou kite apèl gwoup la.":"グループ通話を退出しました。","Ou kite gwoup la.":"グループを退出しました。","Ou kite live la.":"ライブを退出しました。","Ou pa nan gwoup sa a ankò.":"もうこのグループのメンバーではありません。","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"30日間 NEVIATALK を使用していません。続けるには再登録してください。","Ou poko konekte.":"まだログインしていません。","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"まだ PIN を設定していません。設定 → 🔒 会話をロック へ進んでください。","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"連絡先の権限を拒否しました。同期するには NEVIATALK に ","Ou sispann suiv ":"フォローを解除しました：","Ou sispann suiv chèn « ":"チャンネルのフォローを解除しました「","Ou sèten ou vle efase mesaj sa a ?":"このメッセージを削除してもよろしいですか？","Ou sèten ou vle efase piblikasyon sa a ?":"この投稿を削除してもよろしいですか？","Ou sèten ou vle kite gwoup « ":"グループを退出してもよろしいですか「","Ouvri":"開く","PIN aktif · ":"PIN 有効 · ","PIN lan chanje 🔒":"PIN を変更しました 🔒","PIN lan mete 🔒":"PIN を設定しました 🔒","PIN lan pa bon. Eseye ankò (":"PIN が間違っています。もう一度お試しください（","PIN lan pa bon. Rete tann ":"PIN が間違っています。お待ちください ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN を削除しました。会話のロックは解除されました。","Pa gen diskisyon ki koresponn ak rechèch la.":"検索に一致するチャットがありません。","Pa gen lòt manm nan gwoup la pou w rele.":"グループ内に電話できる他のメンバーがいません。","Pa ka jwenn sèvè a (":"サーバーに接続できません（","Pa ka kopye tèks la.":"テキストをコピーできません。","Pa ka pataje live la kounye a. Verifye koneksyon w.":"今はライブを共有できません。接続を確認してください。","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"スマホに着信音を保存できません（空き容量不足？）。","Pa ka verifye abòne w yo kounye a.":"今はフォロワーを確認できません。","Pa ka verifye aktyalizasyon an : ":"アップデートを確認できません：","Pa w":"あなたのもの","Patisipan : ":"参加者：","Peze epi antre PIN ou pou w wè yo":"タップして PIN を入力して表示","Piblikasyon an efase.":"投稿を削除しました。","Piblikasyon an parèt nan chèn nan ✅":"投稿がチャンネルに表示されました ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"まだ誰もフォローしていません。連絡先プロフィールを開いて「フォロー」をタップしてください。","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"まだフォロワーがいません。友達に NEVIATALK を共有してフォローしてもらいましょう！","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"まだチャットがありません。右下の緑のボタンをタップして開始 ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"まだ他の登録ユーザーがいません。友達を招待して NEVIATALK をインストールし、","Pwason":"魚","Retire ":"削除：","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"PIN を削除しますか？ロックされた会話はすべて解除されます。","Retire chwa a (retounen sou Klasik)":"選択を削除（クラシックに戻す）","Retire kontak la":"連絡先を削除","Retire sonri espesyal la (retounen sou pa defo a)":"専用着信音を削除（デフォルトに戻す）","Ritm":"リズム","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"これはあなた自身の番号です — 自分を追加する必要はありません。","Sesyon w ekspire. Enskri ankò pou kontinye.":"セッションが期限切れです。続けるには再登録してください。","Sinkronizasyon an pa mache : ":"同期が動作していません：","Sinkronizasyon fini : ":"同期完了：","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"同期完了：連絡先の中でまだ誰も NEVIATALK にいません。","Sinkronizasyon kontak la dezaktive.":"連絡先の同期をオフにしました。","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"連絡先の同期は Android アプリでのみ動作し、","Sispann suiv":"フォロー解除","Sispann tès la":"テストを停止","Solèy kouche":"夕日","Solèy leve":"日の出","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"音の準備ができました — 「着信音を保存」をタップしてください。このスマホにのみ保存されます。","Son entegre NEVIATALK":"NEVIATALK 内蔵サウンド","Son pa m":"私の音","Son sa a ap sone lè ":"次の人が電話したときに鳴ります：","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"専用着信音のないすべての通話でこの音が鳴ります。▶ をタップして音をテストしてください。","Sonri a anrejistre : ":"着信音を保存しました：","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"専用着信音を削除しました — この連絡先の通話ではデフォルトの着信音が使われます。","Sonri pa defo : ":"デフォルトの着信音：","Sonri pa defo a retounen sou Klasik.":"デフォルトの着信音はクラシックに戻りました。","Suiv an retou":"フォローバック","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"受信箱（と迷惑メール）を確認して、ここに6桁のコードを入力してください：","Telechajman an kòmanse ⬇️ ":"ダウンロードを開始しました ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"新しいバージョンのダウンロードが始まります…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"スマホにこの音を保存する空き容量がありません。もっと小さいものを選んでください。","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"このスマホ/ブラウザは安全な PIN に対応していません。","Teste ":"テスト：","Ti pwen":"ドット","Tout itilizatè NEVIATALK":"すべての NEVIATALK ユーザー","Transfere bay ":"転送先：","Transfè a pa mache. Eseye ankò.":"転送できませんでした。もう一度お試しください。","Twòp PIN ki pa bon. Rete tann ":"PIN の間違いが多すぎます。お待ちください ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"インターネット接続と、設定内のサーバーアドレスを確認してください。","Verifye koneksyon w epi peze ↻ anlè a.":"接続を確認して、上部の ↻ をタップしてください。","Videyo a pa ka li. Chwazi yon lòt videyo.":"動画を読み取れません。別の動画を選んでください。","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"動画が大きすぎます（上限約8 MB）。もっと短いものを選んでください。","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"ダウンロードリンクを送って、アプリをインストールして登録してもらいましょう：","Vyolèt":"紫","Vèsyon ou genyen an : <strong>":"あなたのバージョン：<strong>","Vèt fonse":"濃い緑","Wouj fonse":"濃い赤","Wè profil ":"プロフィールを表示：","Yon moun":"誰か","Yè":"昨日","anons live":"ライブのお知らせ","ap ekri…":"入力中…","chèn ou a":"あなたのチャンネル","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"電話番号で登録すれば — 自動的にここに表示されます。","estati w":"あなたのステータス","foto pa w":"あなたの写真","gen ":"","jodi a ":"今日 ","kounye a":"今","mande administratè a ba w kòd la.":"管理者にコードを聞いてください。","pa defo":"デフォルト","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"ブラウザでは使えません。NEVIATALK APK をインストールして使ってください。","pèmisyon li kontak telefòn ou yo lè l mande w.":"求められたときに、スマホの連絡先を読む権限を与えてください。","pèsonalize":"カスタム","solèy":"太陽","sou NEVIATALK. Ou manke ":" NEVIATALK で。あと ","yo nan seksyon « Kontak telefòn mwen » an.":" 「私のスマホ連絡先」セクションにあります。","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"新しいメッセージを始めるか、友達を NEVIATALK に招待してください。","⏹️ Sispann anrejistreman an":"⏹️ 録音を停止","⚽ Aktivite":"⚽ アクティビティ","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ NEVIATALK でライブできます！タイトルを入力して「ライブを開始」をタップしてください。","✏️ Tèks":"✏️ テキスト","❤️ Senbòl":"❤️ シンボル","➡️ Moun l ap swiv":"➡️ フォロー中","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ 今すぐアップデート（バージョン ","🆕 Nouvo vèsyon ":"🆕 新しいバージョン ","🍔 Manje":"🍔 食べ物","🎤 Audio":"🎤 オーディオ","🎤 Vwa":"🎤 音声","🎬 Videyo":"🎬 動画","🐶 Bèt/Nati":"🐶 動物/自然","👋 Moun":"👋 人","👥 Abòne":"👥 フォロワー","👥 Gwoup · ":"👥 グループ · ","💡 Objè":"💡 物","📄 Dokiman":"📄 ファイル","📷 Foto":"📷 写真","🔒 Chanje PIN":"🔒 PIN を変更","🔒 Retire PIN":"🔒 PIN を削除","🔓 Deverouye konvèsasyon":"🔓 会話のロックを解除","🔔 Sonri ":"🔔 着信音 ","🔔 Sonri pa defo":"🔔 デフォルトの着信音","🔴 An dirèk — ":"🔴 ライブ中 — ","🔴 Kòmanse live (":"🔴 ライブを開始（","🔴 Mwen an live sou ":"🔴 ライブ配信中：","😀 Figi":"😀 顔","🚗 Vwayaj":"🚗 旅行","30 jou":"30日","Admin":"管理者","Facebook":"Facebook","Live":"ライブ","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 言語","Lang app la":"アプリの言語","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"アプリで使う言語を選んでください。変更はすぐに反映され、アプリを再起動する必要はありません。","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK バージョン 1.7.2 — 同じアプリを持つ人とリアルタイムで話せます。1.7.2 の新機能：設定内の言語設定（Kreyòl Ayisyen、Français、English）。以前の機能：名前のみ表示、連絡先ごとの着信音、グループ通話、会話ロック、フォロワー、ライブ。",") ✅ Kòmanse live la nan app ":") ✅ 次のアプリでライブを開始：","Telechaje dokiman an":"ファイルをダウンロード","Telechaje foto a":"写真をダウンロード","Telechaje vwa a":"音声をダウンロード","Efase piblikasyon an":"投稿を削除","🔒 Gwoup verouye":"🔒 ロックされたグループ","Li":"既読","Rive":"配信済み","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK バージョン 1.8.0 — 同じアプリを持つ人とリアルタイムで話せます。1.8.0 の新機能：連絡先のブロックとブラックリスト、ステータスのプライバシー、ステータスの再共有とメンション、15分以内のメッセージ編集、テキストフォントとアプリの色。以前の機能：NEVIATALK ロゴ、言語設定、名前のみ表示、連絡先ごとの着信音、グループ通話、会話ロック、フォロワー、ライブ。","🚫 Bloke kontak la":"🚫 連絡先をブロック","✅ Debloke kontak la":"✅ ブロックを解除","🚫 Lis nwa":"🚫 ブラックリスト","Debloke":"ブロック解除","🚫 Mesaj kache":"🚫 非表示のメッセージ","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"ブロックした人は、あなたにメッセージや電話ができなくなり、連絡先やチャットにも表示されなくなります。","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"グループでは、ブロックした人のメッセージはあなたの画面でのみ非表示になります。他のメンバーには引き続き表示されます。","Poko gen moun ou bloke.":"まだ誰もブロックしていません。","Wè epi debloke moun ou te bloke yo.":"ブロックした人を見て、ブロックを解除できます。"," moun bloke":" 人をブロック中","Bloke ":"ブロック："," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"？この人はあなたにメッセージや電話ができなくなり、連絡先やチャットにも表示されなくなります。グループでは、その人のメッセージはあなたの画面で非表示になります。設定 → 🚫 ブラックリスト からいつでもブロックを解除できます。","Debloke ":"ブロック解除："," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"？この人は再びあなたにメッセージや電話ができるようになります。","Ou bloke ":"ブロックしました：","Ou debloke ":"ブロックを解除しました：",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":"。設定 → 🚫 ブラックリスト でブロックを解除すると、再び話せるようになります。","👁 Vi prive estati":"👁 ステータスのプライバシー","👁 Vi prive estati : ":"👁 ステータスのプライバシー：","👁 Odyans : ":"👁 公開範囲：","Chwazi odyans estati a":"ステータスの公開範囲を選択","Tout moun":"全員","Eksepte...":"…を除く","Sèlman...":"…のみ","Tout moun ki gen NEVIATALK ka wè estati w yo.":"NEVIATALK の全員があなたのステータスを見ることができます。","Sèlman kontak ou yo ka wè estati w yo.":"あなたの連絡先だけがステータスを見ることができます。","Tout moun eksepte moun ou chwazi yo.":"選んだ人を除く全員。","Sèlman moun ou chwazi yo ka wè estati w yo.":"選んだ人だけがあなたのステータスを見ることができます。","Chwazi ki moun ki ka wè estati w yo.":"誰がステータスを見られるか選んでください。","Eksepte ":"除外：","Sèlman ":"のみ："," kontak":" 件の連絡先","Eksepte moun sa yo":"これらの人を除く","Sèlman moun sa yo":"これらの人のみ","Moun ou chwazi yo pa ap wè estati w yo.":"選んだ人はあなたのステータスを見られません。","Sèlman moun ou chwazi yo ap wè estati w yo.":"選んだ人だけがあなたのステータスを見ます。","Chwazi omwen yon kontak pou « Sèlman... ».":"「…のみ」には少なくとも1人の連絡先を選んでください。","Vi prive estati a anrejistre ✅":"ステータスのプライバシーを保存しました ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"テキスト、写真、オーディオ、動画のステータスを投稿できます（写真と動画はギャラリーから）。プライバシーボタンで見られる人を選んでください。24時間後に自動的に消えます。","@ Mansyone":"@ メンション","Mansyone nan estati a":"ステータスでメンション","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"メンションしたい連絡先とグループを選んでください。通知が届きます。","Retire mansyon an":"メンションを削除"," mansyone w nan estati li 📣":" がステータスであなたをメンションしました 📣"," mansyone gwoup ":" がグループをメンションしました："," nan estati li 📣":" ステータスで 📣","Gwoup sa a pa disponib.":"このグループは利用できません。","↪️ Repataje":"↪️ 再共有","↪️ Repataje depi":"↪️ 再共有元","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"ステータスを再共有しました ✅ あなたのステータスに表示されています。","Ap repataje…":"再共有中…","✏️ Modifye":"✏️ 編集","✏️ Modifye mesaj la":"✏️ メッセージを編集","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"送信後15分以内であればメッセージを編集できます。","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"15分が過ぎました：このメッセージはもう編集できません。","Anrejistre":"保存","Ap anrejistre…":"保存中…","Mesaj la pa ka vid.":"メッセージは空にできません。","Mesaj la modifye ✅":"メッセージを編集しました ✅","modifye":"編集済み","🔤 Polis":"🔤 フォント","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"お気に入りのフォントと文字サイズを選んでください。アプリ全体に適用されます。","Defò":"デフォルト","Serif":"セリフ","Monospace":"等幅","Awondi":"丸み","Elegan":"エレガント","Gwosè tèks":"文字サイズ","Gwosè tèks : Ti":"文字サイズ：小","Gwosè tèks : Nòmal":"文字サイズ：標準","Gwosè tèks : Gwo":"文字サイズ：大","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"こんにちは！これは NEVIATALK のテキスト例です。","🎨 Koulè app la":"🎨 アプリの色","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"スマホキーボード自体の色はスマホの設定によります。ここでは、メッセージ入力バーも含め、NEVIATALK の色を変更します。","Mov":"紫","Vèt":"緑","Ble":"青","Woz":"ピンク","Oranj":"オレンジ","Wouj":"赤","Fini":"完了"," chwazi":" 件選択中","Peyi ou":"あなたの国","Peyi moun nan":"相手の国","Kòd peyi a":"国番号","Egzanp : +351":"例：+351","Egzanp : 3456 7890":"例：3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"どの国からでも、番号とメールアドレスで登録できます。国を選んで、国番号なしで番号を入力してください。すでに + 付きの完全な番号を入力している場合は、そのまま使います。","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"どの国の人でも、その人の番号で追加できます。相手の国を選んで、国番号なしで番号を入力してください。すでに + 付きの完全な番号を入力している場合は、そのまま使います。","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"選んだ国に合った有効な電話番号を入力してください。","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"国番号（例：+351）と有効な電話番号を入力してください。","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"相手の名前と、選んだ国に合った有効な電話番号を入力してください。","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"国番号（例：+351）と相手の番号を入力してください。","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK バージョン 1.8.1 — 同じアプリを持つ人とリアルタイムでチャットできます。1.8.1 の新機能：国選択付きの国際登録により、どの国の人も自分の番号とメールアドレスを使えます。以前の機能：連絡先のブロックとブラックリスト、ステータスのプライバシー、ステータスの再共有とメンション、15分以内のメッセージ編集、テキストフォント、アプリの色、NEVIATALK ロゴ、言語設定、名前のみ表示、連絡先ごとの着信音、グループ通話、会話ロック、フォロワー、ライブ。","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK バージョン 1.9.0 — 同じアプリを持つ人とリアルタイムでチャットできます。1.9.0 の新機能：13言語 — Kreyòl Ayisyen（デフォルト）、Français、English、Español、Português、Deutsch、Italiano、Nederlands、العربية、中文、日本語、한국어、Русский — 誰でもアプリを自分の地域の言語に設定できます。以前の機能：国選択付きの国際登録、連絡先のブロックとブラックリスト、ステータスのプライバシー、ステータスの再共有とメンション、15分以内のメッセージ編集、テキストフォント、アプリの色、NEVIATALK ロゴ、名前のみ表示、連絡先ごとの着信音、グループ通話、会話ロック、フォロワー、ライブ。"};
I18N_DICT.ko = {"0 chwazi / 10":"0개 선택됨 / 10","0 manm chwazi":"멤버 0명 선택됨","Abòne":"팔로워","Adrès sèvè NEVIATALK la":"NEVIATALK 서버 주소","Ajoute estati":"상태 추가","Ajoute kontak":"연락처 추가","Ajoute kontak la":"연락처 추가하기","Aktalizasyon":"업데이트","Anile":"취소","Anrejistre adrès la":"주소 저장","Anrejistre lyen yo":"링크 저장","Anrejistre sonri a":"벨소리 저장","Anviwònman":"설정","Ap chaje estati yo…":"상태 불러오는 중…","Ap chaje…":"불러오는 중…","Ap sone…":"벨이 울리는 중…","Ap verifye abòne w yo…":"팔로워 확인 중…","Apre ›":"다음 ›","Apèl":"통화","Apèl ap antre…":"수신 통화…","Apèl gwoup":"그룹 통화","Apèl gwoup ap antre…":"그룹 통화 수신 중…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"그룹 멤버와의 회의 통화 — 최대 4명.","Apèl videyo":"영상 통화","Apèl vwa":"음성 통화","Audio":"오디오","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"관리자님이 다른 주소를 알려줄 때만 이 주소를 바꾸세요. 저장하면 앱이 다시 시작돼요.","Chanje nimewo a":"번호 변경","Chwazi jiska 10 moun oswa gwoup.":"최대 10명의 사람이나 그룹을 선택하세요.","Chèn li yo":"이 사람의 채널","Dekonekte":"로그아웃","Dekouvri epi swiv chèn yo":"채널을 찾아 팔로우하기","Deskripsyon":"설명","Di sa chèn nan ye…":"채널을 소개해 주세요…","Diskisyon":"채팅","Efase":"삭제","Efase estati a":"상태 삭제","Efase tout bagay apre 24 èdtan":"24시간 후 모두 삭제","Egzanp : +509 3456 7890":"예: +509 3456 7890","Egzanp : Fanmi an":"예: 우리 가족","Egzanp : Marie":"예: Marie","Egzanp : Nouvèl NEVIATALK":"예: NEVIATALK 뉴스","Egzanp : Pale sou fanmi an":"예: 가족 이야기","Egzanp : RICKS":"예: RICKS","Egzanp : non@egzanp.com":"예: name@example.com","Ekri estati ou a isit la…":"여기에 상태를 써 주세요…","Ekri yon mesaj…":"메시지를 입력하세요…","Ekri yon piblikasyon…":"게시물을 입력하세요…","Email ou":"내 이메일","Emoji":"이모지","Enfòmasyon gwoup":"그룹 정보","Estati":"상태","Estati foto":"사진 상태","Fini live la":"라이브 종료","Fond ekran":"채팅 배경","Fond ekran : pa defo":"채팅 배경: 기본","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"이 배경은 모든 대화에 적용돼요. 대화 안의 ⋮ 메뉴에서 한 대화에만 특별한 배경을 설정할 수도 있어요.","Foto":"사진","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"휴대폰 갤러리에서 가져온 사진이에요. 게시하기 전에 확인해 보세요.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"프로필 사진은 연락처, 대화, 상태에서 이름 옆에 표시돼요. 언제든 바꿀 수 있어요.","Fèmen":"닫기","Fèmen emoji yo":"이모지 닫기","Kite apèl la":"통화 나가기","Kite gwoup la":"그룹 나가기","Konfidansyalite":"개인정보","Konfime epi kreye kont mwen":"확인하고 내 계정 만들기","Konsènan":"정보","Kont mwen an":"내 계정","Kontak":"연락처","Koupe kamera a":"카메라 끄기","Koupe mikwo a":"마이크 음소거","Kreye chèn nan":"채널 만들기","Kreye gwoup la":"그룹 만들기","Kòd konfimasyon":"인증 코드","Kòd konfimasyon an ap rive nan email ou a.":"인증 코드가 이메일로 도착할 거예요.","L ap swiv":"팔로잉","Live NEVIATALK ak live moun w ap swiv yo":"NEVIATALK 라이브와 팔로우하는 사람들의 라이브","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"NEVIATALK 라이브는 휴대폰에서 바로 방송돼요 (최대 시청자 10명). 더 많은 사람에게는 YouTube/Facebook에서 라이브를 하고 링크를 여기에 공유하세요.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"YouTube/Facebook 라이브는 YouTube나 Facebook 앱에서 해요. NEVIATALK에서는 라이브를 알리고 팔로워에게 링크를 공유해요 (내 채널과 내 상태에서).","Live k ap fèt kounye a":"지금 진행 중인 라이브","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"라이브는 YouTube나 Facebook 앱에서 해요. NEVIATALK에서는 라이브를 알리고 팔로워에게 링크를 공유해요.","Live pa m (NEVIATALK)":"내 라이브 (NEVIATALK)","Lyen live Facebook mwen":"내 Facebook 라이브 링크","Lyen live YouTube mwen":"내 YouTube 라이브 링크","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"켜면 앱이 휴대폰 연락처에서 이미 NEVIATALK 계정이 있는 사람을 찾아, 저장한 이름으로 연락처 목록에 표시해요.","Maksimòm 4 moun":"최대 4명","Manm yo":"멤버","Meni":"메뉴","Meni konvèsasyon":"대화 메뉴","Mesaj":"메시지","Mesaj vokal":"음성 메시지","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"메시지는 24시간 후 서버에서 자동으로 삭제돼요.","Moun ki gen NEVIATALK":"NEVIATALK을 사용하는 사람들","Moun sa a poko gen chèn.":"이 사람은 아직 채널이 없어요.","Navigasyon prensipal":"주요 탐색","Nimewo telefòn li":"상대방 전화번호","Nimewo telefòn ou":"내 전화번호","Non chèn nan":"채널 이름","Non gwoup la":"그룹 이름","Non moun nan":"상대방 이름","Non ou":"내 이름","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"6자리 코드를 이메일로 보냈어요. 여기에 입력하세요:","Nouvo chèn":"새 채널","Nouvo mesaj":"새 메시지","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"연락처마다 특별한 벨소리를 설정할 수도 있어요: 대화를 열고 ⋮를 누른 다음 «🔔 이 연락처의 벨소리»를 누르세요.","Ou poko mete PIN.":"아직 PIN을 설정하지 않았어요.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"PIN과 잠긴 대화 목록은 이 휴대폰에만 저장돼요. 잠긴 대화는 채팅 목록에 표시되지 않아요. 보려면 PIN이 필요해요.","Pa gen anyen ki koresponn ak rechèch la.":"검색과 일치하는 항목이 없어요.","Pa gen kontak ki koresponn ak rechèch la.":"검색과 일치하는 연락처가 없어요.","Pa gen konvèsasyon verouye.":"잠긴 대화가 없어요.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"팔로우하는 사람들 중 지금 라이브 중인 사람이 없어요.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"같은 앱을 사용하는 사람들과 이야기하세요: 텍스트, 음성, 이미지, 문서, 영상 통화.","Paramèt sèvè a":"서버 설정","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"버튼을 눌러 목소리를 녹음하세요. 게시하기 전에 들어볼 수 있어요.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"준비되면 초록색 버튼을 누르고, 파일을 다운로드한 다음 설치하세요. 계정과 메시지는 그대로 남아요.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"텍스트를 길게 눌러 원하는 부분을 선택한 다음 복사하세요.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"«업데이트 확인»을 눌러 새 버전이 있는지 확인하세요.","Pibliye":"게시","Pibliye estati a":"상태 게시","Pibliye foto, videyo oswa audio":"사진, 동영상 또는 오디오 게시","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"텍스트, 사진, 오디오 또는 동영상 상태를 게시하세요 (사진과 동영상은 갤러리에서 가져와요). NEVIATALK을 사용하는 모두가 볼 수 있고, 24시간 후 자동으로 사라져요.","Poko gen chèn. Kreye premye chèn nan !":"아직 채널이 없어요. 첫 채널을 만들어 보세요!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"아직 채널이 없어요. 위의 ➕를 눌러 첫 채널을 만들어 보세요!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"아직 채팅이 없어요. 오른쪽 아래 초록색 버튼을 눌러 새 메시지를 시작하거나, 친구들을 초대해 NEVIATALK을 설치하게 하세요.","Poko gen estati. Pibliye premye estati pa w la !":"아직 상태가 없어요. 내 첫 상태를 게시해 보세요!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"아직 통화할 연락처가 없어요. 다른 사람들이 NEVIATALK에 가입하면 통화 버튼과 함께 여기에 표시돼요.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"아직 가입한 다른 사람이 없어요. 친구들을 초대해 NEVIATALK을 설치하고 전화번호로 가입하게 하세요 — 여기에 자동으로 표시돼요.","Poko gen moun ki wè estati sa a.":"아직 아무도 이 상태를 보지 않았어요.","Poko gen piblikasyon nan chèn sa a.":"이 채널에는 아직 게시물이 없어요.","Profil":"프로필","Profil mwen":"내 프로필","Rafrechi":"새로고침","Rakwoché":"통화 종료","Refize":"거절","Rele yon kontak an vwa oswa videyo":"연락처에게 음성 또는 영상 통화하기","Reponn":"받기","Retire PIN lan":"PIN 제거","Retire fond la":"배경 제거","Retire foto a":"사진 제거","Retire sonri espesyal la":"특별 벨소리 제거","Retounen":"뒤로","Sa w vle di a":"하고 싶은 말","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"채널 주인만 여기에 게시할 수 있어요. 게시물은 읽을 수 있어요.","Sinkronize kontak telefòn mwen":"내 휴대폰 연락처 동기화","Son an lè w ap rele epi lè yon apèl ap antre.":"전화를 걸 때와 전화가 올 때 나는 소리예요.","Son apèl":"통화 소리","Son pèsonèl la sere sou telefòn sa a sèlman.":"개인 소리는 이 휴대폰에만 저장돼요.","Soneri apèl":"통화 벨소리","Sonri pa defo : Klasik":"기본 벨소리: 클래식","Suiv":"팔로우","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"채널을 팔로우해 게시물을 받거나, 내 채널을 만들어 보세요.","Sèvè a":"서버","Telechaje":"다운로드","Telechaje estati a":"상태 다운로드","Teste son an":"소리 테스트","Tit live la":"라이브 제목","Tout kontak ou yo deja nan gwoup la.":"모든 연락처가 이미 그룹에 있어요.","Transfere":"전달","Tèks":"텍스트","Verifye aktyalizasyon":"업데이트 확인","Vibre pandan l ap sone":"벨이 울릴 때 진동","Videyo":"동영상","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"휴대폰 갤러리에서 가져온 동영상입니다 (제한 ~8MB). 게시하기 전에 확인해 보세요.","Voye":"보내기","Voye foto oswa dokiman":"사진 또는 문서 보내기","Voye kòd konfimasyon an":"인증 코드 보내기","Voye vwa a":"음성 보내기","Yo ap reverouye lè w fèmen app la":"앱을 닫으면 다시 잠겨요","Yo disparèt apre 24 èdtan":"24시간 후 사라져요","— ap anrejistre…":"— 녹음 중…","‹ Anvan":"‹ 이전","↪️ Transfere":"↪️ 전달","↪️ Transfere bay…":"↪️ 전달 대상…","⚙️ Anviwònman":"⚙️ 설정","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ 내 YouTube/Facebook 링크 설정","✏️ Estati tèks":"✏️ 텍스트 상태","➕ Ajoute kontak":"➕ 연락처 추가","➕ Ajoute manm":"➕ 멤버 추가","➕ Nouvo chèn":"➕ 새 채널","➡️ Moun m ap swiv":"➡️ 내가 팔로우하는 사람들","⬇️ Mete ajou kounye a":"⬇️ 지금 업데이트","⬇️ Telechaje":"⬇️ 다운로드","⭕ Estati":"⭕ 상태","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 새 버전을 사용할 수 있어요. 준비되면 업데이트하세요 — 기다리는 동안 앱은 평소대로 계속 작동해요.","🎤 Estati audio":"🎤 오디오 상태","🎬 Estati videyo":"🎬 동영상 상태","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 내 소리 선택 (오디오 파일, 최대 1MB)","👁 0 moun wè l":"👁 0명이 봤어요","👁 Moun ki wè estati a":"👁 상태를 본 사람들","👤 Profil kontak la":"👤 연락처 프로필","👥 Abòne m yo":"👥 내 팔로워","👥 Enfòmasyon gwoup":"👥 그룹 정보","👥 Kontak":"👥 연락처","👥 Nouvo gwoup":"👥 새 그룹","💬 Voye mesaj":"💬 메시지 보내기","📋 Kopye":"📋 복사","📋 Kopye tout tèks la":"📋 전체 텍스트 복사","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 그룹 음성 통화 (최대 4명)","📢 Chèn":"📢 채널","📢 Nouvo chèn":"📢 새 채널","📤 Pataje live Facebook mwen":"📤 내 Facebook 라이브 공유","📤 Pataje live YouTube mwen":"📤 내 YouTube 라이브 공유","📤 Pataje lyen telechajman an":"📤 다운로드 링크 공유","📷 Chanje foto chèn nan":"📷 채널 사진 변경","📷 Chanje foto gwoup la":"📷 그룹 사진 변경","📷 Chanje foto profil":"📷 프로필 사진 변경","📷 Estati foto":"📷 사진 상태","📷 Mete foto pa m":"📷 내 사진 설정","📷 Profil mwen":"📷 내 프로필","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 그룹 영상 통화 (최대 4명)","🔍 Chèche kontak…":"🔍 연락처 검색…","🔍 Chèche…":"🔍 검색…","🔒 Konvèsasyon verouye":"🔒 잠긴 대화","🔒 Mete PIN":"🔒 PIN 설정","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 대화 잠그기","🔔 Chwazi sonri pa defo a":"🔔 기본 벨소리 선택","🔔 Sonri":"🔔 벨소리","🔔 Sonri kontak sa a":"🔔 이 연락처의 벨소리","🔤 Seleksyone tèks":"🔤 텍스트 선택","🔴 Kòmanse anrejistre":"🔴 녹음 시작","🔴 Kòmanse live":"🔴 라이브 시작","🔴 Live":"🔴 라이브","🔴 Live YouTube / Facebook":"🔴 YouTube / Facebook 라이브","🔴 Live — kòmanse oswa gade yon live":"🔴 라이브 — 라이브 시작하거나 보기","🖼️ Chanje fond ekran":"🖼️ 채팅 배경 변경","🖼️ Fond ekran":"🖼️ 채팅 배경","🗑️ Efase":"🗑️ 삭제","😊 Emoji":"😊 이모지","🚪 Kite gwoup la":"🚪 그룹 나가기"," (maksimòm 4 moun)…":" (최대 4명)…"," (ou)":" (나)"," abòne":"명의 팔로워"," abòne obligatwa)":"명의 팔로워 필요)"," abòne pou live NEVIATALK":"명의 팔로워가 NEVIATALK 라이브에 필요해요"," abòne pou w fè live dirèkteman ":"명의 팔로워가 있어야 바로 라이브를 할 수 있어요 "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":"명의 팔로워가 필요해요. 그동안 YouTube/Facebook에서 라이브를 하고 링크를 여기에 공유할 수 있어요."," ajoute nan gwoup la ✅":"님이 그룹에 추가됐어요 ✅"," ajoute nan kontak ou yo ✅":"님이 연락처에 추가됐어요 ✅"," antre nan apèl gwoup la.":"님이 그룹 통화에 참여했어요."," antre nan live la 🔴":"님이 라이브에 참여했어요 🔴"," ap ekri…":"님이 입력 중…"," ap envite w nan yon apèl gwoup ":"님이 그룹 통화에 초대했어요 "," ap fè live : ":"님이 라이브 중이에요: "," chwazi / 10":"개 선택됨 / 10"," disponib — peze bouton vèt la lè w pare.":" 사용 가능 — 준비되면 초록색 버튼을 누르세요."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" 사용 가능해요. 준비되면 업데이트하세요 — 기다리는 동안 앱은 평소대로 계속 작동해요."," espektatè":"명의 시청자"," espektatè · maksimòm ":"명의 시청자 · 최대 "," espektatè).":"명의 시청자)."," estati · ":"개의 상태 · "," kite apèl gwoup la.":"님이 그룹 통화를 나갔어요."," kontak jwenn sou NEVIATALK.":"개의 연락처를 NEVIATALK에서 찾았어요."," kontak telefòn ou gen kont NEVIATALK deja — ":"개의 휴대폰 연락처에 이미 NEVIATALK 계정이 있어요 — "," kontak telefòn ou sou NEVIATALK.":"개의 휴대폰 연락처가 NEVIATALK에 있어요."," konvèsasyon verouye (sou telefòn sa a sèlman).":"개의 잠긴 대화 (이 휴대폰에만)."," kounye a ! Vin gade : ":" 지금 라이브 중이에요! 보러 오세요: "," koupe.":" 꺼졌어요."," kòmanse suiv ou !":"님이 팔로우하기 시작했어요!"," la pa valab. Verifye l nan Anviwònman.":"은(는) 유효하지 않아요. 설정에서 확인하세요."," la.":"."," manm":"명의 멤버"," manm chwazi":"명의 멤버 선택됨"," minit":"분 전"," moun ap swiv":"명 팔로잉"," moun ap swiv · ":"명 팔로잉 · "," moun l ap swiv":"명 팔로잉"," moun wè estati sa a":"명이 이 상태를 봤어요"," moun wè l":"명이 봤어요"," moun · maksimòm 4 moun":"명 · 최대 4명"," moun/gwoup ✅":"명/그룹 ✅"," nan gwoup ":" 그룹에서 "," nan gwoup la":" 그룹에서"," nan gwoup la ?":" 그룹에서?"," nan yon gwoup":" 그룹에서"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" 링크를 먼저 설정하세요 (설정 → 🔴 YouTube/Facebook 라이브)."," ou a pataje (":" 공유됨 ("," pa ka antre : apèl la plen (maksimòm 4 moun).":"님은 참여할 수 없어요: 통화가 가득 찼어요 (최대 4명)."," pa pase.":" 통화가 연결되지 않았어요."," poko gen kont NEVIATALK ak nimewo sa a. ":"님은 이 번호로 아직 NEVIATALK 계정이 없어요. "," refize apèl gwoup la.":"님이 그룹 통화를 거절했어요."," rele w. Peze ▶ pou w teste yon son.":"님이 전화하고 있어요. ▶를 눌러 소리를 테스트하세요."," retire nan gwoup la.":"님이 그룹에서 제거됐어요."," retire nan kontak ou yo.":"님이 연락처에서 제거됐어요."," segonn.":"초."," · Dènye modifikasyon : ":" · 마지막 수정: "," · ap tann lòt manm yo…":" · 다른 멤버를 기다리는 중…"," » kreye ✅":"» 생성됨 ✅"," » la ?":"»요?"," » la deverouye 🔓":"» 잠금 해제됨 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» 잠김 🔒 채팅 목록에 표시되지 않아요."," » la ✅":"» ✅"," » la.":"»."," èdtan":"시간 전"," — peze pou w gade":" — 눌러서 보기","<br>Dènye vèsyon an : <strong>":"<br>최신 버전: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>최신 버전을 사용 중이에요 ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 새 버전이 있어요! 준비되면 큰 초록색 «지금 업데이트» 버튼을 누르세요.","Adrès la dwe kòmanse ak https://":"주소는 https://로 시작해야 해요","Adrès sèvè a anrejistre. App la ap rekòmanse…":"서버 주소가 저장됐어요. 앱이 다시 시작돼요…","Aktive : mesaj yo ap efase apre 24 èdtan.":"켜짐: 메시지는 24시간 후 삭제돼요.","An liy":"온라인","Anrejistre vwa w anvan.":"먼저 목소리를 녹음하세요.","Anrejistreman an vid. Eseye ankò.":"녹음이 비어 있어요. 다시 시도하세요.","Antre PIN 4 chif ou a.":"4자리 PIN을 입력하세요.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"여기에 6자리 코드를 입력하세요. 아직 받지 못했다면, ","Antre menm PIN lan ankò pou w konfime.":"확인을 위해 같은 PIN을 다시 입력하세요.","Ap anrejistre foto a…":"사진 저장 중…","Ap envite manm gwoup la… (maksimòm 4 moun)":"그룹 멤버 초대 중… (최대 4명)","Ap konekte ak live ":"라이브에 연결 중 ","Ap konekte…":"연결 중…","Ap konfime…":"확인 중…","Ap kreye chèn nan…":"채널 만드는 중…","Ap kreye gwoup la…":"그룹 만드는 중…","Ap kòmanse live la…":"라이브 시작 중…","Ap pibliye…":"게시 중…","Ap transfere…":"전달 중…","Ap verifye…":"확인 중…","Ap voye kòd la…":"코드 보내는 중…","Apèl gwoup la anile.":"그룹 통화가 취소됐어요.","Apèl gwoup la plen (maksimòm 4 moun).":"그룹 통화가 가득 찼어요 (최대 4명).","Apèl gwoup videyo (maksimòm 4 moun)":"그룹 영상 통화 (최대 4명)","Apèl gwoup vwa (maksimòm 4 moun)":"그룹 음성 통화 (최대 4명)","Apèl la anile.":"통화가 취소됐어요.","Apèl la fini.":"통화가 종료됐어요.","Apèl la koupe.":"통화가 끊겼어요.","Apèl videyo ak ":"영상 통화: ","Apèl videyo ap antre…":"영상 통화 수신 중…","Apèl vwa ak ":"음성 통화: ","Apèl vwa ap antre…":"음성 통화 수신 중…","Ble fonse":"진한 파랑","Byenveni sou NEVIATALK, ":"NEVIATALK에 오신 것을 환영해요, ","Chwazi omwen yon manm pou gwoup la.":"그룹 멤버를 한 명 이상 선택하세요.","Chwazi omwen yon moun oswa yon gwoup.":"사람이나 그룹을 하나 이상 선택하세요.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"4자리 PIN을 선택하세요. 이 휴대폰에만 저장돼요.","Chwazi yon fichye audio (mp3, ogg, wav…).":"오디오 파일(mp3, ogg, wav…)을 선택하세요.","Chwazi yon fichye videyo nan galri a.":"갤러리에서 동영상 파일을 선택하세요.","Chwazi yon foto (imaj) nan galri a.":"갤러리에서 사진(이미지)을 선택하세요.","Chwazi yon foto (imaj) pou foto profil la.":"프로필 사진으로 쓸 사진(이미지)을 선택하세요.","Chwazi yon foto (imaj).":"사진(이미지)을 선택하세요.","Chwazi yon foto anvan.":"먼저 사진을 선택하세요.","Chwazi yon foto, yon videyo oswa yon audio.":"사진, 동영상 또는 오디오를 선택하세요.","Chwazi yon videyo anvan.":"먼저 동영상을 선택하세요.","Chèn NEVIATALK":"NEVIATALK 채널","Chèn « ":"채널 «","Dans":"댄스","De PIN yo pa menm. Rekòmanse.":"두 PIN이 일치하지 않아요. 다시 시작하세요.","Deverouye ":"잠금 해제: ","Deverouye gwoup sa a":"이 그룹 잠금 해제","Deverouye konvèsasyon sa a":"이 대화 잠금 해제","Deverouye pou sesyon sa a — peze pou w wè yo":"이 세션 동안 잠금 해제됨 — 눌러서 보기","Dezaktive : mesaj yo ap rete.":"꺼짐: 메시지가 그대로 남아요.","Dokiman":"문서","Dènye fwa li te la : ":"마지막 접속: ","Dènye fwa li te la : —":"마지막 접속: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"이메일을 입력하세요 — 인증 코드가 그곳으로 도착해요.","Ekri non chèn nan anvan.":"먼저 채널 이름을 입력하세요.","Ekri non gwoup la anvan.":"먼저 그룹 이름을 입력하세요.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"상대방 이름과 유효한 전화번호를 입력하세요.","Ekri non ou ak nimewo telefòn ou.":"이름과 전화번호를 입력하세요.","Ekri yon tèks pou estati a anvan.":"먼저 상태 텍스트를 입력하세요.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"이메일이 유효하지 않아요. 확인하고 다시 시도하세요 (예: name@example.com).","Emoji ":"이모지 ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"NEVIATALK을 설치하면 실시간으로 이야기할 수 있어요: ","Envite yo enstale app la !":"앱 설치를 초대하세요!","Erè sèvè (":"서버 오류 (","Estati a efase.":"상태가 삭제됐어요.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"오디오 상태가 너무 길어요 (제한 ~2MB). 더 짧게 녹음하세요.","Estati mwen":"내 상태","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"상태가 게시됐어요 ✅ 24시간 후 사라져요.","Fichye a twò gwo (limit 8 Mo).":"파일이 너무 커요 (제한 8MB).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"오디오 파일이 너무 커요 (제한 1MB). 더 짧은 소리를 선택하세요.","Fichye pa w — sere sou telefòn sa a sèlman":"내 파일 — 이 휴대폰에만 저장됨","Fond ekran (tout konvèsasyon) : ":"채팅 배경 (모든 대화): ","Fond ekran an chanje 🖼️":"채팅 배경이 변경됐어요 🖼️","Fond la retire.":"배경이 제거됐어요.","Fond sa a pou konvèsasyon sa a sèlman.":"이 배경은 이 대화에만 적용돼요.","Fond sa a pou tout konvèsasyon yo.":"이 배경은 모든 대화에 적용돼요.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"사진이 너무 커서 채팅 배경으로 저장할 수 없어요. 더 작은 사진을 선택하세요.","Foto chèn nan chanje ✅":"채널 사진이 변경됐어요 ✅","Foto chèn nan retire.":"채널 사진이 제거됐어요.","Foto estati a":"상태 사진","Foto gwoup la chanje ✅":"그룹 사진이 변경됐어요 ✅","Foto gwoup la retire.":"그룹 사진이 제거됐어요.","Foto profil la retire.":"프로필 사진이 제거됐어요.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"프로필 사진이 변경됐어요 ✅ 모든 연락처가 볼 수 있어요.","Foto sa a pa ka li. Chwazi yon lòt foto.":"이 사진을 읽을 수 없어요. 다른 사진을 선택하세요.","Gade":"보기","Gwoup":"그룹","Gwoup « ":"그룹 «","Itilizatè NEVIATALK":"NEVIATALK 사용자","Kamera a koupe.":"카메라가 꺼졌어요.","Kamera a louvri.":"카메라가 켜졌어요.","Kamera/mikwo a pa disponib.":"카메라/마이크를 사용할 수 없어요.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"카메라/마이크를 사용할 수 없어요. 라이브를 위해 앱에 권한을 주세요.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"카메라/마이크를 사용할 수 없어요. 앱에 권한을 주세요.","Kite live la":"라이브 나가기","Klasik":"클래식","Klasik (pa defo)":"클래식 (기본)","Klòch":"종","Koneksyon ak ":"연결: ","Konekte":"연결됨","Konekte anvan pou w chanje foto profil ou.":"프로필 사진을 바꾸려면 먼저 로그인하세요.","Konekte anvan.":"먼저 로그인하세요.","Kontak mwen yo":"내 연락처","Kontak telefòn mwen":"내 휴대폰 연락처","Konvèsasyon verouye (":"잠긴 대화 (","Konvèsasyon « ":"대화 «","Kopye":"복사","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"녹음을 들어보고, 괜찮으면 «상태 게시»를 누르세요.","Kòd konfimasyon an voye.":"인증 코드가 전송됐어요.","Kòd la dwe gen 6 chif.":"코드는 6자리여야 해요.","Kòd la voye nan email ou a 📧":"코드가 이메일로 전송됐어요 📧","Live ":"라이브 ","Live la fini.":"라이브가 종료됐어요.","Live la plen (maksimòm ":"라이브가 가득 찼어요 (최대 ","Live mwen":"내 라이브","Live mwen sou ":"내 라이브: ","Lyen ":"링크 ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Facebook 링크가 유효하지 않아요 (예: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"YouTube 링크가 유효하지 않아요 (예: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"링크가 복사됐어요 — 메시지에 붙여넣어 보내세요.","Lyen live yo anrejistre ✅":"라이브 링크가 저장됐어요 ✅","Lyen telechajman an : ":"다운로드 링크: ","Melodi dous":"부드러운 멜로디","Mesaj la efase.":"메시지가 삭제됐어요.","Mesaj la transfere bay ":"메시지 전달 대상: ","Mesaj vokal la twò long.":"음성 메시지가 너무 길어요.","Mete lyen live ":"라이브 링크 설정: ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"대화를 잠그려면 먼저 4자리 PIN을 설정하세요.","Mikwo a koupe.":"마이크가 음소거됐어요.","Mikwo a louvri.":"마이크가 켜졌어요.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"마이크를 사용할 수 없어요. 휴대폰 설정에서 앱에 마이크 권한을 주고 다시 시도하세요.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"마이크를 사용할 수 없어요. 앱에 마이크 권한을 주세요.","Nou voye kòd la nan email ou a (":"코드를 이메일로 보냈어요 (","Nouvo mesaj de ":"새 메시지 보낸 사람: ","Nouvo mesaj 🔒":"새 메시지 🔒","Nouvo vèsyon ":"새 버전 ","Nwit":"밤","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"휴대폰 연락처 중 아직 NEVIATALK 계정이 있는 사람이 없어요. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"라이브 중이에요 🔴 팔로워에게 알림이 갈 거예요.","Ou ap suiv ":"팔로우 중: ","Ou ap suiv chèn « ":"채널 팔로우 중 «","Ou bezwen ":"필요한 팔로워: ","Ou bezwen 1000 abòne pou live NEVIATALK.":"NEVIATALK 라이브를 하려면 팔로워 1000명이 필요해요.","Ou deja nan yon apèl oswa yon live.":"이미 통화나 라이브 중이에요.","Ou dekonekte.":"로그아웃됐어요.","Ou gen dènye vèsyon an (":"최신 버전을 사용 중이에요 (","Ou ka transfere bay 10 moun maksimòm":"최대 10명에게 전달할 수 있어요","Ou kite apèl gwoup la.":"그룹 통화를 나갔어요.","Ou kite gwoup la.":"그룹을 나갔어요.","Ou kite live la.":"라이브를 나갔어요.","Ou pa nan gwoup sa a ankò.":"더 이상 이 그룹에 없어요.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"30일 동안 NEVIATALK을 사용하지 않았어요. 계속하려면 다시 가입하세요.","Ou poko konekte.":"아직 로그인하지 않았어요.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"아직 PIN을 설정하지 않았어요. 설정 → 🔒 대화 잠그기로 가세요.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"연락처 권한을 거부했어요. 동기화하려면 NEVIATALK에 ","Ou sispann suiv ":"팔로우 취소: ","Ou sispann suiv chèn « ":"채널 팔로우 취소 «","Ou sèten ou vle efase mesaj sa a ?":"이 메시지를 삭제하시겠어요?","Ou sèten ou vle efase piblikasyon sa a ?":"이 게시물을 삭제하시겠어요?","Ou sèten ou vle kite gwoup « ":"그룹을 나가시겠어요 «","Ouvri":"열기","PIN aktif · ":"PIN 사용 중 · ","PIN lan chanje 🔒":"PIN이 변경됐어요 🔒","PIN lan mete 🔒":"PIN이 설정됐어요 🔒","PIN lan pa bon. Eseye ankò (":"PIN이 틀렸어요. 다시 시도하세요 (","PIN lan pa bon. Rete tann ":"PIN이 틀렸어요. 기다려 주세요 ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN이 제거됐어요. 대화가 더 이상 잠기지 않아요.","Pa gen diskisyon ki koresponn ak rechèch la.":"검색과 일치하는 채팅이 없어요.","Pa gen lòt manm nan gwoup la pou w rele.":"통화할 다른 그룹 멤버가 없어요.","Pa ka jwenn sèvè a (":"서버에 연결할 수 없어요 (","Pa ka kopye tèks la.":"텍스트를 복사할 수 없어요.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"지금 라이브를 공유할 수 없어요. 연결을 확인하세요.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"벨소리를 휴대폰에 저장할 수 없어요 (공간이 가득 찼나요?).","Pa ka verifye abòne w yo kounye a.":"지금 팔로워를 확인할 수 없어요.","Pa ka verifye aktyalizasyon an : ":"업데이트를 확인할 수 없어요: ","Pa w":"내 것","Patisipan : ":"참가자: ","Peze epi antre PIN ou pou w wè yo":"눌러서 PIN을 입력하면 볼 수 있어요","Piblikasyon an efase.":"게시물이 삭제됐어요.","Piblikasyon an parèt nan chèn nan ✅":"게시물이 채널에 표시돼요 ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"아직 아무도 팔로우하지 않아요. 연락처 프로필을 열고 «팔로우»를 누르세요.","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"아직 팔로워가 없어요. 친구들과 NEVIATALK을 공유해 팔로우하게 하세요!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"아직 채팅이 없어요. 오른쪽 아래 초록색 버튼을 눌러 ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"아직 가입한 다른 사람이 없어요. 친구들을 초대해 NEVIATALK을 설치하고 ","Pwason":"물고기","Retire ":"제거: ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"PIN을 제거하시겠어요? 잠긴 모든 대화가 잠금 해제돼요.","Retire chwa a (retounen sou Klasik)":"선택 제거 (클래식으로 돌아가기)","Retire kontak la":"연락처 제거","Retire sonri espesyal la (retounen sou pa defo a)":"특별 벨소리 제거 (기본으로 돌아가기)","Ritm":"리듬","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"내 번호예요 — 자신을 추가할 필요가 없어요.","Sesyon w ekspire. Enskri ankò pou kontinye.":"세션이 만료됐어요. 계속하려면 다시 가입하세요.","Sinkronizasyon an pa mache : ":"동기화가 작동하지 않아요: ","Sinkronizasyon fini : ":"동기화 완료: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"동기화 완료: 연락처 중 아직 NEVIATALK에 있는 사람이 없어요.","Sinkronizasyon kontak la dezaktive.":"연락처 동기화가 꺼졌어요.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"연락처 동기화는 Android 앱에서만 작동해요, ","Sispann suiv":"팔로우 취소","Sispann tès la":"테스트 중지","Solèy kouche":"일몰","Solèy leve":"일출","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"소리가 준비됐어요 — «벨소리 저장»을 누르세요. 이 휴대폰에만 저장돼요.","Son entegre NEVIATALK":"NEVIATALK 내장 소리","Son pa m":"내 소리","Son sa a ap sone lè ":"이 소리가 울리는 경우: ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"이 소리는 특별 벨소리가 없는 모든 통화에서 울려요. ▶를 눌러 소리를 테스트하세요.","Sonri a anrejistre : ":"벨소리가 저장됐어요: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"특별 벨소리가 제거됐어요 — 이 연락처의 통화에는 기본 벨소리가 사용돼요.","Sonri pa defo : ":"기본 벨소리: ","Sonri pa defo a retounen sou Klasik.":"기본 벨소리가 클래식으로 돌아갔어요.","Suiv an retou":"맞팔로우","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"받은편지함(스팸 포함)을 확인한 다음 여기에 6자리 코드를 입력하세요:","Telechajman an kòmanse ⬇️ ":"다운로드가 시작됐어요 ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"새 버전 다운로드가 시작될 거예요…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"휴대폰에 이 소리를 저장할 공간이 부족해요. 더 작은 소리를 선택하세요.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"이 휴대폰/브라우저는 보안 PIN을 지원하지 않아요.","Teste ":"테스트: ","Ti pwen":"점","Tout itilizatè NEVIATALK":"모든 NEVIATALK 사용자","Transfere bay ":"전달 대상: ","Transfè a pa mache. Eseye ankò.":"전달이 작동하지 않았어요. 다시 시도하세요.","Twòp PIN ki pa bon. Rete tann ":"틀린 PIN이 너무 많아요. 기다려 주세요 ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"설정에서 인터넷 연결과 서버 주소를 확인하세요.","Verifye koneksyon w epi peze ↻ anlè a.":"연결을 확인하고 위의 ↻를 누르세요.","Videyo a pa ka li. Chwazi yon lòt videyo.":"동영상을 읽을 수 없어요. 다른 동영상을 선택하세요.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"동영상이 너무 커요 (제한 ~8MB). 더 짧은 동영상을 선택하세요.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"다운로드 링크를 보내 앱을 설치하고 가입하게 하세요: ","Vyolèt":"보라색","Vèsyon ou genyen an : <strong>":"내 버전: <strong>","Vèt fonse":"진한 초록","Wouj fonse":"진한 빨강","Wè profil ":"프로필 보기: ","Yon moun":"누군가","Yè":"어제","anons live":"라이브 공지","ap ekri…":"입력 중…","chèn ou a":"내 채널","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"전화번호로 가입하게 하세요 — 여기에 자동으로 표시돼요.","estati w":"내 상태","foto pa w":"내 사진","gen ":"","jodi a ":"오늘 ","kounye a":"지금","mande administratè a ba w kòd la.":"관리자에게 코드를 달라고 하세요.","pa defo":"기본","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"브라우저에서는 안 돼요. 사용하려면 NEVIATALK APK를 설치하세요.","pèmisyon li kontak telefòn ou yo lè l mande w.":"요청할 때 휴대폰 연락처를 읽을 권한을 주세요.","pèsonalize":"맞춤","solèy":"태양","sou NEVIATALK. Ou manke ":" NEVIATALK에서요. 부족한 팔로워: ","yo nan seksyon « Kontak telefòn mwen » an.":" «내 휴대폰 연락처» 섹션에 있어요.","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"새 메시지를 시작하거나, 친구들을 초대해 NEVIATALK을 설치하게 하세요.","⏹️ Sispann anrejistreman an":"⏹️ 녹음 중지","⚽ Aktivite":"⚽ 활동","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ NEVIATALK에서 라이브를 할 수 있어요! 제목을 쓰고 «라이브 시작»을 누르세요.","✏️ Tèks":"✏️ 텍스트","❤️ Senbòl":"❤️ 기호","➡️ Moun l ap swiv":"➡️ 팔로잉","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ 지금 업데이트 (버전 ","🆕 Nouvo vèsyon ":"🆕 새 버전 ","🍔 Manje":"🍔 음식","🎤 Audio":"🎤 오디오","🎤 Vwa":"🎤 음성","🎬 Videyo":"🎬 동영상","🐶 Bèt/Nati":"🐶 동물/자연","👋 Moun":"👋 사람","👥 Abòne":"👥 팔로워","👥 Gwoup · ":"👥 그룹 · ","💡 Objè":"💡 사물","📄 Dokiman":"📄 문서","📷 Foto":"📷 사진","🔒 Chanje PIN":"🔒 PIN 변경","🔒 Retire PIN":"🔒 PIN 제거","🔓 Deverouye konvèsasyon":"🔓 대화 잠금 해제","🔔 Sonri ":"🔔 벨소리 ","🔔 Sonri pa defo":"🔔 기본 벨소리","🔴 An dirèk — ":"🔴 라이브 중 — ","🔴 Kòmanse live (":"🔴 라이브 시작 (","🔴 Mwen an live sou ":"🔴 라이브 중이에요: ","😀 Figi":"😀 얼굴","🚗 Vwayaj":"🚗 여행","30 jou":"30일","Admin":"관리자","Facebook":"Facebook","Live":"라이브","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 언어","Lang app la":"앱 언어","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"앱에서 사용할 언어를 선택하세요. 앱을 다시 시작하지 않아도 바로 적용돼요.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 버전 1.7.2 — 같은 앱을 사용하는 사람들과 실시간으로 이야기하세요. 1.7.2의 새로운 기능: 설정의 언어 설정 (Kreyòl Ayisyen, Français, English). 이전 기능: 이름만 표시, 연락처별 벨소리, 그룹 통화, 잠긴 대화, 팔로워와 라이브.",") ✅ Kòmanse live la nan app ":") ✅ 다음 앱에서 라이브를 시작하세요: ","Telechaje dokiman an":"문서 다운로드","Telechaje foto a":"사진 다운로드","Telechaje vwa a":"음성 다운로드","Efase piblikasyon an":"게시물 삭제","🔒 Gwoup verouye":"🔒 잠긴 그룹","Li":"읽음","Rive":"전달됨","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 버전 1.8.0 — 같은 앱을 사용하는 사람들과 실시간으로 이야기하세요. 1.8.0의 새로운 기능: 연락처 차단과 차단 목록, 상태 개인정보, 상태에서 다시 공유와 멘션, 15분 동안 메시지 수정, 텍스트 글꼴과 앱 색상. 이전 기능: NEVIATALK 로고, 언어 설정, 이름만 표시, 연락처별 벨소리, 그룹 통화, 잠긴 대화, 팔로워와 라이브.","🚫 Bloke kontak la":"🚫 연락처 차단","✅ Debloke kontak la":"✅ 연락처 차단 해제","🚫 Lis nwa":"🚫 차단 목록","Debloke":"차단 해제","🚫 Mesaj kache":"🚫 숨겨진 메시지","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"차단한 사람은 메시지를 보내거나 전화할 수 없고, 연락처와 채팅 목록에 더 이상 표시되지 않아요.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"그룹에서는 차단한 사람의 메시지가 내 화면에서만 숨겨져요. 다른 멤버는 계속 볼 수 있어요.","Poko gen moun ou bloke.":"아직 차단한 사람이 없어요.","Wè epi debloke moun ou te bloke yo.":"차단한 사람을 보고 차단 해제하세요."," moun bloke":"명 차단됨","Bloke ":"차단: "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"님을 차단하시겠어요? 이 사람은 더 이상 메시지를 보내거나 전화할 수 없고, 연락처와 채팅 목록에 표시되지 않아요. 그룹에서는 이 사람의 메시지가 내 화면에서 숨겨져요. 설정 → 🚫 차단 목록에서 언제든 차단 해제할 수 있어요.","Debloke ":"차단 해제: "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"님의 차단을 해제하시겠어요? 이 사람은 다시 메시지를 보내고 전화할 수 있어요.","Ou bloke ":"차단했어요: ","Ou debloke ":"차단 해제했어요: ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". 다시 이야기하려면 설정 → 🚫 차단 목록에서 차단 해제하세요.","👁 Vi prive estati":"👁 상태 개인정보","👁 Vi prive estati : ":"👁 상태 개인정보: ","👁 Odyans : ":"👁 공개 범위: ","Chwazi odyans estati a":"상태 공개 범위 선택","Tout moun":"모두","Eksepte...":"제외...","Sèlman...":"다음 사람만...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"NEVIATALK을 사용하는 모두가 내 상태를 볼 수 있어요.","Sèlman kontak ou yo ka wè estati w yo.":"내 연락처만 내 상태를 볼 수 있어요.","Tout moun eksepte moun ou chwazi yo.":"선택한 사람을 제외한 모두예요.","Sèlman moun ou chwazi yo ka wè estati w yo.":"선택한 사람만 내 상태를 볼 수 있어요.","Chwazi ki moun ki ka wè estati w yo.":"내 상태를 볼 수 있는 사람을 선택하세요.","Eksepte ":"제외: ","Sèlman ":"다음 사람만: "," kontak":"개 연락처","Eksepte moun sa yo":"이 사람들 제외","Sèlman moun sa yo":"이 사람들만","Moun ou chwazi yo pa ap wè estati w yo.":"선택한 사람들은 내 상태를 볼 수 없어요.","Sèlman moun ou chwazi yo ap wè estati w yo.":"선택한 사람들만 내 상태를 볼 수 있어요.","Chwazi omwen yon kontak pou « Sèlman... ».":"«다음 사람만...»을 위해 연락처를 한 명 이상 선택하세요.","Vi prive estati a anrejistre ✅":"상태 개인정보가 저장됐어요 ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"텍스트, 사진, 오디오 또는 동영상 상태를 게시하세요 (사진과 동영상은 갤러리에서 가져와요). 개인정보 버튼으로 볼 수 있는 사람을 선택하세요. 24시간 후 자동으로 사라져요.","@ Mansyone":"@ 멘션","Mansyone nan estati a":"상태에서 멘션","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"멘션할 연락처와 그룹을 선택하세요. 알림을 받게 돼요.","Retire mansyon an":"멘션 제거"," mansyone w nan estati li 📣":"님이 상태에서 나를 멘션했어요 📣"," mansyone gwoup ":"님이 상태에서 그룹을 멘션했어요: "," nan estati li 📣":" 📣","Gwoup sa a pa disponib.":"이 그룹을 사용할 수 없어요.","↪️ Repataje":"↪️ 다시 공유","↪️ Repataje depi":"↪️ 다시 공유한 출처","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"상태가 다시 공유됐어요 ✅ 이제 내 상태에 표시돼요.","Ap repataje…":"다시 공유 중…","✏️ Modifye":"✏️ 수정","✏️ Modifye mesaj la":"✏️ 메시지 수정","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"메시지를 보낸 후 15분 동안 수정할 수 있어요.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"15분이 지났어요: 이 메시지를 더 이상 수정할 수 없어요.","Anrejistre":"저장","Ap anrejistre…":"저장 중…","Mesaj la pa ka vid.":"메시지는 비어 있을 수 없어요.","Mesaj la modifye ✅":"메시지가 수정됐어요 ✅","modifye":"수정됨","🔤 Polis":"🔤 글꼴","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"좋아하는 글꼴과 텍스트 크기를 선택하세요. 앱 전체에 적용돼요.","Defò":"기본","Serif":"세리프","Monospace":"고정폭","Awondi":"둥근","Elegan":"우아한","Gwosè tèks":"텍스트 크기","Gwosè tèks : Ti":"텍스트 크기: 작게","Gwosè tèks : Nòmal":"텍스트 크기: 보통","Gwosè tèks : Gwo":"텍스트 크기: 크게","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"안녕하세요! NEVIATALK 텍스트 예시예요.","🎨 Koulè app la":"🎨 앱 색상","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"휴대폰 키보드 색상 자체는 휴대폰 설정에 따라 달라요. 여기서는 메시지를 쓰는 바를 포함해 NEVIATALK의 색상을 바꿔요.","Mov":"보라색","Vèt":"초록색","Ble":"파란색","Woz":"분홍색","Oranj":"주황색","Wouj":"빨간색","Fini":"완료"," chwazi":"개 선택됨","Peyi ou":"내 국가","Peyi moun nan":"상대방 국가","Kòd peyi a":"국가 코드","Egzanp : +351":"예: +351","Egzanp : 3456 7890":"예: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"어느 나라에서든 번호와 이메일로 가입할 수 있어요. 국가를 선택한 다음 국가 코드 없이 번호를 입력하세요. 이미 +와 함께 전체 번호를 입력했다면 그대로 존중할게요.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"어느 나라의 사람이든 번호로 추가할 수 있어요. 상대방 국가를 선택한 다음 국가 코드 없이 번호를 입력하세요. 이미 +와 함께 전체 번호를 입력했다면 그대로 존중할게요.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"선택한 국가에 맞는 유효한 전화번호를 입력하세요.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"국가 코드(예: +351)와 유효한 전화번호를 입력하세요.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"상대방 이름과 선택한 국가에 맞는 유효한 전화번호를 입력하세요.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"국가 코드(예: +351)와 상대방 번호를 입력하세요.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 버전 1.8.1 — 같은 앱을 사용하는 사람들과 실시간으로 이야기하세요. 1.8.1의 새로운 기능: 국가 선택기가 있는 국제 가입으로 모든 나라의 사람들이 번호와 이메일을 사용할 수 있어요. 이전 기능: 연락처 차단과 차단 목록, 상태 개인정보, 상태에서 다시 공유와 멘션, 15분 동안 메시지 수정, 텍스트 글꼴, 앱 색상, NEVIATALK 로고, 언어 설정, 이름만 표시, 연락처별 벨소리, 그룹 통화, 잠긴 대화, 팔로워와 라이브.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 버전 1.9.0 — 같은 앱을 사용하는 사람들과 실시간으로 이야기하세요. 1.9.0의 새로운 기능: 13개 언어 — Kreyòl Ayisyen (기본), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — 누구나 앱을 자기 지역의 언어로 설정할 수 있어요. 이전 기능: 국가 선택기가 있는 국제 가입, 연락처 차단과 차단 목록, 상태 개인정보, 상태에서 다시 공유와 멘션, 15분 동안 메시지 수정, 텍스트 글꼴, 앱 색상, NEVIATALK 로고, 이름만 표시, 연락처별 벨소리, 그룹 통화, 잠긴 대화, 팔로워와 라이브."};
I18N_DICT.ru = {"0 chwazi / 10":"Выбрано: 0 / 10","0 manm chwazi":"Выбрано участников: 0","Abòne":"Подписчики","Adrès sèvè NEVIATALK la":"Адрес сервера NEVIATALK","Ajoute estati":"Добавить статус","Ajoute kontak":"Добавить контакт","Ajoute kontak la":"Добавить контакт","Aktalizasyon":"Обновление","Anile":"Отмена","Anrejistre adrès la":"Сохранить адрес","Anrejistre lyen yo":"Сохранить ссылки","Anrejistre sonri a":"Сохранить мелодию","Anviwònman":"Настройки","Ap chaje estati yo…":"Загрузка статусов…","Ap chaje…":"Загрузка…","Ap sone…":"Звонок…","Ap verifye abòne w yo…":"Проверка подписчиков…","Apre ›":"Далее ›","Apèl":"Звонки","Apèl ap antre…":"Входящий звонок…","Apèl gwoup":"Групповой звонок","Apèl gwoup ap antre…":"Входящий групповой звонок…","Apèl konferans ak manm gwoup la — maksimòm 4 moun.":"Конференц-звонок с участниками группы — максимум 4 человека.","Apèl videyo":"Видеозвонок","Apèl vwa":"Голосовой звонок","Audio":"Аудио","Chanje adrès sa a sèlman si administratè a ba w yon lòt. Apre w anrejistre l, app la ap rekòmanse.":"Меняй этот адрес, только если администратор дал тебе другой. После сохранения приложение перезапустится.","Chanje nimewo a":"Изменить номер","Chwazi jiska 10 moun oswa gwoup.":"Выбери до 10 человек или групп.","Chèn li yo":"Каналы этого человека","Dekonekte":"Выйти","Dekouvri epi swiv chèn yo":"Найти и подписаться на каналы","Deskripsyon":"Описание","Di sa chèn nan ye…":"Расскажи о канале…","Diskisyon":"Чаты","Efase":"Удалить","Efase estati a":"Удалить статус","Efase tout bagay apre 24 èdtan":"Удалять всё через 24 часа","Egzanp : +509 3456 7890":"Пример: +509 3456 7890","Egzanp : Fanmi an":"Пример: Семья","Egzanp : Marie":"Пример: Marie","Egzanp : Nouvèl NEVIATALK":"Пример: Новости NEVIATALK","Egzanp : Pale sou fanmi an":"Пример: Разговоры о семье","Egzanp : RICKS":"Пример: RICKS","Egzanp : non@egzanp.com":"Пример: name@example.com","Ekri estati ou a isit la…":"Напиши свой статус здесь…","Ekri yon mesaj…":"Напиши сообщение…","Ekri yon piblikasyon…":"Напиши публикацию…","Email ou":"Твой email","Emoji":"Эмодзи","Enfòmasyon gwoup":"Информация о группе","Estati":"Статус","Estati foto":"Фотостатус","Fini live la":"Завершить эфир","Fond ekran":"Обои чата","Fond ekran : pa defo":"Обои чата: по умолчанию","Fond sa a pou tout konvèsasyon yo. Ou ka mete yon fond espesyal pou yon sèl konvèsasyon nan meni ⋮ anndan konvèsasyon an.":"Эти обои применяются ко всем чатам. Особые обои для одного чата можно задать в меню ⋮ внутри чата.","Foto":"Фото","Foto a soti nan galri telefòn ou. Gade l anvan w pibliye l.":"Фото из галереи твоего телефона. Посмотри его перед публикацией.","Foto profil ou parèt bò non ou nan kontak yo, nan konvèsasyon yo ak nan estati yo. Ou ka chanje l lè w vle.":"Твоё фото профиля показывается рядом с именем в контактах, чатах и статусах. Его можно менять в любое время.","Fèmen":"Закрыть","Fèmen emoji yo":"Закрыть эмодзи","Kite apèl la":"Покинуть звонок","Kite gwoup la":"Покинуть группу","Konfidansyalite":"Конфиденциальность","Konfime epi kreye kont mwen":"Подтвердить и создать мой аккаунт","Konsènan":"О приложении","Kont mwen an":"Мой аккаунт","Kontak":"Контакты","Koupe kamera a":"Выключить камеру","Koupe mikwo a":"Выключить микрофон","Kreye chèn nan":"Создать канал","Kreye gwoup la":"Создать группу","Kòd konfimasyon":"Код подтверждения","Kòd konfimasyon an ap rive nan email ou a.":"Код подтверждения придёт на твой email.","L ap swiv":"Подписки","Live NEVIATALK ak live moun w ap swiv yo":"Эфиры NEVIATALK и эфиры людей, на которых ты подписан","Live NEVIATALK la pase dirèkteman depi telefòn ou (maksimòm 10 espektatè). Pou plis moun, fè live la sou YouTube/Facebook epi pataje lyen an isit la.":"Эфир NEVIATALK идёт прямо с твоего телефона (максимум 10 зрителей). Для большего числа людей веди эфир на YouTube/Facebook и поделись ссылкой здесь.","Live YouTube/Facebook la fèt nan app YouTube oswa Facebook la. NEVIATALK sèvi pou w anonse l epi pataje lyen an ak abòne w yo (nan chèn ou a ak nan estati w).":"Эфир YouTube/Facebook проходит в приложении YouTube или Facebook. NEVIATALK нужен, чтобы анонсировать его и делиться ссылкой с подписчиками (в твоём канале и статусе).","Live k ap fèt kounye a":"Эфиры, которые идут сейчас","Live la fèt nan app YouTube oswa Facebook la ; NEVIATALK anonse l epi pataje lyen an ak abòne w yo.":"Эфир проходит в приложении YouTube или Facebook; NEVIATALK анонсирует его и делится ссылкой с твоими подписчиками.","Live pa m (NEVIATALK)":"Мой эфир (NEVIATALK)","Lyen live Facebook mwen":"Ссылка на мой эфир в Facebook","Lyen live YouTube mwen":"Ссылка на мой эфир в YouTube","Lè w aktive l, app la ap chèche nan kontak telefòn ou yo moun ki deja gen kont NEVIATALK, epi y ap parèt nan lis kontak yo ak non ou sove pou yo a.":"Когда ты включаешь это, приложение ищет в контактах телефона людей, у которых уже есть аккаунт NEVIATALK, и они появляются в списке контактов с именем, под которым ты их сохранил.","Maksimòm 4 moun":"Максимум 4 человека","Manm yo":"Участники","Meni":"Меню","Meni konvèsasyon":"Меню чата","Mesaj":"Сообщение","Mesaj vokal":"Голосовое сообщение","Mesaj yo efase otomatikman sou sèvè a apre 24 èdtan.":"Сообщения автоматически удаляются с сервера через 24 часа.","Moun ki gen NEVIATALK":"Люди в NEVIATALK","Moun sa a poko gen chèn.":"У этого человека пока нет канала.","Navigasyon prensipal":"Главная навигация","Nimewo telefòn li":"Номер телефона собеседника","Nimewo telefòn ou":"Твой номер телефона","Non chèn nan":"Название канала","Non gwoup la":"Название группы","Non moun nan":"Имя человека","Non ou":"Твоё имя","Nou voye yon kòd 6 chif nan email ou a. Antre l isit la :":"Мы отправили 6-значный код на твой email. Введи его здесь:","Nouvo chèn":"Новый канал","Nouvo mesaj":"Новое сообщение","Ou ka mete yon sonri espesyal pou chak kontak tou : louvri konvèsasyon an, peze ⋮, epi « 🔔 Sonri kontak sa a ».":"Можно также задать особую мелодию для каждого контакта: открой чат, нажми ⋮, затем «🔔 Мелодия этого контакта».","Ou poko mete PIN.":"Ты ещё не задал PIN.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Diskisyon an ; ou bezwen PIN lan pou w wè yo.":"PIN и список заблокированных чатов хранятся только на этом телефоне. Заблокированные чаты не показываются в списке чатов; чтобы их увидеть, нужен PIN.","Pa gen anyen ki koresponn ak rechèch la.":"Ничего не соответствует поиску.","Pa gen kontak ki koresponn ak rechèch la.":"Нет контактов, соответствующих поиску.","Pa gen konvèsasyon verouye.":"Нет заблокированных чатов.","Pa gen live k ap fèt kounye a nan moun w ap swiv yo.":"Сейчас никто из тех, на кого ты подписан, не ведёт эфир.","Pale ak moun ki gen menm app la : tèks, vwa, imaj, dokiman, apèl videyo.":"Общайся с людьми, у которых то же приложение: текст, голос, изображения, документы, видеозвонки.","Paramèt sèvè a":"Настройки сервера","Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.":"Нажми кнопку, чтобы записать голос. Перед публикацией можно послушать.","Peze bouton vèt la lè w pare, telechaje fichye a, epi enstale l. Kont ou ak mesaj ou yo ap rete.":"Когда будешь готов, нажми зелёную кнопку, скачай файл и установи его. Твой аккаунт и сообщения останутся.","Peze long sou tèks la pou w seleksyone pati ou vle a, epi kopye l.":"Нажми и удерживай текст, чтобы выбрать нужную часть, затем скопируй её.","Peze « Verifye aktyalizasyon » pou w wè si gen nouvo vèsyon.":"Нажми «Проверить обновление», чтобы узнать, есть ли новая версия.","Pibliye":"Опубликовать","Pibliye estati a":"Опубликовать статус","Pibliye foto, videyo oswa audio":"Опубликовать фото, видео или аудио","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Tout moun ki gen NEVIATALK ap wè l, epi l ap disparèt otomatikman apre 24 èdtan.":"Опубликуй текстовый, фото-, аудио- или видеостатус (фото и видео — из галереи). Его увидят все в NEVIATALK, а через 24 часа он исчезнет автоматически.","Poko gen chèn. Kreye premye chèn nan !":"Пока нет каналов. Создай первый канал!","Poko gen chèn. Peze ➕ anlè a pou w kreye premye chèn nan !":"Пока нет каналов. Нажми ➕ вверху, чтобы создать первый канал!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Пока нет чатов. Нажми зелёную кнопку внизу справа, чтобы начать новое сообщение, или пригласи друзей установить NEVIATALK.","Poko gen estati. Pibliye premye estati pa w la !":"Пока нет статусов. Опубликуй свой первый статус!","Poko gen kontak pou w rele. Lè lòt moun enskri sou NEVIATALK, y ap parèt isit la ak bouton apèl yo.":"Пока нет контактов для звонка. Когда другие люди зарегистрируются в NEVIATALK, они появятся здесь с кнопками звонка.","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"Пока нет других зарегистрированных людей. Пригласи друзей установить NEVIATALK и зарегистрироваться по номеру телефона — они появятся здесь автоматически.","Poko gen moun ki wè estati sa a.":"Этот статус пока никто не видел.","Poko gen piblikasyon nan chèn sa a.":"В этом канале пока нет публикаций.","Profil":"Профиль","Profil mwen":"Мой профиль","Rafrechi":"Обновить","Rakwoché":"Завершить звонок","Refize":"Отклонить","Rele yon kontak an vwa oswa videyo":"Позвонить контакту голосом или по видео","Reponn":"Ответить","Retire PIN lan":"Убрать PIN","Retire fond la":"Убрать обои","Retire foto a":"Убрать фото","Retire sonri espesyal la":"Убрать особую мелодию","Retounen":"Назад","Sa w vle di a":"Что ты хочешь сказать","Se mèt chèn nan sèlman ki ka pibliye isit la. Ou menm, ou ka li piblikasyon yo.":"Публиковать здесь может только владелец канала. Ты можешь читать публикации.","Sinkronize kontak telefòn mwen":"Синхронизировать мои контакты телефона","Son an lè w ap rele epi lè yon apèl ap antre.":"Звук, когда ты звонишь и когда звонят тебе.","Son apèl":"Звук звонка","Son pèsonèl la sere sou telefòn sa a sèlman.":"Личный звук хранится только на этом телефоне.","Soneri apèl":"Мелодия звонка","Sonri pa defo : Klasik":"Мелодия по умолчанию: Классическая","Suiv":"Подписаться","Swiv chèn yo pou w resevwa piblikasyon yo, oswa kreye pwòp chèn pa w.":"Подписывайся на каналы, чтобы получать их публикации, или создай свой канал.","Sèvè a":"Сервер","Telechaje":"Скачать","Telechaje estati a":"Скачать статус","Teste son an":"Проверить звук","Tit live la":"Название эфира","Tout kontak ou yo deja nan gwoup la.":"Все твои контакты уже в группе.","Transfere":"Переслать","Tèks":"Текст","Verifye aktyalizasyon":"Проверить обновление","Vibre pandan l ap sone":"Вибрировать при звонке","Videyo":"Видео","Videyo a soti nan galri telefòn ou (limit ~8 Mo). Gade l anvan w pibliye l.":"Видео из галереи твоего телефона (лимит ~8 МБ). Посмотри его перед публикацией.","Voye":"Отправить","Voye foto oswa dokiman":"Отправить фото или документ","Voye kòd konfimasyon an":"Отправить код подтверждения","Voye vwa a":"Отправить голосовое","Yo ap reverouye lè w fèmen app la":"Они снова заблокируются при закрытии приложения","Yo disparèt apre 24 èdtan":"Они исчезают через 24 часа","— ap anrejistre…":"— запись…","‹ Anvan":"‹ Назад","↪️ Transfere":"↪️ Переслать","↪️ Transfere bay…":"↪️ Переслать…","⚙️ Anviwònman":"⚙️ Настройки","⚙️ Mete lyen YouTube/Facebook mwen yo":"⚙️ Задать мои ссылки YouTube/Facebook","✏️ Estati tèks":"✏️ Текстовый статус","➕ Ajoute kontak":"➕ Добавить контакт","➕ Ajoute manm":"➕ Добавить участника","➕ Nouvo chèn":"➕ Новый канал","➡️ Moun m ap swiv":"➡️ Люди, на которых я подписан","⬇️ Mete ajou kounye a":"⬇️ Обновить сейчас","⬇️ Telechaje":"⬇️ Скачать","⭕ Estati":"⭕ Статус","🆕 Nouvo vèsyon disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":"🆕 Доступна новая версия. Можешь обновить, когда будешь готов, — приложение продолжит работать как обычно, пока ты ждёшь.","🎤 Estati audio":"🎤 Аудиостатус","🎬 Estati videyo":"🎬 Видеостатус","🎵 Chwazi son pa m (fichye audio, 1 Mo maksimòm)":"🎵 Выбрать мой звук (аудиофайл, максимум 1 МБ)","👁 0 moun wè l":"👁 Посмотрели: 0","👁 Moun ki wè estati a":"👁 Кто видел статус","👤 Profil kontak la":"👤 Профиль контакта","👥 Abòne m yo":"👥 Мои подписчики","👥 Enfòmasyon gwoup":"👥 Информация о группе","👥 Kontak":"👥 Контакты","👥 Nouvo gwoup":"👥 Новая группа","💬 Voye mesaj":"💬 Отправить сообщение","📋 Kopye":"📋 Копировать","📋 Kopye tout tèks la":"📋 Копировать весь текст","📞 Apèl gwoup vwa (maksimòm 4 moun)":"📞 Групповой голосовой звонок (максимум 4 человека)","📢 Chèn":"📢 Каналы","📢 Nouvo chèn":"📢 Новый канал","📤 Pataje live Facebook mwen":"📤 Поделиться моим эфиром в Facebook","📤 Pataje live YouTube mwen":"📤 Поделиться моим эфиром в YouTube","📤 Pataje lyen telechajman an":"📤 Поделиться ссылкой для скачивания","📷 Chanje foto chèn nan":"📷 Изменить фото канала","📷 Chanje foto gwoup la":"📷 Изменить фото группы","📷 Chanje foto profil":"📷 Изменить фото профиля","📷 Estati foto":"📷 Фотостатус","📷 Mete foto pa m":"📷 Поставить моё фото","📷 Profil mwen":"📷 Мой профиль","📹 Apèl gwoup videyo (maksimòm 4 moun)":"📹 Групповой видеозвонок (максимум 4 человека)","🔍 Chèche kontak…":"🔍 Поиск контактов…","🔍 Chèche…":"🔍 Поиск…","🔒 Konvèsasyon verouye":"🔒 Заблокированные чаты","🔒 Mete PIN":"🔒 Задать PIN","🔒 PIN":"🔒 PIN","🔒 Verouye konvèsasyon":"🔒 Заблокировать чат","🔔 Chwazi sonri pa defo a":"🔔 Выбрать мелодию по умолчанию","🔔 Sonri":"🔔 Мелодия звонка","🔔 Sonri kontak sa a":"🔔 Мелодия этого контакта","🔤 Seleksyone tèks":"🔤 Выбрать текст","🔴 Kòmanse anrejistre":"🔴 Начать запись","🔴 Kòmanse live":"🔴 Начать эфир","🔴 Live":"🔴 Эфир","🔴 Live YouTube / Facebook":"🔴 Эфир YouTube / Facebook","🔴 Live — kòmanse oswa gade yon live":"🔴 Эфир — начать или смотреть эфир","🖼️ Chanje fond ekran":"🖼️ Изменить обои чата","🖼️ Fond ekran":"🖼️ Обои чата","🗑️ Efase":"🗑️ Удалить","😊 Emoji":"😊 Эмодзи","🚪 Kite gwoup la":"🚪 Покинуть группу"," (maksimòm 4 moun)…":" (максимум 4 человека)…"," (ou)":" (ты)"," abòne":" подписчиков"," abòne obligatwa)":" подписчиков требуется)"," abòne pou live NEVIATALK":" подписчиков для эфира NEVIATALK"," abòne pou w fè live dirèkteman ":" подписчиков, чтобы вести эфир напрямую "," abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.":" подписчиков. Тем временем ты можешь вести эфир на YouTube/Facebook и поделиться ссылкой здесь."," ajoute nan gwoup la ✅":" добавлен(а) в группу ✅"," ajoute nan kontak ou yo ✅":" добавлен(а) в твои контакты ✅"," antre nan apèl gwoup la.":" присоединился(ась) к групповому звонку."," antre nan live la 🔴":" присоединился(ась) к эфиру 🔴"," ap ekri…":" печатает…"," ap envite w nan yon apèl gwoup ":" приглашает тебя в групповой звонок "," ap fè live : ":" ведёт эфир: "," chwazi / 10":" выбрано / 10"," disponib — peze bouton vèt la lè w pare.":" доступна — нажми зелёную кнопку, когда будешь готов."," disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.":" доступна. Можешь обновить, когда будешь готов, — приложение продолжит работать как обычно, пока ты ждёшь."," espektatè":" зрителей"," espektatè · maksimòm ":" зрителей · максимум "," espektatè).":" зрителей)."," estati · ":" статусов · "," kite apèl gwoup la.":" покинул(а) групповой звонок."," kontak jwenn sou NEVIATALK.":" контактов найдено в NEVIATALK."," kontak telefòn ou gen kont NEVIATALK deja — ":" твоих контактов телефона уже имеют аккаунт NEVIATALK — "," kontak telefòn ou sou NEVIATALK.":" твоих контактов телефона в NEVIATALK."," konvèsasyon verouye (sou telefòn sa a sèlman).":" заблокированных чатов (только на этом телефоне)."," kounye a ! Vin gade : ":" сейчас! Заходи посмотреть: "," koupe.":" выключен(а)."," kòmanse suiv ou !":" подписался(ась) на тебя!"," la pa valab. Verifye l nan Anviwònman.":" недействительна. Проверь её в Настройках."," la.":"."," manm":" участников"," manm chwazi":" участников выбрано"," minit":" мин. назад"," moun ap swiv":" подписок"," moun ap swiv · ":" подписок · "," moun l ap swiv":" подписок"," moun wè estati sa a":" человек видели этот статус"," moun wè l":" человек видели"," moun · maksimòm 4 moun":" человек · максимум 4 человека"," moun/gwoup ✅":" человек/групп ✅"," nan gwoup ":" в группе "," nan gwoup la":" в группе"," nan gwoup la ?":" в группе?"," nan yon gwoup":" в группе"," ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).":" сначала (Настройки → 🔴 Эфир YouTube/Facebook)."," ou a pataje (":" поделено ("," pa ka antre : apèl la plen (maksimòm 4 moun).":" не может присоединиться: звонок заполнен (максимум 4 человека)."," pa pase.":" не прошёл."," poko gen kont NEVIATALK ak nimewo sa a. ":" пока не имеет аккаунта NEVIATALK с этим номером. "," refize apèl gwoup la.":" отклонил(а) групповой звонок."," rele w. Peze ▶ pou w teste yon son.":" звонит тебе. Нажми ▶, чтобы проверить звук."," retire nan gwoup la.":" удалён(а) из группы."," retire nan kontak ou yo.":" удалён(а) из твоих контактов."," segonn.":" секунд."," · Dènye modifikasyon : ":" · Последнее изменение: "," · ap tann lòt manm yo…":" · ожидание других участников…"," » kreye ✅":"» создан ✅"," » la ?":"» ?"," » la deverouye 🔓":"» разблокирован 🔓"," » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.":"» заблокирован 🔒 Он не будет показываться в списке чатов."," » la ✅":"» ✅"," » la.":"»."," èdtan":" ч. назад"," — peze pou w gade":" — нажми, чтобы посмотреть","<br>Dènye vèsyon an : <strong>":"<br>Последняя версия: <strong>","<br>Ou gen dènye vèsyon an ✅":"<br>У тебя последняя версия ✅","<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.":"<br>🆕 Есть новая версия! Нажми большую зелёную кнопку «Обновить сейчас», когда будешь готов.","Adrès la dwe kòmanse ak https://":"Адрес должен начинаться с https://","Adrès sèvè a anrejistre. App la ap rekòmanse…":"Адрес сервера сохранён. Приложение перезапустится…","Aktive : mesaj yo ap efase apre 24 èdtan.":"Включено: сообщения будут удаляться через 24 часа.","An liy":"В сети","Anrejistre vwa w anvan.":"Сначала запиши голос.","Anrejistreman an vid. Eseye ankò.":"Запись пустая. Попробуй ещё раз.","Antre PIN 4 chif ou a.":"Введи свой 4-значный PIN.","Antre kòd 6 chif la isit la. Si w poko resevwa l, ":"Введи 6-значный код здесь. Если ты его ещё не получил, ","Antre menm PIN lan ankò pou w konfime.":"Введи тот же PIN ещё раз для подтверждения.","Ap anrejistre foto a…":"Сохранение фото…","Ap envite manm gwoup la… (maksimòm 4 moun)":"Приглашение участников группы… (максимум 4 человека)","Ap konekte ak live ":"Подключение к эфиру ","Ap konekte…":"Подключение…","Ap konfime…":"Подтверждение…","Ap kreye chèn nan…":"Создание канала…","Ap kreye gwoup la…":"Создание группы…","Ap kòmanse live la…":"Запуск эфира…","Ap pibliye…":"Публикация…","Ap transfere…":"Пересылка…","Ap verifye…":"Проверка…","Ap voye kòd la…":"Отправка кода…","Apèl gwoup la anile.":"Групповой звонок отменён.","Apèl gwoup la plen (maksimòm 4 moun).":"Групповой звонок заполнен (максимум 4 человека).","Apèl gwoup videyo (maksimòm 4 moun)":"Групповой видеозвонок (максимум 4 человека)","Apèl gwoup vwa (maksimòm 4 moun)":"Групповой голосовой звонок (максимум 4 человека)","Apèl la anile.":"Звонок отменён.","Apèl la fini.":"Звонок завершён.","Apèl la koupe.":"Звонок оборвался.","Apèl videyo ak ":"Видеозвонок с ","Apèl videyo ap antre…":"Входящий видеозвонок…","Apèl vwa ak ":"Голосовой звонок с ","Apèl vwa ap antre…":"Входящий голосовой звонок…","Ble fonse":"Тёмно-синий","Byenveni sou NEVIATALK, ":"Добро пожаловать в NEVIATALK, ","Chwazi omwen yon manm pou gwoup la.":"Выбери хотя бы одного участника для группы.","Chwazi omwen yon moun oswa yon gwoup.":"Выбери хотя бы одного человека или группу.","Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.":"Выбери 4-значный PIN. Он хранится только на этом телефоне.","Chwazi yon fichye audio (mp3, ogg, wav…).":"Выбери аудиофайл (mp3, ogg, wav…).","Chwazi yon fichye videyo nan galri a.":"Выбери видеофайл из галереи.","Chwazi yon foto (imaj) nan galri a.":"Выбери фото (изображение) из галереи.","Chwazi yon foto (imaj) pou foto profil la.":"Выбери фото (изображение) для фото профиля.","Chwazi yon foto (imaj).":"Выбери фото (изображение).","Chwazi yon foto anvan.":"Сначала выбери фото.","Chwazi yon foto, yon videyo oswa yon audio.":"Выбери фото, видео или аудио.","Chwazi yon videyo anvan.":"Сначала выбери видео.","Chèn NEVIATALK":"Канал NEVIATALK","Chèn « ":"Канал «","Dans":"Танец","De PIN yo pa menm. Rekòmanse.":"Два PIN не совпадают. Начни заново.","Deverouye ":"Разблокировать ","Deverouye gwoup sa a":"Разблокировать эту группу","Deverouye konvèsasyon sa a":"Разблокировать этот чат","Deverouye pou sesyon sa a — peze pou w wè yo":"Разблокировано на эту сессию — нажми, чтобы посмотреть","Dezaktive : mesaj yo ap rete.":"Выключено: сообщения останутся.","Dokiman":"Документ","Dènye fwa li te la : ":"Был(а) в сети: ","Dènye fwa li te la : —":"Был(а) в сети: —","Ekri email ou — se la kòd konfimasyon an ap rive.":"Напиши свой email — туда придёт код подтверждения.","Ekri non chèn nan anvan.":"Сначала напиши название канала.","Ekri non gwoup la anvan.":"Сначала напиши название группы.","Ekri non moun nan ak yon nimewo telefòn ki valab.":"Напиши имя человека и действительный номер телефона.","Ekri non ou ak nimewo telefòn ou.":"Напиши своё имя и номер телефона.","Ekri yon tèks pou estati a anvan.":"Сначала напиши текст для статуса.","Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).":"Email недействителен. Проверь его и попробуй ещё раз (пример: name@example.com).","Emoji ":"Эмодзи ","Enstale NEVIATALK pou nou ka pale an tan reyèl : ":"Установи NEVIATALK, чтобы мы могли общаться в реальном времени: ","Envite yo enstale app la !":"Пригласи их установить приложение!","Erè sèvè (":"Ошибка сервера (","Estati a efase.":"Статус удалён.","Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.":"Аудиостатус слишком длинный (лимит ~2 МБ). Запиши короче.","Estati mwen":"Мой статус","Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.":"Твой статус опубликован ✅ Он исчезнет через 24 часа.","Fichye a twò gwo (limit 8 Mo).":"Файл слишком большой (лимит 8 МБ).","Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.":"Аудиофайл слишком большой (лимит 1 МБ). Выбери звук покороче.","Fichye pa w — sere sou telefòn sa a sèlman":"Твой файл — хранится только на этом телефоне","Fond ekran (tout konvèsasyon) : ":"Обои чата (все чаты): ","Fond ekran an chanje 🖼️":"Обои чата изменены 🖼️","Fond la retire.":"Обои убраны.","Fond sa a pou konvèsasyon sa a sèlman.":"Эти обои только для этого чата.","Fond sa a pou tout konvèsasyon yo.":"Эти обои для всех чатов.","Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.":"Фото слишком большое, чтобы сохранить его как обои чата. Выбери поменьше.","Foto chèn nan chanje ✅":"Фото канала изменено ✅","Foto chèn nan retire.":"Фото канала убрано.","Foto estati a":"Фото статуса","Foto gwoup la chanje ✅":"Фото группы изменено ✅","Foto gwoup la retire.":"Фото группы убрано.","Foto profil la retire.":"Фото профиля убрано.","Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.":"Твоё фото профиля изменено ✅ Его увидят все твои контакты.","Foto sa a pa ka li. Chwazi yon lòt foto.":"Это фото нельзя прочитать. Выбери другое фото.","Gade":"Смотреть","Gwoup":"Группа","Gwoup « ":"Группа «","Itilizatè NEVIATALK":"Пользователь NEVIATALK","Kamera a koupe.":"Камера выключена.","Kamera a louvri.":"Камера включена.","Kamera/mikwo a pa disponib.":"Камера/микрофон недоступны.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.":"Камера/микрофон недоступны. Дай приложению разрешения для эфира.","Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.":"Камера/микрофон недоступны. Дай приложению разрешения.","Kite live la":"Покинуть эфир","Klasik":"Классическая","Klasik (pa defo)":"Классическая (по умолчанию)","Klòch":"Колокольчик","Koneksyon ak ":"Соединение с ","Konekte":"Подключено","Konekte anvan pou w chanje foto profil ou.":"Сначала войди, чтобы изменить фото профиля.","Konekte anvan.":"Сначала войди.","Kontak mwen yo":"Мои контакты","Kontak telefòn mwen":"Мои контакты телефона","Konvèsasyon verouye (":"Заблокированные чаты (","Konvèsasyon « ":"Чат «","Kopye":"Копировать","Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.":"Послушай запись и нажми «Опубликовать статус», если всё хорошо.","Kòd konfimasyon an voye.":"Код подтверждения отправлен.","Kòd la dwe gen 6 chif.":"Код должен состоять из 6 цифр.","Kòd la voye nan email ou a 📧":"Код отправлен на твой email 📧","Live ":"Эфир ","Live la fini.":"Эфир завершён.","Live la plen (maksimòm ":"Эфир заполнен (максимум ","Live mwen":"Мой эфир","Live mwen sou ":"Мой эфир на ","Lyen ":"Ссылка ","Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).":"Ссылка Facebook недействительна (пример: https://facebook.com/…/videos/…).","Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).":"Ссылка YouTube недействительна (пример: https://youtube.com/live/…).","Lyen an kopye — kole l nan yon mesaj pou voye l.":"Ссылка скопирована — вставь её в сообщение, чтобы отправить.","Lyen live yo anrejistre ✅":"Ссылки на эфир сохранены ✅","Lyen telechajman an : ":"Ссылка для скачивания: ","Melodi dous":"Мягкая мелодия","Mesaj la efase.":"Сообщение удалено.","Mesaj la transfere bay ":"Сообщение переслано: ","Mesaj vokal la twò long.":"Голосовое сообщение слишком длинное.","Mete lyen live ":"Задать ссылку на эфир ","Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.":"Сначала задай 4-значный PIN, чтобы блокировать чаты.","Mikwo a koupe.":"Микрофон выключен.","Mikwo a louvri.":"Микрофон включён.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.":"Микрофон недоступен. Дай приложению разрешение на микрофон в настройках телефона и попробуй ещё раз.","Mikwo a pa disponib. Bay app la pèmisyon mikwo a.":"Микрофон недоступен. Дай приложению разрешение на микрофон.","Nou voye kòd la nan email ou a (":"Мы отправили код на твой email (","Nouvo mesaj de ":"Новое сообщение от ","Nouvo mesaj 🔒":"Новое сообщение 🔒","Nouvo vèsyon ":"Новая версия ","Nwit":"Ночь","Okenn kontak telefòn ou poko gen kont NEVIATALK. ":"Ни у кого из твоих контактов телефона пока нет аккаунта NEVIATALK. ","Ou an live 🔴 Abòne w yo ap resevwa anons la.":"Ты в эфире 🔴 Твои подписчики получат анонс.","Ou ap suiv ":"Ты подписан на ","Ou ap suiv chèn « ":"Ты подписан на канал «","Ou bezwen ":"Тебе нужно ","Ou bezwen 1000 abòne pou live NEVIATALK.":"Для эфира NEVIATALK нужно 1000 подписчиков.","Ou deja nan yon apèl oswa yon live.":"Ты уже в звонке или в эфире.","Ou dekonekte.":"Ты вышел из аккаунта.","Ou gen dènye vèsyon an (":"У тебя последняя версия (","Ou ka transfere bay 10 moun maksimòm":"Можно переслать максимум 10 людям","Ou kite apèl gwoup la.":"Ты покинул групповой звонок.","Ou kite gwoup la.":"Ты покинул группу.","Ou kite live la.":"Ты покинул эфир.","Ou pa nan gwoup sa a ankò.":"Тебя больше нет в этой группе.","Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.":"Ты не пользовался NEVIATALK 30 дней. Зарегистрируйся снова, чтобы продолжить.","Ou poko konekte.":"Ты ещё не вошёл.","Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.":"Ты ещё не задал PIN. Перейди в Настройки → 🔒 Заблокировать чат.","Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ":"Ты отклонил разрешение на контакты. Для синхронизации дай NEVIATALK ","Ou sispann suiv ":"Ты отписался от ","Ou sispann suiv chèn « ":"Ты отписался от канала «","Ou sèten ou vle efase mesaj sa a ?":"Ты уверен, что хочешь удалить это сообщение?","Ou sèten ou vle efase piblikasyon sa a ?":"Ты уверен, что хочешь удалить эту публикацию?","Ou sèten ou vle kite gwoup « ":"Ты уверен, что хочешь покинуть группу «","Ouvri":"Открыть","PIN aktif · ":"PIN активен · ","PIN lan chanje 🔒":"PIN изменён 🔒","PIN lan mete 🔒":"PIN задан 🔒","PIN lan pa bon. Eseye ankò (":"PIN неверный. Попробуй ещё раз (","PIN lan pa bon. Rete tann ":"PIN неверный. Подожди ","PIN lan retire. Konvèsasyon yo pa verouye ankò.":"PIN убран. Чаты больше не заблокированы.","Pa gen diskisyon ki koresponn ak rechèch la.":"Нет чатов, соответствующих поиску.","Pa gen lòt manm nan gwoup la pou w rele.":"В группе нет других участников для звонка.","Pa ka jwenn sèvè a (":"Не удаётся связаться с сервером (","Pa ka kopye tèks la.":"Не удаётся скопировать текст.","Pa ka pataje live la kounye a. Verifye koneksyon w.":"Сейчас нельзя поделиться эфиром. Проверь соединение.","Pa ka sere sonri a sou telefòn nan (espas plen ?).":"Не удаётся сохранить мелодию на телефоне (память заполнена?).","Pa ka verifye abòne w yo kounye a.":"Сейчас нельзя проверить твоих подписчиков.","Pa ka verifye aktyalizasyon an : ":"Не удаётся проверить обновление: ","Pa w":"Твоё","Patisipan : ":"Участники: ","Peze epi antre PIN ou pou w wè yo":"Нажми и введи PIN, чтобы их увидеть","Piblikasyon an efase.":"Публикация удалена.","Piblikasyon an parèt nan chèn nan ✅":"Публикация появляется в канале ✅","Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».":"Ты пока ни на кого не подписан. Открой профиль контакта и нажми «Подписаться».","Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !":"Пока нет подписчиков. Поделись NEVIATALK с друзьями, чтобы они подписались на тебя!","Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ":"Пока нет чатов. Нажми зелёную кнопку внизу справа, чтобы начать ","Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ":"Пока нет других зарегистрированных людей. Пригласи друзей установить NEVIATALK и ","Pwason":"Рыба","Retire ":"Убрать ","Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.":"Убрать PIN? Все заблокированные чаты будут разблокированы.","Retire chwa a (retounen sou Klasik)":"Убрать выбор (вернуться к Классической)","Retire kontak la":"Убрать контакт","Retire sonri espesyal la (retounen sou pa defo a)":"Убрать особую мелодию (вернуться к мелодии по умолчанию)","Ritm":"Ритм","Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.":"Это твой собственный номер — себя добавлять не нужно.","Sesyon w ekspire. Enskri ankò pou kontinye.":"Твоя сессия истекла. Зарегистрируйся снова, чтобы продолжить.","Sinkronizasyon an pa mache : ":"Синхронизация не работает: ","Sinkronizasyon fini : ":"Синхронизация завершена: ","Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.":"Синхронизация завершена: никого из твоих контактов пока нет в NEVIATALK.","Sinkronizasyon kontak la dezaktive.":"Синхронизация контактов выключена.","Sinkronizasyon kontak la mache sèlman nan app Android la, ":"Синхронизация контактов работает только в приложении Android, ","Sispann suiv":"Отписаться","Sispann tès la":"Остановить проверку","Solèy kouche":"Закат","Solèy leve":"Рассвет","Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.":"Звук готов — нажми «Сохранить мелодию». Он хранится только на этом телефоне.","Son entegre NEVIATALK":"Встроенный звук NEVIATALK","Son pa m":"Мой звук","Son sa a ap sone lè ":"Этот звук будет звучать, когда ","Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.":"Этот звук будет звучать для всех звонков без особой мелодии. Нажми ▶, чтобы проверить звук.","Sonri a anrejistre : ":"Мелодия сохранена: ","Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.":"Особая мелодия убрана — для звонков этого контакта будет использоваться мелодия по умолчанию.","Sonri pa defo : ":"Мелодия по умолчанию: ","Sonri pa defo a retounen sou Klasik.":"Мелодия по умолчанию снова Классическая.","Suiv an retou":"Подписаться в ответ","Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :":"Проверь входящие (и Спам), затем введи 6-значный код здесь:","Telechajman an kòmanse ⬇️ ":"Скачивание началось ⬇️ ","Telechajman nouvo vèsyon an ap kòmanse…":"Скачивание новой версии скоро начнётся…","Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.":"На телефоне не хватает места для этого звука. Выбери поменьше.","Telefòn/navigatè sa a pa sipòte PIN sekirize a.":"Этот телефон/браузер не поддерживает защищённый PIN.","Teste ":"Проверить ","Ti pwen":"Точки","Tout itilizatè NEVIATALK":"Все пользователи NEVIATALK","Transfere bay ":"Переслать: ","Transfè a pa mache. Eseye ankò.":"Пересылка не сработала. Попробуй ещё раз.","Twòp PIN ki pa bon. Rete tann ":"Слишком много неверных PIN. Подожди ","Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.":"Проверь подключение к интернету и адрес сервера в Настройках.","Verifye koneksyon w epi peze ↻ anlè a.":"Проверь соединение и нажми ↻ вверху.","Videyo a pa ka li. Chwazi yon lòt videyo.":"Видео нельзя прочитать. Выбери другое видео.","Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.":"Видео слишком большое (лимит ~8 МБ). Выбери покороче.","Voye lyen telechajman an ba li pou l enstale app la epi enskri : ":"Отправь ему ссылку для скачивания, чтобы он установил приложение и зарегистрировался: ","Vyolèt":"Фиолетовый","Vèsyon ou genyen an : <strong>":"Твоя версия: <strong>","Vèt fonse":"Тёмно-зелёный","Wouj fonse":"Тёмно-красный","Wè profil ":"Посмотреть профиль ","Yon moun":"Кто-то","Yè":"Вчера","anons live":"анонс эфира","ap ekri…":"печатает…","chèn ou a":"твой канал","enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.":"зарегистрироваться по номеру телефона — они появятся здесь автоматически.","estati w":"твой статус","foto pa w":"твоё фото","gen ":"","jodi a ":"сегодня ","kounye a":"сейчас","mande administratè a ba w kòd la.":"попроси код у администратора.","pa defo":"по умолчанию","pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.":"не в браузере. Установи APK NEVIATALK, чтобы пользоваться этим.","pèmisyon li kontak telefòn ou yo lè l mande w.":"разрешение читать контакты твоего телефона, когда оно попросит.","pèsonalize":"своя","solèy":"солнце","sou NEVIATALK. Ou manke ":" в NEVIATALK. Тебе не хватает ","yo nan seksyon « Kontak telefòn mwen » an.":" в разделе «Мои контакты телефона».","yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"новое сообщение или пригласи друзей установить NEVIATALK.","⏹️ Sispann anrejistreman an":"⏹️ Остановить запись","⚽ Aktivite":"⚽ Активности","✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».":"✅ Ты можешь вести эфир в NEVIATALK! Напиши название и нажми «Начать эфир».","✏️ Tèks":"✏️ Текст","❤️ Senbòl":"❤️ Символы","➡️ Moun l ap swiv":"➡️ Подписки","⬇️ Mete ajou kounye a (vèsyon ":"⬇️ Обновить сейчас (версия ","🆕 Nouvo vèsyon ":"🆕 Новая версия ","🍔 Manje":"🍔 Еда","🎤 Audio":"🎤 Аудио","🎤 Vwa":"🎤 Голос","🎬 Videyo":"🎬 Видео","🐶 Bèt/Nati":"🐶 Животные/Природа","👋 Moun":"👋 Люди","👥 Abòne":"👥 Подписчики","👥 Gwoup · ":"👥 Группа · ","💡 Objè":"💡 Предметы","📄 Dokiman":"📄 Документ","📷 Foto":"📷 Фото","🔒 Chanje PIN":"🔒 Изменить PIN","🔒 Retire PIN":"🔒 Убрать PIN","🔓 Deverouye konvèsasyon":"🔓 Разблокировать чат","🔔 Sonri ":"🔔 Мелодия ","🔔 Sonri pa defo":"🔔 Мелодия по умолчанию","🔴 An dirèk — ":"🔴 В эфире — ","🔴 Kòmanse live (":"🔴 Начать эфир (","🔴 Mwen an live sou ":"🔴 Я в эфире на ","😀 Figi":"😀 Лица","🚗 Vwayaj":"🚗 Путешествия","30 jou":"30 дней","Admin":"Админ","Facebook":"Facebook","Live":"Эфир","NEVIATALK":"NEVIATALK","YouTube":"YouTube","🌐 Lang":"🌐 Язык","Lang app la":"Язык приложения","Chwazi lang ou vle app la pale a. Chanjman an fèt touswit, san w pa bezwen rekòmanse app la.":"Выбери язык, на котором будет говорить приложение. Изменение применяется сразу, без перезапуска приложения.","NEVIATALK vèsyon 1.7.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.7.2 : paramèt lang (Kreyòl Ayisyen, Français, English) nan Anviwònman. Anvan : sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK версия 1.7.2 — общайся в реальном времени с людьми, у которых то же приложение. Новое в 1.7.2: настройка языка (Kreyòl Ayisyen, Français, English) в Настройках. Ранее: показываются только имена, мелодия для каждого контакта, групповые звонки, заблокированные чаты, подписчики и эфиры.",") ✅ Kòmanse live la nan app ":") ✅ Начни эфир в приложении ","Telechaje dokiman an":"Скачать документ","Telechaje foto a":"Скачать фото","Telechaje vwa a":"Скачать голосовое","Efase piblikasyon an":"Удалить публикацию","🔒 Gwoup verouye":"🔒 Заблокированная группа","Li":"Прочитано","Rive":"Доставлено","NEVIATALK vèsyon 1.8.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.0 : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks ak koulè app la. Anvan : logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK версия 1.8.0 — общайся в реальном времени с людьми, у которых то же приложение. Новое в 1.8.0: блокировка контактов и чёрный список, конфиденциальность статуса, повторные публикации и упоминания в статусах, редактирование сообщений в течение 15 минут, шрифт текста и цвет приложения. Ранее: логотип NEVIATALK, настройки языка, показываются только имена, мелодия для каждого контакта, групповые звонки, заблокированные чаты, подписчики и эфиры.","🚫 Bloke kontak la":"🚫 Заблокировать контакт","✅ Debloke kontak la":"✅ Разблокировать контакт","🚫 Lis nwa":"🚫 Чёрный список","Debloke":"Разблокировать","🚫 Mesaj kache":"🚫 Скрытое сообщение","Moun ou bloke yo pa ka voye w mesaj ni rele w, epi yo pa parèt nan lis kontak ak diskisyon w yo ankò.":"Люди, которых ты заблокировал, больше не могут писать или звонить тебе и больше не появляются в твоих контактах и чатах.","Nan gwoup yo, mesaj moun ou bloke yo ap kache nan ekran pa w sèlman ; lòt manm yo ap kontinye wè yo.":"В группах сообщения заблокированных тобой людей скрыты только на твоём экране; другие участники продолжат их видеть.","Poko gen moun ou bloke.":"Ты пока никого не заблокировал.","Wè epi debloke moun ou te bloke yo.":"Посмотри и разблокируй людей, которых ты заблокировал."," moun bloke":" заблокировано","Bloke ":"Заблокировать "," ? Moun sa a pa ap ka voye w mesaj ni rele w ankò, epi li pa ap parèt nan lis kontak ak diskisyon w yo. Nan gwoup yo, mesaj li yo ap kache nan ekran pa w. Ou ka debloke l nenpòt lè nan Anviwònman → 🚫 Lis nwa.":"? Этот человек больше не сможет писать или звонить тебе и больше не будет появляться в твоих контактах и чатах. В группах его сообщения будут скрыты на твоём экране. Ты можешь разблокировать его в любое время в Настройки → 🚫 Чёрный список.","Debloke ":"Разблокировать "," ? Moun sa a ap ka voye w mesaj epi rele w ankò.":"? Этот человек снова сможет писать и звонить тебе.","Ou bloke ":"Ты заблокировал ","Ou debloke ":"Ты разблокировал ",". Debloke l nan Anviwònman → 🚫 Lis nwa pou w pale avè l ankò.":". Разблокируй его в Настройки → 🚫 Чёрный список, чтобы снова с ним общаться.","👁 Vi prive estati":"👁 Конфиденциальность статуса","👁 Vi prive estati : ":"👁 Конфиденциальность статуса: ","👁 Odyans : ":"👁 Аудитория: ","Chwazi odyans estati a":"Выбрать аудиторию статуса","Tout moun":"Все","Eksepte...":"Кроме...","Sèlman...":"Только...","Tout moun ki gen NEVIATALK ka wè estati w yo.":"Все, у кого есть NEVIATALK, могут видеть твои статусы.","Sèlman kontak ou yo ka wè estati w yo.":"Только твои контакты могут видеть твои статусы.","Tout moun eksepte moun ou chwazi yo.":"Все, кроме выбранных тобой людей.","Sèlman moun ou chwazi yo ka wè estati w yo.":"Только выбранные тобой люди могут видеть твои статусы.","Chwazi ki moun ki ka wè estati w yo.":"Выбери, кто может видеть твои статусы.","Eksepte ":"Кроме ","Sèlman ":"Только "," kontak":" контакт(ов)","Eksepte moun sa yo":"Кроме этих людей","Sèlman moun sa yo":"Только эти люди","Moun ou chwazi yo pa ap wè estati w yo.":"Выбранные тобой люди не будут видеть твои статусы.","Sèlman moun ou chwazi yo ap wè estati w yo.":"Только выбранные тобой люди будут видеть твои статусы.","Chwazi omwen yon kontak pou « Sèlman... ».":"Выбери хотя бы один контакт для «Только...».","Vi prive estati a anrejistre ✅":"Конфиденциальность статуса сохранена ✅","Pibliye yon estati tèks, foto, audio oswa videyo (foto ak videyo soti nan galri a). Chwazi ki moun ki ka wè l ak bouton Vi prive a, epi l ap disparèt otomatikman apre 24 èdtan.":"Опубликуй текстовый, фото-, аудио- или видеостатус (фото и видео — из галереи). Выбери, кто может его видеть, кнопкой конфиденциальности, а через 24 часа он исчезнет автоматически.","@ Mansyone":"@ Упомянуть","Mansyone nan estati a":"Упоминание в статусе","Chwazi kontak ak gwoup ou vle mansyone yo. Y ap resevwa yon notifikasyon.":"Выбери контакты и группы, которые хочешь упомянуть. Они получат уведомление.","Retire mansyon an":"Убрать упоминание"," mansyone w nan estati li 📣":" упомянул(а) тебя в своём статусе 📣"," mansyone gwoup ":" упомянул(а) группу "," nan estati li 📣":" в своём статусе 📣","Gwoup sa a pa disponib.":"Эта группа недоступна.","↪️ Repataje":"↪️ Поделиться снова","↪️ Repataje depi":"↪️ Повторная публикация от","Estati a repataje ✅ Li parèt nan estati pa w kounye a.":"Статус опубликован снова ✅ Теперь он появляется в твоих статусах.","Ap repataje…":"Повторная публикация…","✏️ Modifye":"✏️ Изменить","✏️ Modifye mesaj la":"✏️ Изменить сообщение","Ou ka modifye yon mesaj pandan 15 minit apre w voye l.":"Сообщение можно редактировать в течение 15 минут после отправки.","15 minit yo pase : ou pa ka modifye mesaj sa a ankò.":"15 минут прошли: это сообщение больше нельзя редактировать.","Anrejistre":"Сохранить","Ap anrejistre…":"Сохранение…","Mesaj la pa ka vid.":"Сообщение не может быть пустым.","Mesaj la modifye ✅":"Сообщение изменено ✅","modifye":"изменено","🔤 Polis":"🔤 Шрифт","Chwazi polis ak gwosè tèks ou pi renmen an. Li aplike nan tout app la.":"Выбери любимый шрифт и размер текста. Это применяется ко всему приложению.","Defò":"По умолчанию","Serif":"С засечками","Monospace":"Моноширинный","Awondi":"Округлый","Elegan":"Элегантный","Gwosè tèks":"Размер текста","Gwosè tèks : Ti":"Размер текста: маленький","Gwosè tèks : Nòmal":"Размер текста: обычный","Gwosè tèks : Gwo":"Размер текста: большой","Bonjou ! Sa a se yon egzanp tèks NEVIATALK.":"Привет! Это пример текста NEVIATALK.","🎨 Koulè app la":"🎨 Цвет приложения","Koulè klavye telefòn nan menm depann de paramèt telefòn ou; isit la w chanje koulè NEVIATALK la, enkli ba kote w ekri mesaj la.":"Цвет клавиатуры телефона зависит от настроек твоего телефона; здесь ты меняешь цвет NEVIATALK, включая панель, где пишешь сообщения.","Mov":"Фиолетовый","Vèt":"Зелёный","Ble":"Синий","Woz":"Розовый","Oranj":"Оранжевый","Wouj":"Красный","Fini":"Готово"," chwazi":" выбрано","Peyi ou":"Твоя страна","Peyi moun nan":"Страна собеседника","Kòd peyi a":"Код страны","Egzanp : +351":"Пример: +351","Egzanp : 3456 7890":"Пример: 3456 7890","Ou ka enskri depi nenpòt peyi ak nimewo w ak email ou. Chwazi peyi w, epi ekri nimewo w san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Ты можешь зарегистрироваться из любой страны по своему номеру и email. Выбери свою страну, затем введи номер без кода страны. Если ты уже ввёл полный номер с +, мы сохраним его как есть.","Ou ka ajoute yon moun depi nenpòt peyi ak nimewo li. Chwazi peyi moun nan, epi ekri nimewo li san kòd peyi a. Si w deja ekri nimewo konplè a ak +, n ap respekte l.":"Ты можешь добавить человека из любой страны по его номеру. Выбери страну собеседника, затем введи его номер без кода страны. Если ты уже ввёл полный номер с +, мы сохраним его как есть.","Ekri yon nimewo telefòn ki valab pou peyi w chwazi a.":"Введи действительный номер телефона для выбранной страны.","Ekri kòd peyi a (egzanp : +351) epi yon nimewo telefòn ki valab.":"Введи код страны (пример: +351) и действительный номер телефона.","Ekri non moun nan ak yon nimewo telefòn ki valab pou peyi w chwazi a.":"Введи имя человека и действительный номер телефона для выбранной страны.","Ekri kòd peyi a (egzanp : +351) epi nimewo moun nan.":"Введи код страны (пример: +351) и номер собеседника.","NEVIATALK vèsyon 1.8.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.8.1 : enskripsyon entènasyonal ak selektè peyi, pou moun nan tout peyi yo itilize nimewo ak email yo. Anvan : bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, paramèt lang, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK версия 1.8.1 — общайся в реальном времени с людьми, у которых то же приложение. Новое в 1.8.1: международная регистрация с выбором страны, чтобы люди в каждой стране могли использовать свой номер и email. Ранее: блокировка контактов и чёрный список, конфиденциальность статуса, повторные публикации и упоминания в статусах, редактирование сообщений в течение 15 минут, шрифт текста, цвет приложения, логотип NEVIATALK, настройки языка, показываются только имена людей, мелодия для каждого контакта, групповые звонки, заблокированные чаты, подписчики и эфиры.","NEVIATALK vèsyon 1.9.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.0 : 13 lang — Kreyòl Ayisyen (pa defo), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — chak moun ka mete app la nan lang rejyon li. Anvan : enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK версия 1.9.0 — общайся в реальном времени с людьми, у которых то же приложение. Новое в 1.9.0: 13 языков — Kreyòl Ayisyen (по умолчанию), Français, English, Español, Português, Deutsch, Italiano, Nederlands, العربية, 中文, 日本語, 한국어, Русский — каждый может установить приложение на языке своего региона. Ранее: международная регистрация с выбором страны, блокировка контактов и чёрный список, конфиденциальность статуса, повторные публикации и упоминания в статусах, редактирование сообщений в течение 15 минут, шрифт текста, цвет приложения, логотип NEVIATALK, показываются только имена людей, мелодия для каждого контакта, групповые звонки, заблокированные чаты, подписчики и эфиры."};
/* 1.9.1 : nouvo tèks (yon sèl kont pa email) */
Object.assign(I18N_DICT.fr, {"Yon sèl kont pa email.":"Un seul compte par email.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Cet email a déjà un compte NEVIATALK. Utilisez un autre email, ou inscrivez-vous avec le numéro de votre compte.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK version 1.9.1 — discutez en temps réel avec les personnes qui ont la même application. Nouveauté 1.9.1 : un seul compte par email — impossible d'ouvrir plusieurs comptes avec le même email. Avant : 13 langues (créole haïtien par défaut), inscription internationale avec sélecteur de pays, blocage de contacts et liste noire, confidentialité des statuts, repartage et mentions dans les statuts, modification des messages pendant 15 minutes, police de texte, couleur de l'application, logo NEVIATALK, seuls les noms des personnes s'affichent, sonnerie par contact, appels de groupe, conversations verrouillées, abonnés et directs."});
Object.assign(I18N_DICT.en, {"Yon sèl kont pa email.":"One account per email.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"This email already has a NEVIATALK account. Use another email, or register with your account's phone number.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK version 1.9.1 — chat in real time with people who have the same app. New in 1.9.1: one account per email — you cannot open several accounts with the same email. Before: 13 languages (Haitian Creole by default), international registration with a country selector, contact blocking and blacklist, status privacy, resharing and mentions in statuses, editing messages for 15 minutes, text font, app color, NEVIATALK logo, only people's names are shown, ringtone per contact, group calls, locked conversations, followers and live."});
Object.assign(I18N_DICT.es, {"Yon sèl kont pa email.":"Una sola cuenta por correo electrónico.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Este correo ya tiene una cuenta NEVIATALK. Usa otro correo o regístrate con el número de tu cuenta.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versión 1.9.1 — chatea en tiempo real con personas que tienen la misma app. Novedad en 1.9.1: una sola cuenta por correo — no se pueden abrir varias cuentas con el mismo correo. Antes: 13 idiomas (criollo haitiano por defecto), registro internacional con selector de país, bloqueo de contactos y lista negra, privacidad de estados, recompartir y menciones en estados, editar mensajes durante 15 minutos, fuente de texto, color de la app, logo NEVIATALK, solo se muestran los nombres, tono por contacto, llamadas grupales, chats bloqueados, seguidores y directos."});
Object.assign(I18N_DICT.pt, {"Yon sèl kont pa email.":"Uma única conta por e-mail.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Este e-mail já tem uma conta NEVIATALK. Use outro e-mail ou cadastre-se com o número da sua conta.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versão 1.9.1 — converse em tempo real com pessoas que têm o mesmo app. Novidade na 1.9.1: uma única conta por e-mail — não é possível abrir várias contas com o mesmo e-mail. Antes: 13 idiomas (crioulo haitiano por padrão), cadastro internacional com seletor de país, bloqueio de contatos e lista negra, privacidade de status, recompartilhar e menções em status, editar mensagens por 15 minutos, fonte de texto, cor do app, logo NEVIATALK, apenas os nomes são exibidos, toque por contato, chamadas em grupo, conversas bloqueadas, seguidores e lives."});
Object.assign(I18N_DICT.de, {"Yon sèl kont pa email.":"Nur ein Konto pro E-Mail-Adresse.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Diese E-Mail-Adresse hat bereits ein NEVIATALK-Konto. Verwende eine andere E-Mail-Adresse oder registriere dich mit der Nummer deines Kontos.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK Version 1.9.1 — chatte in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.9.1: nur ein Konto pro E-Mail-Adresse — mehrere Konten mit derselben E-Mail-Adresse sind nicht möglich. Vorher: 13 Sprachen (Haitianisches Kreolisch als Standard), internationale Registrierung mit Länderauswahl, Kontakte blockieren und schwarze Liste, Status-Privatsphäre, Status erneut teilen und Erwähnungen, Nachrichten 15 Minuten lang bearbeiten, Textschrift, App-Farbe, NEVIATALK-Logo, nur Namen werden angezeigt, Klingelton pro Kontakt, Gruppenanrufe, gesperrte Chats, Follower und Live."});
Object.assign(I18N_DICT.it, {"Yon sèl kont pa email.":"Un solo account per email.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Questa email ha già un account NEVIATALK. Usa un'altra email oppure registrati con il numero del tuo account.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versione 1.9.1 — chatta in tempo reale con le persone che hanno la stessa app. Novità nella 1.9.1: un solo account per email — non si possono aprire più account con la stessa email. Prima: 13 lingue (creolo haitiano predefinita), registrazione internazionale con selettore di paese, blocco dei contatti e lista nera, privacy dello stato, ricondivisione e menzioni negli stati, modifica dei messaggi per 15 minuti, carattere del testo, colore dell'app, logo NEVIATALK, mostrati solo i nomi delle persone, suoneria per contatto, chiamate di gruppo, chat bloccate, follower e dirette."});
Object.assign(I18N_DICT.nl, {"Yon sèl kont pa email.":"Eén account per e-mailadres.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"Dit e-mailadres heeft al een NEVIATALK-account. Gebruik een ander e-mailadres of registreer met het nummer van je account.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK versie 1.9.1 — chat in realtime met mensen die dezelfde app hebben. Nieuw in 1.9.1: één account per e-mailadres — meerdere accounts met hetzelfde e-mailadres openen kan niet. Eerder: 13 talen (Haïtiaans-Creools als standaard), internationale registratie met landkeuze, contacten blokkeren en zwarte lijst, statusprivacy, status opnieuw delen en vermeldingen, berichten 15 minuten bewerken, tekstlettertype, appkleur, NEVIATALK-logo, alleen namen worden getoond, beltoon per contact, groepsgesprekken, vergrendelde chats, volgers en live."});
Object.assign(I18N_DICT.ar, {"Yon sèl kont pa email.":"حساب واحد فقط لكل بريد إلكتروني.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"هذا البريد الإلكتروني لديه حساب NEVIATALK بالفعل. استخدم بريدًا إلكترونيًا آخر، أو سجّل برقم حسابك.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK الإصدار 1.9.1 — تحدث في الوقت الحقيقي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.9.1: حساب واحد فقط لكل بريد إلكتروني — لا يمكن فتح عدة حسابات بنفس البريد الإلكتروني. قبل ذلك: 13 لغة (الكريولية الهايتية افتراضيًا)، تسجيل دولي مع محدد الدولة، حظر جهات الاتصال والقائمة السوداء، خصوصية الحالة، إعادة مشاركة الحالة والإشارات فيها، تعديل الرسائل لمدة 15 دقيقة، خط النص، لون التطبيق، شعار NEVIATALK، تظهر الأسماء فقط، نغمة لكل جهة اتصال، مكالمات جماعية، محادثات مقفلة، متابعون وبث مباشر."});
Object.assign(I18N_DICT.zh, {"Yon sèl kont pa email.":"每个邮箱只能注册一个账号。","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"该邮箱已有 NEVIATALK 账号。请使用其他邮箱，或用你账号的电话号码注册。","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 1.9.1 版 — 与使用同一应用的人实时聊天。1.9.1 新功能：每个邮箱只能注册一个账号 — 不能用同一邮箱开多个账号。此前：13 种语言（默认海地克里奥尔语）、带国家选择器的国际注册、屏蔽联系人与黑名单、状态隐私、转发状态与状态提及、15 分钟内编辑消息、文本字体、应用颜色、NEVIATALK 标志、仅显示姓名、每个联系人专属铃声、群组通话、锁定对话、关注者与直播。"});
Object.assign(I18N_DICT.ja, {"Yon sèl kont pa email.":"1つのメールアドレスにつきアカウントは1つだけです。","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"このメールアドレスにはすでに NEVIATALK アカウントがあります。別のメールアドレスを使うか、アカウントの電話番号で登録してください。","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK バージョン 1.9.1 — 同じアプリを持つ人とリアルタイムでチャット。1.9.1 の新機能：1つのメールアドレスにつきアカウントは1つだけ — 同じメールアドレスで複数のアカウントは開けません。これまで：13言語（デフォルトはハイチ・クレオール語）、国セレクター付き国際登録、連絡先のブロックとブラックリスト、ステータスのプライバシー、ステータスの再共有とメンション、15分間のメッセージ編集、テキストフォント、アプリの色、NEVIATALK ロゴ、名前のみ表示、連絡先ごとの着信音、グループ通話、ロックされたチャット、フォロワーとライブ。"});
Object.assign(I18N_DICT.ko, {"Yon sèl kont pa email.":"이메일 하나당 계정은 하나만 만들 수 있습니다.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"이 이메일에는 이미 NEVIATALK 계정이 있습니다. 다른 이메일을 사용하거나 계정의 전화번호로 가입하세요.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK 버전 1.9.1 — 같은 앱을 가진 사람들과 실시간으로 채팅하세요. 1.9.1 새 기능: 이메일 하나당 계정 하나 — 같은 이메일로 여러 계정을 만들 수 없습니다. 이전: 13개 언어(기본값 아이티 크레올어), 국가 선택기가 있는 국제 가입, 연락처 차단 및 블랙리스트, 상태 개인정보, 상태 다시 공유 및 멘션, 15분 동안 메시지 수정, 텍스트 글꼴, 앱 색상, NEVIATALK 로고, 이름만 표시, 연락처별 벨소리, 그룹 통화, 잠긴 대화, 팔로워 및 라이브."});
Object.assign(I18N_DICT.ru, {"Yon sèl kont pa email.":"Только один аккаунт на один адрес электронной почты.","Email sa a deja gen yon kont NEVIATALK. Itilize yon lòt email, oswa enskri ak nimewo kont ou a.":"На этот адрес электронной почты уже зарегистрирован аккаунт NEVIATALK. Используйте другой адрес или зарегистрируйтесь с номером вашего аккаунта.","NEVIATALK vèsyon 1.9.1 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.1 : yon sèl kont pa email — yon moun pa ka ouvri plizyè kont ak menm email la. Anvan : 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal ak selektè peyi, bloke kontak ak lis nwa, vi prive estati, repataje ak mansyone nan estati, modifye mesaj pandan 15 minit, polis tèks, koulè app la, logo NEVIATALK, sèlman non moun yo parèt, sonri pa kontak, apèl gwoup, konvèsasyon verouye, abòne ak live.":"NEVIATALK версия 1.9.1 — общайтесь в реальном времени с людьми, у которых то же приложение. Новое в 1.9.1: только один аккаунт на один адрес электронной почты — нельзя открыть несколько аккаунтов с одним адресом. Ранее: 13 языков (гаитянский креольский по умолчанию), международная регистрация с выбором страны, блокировка контактов и чёрный список, конфиденциальность статуса, повторная публикация статуса и упоминания, редактирование сообщений в течение 15 минут, шрифт текста, цвет приложения, логотип NEVIATALK, показываются только имена, мелодия для каждого контакта, групповые звонки, заблокированные чаты, подписчики и прямые эфиры."});
/* 1.9.2 : bouton retour telefon nan */
Object.assign(I18N_DICT.fr, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK version 1.9.2 — discutez en temps réel avec les personnes qui ont la même application. Nouveauté 1.9.2 : le bouton retour du téléphone fonctionne dans l'application — il ferme les fenêtres, revient à l'écran précédent et quitte l'application depuis Discussions. Avant : un seul compte par email, 13 langues (créole haïtien par défaut), inscription internationale, blocage de contacts, confidentialité des statuts, modification des messages, sonnerie par contact, appels de groupe, abonnés et directs."});
Object.assign(I18N_DICT.en, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK version 1.9.2 — chat in real time with people who have the same app. New in 1.9.2: the phone's back button works in the app — it closes windows, returns to the previous screen, and exits the app from Chats. Before: one account per email, 13 languages (Haitian Creole by default), international registration, contact blocking, status privacy, editing messages, ringtone per contact, group calls, followers and live."});
Object.assign(I18N_DICT.es, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK versión 1.9.2 — chatea en tiempo real con personas que tienen la misma app. Novedad en 1.9.2: el botón de retroceso del teléfono funciona en la app — cierra ventanas, vuelve a la pantalla anterior y sale de la app desde Chats. Antes: una sola cuenta por correo, 13 idiomas (criollo haitiano por defecto), registro internacional, bloqueo de contactos, privacidad de estados, editar mensajes, tono por contacto, llamadas grupales, seguidores y directos."});
Object.assign(I18N_DICT.pt, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK versão 1.9.2 — converse em tempo real com pessoas que têm o mesmo app. Novidade na 1.9.2: o botão voltar do telefone funciona no app — fecha janelas, volta à tela anterior e sai do app a partir de Conversas. Antes: uma única conta por e-mail, 13 idiomas (crioulo haitiano por padrão), cadastro internacional, bloqueio de contatos, privacidade de status, editar mensagens, toque por contato, chamadas em grupo, seguidores e lives."});
Object.assign(I18N_DICT.de, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK Version 1.9.2 — chatte in Echtzeit mit Personen, die dieselbe App haben. Neu in 1.9.2: die Zurück-Taste des Telefons funktioniert in der App — sie schließt Fenster, kehrt zum vorherigen Bildschirm zurück und beendet die App von Chats aus. Vorher: nur ein Konto pro E-Mail-Adresse, 13 Sprachen (Haitianisches Kreolisch als Standard), internationale Registrierung, Kontakte blockieren, Status-Privatsphäre, Nachrichten bearbeiten, Klingelton pro Kontakt, Gruppenanrufe, Follower und Live."});
Object.assign(I18N_DICT.it, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK versione 1.9.2 — chatta in tempo reale con le persone che hanno la stessa app. Novità nella 1.9.2: il pulsante Indietro del telefono funziona nell'app — chiude le finestre, torna alla schermata precedente ed esce dall'app da Chat. Prima: un solo account per email, 13 lingue (creolo haitiano predefinita), registrazione internazionale, blocco dei contatti, privacy dello stato, modifica dei messaggi, suoneria per contatto, chiamate di gruppo, follower e dirette."});
Object.assign(I18N_DICT.nl, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK versie 1.9.2 — chat in realtime met mensen die dezelfde app hebben. Nieuw in 1.9.2: de terugknop van de telefoon werkt in de app — hij sluit vensters, keert terug naar het vorige scherm en sluit de app af vanuit Chats. Eerder: één account per e-mailadres, 13 talen (Haïtiaans-Creools als standaard), internationale registratie, contacten blokkeren, statusprivacy, berichten bewerken, beltoon per contact, groepsgesprekken, volgers en live."});
Object.assign(I18N_DICT.ar, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK الإصدار 1.9.2 — تحدث في الوقت الحقيقي مع الأشخاص الذين لديهم التطبيق نفسه. جديد في 1.9.2: زر الرجوع في الهاتف يعمل داخل التطبيق — يغلق النوافذ، ويعود إلى الشاشة السابقة، ويخرج من التطبيق من الدردشات. قبل ذلك: حساب واحد فقط لكل بريد إلكتروني، 13 لغة (الكريولية الهايتية افتراضيًا)، تسجيل دولي، حظر جهات الاتصال، خصوصية الحالة، تعديل الرسائل، نغمة لكل جهة اتصال، مكالمات جماعية، متابعون وبث مباشر."});
Object.assign(I18N_DICT.zh, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK 1.9.2 版 — 与使用同一应用的人实时聊天。1.9.2 新功能：手机的返回键可在应用内使用 — 关闭窗口、返回上一屏幕，并在聊天列表退出应用。此前：每个邮箱只能注册一个账号、13 种语言（默认海地克里奥尔语）、国际注册、屏蔽联系人、状态隐私、编辑消息、每个联系人专属铃声、群组通话、关注者与直播。"});
Object.assign(I18N_DICT.ja, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK バージョン 1.9.2 — 同じアプリを持つ人とリアルタイムでチャット。1.9.2 の新機能：電話の戻るボタンがアプリ内で使えます — ウィンドウを閉じ、前の画面に戻り、チャット一覧からアプリを終了します。これまで：1つのメールアドレスにつきアカウントは1つだけ、13言語（デフォルトはハイチ・クレオール語）、国際登録、連絡先のブロック、ステータスのプライバシー、メッセージ編集、連絡先ごとの着信音、グループ通話、フォロワーとライブ。"});
Object.assign(I18N_DICT.ko, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK 버전 1.9.2 — 같은 앱을 가진 사람들과 실시간으로 채팅하세요. 1.9.2 새 기능: 휴대폰의 뒤로 버튼이 앱에서 작동합니다 — 창을 닫고, 이전 화면으로 돌아가고, 채팅 목록에서 앱을 종료합니다. 이전: 이메일 하나당 계정 하나, 13개 언어(기본값 아이티 크레올어), 국제 가입, 연락처 차단, 상태 개인정보, 메시지 수정, 연락처별 벨소리, 그룹 통화, 팔로워 및 라이브."});
Object.assign(I18N_DICT.ru, {"NEVIATALK vèsyon 1.9.2 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 1.9.2 : bouton retour telefòn nan mache nan app la — li fèmen fenèt yo, li retounen nan ekran anvan an, epi li soti nan app la lè w sou Diskisyon. Anvan : yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, sonri pa kontak, apèl gwoup, abòne ak live.": "NEVIATALK версия 1.9.2 — общайтесь в реальном времени с людьми, у которых то же приложение. Новое в 1.9.2: кнопка «Назад» телефона работает в приложении — закрывает окна, возвращается на предыдущий экран и выходит из приложения из списка чатов. Ранее: только один аккаунт на один адрес электронной почты, 13 языков (гаитянский креольский по умолчанию), международная регистрация, блокировка контактов, конфиденциальность статуса, редактирование сообщений, мелодия для каждого контакта, групповые звонки, подписчики и прямые эфиры."});
Object.assign(I18N_DICT.fr, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK version 2.0.0 — discutez en temps réel avec les personnes qui ont la même application. Nouveau dans 2.0.0 : mises à jour silencieuses — les nouvelles versions se téléchargent en arrière-plan et s'appliquent à la réouverture de l'app, sans rien télécharger. Avant : bouton retour du téléphone, un seul compte par email, 13 langues (créole haïtien par défaut), inscription internationale, blocage de contacts, confidentialité des statuts, modification des messages, abonnés et live.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " téléchargée en silence. Elle s'appliquera à la réouverture de l'app — vous n'avez rien à télécharger.", "Aplike kounye a": "Appliquer maintenant", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Les mises à jour sont silencieuses désormais : les nouvelles versions se téléchargent en arrière-plan et s'appliquent à la réouverture de l'app, sans rien télécharger."});
Object.assign(I18N_DICT.en, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK version 2.0.0 — talk in real time with people who have the same app. New in 2.0.0: silent updates — new versions download in the background and apply when you reopen the app, with nothing for you to download. Before: phone back button, one account per email, 13 languages (Haitian Creole by default), international registration, contact blocking, status privacy, message editing, followers and live.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " downloaded silently. It will apply when you reopen the app — you don't need to download anything.", "Aplike kounye a": "Apply now", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Updates are silent now: new versions download in the background and apply when you reopen the app, with nothing for you to download."});
Object.assign(I18N_DICT.es, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK versión 2.0.0 — habla en tiempo real con personas que tienen la misma app. Nuevo en 2.0.0: actualizaciones silenciosas — las nuevas versiones se descargan en segundo plano y se aplican al reabrir la app, sin descargar nada. Antes: botón de retroceso del teléfono, una sola cuenta por correo, 13 idiomas (criollo haitiano por defecto), registro internacional, bloqueo de contactos, privacidad de estados, edición de mensajes, seguidores y en vivo.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " descargada en silencio. Se aplicará al reabrir la app — no necesitas descargar nada.", "Aplike kounye a": "Aplicar ahora", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Las actualizaciones ahora son silenciosas: las nuevas versiones se descargan en segundo plano y se aplican al reabrir la app, sin descargar nada."});
Object.assign(I18N_DICT.pt, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK versão 2.0.0 — fale em tempo real com pessoas que têm o mesmo aplicativo. Novo na 2.0.0: atualizações silenciosas — as novas versões são baixadas em segundo plano e aplicadas ao reabrir o aplicativo, sem baixar nada. Antes: botão voltar do telefone, uma única conta por e-mail, 13 idiomas (crioulo haitiano por padrão), cadastro internacional, bloqueio de contatos, privacidade de status, edição de mensagens, seguidores e ao vivo.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " baixada em silêncio. Será aplicada ao reabrir o aplicativo — você não precisa baixar nada.", "Aplike kounye a": "Aplicar agora", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "As atualizações agora são silenciosas: as novas versões são baixadas em segundo plano e aplicadas ao reabrir o aplicativo, sem baixar nada."});
Object.assign(I18N_DICT.de, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK Version 2.0.0 — chatten Sie in Echtzeit mit Menschen, die dieselbe App haben. Neu in 2.0.0: stille Updates — neue Versionen werden im Hintergrund heruntergeladen und beim erneuten Öffnen der App angewendet, ohne dass Sie etwas herunterladen müssen. Vorher: Zurück-Taste des Telefons, nur ein Konto pro E-Mail, 13 Sprachen (Haitianisch-Kreolisch standardmäßig), internationale Registrierung, Kontakte blockieren, Status-Privatsphäre, Nachrichten bearbeiten, Follower und Live.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " still heruntergeladen. Sie wird beim erneuten Öffnen der App angewendet — Sie müssen nichts herunterladen.", "Aplike kounye a": "Jetzt anwenden", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Updates sind jetzt still: neue Versionen werden im Hintergrund heruntergeladen und beim erneuten Öffnen der App angewendet, ohne dass Sie etwas herunterladen müssen."});
Object.assign(I18N_DICT.it, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK versione 2.0.0 — parla in tempo reale con le persone che hanno la stessa app. Novità nella 2.0.0: aggiornamenti silenziosi — le nuove versioni si scaricano in background e si applicano alla riapertura dell'app, senza scaricare nulla. Prima: pulsante indietro del telefono, un solo account per email, 13 lingue (creolo haitiano predefinito), registrazione internazionale, blocco contatti, privacy degli stati, modifica dei messaggi, follower e live.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " scaricata in silenzio. Si applicherà alla riapertura dell'app — non devi scaricare nulla.", "Aplike kounye a": "Applica ora", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Gli aggiornamenti ora sono silenziosi: le nuove versioni si scaricano in background e si applicano alla riapertura dell'app, senza scaricare nulla."});
Object.assign(I18N_DICT.nl, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK versie 2.0.0 — praat in realtime met mensen die dezelfde app hebben. Nieuw in 2.0.0: stille updates — nieuwe versies worden op de achtergrond gedownload en toegepast wanneer je de app opnieuw opent, zonder iets te downloaden. Voorheen: terugknop van de telefoon, één account per e-mail, 13 talen (Haïtiaans-Creools als standaard), internationale registratie, contacten blokkeren, statusprivacy, berichten bewerken, volgers en live.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " stil gedownload. Wordt toegepast wanneer je de app opnieuw opent — je hoeft niets te downloaden.", "Aplike kounye a": "Nu toepassen", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Updates zijn nu stil: nieuwe versies worden op de achtergrond gedownload en toegepast wanneer je de app opnieuw opent, zonder iets te downloaden."});
Object.assign(I18N_DICT.ar, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK الإصدار 2.0.0 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم نفس التطبيق. جديد في 2.0.0: تحديثات صامتة — تُنزَّل الإصدارات الجديدة في الخلفية وتُطبَّق عند إعادة فتح التطبيق، دون تنزيل أي شيء. قبل ذلك: زر الرجوع في الهاتف، حساب واحد لكل بريد إلكتروني، 13 لغة (الكريولية الهايتية افتراضيًا)، التسجيل الدولي، حظر جهات الاتصال، خصوصية الحالة، تعديل الرسائل، المتابعون والبث المباشر.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " تم تنزيله بصمت. سيُطبَّق عند إعادة فتح التطبيق — لا تحتاج إلى تنزيل أي شيء.", "Aplike kounye a": "تطبيق الآن", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "التحديثات صامتة الآن: تُنزَّل الإصدارات الجديدة في الخلفية وتُطبَّق عند إعادة فتح التطبيق، دون تنزيل أي شيء."});
Object.assign(I18N_DICT.zh, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK 2.0.0 版 — 与使用同一应用的人实时聊天。2.0.0 新功能：静默更新 — 新版本在后台下载，重新打开应用时自动应用，无需您下载任何东西。此前：手机返回键、每个邮箱只能注册一个账户、13 种语言（默认海地克里奥尔语）、国际注册、屏蔽联系人、状态隐私、编辑消息、关注者和直播。", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " 已静默下载。重新打开应用时将自动应用 — 您无需下载任何东西。", "Aplike kounye a": "立即应用", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "更新现在是静默的：新版本在后台下载，重新打开应用时自动应用，无需您下载任何东西。"});
Object.assign(I18N_DICT.ja, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK バージョン 2.0.0 — 同じアプリを持つ人とリアルタイムで話せます。2.0.0 の新機能：サイレントアップデート — 新しいバージョンはバックグラウンドでダウンロードされ、アプリを再度開いたときに適用されます。何もダウンロードする必要はありません。これまで：電話の戻るボタン、メールごとに1アカウント、13言語（デフォルトはハイチ・クレオール語）、国際登録、連絡先のブロック、ステータスのプライバシー、メッセージの編集、フォロワーとライブ。", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " がサイレントにダウンロードされました。アプリを再度開いたときに適用されます — 何もダウンロードする必要はありません。", "Aplike kounye a": "今すぐ適用", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "アップデートはサイレントになりました：新しいバージョンはバックグラウンドでダウンロードされ、アプリを再度開いたときに適用されます。何もダウンロードする必要はありません。"});
Object.assign(I18N_DICT.ko, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK 버전 2.0.0 — 같은 앱을 가진 사람들과 실시간으로 대화하세요. 2.0.0의 새로운 기능: 자동 업데이트 — 새 버전이 백그라운드에서 다운로드되고 앱을 다시 열 때 적용되며, 직접 다운로드할 필요가 없습니다. 이전: 휴대폰 뒤로 가기 버튼, 이메일당 계정 1개, 13개 언어(기본값 아이티 크리올어), 국제 가입, 연락처 차단, 상태 개인정보, 메시지 수정, 팔로워 및 라이브.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " 버전이 조용히 다운로드되었습니다. 앱을 다시 열 때 적용됩니다 — 아무것도 다운로드할 필요가 없습니다.", "Aplike kounye a": "지금 적용", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "이제 업데이트가 자동으로 이루어집니다: 새 버전이 백그라운드에서 다운로드되고 앱을 다시 열 때 적용되며, 직접 다운로드할 필요가 없습니다."});
Object.assign(I18N_DICT.ru, {"NEVIATALK vèsyon 2.0.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.0.0 : aktyalizasyon an silans — nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen. Anvan : bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.": "NEVIATALK версия 2.0.0 — общайтесь в реальном времени с людьми, у которых то же приложение. Новое в 2.0.0: тихие обновления — новые версии загружаются в фоне и применяются при повторном открытии приложения, ничего скачивать не нужно. Ранее: кнопка «Назад» телефона, только один аккаунт на один адрес электронной почты, 13 языков (гаитянский креольский по умолчанию), международная регистрация, блокировка контактов, конфиденциальность статуса, редактирование сообщений, подписчики и прямые эфиры.", " telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.": " тихо загружена. Она применится при повторном открытии приложения — ничего скачивать не нужно.", "Aplike kounye a": "Применить сейчас", "Aktalizasyon yo fèt an silans kounye a : nouvo vèsyon yo telechaje an background epi yo aplike lè w rouvri app la, san w pa bezwen telechaje anyen.": "Обновления теперь тихие: новые версии загружаются в фоне и применяются при повторном открытии приложения, ничего скачивать не нужно."});
/* 2.1.0 : nouvo ekran Akèy + bouton Chat (12 lang, Kreyòl pa defo) */
Object.assign(I18N_DICT.fr, {"Akèy":"Accueil","Chat":"Chat","Peze pou w wè profil ou":"Appuyez pour voir votre profil","Abòne m yo":"Mes abonnés","Moun m ap swiv":"Personnes que je suis","Louvri live la":"Ouvrir le live","Estati ak chèn":"Statuts et chaînes","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Pas encore de discussion. Appuyez sur le bouton vert en bas à droite pour commencer un nouveau message, ou invitez vos amis à installer NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"Aucune discussion ne correspond à la recherche.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"Le PIN et la liste des conversations verrouillées sont conservés sur ce téléphone uniquement. Les conversations verrouillées n'apparaissent pas dans la liste Chat ; vous avez besoin du PIN pour les voir."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » est verrouillée 🔒 Elle n'apparaîtra pas dans la liste Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK version 2.1.0 — discutez en temps réel avec les personnes qui ont la même application. Nouveau dans 2.1.0 : nouvel écran Accueil — votre profil, vos abonnés, les personnes que vous suivez et le live sur le premier écran ; les conversations dans le bouton Chat en bas. Avant : mises à jour silencieuses, bouton retour du téléphone, un seul compte par email, 13 langues (créole haïtien par défaut), inscription internationale, blocage de contacts, confidentialité des statuts, modification des messages, abonnés et live."});
Object.assign(I18N_DICT.en, {"Akèy":"Home","Chat":"Chat","Peze pou w wè profil ou":"Tap to see your profile","Abòne m yo":"My followers","Moun m ap swiv":"People I follow","Louvri live la":"Open live","Estati ak chèn":"Status and channels","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"No chats yet. Tap the green button at the bottom right to start a new message, or invite your friends to install NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"No chat matches your search.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"The PIN and the list of locked conversations are stored on this phone only. Locked conversations do not appear in the Chat list; you need the PIN to see them."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » is locked 🔒 It will not appear in the Chat list.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK version 2.1.0 — talk in real time with people who have the same app. New in 2.1.0: new Home screen — your profile, your followers, the people you follow and live on the first screen; conversations in the Chat button at the bottom. Before: silent updates, phone back button, one account per email, 13 languages (Haitian Creole by default), international registration, contact blocking, status privacy, message editing, followers and live."});
Object.assign(I18N_DICT.es, {"Akèy":"Inicio","Chat":"Chat","Peze pou w wè profil ou":"Toca para ver tu perfil","Abòne m yo":"Mis seguidores","Moun m ap swiv":"Personas que sigo","Louvri live la":"Abrir el live","Estati ak chèn":"Estados y canales","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Aún no hay chats. Toca el botón verde de abajo a la derecha para empezar un mensaje nuevo o invita a tus amigos a instalar NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"Ningún chat coincide con tu búsqueda.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"El PIN y la lista de conversaciones bloqueadas se guardan solo en este teléfono. Las conversaciones bloqueadas no aparecen en la lista de Chat; necesitas el PIN para verlas."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » está bloqueada 🔒 No aparecerá en la lista de Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK versión 2.1.0 — habla en tiempo real con personas que tienen la misma app. Nuevo en 2.1.0: nueva pantalla de Inicio — tu perfil, tus seguidores, las personas que sigues y el live en la primera pantalla; las conversaciones en el botón Chat de abajo. Antes: actualizaciones silenciosas, botón de retroceso del teléfono, una sola cuenta por correo, 13 idiomas (criollo haitiano por defecto), registro internacional, bloqueo de contactos, privacidad de estados, edición de mensajes, seguidores y en vivo."});
Object.assign(I18N_DICT.pt, {"Akèy":"Início","Chat":"Chat","Peze pou w wè profil ou":"Toque para ver seu perfil","Abòne m yo":"Meus seguidores","Moun m ap swiv":"Pessoas que sigo","Louvri live la":"Abrir a live","Estati ak chèn":"Status e canais","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Ainda não há conversas. Toque no botão verde no canto inferior direito para começar uma nova mensagem ou convide seus amigos a instalar o NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"Nenhuma conversa corresponde à sua busca.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"O PIN e a lista de conversas bloqueadas ficam salvos apenas neste telefone. As conversas bloqueadas não aparecem na lista Chat; você precisa do PIN para vê-las."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » está bloqueada 🔒 Ela não aparecerá na lista Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK versão 2.1.0 — fale em tempo real com pessoas que têm o mesmo aplicativo. Novo na 2.1.0: nova tela Início — seu perfil, seus seguidores, as pessoas que você segue e a live na primeira tela; as conversas no botão Chat embaixo. Antes: atualizações silenciosas, botão voltar do telefone, uma única conta por e-mail, 13 idiomas (crioulo haitiano por padrão), cadastro internacional, bloqueio de contatos, privacidade de status, edição de mensagens, seguidores e ao vivo."});
Object.assign(I18N_DICT.de, {"Akèy":"Start","Chat":"Chat","Peze pou w wè profil ou":"Tippen, um Ihr Profil zu sehen","Abòne m yo":"Meine Follower","Moun m ap swiv":"Personen, denen ich folge","Louvri live la":"Live öffnen","Estati ak chèn":"Status und Kanäle","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Noch keine Chats. Tippen Sie auf die grüne Schaltfläche unten rechts, um eine neue Nachricht zu beginnen, oder laden Sie Ihre Freunde ein, NEVIATALK zu installieren.","Pa gen chat ki koresponn ak rechèch la.":"Kein Chat entspricht Ihrer Suche.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"Die PIN und die Liste der gesperrten Chats werden nur auf diesem Telefon gespeichert. Gesperrte Chats erscheinen nicht in der Chat-Liste; Sie brauchen die PIN, um sie zu sehen."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » ist gesperrt 🔒 Er erscheint nicht in der Chat-Liste.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK Version 2.1.0 — chatten Sie in Echtzeit mit Menschen, die dieselbe App haben. Neu in 2.1.0: neuer Startbildschirm — Ihr Profil, Ihre Follower, die Personen, denen Sie folgen, und Live auf dem ersten Bildschirm; die Chats über die Chat-Schaltfläche unten. Vorher: stille Updates, Zurück-Taste des Telefons, nur ein Konto pro E-Mail, 13 Sprachen (Haitianisch-Kreolisch standardmäßig), internationale Registrierung, Kontakte blockieren, Status-Privatsphäre, Nachrichten bearbeiten, Follower und Live."});
Object.assign(I18N_DICT.it, {"Akèy":"Home","Chat":"Chat","Peze pou w wè profil ou":"Tocca per vedere il tuo profilo","Abòne m yo":"I miei follower","Moun m ap swiv":"Persone che seguo","Louvri live la":"Apri la diretta","Estati ak chèn":"Stati e canali","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Ancora nessuna chat. Tocca il pulsante verde in basso a destra per iniziare un nuovo messaggio o invita i tuoi amici a installare NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"Nessuna chat corrisponde alla ricerca.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"Il PIN e l'elenco delle chat bloccate sono salvati solo su questo telefono. Le chat bloccate non appaiono nell'elenco Chat; serve il PIN per vederle."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » è bloccata 🔒 Non apparirà nell'elenco Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK versione 2.1.0 — parla in tempo reale con le persone che hanno la stessa app. Novità nella 2.1.0: nuova schermata Home — il tuo profilo, i tuoi follower, le persone che segui e la diretta sulla prima schermata; le conversazioni nel pulsante Chat in basso. Prima: aggiornamenti silenziosi, pulsante indietro del telefono, un solo account per email, 13 lingue (creolo haitiano predefinito), registrazione internazionale, blocco contatti, privacy degli stati, modifica dei messaggi, follower e live."});
Object.assign(I18N_DICT.nl, {"Akèy":"Home","Chat":"Chat","Peze pou w wè profil ou":"Tik om je profiel te zien","Abòne m yo":"Mijn volgers","Moun m ap swiv":"Mensen die ik volg","Louvri live la":"Live openen","Estati ak chèn":"Status en kanalen","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Nog geen chats. Tik op de groene knop rechtsonder om een nieuw bericht te starten of nodig je vrienden uit NEVIATALK te installeren.","Pa gen chat ki koresponn ak rechèch la.":"Geen chat komt overeen met je zoekopdracht.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"De pincode en de lijst met vergrendelde chats worden alleen op deze telefoon bewaard. Vergrendelde chats verschijnen niet in de Chat-lijst; je hebt de pincode nodig om ze te zien."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » is vergrendeld 🔒 Deze verschijnt niet in de Chat-lijst.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK versie 2.1.0 — praat in realtime met mensen die dezelfde app hebben. Nieuw in 2.1.0: nieuw Home-scherm — je profiel, je volgers, de mensen die je volgt en live op het eerste scherm; de gesprekken in de Chat-knop onderaan. Voorheen: stille updates, terugknop van de telefoon, één account per e-mail, 13 talen (Haïtiaans-Creools als standaard), internationale registratie, contacten blokkeren, statusprivacy, berichten bewerken, volgers en live."});
Object.assign(I18N_DICT.ar, {"Akèy":"الرئيسية","Chat":"Chat","Peze pou w wè profil ou":"اضغط لعرض ملفك الشخصي","Abòne m yo":"متابِعوني","Moun m ap swiv":"الأشخاص الذين أتابعهم","Louvri live la":"فتح البث المباشر","Estati ak chèn":"الحالات والقنوات","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"لا توجد محادثات بعد. اضغط الزر الأخضر في الأسفل على اليمين لبدء رسالة جديدة، أو ادعُ أصدقاءك لتثبيت NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"لا توجد محادثة تطابق بحثك.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"يُحفظ رمز PIN وقائمة المحادثات المقفلة على هذا الهاتف فقط. لا تظهر المحادثات المقفلة في قائمة Chat؛ تحتاج إلى رمز PIN لرؤيتها."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » مقفلة 🔒 لن تظهر في قائمة Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK الإصدار 2.1.0 — تحدث في الوقت الفعلي مع الأشخاص الذين لديهم نفس التطبيق. جديد في 2.1.0: شاشة رئيسية جديدة — ملفك الشخصي ومتابِعوك والأشخاص الذين تتابعهم والبث المباشر على الشاشة الأولى؛ والمحادثات في زر Chat في الأسفل. قبل ذلك: تحديثات صامتة، زر الرجوع في الهاتف، حساب واحد لكل بريد إلكتروني، 13 لغة (الكريولية الهايتية افتراضيًا)، التسجيل الدولي، حظر جهات الاتصال، خصوصية الحالة، تعديل الرسائل، المتابعون والبث المباشر."});
Object.assign(I18N_DICT.zh, {"Akèy":"首页","Chat":"Chat","Peze pou w wè profil ou":"点击查看你的个人资料","Abòne m yo":"我的粉丝","Moun m ap swiv":"我关注的人","Louvri live la":"打开直播","Estati ak chèn":"动态和频道","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"还没有聊天。点击右下角的绿色按钮开始新消息，或邀请朋友安装 NEVIATALK。","Pa gen chat ki koresponn ak rechèch la.":"没有与搜索匹配的聊天。","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"PIN 和已锁定对话列表仅保存在这台手机上。已锁定的对话不会出现在 Chat 列表中；需要 PIN 才能查看。"," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » 已锁定 🔒 它不会出现在 Chat 列表中。","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK 2.1.0 版 — 与使用同一应用的人实时聊天。2.1.0 新功能：全新首页 — 你的个人资料、粉丝、你关注的人和直播都在第一个屏幕上；对话在底部的 Chat 按钮中。此前：静默更新、手机返回键、每个邮箱只能注册一个账户、13 种语言（默认海地克里奥尔语）、国际注册、屏蔽联系人、状态隐私、编辑消息、关注者和直播。"});
Object.assign(I18N_DICT.ja, {"Akèy":"ホーム","Chat":"Chat","Peze pou w wè profil ou":"タップしてプロフィールを表示","Abòne m yo":"私のフォロワー","Moun m ap swiv":"フォロー中の人","Louvri live la":"ライブを開く","Estati ak chèn":"ステータスとチャンネル","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"まだチャットがありません。右下の緑のボタンをタップして新しいメッセージを始めるか、友達を NEVIATALK に招待してください。","Pa gen chat ki koresponn ak rechèch la.":"検索に一致するチャットがありません。","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"PIN とロックされたチャットのリストはこの電話にのみ保存されます。ロックされたチャットは Chat リストに表示されません。見るには PIN が必要です。"," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » はロックされました 🔒 Chat リストには表示されません。","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK バージョン 2.1.0 — 同じアプリを持つ人とリアルタイムで話せます。2.1.0 の新機能：新しいホーム画面 — プロフィール、フォロワー、フォロー中の人、ライブが最初の画面に。会話は下の Chat ボタンにあります。これまで：サイレントアップデート、電話の戻るボタン、メールごとに1アカウント、13言語（デフォルトはハイチ・クレオール語）、国際登録、連絡先のブロック、ステータスのプライバシー、メッセージの編集、フォロワーとライブ。"});
Object.assign(I18N_DICT.ko, {"Akèy":"홈","Chat":"Chat","Peze pou w wè profil ou":"탭하여 프로필 보기","Abòne m yo":"내 팔로워","Moun m ap swiv":"내가 팔로우하는 사람","Louvri live la":"라이브 열기","Estati ak chèn":"상태 및 채널","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"아직 채팅이 없습니다. 오른쪽 아래 녹색 버튼을 눌러 새 메시지를 시작하거나 친구들을 NEVIATALK에 초대하세요.","Pa gen chat ki koresponn ak rechèch la.":"검색과 일치하는 채팅이 없습니다.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"PIN과 잠긴 대화 목록은 이 휴대전화에만 저장됩니다. 잠긴 대화는 Chat 목록에 나타나지 않으며, 보려면 PIN이 필요합니다."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" »이(가) 잠겼습니다 🔒 Chat 목록에 나타나지 않습니다.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK 버전 2.1.0 — 같은 앱을 가진 사람들과 실시간으로 대화하세요. 2.1.0의 새로운 기능: 새 홈 화면 — 프로필, 팔로워, 내가 팔로우하는 사람, 라이브가 첫 화면에 있고, 대화는 아래 Chat 버튼에 있습니다. 이전: 자동 업데이트, 휴대폰 뒤로 가기 버튼, 이메일당 계정 1개, 13개 언어(기본값 아이티 크리올어), 국제 가입, 연락처 차단, 상태 개인정보, 메시지 수정, 팔로워 및 라이브."});
Object.assign(I18N_DICT.ru, {"Akèy":"Главная","Chat":"Chat","Peze pou w wè profil ou":"Нажмите, чтобы открыть профиль","Abòne m yo":"Мои подписчики","Moun m ap swiv":"Люди, на которых я подписан","Louvri live la":"Открыть эфир","Estati ak chèn":"Статусы и каналы","Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.":"Пока нет чатов. Нажмите зелёную кнопку внизу справа, чтобы начать новое сообщение, или пригласите друзей установить NEVIATALK.","Pa gen chat ki koresponn ak rechèch la.":"Нет чатов, соответствующих поиску.","PIN lan ak lis konvèsasyon verouye yo sere sou telefòn sa a sèlman. Konvèsasyon verouye yo pa parèt nan lis Chat la ; ou bezwen PIN lan pou w wè yo.":"PIN-код и список заблокированных чатов хранятся только на этом телефоне. Заблокированные чаты не отображаются в списке Chat; для просмотра нужен PIN-код."," » la verouye 🔒 Li pa ap parèt nan lis Chat la.":" » заблокирован 🔒 Он не будет отображаться в списке Chat.","NEVIATALK vèsyon 2.1.0 — pale an tan reyèl ak moun ki gen menm app la. Nouvo nan 2.1.0 : nouvo ekran Akèy — profil ou, abòne w yo, moun w ap swiv yo ak live la sou premye ekran an ; konvèsasyon yo nan bouton Chat la anba a. Anvan : aktyalizasyon an silans, bouton retour telefòn nan, yon sèl kont pa email, 13 lang (Kreyòl Ayisyen pa defo), enskripsyon entènasyonal, bloke kontak, vi prive estati, modifye mesaj, abòne ak live.":"NEVIATALK версия 2.1.0 — общайтесь в реальном времени с людьми, у которых то же приложение. Новое в 2.1.0: новый главный экран — ваш профиль, подписчики, люди, на которых вы подписаны, и эфиры на первом экране; переписки — в кнопке Chat внизу. Ранее: тихие обновления, кнопка «Назад» телефона, только один аккаунт на один адрес электронной почты, 13 языков (гаитянский креольский по умолчанию), международная регистрация, блокировка контактов, конфиденциальность статуса, редактирование сообщений, подписчики и прямые эфиры."});
/* 2.1.1 : estati byenvini ofisyèl la (13 lang) */
Object.assign(I18N_DICT.fr, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Bienvenue sur NEVIATALK ! 🌍💬 Parlez avec votre famille et vos amis partout dans le monde.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Astuce : allez dans Chat pour discuter, dans Statut pour partager vos moments, et suivez les personnes que vous aimez.", "Estati ofisyèl NEVIATALK": "Statut officiel NEVIATALK"});
Object.assign(I18N_DICT.en, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Welcome to NEVIATALK! 🌍💬 Talk with your family and friends all over the world.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Tip: go to Chat to talk, to Status to share your moments, and follow the people you love.", "Estati ofisyèl NEVIATALK": "Official NEVIATALK status"});
Object.assign(I18N_DICT.es, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "¡Bienvenido a NEVIATALK! 🌍💬 Habla con tu familia y tus amigos en todo el mundo.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Consejo: ve a Chat para hablar, a Estado para compartir tus momentos y sigue a las personas que quieres.", "Estati ofisyèl NEVIATALK": "Estado oficial de NEVIATALK"});
Object.assign(I18N_DICT.pt, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Bem-vindo ao NEVIATALK! 🌍💬 Fale com sua família e seus amigos em todo o mundo.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Dica: vá para Chat para conversar, para Status para compartilhar seus momentos e siga as pessoas que você ama.", "Estati ofisyèl NEVIATALK": "Status oficial do NEVIATALK"});
Object.assign(I18N_DICT.de, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Willkommen bei NEVIATALK! 🌍💬 Sprich mit deiner Familie und deinen Freunden auf der ganzen Welt.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Tipp: Gehe zu Chat, um zu schreiben, zu Status, um deine Momente zu teilen, und folge den Menschen, die du liebst.", "Estati ofisyèl NEVIATALK": "Offizieller NEVIATALK-Status"});
Object.assign(I18N_DICT.it, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Benvenuto su NEVIATALK! 🌍💬 Parla con la tua famiglia e i tuoi amici in tutto il mondo.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Consiglio: vai su Chat per parlare, su Stato per condividere i tuoi momenti e segui le persone che ami.", "Estati ofisyèl NEVIATALK": "Stato ufficiale NEVIATALK"});
Object.assign(I18N_DICT.nl, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Welkom bij NEVIATALK! 🌍💬 Praat met je familie en vrienden over de hele wereld.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Tip: ga naar Chat om te praten, naar Status om je momenten te delen en volg de mensen van wie je houdt.", "Estati ofisyèl NEVIATALK": "Officiële NEVIATALK-status"});
Object.assign(I18N_DICT.ar, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "مرحبًا بك في NEVIATALK! 🌍💬 تحدث مع عائلتك وأصدقائك في جميع أنحاء العالم.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "نصيحة: اذهب إلى Chat للتحدث، وإلى الحالة لمشاركة لحظاتك، وتابِع الأشخاص الذين تحبهم.", "Estati ofisyèl NEVIATALK": "حالة NEVIATALK الرسمية"});
Object.assign(I18N_DICT.zh, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "欢迎使用 NEVIATALK！🌍💬 与世界各地的家人和朋友聊天。", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "小提示：前往 Chat 聊天，前往动态分享你的精彩时刻，并关注你喜欢的人。", "Estati ofisyèl NEVIATALK": "NEVIATALK 官方动态"});
Object.assign(I18N_DICT.ja, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "NEVIATALKへようこそ！🌍💬 世界中の家族や友だちと話そう。", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "ヒント：Chatで話し、ステータスで瞬間を共有し、大切な人をフォローしましょう。", "Estati ofisyèl NEVIATALK": "NEVIATALK公式ステータス"});
Object.assign(I18N_DICT.ko, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "NEVIATALK에 오신 것을 환영합니다! 🌍💬 전 세계 가족, 친구들과 이야기하세요.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "팁: Chat에서 대화하고, 상태에서 순간을 공유하고, 사랑하는 사람들을 팔로우하세요.", "Estati ofisyèl NEVIATALK": "NEVIATALK 공식 상태"});
Object.assign(I18N_DICT.ru, {"Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.": "Добро пожаловать в NEVIATALK! 🌍💬 Общайтесь с семьёй и друзьями по всему миру.", "Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.": "Совет: заходите в Chat, чтобы общаться, в «Статус», чтобы делиться моментами, и подписывайтесь на близких людей.", "Estati ofisyèl NEVIATALK": "Официальный статус NEVIATALK"});
Object.assign(I18N_DICT.fr, {"Jodi a": "Aujourd’hui", "Ou deja sou dènye vèsyon an.": "Vous êtes déjà sur la dernière version.", "Ap verifye aktyalizasyon an an background…": "Vérification de la mise à jour en arrière-plan…", "Ap telechaje nouvo vèsyon an an background…": "Téléchargement de la nouvelle version en arrière-plan…", "Ap aplike nouvo vèsyon an…": "Application de la nouvelle version…", "Dènye aktyalizasyon : ": "Dernière mise à jour : ", "⬇️ Mete ajou an background": "⬇️ Mettre à jour en arrière-plan", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Mettre à jour en arrière-plan (version ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Grand changement Android : cette version nécessite une nouvelle installation, une seule fois. Ensuite, les mises à jour continueront en arrière-plan.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Télécharger la nouvelle version (installation requise)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Impossible de mettre à jour en arrière-plan pour le moment. Vérifiez votre connexion Internet et réessayez."});
Object.assign(I18N_DICT.en, {"Jodi a": "Today", "Ou deja sou dènye vèsyon an.": "You are already on the latest version.", "Ap verifye aktyalizasyon an an background…": "Checking for updates in the background…", "Ap telechaje nouvo vèsyon an an background…": "Downloading the new version in the background…", "Ap aplike nouvo vèsyon an…": "Applying the new version…", "Dènye aktyalizasyon : ": "Last update: ", "⬇️ Mete ajou an background": "⬇️ Update in the background", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Update in the background (version ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Major Android change: this version needs a new install, just once. After that, updates will continue in the background.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Download the new version (install required)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Could not update in the background right now. Check your internet connection and try again."});
Object.assign(I18N_DICT.es, {"Jodi a": "Hoy", "Ou deja sou dènye vèsyon an.": "Ya estás en la última versión.", "Ap verifye aktyalizasyon an an background…": "Buscando actualizaciones en segundo plano…", "Ap telechaje nouvo vèsyon an an background…": "Descargando la nueva versión en segundo plano…", "Ap aplike nouvo vèsyon an…": "Aplicando la nueva versión…", "Dènye aktyalizasyon : ": "Última actualización: ", "⬇️ Mete ajou an background": "⬇️ Actualizar en segundo plano", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Actualizar en segundo plano (versión ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Gran cambio de Android: esta versión necesita una nueva instalación, solo una vez. Después, las actualizaciones seguirán en segundo plano.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Descargar la nueva versión (instalación necesaria)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "No se pudo actualizar en segundo plano ahora. Revisa tu conexión a internet e inténtalo de nuevo."});
Object.assign(I18N_DICT.pt, {"Jodi a": "Hoje", "Ou deja sou dènye vèsyon an.": "Você já está na versão mais recente.", "Ap verifye aktyalizasyon an an background…": "Verificando atualizações em segundo plano…", "Ap telechaje nouvo vèsyon an an background…": "Baixando a nova versão em segundo plano…", "Ap aplike nouvo vèsyon an…": "Aplicando a nova versão…", "Dènye aktyalizasyon : ": "Última atualização: ", "⬇️ Mete ajou an background": "⬇️ Atualizar em segundo plano", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Atualizar em segundo plano (versão ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Grande mudança no Android: esta versão precisa de uma nova instalação, só uma vez. Depois, as atualizações continuarão em segundo plano.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Baixar a nova versão (instalação necessária)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Não foi possível atualizar em segundo plano agora. Verifique sua conexão com a internet e tente novamente."});
Object.assign(I18N_DICT.de, {"Jodi a": "Heute", "Ou deja sou dènye vèsyon an.": "Du hast bereits die neueste Version.", "Ap verifye aktyalizasyon an an background…": "Suche im Hintergrund nach Updates…", "Ap telechaje nouvo vèsyon an an background…": "Neue Version wird im Hintergrund heruntergeladen…", "Ap aplike nouvo vèsyon an…": "Neue Version wird angewendet…", "Dènye aktyalizasyon : ": "Letztes Update: ", "⬇️ Mete ajou an background": "⬇️ Im Hintergrund aktualisieren", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Im Hintergrund aktualisieren (Version ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Große Android-Änderung: Diese Version braucht einmalig eine Neuinstallation. Danach laufen Updates weiter im Hintergrund.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Neue Version herunterladen (Installation nötig)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Aktualisierung im Hintergrund gerade nicht möglich. Prüfe deine Internetverbindung und versuch es erneut."});
Object.assign(I18N_DICT.it, {"Jodi a": "Oggi", "Ou deja sou dènye vèsyon an.": "Hai già l’ultima versione.", "Ap verifye aktyalizasyon an an background…": "Verifica aggiornamenti in background…", "Ap telechaje nouvo vèsyon an an background…": "Download della nuova versione in background…", "Ap aplike nouvo vèsyon an…": "Applicazione della nuova versione…", "Dènye aktyalizasyon : ": "Ultimo aggiornamento: ", "⬇️ Mete ajou an background": "⬇️ Aggiorna in background", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Aggiorna in background (versione ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Grande cambiamento Android: questa versione richiede una nuova installazione, una sola volta. Poi gli aggiornamenti continueranno in background.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Scarica la nuova versione (installazione richiesta)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Impossibile aggiornare in background ora. Controlla la connessione Internet e riprova."});
Object.assign(I18N_DICT.nl, {"Jodi a": "Vandaag", "Ou deja sou dènye vèsyon an.": "Je hebt al de nieuwste versie.", "Ap verifye aktyalizasyon an an background…": "Controleren op updates op de achtergrond…", "Ap telechaje nouvo vèsyon an an background…": "Nieuwe versie downloaden op de achtergrond…", "Ap aplike nouvo vèsyon an…": "Nieuwe versie toepassen…", "Dènye aktyalizasyon : ": "Laatste update: ", "⬇️ Mete ajou an background": "⬇️ Bijwerken op de achtergrond", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Bijwerken op de achtergrond (versie ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Grote Android-wijziging: deze versie vereist eenmalig een nieuwe installatie. Daarna gaan updates verder op de achtergrond.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Nieuwe versie downloaden (installatie vereist)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Bijwerken op de achtergrond lukt nu niet. Controleer je internetverbinding en probeer opnieuw."});
Object.assign(I18N_DICT.ar, {"Jodi a": "اليوم", "Ou deja sou dènye vèsyon an.": "أنت بالفعل على أحدث إصدار.", "Ap verifye aktyalizasyon an an background…": "جارٍ التحقق من التحديثات في الخلفية…", "Ap telechaje nouvo vèsyon an an background…": "جارٍ تنزيل الإصدار الجديد في الخلفية…", "Ap aplike nouvo vèsyon an…": "جارٍ تطبيق الإصدار الجديد…", "Dènye aktyalizasyon : ": "آخر تحديث: ", "⬇️ Mete ajou an background": "⬇️ التحديث في الخلفية", "⬇️ Mete ajou an background (vèsyon ": "⬇️ التحديث في الخلفية (الإصدار ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "تغيير كبير في أندرويد: يحتاج هذا الإصدار إلى تثبيت جديد مرة واحدة فقط. بعد ذلك ستستمر التحديثات في الخلفية.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ تنزيل الإصدار الجديد (التثبيت مطلوب)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "تعذر التحديث في الخلفية الآن. تحقق من اتصالك بالإنترنت وحاول مرة أخرى."});
Object.assign(I18N_DICT.zh, {"Jodi a": "今天", "Ou deja sou dènye vèsyon an.": "你已经是最新版本。", "Ap verifye aktyalizasyon an an background…": "正在后台检查更新…", "Ap telechaje nouvo vèsyon an an background…": "正在后台下载新版本…", "Ap aplike nouvo vèsyon an…": "正在应用新版本…", "Dènye aktyalizasyon : ": "上次更新：", "⬇️ Mete ajou an background": "⬇️ 在后台更新", "⬇️ Mete ajou an background (vèsyon ": "⬇️ 在后台更新（版本 ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Android 重大变更：此版本需要重新安装一次。之后更新将继续在后台进行。", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ 下载新版本（需要安装）", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "现在无法在后台更新。请检查网络连接后重试。"});
Object.assign(I18N_DICT.ja, {"Jodi a": "今日", "Ou deja sou dènye vèsyon an.": "すでに最新バージョンです。", "Ap verifye aktyalizasyon an an background…": "バックグラウンドで更新を確認中…", "Ap telechaje nouvo vèsyon an an background…": "バックグラウンドで新バージョンをダウンロード中…", "Ap aplike nouvo vèsyon an…": "新バージョンを適用中…", "Dènye aktyalizasyon : ": "最終更新：", "⬇️ Mete ajou an background": "⬇️ バックグラウンドで更新", "⬇️ Mete ajou an background (vèsyon ": "⬇️ バックグラウンドで更新（バージョン ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Androidの大きな変更：このバージョンは一度だけ再インストールが必要です。その後はバックグラウンドで更新が続きます。", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ 新バージョンをダウンロード（インストールが必要）", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "現在バックグラウンドで更新できません。インターネット接続を確認して再試行してください。"});
Object.assign(I18N_DICT.ko, {"Jodi a": "오늘", "Ou deja sou dènye vèsyon an.": "이미 최신 버전입니다.", "Ap verifye aktyalizasyon an an background…": "백그라운드에서 업데이트 확인 중…", "Ap telechaje nouvo vèsyon an an background…": "백그라운드에서 새 버전 다운로드 중…", "Ap aplike nouvo vèsyon an…": "새 버전 적용 중…", "Dènye aktyalizasyon : ": "마지막 업데이트: ", "⬇️ Mete ajou an background": "⬇️ 백그라운드에서 업데이트", "⬇️ Mete ajou an background (vèsyon ": "⬇️ 백그라운드에서 업데이트 (버전 ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Android의 큰 변경: 이 버전은 한 번만 새로 설치해야 합니다. 이후 업데이트는 백그라운드에서 계속됩니다.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ 새 버전 다운로드 (설치 필요)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "지금 백그라운드에서 업데이트할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요."});
Object.assign(I18N_DICT.ru, {"Jodi a": "Сегодня", "Ou deja sou dènye vèsyon an.": "У вас уже последняя версия.", "Ap verifye aktyalizasyon an an background…": "Проверка обновлений в фоне…", "Ap telechaje nouvo vèsyon an an background…": "Загрузка новой версии в фоне…", "Ap aplike nouvo vèsyon an…": "Применение новой версии…", "Dènye aktyalizasyon : ": "Последнее обновление: ", "⬇️ Mete ajou an background": "⬇️ Обновить в фоне", "⬇️ Mete ajou an background (vèsyon ": "⬇️ Обновить в фоне (версия ", "Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.": "Крупное изменение Android: этой версии нужна одна переустановка. Затем обновления продолжатся в фоне.", "⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)": "⬇️ Скачать новую версию (нужна установка)", "Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.": "Сейчас не удалось обновить в фоне. Проверьте подключение к интернету и попробуйте снова."});
/* 2.1.3 : lekti otomatik estati yo, 5 segonn chak (13 lang) */
Object.assign(I18N_DICT.fr, {"Li estati yo otomatikman (5 segonn)": "Lire les statuts automatiquement (5 secondes)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Chaque statut photo, texte ou de bienvenue reste 5 secondes, puis passe automatiquement au suivant. Les audios et vidéos passent quand ils se terminent."});
Object.assign(I18N_DICT.en, {"Li estati yo otomatikman (5 segonn)": "Play statuses automatically (5 seconds)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Each photo, text or welcome status stays for 5 seconds, then moves to the next one automatically. Audio and video move on when they finish."});
Object.assign(I18N_DICT.es, {"Li estati yo otomatikman (5 segonn)": "Reproducir los estados automáticamente (5 segundos)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Cada estado de foto, texto o bienvenida dura 5 segundos y luego pasa automáticamente al siguiente. El audio y el video avanzan cuando terminan."});
Object.assign(I18N_DICT.pt, {"Li estati yo otomatikman (5 segonn)": "Reproduzir os status automaticamente (5 segundos)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Cada status de foto, texto ou boas-vindas fica 5 segundos e depois passa automaticamente para o próximo. Áudio e vídeo avançam quando terminam."});
Object.assign(I18N_DICT.de, {"Li estati yo otomatikman (5 segonn)": "Status automatisch abspielen (5 Sekunden)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Jeder Foto-, Text- oder Willkommensstatus bleibt 5 Sekunden und geht dann automatisch zum nächsten über. Audio und Video gehen weiter, wenn sie enden."});
Object.assign(I18N_DICT.it, {"Li estati yo otomatikman (5 segonn)": "Riproduci gli stati automaticamente (5 secondi)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Ogni stato foto, testo o di benvenuto resta 5 secondi, poi passa automaticamente al successivo. Audio e video avanzano quando finiscono."});
Object.assign(I18N_DICT.nl, {"Li estati yo otomatikman (5 segonn)": "Statussen automatisch afspelen (5 seconden)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Elke foto-, tekst- of welkomststatus blijft 5 seconden staan en gaat dan automatisch naar de volgende. Audio en video gaan verder als ze klaar zijn."});
Object.assign(I18N_DICT.ar, {"Li estati yo otomatikman (5 segonn)": "تشغيل الحالات تلقائيًا (5 ثوانٍ)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "تبقى كل حالة صورة أو نص أو ترحيب 5 ثوانٍ، ثم تنتقل تلقائيًا إلى التالية. ينتقل الصوت والفيديو عند انتهائهما."});
Object.assign(I18N_DICT.zh, {"Li estati yo otomatikman (5 segonn)": "自动播放动态（每条 5 秒）", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "每条照片、文字或欢迎动态停留 5 秒，然后自动切换到下一条。音频和视频播放结束后自动切换。"});
Object.assign(I18N_DICT.ja, {"Li estati yo otomatikman (5 segonn)": "ステータスを自動再生（各5秒）", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "写真・テキスト・ウェルカムのステータスはそれぞれ5秒表示され、自動で次へ進みます。音声と動画は再生が終わると次へ進みます。"});
Object.assign(I18N_DICT.ko, {"Li estati yo otomatikman (5 segonn)": "스토리 자동 재생(각 5초)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "사진, 텍스트, 환영 스토리는 각각 5초간 표시된 뒤 자동으로 다음으로 넘어갑니다. 오디오와 동영상은 재생이 끝나면 넘어갑니다."});
Object.assign(I18N_DICT.ru, {"Li estati yo otomatikman (5 segonn)": "Автоматически показывать статусы (по 5 секунд)", "Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.": "Каждый фото-, текстовый или приветственный статус показывается 5 секунд, затем автоматически переходит к следующему. Аудио и видео переходят после завершения."});
/* 2.1.4 : avi itilizatè yo, 1 a 5 etwal + ti mesaj (13 lang) */
Object.assign(I18N_DICT.fr, {"⭐ Avi itilizatè yo": "⭐ Avis des utilisateurs", "Bay avi w sou app la": "Donnez votre avis sur l’app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Dites-nous ce que vous pensez de NEVIATALK : choisissez de 1 à 5 étoiles et écrivez un petit message.", "Avi mwen": "Mon avis", "Chwazi kantite etwal la": "Choisissez le nombre d’étoiles", "Ekri avi w la isit la (opsyonèl)…": "Écrivez votre avis ici (facultatif)…", "Voye avi mwen": "Envoyer mon avis", "Modifye avi mwen": "Modifier mon avis", "Efase avi mwen": "Supprimer mon avis", "Mèsi pou avi w la ! ⭐": "Merci pour votre avis ! ⭐", "Avi w la efase.": "Votre avis a été supprimé.", "Poko gen avi. Se ou ki ka bay premye a !": "Aucun avis pour le moment. Soyez le premier !", "Chwazi omwen yon etwal anvan w voye avi w la.": "Choisissez au moins une étoile avant d’envoyer votre avis.", "Ap voye avi a…": "Envoi de l’avis…", "Ap chaje avi yo…": "Chargement des avis…", "Etwal yo dwe ant 1 ak 5.": "Les étoiles doivent être entre 1 et 5.", "Avi a twò long (500 karaktè maksimòm).": "L’avis est trop long (500 caractères maximum).", "Peze pou w wè avi yo epi bay pa w la": "Appuyez pour voir les avis et donner le vôtre", "Mwayèn avi yo": "Note moyenne", " avi": " avis"});
Object.assign(I18N_DICT.en, {"⭐ Avi itilizatè yo": "⭐ User reviews", "Bay avi w sou app la": "Rate the app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Tell us what you think of NEVIATALK: choose 1 to 5 stars and write a short message.", "Avi mwen": "My review", "Chwazi kantite etwal la": "Choose the number of stars", "Ekri avi w la isit la (opsyonèl)…": "Write your review here (optional)…", "Voye avi mwen": "Send my review", "Modifye avi mwen": "Update my review", "Efase avi mwen": "Delete my review", "Mèsi pou avi w la ! ⭐": "Thank you for your review! ⭐", "Avi w la efase.": "Your review was deleted.", "Poko gen avi. Se ou ki ka bay premye a !": "No reviews yet. Be the first to leave one!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Choose at least one star before sending your review.", "Ap voye avi a…": "Sending your review…", "Ap chaje avi yo…": "Loading reviews…", "Etwal yo dwe ant 1 ak 5.": "Stars must be between 1 and 5.", "Avi a twò long (500 karaktè maksimòm).": "The review is too long (500 characters maximum).", "Peze pou w wè avi yo epi bay pa w la": "Tap to see reviews and leave yours", "Mwayèn avi yo": "Average rating", " avi": " reviews"});
Object.assign(I18N_DICT.es, {"⭐ Avi itilizatè yo": "⭐ Opiniones de los usuarios", "Bay avi w sou app la": "Califica la app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Cuéntanos qué piensas de NEVIATALK: elige de 1 a 5 estrellas y escribe un mensaje corto.", "Avi mwen": "Mi opinión", "Chwazi kantite etwal la": "Elige la cantidad de estrellas", "Ekri avi w la isit la (opsyonèl)…": "Escribe tu opinión aquí (opcional)…", "Voye avi mwen": "Enviar mi opinión", "Modifye avi mwen": "Modificar mi opinión", "Efase avi mwen": "Eliminar mi opinión", "Mèsi pou avi w la ! ⭐": "¡Gracias por tu opinión! ⭐", "Avi w la efase.": "Tu opinión fue eliminada.", "Poko gen avi. Se ou ki ka bay premye a !": "Todavía no hay opiniones. ¡Sé el primero!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Elige al menos una estrella antes de enviar tu opinión.", "Ap voye avi a…": "Enviando tu opinión…", "Ap chaje avi yo…": "Cargando opiniones…", "Etwal yo dwe ant 1 ak 5.": "Las estrellas deben estar entre 1 y 5.", "Avi a twò long (500 karaktè maksimòm).": "La opinión es demasiado larga (máximo 500 caracteres).", "Peze pou w wè avi yo epi bay pa w la": "Toca para ver las opiniones y dejar la tuya", "Mwayèn avi yo": "Calificación promedio", " avi": " reseñas"});
Object.assign(I18N_DICT.pt, {"⭐ Avi itilizatè yo": "⭐ Avaliações dos usuários", "Bay avi w sou app la": "Avalie o app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Conte o que você acha do NEVIATALK: escolha de 1 a 5 estrelas e escreva uma mensagem curta.", "Avi mwen": "Minha avaliação", "Chwazi kantite etwal la": "Escolha a quantidade de estrelas", "Ekri avi w la isit la (opsyonèl)…": "Escreva sua avaliação aqui (opcional)…", "Voye avi mwen": "Enviar minha avaliação", "Modifye avi mwen": "Modificar minha avaliação", "Efase avi mwen": "Excluir minha avaliação", "Mèsi pou avi w la ! ⭐": "Obrigado pela sua avaliação! ⭐", "Avi w la efase.": "Sua avaliação foi excluída.", "Poko gen avi. Se ou ki ka bay premye a !": "Ainda não há avaliações. Seja o primeiro!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Escolha pelo menos uma estrela antes de enviar sua avaliação.", "Ap voye avi a…": "Enviando sua avaliação…", "Ap chaje avi yo…": "Carregando avaliações…", "Etwal yo dwe ant 1 ak 5.": "As estrelas devem estar entre 1 e 5.", "Avi a twò long (500 karaktè maksimòm).": "A avaliação é longa demais (máximo de 500 caracteres).", "Peze pou w wè avi yo epi bay pa w la": "Toque para ver as avaliações e deixar a sua", "Mwayèn avi yo": "Nota média", " avi": " avaliações"});
Object.assign(I18N_DICT.de, {"⭐ Avi itilizatè yo": "⭐ Nutzerbewertungen", "Bay avi w sou app la": "Bewerte die App", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Sag uns, was du von NEVIATALK hältst: Wähle 1 bis 5 Sterne und schreibe eine kurze Nachricht.", "Avi mwen": "Meine Bewertung", "Chwazi kantite etwal la": "Wähle die Anzahl der Sterne", "Ekri avi w la isit la (opsyonèl)…": "Schreibe deine Bewertung hier (optional)…", "Voye avi mwen": "Meine Bewertung senden", "Modifye avi mwen": "Meine Bewertung ändern", "Efase avi mwen": "Meine Bewertung löschen", "Mèsi pou avi w la ! ⭐": "Danke für deine Bewertung! ⭐", "Avi w la efase.": "Deine Bewertung wurde gelöscht.", "Poko gen avi. Se ou ki ka bay premye a !": "Noch keine Bewertungen. Sei der Erste!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Wähle mindestens einen Stern, bevor du deine Bewertung sendest.", "Ap voye avi a…": "Bewertung wird gesendet…", "Ap chaje avi yo…": "Bewertungen werden geladen…", "Etwal yo dwe ant 1 ak 5.": "Die Sterne müssen zwischen 1 und 5 liegen.", "Avi a twò long (500 karaktè maksimòm).": "Die Bewertung ist zu lang (maximal 500 Zeichen).", "Peze pou w wè avi yo epi bay pa w la": "Tippe, um Bewertungen zu sehen und deine abzugeben", "Mwayèn avi yo": "Durchschnittsbewertung", " avi": " Bewertungen"});
Object.assign(I18N_DICT.it, {"⭐ Avi itilizatè yo": "⭐ Recensioni degli utenti", "Bay avi w sou app la": "Valuta l’app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Dicci cosa pensi di NEVIATALK: scegli da 1 a 5 stelle e scrivi un breve messaggio.", "Avi mwen": "La mia recensione", "Chwazi kantite etwal la": "Scegli il numero di stelle", "Ekri avi w la isit la (opsyonèl)…": "Scrivi qui la tua recensione (facoltativo)…", "Voye avi mwen": "Invia la mia recensione", "Modifye avi mwen": "Modifica la mia recensione", "Efase avi mwen": "Elimina la mia recensione", "Mèsi pou avi w la ! ⭐": "Grazie per la tua recensione! ⭐", "Avi w la efase.": "La tua recensione è stata eliminata.", "Poko gen avi. Se ou ki ka bay premye a !": "Ancora nessuna recensione. Sii il primo!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Scegli almeno una stella prima di inviare la tua recensione.", "Ap voye avi a…": "Invio della recensione…", "Ap chaje avi yo…": "Caricamento recensioni…", "Etwal yo dwe ant 1 ak 5.": "Le stelle devono essere tra 1 e 5.", "Avi a twò long (500 karaktè maksimòm).": "La recensione è troppo lunga (massimo 500 caratteri).", "Peze pou w wè avi yo epi bay pa w la": "Tocca per vedere le recensioni e lasciare la tua", "Mwayèn avi yo": "Valutazione media", " avi": " recensioni"});
Object.assign(I18N_DICT.nl, {"⭐ Avi itilizatè yo": "⭐ Gebruikersbeoordelingen", "Bay avi w sou app la": "Beoordeel de app", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Vertel ons wat je van NEVIATALK vindt: kies 1 tot 5 sterren en schrijf een kort bericht.", "Avi mwen": "Mijn beoordeling", "Chwazi kantite etwal la": "Kies het aantal sterren", "Ekri avi w la isit la (opsyonèl)…": "Schrijf je beoordeling hier (optioneel)…", "Voye avi mwen": "Mijn beoordeling versturen", "Modifye avi mwen": "Mijn beoordeling wijzigen", "Efase avi mwen": "Mijn beoordeling verwijderen", "Mèsi pou avi w la ! ⭐": "Bedankt voor je beoordeling! ⭐", "Avi w la efase.": "Je beoordeling is verwijderd.", "Poko gen avi. Se ou ki ka bay premye a !": "Nog geen beoordelingen. Wees de eerste!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Kies minstens één ster voordat je je beoordeling verstuurt.", "Ap voye avi a…": "Beoordeling versturen…", "Ap chaje avi yo…": "Beoordelingen laden…", "Etwal yo dwe ant 1 ak 5.": "De sterren moeten tussen 1 en 5 liggen.", "Avi a twò long (500 karaktè maksimòm).": "De beoordeling is te lang (maximaal 500 tekens).", "Peze pou w wè avi yo epi bay pa w la": "Tik om beoordelingen te zien en de jouwe achter te laten", "Mwayèn avi yo": "Gemiddelde beoordeling", " avi": " beoordelingen"});
Object.assign(I18N_DICT.ar, {"⭐ Avi itilizatè yo": "⭐ آراء المستخدمين", "Bay avi w sou app la": "قيّم التطبيق", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "أخبرنا برأيك في NEVIATALK: اختر من 1 إلى 5 نجوم واكتب رسالة قصيرة.", "Avi mwen": "رأيي", "Chwazi kantite etwal la": "اختر عدد النجوم", "Ekri avi w la isit la (opsyonèl)…": "اكتب رأيك هنا (اختياري)…", "Voye avi mwen": "إرسال رأيي", "Modifye avi mwen": "تعديل رأيي", "Efase avi mwen": "حذف رأيي", "Mèsi pou avi w la ! ⭐": "شكرًا على رأيك! ⭐", "Avi w la efase.": "تم حذف رأيك.", "Poko gen avi. Se ou ki ka bay premye a !": "لا توجد آراء بعد. كن أول من يترك رأيًا!", "Chwazi omwen yon etwal anvan w voye avi w la.": "اختر نجمة واحدة على الأقل قبل إرسال رأيك.", "Ap voye avi a…": "جارٍ إرسال رأيك…", "Ap chaje avi yo…": "جارٍ تحميل الآراء…", "Etwal yo dwe ant 1 ak 5.": "يجب أن تكون النجوم بين 1 و5.", "Avi a twò long (500 karaktè maksimòm).": "الرأي طويل جدًا (500 حرف كحد أقصى).", "Peze pou w wè avi yo epi bay pa w la": "اضغط لعرض الآراء وترك رأيك", "Mwayèn avi yo": "متوسط التقييم", " avi": " تقييم"});
Object.assign(I18N_DICT.zh, {"⭐ Avi itilizatè yo": "⭐ 用户评价", "Bay avi w sou app la": "评价这个应用", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "告诉我们你对 NEVIATALK 的看法：选择 1 到 5 颗星，并写一条简短留言。", "Avi mwen": "我的评价", "Chwazi kantite etwal la": "选择星星数量", "Ekri avi w la isit la (opsyonèl)…": "在这里写下你的评价（可选）…", "Voye avi mwen": "发送我的评价", "Modifye avi mwen": "修改我的评价", "Efase avi mwen": "删除我的评价", "Mèsi pou avi w la ! ⭐": "感谢你的评价！⭐", "Avi w la efase.": "你的评价已删除。", "Poko gen avi. Se ou ki ka bay premye a !": "还没有评价。来发表第一条吧！", "Chwazi omwen yon etwal anvan w voye avi w la.": "发送评价前请至少选择一颗星。", "Ap voye avi a…": "正在发送评价…", "Ap chaje avi yo…": "正在加载评价…", "Etwal yo dwe ant 1 ak 5.": "星星必须在 1 到 5 之间。", "Avi a twò long (500 karaktè maksimòm).": "评价太长了（最多 500 个字符）。", "Peze pou w wè avi yo epi bay pa w la": "点击查看评价并发表你的评价", "Mwayèn avi yo": "平均评分", " avi": " 条评价"});
Object.assign(I18N_DICT.ja, {"⭐ Avi itilizatè yo": "⭐ ユーザーレビュー", "Bay avi w sou app la": "アプリを評価する", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "NEVIATALK についての感想を教えてください。1〜5つ星を選んで短いメッセージを書いてください。", "Avi mwen": "私のレビュー", "Chwazi kantite etwal la": "星の数を選ぶ", "Ekri avi w la isit la (opsyonèl)…": "ここにレビューを書いてください（任意）…", "Voye avi mwen": "レビューを送信", "Modifye avi mwen": "レビューを変更", "Efase avi mwen": "レビューを削除", "Mèsi pou avi w la ! ⭐": "レビューありがとうございます！⭐", "Avi w la efase.": "レビューを削除しました。", "Poko gen avi. Se ou ki ka bay premye a !": "まだレビューがありません。最初のレビューを書きましょう！", "Chwazi omwen yon etwal anvan w voye avi w la.": "レビューを送信する前に星を少なくとも1つ選んでください。", "Ap voye avi a…": "レビューを送信中…", "Ap chaje avi yo…": "レビューを読み込み中…", "Etwal yo dwe ant 1 ak 5.": "星は1から5の間で選んでください。", "Avi a twò long (500 karaktè maksimòm).": "レビューが長すぎます（最大500文字）。", "Peze pou w wè avi yo epi bay pa w la": "タップしてレビューを見たり書いたりできます", "Mwayèn avi yo": "平均評価", " avi": " 件のレビュー"});
Object.assign(I18N_DICT.ko, {"⭐ Avi itilizatè yo": "⭐ 사용자 리뷰", "Bay avi w sou app la": "앱 평가하기", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "NEVIATALK에 대한 생각을 알려주세요. 별 1~5개를 선택하고 짧은 메시지를 남겨주세요.", "Avi mwen": "내 리뷰", "Chwazi kantite etwal la": "별 개수 선택", "Ekri avi w la isit la (opsyonèl)…": "여기에 리뷰를 작성하세요(선택 사항)…", "Voye avi mwen": "내 리뷰 보내기", "Modifye avi mwen": "내 리뷰 수정", "Efase avi mwen": "내 리뷰 삭제", "Mèsi pou avi w la ! ⭐": "리뷰 감사합니다! ⭐", "Avi w la efase.": "리뷰가 삭제되었습니다.", "Poko gen avi. Se ou ki ka bay premye a !": "아직 리뷰가 없습니다. 첫 리뷰를 남겨보세요!", "Chwazi omwen yon etwal anvan w voye avi w la.": "리뷰를 보내기 전에 별을 최소 1개 선택하세요.", "Ap voye avi a…": "리뷰 보내는 중…", "Ap chaje avi yo…": "리뷰 불러오는 중…", "Etwal yo dwe ant 1 ak 5.": "별은 1개에서 5개 사이여야 합니다.", "Avi a twò long (500 karaktè maksimòm).": "리뷰가 너무 깁니다(최대 500자).", "Peze pou w wè avi yo epi bay pa w la": "눌러서 리뷰를 보고 내 리뷰를 남기세요", "Mwayèn avi yo": "평균 평점", " avi": "개의 리뷰"});
Object.assign(I18N_DICT.ru, {"⭐ Avi itilizatè yo": "⭐ Отзывы пользователей", "Bay avi w sou app la": "Оцените приложение", "Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.": "Расскажите, что вы думаете о NEVIATALK: выберите от 1 до 5 звёзд и напишите короткое сообщение.", "Avi mwen": "Мой отзыв", "Chwazi kantite etwal la": "Выберите количество звёзд", "Ekri avi w la isit la (opsyonèl)…": "Напишите свой отзыв здесь (необязательно)…", "Voye avi mwen": "Отправить мой отзыв", "Modifye avi mwen": "Изменить мой отзыв", "Efase avi mwen": "Удалить мой отзыв", "Mèsi pou avi w la ! ⭐": "Спасибо за ваш отзыв! ⭐", "Avi w la efase.": "Ваш отзыв удалён.", "Poko gen avi. Se ou ki ka bay premye a !": "Отзывов пока нет. Оставьте первый!", "Chwazi omwen yon etwal anvan w voye avi w la.": "Выберите хотя бы одну звезду перед отправкой отзыва.", "Ap voye avi a…": "Отправка отзыва…", "Ap chaje avi yo…": "Загрузка отзывов…", "Etwal yo dwe ant 1 ak 5.": "Количество звёзд должно быть от 1 до 5.", "Avi a twò long (500 karaktè maksimòm).": "Отзыв слишком длинный (максимум 500 символов).", "Peze pou w wè avi yo epi bay pa w la": "Нажмите, чтобы посмотреть отзывы и оставить свой", "Mwayèn avi yo": "Средняя оценка", " avi": " отзывов"});
/* 2.2.0 : panèl admin (13 lang, Kreyòl pa defo) */
Object.assign(I18N_DICT.fr, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Gérez NEVIATALK : statistiques, utilisateurs, contenu et annonces.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Appuyez pour gérer NEVIATALK (admin uniquement)", "Louvri panèl admin lan": "Ouvrir le panneau admin", "📊 Estatistik": "📊 Statistiques", "Itilizatè total": "Utilisateurs au total", "An liy kounye a": "En ligne maintenant", "Nouvo jodi a": "Nouveaux aujourd’hui", "Mesaj total": "Messages au total", "Gwoup yo": "Groupes", "Chèn yo": "Chaînes", "Estati aktif": "Statuts actifs", "Live aktif": "Lives actifs", "Anons aktif": "Annonce active", "👥 Itilizatè yo": "👥 Utilisateurs", "🔍 Chèche non, nimewo oswa email…": "🔍 Rechercher un nom, un numéro ou un email…", "🔍 Chèche": "🔍 Rechercher", "Poko gen itilizatè ki koresponn ak rechèch la.": "Aucun utilisateur ne correspond à la recherche.", "🚫 Kont sispann": "🚫 Compte suspendu", "Sispann kont la": "Suspendre le compte", "Reaktive kont la": "Réactiver le compte", "Ou sèten ou vle sispann kont ": "Êtes-vous sûr de vouloir suspendre le compte de ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": " ? Cette personne ne pourra plus utiliser NEVIATALK jusqu’à sa réactivation.", "Ou sèten ou vle reaktive kont ": "Êtes-vous sûr de vouloir réactiver le compte de ", " ? Moun nan ap ka itilize NEVIATALK ankò.": " ? Cette personne pourra à nouveau utiliser NEVIATALK.", "Rezon sispansyon an (opsyonèl) :": "Motif de la suspension (optionnel) :", "Kont la sispann ✅": "Compte suspendu ✅", "Kont la reaktive ✅": "Compte réactivé ✅", "Enskri : ": "Inscrit : ", "Dènye aktivite : ": "Dernière activité : ", "🛡️ Moderasyon kontni": "🛡️ Modération du contenu", "Avi yo": "Avis", "Poko gen kontni la a.": "Aucun contenu ici pour le moment.", "Ou sèten ou vle efase kontni sa a ?": "Êtes-vous sûr de vouloir supprimer ce contenu ?", "Kontni a efase ✅": "Contenu supprimé ✅", "Piblikasyon chèn": "Publication de chaîne", "📣 Anons ofisyèl": "📣 Annonce officielle", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Écrivez l’annonce pour tous les utilisateurs NEVIATALK. Elle apparaîtra dans les Statuts et tout le monde recevra une notification.", "Ekri anons la isit la…": "Écrivez l’annonce ici…", "📣 Voye anons": "📣 Envoyer l’annonce", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Êtes-vous sûr de vouloir envoyer cette annonce à tous les utilisateurs ?", "Ekri anons la anvan w voye l.": "Écrivez l’annonce avant de l’envoyer.", "Ap voye anons la…": "Envoi de l’annonce…", "Anons la voye bay tout moun ✅": "Annonce envoyée à tout le monde ✅", "Anons ofisyèl NEVIATALK": "Annonce officielle NEVIATALK", "📣 Anons NEVIATALK : ": "📣 Annonce NEVIATALK : ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Votre compte est suspendu. Contactez l’administration de NEVIATALK.", "🔄 Rafrechi": "🔄 Actualiser", "Ap chaje itilizatè yo…": "Chargement des utilisateurs…", "Ap chaje kontni an…": "Chargement du contenu…"});
Object.assign(I18N_DICT.en, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Manage NEVIATALK: statistics, users, content and announcements.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Tap to manage NEVIATALK (admin only)", "Louvri panèl admin lan": "Open the admin panel", "📊 Estatistik": "📊 Statistics", "Itilizatè total": "Total users", "An liy kounye a": "Online now", "Nouvo jodi a": "New today", "Mesaj total": "Total messages", "Gwoup yo": "Groups", "Chèn yo": "Channels", "Estati aktif": "Active statuses", "Live aktif": "Active lives", "Anons aktif": "Active announcement", "👥 Itilizatè yo": "👥 Users", "🔍 Chèche non, nimewo oswa email…": "🔍 Search name, number or email…", "🔍 Chèche": "🔍 Search", "Poko gen itilizatè ki koresponn ak rechèch la.": "No user matches the search.", "🚫 Kont sispann": "🚫 Suspended account", "Sispann kont la": "Suspend account", "Reaktive kont la": "Reactivate account", "Ou sèten ou vle sispann kont ": "Are you sure you want to suspend the account of ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? This person will not be able to use NEVIATALK until you reactivate them.", "Ou sèten ou vle reaktive kont ": "Are you sure you want to reactivate the account of ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? This person will be able to use NEVIATALK again.", "Rezon sispansyon an (opsyonèl) :": "Reason for suspension (optional):", "Kont la sispann ✅": "Account suspended ✅", "Kont la reaktive ✅": "Account reactivated ✅", "Enskri : ": "Registered: ", "Dènye aktivite : ": "Last activity: ", "🛡️ Moderasyon kontni": "🛡️ Content moderation", "Avi yo": "Reviews", "Poko gen kontni la a.": "No content here yet.", "Ou sèten ou vle efase kontni sa a ?": "Are you sure you want to delete this content?", "Kontni a efase ✅": "Content deleted ✅", "Piblikasyon chèn": "Channel post", "📣 Anons ofisyèl": "📣 Official announcement", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Write the announcement for all NEVIATALK users. It will appear in Status and everyone will get a notification.", "Ekri anons la isit la…": "Write the announcement here…", "📣 Voye anons": "📣 Send announcement", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Are you sure you want to send this announcement to all users?", "Ekri anons la anvan w voye l.": "Write the announcement before sending it.", "Ap voye anons la…": "Sending the announcement…", "Anons la voye bay tout moun ✅": "Announcement sent to everyone ✅", "Anons ofisyèl NEVIATALK": "Official NEVIATALK announcement", "📣 Anons NEVIATALK : ": "📣 NEVIATALK announcement: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Your account is suspended. Contact the NEVIATALK administration.", "🔄 Rafrechi": "🔄 Refresh", "Ap chaje itilizatè yo…": "Loading users…", "Ap chaje kontni an…": "Loading content…"});
Object.assign(I18N_DICT.es, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Gestiona NEVIATALK: estadísticas, usuarios, contenido y anuncios.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Toca para gestionar NEVIATALK (solo admin)", "Louvri panèl admin lan": "Abrir el panel de admin", "📊 Estatistik": "📊 Estadísticas", "Itilizatè total": "Usuarios en total", "An liy kounye a": "En línea ahora", "Nouvo jodi a": "Nuevos hoy", "Mesaj total": "Mensajes en total", "Gwoup yo": "Grupos", "Chèn yo": "Canales", "Estati aktif": "Estados activos", "Live aktif": "En vivos activos", "Anons aktif": "Anuncio activo", "👥 Itilizatè yo": "👥 Usuarios", "🔍 Chèche non, nimewo oswa email…": "🔍 Buscar nombre, número o correo…", "🔍 Chèche": "🔍 Buscar", "Poko gen itilizatè ki koresponn ak rechèch la.": "Ningún usuario coincide con la búsqueda.", "🚫 Kont sispann": "🚫 Cuenta suspendida", "Sispann kont la": "Suspender la cuenta", "Reaktive kont la": "Reactivar la cuenta", "Ou sèten ou vle sispann kont ": "¿Seguro que quieres suspender la cuenta de ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Esta persona no podrá usar NEVIATALK hasta que la reactives.", "Ou sèten ou vle reaktive kont ": "¿Seguro que quieres reactivar la cuenta de ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Esta persona podrá usar NEVIATALK otra vez.", "Rezon sispansyon an (opsyonèl) :": "Motivo de la suspensión (opcional):", "Kont la sispann ✅": "Cuenta suspendida ✅", "Kont la reaktive ✅": "Cuenta reactivada ✅", "Enskri : ": "Registrado: ", "Dènye aktivite : ": "Última actividad: ", "🛡️ Moderasyon kontni": "🛡️ Moderación de contenido", "Avi yo": "Opiniones", "Poko gen kontni la a.": "Aún no hay contenido aquí.", "Ou sèten ou vle efase kontni sa a ?": "¿Seguro que quieres eliminar este contenido?", "Kontni a efase ✅": "Contenido eliminado ✅", "Piblikasyon chèn": "Publicación de canal", "📣 Anons ofisyèl": "📣 Anuncio oficial", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Escribe el anuncio para todos los usuarios de NEVIATALK. Aparecerá en Estados y todos recibirán una notificación.", "Ekri anons la isit la…": "Escribe el anuncio aquí…", "📣 Voye anons": "📣 Enviar anuncio", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "¿Seguro que quieres enviar este anuncio a todos los usuarios?", "Ekri anons la anvan w voye l.": "Escribe el anuncio antes de enviarlo.", "Ap voye anons la…": "Enviando el anuncio…", "Anons la voye bay tout moun ✅": "Anuncio enviado a todos ✅", "Anons ofisyèl NEVIATALK": "Anuncio oficial de NEVIATALK", "📣 Anons NEVIATALK : ": "📣 Anuncio de NEVIATALK: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Tu cuenta está suspendida. Contacta con la administración de NEVIATALK.", "🔄 Rafrechi": "🔄 Actualizar", "Ap chaje itilizatè yo…": "Cargando usuarios…", "Ap chaje kontni an…": "Cargando contenido…"});
Object.assign(I18N_DICT.pt, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Gerencie o NEVIATALK: estatísticas, usuários, conteúdo e anúncios.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Toque para gerenciar o NEVIATALK (somente admin)", "Louvri panèl admin lan": "Abrir o painel admin", "📊 Estatistik": "📊 Estatísticas", "Itilizatè total": "Usuários no total", "An liy kounye a": "Online agora", "Nouvo jodi a": "Novos hoje", "Mesaj total": "Mensagens no total", "Gwoup yo": "Grupos", "Chèn yo": "Canais", "Estati aktif": "Status ativos", "Live aktif": "Lives ativas", "Anons aktif": "Anúncio ativo", "👥 Itilizatè yo": "👥 Usuários", "🔍 Chèche non, nimewo oswa email…": "🔍 Pesquisar nome, número ou e-mail…", "🔍 Chèche": "🔍 Pesquisar", "Poko gen itilizatè ki koresponn ak rechèch la.": "Nenhum usuário corresponde à pesquisa.", "🚫 Kont sispann": "🚫 Conta suspensa", "Sispann kont la": "Suspender a conta", "Reaktive kont la": "Reativar a conta", "Ou sèten ou vle sispann kont ": "Tem certeza de que quer suspender a conta de ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Essa pessoa não poderá usar o NEVIATALK até você reativá-la.", "Ou sèten ou vle reaktive kont ": "Tem certeza de que quer reativar a conta de ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Essa pessoa poderá usar o NEVIATALK novamente.", "Rezon sispansyon an (opsyonèl) :": "Motivo da suspensão (opcional):", "Kont la sispann ✅": "Conta suspensa ✅", "Kont la reaktive ✅": "Conta reativada ✅", "Enskri : ": "Registrado: ", "Dènye aktivite : ": "Última atividade: ", "🛡️ Moderasyon kontni": "🛡️ Moderação de conteúdo", "Avi yo": "Avaliações", "Poko gen kontni la a.": "Ainda não há conteúdo aqui.", "Ou sèten ou vle efase kontni sa a ?": "Tem certeza de que quer excluir este conteúdo?", "Kontni a efase ✅": "Conteúdo excluído ✅", "Piblikasyon chèn": "Publicação de canal", "📣 Anons ofisyèl": "📣 Anúncio oficial", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Escreva o anúncio para todos os usuários do NEVIATALK. Ele aparecerá no Status e todos receberão uma notificação.", "Ekri anons la isit la…": "Escreva o anúncio aqui…", "📣 Voye anons": "📣 Enviar anúncio", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Tem certeza de que quer enviar este anúncio a todos os usuários?", "Ekri anons la anvan w voye l.": "Escreva o anúncio antes de enviá-lo.", "Ap voye anons la…": "Enviando o anúncio…", "Anons la voye bay tout moun ✅": "Anúncio enviado a todos ✅", "Anons ofisyèl NEVIATALK": "Anúncio oficial do NEVIATALK", "📣 Anons NEVIATALK : ": "📣 Anúncio do NEVIATALK: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Sua conta está suspensa. Entre em contato com a administração do NEVIATALK.", "🔄 Rafrechi": "🔄 Atualizar", "Ap chaje itilizatè yo…": "Carregando usuários…", "Ap chaje kontni an…": "Carregando conteúdo…"});
Object.assign(I18N_DICT.de, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "NEVIATALK verwalten: Statistiken, Nutzer, Inhalte und Ankündigungen.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Tippen, um NEVIATALK zu verwalten (nur Admin)", "Louvri panèl admin lan": "Admin-Panel öffnen", "📊 Estatistik": "📊 Statistiken", "Itilizatè total": "Nutzer insgesamt", "An liy kounye a": "Jetzt online", "Nouvo jodi a": "Neu heute", "Mesaj total": "Nachrichten insgesamt", "Gwoup yo": "Gruppen", "Chèn yo": "Kanäle", "Estati aktif": "Aktive Status", "Live aktif": "Aktive Lives", "Anons aktif": "Aktive Ankündigung", "👥 Itilizatè yo": "👥 Nutzer", "🔍 Chèche non, nimewo oswa email…": "🔍 Name, Nummer oder E-Mail suchen…", "🔍 Chèche": "🔍 Suchen", "Poko gen itilizatè ki koresponn ak rechèch la.": "Kein Nutzer entspricht der Suche.", "🚫 Kont sispann": "🚫 Konto gesperrt", "Sispann kont la": "Konto sperren", "Reaktive kont la": "Konto reaktivieren", "Ou sèten ou vle sispann kont ": "Möchtest du das Konto wirklich sperren: ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Diese Person kann NEVIATALK nicht nutzen, bis du sie reaktivierst.", "Ou sèten ou vle reaktive kont ": "Möchtest du das Konto wirklich reaktivieren: ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Diese Person kann NEVIATALK wieder nutzen.", "Rezon sispansyon an (opsyonèl) :": "Grund für die Sperrung (optional):", "Kont la sispann ✅": "Konto gesperrt ✅", "Kont la reaktive ✅": "Konto reaktiviert ✅", "Enskri : ": "Registriert: ", "Dènye aktivite : ": "Letzte Aktivität: ", "🛡️ Moderasyon kontni": "🛡️ Inhaltsmoderation", "Avi yo": "Bewertungen", "Poko gen kontni la a.": "Hier gibt es noch keine Inhalte.", "Ou sèten ou vle efase kontni sa a ?": "Möchtest du diesen Inhalt wirklich löschen?", "Kontni a efase ✅": "Inhalt gelöscht ✅", "Piblikasyon chèn": "Kanalbeitrag", "📣 Anons ofisyèl": "📣 Offizielle Ankündigung", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Schreibe die Ankündigung für alle NEVIATALK-Nutzer. Sie erscheint im Status und alle erhalten eine Benachrichtigung.", "Ekri anons la isit la…": "Ankündigung hier schreiben…", "📣 Voye anons": "📣 Ankündigung senden", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Möchtest du diese Ankündigung wirklich an alle Nutzer senden?", "Ekri anons la anvan w voye l.": "Schreibe die Ankündigung, bevor du sie sendest.", "Ap voye anons la…": "Ankündigung wird gesendet…", "Anons la voye bay tout moun ✅": "Ankündigung an alle gesendet ✅", "Anons ofisyèl NEVIATALK": "Offizielle NEVIATALK-Ankündigung", "📣 Anons NEVIATALK : ": "📣 NEVIATALK-Ankündigung: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Dein Konto ist gesperrt. Kontaktiere die NEVIATALK-Administration.", "🔄 Rafrechi": "🔄 Aktualisieren", "Ap chaje itilizatè yo…": "Nutzer werden geladen…", "Ap chaje kontni an…": "Inhalte werden geladen…"});
Object.assign(I18N_DICT.it, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Gestisci NEVIATALK: statistiche, utenti, contenuti e annunci.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Tocca per gestire NEVIATALK (solo admin)", "Louvri panèl admin lan": "Apri il pannello admin", "📊 Estatistik": "📊 Statistiche", "Itilizatè total": "Utenti totali", "An liy kounye a": "Online ora", "Nouvo jodi a": "Nuovi oggi", "Mesaj total": "Messaggi totali", "Gwoup yo": "Gruppi", "Chèn yo": "Canali", "Estati aktif": "Stati attivi", "Live aktif": "Live attive", "Anons aktif": "Annuncio attivo", "👥 Itilizatè yo": "👥 Utenti", "🔍 Chèche non, nimewo oswa email…": "🔍 Cerca nome, numero o email…", "🔍 Chèche": "🔍 Cerca", "Poko gen itilizatè ki koresponn ak rechèch la.": "Nessun utente corrisponde alla ricerca.", "🚫 Kont sispann": "🚫 Account sospeso", "Sispann kont la": "Sospendi l’account", "Reaktive kont la": "Riattiva l’account", "Ou sèten ou vle sispann kont ": "Sei sicuro di voler sospendere l’account di ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Questa persona non potrà usare NEVIATALK finché non la riattivi.", "Ou sèten ou vle reaktive kont ": "Sei sicuro di voler riattivare l’account di ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Questa persona potrà usare di nuovo NEVIATALK.", "Rezon sispansyon an (opsyonèl) :": "Motivo della sospensione (facoltativo):", "Kont la sispann ✅": "Account sospeso ✅", "Kont la reaktive ✅": "Account riattivato ✅", "Enskri : ": "Registrato: ", "Dènye aktivite : ": "Ultima attività: ", "🛡️ Moderasyon kontni": "🛡️ Moderazione dei contenuti", "Avi yo": "Recensioni", "Poko gen kontni la a.": "Ancora nessun contenuto qui.", "Ou sèten ou vle efase kontni sa a ?": "Sei sicuro di voler eliminare questo contenuto?", "Kontni a efase ✅": "Contenuto eliminato ✅", "Piblikasyon chèn": "Post del canale", "📣 Anons ofisyèl": "📣 Annuncio ufficiale", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Scrivi l’annuncio per tutti gli utenti NEVIATALK. Apparirà negli Stati e tutti riceveranno una notifica.", "Ekri anons la isit la…": "Scrivi l’annuncio qui…", "📣 Voye anons": "📣 Invia annuncio", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Sei sicuro di voler inviare questo annuncio a tutti gli utenti?", "Ekri anons la anvan w voye l.": "Scrivi l’annuncio prima di inviarlo.", "Ap voye anons la…": "Invio dell’annuncio…", "Anons la voye bay tout moun ✅": "Annuncio inviato a tutti ✅", "Anons ofisyèl NEVIATALK": "Annuncio ufficiale NEVIATALK", "📣 Anons NEVIATALK : ": "📣 Annuncio NEVIATALK: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Il tuo account è sospeso. Contatta l’amministrazione di NEVIATALK.", "🔄 Rafrechi": "🔄 Aggiorna", "Ap chaje itilizatè yo…": "Caricamento utenti…", "Ap chaje kontni an…": "Caricamento contenuti…"});
Object.assign(I18N_DICT.nl, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Beheer NEVIATALK: statistieken, gebruikers, inhoud en aankondigingen.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Tik om NEVIATALK te beheren (alleen admin)", "Louvri panèl admin lan": "Adminpaneel openen", "📊 Estatistik": "📊 Statistieken", "Itilizatè total": "Gebruikers totaal", "An liy kounye a": "Nu online", "Nouvo jodi a": "Nieuw vandaag", "Mesaj total": "Berichten totaal", "Gwoup yo": "Groepen", "Chèn yo": "Kanalen", "Estati aktif": "Actieve statussen", "Live aktif": "Actieve lives", "Anons aktif": "Actieve aankondiging", "👥 Itilizatè yo": "👥 Gebruikers", "🔍 Chèche non, nimewo oswa email…": "🔍 Zoek naam, nummer of e-mail…", "🔍 Chèche": "🔍 Zoeken", "Poko gen itilizatè ki koresponn ak rechèch la.": "Geen gebruiker komt overeen met de zoekopdracht.", "🚫 Kont sispann": "🚫 Account geschorst", "Sispann kont la": "Account schorsen", "Reaktive kont la": "Account heractiveren", "Ou sèten ou vle sispann kont ": "Weet je zeker dat je het account wilt schorsen van ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Deze persoon kan NEVIATALK niet gebruiken tot je hem heractiveert.", "Ou sèten ou vle reaktive kont ": "Weet je zeker dat je het account wilt heractiveren van ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Deze persoon kan NEVIATALK weer gebruiken.", "Rezon sispansyon an (opsyonèl) :": "Reden voor schorsing (optioneel):", "Kont la sispann ✅": "Account geschorst ✅", "Kont la reaktive ✅": "Account geheractiveerd ✅", "Enskri : ": "Geregistreerd: ", "Dènye aktivite : ": "Laatste activiteit: ", "🛡️ Moderasyon kontni": "🛡️ Inhoudsmoderatie", "Avi yo": "Beoordelingen", "Poko gen kontni la a.": "Nog geen inhoud hier.", "Ou sèten ou vle efase kontni sa a ?": "Weet je zeker dat je deze inhoud wilt verwijderen?", "Kontni a efase ✅": "Inhoud verwijderd ✅", "Piblikasyon chèn": "Kanaalbericht", "📣 Anons ofisyèl": "📣 Officiële aankondiging", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Schrijf de aankondiging voor alle NEVIATALK-gebruikers. Ze verschijnt in Status en iedereen krijgt een melding.", "Ekri anons la isit la…": "Schrijf de aankondiging hier…", "📣 Voye anons": "📣 Aankondiging verzenden", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Weet je zeker dat je deze aankondiging naar alle gebruikers wilt sturen?", "Ekri anons la anvan w voye l.": "Schrijf de aankondiging voordat je ze verstuurt.", "Ap voye anons la…": "Aankondiging verzenden…", "Anons la voye bay tout moun ✅": "Aankondiging naar iedereen verzonden ✅", "Anons ofisyèl NEVIATALK": "Officiële NEVIATALK-aankondiging", "📣 Anons NEVIATALK : ": "📣 NEVIATALK-aankondiging: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Je account is geschorst. Neem contact op met de NEVIATALK-beheerder.", "🔄 Rafrechi": "🔄 Vernieuwen", "Ap chaje itilizatè yo…": "Gebruikers laden…", "Ap chaje kontni an…": "Inhoud laden…"});
Object.assign(I18N_DICT.ar, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "إدارة NEVIATALK: الإحصائيات والمستخدمون والمحتوى والإعلانات.", "Peze pou w jere NEVIATALK la (admin sèlman)": "اضغط لإدارة NEVIATALK (للمسؤول فقط)", "Louvri panèl admin lan": "فتح لوحة المسؤول", "📊 Estatistik": "📊 الإحصائيات", "Itilizatè total": "إجمالي المستخدمين", "An liy kounye a": "متصل الآن", "Nouvo jodi a": "جدد اليوم", "Mesaj total": "إجمالي الرسائل", "Gwoup yo": "المجموعات", "Chèn yo": "القنوات", "Estati aktif": "الحالات النشطة", "Live aktif": "البث المباشر النشط", "Anons aktif": "إعلان نشط", "👥 Itilizatè yo": "👥 المستخدمون", "🔍 Chèche non, nimewo oswa email…": "🔍 ابحث عن اسم أو رقم أو بريد…", "🔍 Chèche": "🔍 بحث", "Poko gen itilizatè ki koresponn ak rechèch la.": "لا يوجد مستخدم يطابق البحث.", "🚫 Kont sispann": "🚫 حساب موقوف", "Sispann kont la": "إيقاف الحساب", "Reaktive kont la": "إعادة تفعيل الحساب", "Ou sèten ou vle sispann kont ": "هل أنت متأكد أنك تريد إيقاف حساب ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "؟ لن يتمكن هذا الشخص من استخدام NEVIATALK حتى تعيد تفعيله.", "Ou sèten ou vle reaktive kont ": "هل أنت متأكد أنك تريد إعادة تفعيل حساب ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "؟ سيتمكن هذا الشخص من استخدام NEVIATALK مجددًا.", "Rezon sispansyon an (opsyonèl) :": "سبب الإيقاف (اختياري):", "Kont la sispann ✅": "تم إيقاف الحساب ✅", "Kont la reaktive ✅": "تمت إعادة تفعيل الحساب ✅", "Enskri : ": "مسجل: ", "Dènye aktivite : ": "آخر نشاط: ", "🛡️ Moderasyon kontni": "🛡️ الإشراف على المحتوى", "Avi yo": "الآراء", "Poko gen kontni la a.": "لا يوجد محتوى هنا بعد.", "Ou sèten ou vle efase kontni sa a ?": "هل أنت متأكد أنك تريد حذف هذا المحتوى؟", "Kontni a efase ✅": "تم حذف المحتوى ✅", "Piblikasyon chèn": "منشور قناة", "📣 Anons ofisyèl": "📣 إعلان رسمي", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "اكتب الإعلان لجميع مستخدمي NEVIATALK. سيظهر في الحالة وسيتلقى الجميع إشعارًا.", "Ekri anons la isit la…": "اكتب الإعلان هنا…", "📣 Voye anons": "📣 إرسال الإعلان", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "هل أنت متأكد أنك تريد إرسال هذا الإعلان إلى جميع المستخدمين؟", "Ekri anons la anvan w voye l.": "اكتب الإعلان قبل إرساله.", "Ap voye anons la…": "جارٍ إرسال الإعلان…", "Anons la voye bay tout moun ✅": "تم إرسال الإعلان إلى الجميع ✅", "Anons ofisyèl NEVIATALK": "إعلان NEVIATALK الرسمي", "📣 Anons NEVIATALK : ": "📣 إعلان NEVIATALK: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "حسابك موقوف. تواصل مع إدارة NEVIATALK.", "🔄 Rafrechi": "🔄 تحديث", "Ap chaje itilizatè yo…": "جارٍ تحميل المستخدمين…", "Ap chaje kontni an…": "جارٍ تحميل المحتوى…"});
Object.assign(I18N_DICT.zh, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "管理 NEVIATALK：统计、用户、内容和公告。", "Peze pou w jere NEVIATALK la (admin sèlman)": "点按以管理 NEVIATALK（仅管理员）", "Louvri panèl admin lan": "打开管理员面板", "📊 Estatistik": "📊 统计", "Itilizatè total": "用户总数", "An liy kounye a": "当前在线", "Nouvo jodi a": "今日新增", "Mesaj total": "消息总数", "Gwoup yo": "群组", "Chèn yo": "频道", "Estati aktif": "活跃动态", "Live aktif": "正在直播", "Anons aktif": "有效公告", "👥 Itilizatè yo": "👥 用户", "🔍 Chèche non, nimewo oswa email…": "🔍 搜索姓名、号码或邮箱…", "🔍 Chèche": "🔍 搜索", "Poko gen itilizatè ki koresponn ak rechèch la.": "没有用户符合搜索条件。", "🚫 Kont sispann": "🚫 账号已暂停", "Sispann kont la": "暂停账号", "Reaktive kont la": "恢复账号", "Ou sèten ou vle sispann kont ": "确定要暂停以下账号吗：", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "？此人在你恢复账号前将无法使用 NEVIATALK。", "Ou sèten ou vle reaktive kont ": "确定要恢复以下账号吗：", " ? Moun nan ap ka itilize NEVIATALK ankò.": "？此人将能再次使用 NEVIATALK。", "Rezon sispansyon an (opsyonèl) :": "暂停原因（可选）：", "Kont la sispann ✅": "账号已暂停 ✅", "Kont la reaktive ✅": "账号已恢复 ✅", "Enskri : ": "注册：", "Dènye aktivite : ": "最后活动：", "🛡️ Moderasyon kontni": "🛡️ 内容审核", "Avi yo": "评价", "Poko gen kontni la a.": "这里还没有内容。", "Ou sèten ou vle efase kontni sa a ?": "确定要删除此内容吗？", "Kontni a efase ✅": "内容已删除 ✅", "Piblikasyon chèn": "频道帖子", "📣 Anons ofisyèl": "📣 官方公告", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "为所有 NEVIATALK 用户写公告。它会出现在动态中，所有人都会收到通知。", "Ekri anons la isit la…": "在此写公告…", "📣 Voye anons": "📣 发送公告", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "确定要把此公告发送给所有用户吗？", "Ekri anons la anvan w voye l.": "发送前请先写公告。", "Ap voye anons la…": "正在发送公告…", "Anons la voye bay tout moun ✅": "公告已发送给所有人 ✅", "Anons ofisyèl NEVIATALK": "NEVIATALK 官方公告", "📣 Anons NEVIATALK : ": "📣 NEVIATALK 公告：", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "你的账号已被暂停。请联系 NEVIATALK 管理方。", "🔄 Rafrechi": "🔄 刷新", "Ap chaje itilizatè yo…": "正在加载用户…", "Ap chaje kontni an…": "正在加载内容…"});
Object.assign(I18N_DICT.ja, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "NEVIATALKを管理：統計、ユーザー、コンテンツ、お知らせ。", "Peze pou w jere NEVIATALK la (admin sèlman)": "タップしてNEVIATALKを管理（管理者のみ）", "Louvri panèl admin lan": "管理パネルを開く", "📊 Estatistik": "📊 統計", "Itilizatè total": "ユーザー総数", "An liy kounye a": "現在オンライン", "Nouvo jodi a": "今日の新規", "Mesaj total": "メッセージ総数", "Gwoup yo": "グループ", "Chèn yo": "チャンネル", "Estati aktif": "アクティブなステータス", "Live aktif": "進行中のライブ", "Anons aktif": "有効なお知らせ", "👥 Itilizatè yo": "👥 ユーザー", "🔍 Chèche non, nimewo oswa email…": "🔍 名前、番号、メールを検索…", "🔍 Chèche": "🔍 検索", "Poko gen itilizatè ki koresponn ak rechèch la.": "検索に一致するユーザーはいません。", "🚫 Kont sispann": "🚫 アカウント停止中", "Sispann kont la": "アカウントを停止", "Reaktive kont la": "アカウントを再有効化", "Ou sèten ou vle sispann kont ": "次のアカウントを停止してもよろしいですか：", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "？再有効化するまでこの人はNEVIATALKを使えません。", "Ou sèten ou vle reaktive kont ": "次のアカウントを再有効化してもよろしいですか：", " ? Moun nan ap ka itilize NEVIATALK ankò.": "？この人は再びNEVIATALKを使えるようになります。", "Rezon sispansyon an (opsyonèl) :": "停止の理由（任意）：", "Kont la sispann ✅": "アカウントを停止しました ✅", "Kont la reaktive ✅": "アカウントを再有効化しました ✅", "Enskri : ": "登録：", "Dènye aktivite : ": "最終アクティビティ：", "🛡️ Moderasyon kontni": "🛡️ コンテンツ管理", "Avi yo": "レビュー", "Poko gen kontni la a.": "ここにはまだコンテンツがありません。", "Ou sèten ou vle efase kontni sa a ?": "このコンテンツを削除してもよろしいですか？", "Kontni a efase ✅": "コンテンツを削除しました ✅", "Piblikasyon chèn": "チャンネル投稿", "📣 Anons ofisyèl": "📣 公式お知らせ", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "すべてのNEVIATALKユーザーへのお知らせを書いてください。ステータスに表示され、全員に通知が届きます。", "Ekri anons la isit la…": "お知らせをここに書いてください…", "📣 Voye anons": "📣 お知らせを送信", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "このお知らせを全ユーザーに送信してもよろしいですか？", "Ekri anons la anvan w voye l.": "送信する前にお知らせを書いてください。", "Ap voye anons la…": "お知らせを送信中…", "Anons la voye bay tout moun ✅": "お知らせを全員に送信しました ✅", "Anons ofisyèl NEVIATALK": "NEVIATALK公式お知らせ", "📣 Anons NEVIATALK : ": "📣 NEVIATALKお知らせ：", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "あなたのアカウントは停止されています。NEVIATALK管理者に連絡してください。", "🔄 Rafrechi": "🔄 更新", "Ap chaje itilizatè yo…": "ユーザーを読み込み中…", "Ap chaje kontni an…": "コンテンツを読み込み中…"});
Object.assign(I18N_DICT.ko, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "NEVIATALK 관리: 통계, 사용자, 콘텐츠 및 공지.", "Peze pou w jere NEVIATALK la (admin sèlman)": "눌러서 NEVIATALK 관리 (관리자 전용)", "Louvri panèl admin lan": "관리자 패널 열기", "📊 Estatistik": "📊 통계", "Itilizatè total": "전체 사용자", "An liy kounye a": "현재 온라인", "Nouvo jodi a": "오늘 신규", "Mesaj total": "전체 메시지", "Gwoup yo": "그룹", "Chèn yo": "채널", "Estati aktif": "활성 상태", "Live aktif": "진행 중인 라이브", "Anons aktif": "활성 공지", "👥 Itilizatè yo": "👥 사용자", "🔍 Chèche non, nimewo oswa email…": "🔍 이름, 번호 또는 이메일 검색…", "🔍 Chèche": "🔍 검색", "Poko gen itilizatè ki koresponn ak rechèch la.": "검색과 일치하는 사용자가 없습니다.", "🚫 Kont sispann": "🚫 정지된 계정", "Sispann kont la": "계정 정지", "Reaktive kont la": "계정 다시 활성화", "Ou sèten ou vle sispann kont ": "다음 계정을 정지하시겠습니까: ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? 다시 활성화할 때까지 이 사람은 NEVIATALK를 사용할 수 없습니다.", "Ou sèten ou vle reaktive kont ": "다음 계정을 다시 활성화하시겠습니까: ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? 이 사람은 다시 NEVIATALK를 사용할 수 있습니다.", "Rezon sispansyon an (opsyonèl) :": "정지 사유 (선택):", "Kont la sispann ✅": "계정이 정지되었습니다 ✅", "Kont la reaktive ✅": "계정이 다시 활성화되었습니다 ✅", "Enskri : ": "가입: ", "Dènye aktivite : ": "마지막 활동: ", "🛡️ Moderasyon kontni": "🛡️ 콘텐츠 관리", "Avi yo": "리뷰", "Poko gen kontni la a.": "여기에는 아직 콘텐츠가 없습니다.", "Ou sèten ou vle efase kontni sa a ?": "이 콘텐츠를 삭제하시겠습니까?", "Kontni a efase ✅": "콘텐츠가 삭제되었습니다 ✅", "Piblikasyon chèn": "채널 게시물", "📣 Anons ofisyèl": "📣 공식 공지", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "모든 NEVIATALK 사용자를 위한 공지를 작성하세요. 상태에 표시되고 모두에게 알림이 갑니다.", "Ekri anons la isit la…": "여기에 공지를 작성하세요…", "📣 Voye anons": "📣 공지 보내기", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "이 공지를 모든 사용자에게 보내시겠습니까?", "Ekri anons la anvan w voye l.": "보내기 전에 공지를 작성하세요.", "Ap voye anons la…": "공지 보내는 중…", "Anons la voye bay tout moun ✅": "공지가 모두에게 전송되었습니다 ✅", "Anons ofisyèl NEVIATALK": "NEVIATALK 공식 공지", "📣 Anons NEVIATALK : ": "📣 NEVIATALK 공지: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "계정이 정지되었습니다. NEVIATALK 관리자에게 문의하세요.", "🔄 Rafrechi": "🔄 새로고침", "Ap chaje itilizatè yo…": "사용자 불러오는 중…", "Ap chaje kontni an…": "콘텐츠 불러오는 중…"});
Object.assign(I18N_DICT.ru, {"👑 Admin": "👑 Admin", "Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.": "Управление NEVIATALK: статистика, пользователи, контент и объявления.", "Peze pou w jere NEVIATALK la (admin sèlman)": "Нажмите, чтобы управлять NEVIATALK (только админ)", "Louvri panèl admin lan": "Открыть панель админа", "📊 Estatistik": "📊 Статистика", "Itilizatè total": "Всего пользователей", "An liy kounye a": "Сейчас онлайн", "Nouvo jodi a": "Новые сегодня", "Mesaj total": "Всего сообщений", "Gwoup yo": "Группы", "Chèn yo": "Каналы", "Estati aktif": "Активные статусы", "Live aktif": "Активные эфиры", "Anons aktif": "Активное объявление", "👥 Itilizatè yo": "👥 Пользователи", "🔍 Chèche non, nimewo oswa email…": "🔍 Поиск по имени, номеру или email…", "🔍 Chèche": "🔍 Найти", "Poko gen itilizatè ki koresponn ak rechèch la.": "Нет пользователей, соответствующих поиску.", "🚫 Kont sispann": "🚫 Аккаунт приостановлен", "Sispann kont la": "Приостановить аккаунт", "Reaktive kont la": "Восстановить аккаунт", "Ou sèten ou vle sispann kont ": "Вы уверены, что хотите приостановить аккаунт ", " ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.": "? Этот человек не сможет пользоваться NEVIATALK, пока вы не восстановите аккаунт.", "Ou sèten ou vle reaktive kont ": "Вы уверены, что хотите восстановить аккаунт ", " ? Moun nan ap ka itilize NEVIATALK ankò.": "? Этот человек снова сможет пользоваться NEVIATALK.", "Rezon sispansyon an (opsyonèl) :": "Причина приостановки (необязательно):", "Kont la sispann ✅": "Аккаунт приостановлен ✅", "Kont la reaktive ✅": "Аккаунт восстановлен ✅", "Enskri : ": "Зарегистрирован: ", "Dènye aktivite : ": "Последняя активность: ", "🛡️ Moderasyon kontni": "🛡️ Модерация контента", "Avi yo": "Отзывы", "Poko gen kontni la a.": "Здесь пока нет контента.", "Ou sèten ou vle efase kontni sa a ?": "Вы уверены, что хотите удалить этот контент?", "Kontni a efase ✅": "Контент удалён ✅", "Piblikasyon chèn": "Пост канала", "📣 Anons ofisyèl": "📣 Официальное объявление", "Ekri anons la pou tout itilizatè NEVIATALK yo. Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.": "Напишите объявление для всех пользователей NEVIATALK. Оно появится в статусах, и все получат уведомление.", "Ekri anons la isit la…": "Напишите объявление здесь…", "📣 Voye anons": "📣 Отправить объявление", "Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?": "Вы уверены, что хотите отправить это объявление всем пользователям?", "Ekri anons la anvan w voye l.": "Напишите объявление перед отправкой.", "Ap voye anons la…": "Отправка объявления…", "Anons la voye bay tout moun ✅": "Объявление отправлено всем ✅", "Anons ofisyèl NEVIATALK": "Официальное объявление NEVIATALK", "📣 Anons NEVIATALK : ": "📣 Объявление NEVIATALK: ", "Kont ou a sispann. Kontakte administrasyon NEVIATALK la.": "Ваш аккаунт приостановлен. Свяжитесь с администрацией NEVIATALK.", "🔄 Rafrechi": "🔄 Обновить", "Ap chaje itilizatè yo…": "Загрузка пользователей…", "Ap chaje kontni an…": "Загрузка контента…"});
const SUPPORTED_LANGS = ['ht','fr','en','es','pt','de','it','nl','ar','zh','ja','ko','ru'];
let currentLang = store.get('lang', 'ht');
if (!SUPPORTED_LANGS.includes(currentLang)) currentLang = 'ht';
const I18N_KEYS = {};
for (const l of SUPPORTED_LANGS) {
  if (l !== 'ht') I18N_KEYS[l] = Object.keys(I18N_DICT[l] || {}).sort((a,b)=>b.length-a.length);
}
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
  '#profile-name, #settings-me, #me-label, #home-name, #viewer-name, #viewer-content, ' +
  '#channel-desc, .channel-name, .live-title-text, .review-name, .review-text, ' +
  '#toast, .admin-user-data, .admin-content-data, [data-no-i18n], script, style';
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
  if (!SUPPORTED_LANGS.includes(lang)) lang = 'ht';
  currentLang = lang;
  store.set('lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
  syncLangSelectors();
  applyI18n(document.body);
  // 2.1.1 : tèks byenvini an nan viewer a (zòn sa a pa pase nan
  // tradiksyon DOM la) dwe retradui touswit lè lang la chanje.
  try {
    if (viewerGroup && isSystemStatus(viewerGroup.items[viewerIndex])) {
      renderStatusViewer();
    }
    if (state.statuses && state.statuses.length) renderStatuses();
    if (reviewsData) renderReviews(reviewsData);
    renderHomeReviewsSummary();
    if (adminStats) renderAdminStats();
    if (adminUsers.length) renderAdminUsers();
    if (adminContentItems.length) renderAdminContent();
  } catch {}
}
function initI18n() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = (currentLang === 'ar') ? 'rtl' : 'ltr';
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
  activeTab: 'akey',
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

/* 2.2.0 : panèl admin (sèlman si /admin/me di isAdmin) */
let isAdminUser = false;
let adminReturnTo = 'home';
let adminStats = null;
let adminUsers = [];
let adminUsersQuery = '';
let adminUsersSeq = 0;
let adminSearchTimer = null;
let adminContentTab = 'status'; // status | channel | review
let adminContentItems = [];
let adminContentSeq = 0;

/* ---------------- Ti zouti ---------------- */
let toastTimer = null;
function toast(text, onClick, raw) {
  const el = $('toast');
  // raw = kontni itilizatè (egzanp anons la) : pa janm tradui l
  el.textContent = raw ? text : trText(text);
  el.onclick = onClick || null;
  el.classList.toggle('clickable', !!onClick);
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
}
/* 2.1.0 : Akèy (premye ekran) + Chat (konvèsasyon yo) + Estati/Kontak/Apèl */
const TAB_SCREENS = {
  akey: 'home', chat: 'contacts', estati: 'status', kontak: 'kontak', apel: 'apel',
};
function showScreen(name) {
  for (const s of ['auth', 'home', 'contacts', 'kontak', 'apel', 'chat', 'settings', 'status', 'group-info', 'channels', 'channel', 'user-profile', 'follow-list', 'live', 'locked', 'blocked', 'reviews', 'admin']) {
    const el = $('screen-' + s); // reviews enjekte depi app.js (OTA, san shell)
    if (el) el.classList.toggle('hidden', s !== name);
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
  if (!TAB_SCREENS[tab]) tab = 'akey';
  showScreen(TAB_SCREENS[tab]);
  if (tab === 'akey') { loadHome().catch(() => {}); }
  else if (tab === 'chat') { loadConversations().catch(() => {}); }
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
/* Meni ⋮ anlè a + bouton kamera a (estati foto) — sou Akèy ak sou Chat */
for (const id of ['btn-overflow', 'btn-overflow-chat']) {
  $(id).addEventListener('click', (e) => {
    e.stopPropagation();
    $('overflow-menu').classList.toggle('hidden');
  });
}
document.addEventListener('click', (e) => {
  if (!$('overflow-menu').contains(e.target)) {
    $('overflow-menu').classList.add('hidden');
  }
});
$('menu-status').addEventListener('click', () => switchTab('estati'));
$('menu-contacts').addEventListener('click', () => switchTab('kontak'));
$('menu-profile').addEventListener('click', () => openSettings(visibleScreenName()));
$('menu-settings').addEventListener('click', () => openSettings(visibleScreenName()));
for (const id of ['btn-top-camera', 'btn-top-camera-chat']) {
  $(id).addEventListener('click', () => {
    switchTab('estati');
    $('status-photo-input').click();
  });
}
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
  if (isNaN(d.getTime())) return '';
  return String(d.getHours()).padStart(2, '0') + ':' +
    String(d.getMinutes()).padStart(2, '0');
}
/* 2.1.2 : dat + lè konplè pou chak mesaj : « Jodi a · 10:05 »,
   « Yè · 10:05 », sinon « 16/12/2026 · 10:05 ». */
function fmtDateTime(ts) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  let day;
  if (d.toDateString() === now.toDateString()) day = trText('Jodi a');
  else if (d.toDateString() === yesterday.toDateString()) day = trText('Yè');
  else day = String(d.getDate()).padStart(2, '0') + '/' +
    String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  return day + ' · ' + fmtTime(ts);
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

/* 2.1.2 : lis Chat la montre dat + lè dènye mesaj la tou. */
function fmtChatTime(ts) { return fmtDateTime(ts); }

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
    err.suspended = !!(res.status === 403 && data.suspended);
    // Kont sispann (2.2.0) : montre erè kreyòl sèvè a epi dekonekte
    // pwòp nan ekran enskripsyon an, yon sèl fwa (sessionExpired gen
    // gad li ; san token, li pa ka re-deklanche an bouk).
    if (err.suspended && state.token &&
        path !== '/register' && path !== '/verify') {
      sessionExpired(data.error ||
        'Kont ou a sispann. Kontakte administrasyon NEVIATALK la.');
    }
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
  isAdminUser = false; adminStats = null; adminUsers = []; adminContentItems = [];
  updateAdminVisibility();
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
/* Lis konvèsasyon yo (ekran Chat la) */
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
      ? 'Pa gen chat ki koresponn ak rechèch la.'
      : 'Poko gen chat. Peze bouton vèt la anba a dwat pou w kòmanse ' +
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
    let meta = (m.editedAt ? trText('modifye') + ' · ' : '') + fmtDateTime(m.createdAt);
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
  switchTab('chat'); // retounen nan lis Chat la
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
    } else if (msg.kind === 'announcement') {
      // 2.2.0 : anons ofisyèl admin lan pou tout moun. Tèks la se
      // kontni itilizatè : li pa tradui (toast raw + #toast nan skip).
      const text = typeof msg.text === 'string' ? msg.text.trim() : '';
      if (text) {
        toast(trText('📣 Anons NEVIATALK : ') + text, null, true);
      }
      loadStatuses().catch(() => {}); // estati anons la + pwen vèt la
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
  renderHomeProfile();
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
/* 2.1.1 : estati byenvini ofisyèl NEVIATALK la — pou tout moun,
   an premye nan lis la, ak logo a. Li pa janm ekspire, yo pa ka
   efase l, bloke l ni repataje l. Sèvè a voye l ; si sèvè a poko
   ajou, kliyan an kreye l lokalman pou l toujou parèt. */
const WELCOME_STATUS_ID = 'neviatalk-welcome';
const WELCOME_TEXT = 'Byenvini sou NEVIATALK ! 🌍💬 Pale ak fanmi w ak zanmi w toupatou nan mond lan.';
const WELCOME_TIPS = 'Konsèy : ale nan Chat pou w pale, nan Estati pou w pataje moman w yo, epi swiv moun ou renmen yo.';
const WELCOME_LABEL = 'Estati ofisyèl NEVIATALK';
/* 2.2.0 : anons ofisyèl admin lan, kòm estati sistèm tou
   (logo NEVIATALK, san efase/repataje/moun ki wè l). */
const ANNOUNCEMENT_STATUS_ID = 'neviatalk-announcement';
const ANNOUNCEMENT_LABEL = 'Anons ofisyèl NEVIATALK';
function isWelcomeStatus(s) {
  return !!s && String(s.id) === WELCOME_STATUS_ID;
}
function isAnnouncementStatus(s) {
  return !!s && String(s.id) === ANNOUNCEMENT_STATUS_ID;
}
function isSystemStatus(s) {
  return !!s && (s.system === true || isWelcomeStatus(s) ||
    isAnnouncementStatus(s));
}
/* Tèks anons la : kontni admin lan ekri a, jan l ye a (pa tradui).
   Sèvè a ka mete l nan text, caption, oswa content (estati tèks). */
function announcementText(s) {
  if (!s) return '';
  const contentText = typeof s.content === 'string' &&
    !/^(data:|https?:\/\/|logo\.png$)/.test(s.content) ? s.content : '';
  const raw = s.text || s.caption || contentText || '';
  return typeof raw === 'string' ? raw : String(raw);
}
function announcementSeenKey(s) {
  return String(s.id) + '|' + (s.createdAt || '') + '|' +
    announcementText(s);
}
function welcomeStatusLocal() {
  return {
    id: WELCOME_STATUS_ID, system: true, phone: null, name: 'NEVIATALK',
    avatar: 'logo.png', type: 'photo', content: 'logo.png',
    caption: WELCOME_TEXT, tips: WELCOME_TIPS,
    createdAt: Date.now(), viewCount: 0,
    resharedFromPhone: null, resharedFromName: null, mentions: [],
  };
}
function refreshStatusDot() {
  const othersHave = state.me && state.statuses.some((s) =>
    !isSystemStatus(s) && s.phone !== state.me.phone && !isBlockedPhone(s.phone));
  const welcomeUnseen = !store.get('welcome_status_seen', false);
  const ann = state.statuses.find(isAnnouncementStatus);
  const annUnseen = !!ann &&
    store.get('announcement_seen', '') !== announcementSeenKey(ann);
  $('nav-status-dot').classList.toggle('hidden',
    !(othersHave || welcomeUnseen || annUnseen));
}
async function loadStatuses() {
  const data = await api('/statuses');
  state.statuses = data.statuses || [];
  if (!state.statuses.some(isWelcomeStatus)) {
    state.statuses.unshift(welcomeStatusLocal());
  }
  renderStatuses();
  refreshStatusDot();
}
function openStatusScreen() {
  showScreen('status');
  $('status-loading').classList.remove('hidden');
  loadStatuses()
    .catch((e) => toast(e.message))
    .finally(() => $('status-loading').classList.add('hidden'));
}
$('btn-back-status').addEventListener('click', () => switchTab('akey'));

/* Gwoupe estati yo pa moun : pa m yo anvan, apre sa moun ki gen
   estati ki pi resan an anvan. */
function groupedStatuses() {
  const groups = new Map();
  for (const s of state.statuses) { // sèvè a voye yo nouvo anvan
    const system = isSystemStatus(s);
    if (!system && state.me && s.phone !== state.me.phone &&
        isBlockedPhone(s.phone)) continue;
    // Byenvini + anons : yon sèl gwoup ofisyèl NEVIATALK, logo a
    const key = system ? '__system__' : s.phone;
    if (!groups.has(key)) {
      groups.set(key, system
        ? { phone: null, name: 'NEVIATALK', avatar: 'logo.png',
            system: true, latest: s.createdAt, items: [] }
        : { phone: s.phone, name: s.name, avatar: s.avatar,
            system: false, latest: s.createdAt, items: [] });
    }
    const group = groups.get(key);
    group.items.push(s);
    if (s.createdAt > group.latest) group.latest = s.createdAt;
  }
  const list = [...groups.values()];
  for (const g of list) g.items.sort((a, b) => a.createdAt - b.createdAt);
  list.sort((a, b) => {
    if (!!a.system !== !!b.system) return a.system ? -1 : 1; // byenvini an premye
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
    const ringClass = 'status-ring' +
      (g.system && store.get('welcome_status_seen', false) ? ' status-ring-seen' : '');
    const subtitle = g.system
      ? escapeHtml(g.items.some(isAnnouncementStatus)
          ? ANNOUNCEMENT_LABEL : WELCOME_LABEL)
      : g.items.length + ' estati · ' + escapeHtml(types) + ' · ' +
        escapeHtml(fmtTimeAgo(g.latest));
    row.innerHTML =
      '<span class="' + ringClass + '"><span class="avatar">' + avatarInner(g) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(mine ? 'Estati mwen' : personName(g)) + '</span>' +
      '<div class="contact-status">' + subtitle + '</div></span>' +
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

/* Gade estati yon moun — 2.1.3 : lekti otomatik, 5 segonn chak
   estati (foto/tèks/byenvini), apre sa li pase nan pwochen estati
   a, apre nan estati pwochen moun nan, epi li fèmen nan fen an.
   Audio/videyo : pwogrè a swiv dire medya a, li pase lè l fini
   (plafon 2 minit). Tape adwat = pwochen, tape agoch = anvan,
   kenbe peze = poz, lage = kontinye, glise agoch/adwat = navige,
   glise anba = fèmen. Baton an nan Anviwònman → Estati (pa defo
   aktive, sere sou telefòn nan) ; lè l etenn, navigasyon manyèl
   sèlman. Ba pwogrè yo, zòn tape yo ak baton an enjekte depi
   app.js pou vèsyon sa a ka ale pa OTA san chanje shell la. */
const STATUS_AUTOPLAY_MS = 5000;
const STATUS_MEDIA_CAP_MS = 120000;
let viewerGroup = null, viewerIndex = 0;
let viewerGroups = [], viewerGroupIndex = 0;
let viewerTimer = null, viewerMediaEl = null, viewerHoldWasPlaying = false;
function statusAutoplayOn() { return store.get('status_autoplay', true) !== false; }
function statusGroupKey(g) { return g.system ? 'system' : String(g.phone); }
/* Desizyon navigasyon an (fonksyon pi, testab) : dir +1 / -1. */
function statusAdvanceDecision(groups, gi, idx, dir) {
  if (!groups.length || !groups[gi]) return { action: 'close' };
  if (dir > 0) {
    if (idx < groups[gi].items.length - 1) {
      return { action: 'item', groupIndex: gi, index: idx + 1 };
    }
    if (gi < groups.length - 1) return { action: 'item', groupIndex: gi + 1, index: 0 };
    return { action: 'close' };
  }
  if (idx > 0) return { action: 'item', groupIndex: gi, index: idx - 1 };
  if (gi > 0) {
    return { action: 'item', groupIndex: gi - 1, index: groups[gi - 1].items.length - 1 };
  }
  return { action: 'stay' };
}
/* Dire yon estati : 5 segonn, oswa dire medya a (plafon 2 minit).
   null = n ap tann metadata medya a. */
function statusDurationMs(s, mediaDurationSec) {
  if (s && (s.type === 'audio' || s.type === 'video')) {
    if (isFinite(mediaDurationSec) && mediaDurationSec > 0) {
      return Math.min(mediaDurationSec * 1000, STATUS_MEDIA_CAP_MS);
    }
    return null;
  }
  return STATUS_AUTOPLAY_MS;
}
function ensureViewerChrome() {
  const viewer = $('status-viewer');
  if (!viewer || $('viewer-progress')) return;
  const bar = document.createElement('div');
  bar.id = 'viewer-progress';
  bar.className = 'viewer-progress';
  bar.setAttribute('aria-hidden', 'true');
  viewer.insertBefore(bar, viewer.firstChild);
  for (const [side, dir] of [['prev', -1], ['next', 1]]) {
    const zone = document.createElement('div');
    zone.id = 'viewer-tap-' + side;
    zone.className = 'viewer-tap viewer-tap-' + side;
    zone.setAttribute('aria-hidden', 'true');
    viewer.appendChild(zone);
    attachViewerGesture(zone, dir);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseViewerTimer(false, true);
    else if (viewerTimer && viewerTimer.autoPaused) resumeViewerTimer();
  });
}
function attachViewerGesture(zone, dir) {
  let downAt = 0, downX = 0, downY = 0;
  zone.addEventListener('pointerdown', (e) => {
    downAt = Date.now(); downX = e.clientX; downY = e.clientY;
    pauseViewerTimer(true);
    try { zone.setPointerCapture(e.pointerId); } catch {}
  });
  zone.addEventListener('pointerup', (e) => {
    if (!downAt) return;
    const dt = Date.now() - downAt;
    const dx = e.clientX - downX, dy = e.clientY - downY;
    downAt = 0;
    resumeViewerTimer();
    if (dy > 80 && Math.abs(dy) > Math.abs(dx)) return closeStatusViewer();
    if (dx < -60 && Math.abs(dx) > Math.abs(dy)) return advanceStatusViewer(1);
    if (dx > 60 && Math.abs(dx) > Math.abs(dy)) return advanceStatusViewer(-1);
    if (dt >= 250) return; // kenbe peze = poz sèlman, lage = kontinye
    advanceStatusViewer(dir);
  });
  zone.addEventListener('pointercancel', () => { downAt = 0; resumeViewerTimer(); });
}
function renderViewerProgress() {
  ensureViewerChrome();
  const bar = $('viewer-progress');
  if (!bar || !viewerGroup) return;
  bar.innerHTML = '';
  viewerGroup.items.forEach((_, i) => {
    const seg = document.createElement('span');
    seg.className = 'viewer-seg' +
      (i < viewerIndex ? ' done' : i === viewerIndex ? ' current' : '');
    const fill = document.createElement('span');
    fill.className = 'viewer-seg-fill';
    fill.style.width =
      (i < viewerIndex || (i === viewerIndex && !statusAutoplayOn())) ? '100%' : '0%';
    seg.appendChild(fill);
    bar.appendChild(seg);
  });
}
function setViewerProgress(frac) {
  const fill = document.querySelector(
    '#viewer-progress .viewer-seg.current .viewer-seg-fill');
  if (fill) fill.style.width = (Math.max(0, Math.min(1, frac)) * 100) + '%';
}
function stopViewerTimer() {
  if (viewerTimer) { clearInterval(viewerTimer.interval); viewerTimer = null; }
}
function startViewerTimer(s, media) {
  stopViewerTimer();
  if (!statusAutoplayOn() || !viewerGroup) return;
  const t = {
    interval: null, startedAt: Date.now(), elapsed: 0,
    durationMs: statusDurationMs(s, media ? media.duration : NaN),
    media: media || null, paused: false, autoPaused: false, wasPlaying: false,
  };
  viewerTimer = t;
  if (media) {
    media.addEventListener('loadedmetadata', () => {
      if (viewerTimer === t && t.durationMs === null) {
        t.durationMs = statusDurationMs(s, media.duration);
      }
    });
    media.addEventListener('ended', () => {
      if (viewerTimer === t && !t.paused) advanceStatusViewer(1);
    });
    media.addEventListener('error', () => {
      if (viewerTimer === t && t.durationMs === null) {
        t.durationMs = STATUS_AUTOPLAY_MS;
      }
    });
    const p = media.play && media.play();
    if (p && p.catch) p.catch(() => {});
  }
  t.interval = setInterval(() => {
    if (viewerTimer !== t || t.paused) return;
    if (t.media && isFinite(t.media.duration) && t.media.duration > 0) {
      const dur = Math.min(t.media.duration * 1000, STATUS_MEDIA_CAP_MS);
      setViewerProgress((t.media.currentTime * 1000) / dur);
      if (t.media.currentTime * 1000 >= dur) advanceStatusViewer(1);
      return;
    }
    if (t.durationMs === null) { // metadata poko vini : sekirite 15 segonn
      if (Date.now() - t.startedAt > 15000) advanceStatusViewer(1);
      return;
    }
    const elapsed = t.elapsed + (Date.now() - t.startedAt);
    setViewerProgress(elapsed / t.durationMs);
    if (elapsed >= t.durationMs) advanceStatusViewer(1);
  }, 50);
}
function pauseViewerTimer(hold, auto) {
  const t = viewerTimer;
  if (t) {
    if (t.paused) return;
    t.paused = true;
    t.autoPaused = !!auto;
    t.elapsed += Date.now() - t.startedAt;
    if (t.media) {
      t.wasPlaying = !t.media.paused && !t.media.ended;
      if (t.wasPlaying) t.media.pause();
    }
  } else if (hold && viewerMediaEl && !viewerMediaEl.paused && !viewerMediaEl.ended) {
    viewerHoldWasPlaying = true;
    viewerMediaEl.pause();
  }
}
function resumeViewerTimer() {
  const t = viewerTimer;
  if (t) {
    if (!t.paused) return;
    t.paused = false;
    t.autoPaused = false;
    t.startedAt = Date.now();
    if (t.media && t.wasPlaying) {
      const p = t.media.play();
      if (p && p.catch) p.catch(() => {});
    }
  } else if (viewerHoldWasPlaying && viewerMediaEl) {
    viewerHoldWasPlaying = false;
    const p = viewerMediaEl.play();
    if (p && p.catch) p.catch(() => {});
  }
}
function advanceStatusViewer(dir) {
  if (!viewerGroup) return;
  const groups = viewerGroups.length ? viewerGroups : [viewerGroup];
  const d = statusAdvanceDecision(groups, viewerGroupIndex, viewerIndex, dir);
  if (d.action === 'close') return closeStatusViewer();
  if (d.action === 'stay') return;
  viewerGroupIndex = d.groupIndex;
  viewerIndex = d.index;
  viewerGroup = groups[viewerGroupIndex];
  renderStatusViewer();
}
function openStatusViewer(group) {
  ensureViewerChrome();
  viewerGroups = groupedStatuses();
  viewerGroupIndex = viewerGroups.findIndex(
    (g) => statusGroupKey(g) === statusGroupKey(group));
  if (viewerGroupIndex < 0) { viewerGroups = [group]; viewerGroupIndex = 0; }
  viewerGroup = viewerGroups[viewerGroupIndex];
  viewerIndex = 0;
  renderStatusViewer();
  $('status-viewer').classList.remove('hidden');
}
function closeStatusViewer() {
  stopViewerTimer();
  viewerMediaEl = null;
  viewerHoldWasPlaying = false;
  $('viewer-content').innerHTML = ''; // sispann audio/videyo a
  $('status-viewer').classList.add('hidden');
  viewerGroup = null;
  viewerGroups = [];
  viewerGroupIndex = 0;
}
/* Baton lekti otomatik la nan Anviwònman (enjekte depi app.js). */
function ensureStatusAutoplaySetting() {
  if ($('set-status-autoplay')) return;
  const anchor = $('sync-status');
  if (!anchor || !anchor.parentNode) return;
  const h = document.createElement('h2');
  h.textContent = 'Estati';
  const label = document.createElement('label');
  label.className = 'switch-row';
  const span = document.createElement('span');
  span.innerHTML = 'Li estati yo otomatikman (5 segonn)' +
    '<small>Chak estati foto, tèks oswa byenvini rete 5 segonn, apre sa li ' +
    'pase nan pwochen an otomatikman. Audio ak videyo yo pase lè yo fini.</small>';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = 'set-status-autoplay';
  input.className = 'switch';
  input.checked = statusAutoplayOn();
  input.addEventListener('change', () => {
    store.set('status_autoplay', input.checked);
    if (!input.checked) stopViewerTimer();
  });
  label.appendChild(span);
  label.appendChild(input);
  anchor.parentNode.insertBefore(h, anchor.nextSibling);
  anchor.parentNode.insertBefore(label, h.nextSibling);
}
ensureStatusAutoplaySetting();
function renderStatusViewer() {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  const system = isSystemStatus(s);
  const announcement = isAnnouncementStatus(s);
  const mine = !system && state.me && s.phone === state.me.phone;
  setAvatarEl($('viewer-avatar'), system
    ? { name: 'NEVIATALK', avatar: 'logo.png' } : viewerGroup);
  $('viewer-name').textContent = system ? 'NEVIATALK'
    : (mine ? 'Estati mwen' : personName(s));
  $('viewer-time').textContent = system
    ? (announcement ? ANNOUNCEMENT_LABEL : WELCOME_LABEL)
    : STATUS_TYPE_LABEL[s.type] + ' · ' + fmtTimeAgo(s.createdAt);
  $('viewer-count').textContent =
    (viewerIndex + 1) + ' / ' + viewerGroup.items.length;
  $('btn-viewer-delete').classList.toggle('hidden', !mine);
  $('btn-viewer-reshare').classList.toggle('hidden', mine || system);
  $('viewer-reshared').classList.toggle('hidden', !s.resharedFromName);
  $('viewer-reshared-name').textContent = s.resharedFromName || '';
  renderViewerMentions(s);
  const navGroups = viewerGroups.length ? viewerGroups : [viewerGroup];
  $('btn-viewer-prev').disabled =
    statusAdvanceDecision(navGroups, viewerGroupIndex, viewerIndex, -1).action === 'stay';
  $('btn-viewer-next').disabled =
    statusAdvanceDecision(navGroups, viewerGroupIndex, viewerIndex, 1).action === 'close';
  const box = $('viewer-content');
  box.innerHTML = '';
  let mediaEl = null;
  $('status-viewer').classList.toggle(
    'viewer-media', s.type === 'audio' || s.type === 'video');
  if (system) {
    // Estati byenvini / anons la : logo a an gwo. Tèks byenvini an
    // nan lang itilizatè a ; tèks anons la jan admin lan ekri l la.
    const card = document.createElement('div');
    card.className = 'welcome-status-card';
    const img = document.createElement('img');
    img.className = 'welcome-status-logo';
    img.alt = 'NEVIATALK';
    img.src = 'logo.png';
    const title = document.createElement('div');
    title.className = 'welcome-status-title';
    title.setAttribute('data-no-i18n', '');
    title.textContent = announcement
      ? (announcementText(s) || trText(ANNOUNCEMENT_LABEL))
      : trText(WELCOME_TEXT);
    const tips = document.createElement('div');
    tips.className = 'welcome-status-tips';
    tips.textContent = trText(announcement ? ANNOUNCEMENT_LABEL : WELCOME_TIPS);
    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(tips);
    box.appendChild(card);
  } else if (s.type === 'text') {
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
    mediaEl = audio;
    box.appendChild(audio);
  } else {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.src = s.content;
    mediaEl = video;
    box.appendChild(video);
  }
  viewerMediaEl = mediaEl;
  viewerHoldWasPlaying = false;
  renderViewerProgress();
  updateStatusViewerExtras(s, mine); // make estati a kòm li depi l parèt
  startViewerTimer(s, mediaEl);
}
$('btn-viewer-close').addEventListener('click', closeStatusViewer);
$('btn-viewer-prev').addEventListener('click', () => advanceStatusViewer(-1));
$('btn-viewer-next').addEventListener('click', () => advanceStatusViewer(1));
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
    if (viewerGroups.length) viewerGroups[viewerGroupIndex] = fresh;
    viewerIndex = Math.min(viewerIndex, fresh.items.length - 1);
    renderStatusViewer();
  } catch (e) { toast(e.message); }
});

/* ---------------- Anviwònman ---------------- */
let settingsReturnTo = 'home';
function openSettings(returnTo) {
  settingsReturnTo = returnTo || (state.token ? 'home' : 'auth');
  $('settings-me').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('set-sync-contacts').checked = state.settings.syncContacts;
  $('sync-status').textContent = state.settings.syncContacts
    ? state.phoneMatches.length + ' kontak telefòn ou sou NEVIATALK.'
    : '';
  const sap = $('set-status-autoplay');
  if (sap) sap.checked = statusAutoplayOn();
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
  isAdminUser = false; adminStats = null; adminUsers = []; adminContentItems = [];
  updateAdminVisibility();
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
/* ============================================================
   OTA 2.0.0 : aktyalizasyon an silans (san re-telechaje APK a)
   - Verifikasyon an fèt an background (demaraj + retou devan,
     limite 30 minit). Pa gen dyalòg, pa gen banyè, pa gen toast
     pandan moun nan ap chat : sèl siy la se pwen wouj la +
     nòt nan Anviwònman → Aktalizasyon.
   - Nouvo app.js/style.css yo telechaje depi tag GitHub la,
     hash SHA-256 yo verifye, yo sere nan IndexedDB kòm
     "pending", epi loader a nan index.html aplike yo nan
     pwochen demaraj la (oswa si itilizatè a peze
     « Aplike kounye a » nan Anviwònman).
   - Si yon bundle OTA pa demare byen, loader a make vèsyon an
     "bad", efase l, epi li retounen sou vèsyon APK a.
   - Chanjman natif Android (plugin, pèmisyon) pa ka OTA :
     manifest la bay minNativeVersion, epi lè sa a sèlman nou
     montre bouton telechaje APK a.
   ============================================================ */
const NATIVE_VERSION = window.__NEVIATALK_NATIVE_VERSION__ || APP_VERSION;
const OTA_URL_PREFIX = 'https://raw.githubusercontent.com/noelerick7/whatching-app/';
const OTA_MAX_APP_JS = 3000000;
const OTA_MAX_STYLE = 600000;
let otaPendingVersion = store.get('ota_pending_version', null);
/* 2.1.2 : anrejistre dat + lè aktyalizasyon an te aplike sou
   telefòn sa a (lè vèsyon an atant la vin vèsyon k ap mache a). */
if (otaPendingVersion === APP_VERSION) {
  store.set('ota_applied_version', APP_VERSION);
  store.set('ota_applied_at', Date.now());
  store.del('ota_pending_version');
} else if (store.get('ota_applied_version', null) &&
           store.get('ota_applied_version', null) !== APP_VERSION) {
  store.set('ota_applied_version', APP_VERSION);
  store.set('ota_applied_at', Date.now());
}
if (!otaPendingVersion || compareVersions(otaPendingVersion, APP_VERSION) <= 0) {
  otaPendingVersion = null;
}
let otaApkNeeded = false;
let otaBusy = false;
let otaBusyText = '';
let lastUpdateInfo = null;
let lastOtaCheckAt = 0;
function otaBadVersions() {
  const bad = store.get('ota_bad_versions', []);
  return Array.isArray(bad) ? bad : [];
}
function otaDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('IndexedDB pa disponib'));
    const req = indexedDB.open('neviatalk_ota', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('bundles'); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function otaIdbPut(key, value) {
  const db = await otaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('bundles', 'readwrite');
    tx.objectStore('bundles').put(value, key);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function otaSha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
/* Desizyon OTA pi (testab) : kisa pou n fè ak manifest la ? */
function otaDecision(manifest, runningVersion, nativeVersion, badVersions, pendingVersion) {
  if (!manifest || typeof manifest.version !== 'string' || !manifest.files) return 'invalid';
  if (compareVersions(manifest.version, runningVersion) <= 0) return 'current';
  if ((badVersions || []).includes(manifest.version)) return 'bad';
  if (manifest.minNativeVersion &&
      compareVersions(manifest.minNativeVersion, nativeVersion) > 0) return 'apk';
  if (pendingVersion === manifest.version) return 'pending';
  const a = manifest.files['app.js'];
  const c = manifest.files['style.css'];
  if (!a || !c || !a.url || !c.url || !a.sha256 || !c.sha256) return 'invalid';
  if (!a.url.startsWith(OTA_URL_PREFIX) || !c.url.startsWith(OTA_URL_PREFIX)) return 'invalid';
  if ((a.size && a.size > OTA_MAX_APP_JS) || (c.size && c.size > OTA_MAX_STYLE)) return 'invalid';
  return 'download';
}
async function otaCheckAndDownload(manual, onProgress) {
  if (!manual && Date.now() - lastOtaCheckAt < 30 * 60 * 1000) return 'throttled';
  lastOtaCheckAt = Date.now();
  try {
    const res = await fetch(serverUrl() + '/ota/manifest.json', { cache: 'no-store' });
    if (!res.ok) return 'error';
    const manifest = await res.json();
    if (manifest && manifest.version) {
      store.set('ota_last_manifest', {
        version: manifest.version,
        updatedAt: manifest.updatedAt || manifest.updatedDate || null,
      });
    }
    const decision = otaDecision(manifest, APP_VERSION, NATIVE_VERSION,
      otaBadVersions(), otaPendingVersion);
    if (decision === 'current') {
      latestVersion = manifest.version;
      otaApkNeeded = false;
      updateAvailable = false;
      renderUpdateUI();
    }
    if (decision === 'apk') {
      otaApkNeeded = true;
      latestVersion = manifest.version;
      updateAvailable = true;
      renderUpdateUI();
      return 'apk';
    }
    if (decision === 'pending') { updateAvailable = true; renderUpdateUI(); }
    if (decision !== 'download') return decision;
    if (onProgress) onProgress('download');
    const texts = {};
    for (const name of ['app.js', 'style.css']) {
      const f = manifest.files[name];
      const r = await fetch(f.url, { cache: 'no-store' });
      if (!r.ok) return 'error';
      const text = await r.text();
      const max = name === 'app.js' ? OTA_MAX_APP_JS : OTA_MAX_STYLE;
      if (!text || text.length > max) return 'invalid';
      const hash = await otaSha256Hex(text);
      if (hash !== String(f.sha256).toLowerCase()) return 'hash-mismatch';
      texts[name] = text;
    }
    await otaIdbPut('bundle:' + manifest.version, {
      version: manifest.version,
      appJs: texts['app.js'],
      styleCss: texts['style.css'],
      downloadedAt: Date.now(),
    });
    otaPendingVersion = manifest.version;
    store.set('ota_pending_version', manifest.version);
    store.set('ota_downloaded_at', Date.now());
    latestVersion = manifest.version;
    updateAvailable = true;
    renderUpdateUI();
    return 'downloaded'; // an silans : pa gen toast, pa gen dyalòg
  } catch (e) {
    return 'error';
  }
}
function lastUpdateDateTimeText() {
  const appliedAt = store.get('ota_applied_at', null);
  if (appliedAt) return fmtDateTime(appliedAt);
  const info = lastUpdateInfo || store.get('ota_last_manifest', null);
  const ts = info && (info.updatedAtIso || info.updatedAt || info.updatedDate);
  return ts ? fmtDateTime(ts) : '';
}
function renderUpdateUI() {
  if (otaPendingVersion) { updateAvailable = true; latestVersion = otaPendingVersion; }
  const show = updateAvailable && !!latestVersion;
  const btn = $('btn-settings-update');
  /* 2.1.2 : gwo bouton vèt la toujou la, epi aksyon prensipal li
     se aktyalizasyon OTA an background — san re-telechaje, san
     re-enstale. Bouton APK a parèt sèlman si yon gwo chanjman
     Android (minNativeVersion) egzije yon nouvo enstalasyon. */
  btn.classList.remove('hidden');
  $('settings-update-help').classList.remove('hidden');
  $('settings-update-note').classList.toggle('hidden', !(show && (otaPendingVersion || otaApkNeeded)));
  $('overflow-update-dot').classList.toggle('hidden', !show);
  $('overflow-update-dot-chat').classList.toggle('hidden', !show);
  $('menu-settings-update-dot').classList.toggle('hidden', !show);
  btn.disabled = otaBusy;
  if (otaBusy) {
    btn.textContent = otaBusyText;
  } else if (otaPendingVersion) {
    $('settings-update-note').textContent =
      '🆕 Nouvo vèsyon ' + otaPendingVersion +
      ' telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.';
    btn.textContent = '✅ Aplike kounye a (vèsyon ' + otaPendingVersion + ')';
  } else if (show && otaApkNeeded) {
    $('settings-update-note').textContent =
      'Gwo chanjman Android : vèsyon sa a bezwen yon nouvo enstalasyon yon sèl fwa. Apre sa, aktyalizasyon yo ap kontinye an background.';
    btn.textContent = '⬇️ Telechaje nouvo vèsyon an (enstalasyon obligatwa)';
  } else if (show) {
    btn.textContent = '⬇️ Mete ajou an background (vèsyon ' + latestVersion + ')';
  } else {
    btn.textContent = '⬇️ Mete ajou an background';
  }
}
$('btn-settings-update').addEventListener('click', async () => {
  if (otaBusy) return;
  if (otaPendingVersion) {
    otaBusy = true;
    otaBusyText = trText('Ap aplike nouvo vèsyon an…');
    renderUpdateUI();
    setTimeout(() => location.reload(), 300);
    return;
  }
  if (otaApkNeeded) { openUpdateDownload(); return; }
  /* Tout travay la fèt an background nan app la : verifye,
     telechaje, verifye hash la, epi aplike — san APK. */
  otaBusy = true;
  otaBusyText = trText('Ap verifye aktyalizasyon an an background…');
  renderUpdateUI();
  const result = await otaCheckAndDownload(true, () => {
    otaBusyText = trText('Ap telechaje nouvo vèsyon an an background…');
    renderUpdateUI();
  });
  if (result === 'downloaded' || result === 'pending') {
    otaBusyText = trText('Ap aplike nouvo vèsyon an…');
    renderUpdateUI();
    setTimeout(() => location.reload(), 400);
    return;
  }
  otaBusy = false;
  otaBusyText = '';
  if (result === 'current') toast(trText('Ou deja sou dènye vèsyon an.'));
  else if (result !== 'apk') {
    toast(trText('Pa ka mete ajou an background kounye a. Verifye koneksyon entènèt ou epi reeseye.'));
  }
  renderUpdateUI();
});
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
    lastUpdateInfo = data;
    const newer = compareVersions(APP_VERSION, data.version) < 0;
    if (newer) latestVersion = data.version;
    await otaCheckAndDownload(manual);
    updateAvailable = !!otaPendingVersion || otaApkNeeded || newer;
    renderUpdateUI();
    const lastUpd = lastUpdateDateTimeText();
    info.innerHTML = 'Vèsyon ou genyen an : <strong>' + APP_VERSION + '</strong>' +
      '<br>Dènye vèsyon an : <strong>' + escapeHtml(data.version) + '</strong>' +
      (lastUpd ? '<br>Dènye aktyalizasyon : ' + escapeHtml(lastUpd) : '') +
      (otaPendingVersion
        ? '<br>🆕 Nouvo vèsyon ' + escapeHtml(otaPendingVersion) +
          ' telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.'
        : newer
          ? '<br>🆕 Gen yon nouvo vèsyon ! Li ap telechaje an silans epi aplike lè w rouvri app la.'
          : '<br>Ou gen dènye vèsyon an ✅');
    list.innerHTML = '';
    for (const line of data.changelog || []) {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    }
    if (manual && otaPendingVersion) toast('Nouvo vèsyon ' + otaPendingVersion + ' telechaje an silans. Li ap aplike lè w rouvri app la — ou pa bezwen telechaje anyen.');
    else if (manual && newer) toast('Nouvo vèsyon ' + data.version + ' disponib.');
    else if (manual && !newer) toast(trText('Ou deja sou dènye vèsyon an.'));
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
  if (!document.hidden) otaCheckAndDownload(false);
});
/* OTA : premye verifikasyon an silans kèk segonn apre demaraj la,
   epi pwen wouj la si yon vèsyon deja telechaje an atant. */
renderUpdateUI();
setTimeout(() => { otaCheckAndDownload(false); }, 6000);

/* ---------------- Demaraj ---------------- */
async function enterApp() {
  sessionExpiryHandled = false;
  touchActivity();
  $('me-label').textContent = personName(state.me);
  switchTab('akey'); // 2.1.0 : premye ekran an se Akèy, pa konvèsasyon yo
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
  loadAdminMe().catch(() => {}); // 2.2.0 : kat 👑 Admin si se admin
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
      switchTab('chat');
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
  else switchTab('chat');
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
    switchTab('chat');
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
      '<div class="bubble-meta">' + fmtDateTime(post.createdAt) + '</div>';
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
$('btn-back-channels').addEventListener('click', () => switchTab('akey'));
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
  if (isSystemStatus(s)) {
    dlBtn.classList.add('hidden');
    $('btn-viewer-views').classList.add('hidden');
    if (isAnnouncementStatus(s)) {
      if (store.get('announcement_seen', '') !== announcementSeenKey(s)) {
        store.set('announcement_seen', announcementSeenKey(s));
        refreshStatusDot();
        renderStatuses();
      }
    } else if (!store.get('welcome_status_seen', false)) {
      store.set('welcome_status_seen', true);
      refreshStatusDot();
      renderStatuses(); // bag la vin gri
    }
    if (!viewedStatusIds.has(String(s.id))) {
      viewedStatusIds.add(String(s.id));
      api('/status/' + encodeURIComponent(s.id) + '/view', { method: 'POST' })
        .catch(() => {});
    }
    return;
  }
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
  pauseViewerTimer(false);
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
$('btn-close-status-views').addEventListener('click', () => {
  $('status-views-overlay').classList.add('hidden');
  if (viewerGroup) resumeViewerTimer();
});
$('status-views-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-views-overlay')) {
    $('status-views-overlay').classList.add('hidden');
    if (viewerGroup) resumeViewerTimer();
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
    toast('Konvèsasyon « ' + name + ' » la verouye 🔒 Li pa ap parèt nan lis Chat la.');
    switchTab('chat');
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
$('btn-back-locked').addEventListener('click', () => switchTab('chat'));
function relockChats() {
  const wasUnlocked = lockedSessionUnlocked;
  lockedSessionUnlocked = false;
  if (!$('screen-locked').classList.contains('hidden')) switchTab('chat');
  const key = currentChatLockKey();
  if (key && isLockedKey(key) &&
      !$('screen-chat').classList.contains('hidden')) {
    state.currentPeer = null;
    state.currentGroup = null;
    switchTab('chat');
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
      'channels', 'channel', 'locked', 'live', 'reviews', 'admin', 'kontak', 'apel', 'contacts', 'home']) {
    const el = $('screen-' + s);
    if (el && !el.classList.contains('hidden')) return s;
  }
  return 'home';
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
  if (!$('screen-home').classList.contains('hidden')) loadHome().catch(() => {});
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
  followListState = { phone, kind, returnTo: returnTo || 'home', name };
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
  const back = followListState ? followListState.returnTo : 'home';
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
$('menu-followers').addEventListener('click', () => openMyFollowList('followers', visibleScreenName()));
$('menu-following').addEventListener('click', () => openMyFollowList('following', visibleScreenName()));
$('btn-my-followers').addEventListener('click', () => openMyFollowList('followers', 'settings'));
$('btn-my-following').addEventListener('click', () => openMyFollowList('following', 'settings'));
function handleNewFollower(msg) {
  const phone = msg.from || msg.phone ||
    (msg.follower && msg.follower.phone) || null;
  const name = msg.name || msg.fromName ||
    (msg.follower && msg.follower.name) ||
    (phone ? contactName(phone) : 'Yon moun');
  toast('👥 ' + name + ' kòmanse suiv ou !');
  if (!$('screen-home').classList.contains('hidden')) loadHome().catch(() => {});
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


/* ============================================================
   2.1.0 : EKRAN AKÈY — profil, abòne, moun m ap swiv, live.
   Konvèsasyon yo pa sou premye ekran an ankò : yo nan Chat.
   Kantite yo sere sou telefòn nan (homeStats) pou Akèy la
   parèt menm san koneksyon ; yo rafrechi chak fwa Akèy louvri.
   ============================================================ */
let homeStats = store.get('homeStats', null); // { followers, following, required }
let homeLiveChecked = false;
function saveHomeStats(patch) {
  homeStats = { ...(homeStats || {}), ...patch };
  store.set('homeStats', homeStats);
}
function renderHomeProfile() {
  setAvatarEl($('home-avatar'), state.me);
  $('home-name').textContent = state.me ? personName(state.me) : '';
  $('me-label').textContent = state.me ? personName(state.me) : '';
}
function renderHomeLive() {
  const label = $('home-live-progress-label');
  const bar = $('home-live-progress-bar');
  if (!label || !bar) return;
  const data = liveEligibility ||
    (homeStats && homeStats.followers != null
      ? { followers: homeStats.followers, required: homeStats.required || 1000 }
      : null);
  if (!data) {
    label.textContent = homeLiveChecked
      ? 'Pa ka verifye abòne w yo kounye a.'
      : 'Ap verifye abòne w yo…';
    bar.style.width = '0%';
    return;
  }
  label.textContent = data.followers + ' / ' + data.required +
    ' abòne pou live NEVIATALK';
  bar.style.width = Math.min(100, Math.round(data.followers * 100 / data.required)) + '%';
}
function renderHomeStats() {
  const followers = liveEligibility ? liveEligibility.followers
    : (homeStats ? homeStats.followers : null);
  $('home-followers-count').textContent = followers != null ? followers : 0;
  $('home-following-count').textContent =
    homeStats && homeStats.following != null ? homeStats.following : 0;
  renderHomeLive();
}
async function loadHome() {
  renderHomeProfile();
  renderHomeStats();       // valè ki sere yo anvan, menm san koneksyon
  renderActiveLives();
  if (!state.token || !state.me) return;
  const jobs = [
    api('/profile/' + encodeURIComponent(state.me.phone)).then((d) => {
      const p = d.profile || d;
      saveHomeStats({
        followers: p.followersCount || 0,
        following: p.followingCount || 0,
      });
      if (state.me && 'avatar' in p) {
        state.me.avatar = p.avatar || null;
        store.set('me', state.me);
        renderHomeProfile();
      }
      renderHomeStats();
    }).catch(() => {}), // san koneksyon : kenbe valè ki sere yo
    loadLiveEligibility().then(() => {
      homeLiveChecked = true;
      if (liveEligibility) {
        saveHomeStats({ followers: liveEligibility.followers,
          required: liveEligibility.required });
      }
      renderHomeStats();
    }).catch(() => { homeLiveChecked = true; renderHomeStats(); }),
    loadActiveLives().catch(() => {}),
    loadReviewsSummary().catch(() => {}),
  ];
  await Promise.all(jobs);
}
$('home-profile-card').addEventListener('click', () => openSettings('home'));
$('btn-home-followers').addEventListener('click', () => openMyFollowList('followers', 'home'));
$('btn-home-following').addEventListener('click', () => openMyFollowList('following', 'home'));
$('btn-home-live').addEventListener('click', openLiveScreen);
$('btn-home-status').addEventListener('click', () => switchTab('estati'));
$('btn-home-channels').addEventListener('click', () => {
  showScreen('channels');
  loadChannels().catch((e) => toast(e.message));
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
    renderHomeStats();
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
  renderHomeStats();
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
function liveRow(live) {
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
  return row;
}
function renderActiveLives() {
  // Menm lis la sou ekran Live la ak sou Akèy (2.1.0)
  for (const [listId, emptyId] of [['live-active-list', 'live-active-empty'],
      ['home-live-list', 'home-live-empty']]) {
    const list = $(listId);
    if (!list) continue;
    list.innerHTML = '';
    for (const live of activeLives) list.appendChild(liveRow(live));
    $(emptyId).classList.toggle('hidden', activeLives.length > 0);
  }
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
$('btn-back-live').addEventListener('click', () => switchTab('akey'));
$('btn-refresh-live').addEventListener('click', refreshLiveScreen);
$('menu-live').addEventListener('click', openLiveScreen);
$('btn-open-live-estati').addEventListener('click', openLiveScreen);
$('btn-open-live-settings').addEventListener('click', openLiveScreen);
function handleLiveStarted(msg) {
  const live = msg.live || msg;
  if (isMyPhone(liveHostPhone(live)) || isBlockedPhone(liveHostPhone(live))) return;
  if (!$('screen-live').classList.contains('hidden') ||
      !$('screen-home').classList.contains('hidden')) {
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
  if (!$('screen-live').classList.contains('hidden') ||
      !$('screen-home').classList.contains('hidden')) {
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
    if (wasCurrentPeer || wasProfile) switchTab('chat');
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
$('btn-back-blocked').addEventListener('click', () => openSettings('home'));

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
  if (!s || isSystemStatus(s) || (state.me && s.phone === state.me.phone)) return;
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


/* ============================================================
   2.1.4 : AVI ITILIZATÈ YO (1 a 5 etwal + ti mesaj tèks)
   Ekran an + kat Akèy la + antre Anviwònman an enjekte depi
   app.js sèlman (OTA, san chanjman shell index.html).
   Yon sèl avi pa moun ; sèvè a pa janm voye nimewo telefòn.
   ============================================================ */
let reviewsData = null;      // { average, count, distribution, reviews, myReview }
let reviewsReturnTo = 'home';
let reviewStarsPicked = 0;
function starsText(n) {
  const full = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
}
function injectReviewsUI() {
  if ($('screen-reviews')) return;
  const section = document.createElement('section');
  section.id = 'screen-reviews';
  section.className = 'screen hidden';
  section.innerHTML =
    '<header class="topbar">' +
      '<button id="btn-back-reviews" class="icon-btn" aria-label="Retounen">←</button>' +
      '<div class="topbar-title">⭐ Avi itilizatè yo</div>' +
    '</header>' +
    '<div class="reviews-body">' +
      '<div class="reviews-summary">' +
        '<div id="reviews-average" class="reviews-average">—</div>' +
        '<div id="reviews-stars" class="reviews-stars">☆☆☆☆☆</div>' +
        '<div id="reviews-count" class="settings-note"></div>' +
        '<div id="reviews-distribution" class="reviews-distribution"></div>' +
      '</div>' +
      '<h2 class="reviews-section-title">Bay avi w sou app la</h2>' +
      '<p class="settings-note">Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.</p>' +
      '<div id="review-star-picker" class="review-star-picker" role="radiogroup" aria-label="Chwazi kantite etwal la">' +
        [1,2,3,4,5].map((n) =>
          '<button type="button" class="review-star-btn" data-stars="' + n +
          '" aria-label="' + n + '">☆</button>').join('') +
      '</div>' +
      '<textarea id="review-text" class="review-text-input" maxlength="500" rows="3" ' +
        'placeholder="Ekri avi w la isit la (opsyonèl)…"></textarea>' +
      '<button id="btn-submit-review" class="btn-primary">Voye avi mwen</button>' +
      '<button id="btn-delete-review" class="btn-danger btn-block hidden">Efase avi mwen</button>' +
      '<h2 class="reviews-section-title">⭐ Avi itilizatè yo</h2>' +
      '<p id="reviews-loading" class="settings-note hidden">Ap chaje avi yo…</p>' +
      '<div id="reviews-list"></div>' +
      '<p id="reviews-empty" class="empty-note hidden">Poko gen avi. Se ou ki ka bay premye a !</p>' +
    '</div>';
  document.body.appendChild(section);

  // Kat sou Akèy la (anba Estati/Chèn)
  const homeBody = document.querySelector('.home-body');
  if (homeBody && !$('home-reviews-card')) {
    const card = document.createElement('button');
    card.id = 'home-reviews-card';
    card.className = 'home-reviews-card';
    card.innerHTML =
      '<span class="home-reviews-main">' +
        '<span class="home-reviews-title">⭐ Avi itilizatè yo</span>' +
        '<span id="home-reviews-summary" class="home-profile-sub">Peze pou w wè avi yo epi bay pa w la</span>' +
      '</span><span class="status-entry-arrow">›</span>';
    homeBody.appendChild(card);
    card.addEventListener('click', () => openReviews('home'));
  }
  // Antre nan Anviwònman (anvan seksyon Konsènan an si l la)
  const settingsBody = document.querySelector('.settings-body');
  if (settingsBody && !$('btn-open-reviews-settings')) {
    const wrap = document.createElement('div');
    wrap.innerHTML =
      '<h2>⭐ Avi itilizatè yo</h2>' +
      '<p class="settings-note">Di nou sa w panse de NEVIATALK : chwazi 1 a 5 etwal epi ekri yon ti mesaj.</p>' +
      '<button id="btn-open-reviews-settings" class="btn-secondary btn-block">Bay avi w sou app la</button>';
    const headings = settingsBody.querySelectorAll('h2');
    let before = null;
    for (const h of headings) if (h.textContent.trim() === 'Konsènan') before = h;
    if (before) settingsBody.insertBefore(wrap, before);
    else settingsBody.appendChild(wrap);
    $('btn-open-reviews-settings').addEventListener('click', () => openReviews('settings'));
  }
  $('btn-back-reviews').addEventListener('click', () => {
    if (reviewsReturnTo === 'home') switchTab('akey');
    else showScreen(reviewsReturnTo);
  });
  for (const btn of document.querySelectorAll('.review-star-btn')) {
    btn.addEventListener('click', () => {
      reviewStarsPicked = parseInt(btn.dataset.stars, 10) || 0;
      renderReviewStarPicker();
    });
  }
  $('btn-submit-review').addEventListener('click', submitReview);
  $('btn-delete-review').addEventListener('click', deleteMyReview);
  renderHomeReviewsSummary();
}
function renderReviewStarPicker() {
  for (const btn of document.querySelectorAll('.review-star-btn')) {
    const n = parseInt(btn.dataset.stars, 10) || 0;
    btn.textContent = n <= reviewStarsPicked ? '★' : '☆';
    btn.classList.toggle('picked', n <= reviewStarsPicked);
  }
}
function renderHomeReviewsSummary() {
  const el = $('home-reviews-summary');
  if (!el) return;
  const d = reviewsData || store.get('reviewsSummary', null);
  if (d && d.count > 0) {
    el.textContent = starsText(d.average) + ' ' + Number(d.average).toFixed(1) +
      ' · ' + d.count + trText(' avi');
  } else {
    el.textContent = trText('Peze pou w wè avi yo epi bay pa w la');
  }
}
async function loadReviewsSummary() {
  if (!state.token) return;
  const data = await api('/reviews');
  reviewsData = data;
  store.set('reviewsSummary', { average: data.average, count: data.count });
  renderHomeReviewsSummary();
}
function renderReviews(data) {
  if (!data || !$('screen-reviews')) return;
  reviewsData = data;
  store.set('reviewsSummary', { average: data.average, count: data.count });
  $('reviews-average').textContent = data.count > 0
    ? Number(data.average).toFixed(1) : '—';
  $('reviews-stars').textContent = starsText(data.average);
  $('reviews-count').textContent = trText('Mwayèn avi yo') + ' · ' +
    data.count + trText(' avi');
  const dist = data.distribution || {};
  $('reviews-distribution').innerHTML = [5,4,3,2,1].map((n) => {
    const c = dist[n] || dist[String(n)] || 0;
    const pct = data.count > 0 ? Math.round(c * 100 / data.count) : 0;
    return '<div class="reviews-dist-row"><span>' + n + ' ★</span>' +
      '<span class="reviews-dist-bar"><span style="width:' + pct + '%"></span></span>' +
      '<span>' + c + '</span></div>';
  }).join('');
  const mine = data.myReview || null;
  reviewStarsPicked = mine ? mine.stars : reviewStarsPicked;
  renderReviewStarPicker();
  if (mine && document.activeElement !== $('review-text')) {
    $('review-text').value = mine.text || '';
  }
  $('btn-submit-review').textContent = trText(mine ? 'Modifye avi mwen' : 'Voye avi mwen');
  $('btn-delete-review').classList.toggle('hidden', !mine);
  const list = data.reviews || [];
  $('reviews-empty').classList.toggle('hidden', list.length > 0);
  $('reviews-list').innerHTML = list.map((r) =>
    '<div class="review-row">' +
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(r) + '</span></span>' +
      '<span class="review-main">' +
        '<span class="review-head"><span class="review-name" data-no-i18n>' +
          escapeHtml(personName(r)) + '</span>' +
          (r.mine ? '<span class="review-mine">' + escapeHtml(trText('Avi mwen')) + '</span>' : '') +
        '</span>' +
        '<span class="review-stars">' + starsText(r.stars) + '</span>' +
        (r.text ? '<span class="review-text" data-no-i18n>' + escapeHtml(r.text) + '</span>' : '') +
        '<span class="review-date">' + fmtDateTime(r.updatedAt || r.createdAt) + '</span>' +
      '</span>' +
    '</div>').join('');
  renderHomeReviewsSummary();
}
async function loadReviews() {
  $('reviews-loading').classList.remove('hidden');
  try {
    const data = await api('/reviews');
    renderReviews(data);
  } finally {
    $('reviews-loading').classList.add('hidden');
  }
}
function openReviews(returnTo) {
  reviewsReturnTo = returnTo || visibleScreenName();
  if (reviewsReturnTo === 'reviews') reviewsReturnTo = 'home';
  showScreen('reviews');
  loadReviews().catch((e) => toast(e.message));
}
async function submitReview() {
  if (!reviewStarsPicked) {
    return toast('Chwazi omwen yon etwal anvan w voye avi w la.');
  }
  const btn = $('btn-submit-review');
  btn.disabled = true;
  btn.textContent = trText('Ap voye avi a…');
  try {
    const data = await api('/reviews', {
      method: 'POST',
      body: { stars: reviewStarsPicked, text: $('review-text').value.trim() },
    });
    renderReviews(data);
    toast('Mèsi pou avi w la ! ⭐');
  } catch (e) {
    toast(e.message);
    renderReviews(reviewsData);
  }
  btn.disabled = false;
}
async function deleteMyReview() {
  const btn = $('btn-delete-review');
  btn.disabled = true;
  try {
    const data = await api('/reviews', { method: 'DELETE' });
    reviewStarsPicked = 0;
    $('review-text').value = '';
    renderReviews(data);
    toast('Avi w la efase.');
  } catch (e) { toast(e.message); }
  btn.disabled = false;
}
injectReviewsUI();

/* ============================================================
   2.2.0 : PANÈL ADMIN (👑)
   Ekran an + kat Akèy la + antre Anviwònman an enjekte depi
   app.js sèlman (OTA, san chanjman shell index.html), menm jan
   ak avi yo (2.1.4). Yo parèt SÈLMAN si GET /admin/me di
   isAdmin ; moun ki pa admin pa wè anyen. Sèvè a deside ki
   moun ki admin — kliyan an pa gen okenn nimewo an di.
   Tout done sèvè a pase nan escapeHtml, epi non/nimewo/email/
   apèsi/anons yo make data-no-i18n : yo pa janm tradui.
   ============================================================ */
function updateAdminVisibility() {
  const show = !!isAdminUser && !!state.token;
  const card = $('home-admin-card');
  if (card) card.classList.toggle('hidden', !show);
  const entry = $('admin-settings-entry');
  if (entry) entry.classList.toggle('hidden', !show);
}
async function loadAdminMe() {
  if (!state.token) {
    isAdminUser = false;
    updateAdminVisibility();
    return;
  }
  const token = state.token;
  try {
    const data = await api('/admin/me');
    if (state.token !== token) return; // kont la chanje antretan
    isAdminUser = !!(data && data.isAdmin);
  } catch (e) {
    // Ansyen sèvè san /admin/me (404) oswa erè rezo : pa admin.
    // 401 / kont sispann deja jere pa api() + sessionExpired().
    if (state.token === token) isAdminUser = false;
  }
  updateAdminVisibility();
}
function injectAdminUI() {
  if ($('screen-admin')) return;
  const section = document.createElement('section');
  section.id = 'screen-admin';
  section.className = 'screen hidden';
  section.innerHTML =
    '<header class="topbar">' +
      '<button id="btn-back-admin" class="icon-btn" aria-label="Retounen">←</button>' +
      '<div class="topbar-title">👑 Admin</div>' +
      '<button id="btn-admin-refresh" class="icon-btn admin-refresh-top" ' +
        'aria-label="Rafrechi">🔄</button>' +
    '</header>' +
    '<div class="admin-body">' +
      '<p class="settings-note">Jere NEVIATALK : estatistik, itilizatè, kontni ak anons.</p>' +

      '<div class="admin-section-head">' +
        '<h2 class="reviews-section-title">📊 Estatistik</h2>' +
        '<button type="button" class="btn-secondary admin-refresh-btn" ' +
          'data-admin-refresh="stats">🔄 Rafrechi</button>' +
      '</div>' +
      '<p id="admin-stats-loading" class="settings-note hidden">Ap chaje…</p>' +
      '<div id="admin-stats-grid" class="admin-stats-grid"></div>' +

      '<div class="admin-section-head">' +
        '<h2 class="reviews-section-title">👥 Itilizatè yo</h2>' +
        '<button type="button" class="btn-secondary admin-refresh-btn" ' +
          'data-admin-refresh="users">🔄 Rafrechi</button>' +
      '</div>' +
      '<div class="admin-search-row">' +
        '<input id="admin-users-search" class="admin-search-input" type="search" ' +
          'placeholder="🔍 Chèche non, nimewo oswa email…" autocomplete="off">' +
        '<button id="btn-admin-users-search" type="button" ' +
          'class="btn-secondary">🔍 Chèche</button>' +
      '</div>' +
      '<p id="admin-users-loading" class="settings-note hidden">Ap chaje itilizatè yo…</p>' +
      '<div id="admin-users-list"></div>' +
      '<p id="admin-users-empty" class="empty-note hidden">' +
        'Poko gen itilizatè ki koresponn ak rechèch la.</p>' +

      '<div class="admin-section-head">' +
        '<h2 class="reviews-section-title">🛡️ Moderasyon kontni</h2>' +
        '<button type="button" class="btn-secondary admin-refresh-btn" ' +
          'data-admin-refresh="content">🔄 Rafrechi</button>' +
      '</div>' +
      '<div class="admin-tabs" role="tablist">' +
        '<button type="button" class="admin-tab active" data-admin-tab="status">Estati</button>' +
        '<button type="button" class="admin-tab" data-admin-tab="channel">📢 Chèn</button>' +
        '<button type="button" class="admin-tab" data-admin-tab="review">Avi yo</button>' +
      '</div>' +
      '<p id="admin-content-loading" class="settings-note hidden">Ap chaje kontni an…</p>' +
      '<div id="admin-content-list"></div>' +
      '<p id="admin-content-empty" class="empty-note hidden">Poko gen kontni la a.</p>' +

      '<h2 class="reviews-section-title">📣 Anons ofisyèl</h2>' +
      '<p class="settings-note">Ekri anons la pou tout itilizatè NEVIATALK yo. ' +
        'Li ap parèt nan Estati epi tout moun ap resevwa yon notifikasyon.</p>' +
      '<textarea id="admin-announce-text" class="review-text-input admin-announce-input" ' +
        'maxlength="500" rows="3" placeholder="Ekri anons la isit la…"></textarea>' +
      '<div id="admin-announce-count" class="admin-announce-count">0 / 500</div>' +
      '<button id="btn-admin-announce" class="btn-primary">📣 Voye anons</button>' +
    '</div>';
  document.body.appendChild(section);

  // Kat 👑 Admin sou Akèy la (kache jiskaske /admin/me konfime)
  const homeBody = document.querySelector('.home-body');
  if (homeBody && !$('home-admin-card')) {
    const card = document.createElement('button');
    card.id = 'home-admin-card';
    card.className = 'home-reviews-card home-admin-card hidden';
    card.innerHTML =
      '<span class="home-reviews-main">' +
        '<span class="home-reviews-title">👑 Admin</span>' +
        '<span class="home-profile-sub">Peze pou w jere NEVIATALK la (admin sèlman)</span>' +
      '</span><span class="status-entry-arrow">›</span>';
    homeBody.appendChild(card);
    card.addEventListener('click', () => openAdmin('home'));
  }
  // Antre 👑 Admin nan Anviwònman (kache tou, anvan Konsènan)
  const settingsBody = document.querySelector('.settings-body');
  if (settingsBody && !$('admin-settings-entry')) {
    const wrap = document.createElement('div');
    wrap.id = 'admin-settings-entry';
    wrap.className = 'hidden';
    wrap.innerHTML =
      '<h2>👑 Admin</h2>' +
      '<p class="settings-note">Peze pou w jere NEVIATALK la (admin sèlman)</p>' +
      '<button id="btn-open-admin-settings" class="btn-secondary btn-block">' +
        'Louvri panèl admin lan</button>';
    const headings = settingsBody.querySelectorAll('h2');
    let before = null;
    for (const h of headings) if (h.textContent.trim() === 'Konsènan') before = h;
    if (before) settingsBody.insertBefore(wrap, before);
    else settingsBody.appendChild(wrap);
    $('btn-open-admin-settings').addEventListener('click', () => openAdmin('settings'));
  }

  $('btn-back-admin').addEventListener('click', () => {
    if (adminReturnTo === 'home') switchTab('akey');
    else showScreen(adminReturnTo);
  });
  $('btn-admin-refresh').addEventListener('click', refreshAdminAll);
  for (const btn of section.querySelectorAll('[data-admin-refresh]')) {
    btn.addEventListener('click', () => {
      const what = btn.dataset.adminRefresh;
      if (what === 'stats') loadAdminStats();
      else if (what === 'users') loadAdminUsers();
      else loadAdminContent();
    });
  }
  const searchInput = $('admin-users-search');
  searchInput.addEventListener('input', () => {
    clearTimeout(adminSearchTimer);
    adminSearchTimer = setTimeout(() => {
      adminUsersQuery = searchInput.value.trim();
      loadAdminUsers();
    }, 350);
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    clearTimeout(adminSearchTimer);
    adminUsersQuery = searchInput.value.trim();
    loadAdminUsers();
  });
  $('btn-admin-users-search').addEventListener('click', () => {
    clearTimeout(adminSearchTimer);
    adminUsersQuery = searchInput.value.trim();
    loadAdminUsers();
  });
  for (const btn of section.querySelectorAll('[data-admin-tab]')) {
    btn.addEventListener('click', () => {
      adminContentTab = btn.dataset.adminTab;
      renderAdminTabs();
      loadAdminContent();
    });
  }
  $('admin-announce-text').addEventListener('input', (e) => {
    $('admin-announce-count').textContent = e.target.value.length + ' / 500';
  });
  $('btn-admin-announce').addEventListener('click', sendAdminAnnouncement);
  updateAdminVisibility();
}
function openAdmin(returnTo) {
  if (!isAdminUser) return;
  adminReturnTo = returnTo || visibleScreenName();
  if (adminReturnTo === 'admin') adminReturnTo = 'home';
  showScreen('admin');
  refreshAdminAll();
}
function refreshAdminAll() {
  loadAdminStats();
  loadAdminUsers();
  loadAdminContent();
}
function adminErrorToast(e) {
  // 401 / kont sispann : sessionExpired() deja montre mesaj la
  if (e && e.status !== 401 && !e.suspended) toast(e.message);
}
function adminNumber(value) {
  const n = Number(value);
  return isFinite(n) ? n.toLocaleString() : '—';
}
async function loadAdminStats() {
  const loading = $('admin-stats-loading');
  if (loading) loading.classList.remove('hidden');
  try {
    adminStats = await api('/admin/stats');
    renderAdminStats();
  } catch (e) { adminErrorToast(e); }
  if (loading) loading.classList.add('hidden');
}
function renderAdminStats() {
  const grid = $('admin-stats-grid');
  if (!grid || !adminStats) return;
  const d = adminStats;
  const cards = [
    ['Itilizatè total', adminNumber(d.usersTotal), ''],
    ['An liy kounye a', adminNumber(d.online), ''],
    ['Nouvo jodi a', adminNumber(d.newToday), ''],
    ['Mesaj total', adminNumber(d.messages), ''],
    ['Gwoup yo', adminNumber(d.groups), ''],
    ['Chèn yo', adminNumber(d.channels), ''],
    ['Estati aktif', adminNumber(d.statusesActive), ''],
    ['Live aktif', adminNumber(d.livesActive), ''],
    ['Mwayèn avi yo',
      isFinite(Number(d.reviewsAverage))
        ? Number(d.reviewsAverage).toFixed(1) + ' ★' : '—',
      adminNumber(d.reviewsCount) + trText(' avi')],
    ['Anons aktif', d.announcementActive ? '✅' : '—', ''],
  ];
  grid.innerHTML = cards.map(([label, value, sub]) =>
    '<div class="admin-stat-card">' +
      '<div class="admin-stat-value">' + escapeHtml(value) + '</div>' +
      '<div class="admin-stat-label">' + escapeHtml(trText(label)) + '</div>' +
      (sub ? '<div class="admin-stat-sub">' + escapeHtml(sub) + '</div>' : '') +
    '</div>').join('');
}
/* Foto profil itilizatè a (admin) : URL la pase nan escapeHtml
   anvan l antre nan atribi src la ; sinon inisyal non an. */
function adminAvatarInner(user) {
  const avatar = user && typeof user.avatar === 'string' ? user.avatar : '';
  if (/^(data:image\/|https:\/\/|logo\.png$)/.test(avatar)) {
    return '<img alt="" src="' + escapeHtml(avatar) + '">';
  }
  return escapeHtml(initials(personName(user)));
}
async function loadAdminUsers() {
  const seq = ++adminUsersSeq;
  const loading = $('admin-users-loading');
  if (loading) loading.classList.remove('hidden');
  try {
    const data = await api('/admin/users?q=' +
      encodeURIComponent(adminUsersQuery) + '&limit=50');
    if (seq !== adminUsersSeq) return; // rechèch pi nouvo deja pati
    adminUsers = (data && data.users) || [];
    renderAdminUsers();
  } catch (e) {
    if (seq === adminUsersSeq) adminErrorToast(e);
  }
  if (seq === adminUsersSeq && loading) loading.classList.add('hidden');
}
function renderAdminUsers() {
  const list = $('admin-users-list');
  if (!list) return;
  list.innerHTML = '';
  $('admin-users-empty').classList.toggle('hidden', adminUsers.length > 0);
  for (const user of adminUsers) {
    const mine = !!(state.me && user.phone &&
      String(user.phone) === String(state.me.phone));
    const row = document.createElement('div');
    row.className = 'admin-row';
    const meta = [];
    if (user.createdAt) {
      meta.push(trText('Enskri : ') + fmtDateTime(user.createdAt));
    }
    if (user.lastSeen) {
      meta.push(trText('Dènye aktivite : ') + fmtDateTime(user.lastSeen));
    }
    meta.push(adminNumber(user.followers || 0) + trText(' abòne'));
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' +
        adminAvatarInner(user) + '</span></span>' +
      '<span class="admin-row-main">' +
        '<span class="admin-row-head">' +
          '<span class="admin-row-name admin-user-data" data-no-i18n>' +
            escapeHtml(personName(user)) + '</span>' +
          (user.suspended
            ? '<span class="admin-suspended-badge">' +
              escapeHtml(trText('🚫 Kont sispann')) + '</span>' : '') +
        '</span>' +
        // Nimewo + email : admin sèlman ki wè yo, jan yo ye a
        '<span class="admin-row-sub admin-user-data" data-no-i18n>' +
          escapeHtml([user.phone, user.email].filter(Boolean).join(' · ')) +
        '</span>' +
        '<span class="admin-row-meta">' +
          escapeHtml(meta.join(' · ')) + '</span>' +
      '</span>';
    if (!mine) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = (user.suspended ? 'btn-secondary' : 'btn-danger') +
        ' admin-row-btn';
      btn.textContent = trText(user.suspended
        ? 'Reaktive kont la' : 'Sispann kont la');
      btn.addEventListener('click', () => toggleAdminSuspend(user, btn));
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
}
async function toggleAdminSuspend(user, btn) {
  const suspend = !user.suspended;
  const name = personName(user);
  const question = suspend
    ? trText('Ou sèten ou vle sispann kont ') + name +
      trText(' ? Moun nan p ap ka itilize NEVIATALK jiskaske w reaktive l.')
    : trText('Ou sèten ou vle reaktive kont ') + name +
      trText(' ? Moun nan ap ka itilize NEVIATALK ankò.');
  if (!confirm(question)) return;
  let reason = '';
  if (suspend) {
    const answer = prompt(trText('Rezon sispansyon an (opsyonèl) :'), '');
    if (answer === null) return; // admin lan anile
    reason = answer.trim();
  }
  btn.disabled = true;
  try {
    const body = { suspended: suspend };
    if (reason) body.reason = reason;
    await api('/admin/users/' + encodeURIComponent(user.phone) + '/suspend',
      { method: 'POST', body });
    user.suspended = suspend;
    renderAdminUsers();
    toast(suspend ? 'Kont la sispann ✅' : 'Kont la reaktive ✅');
  } catch (e) {
    adminErrorToast(e);
    btn.disabled = false;
  }
}
function renderAdminTabs() {
  for (const btn of document.querySelectorAll('[data-admin-tab]')) {
    btn.classList.toggle('active', btn.dataset.adminTab === adminContentTab);
  }
}
async function loadAdminContent() {
  const seq = ++adminContentSeq;
  const type = adminContentTab;
  const loading = $('admin-content-loading');
  if (loading) loading.classList.remove('hidden');
  try {
    const data = await api('/admin/content?type=' + encodeURIComponent(type));
    if (seq !== adminContentSeq) return; // onglet la chanje antretan
    adminContentItems = (data && data.items) || [];
    renderAdminContent();
  } catch (e) {
    if (seq === adminContentSeq) adminErrorToast(e);
  }
  if (seq === adminContentSeq && loading) loading.classList.add('hidden');
}
function adminContentTypeLabel(type) {
  if (type === 'channel') return trText('Piblikasyon chèn');
  if (type === 'review') return trText('Avi yo');
  return trText('Estati');
}
function renderAdminContent() {
  const list = $('admin-content-list');
  if (!list) return;
  list.innerHTML = '';
  $('admin-content-empty').classList.toggle(
    'hidden', adminContentItems.length > 0);
  for (const item of adminContentItems) {
    const type = item.type || adminContentTab;
    const preview = typeof item.preview === 'string' ? item.preview.trim() : '';
    const row = document.createElement('div');
    row.className = 'admin-row';
    row.innerHTML =
      '<span class="admin-row-main">' +
        '<span class="admin-row-head">' +
          '<span class="admin-row-name admin-content-data" data-no-i18n>' +
            escapeHtml(personName(item.authorName)) + '</span>' +
          '<span class="admin-content-type">' +
            escapeHtml(adminContentTypeLabel(type)) + '</span>' +
        '</span>' +
        (item.stars != null
          ? '<span class="review-stars">' + starsText(item.stars) + '</span>'
          : '') +
        (preview
          ? '<span class="admin-content-preview admin-content-data" data-no-i18n>' +
            escapeHtml(preview) + '</span>'
          : '<span class="admin-content-preview">' +
            escapeHtml(adminContentTypeLabel(type)) + '</span>') +
        '<span class="admin-row-meta">' +
          escapeHtml(fmtDateTime(item.createdAt)) + '</span>' +
      '</span>';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-danger admin-row-btn';
    btn.textContent = trText('Efase');
    btn.addEventListener('click', () => deleteAdminContent(item, type, btn));
    row.appendChild(btn);
    list.appendChild(row);
  }
}
async function deleteAdminContent(item, type, btn) {
  if (!confirm(trText('Ou sèten ou vle efase kontni sa a ?'))) return;
  const path = type === 'channel'
    ? '/admin/channel-post/' + encodeURIComponent(item.id)
    : type === 'review'
      ? '/admin/review/' + encodeURIComponent(item.phone || item.id)
      : '/admin/status/' + encodeURIComponent(item.id);
  btn.disabled = true;
  try {
    await api(path, { method: 'DELETE' });
    adminContentItems = adminContentItems.filter((x) => x !== item);
    renderAdminContent();
    toast('Kontni a efase ✅');
    loadAdminStats();
    if (type === 'status') loadStatuses().catch(() => {});
  } catch (e) {
    adminErrorToast(e);
    btn.disabled = false;
  }
}
async function sendAdminAnnouncement() {
  const input = $('admin-announce-text');
  const text = input.value.trim();
  if (!text) return toast('Ekri anons la anvan w voye l.');
  if (!confirm(trText(
      'Ou sèten ou vle voye anons sa a bay tout itilizatè yo ?'))) return;
  const btn = $('btn-admin-announce');
  btn.disabled = true;
  btn.textContent = trText('Ap voye anons la…');
  try {
    await api('/admin/announce', { method: 'POST', body: { text } });
    input.value = '';
    $('admin-announce-count').textContent = '0 / 500';
    toast('Anons la voye bay tout moun ✅');
    loadAdminStats();
    loadStatuses().catch(() => {}); // estati anons la parèt tou
  } catch (e) { adminErrorToast(e); }
  btn.disabled = false;
  btn.textContent = trText('📣 Voye anons');
}
injectAdminUI();

/* Lang : aplike lang ki sere a epi tradui ekran yo an dirèk */
initCountrySelectors();
initI18n();

/* ============================================================
   1.9.2 : bouton retour telefòn nan (hardware back)
   Priorite : 1) fèmen fenèt/meni ki louvri ; 2) pandan apèl
   oswa live, retour pa koupe anyen ; 3) retounen nan ekran
   anvan an (menm aksyon ak flèch retour nan app la) ;
   4) sou Akèy (oswa enskripsyon), soti nan app la. Chat, Estati,
   Kontak ak Apèl retounen sou Akèy ; yon fil konvèsasyon retounen
   nan lis Chat la.
   ============================================================ */
function backDecision(ctx) {
  if (ctx.overlay) return 'close-overlay';
  if (ctx.inCall || ctx.incomingCall) return 'ignore';
  if (ctx.screen === 'auth') return ctx.authCodeStep ? 'auth-register' : 'exit';
  const backButtons = {
    'chat': 'btn-back-contacts',
    'group-info': 'btn-back-group-info',
    'channel': 'btn-back-channel',
    'channels': 'btn-back-channels',
    'user-profile': 'btn-back-user-profile',
    'follow-list': 'btn-back-follow-list',
    'settings': 'btn-back-settings',
    'blocked': 'btn-back-blocked',
    'locked': 'btn-back-locked',
    'live': 'btn-back-live',
    'reviews': 'btn-back-reviews',
    'admin': 'btn-back-admin',
  };
  if (backButtons[ctx.screen]) return 'click:' + backButtons[ctx.screen];
  if (['contacts', 'status', 'kontak', 'apel'].includes(ctx.screen)) return 'tab:akey';
  return 'exit'; // home (Akèy) = ekran rasin
}
/* Fenèt/meni ki ka louvri, nan lòd pou fèmen yo (sa ki anlè an premye).
   Valè a = bouton fèmen ki deja egziste a, oswa null pou jis kache l. */
const BACK_OVERLAYS = [
  ['edit-message-overlay', 'btn-close-edit-message'],
  ['pick-multi-overlay', 'btn-close-pick-multi'],
  ['status-privacy-overlay', 'btn-close-status-privacy'],
  ['pin-overlay', 'btn-close-pin'],
  ['ringtone-overlay', 'btn-close-ringtone'],
  ['emoji-panel', 'btn-close-emoji'],
  ['wallpaper-overlay', 'btn-close-wallpaper'],
  ['status-views-overlay', 'btn-close-status-views'],
  ['select-text-overlay', 'btn-close-select-text'],
  ['msg-menu-overlay', 'btn-close-msg-menu'],
  ['forward-overlay', 'btn-close-forward'],
  ['create-channel-overlay', 'btn-close-create-channel'],
  ['add-member-overlay', 'btn-close-add-member'],
  ['create-group-overlay', 'btn-close-create-group'],
  ['status-viewer', 'btn-viewer-close'],
  ['status-video-overlay', 'btn-close-status-video'],
  ['status-photo-overlay', 'btn-close-status-photo'],
  ['status-audio-overlay', 'btn-close-status-audio'],
  ['status-text-overlay', 'btn-close-status-text'],
  ['add-contact-overlay', 'btn-close-add-contact'],
  ['picker-overlay', 'btn-close-picker'],
  ['chat-menu', null],
  ['overflow-menu', null],
];
function currentScreenName() {
  for (const s of ['auth', 'chat', 'group-info', 'channel', 'channels',
      'user-profile', 'follow-list', 'settings', 'blocked', 'locked',
      'live', 'reviews', 'admin', 'status', 'kontak', 'apel', 'contacts', 'home']) {
    const el = $('screen-' + s);
    if (el && !el.classList.contains('hidden')) return s;
  }
  return 'home';
}
function isVisible(id) {
  const el = $(id);
  return !!el && !el.classList.contains('hidden');
}
function handleHardwareBack() {
  const open = BACK_OVERLAYS.find(([id]) => isVisible(id));
  const action = backDecision({
    overlay: !!open,
    inCall: isVisible('call-screen') || isVisible('group-call-screen') ||
      isVisible('live-screen'),
    incomingCall: isVisible('incoming-call') || isVisible('incoming-group-call'),
    screen: currentScreenName(),
    authCodeStep: isVisible('auth-step-code'),
  });
  if (action === 'close-overlay' && open) {
    const [id, closeBtn] = open;
    if (closeBtn && $(closeBtn)) $(closeBtn).click();
    else $(id).classList.add('hidden');
  } else if (action === 'auth-register') {
    $('btn-back-register').click();
  } else if (action.startsWith('click:')) {
    const btn = $(action.slice(6));
    if (btn) btn.click();
  } else if (action === 'tab:akey') {
    switchTab('akey');
  }
  return action; // 'ignore' / 'exit' jere pa moun k ap rele a
}
(function initHardwareBack() {
  const cap = window.Capacitor;
  const appPlugin = cap && cap.Plugins && cap.Plugins.App;
  if (appPlugin && appPlugin.addListener) {
    // Android (Capacitor) : @capacitor/app. Depi gen yon listener,
    // se nou ki deside ; exitApp sèlman sou ekran rasin nan.
    appPlugin.addListener('backButton', () => {
      if (handleHardwareBack() === 'exit') appPlugin.exitApp();
    });
  } else if (window.history && window.history.pushState) {
    // Navigatè (tès web) : menm konpòtman ak bouton retour navigatè a.
    window.history.pushState({ neviatalkBack: true }, '');
    window.addEventListener('popstate', () => {
      if (handleHardwareBack() === 'exit') {
        window.history.back();
      } else {
        window.history.pushState({ neviatalkBack: true }, '');
      }
    });
  }
})();

/* OTA : siyal demaraj reyisi pou loader a (rollback si absan). */
try {
  localStorage.setItem('whatching_ota_boot_ok', APP_VERSION);
  window.__OTA_BOOT_OK__ = APP_VERSION;
} catch (e) {}
