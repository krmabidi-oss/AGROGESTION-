import React, { useState, createContext, useContext } from "react";
import {
LayoutGrid, Sprout, Package, Users, CloudRain,
ChevronLeft, Plus, Droplets, Sun, Wind, Calendar,
CheckCircle2, Circle, TrendingUp, MapPin, Scale, Star,
ClipboardList, X, ChevronRight, Map as MapIcon, Pencil, Check, Undo2,
FileText, Camera, Video, Lock, Globe, UserCircle, Fish, Bird, Layers, ShoppingBag, Phone, Wrench, Warehouse, Boxes
} from "lucide-react";

// Dictionnaire de traductions — Agrogestion
// Langues : fr (français), en (anglais), ln (lingala), sw (swahili),
// kg (kikongo), lu (tshiluba)

const LANGUES = [
{ code: "fr", label: "Français", pays: "RDC / International" },
{ code: "en", label: "English", pays: "International" },
{ code: "ln", label: "Lingala", pays: "RDC" },
{ code: "sw", label: "Kiswahili", pays: "RDC" },
{ code: "kg", label: "Kikongo", pays: "RDC" },
{ code: "lu", label: "Tshiluba", pays: "RDC" },
];

const T = {
// ---------- Navigation & général ----------
app_name: { fr: "AGRO-GESTION", en: "AGRO-GESTION", ln: "AGRO-GESTION", sw: "AGRO-GESTION", kg: "AGRO-GESTION", lu: "AGRO-GESTION" },
nav_accueil: { fr: "Accueil", en: "Home", ln: "Ekomeli", sw: "Nyumbani", kg: "Kunlandi", lu: "Kumbelu" },
nav_parcelles: { fr: "Parcelles", en: "Fields", ln: "Bilanga", sw: "Mashamba", kg: "Bilanga", lu: "Mabala" },
nav_recoltes: { fr: "Récoltes", en: "Harvests", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
nav_rapports: { fr: "Rapports", en: "Reports", ln: "Bakomi", sw: "Ripoti", kg: "Bansangu", lu: "Malapo" },
nav_equipe: { fr: "Équipe", en: "Team", ln: "Ekipi", sw: "Timu", kg: "Kimvuka", lu: "Tshisumbu" },
nav_meteo: { fr: "Météo", en: "Weather", ln: "Miyele", sw: "Hali ya hewa", kg: "Ntangu", lu: "Miyeye" },
retour: { fr: "Retour", en: "Back", ln: "Zonga", sw: "Rudi", kg: "Vutuka", lu: "Pingana" },

// ---------- Accueil ----------
accueil_soustitre: { fr: "4 lots en culture", en: "4 fields in cultivation", ln: "Bilanga 4 ezali na bokoli", sw: "Mashamba 4 yanayolimwa", kg: "Bilanga 4 bina kunsala", lu: "Mabala 4 adi mu kudima" },
stat_surface: { fr: "Surface totale", en: "Total area", ln: "Bonene mobimba", sw: "Eneo lote", kg: "Nsobolo ya nswalu", lu: "Buloba bujima" },
stat_recolte_mois: { fr: "Récolte du mois", en: "This month's harvest", ln: "Bobuki ya sanza", sw: "Mavuno ya mwezi", kg: "Nsâlu ya ngonda", lu: "Nkangala wa ngondo" },
stat_equipe: { fr: "Équipe", en: "Team", ln: "Ekipi", sw: "Timu", kg: "Kimvuka", lu: "Tshisumbu" },
stat_presents: { fr: "présents aujourd'hui", en: "present today", ln: "bazali lelo", sw: "waliopo leo", kg: "bena lelo", lu: "badi lelu" },
stat_pluie: { fr: "Pluie prévue", en: "Rain expected", ln: "Mbula ekoya", sw: "Mvua inayotarajiwa", kg: "Mvula yina", lu: "Mvula udi ulomba" },
demain: { fr: "demain", en: "tomorrow", ln: "lobi", sw: "kesho", kg: "mbazi", lu: "malaba" },
acces_rapide: { fr: "Accès rapide", en: "Quick access", ln: "Bokoti ya mbangu", sw: "Ufikiaji wa haraka", kg: "Nswalu ya nzila", lu: "Bujima bwa lubilu" },
desc_parcelles: { fr: "Suivi cultures", en: "Crop tracking", ln: "Bolandi bilanga", sw: "Ufuatiliaji wa mazao", kg: "Landidila bilanga", lu: "Kulonda bidimu" },
desc_recoltes: { fr: "Quantités & qualité", en: "Quantity & quality", ln: "Motango na bolamu", sw: "Kiasi na ubora", kg: "Ndonga ye bunlongo", lu: "Bungi ne bulengele" },
desc_equipe: { fr: "Présence & tâches", en: "Attendance & tasks", ln: "Bozali na misala", sw: "Uwepo na kazi", kg: "Kuvwanda ye bisalu", lu: "Kuikala ne midimu" },
desc_meteo: { fr: "& irrigation", en: "& irrigation", ln: "na masanga", sw: "na umwagiliaji", kg: "ye masa", lu: "ne mâyi" },
desc_rapports: { fr: "Observations journalières archivées", en: "Archived daily observations", ln: "Bomoni ya mokolo na mokolo ebombami", sw: "Uchunguzi wa kila siku uliohifadhiwa", kg: "Malenda ma lumbu na lumbu mabombua", lu: "Bimoneshi bia dituku ne dituku bilamika" },
activite_recente: { fr: "Activité récente", en: "Recent activity", ln: "Misala ya sika", sw: "Shughuli za hivi karibuni", kg: "Bisalu bia mvimba", lu: "Midimu mipia" },

// ---------- Parcelles ----------
titre_parcelles: { fr: "Parcelles", en: "Fields", ln: "Bilanga", sw: "Mashamba", kg: "Bilanga", lu: "Mabala" },
voir_carte: { fr: "Voir toutes les parcelles sur la carte", en: "View all fields on the map", ln: "Talá bilanga nyonso na karti", sw: "Ona mashamba yote kwenye ramani", kg: "Tala bilanga byawonso mu karti", lu: "Mona mabala onso mu kalata" },
vigueur_lot: { fr: "Vigueur du lot", en: "Field vigor", ln: "Makasi ya elanga", sw: "Nguvu ya shamba", kg: "Ngolo ya lubansa", lu: "Bukole bwa dibala" },
dernier_traitement: { fr: "Dernier traitement", en: "Last treatment", ln: "Bobateli ya nsuka", sw: "Matibabu ya mwisho", kg: "Nlongosolo yansuka", lu: "Bulami bua ndekelu" },
tracer_contour: { fr: "Tracer le contour", en: "Draw boundary", ln: "Koma mondelo", sw: "Chora mpaka", kg: "Sonika lupangu", lu: "Fungula mukalu" },
modifier_contour: { fr: "Modifier le contour", en: "Edit boundary", ln: "Bongisa mondelo", sw: "Hariri mpaka", kg: "Sobisa lupangu", lu: "Alula mukalu" },
ajouter_parcelle: { fr: "Ajouter une parcelle", en: "Add a field", ln: "Bakisa elanga", sw: "Ongeza shamba", kg: "Yika lubansa", lu: "Longeza dibala" },

// ---------- Carte ----------
titre_carte: { fr: "Carte des parcelles", en: "Field map", ln: "Karti ya bilanga", sw: "Ramani ya mashamba", kg: "Karti ya bilanga", lu: "Kalata wa mabala" },

// ---------- Tracé de zone ----------
tracer_titre: { fr: "Tracer", en: "Draw", ln: "Koma", sw: "Chora", kg: "Sonika", lu: "Fungula" },
tracer_instruction: { fr: "Touchez la carte pour poser les points du contour, dans l'ordre du périmètre.", en: "Tap the map to place boundary points, in perimeter order.", ln: "Simbá karti mpo na kotia bapoto ya mondelo, na molongo.", sw: "Gusa ramani kuweka pointi za mpaka, kwa mpangilio.", kg: "Simba karti mu tula bipongo bia lupangu, mu ndonga.", lu: "Kuata kalata bua kuteka bimpungu bia mukalu, mu buendeledi." },
annuler_point: { fr: "Annuler point", en: "Undo point", ln: "Longola poto", sw: "Ondoa pointi", kg: "Katula dipongo", lu: "Katula tshimpungu" },
effacer: { fr: "Effacer", en: "Clear", ln: "Pupola", sw: "Futa", kg: "Vunda", lu: "Bulaya" },
enregistrer_contour: { fr: "Enregistrer le contour", en: "Save boundary", ln: "Bomba mondelo", sw: "Hifadhi mpaka", kg: "Bomba lupangu", lu: "Landa mukalu" },
points_min: { fr: "point(s) minimum", en: "point(s) minimum", ln: "bapoto ya moke", sw: "pointi za chini", kg: "bipongo bia fioti", lu: "bimpungu bikese" },

// ---------- Récoltes ----------
titre_recoltes: { fr: "Récoltes", en: "Harvests", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
ce_mois: { fr: "Ce mois-ci", en: "This month", ln: "Sanza oyo", sw: "Mwezi huu", kg: "Ngonda yayi", lu: "Ngondo eyi" },
releves: { fr: "relevés", en: "entries", ln: "makanisi", sw: "kumbukumbu", kg: "malongi", lu: "malondu" },
qualite_moy: { fr: "Qualité moy.", en: "Avg. quality", ln: "Bolamu ya mibeko", sw: "Ubora wastani", kg: "Bunlongo bwa kati", lu: "Bulengele bua tshin" },
du_volume: { fr: "du volume", en: "of volume", ln: "ya motango", sw: "ya kiasi", kg: "ya ndonga", lu: "bua bungi" },
historique: { fr: "Historique", en: "History", ln: "Makambo ya kala", sw: "Historia", kg: "Malongi ma nzimunina", lu: "Disolo" },
enregistrer_recolte: { fr: "Enregistrer une récolte", en: "Record a harvest", ln: "Koma bobuki", sw: "Rekodi mavuno", kg: "Sonika nsâlu", lu: "Landa nkangala" },

// ---------- Équipe ----------
titre_equipe: { fr: "Équipe", en: "Team", ln: "Ekipi", sw: "Timu", kg: "Kimvuka", lu: "Tshisumbu" },
presents: { fr: "Présents", en: "Present", ln: "Bazali", sw: "Waliopo", kg: "Bena", lu: "Badi" },
aujourdhui: { fr: "aujourd'hui", en: "today", ln: "lelo", sw: "leo", kg: "lelo", lu: "lelu" },
taches_actives: { fr: "Tâches actives", en: "Active tasks", ln: "Misala oyo ezali", sw: "Kazi zinazoendelea", kg: "Bisalu bina", lu: "Midimu mikuata" },
en_cours: { fr: "en cours", en: "in progress", ln: "ezali kosalema", sw: "zinazoendelea", kg: "biena kusalua", lu: "bidi mu kuenza" },
taches_travail: { fr: "Tâches de travail", en: "Work tasks", ln: "Misala ya mosala", sw: "Kazi za kazi", kg: "Bisalu bia kisalu", lu: "Midimu ya mudimu" },
creer_assigner: { fr: "Créer et assigner des tâches", en: "Create and assign tasks", ln: "Kela mpe pesa misala", sw: "Unda na ugawe kazi", kg: "Vanga ye vana bisalu", lu: "Fuka ne kupesha midimu" },
rapports_mission: { fr: "Rapports de mission", en: "Mission reports", ln: "Bakomi ya mosala", sw: "Ripoti za kazi", kg: "Bansangu bia kisalu", lu: "Malapo a mudimu" },
presence: { fr: "Présence", en: "Attendance", ln: "Bozali", sw: "Uwepo", kg: "Kuvwanda", lu: "Kuikala" },
touchez_nom: { fr: "Touchez un nom pour marquer présent / absent", en: "Tap a name to mark present / absent", ln: "Simbá nkombo mpo na kolakisa azali / azali te", sw: "Gusa jina kuweka aliyepo / hayupo", kg: "Simba nkumbu mu songa vwanda / kondwa", lu: "Kuata dîna bua kuleja udi / kayi" },

// ---------- Tâches ----------
titre_taches: { fr: "Tâches", en: "Tasks", ln: "Misala", sw: "Kazi", kg: "Bisalu", lu: "Midimu" },
a_realiser: { fr: "à réaliser", en: "to do", ln: "esengeli kosalema", sw: "za kufanya", kg: "bina kusalua", lu: "bia kuenza" },
terminees: { fr: "Terminées", en: "Completed", ln: "Esili", sw: "Zilizokamilika", kg: "Bimana", lu: "Bijikija" },
cette_semaine: { fr: "cette semaine", en: "this week", ln: "poso oyo", sw: "wiki hii", kg: "lumingu yayi", lu: "lumingu ulu" },
a_faire: { fr: "À faire", en: "To do", ln: "Ya kosala", sw: "Ya kufanya", kg: "Bia kusalua", lu: "Bia kuenza" },
aucune_tache: { fr: "Aucune tâche en attente", en: "No pending tasks", ln: "Mosala moko te ezali kozela", sw: "Hakuna kazi inayosubiri", kg: "Kisalu ve kina vingila", lu: "Kakuena mudimu udi ulama" },
creer_tache: { fr: "Créer une tâche", en: "Create a task", ln: "Kela mosala", sw: "Unda kazi", kg: "Vanga kisalu", lu: "Fuka mudimu" },
nouvelle_tache: { fr: "Nouvelle tâche", en: "New task", ln: "Mosala ya sika", sw: "Kazi mpya", kg: "Kisalu kiampa", lu: "Mudimu mupia" },
description_tache: { fr: "Description de la tâche", en: "Task description", ln: "Molimboli ya mosala", sw: "Maelezo ya kazi", kg: "Nsasilu ya kisalu", lu: "Buendeledi bua mudimu" },
parcelle: { fr: "Parcelle", en: "Field", ln: "Elanga", sw: "Shamba", kg: "Lubansa", lu: "Dibala" },
assigner_a: { fr: "Assigner à", en: "Assign to", ln: "Pesa na", sw: "Gawa kwa", kg: "Vana kwa", lu: "Pesha kudi" },
priorite: { fr: "Priorité", en: "Priority", ln: "Ntina", sw: "Kipaumbele", kg: "Mfunu", lu: "Mudimu wa kumpala" },
basse: { fr: "Basse", en: "Low", ln: "Ya nse", sw: "Chini", kg: "Ntete", lu: "Panshi" },
normale: { fr: "Normale", en: "Normal", ln: "Ya momesano", sw: "Kawaida", kg: "Ya mbote", lu: "Bulelela" },
haute: { fr: "Haute", en: "High", ln: "Ya likolo", sw: "Juu", kg: "Zulu", lu: "Yulu" },
echeance: { fr: "Échéance", en: "Due date", ln: "Mokolo ya nsuka", sw: "Tarehe ya mwisho", kg: "Lumbu kia nsuka", lu: "Dituku dia ndekelu" },
auj: { fr: "Auj.", en: "Today", ln: "Lelo", sw: "Leo", kg: "Lelo", lu: "Lelu" },
cette_sem: { fr: "Cette semaine", en: "This week", ln: "Poso oyo", sw: "Wiki hii", kg: "Lumingu yayi", lu: "Lumingu ulu" },

// ---------- Rapports de mission ----------
titre_rapports: { fr: "Rapports de mission", en: "Mission reports", ln: "Bakomi ya mosala", sw: "Ripoti za kazi", kg: "Bansangu bia kisalu", lu: "Malapo a mudimu" },
archives: { fr: "rapports archivés", en: "archived reports", ln: "bakomi ebombami", sw: "ripoti zilizohifadhiwa", kg: "bansangu mabombua", lu: "malapo alamika" },
soumis: { fr: "soumis", en: "submitted", ln: "etindami", sw: "zilizowasilishwa", kg: "matumina", lu: "atuma" },
nouveau_rapport: { fr: "Nouveau rapport", en: "New report", ln: "Rapport ya sika", sw: "Ripoti mpya", kg: "Sangu kiampa", lu: "Lapo dipia" },
ouvrier: { fr: "Ouvrier", en: "Worker", ln: "Mosali", sw: "Mfanyakazi", kg: "Nsadi", lu: "Mudimuena" },
tache_realisee: { fr: "Tâche réalisée", en: "Task completed", ln: "Mosala esalemi", sw: "Kazi iliyofanyika", kg: "Kisalu kisalua", lu: "Mudimu wenzeka" },
observation: { fr: "Observation", en: "Observation", ln: "Bomoni", sw: "Uchunguzi", kg: "Lenda", lu: "Tshimueneka" },
observation_placeholder: { fr: "Décrivez ce qui a été fait, l'état du terrain, tout point d'attention...", en: "Describe what was done, field condition, any point of attention...", ln: "Lobelá makambo oyo esalemaki, ezaleli ya mabele...", sw: "Eleza kilichofanyika, hali ya shamba, jambo lolote la kuzingatia...", kg: "Sonika mambu masalua, mvimba ya nsi...", lu: "Leja tshimueneka tshia mudimu ne buloba..." },
photos_videos: { fr: "Photos / vidéos", en: "Photos / videos", ln: "Bafoto / bavideo", sw: "Picha / video", kg: "Bifwani / bivideo", lu: "Bifwani / bivideo" },
photo: { fr: "Photo", en: "Photo", ln: "Foto", sw: "Picha", kg: "Kifwani", lu: "Tshifwani" },
video: { fr: "Vidéo", en: "Video", ln: "Video", sw: "Video", kg: "Video", lu: "Video" },
soumettre_archiver: { fr: "Soumettre et archiver", en: "Submit and archive", ln: "Tinda mpe bomba", sw: "Wasilisha na hifadhi", kg: "Tuma ye bomba", lu: "Tuma ne lama" },
archive_note: { fr: "Une fois soumis, le rapport est archivé et ne peut plus être modifié.", en: "Once submitted, the report is archived and can no longer be edited.", ln: "Soki etindami, rapport ebombami mpe ekoki kobongwana lisusu te.", sw: "Baada ya kuwasilishwa, ripoti huhifadhiwa na haiwezi kuhaririwa tena.", kg: "Vava katuma, sangu kena bombua ye ke lenda ve sobua diaka.", lu: "Panyima pa kutuma, lapo udi ulamika ne kaudi mua kuloshibua kabidi." },

// ---------- Météo ----------
titre_meteo: { fr: "Météo & irrigation", en: "Weather & irrigation", ln: "Miyele na masanga", sw: "Hali ya hewa na umwagiliaji", kg: "Ntangu ye masa", lu: "Miyeye ne mâyi" },
maintenant: { fr: "Maintenant", en: "Now", ln: "Sik'oyo", sw: "Sasa", kg: "Buabu", lu: "Bindubindu" },
ensoleille: { fr: "Ensoleillé, léger vent", en: "Sunny, light wind", ln: "Moyi engɛngi, mopɛpɛ ya pete", sw: "Jua, upepo mwepesi", kg: "Ntangu ke ngenga, mpeve ya fioti", lu: "Dîba didi ne, luvula lukese" },
irrigation_par_lot: { fr: "Irrigation par lot", en: "Irrigation by field", ln: "Masanga na elanga", sw: "Umwagiliaji kwa shamba", kg: "Masa mu lubansa", lu: "Mâyi ku dibala" },
pluie_suffisante: { fr: "Pluie suffisante — pas d'irrigation requise", en: "Sufficient rain — no irrigation needed", ln: "Mbula ekoki — masanga esengami te", sw: "Mvua ya kutosha — hakuna umwagiliaji unaohitajika", kg: "Mvula me fwana — masa ve lombua", lu: "Mvula udi ukumbana — kakuena mâyi alombua" },

// ---------- Sélecteur de langue ----------
langue: { fr: "Langue", en: "Language", ln: "Lokota", sw: "Lugha", kg: "Ndinga", lu: "Muakulu" },
choisir_langue: { fr: "Choisir la langue", en: "Choose language", ln: "Pona lokota", sw: "Chagua lugha", kg: "Sola ndinga", lu: "Sungula muakulu" },

// ---------- Abonnement ----------
compte: { fr: "Compte", en: "Account", ln: "Kompite", sw: "Akaunti", kg: "Kibulu", lu: "Kabinga" },
compte_proprietaire: { fr: "Compte propriétaire", en: "Owner account", ln: "Kompite ya nkolo", sw: "Akaunti ya mmiliki", kg: "Kibulu kia mfumu", lu: "Kabinga ka mfumu" },
proprietaire_desc: { fr: "Accès gratuit et permanent pour vous et votre équipe d'ouvriers, sans abonnement.", en: "Free, permanent access for you and your workers, no subscription needed.", ln: "Bokoti ya ofele mpo na yo na ekipi na yo, na bofandi te.", sw: "Ufikiaji wa bure wa kudumu kwako na wafanyakazi wako, bila usajili.", kg: "Nswalu ya fyoti ye ya mvimba mu nge ye bantu na nge, kondwa kikundu.", lu: "Bujima bua bebele ne bua tshiendelele bua yebe ne bantu bebe, kakuena dilamu dilombua." },
activer_proprietaire: { fr: "Activer le statut propriétaire", en: "Activate owner status", ln: "Fungola lolenge ya nkolo", sw: "Washa hadhi ya mmiliki", kg: "Kangula kimvuka kia mfumu", lu: "Fungula mudimu wa mfumu" },
statut_proprietaire_actif: { fr: "Statut propriétaire actif", en: "Owner status active", ln: "Lolenge ya nkolo ezali na makasi", sw: "Hadhi ya mmiliki inaendelea", kg: "Kimvuka kia mfumu kena kiena", lu: "Mudimu wa mfumu udi mu mudimu" },
proprietaire_note: { fr: "Cet accès est réservé à votre usage personnel, en tant que propriétaire de la plantation.", en: "This access is reserved for your personal use as the plantation owner.", ln: "Bokoti oyo ezali kaka mpo na yo, lokola nkolo ya bilanga.", sw: "Ufikiaji huu ni kwa matumizi yako binafsi kama mmiliki wa shamba.", kg: "Nswalu yayi ke ya nge mosi, bonso mfumu ya bilanga.", lu: "Bujima ebu budi bua yebe muine, bu mfumu wa dibala." },
abonnement: { fr: "Abonnement", en: "Subscription", ln: "Bofandi", sw: "Usajili", kg: "Kikundu", lu: "Dilamu" },
essai_gratuit: { fr: "Essai gratuit", en: "Free trial", ln: "Komeka ya ofele", sw: "Jaribio la bure", kg: "Meka ya fyoti", lu: "Diteta dia bebele" },
essai_restant: { fr: "jours restants dans votre essai gratuit", en: "days left in your free trial", ln: "mikolo etikali na komeka ya ofele", sw: "siku zilizobaki katika jaribio lako la bure", kg: "bilumbu bisiala mu meka yaku ya fyoti", lu: "mafuku asalapu mu diteta diebe" },
essai_expire: { fr: "Votre essai gratuit est terminé", en: "Your free trial has ended", ln: "Komeka na yo ya ofele esili", sw: "Jaribio lako la bure limekwisha", kg: "Meka nge ya fyoti mena manisa", lu: "Diteta diebe dia bebele didi dijika" },
abonnez_vous: { fr: "Abonnez-vous pour continuer à utiliser Agrogestion", en: "Subscribe to keep using Agrogestion", ln: "Fanda mpo na kokoba kosalela Agrogestion", sw: "Jisajili ili kuendelea kutumia Agrogestion", kg: "Kota kikundu mu landila kusadila Agrogestion", lu: "Dilamu bua kutungunuka ne kudienza Agrogestion" },
choisir_offre: { fr: "Choisissez votre offre", en: "Choose your plan", ln: "Pona oferi na yo", sw: "Chagua mpango wako", kg: "Sola oferi na nge", lu: "Sungula mudimu webe" },
offre_mensuelle: { fr: "Mensuel", en: "Monthly", ln: "Sanza na sanza", sw: "Kila mwezi", kg: "Ngonda na ngonda", lu: "Ngondo ku ngondo" },
offre_annuelle: { fr: "Annuel", en: "Yearly", ln: "Mbula na mbula", sw: "Kila mwaka", kg: "Mvu na mvu", lu: "Tshidimu ku tshidimu" },
par_mois: { fr: "/ mois", en: "/ month", ln: "/ sanza", sw: "/ mwezi", kg: "/ ngonda", lu: "/ ngondo" },
par_an: { fr: "/ an", en: "/ year", ln: "/ mbula", sw: "/ mwaka", kg: "/ mvu", lu: "/ tshidimu" },
economie: { fr: "Économisez 2 mois", en: "Save 2 months", ln: "Bomba sanza 2", sw: "Okoa miezi 2", kg: "Bomba ngonda zole", lu: "Lama ngondo ibidi" },
recommande: { fr: "Recommandé", en: "Recommended", ln: "Elakisami", sw: "Inapendekezwa", kg: "Vo ke songwa", lu: "Udibudibua" },
sabonner: { fr: "S'abonner", en: "Subscribe", ln: "Kofanda", sw: "Jisajili", kg: "Kota kikundu", lu: "Dilama" },
abonnement_actif: { fr: "Abonnement actif", en: "Active subscription", ln: "Bofandi ezali na makasi", sw: "Usajili unaendelea", kg: "Kikundu kena kiena", lu: "Dilamu didi mu mudimu" },
renouvellement: { fr: "Renouvellement automatique", en: "Auto-renewal", ln: "Bokomisi ya yango moko", sw: "Uhuishaji wa kiotomatiki", kg: "Kuyika na yandi mosi", lu: "Kulongolola nkayanyi" },
gerer_abonnement: { fr: "Gérer l'abonnement", en: "Manage subscription", ln: "Kambisa bofandi", sw: "Simamia usajili", kg: "Yala kikundu", lu: "Kokesha dilamu" },
annuler_abonnement: { fr: "Annuler l'abonnement", en: "Cancel subscription", ln: "Kolongola bofandi", sw: "Ghairi usajili", kg: "Katula kikundu", lu: "Katula dilamu" },
fonctionnalites_incluses: { fr: "Fonctionnalités incluses", en: "Included features", ln: "Makoki ekotami", sw: "Vipengele vilivyojumuishwa", kg: "Bisalu bikotisua", lu: "Bintu bidi mu" },
f_parcelles: { fr: "Suivi illimité des parcelles", en: "Unlimited field tracking", ln: "Bolandi ya bilanga oyo esuki te", sw: "Ufuatiliaji usio na kikomo wa mashamba", kg: "Landidila bilanga ke nsuka ve", lu: "Kulonda mabala kakuena ndekelu" },
f_rapports: { fr: "Rapports de mission archivés", en: "Archived mission reports", ln: "Bakomi ya mosala ebombami", sw: "Ripoti za kazi zilizohifadhiwa", kg: "Bansangu bia kisalu mabombua", lu: "Malapo a mudimu alamika" },
f_equipe: { fr: "Gestion d'équipe illimitée", en: "Unlimited team management", ln: "Bokambi ya ekipi oyo esuki te", sw: "Usimamizi wa timu usio na kikomo", kg: "Yalu ya kimvuka ke nsuka ve", lu: "Kukokesha tshisumbu kakuena ndekelu" },
f_meteo: { fr: "Prévisions météo & irrigation", en: "Weather & irrigation forecasts", ln: "Bosakoli ya miyele na masanga", sw: "Utabiri wa hali ya hewa na umwagiliaji", kg: "Malenda ma ntangu ye masa", lu: "Dileja dia miyeye ne mâyi" },
paiement_securise: { fr: "Paiement sécurisé. Annulable à tout moment.", en: "Secure payment. Cancel anytime.", ln: "Bofuti ebombami. Okoki kolongola ntango nyonso.", sw: "Malipo salama. Ghairi wakati wowote.", kg: "Nfutu me lundua. Lenda katula ntangu yawonso.", lu: "Difuta didi mu buloshi. Udi mua kukatula misangu yonso." },
continuer_gratuit: { fr: "Continuer avec l'essai", en: "Continue with trial", ln: "Kokoba na komeka", sw: "Endelea na jaribio", kg: "Landila meka", lu: "Tungunuka ne diteta" },
simulation_note: { fr: "Simulation — aucun paiement réel ne sera effectué.", en: "Simulation — no real payment will be made.", ln: "Komeka — mbongo ya solo ekofutama te.", sw: "Igizo — hakuna malipo halisi yatakayofanyika.", kg: "Meka — kondwa nfutu ya kieleka.", lu: "Diteta — kakuena difuta dilelela didi mua kuenzeka." },
contenu_verrouille: { fr: "Contenu réservé aux abonnés", en: "Content reserved for subscribers", ln: "Makambo mpo na bafandi kaka", sw: "Maudhui kwa waliojisajili tu", kg: "Mambu mana bantu ya kikundu kaka", lu: "Bintu bia bantu badi ne dilamu penyi" },

// ---------- Filières ----------
filiere: { fr: "Filière", en: "Sector", ln: "Etape", sw: "Sekta", kg: "Nkatu", lu: "Tshitupa" },
choisir_filiere: { fr: "Choisir une filière", en: "Choose a sector", ln: "Pona etape", sw: "Chagua sekta", kg: "Sola nkatu", lu: "Sungula tshitupa" },
f_agriculture: { fr: "Agriculture", en: "Agriculture", ln: "Bilanga", sw: "Kilimo", kg: "Bilanga", lu: "Bulimi" },
f_pisciculture: { fr: "Pisciculture", en: "Fish farming", ln: "Boboti ya mbisi", sw: "Ufugaji wa samaki", kg: "Kubuta bambisi", lu: "Kudima mishipa" },
f_elevage: { fr: "Élevage", en: "Livestock", ln: "Boboti ya banyama", sw: "Ufugaji wa mifugo", kg: "Kubuta bibulu", lu: "Kudima banyama" },
gerer_filieres: { fr: "Gérer mes filières", en: "Manage my sectors", ln: "Kambisa ba etape na ngai", sw: "Simamia sekta zangu", kg: "Yala nkatu zami", lu: "Kokesha bitupa biami" },
filiere_active: { fr: "Filière active", en: "Active sector", ln: "Etape ezali na makasi", sw: "Sekta inayotumika", kg: "Nkatu kena kiena", lu: "Tshitupa tshidi mu mudimu" },
toutes_filieres: { fr: "Toutes les filières", en: "All sectors", ln: "Ba etape nyonso", sw: "Sekta zote", kg: "Nkatu zawonso", lu: "Bitupa bionso" },

// Unités de production (par filière)
unite_agriculture: { fr: "Parcelle", en: "Field", ln: "Elanga", sw: "Shamba", kg: "Lubansa", lu: "Dibala" },
unites_agriculture: { fr: "Parcelles", en: "Fields", ln: "Bilanga", sw: "Mashamba", kg: "Bilanga", lu: "Mabala" },
unite_pisciculture: { fr: "Bassin", en: "Pond", ln: "Etanga", sw: "Bwawa", kg: "Dibaya", lu: "Tshiziba" },
unites_pisciculture: { fr: "Bassins", en: "Ponds", ln: "Batanga", sw: "Mabwawa", kg: "Mabaya", lu: "Biziba" },
unite_elevage: { fr: "Enclos", en: "Pen", ln: "Lopango", sw: "Zizi", kg: "Lupangu", lu: "Tshibalu" },
unites_elevage: { fr: "Enclos", en: "Pens", ln: "Bapango", sw: "Mazizi", kg: "Mapangu", lu: "Bibalu" },

// Sorties de production (par filière)
sortie_agriculture: { fr: "Récolte", en: "Harvest", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
sorties_agriculture: { fr: "Récoltes", en: "Harvests", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
sortie_pisciculture: { fr: "Pêche", en: "Catch", ln: "Boboti", sw: "Uvuvi", kg: "Lokutu", lu: "Dikwata" },
sorties_pisciculture: { fr: "Pêches", en: "Catches", ln: "Boboti", sw: "Uvuvi", kg: "Malokutu", lu: "Makwata" },
sortie_elevage: { fr: "Collecte", en: "Collection", ln: "Bokoli", sw: "Ukusanyaji", kg: "Nsungika", lu: "Dikongolola" },
sorties_elevage: { fr: "Collectes", en: "Collections", ln: "Bokoli", sw: "Ukusanyaji", kg: "Nsungika", lu: "Makongolola" },

desc_agriculture: { fr: "Café et cultures", en: "Coffee and crops", ln: "Kafe na bilanga", sw: "Kahawa na mazao", kg: "Kafe ye bilanga", lu: "Kafe ne bidimu" },
desc_pisciculture: { fr: "Bassins et élevage de poissons", en: "Ponds and fish farming", ln: "Batanga na boboti ya mbisi", sw: "Mabwawa na ufugaji wa samaki", kg: "Mabaya ye kubuta bambisi", lu: "Biziba ne kudima mishipa" },
desc_elevage: { fr: "Volailles et enclos", en: "Poultry and pens", ln: "Bansoso na bapango", sw: "Kuku na mazizi", kg: "Nsusu ye mapangu", lu: "Nzolu ne bibalu" },

// ---------- Pépinière ----------
titre_pepiniere: { fr: "Pépinière", en: "Nursery", ln: "Elanga ya bambuma", sw: "Kitalu", kg: "Lubansa lua mbongo", lu: "Dibala dia mikuna" },
unites_pepiniere: { fr: "Pépinière", en: "Nursery", ln: "Elanga ya bambuma", sw: "Kitalu", kg: "Lubansa lua mbongo", lu: "Dibala dia mikuna" },
desc_pepiniere: { fr: "Semis et germoirs", en: "Seedlings & seedbeds", ln: "Bankona na bisika ya kobima", sw: "Miche na vitalu vya mbegu", kg: "Mbongo ye bibansu bia mbongo", lu: "Bikuna ne bibansu" },
lot_semis: { fr: "Lot de semis", en: "Seedling batch", ln: "Etuluku ya bankona", sw: "Kundi la miche", kg: "Etuku dia mbongo", lu: "Tshisumbu tshia bikuna" },
ajouter_lot_semis: { fr: "Ajouter un lot de semis", en: "Add a seedling batch", ln: "Bakisa etuluku ya bankona", sw: "Ongeza kundi la miche", kg: "Yika etuku dia mbongo", lu: "Longeza tshisumbu tshia bikuna" },
date_semis: { fr: "Date de semis", en: "Sowing date", ln: "Mokolo ya kolona", sw: "Tarehe ya kupanda", kg: "Lumbu kia kuna", lu: "Dituku dia kukuna" },
taux_germination: { fr: "Taux de germination", en: "Germination rate", ln: "Motángo ya kobima", sw: "Kiwango cha kuota", kg: "Ntalu ya kubasika", lu: "Bungi bua kutuma" },
stade_semis: { fr: "Semis", en: "Sown", ln: "Elonami", sw: "Imepandwa", kg: "Kunu", lu: "Kukuna" },
stade_germination: { fr: "Germination", en: "Germinating", ln: "Ezali kobima", sw: "Inaota", kg: "Kena kubasika", lu: "Kutuma" },
stade_repiquage: { fr: "Repiquage", en: "Transplanting", ln: "Bofungoli", sw: "Kupandikiza", kg: "Kusoba", lu: "Kusaka" },
stade_pret: { fr: "Prêt à transplanter", en: "Ready to transplant", ln: "Esili mpo na kolonama", sw: "Tayari kupandikizwa", kg: "Mekala mu soba", lu: "Mudimu mua kusaka" },

// ---------- Phytosanitaire ----------
titre_phyto: { fr: "Phytosanitaire", en: "Crop protection", ln: "Bankisi ya bilanga", sw: "Kemikali za mimea", kg: "Bimeni bia bilanga", lu: "Bilongo bia bidimu" },
desc_phyto: { fr: "Produits, stocks & utilisations", en: "Products, stock & usage", ln: "Bankisi, bibombelo na bosaleli", sw: "Bidhaa, hifadhi na matumizi", kg: "Bimeni, mvindu ye kusadila", lu: "Bilongo, dikuma ne kudienza" },
stock_produits: { fr: "Produits en stock", en: "Products in stock", ln: "Bankisi na bibombelo", sw: "Bidhaa zilizohifadhiwa", kg: "Bimeni mu mvindu", lu: "Bilongo bidi mu dikuma" },
a_racheter: { fr: "À racheter", en: "To restock", ln: "Ya kosomba lisusu", sw: "Za kununua tena", kg: "Ya kusumba diaka", lu: "Bia kusumba kabidi" },
stock_disponible: { fr: "Stock disponible", en: "Available stock", ln: "Ebombami ezali", sw: "Hifadhi iliyopo", kg: "Mvindu ke vwanda", lu: "Dikuma didi" },
seuil_alerte: { fr: "Seuil d'alerte", en: "Alert threshold", ln: "Ndelo ya likebisi", sw: "Kikomo cha tahadhari", kg: "Ndilu ya lukebusu", lu: "Mukalu wa didimuija" },
historique_utilisations: { fr: "Historique des utilisations", en: "Usage history", ln: "Makambo ya bosaleli", sw: "Historia ya matumizi", kg: "Malongi ma kusadila", lu: "Disolo dia kudienza" },
enregistrer_utilisation: { fr: "Enregistrer une utilisation", en: "Record a usage", ln: "Koma bosaleli", sw: "Rekodi matumizi", kg: "Sonika kusadila", lu: "Landa kudienza" },
nouvelle_utilisation: { fr: "Nouvelle utilisation", en: "New usage", ln: "Bosaleli ya sika", sw: "Matumizi mapya", kg: "Kusadila kwampa", lu: "Kudienza kupia" },
produit: { fr: "Produit", en: "Product", ln: "Ekisi", sw: "Bidhaa", kg: "Kimeni", lu: "Bulongo" },
quantite_utilisee: { fr: "Quantité utilisée", en: "Quantity used", ln: "Motángo esalelami", sw: "Kiasi kilichotumika", kg: "Ndonga yisadulua", lu: "Bungi buenzeshibue" },
ajouter_produit: { fr: "Ajouter un produit", en: "Add a product", ln: "Bakisa ekisi", sw: "Ongeza bidhaa", kg: "Yika kimeni", lu: "Longeza bulongo" },
statut_ok: { fr: "Stock suffisant", en: "Sufficient stock", ln: "Ebombami ekoki", sw: "Hifadhi ya kutosha", kg: "Mvindu me fwana", lu: "Dikuma didi dikumbane" },
statut_bas: { fr: "Stock bas", en: "Low stock", ln: "Ebombami ekiti", sw: "Hifadhi ndogo", kg: "Mvindu me tekana", lu: "Dikuma dikese" },
aucun_produit: { fr: "Aucun produit enregistré", en: "No product recorded", ln: "Ekisi moko te ekomami", sw: "Hakuna bidhaa iliyorekodiwa", kg: "Kimeni ve kisonikua", lu: "Kakuena bulongo bulondekele" },
utilise_sur: { fr: "utilisé sur", en: "used on", ln: "esalelami na", sw: "kilichotumika kwenye", kg: "kisadulua mu", lu: "kuenzeshibue ku" },

// ---------- Boutique ----------
titre_boutique: { fr: "Boutique", en: "Marketplace", ln: "Zando", sw: "Duka", kg: "Zandu", lu: "Tshalu" },
desc_boutique: { fr: "Petites annonces entre exploitants", en: "Classifieds between farmers", ln: "Basango ya moto na moto", sw: "Matangazo kati ya wakulima", kg: "Bansangu vata bantu", lu: "Malapo pankatshi pa badimi" },
deposer_annonce: { fr: "Déposer une annonce", en: "Post an ad", ln: "Tia sango", sw: "Weka tangazo", kg: "Tula sangu", lu: "Teka lapo" },
nouvelle_annonce: { fr: "Nouvelle annonce", en: "New ad", ln: "Sango ya sika", sw: "Tangazo jipya", kg: "Sangu kiampa", lu: "Lapo dipia" },
titre_annonce: { fr: "Titre de l'annonce", en: "Ad title", ln: "Motó ya sango", sw: "Kichwa cha tangazo", kg: "Ntu ya sangu", lu: "Mutu wa lapo" },
description_annonce: { fr: "Description", en: "Description", ln: "Molimboli", sw: "Maelezo", kg: "Nsasilu", lu: "Buendeledi" },
prix: { fr: "Prix", en: "Price", ln: "Ntalo", sw: "Bei", kg: "Ntalu", lu: "Mushinga" },
categorie: { fr: "Catégorie", en: "Category", ln: "Lolenge", sw: "Aina", kg: "Mutindu", lu: "Mushindu" },
cat_outils: { fr: "Outils & matériel", en: "Tools & equipment", ln: "Bisáleli", sw: "Vifaa na zana", kg: "Bisadilu", lu: "Bikanku ne bilongo" },
cat_animaux: { fr: "Animaux", en: "Animals", ln: "Banyama", sw: "Wanyama", kg: "Bibulu", lu: "Banyama" },
cat_recoltes: { fr: "Produits agricoles", en: "Farm produce", ln: "Biloko ya bilanga", sw: "Mazao ya shamba", kg: "Bima bia bilanga", lu: "Bintu bia bulimi" },
cat_vehicules: { fr: "Véhicules & transport", en: "Vehicles & transport", ln: "Milóto na komema", sw: "Magari na usafiri", kg: "Makalu ye ntwadulu", lu: "Makalu ne bukumbaji" },
cat_autre: { fr: "Autre", en: "Other", ln: "Mosusu", sw: "Nyingine", kg: "Yankaka", lu: "Bikuabo" },
vos_coordonnees: { fr: "Vos coordonnées", en: "Your contact details", ln: "Bansango na yo", sw: "Maelezo yako ya mawasiliano", kg: "Malongi na nge", lu: "Malu ebe" },
nom_vendeur: { fr: "Votre nom", en: "Your name", ln: "Nkombo na yo", sw: "Jina lako", kg: "Nkumbu na nge", lu: "Dîna diebe" },
telephone: { fr: "Téléphone", en: "Phone", ln: "Telefone", sw: "Simu", kg: "Telefone", lu: "Telefone" },
ville: { fr: "Ville / Localité", en: "City / Location", ln: "Engumba", sw: "Mji / Eneo", kg: "Mbanza", lu: "Tshimenga" },
publier_annonce: { fr: "Publier l'annonce", en: "Post the ad", ln: "Bimisa sango", sw: "Chapisha tangazo", kg: "Basisa sangu", lu: "Tuma lapo" },
toutes_categories: { fr: "Toutes catégories", en: "All categories", ln: "Balolenge nyonso", sw: "Aina zote", kg: "Mitindu miawonso", lu: "Mishindu yonso" },
aucune_annonce: { fr: "Aucune annonce pour le moment", en: "No ads yet", ln: "Sango moko te sik'oyo", sw: "Hakuna tangazo bado", kg: "Sangu ve buabu", lu: "Kakuena lapo bindubindu" },
contacter: { fr: "Contacter le vendeur", en: "Contact seller", ln: "Bengana moteki", sw: "Wasiliana na muuzaji", kg: "Solula na nsumbisi", lu: "Kuata muena kupana" },
publie_par: { fr: "Publié par", en: "Posted by", ln: "Ebimisami na", sw: "Imechapishwa na", kg: "Basisua na", lu: "Watumua kudi" },
boutique_note: { fr: "Marché public entre exploitants. Agrogestion n'intervient pas dans les transactions.", en: "Public marketplace between farmers. Agrogestion is not involved in transactions.", ln: "Zando ya bato nyonso. Agrogestion esangani te na mombongo.", sw: "Soko la umma kati ya wakulima. Agrogestion haihusiki katika miamala.", kg: "Zandu ya bantu bawonso. Agrogestion ke kotisa ve mu mikinu.", lu: "Tshalu tshia bantu bonso. Agrogestion kena mu bikuatshika to." },
photos_annonce: { fr: "Photos de l'article", en: "Item photos", ln: "Bafoto ya eloko", sw: "Picha za bidhaa", kg: "Bifwani bia kima", lu: "Bifwani bia tshintu" },
ajouter_photo: { fr: "Ajouter une photo", en: "Add a photo", ln: "Bakisa foto", sw: "Ongeza picha", kg: "Yika kifwani", lu: "Longeza tshifwani" },

// ---------- Inventaire ----------
titre_inventaire: { fr: "Inventaire", en: "Inventory", ln: "Bibombelo", sw: "Hesabu ya mali", kg: "Mvindu", lu: "Bintu bilamikwa" },
desc_inventaire: { fr: "Matériel, produits & stocks", en: "Equipment, products & stock", ln: "Bisáleli, bankisi na bibombelo", sw: "Vifaa, bidhaa na hifadhi", kg: "Bisadilu, bimeni ye mvindu", lu: "Bilongo, bulongo ne dikuma" },
onglet_materiel: { fr: "Matériel", en: "Equipment", ln: "Bisáleli", sw: "Vifaa", kg: "Bisadilu", lu: "Bilongo" },
onglet_phyto: { fr: "Produits", en: "Products", ln: "Bankisi", sw: "Bidhaa", kg: "Bimeni", lu: "Bulongo" },
onglet_stocks: { fr: "Stocks", en: "Stock", ln: "Bibombelo", sw: "Hifadhi", kg: "Mvindu", lu: "Dikuma" },
ajouter_materiel: { fr: "Ajouter un matériel", en: "Add equipment", ln: "Bakisa esáleli", sw: "Ongeza kifaa", kg: "Yika kisadilu", lu: "Longeza tshilongo" },
ajouter_stock: { fr: "Ajouter un stock", en: "Add a stock", ln: "Bakisa ebombelo", sw: "Ongeza hifadhi", kg: "Yika mvindu", lu: "Longeza dikuma" },
nom_materiel: { fr: "Nom du matériel", en: "Equipment name", ln: "Nkombo ya esáleli", sw: "Jina la kifaa", kg: "Nkumbu ya kisadilu", lu: "Dîna dia tshilongo" },
etat: { fr: "État", en: "Condition", ln: "Ezaleli", sw: "Hali", kg: "Kiese", lu: "Ntualu" },
etat_bon: { fr: "Bon état", en: "Good condition", ln: "Ezali malamu", sw: "Hali nzuri", kg: "Kiese ya mbote", lu: "Ntualu mulenga" },
etat_moyen: { fr: "État moyen", en: "Fair condition", ln: "Ezali kati na kati", sw: "Hali ya kati", kg: "Kiese ya kati", lu: "Ntualu wa munkatshi" },
etat_mauvais: { fr: "À réparer", en: "Needs repair", ln: "Esengeli kobongisa", sw: "Inahitaji ukarabati", kg: "Fwete beluka", lu: "Bua kulongolola" },
quantite: { fr: "Quantité", en: "Quantity", ln: "Motángo", sw: "Idadi", kg: "Ndonga", lu: "Bungi" },
emplacement: { fr: "Emplacement", en: "Location", ln: "Esika", sw: "Mahali", kg: "Fulu", lu: "Muaba" },
nom_stock: { fr: "Nom du stock", en: "Stock name", ln: "Nkombo ya ebombelo", sw: "Jina la hifadhi", kg: "Nkumbu ya mvindu", lu: "Dîna dia dikuma" },
destine_vente: { fr: "Destiné à la vente", en: "For sale", ln: "Mpo na koteka", sw: "Kwa mauzo", kg: "Ya kuteka", lu: "Bua kupana" },
aucun_materiel: { fr: "Aucun matériel enregistré", en: "No equipment recorded", ln: "Esáleli moko te ekomami", sw: "Hakuna kifaa kilichorekodiwa", kg: "Kisadilu ve kisonikua", lu: "Kakuena tshilongo tshilondekele" },
aucun_stock: { fr: "Aucun stock enregistré", en: "No stock recorded", ln: "Ebombelo moko te ekomami", sw: "Hakuna hifadhi iliyorekodiwa", kg: "Mvindu ve misonikua", lu: "Kakuena dikuma dilondekele" },

// ---------- Filières ----------
filieres: { fr: "Filières", en: "Sectors", ln: "Mabongisi", sw: "Sekta", kg: "Mavwandu", lu: "Bipeta" },
filiere_agriculture: { fr: "Agriculture", en: "Agriculture", ln: "Bilanga", sw: "Kilimo", kg: "Bilanga", lu: "Bulimi" },
filiere_pisciculture: { fr: "Pisciculture", en: "Fish farming", ln: "Boboti ya mbisi", sw: "Ufugaji wa samaki", kg: "Vwandisa mbisi", lu: "Kudima mishipa" },
filiere_elevage: { fr: "Élevage", en: "Livestock", ln: "Bobateli ya banyama", sw: "Ufugaji", kg: "Vwandisa bulu", lu: "Kudima nyama" },
changer_filiere: { fr: "Changer de filière", en: "Switch sector", ln: "Bongola bongisi", sw: "Badilisha sekta", kg: "Sobisa vwandu", lu: "Alula tshipeta" },

// Unité de production (dynamique selon filière)
unite_parcelle: { fr: "Parcelle", en: "Field", ln: "Elanga", sw: "Shamba", kg: "Lubansa", lu: "Dibala" },
unite_bassin: { fr: "Bassin", en: "Pond", ln: "Etima", sw: "Bwawa", kg: "Dizanga", lu: "Tshiziba" },
unite_enclos: { fr: "Enclos", en: "Pen", ln: "Lopango", sw: "Zizi", kg: "Lupangu", lu: "Lupangu" },
unites_parcelles: { fr: "Parcelles", en: "Fields", ln: "Bilanga", sw: "Mashamba", kg: "Bilanga", lu: "Mabala" },
unites_bassins: { fr: "Bassins", en: "Ponds", ln: "Batima", sw: "Mabwawa", kg: "Mazanga", lu: "Biziba" },
unites_enclos: { fr: "Enclos", en: "Pens", ln: "Bapango", sw: "Mazizi", kg: "Bipangu", lu: "Bipangu" },

// Variété / espèce (dynamique)
variete_cafe: { fr: "Variété", en: "Variety", ln: "Lolenge", sw: "Aina", kg: "Mutindu", lu: "Mushindu" },
variete_poisson: { fr: "Espèce", en: "Species", ln: "Lolenge ya mbisi", sw: "Aina ya samaki", kg: "Mutindu wa mbisi", lu: "Mushindu wa mishipa" },
variete_volaille: { fr: "Race", en: "Breed", ln: "Lolenge ya ndeke", sw: "Aina ya kuku", kg: "Mutindu wa nsusu", lu: "Mushindu wa nzolo" },

// Sortie / production (dynamique)
sortie_recolte: { fr: "Récolte", en: "Harvest", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
sortie_peche: { fr: "Pêche", en: "Catch", ln: "Boboti", sw: "Uvuvi", kg: "Lobi", lu: "Lowa" },
sortie_production: { fr: "Production", en: "Production", ln: "Bobimisi", sw: "Uzalishaji", kg: "Nsâlu", lu: "Nkangala" },
sorties_recoltes: { fr: "Récoltes", en: "Harvests", ln: "Bobuki", sw: "Mavuno", kg: "Nsâlu", lu: "Nkangala" },
sorties_peches: { fr: "Pêches", en: "Catches", ln: "Boboti", sw: "Uvuvi", kg: "Lobi", lu: "Lowa" },
sorties_productions: { fr: "Productions", en: "Productions", ln: "Bobimisi", sw: "Uzalishaji", kg: "Nsâlu", lu: "Nkangala" },

// Stades (dynamique)
stade_floraison: { fr: "Floraison", en: "Flowering", ln: "Bofungwami", sw: "Kuchanua", kg: "Kuvanga", lu: "Kuvua" },
stade_maturation: { fr: "Maturation", en: "Ripening", ln: "Bokoli", sw: "Kukomaa", kg: "Kuyela", lu: "Kuvua bujima" },
stade_alevinage: { fr: "Alevinage", en: "Fry stage", ln: "Bana ya mbisi", sw: "Hatua ya vifaranga", kg: "Bana ba mbisi", lu: "Tshikondo tshia bana" },
stade_grossissement: { fr: "Grossissement", en: "Growing stage", ln: "Bokoli monene", sw: "Ukuaji", kg: "Kuyela nene", lu: "Kukola" },
stade_ponte: { fr: "Ponte", en: "Laying", ln: "Botiki maki", sw: "Utagaji", kg: "Kutula maki", lu: "Kutuma mabeji" },
stade_croissance: { fr: "Croissance", en: "Growth", ln: "Bokoli", sw: "Ukuaji", kg: "Kuyela", lu: "Kukola" },
detectee_auto: { fr: "Détectée automatiquement", en: "Auto-detected", ln: "Emonani yango moko", sw: "Imegunduliwa kiotomatiki", kg: "Monikinwa na yandi mosi", lu: "Wanyika nkayanyi" },
};

function tr(key, lang) {
const entry = T[key];
if (!entry) return key;
return entry[lang] || entry.fr || key;
}

// Détection de la langue du navigateur -> code interne
function detectLangue() {
if (typeof navigator === "undefined") return "fr";
const nav = (navigator.language || "fr").toLowerCase();
if (nav.startsWith("fr")) return "fr";
if (nav.startsWith("en")) return "en";
if (nav.startsWith("sw")) return
