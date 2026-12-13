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
if (nav.startsWith("sw")) return "sw";
if (nav.startsWith("ln")) return "ln";
if (nav.startsWith("kg")) return "kg";
if (nav.startsWith("lu")) return "lu";
// RDC (CD) par défaut si détectable via locale régionale -> français
if (nav.includes("-cd")) return "fr";
// Repli international : anglais si latin, sinon français
return "en";
}

const LangContext = createContext({ lang: "fr", setLang: () => {}, t: (k) => k });
function useLang() { return useContext(LangContext); }

/* ---------------------------------------------
PALETTE — épurée, agri-tech
bg #FAFAF7 (blanc cassé)
ink #24261F (gris ardoise / texte)
forest #1F4A3D (vert forêt — accent principal)
sage #8FBC94 (vert tendre — statuts positifs)
saffron #E8A33D (safran — alertes / priorité, usage rare)
line #E7E5DD (bordures)
---------------------------------------------- */

const PARCELLES = [
{ id: "01", nom: "Lot Nord", variete: "Arabica Bourbon", surface: "2.4 ha", stade: "Floraison", sante: 92, traitement: "Il y a 6 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Lot Ravine", variete: "Arabica Typica", surface: "1.8 ha", stade: "Maturation", sante: 78, traitement: "Il y a 2 jours",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
{ id: "03", nom: "Lot Colline", variete: "Arabica Caturra", surface: "3.1 ha", stade: "Récolte", sante: 85, traitement: "Il y a 14 jours",
zone: [[60,150],[130,140],[150,190],[100,230],[45,205]] },
{ id: "04", nom: "Lot Rivière", variete: "Arabica Bourbon", surface: "1.5 ha", stade: "Végétatif", sante: 96, traitement: "Il y a 3 jours",
zone: [[160,160],[220,155],[230,200],[185,215]] },
];

const RECOLTES = [
{ date: "18 août", lot: "Lot Colline", qte: "340 kg", qualite: "AA", note: 4 },
{ date: "12 août", lot: "Lot Colline", qte: "280 kg", qualite: "AA", note: 5 },
{ date: "05 août", lot: "Lot Ravine", qte: "195 kg", qualite: "AB", note: 3 },
{ date: "29 juil.", lot: "Lot Nord", qte: "410 kg", qualite: "AA", note: 4 },
];

const PEPINIERE = [
{ id: "P1", nom: "Germoir A", variete: "Arabica Bourbon", surface: "800 plants", stade: "Germination", sante: 88, traitement: "Il y a 4 jours",
zone: [[50,40],[100,35],[105,75],[55,80]] },
{ id: "P2", nom: "Germoir B", variete: "Arabica Caturra", surface: "1200 plants", stade: "Repiquage", sante: 91, traitement: "Il y a 2 jours",
zone: [[130,45],[190,40],[195,85],[135,90]] },
{ id: "P3", nom: "Germoir C", variete: "Arabica Typica", surface: "600 plants", stade: "Prêt à transplanter", sante: 95, traitement: "Il y a 7 jours",
zone: [[50,110],[110,105],[115,150],[55,155]] },
];

const PHYTOSANITAIRE = [
{ id: "PH1", nom: "Fongicide cuivre", unite: "L", stock: 8, seuil: 5 },
{ id: "PH2", nom: "Engrais NPK 17-17-17", unite: "kg", stock: 45, seuil: 20 },
{ id: "PH3", nom: "Insecticide bio (huile de neem)", unite: "L", stock: 2, seuil: 4 },
{ id: "PH4", nom: "Herbicide sélectif", unite: "L", stock: 1, seuil: 3 },
{ id: "PH5", nom: "Chaux agricole", unite: "kg", stock: 60, seuil: 25 },
];

const UTILISATIONS_PHYTO = [
{ date: "24 août", produit: "Fongicide cuivre", qte: "1.5 L", lot: "Lot Ravine" },
{ date: "22 août", produit: "Engrais NPK 17-17-17", qte: "8 kg", lot: "Lot Nord" },
{ date: "19 août", produit: "Insecticide bio (huile de neem)", qte: "0.8 L", lot: "Lot Colline" },
{ date: "15 août", produit: "Herbicide sélectif", qte: "2 L", lot: "Lot Rivière" },
];

const ANNONCES_INIT = [
{ id: 1, titre: "Motoculteur diesel 12CV", prix: "450$", categorie: "cat_outils", description: "Bon état, révisé récemment. Vendu avec charrue.", vendeur: "Jean-Pierre M.", telephone: "+243 970 000 000", ville: "Bukavu", date: "26 août", photos: [{ id: "a1" }, { id: "a2" }] },
{ id: 2, titre: "50 plants de caféier Bourbon", prix: "30$", categorie: "cat_recoltes", description: "Plants sains de 8 mois, prêts à transplanter.", vendeur: "Alphonsine K.", telephone: "+243 810 000 000", ville: "Uvira", date: "25 août", photos: [{ id: "b1" }] },
{ id: 3, titre: "Camionnette pick-up 4x4", prix: "6500$", categorie: "cat_vehicules", description: "Année 2015, bon état général, idéale transport agricole.", vendeur: "Didier N.", telephone: "+243 990 000 000", ville: "Goma", date: "23 août", photos: [{ id: "c1" }, { id: "c2" }, { id: "c3" }] },
{ id: 4, titre: "Lot de 20 poules pondeuses", prix: "180$", categorie: "cat_animaux", description: "Poules en bonne santé, en pleine ponte.", vendeur: "Chantal M.", telephone: "+243 850 000 000", ville: "Bukavu", date: "20 août", photos: [] },
];

const MATERIEL_AGRICULTURE = [
{ id: "M1", nom: "Motoculteur diesel", etat: "etat_bon", quantite: 1, emplacement: "Hangar principal" },
{ id: "M2", nom: "Pulvérisateur à dos", etat: "etat_bon", quantite: 4, emplacement: "Hangar principal" },
{ id: "M3", nom: "Brouette", etat: "etat_moyen", quantite: 6, emplacement: "Lot Nord" },
{ id: "M4", nom: "Sécateurs", etat: "etat_mauvais", quantite: 3, emplacement: "Hangar principal" },
];
const MATERIEL_PISCICULTURE = [];
const MATERIEL_ELEVAGE = [];

const STOCKS_AGRICULTURE = [
{ id: "S1", nom: "Café parche séché", quantite: "620 kg", vente: true, emplacement: "Entrepôt central" },
{ id: "S2", nom: "Sacs de jute vides", quantite: "85 unités", vente: false, emplacement: "Hangar principal" },
{ id: "S3", nom: "Café vert trié (export)", quantite: "310 kg", vente: true, emplacement: "Entrepôt central" },
];
const STOCKS_PISCICULTURE = [];
const STOCKS_ELEVAGE = [];

const BASSINS = [
{ id: "01", nom: "Bassin A", variete: "Tilapia", surface: "800 m²", stade: "Grossissement", sante: 88, traitement: "Il y a 4 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Bassin B", variete: "Silure", surface: "600 m²", stade: "Alevinage", sante: 95, traitement: "Il y a 1 jour",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
{ id: "03", nom: "Bassin C", variete: "Tilapia", surface: "950 m²", stade: "Grossissement", sante: 80, traitement: "Il y a 9 jours",
zone: [[60,150],[130,140],[150,190],[100,230],[45,205]] },
];

const PECHES = [
{ date: "20 août", lot: "Bassin A", qte: "85 kg", qualite: "Extra", note: 5 },
{ date: "14 août", lot: "Bassin C", qte: "62 kg", qualite: "Standard", note: 3 },
{ date: "07 août", lot: "Bassin A", qte: "78 kg", qualite: "Extra", note: 4 },
];

const ENCLOS = [
{ id: "01", nom: "Enclos 1", variete: "Poule pondeuse", surface: "120 têtes", stade: "Ponte", sante: 91, traitement: "Il y a 3 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Enclos 2", variete: "Poulet de chair", surface: "200 têtes", stade: "Croissance", sante: 87, traitement: "Il y a 5 jours",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
];

const PRODUCTIONS = [
{ date: "22 août", lot: "Enclos 1", qte: "108 œufs", qualite: "Cal. A", note: 4 },
{ date: "15 août", lot: "Enclos 1", qte: "112 œufs", qualite: "Cal. A", note: 5 },
{ date: "10 août", lot: "Enclos 2", qte: "45 têtes", qualite: "2.1 kg moy.", note: 4 },
];

// Configuration centrale des filières : icône, données, clés de traduction
const FILIERES_CONFIG = {
agriculture: {
icon: Sprout,
unites: PARCELLES,
sorties: RECOLTES,
pepiniere: PEPINIERE,
phyto: PHYTOSANITAIRE,
utilisationsPhyto: UTILISATIONS_PHYTO,
materiel: MATERIEL_AGRICULTURE,
stocks: STOCKS_AGRICULTURE,
labelKey: "filiere_agriculture",
descKey: "desc_agriculture",
uniteKey: "unite_parcelle",
unitesKey: "unites_parcelles",
varieteKey: "variete_cafe",
sortieKey: "sortie_recolte",
sortiesKey: "sorties_recoltes",
},
pisciculture: {
icon: Fish,
unites: BASSINS,
sorties: PECHES,
pepiniere: [], // Alevinage — à venir
phyto: [], // Traitements d'eau — à venir
utilisationsPhyto: [],
materiel: MATERIEL_PISCICULTURE,
stocks: STOCKS_PISCICULTURE,
labelKey: "filiere_pisciculture",
descKey: "desc_pisciculture",
uniteKey: "unite_bassin",
unitesKey: "unites_bassins",
varieteKey: "variete_poisson",
sortieKey: "sortie_peche",
sortiesKey: "sorties_peches",
},
elevage: {
icon: Bird,
unites: ENCLOS,
sorties: PRODUCTIONS,
pepiniere: [], // Couvoir — à venir
phyto: [], // Vaccins/vermifuges — à venir
utilisationsPhyto: [],
materiel: MATERIEL_ELEVAGE,
stocks: STOCKS_ELEVAGE,
labelKey: "filiere_elevage",
descKey: "desc_elevage",
uniteKey: "unite_enclos",
unitesKey: "unites_enclos",
varieteKey: "variete_volaille",
sortieKey: "sortie_production",
sortiesKey: "sorties_productions",
},
};

const FiliereContext = createContext({ filiere: "agriculture", setFiliere: () => {}, config: FILIERES_CONFIG.agriculture });
function useFiliere() { return useContext(FiliereContext); }

const EMPLOYES = [
{ nom: "Rasoa H.", role: "Chef de culture", present: true, tache: "Supervision récolte — Lot Colline" },
{ nom: "Nomena R.", role: "Cueilleur", present: true, tache: "Récolte Lot Colline" },
{ nom: "Fetra A.", role: "Cueilleur", present: true, tache: "Récolte Lot Colline" },
{ nom: "Voahangy L.", role: "Irrigation", present: false, tache: "Congé" },
{ nom: "Tiana M.", role: "Cueilleur", present: true, tache: "Taille Lot Nord" },
];

const OUVRIERS = ["Rasoa H.", "Nomena R.", "Fetra A.", "Voahangy L.", "Tiana M."];

const RAPPORTS_INIT = [
{
id: 1, date: "25 août 2026", heure: "16:42", auteur: "Nomena R.",
lot: "Lot Colline", tache: "Récolte cerises mûres",
observation: "Récolte terminée sur la moitié est. Cerises bien mûres, peu de grains verts. Sol encore humide après la pluie de la nuit.",
medias: [{ type: "photo" }, { type: "photo" }],
},
{
id: 2, date: "24 août 2026", heure: "17:15", auteur: "Tiana M.",
lot: "Lot Nord", tache: "Taille des arbustes",
observation: "Taille effectuée sur 40 pieds. Quelques branches montrent des signes de rouille orangée — à surveiller.",
medias: [{ type: "photo" }],
},
{
id: 3, date: "24 août 2026", heure: "11:20", auteur: "Voahangy L.",
lot: "Lot Ravine", tache: "Contrôle irrigation",
observation: "Système d'irrigation fonctionnel. Pression correcte sur toutes les lignes.",
medias: [],
},
];

const TACHES_INIT = [
{ id: 1, titre: "Récolte cerises mûres", lot: "Lot Colline", assigne: "Nomena R.", priorite: "Haute", echeance: "Auj.", fait: false },
{ id: 2, titre: "Taille des arbustes", lot: "Lot Nord", assigne: "Tiana M.", priorite: "Normale", echeance: "Auj.", fait: false },
{ id: 3, titre: "Contrôle irrigation", lot: "Lot Ravine", assigne: "Voahangy L.", priorite: "Normale", echeance: "Demain", fait: false },
{ id: 4, titre: "Désherbage allées", lot: "Lot Rivière", assigne: "Fetra A.", priorite: "Basse", echeance: "27 août", fait: true },
];

const METEO_JOURS = [
{ jour: "Auj.", icone: Sun, temp: "27°", pluie: "5%" },
{ jour: "Mer", icone: CloudRain, temp: "24°", pluie: "70%" },
{ jour: "Jeu", icone: CloudRain, temp: "23°", pluie: "85%" },
{ jour: "Ven", icone: Sun, temp: "26°", pluie: "10%" },
{ jour: "Sam", icone: Wind, temp: "25°", pluie: "20%" },
];

function TopBar({ title, onBack }) {
return (
<div className="flex items-center gap-3 px-5 pt-6 pb-4">
{onBack ? (
<button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full active:bg-black/5">
<ChevronLeft size={22} color="#24261F" />
</button>
) : (
<div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
<span className="text-[13px] font-bold" style={{ color: "#FAFAF7", fontFamily: "'Fraunces', serif" }}>A</span>
</div>
)}
<h1
className="text-[20px] tracking-tight"
style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}
>
{title}
</h1>
</div>
);
}

function StatCard({ label, value, sub, accent }) {
return (
<div className="rounded-2xl p-4 flex-1" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<p className="text-[11px] uppercase tracking-wider" style={{ color: "#1F4A3D", fontWeight: 600, letterSpacing: "0.06em" }}>{label}</p>
<p className="text-[26px] mt-1" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}>{value}</p>
{sub && <p className="text-[12px] mt-0.5" style={{ color: accent || "#1F4A3D" }}>{sub}</p>}
</div>
);
}

function SanteBar({ value }) {
const color = value > 85 ? "#1F4A3D" : value > 70 ? "#E8A33D" : "#C24A3D";
return (
<div className="w-full h-1.5 rounded-full mt-2" style={{ background: "#EDE4D3" }}>
<div className="h-1.5 rounded-full" style={{ width: `${value}%`, background: color }} />
</div>
);
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ nav, statut }) {
const { t } = useLang();
const { config } = useFiliere();
return (
<div className="pb-24">
<div className="flex items-center justify-between px-5 pt-6 pb-4">
<div className="flex items-center gap-3">
<div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
<span className="text-[13px] font-bold" style={{ color: "#FAFAF7", fontFamily: "'Fraunces', serif" }}>A</span>
</div>
<h1 className="text-[20px] tracking-tight" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}>
{t("app_name")}
</h1>
</div>
<div className="flex items-center gap-2">
<LangueButton />
<button onClick={() => nav("abonnement")} className="p-1.5 rounded-full active:bg-black/5">
<UserCircle size={22} color="#24261F" />
</button>
</div>
</div>
<div className="px-5">
{statut && !statut.actif && (
<button
onClick={() => nav("abonnement")}
className="w-full rounded-2xl p-3 mb-4 flex items-center gap-2.5"
style={{ background: "#FBEEDD" }}
>
<Lock size={14} color="#B8792A" className="shrink-0" />
<span className="text-[12px] flex-1 text-left" style={{ color: "#B8792A", fontWeight: 600 }}>
{statut.joursRestants} {t("essai_restant")}
</span>
<ChevronRight size={14} color="#B8792A" />
</button>
)}
<p className="text-[13px] mb-4" style={{ color: "#1F4A3D" }}>{t("accueil_soustitre")}</p>

<FiliereSelector />

<div className="flex gap-3 mb-3">
<StatCard label={t("stat_surface")} value="8.8 ha" sub={`${config.unites.length} ${t(config.unitesKey).toLowerCase()}`} />
<StatCard label={t("stat_recolte_mois")} value="1225 kg" sub="+18%" />
</div>
<div className="flex gap-3 mb-6">
<StatCard label={t("stat_equipe")} value="4/5" sub={t("stat_presents")} />
<StatCard label={t("stat_pluie")} value="70%" sub={t("demain")} accent="#1F4A3D" />
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("acces_rapide")}
</p>
<div className="grid grid-cols-2 gap-3">
{[
{ key: "parcelles", label: t(config.unitesKey), icon: config.icon, desc: t(config.descKey || "desc_parcelles") },
...(config.pepiniere && config.pepiniere.length > 0
? [{ key: "pepiniere", label: t("titre_pepiniere"), icon: Sprout, desc: t("desc_pepiniere") }]
: []),
...(config.phyto && config.phyto.length > 0
? [{ key: "phyto", label: t("titre_phyto"), icon: ClipboardList, desc: t("desc_phyto") }]
: []),
{ key: "recoltes", label: t(config.sortiesKey), icon: Package, desc: t("desc_recoltes") },
{ key: "employes", label: t("nav_equipe"), icon: Users, desc: t("desc_equipe") },
{ key: "meteo", label: t("nav_meteo"), icon: CloudRain, desc: t("desc_meteo") },
{ key: "boutique", label: t("titre_boutique"), icon: ShoppingBag, desc: t("desc_boutique") },
{ key: "inventaire", label: t("titre_inventaire"), icon: Boxes, desc: t("desc_inventaire") },
].map((m) => (
<button
key={m.key}
onClick={() => nav(m.key)}
className="rounded-2xl p-4 text-left active:scale-[0.98] transition-transform"
style={{ background: "#24261F" }}
>
<m.icon size={20} color="#E8A33D" />
<p className="mt-3 text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{m.label}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#8C8C82" }}>{m.desc}</p>
</button>
))}
</div>

<button
onClick={() => nav("rapports")}
className="w-full rounded-2xl p-4 mt-3 flex items-center gap-3 text-left active:scale-[0.99] transition-transform"
style={{ background: "#24261F" }}
>
<FileText size={20} color="#E8A33D" />
<div>
<p className="text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{t("rapports_mission")}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#8C8C82" }}>{t("desc_rapports")}</p>
</div>
</button>

<p className="text-[13px] uppercase tracking-wider mt-6 mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("activite_recente")}
</p>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[
{ txt: "Récolte enregistrée — Lot Colline, 340 kg", time: "07:40" },
{ txt: "Traitement phytosanitaire — Lot Ravine", time: "Hier 16:10" },
{ txt: "Nomena R. a pointé — Lot Colline", time: "06:05" },
].map((a, i) => (
<div key={i} className="px-4 py-3 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<p className="text-[13px]" style={{ color: "#24261F" }}>{a.txt}</p>
<p className="text-[11px] shrink-0 ml-3" style={{ color: "#8C8C82" }}>{a.time}</p>
</div>
))}
</div>
</div>
</div>
);
}

/* ---------------- PARCELLES ---------------- */
function Parcelles({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [parcelles, setParcelles] = useState(config.unites);
const [drawingFor, setDrawingFor] = useState(null);

const saveZone = (id, points) => {
setParcelles(parcelles.map((p) => p.id === id ? { ...p, zone: points } : p));
setDrawingFor(null);
};

const p = parcelles.find((x) => x.id === drawingFor);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t(config.unitesKey)} onBack={() => nav("dashboard")} />
<div className="px-5">
<button
onClick={() => nav("carte")}
className="w-full rounded-2xl p-3.5 mb-4 flex items-center justify-between"
style={{ background: "#1F4A3D" }}
>
<div className="flex items-center gap-2.5">
<MapIcon size={18} color="#FAFAF7" />
<span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("voir_carte")}</span>
</div>
<ChevronRight size={16} color="#B9D3C4" />
</button>

{parcelles.map((pc) => (
<div key={pc.id} className="rounded-2xl p-4 mb-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<div className="flex items-start justify-between">
<div className="flex items-center gap-3">
<div
className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 14 }}>{pc.id}</span>
</div>
<div>
<p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
<p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
</div>
</div>
<span
className="text-[11px] px-2.5 py-1 rounded-full shrink-0"
style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}
>
{pc.stade}
</span>
</div>

<div className="flex items-center justify-between mt-3 text-[12px]" style={{ color: "#5C5C54" }}>
<span className="flex items-center gap-1"><MapPin size={12} /> {pc.surface}</span>
<span>{t("dernier_traitement")} : {pc.traitement}</span>
</div>

<div className="flex items-center justify-between mt-2">
<p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("vigueur_lot")}</p>
<p className="text-[11px] font-semibold" style={{ color: "#24261F" }}>{pc.sante}%</p>
</div>
<SanteBar value={pc.sante} />

<button
onClick={() => setDrawingFor(pc.id)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-1.5"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<Pencil size={13} color="#1F4A3D" />
<span className="text-[12px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
{pc.zone ? t("modifier_contour") : t("tracer_contour")}
</span>
</button>
</div>
))}

<button
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
style={{ background: "#24261F" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
{t("ajouter_parcelle").replace(t("unite_parcelle").toLowerCase(), t(config.uniteKey).toLowerCase())}
</span>
</button>
</div>

{p && (
<ZoneDrawer
parcelle={p}
onClose={() => setDrawingFor(null)}
onSave={(points) => saveZone(p.id, points)}
/>
)}
</div>
);
}

/* ---------------- PÉPINIÈRE ---------------- */
function Pepiniere({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [lots, setLots] = useState(config.pepiniere);
const [drawingFor, setDrawingFor] = useState(null);

const saveZone = (id, points) => {
setLots(lots.map((l) => l.id === id ? { ...l, zone: points } : l));
setDrawingFor(null);
};

const p = lots.find((x) => x.id === drawingFor);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_pepiniere")} onBack={() => nav("dashboard")} />
<div className="px-5">
{lots.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_tache")}</p>
)}
{lots.map((pc) => (
<div key={pc.id} className="rounded-2xl p-4 mb-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<div className="flex items-start justify-between">
<div className="flex items-center gap-3">
<div
className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 14 }}>{pc.id}</span>
</div>
<div>
<p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
<p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
</div>
</div>
<span
className="text-[11px] px-2.5 py-1 rounded-full shrink-0"
style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}
>
{pc.stade}
</span>
</div>

<div className="flex items-center justify-between mt-3 text-[12px]" style={{ color: "#5C5C54" }}>
<span className="flex items-center gap-1"><Sprout size={12} /> {pc.surface}</span>
<span>{t("dernier_traitement")} : {pc.traitement}</span>
</div>

<div className="flex items-center justify-between mt-2">
<p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("vigueur_lot")}</p>
<p className="text-[11px] font-semibold" style={{ color: "#24261F" }}>{pc.sante}%</p>
</div>
<SanteBar value={pc.sante} />

<button
onClick={() => setDrawingFor(pc.id)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-1.5"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<Pencil size={13} color="#1F4A3D" />
<span className="text-[12px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
{pc.zone ? t("modifier_contour") : t("tracer_contour")}
</span>
</button>
</div>
))}

<button
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
style={{ background: "#24261F" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_lot_semis")}</span>
</button>
</div>

{p && (
<ZoneDrawer
parcelle={p}
onClose={() => setDrawingFor(null)}
onSave={(points) => saveZone(p.id, points)}
/>
)}
</div>
);
}

/* ---------------- PHYTOSANITAIRE ---------------- */
function UtilisationForm({ produits, onClose, onSave }) {
const { t } = useLang();
const { config } = useFiliere();
const [produit, setProduit] = useState(produits[0]?.nom || "");
const [qte, setQte] = useState("");
const [lot, setLot] = useState(config.unites[0]?.nom || "");

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

const submit = () => {
if (!qte.trim()) return;
const now = new Date();
onSave({
produit, qte: qte.trim(), lot,
date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
});
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("nouvelle_utilisation")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("produit")}</label>
<select value={produit} onChange={(e) => setProduit(e.target.value)} style={inputStyle}>
{produits.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
</select>

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite_utilisee")}</label>
<input
value={qte}
onChange={(e) => setQte(e.target.value)}
placeholder="ex. 1.5 L"
style={inputStyle}
autoFocus
/>
</div>
<div>
<label style={fieldLabel}>{t(config.uniteKey)}</label>
<select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
{config.unites.map((u) => <option key={u.id} value={u.nom}>{u.nom}</option>)}
</select>
</div>
</div>

<button
onClick={submit}
disabled={!qte.trim()}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: qte.trim() ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
</button>
</div>
</div>
);
}

function Phytosanitaire({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [produits, setProduits] = useState(config.phyto);
const [historique, setHistorique] = useState(config.utilisationsPhyto);
const [showForm, setShowForm] = useState(false);

const enregistrer = (u) => {
setHistorique([u, ...historique]);
setProduits(produits.map((p) => {
if (p.nom !== u.produit) return p;
const valeur = parseFloat(u.qte.replace(",", "."));
if (isNaN(valeur)) return p;
return { ...p, stock: Math.max(0, +(p.stock - valeur).toFixed(2)) };
}));
setShowForm(false);
};

const aRacheter = produits.filter((p) => p.stock <= p.seuil);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_phyto")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("stock_produits")} value={produits.length} />
<StatCard label={t("a_racheter")} value={aRacheter.length} sub={aRacheter.length > 0 ? t("statut_bas") : t("statut_ok")} accent={aRacheter.length > 0 ? "#B8792A" : "#1F4A3D"} />
</div>

{aRacheter.length > 0 && (
<div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
<p className="text-[12px]" style={{ color: "#B8792A", fontWeight: 600 }}>{t("a_racheter")}</p>
<p className="text-[13px] mt-1" style={{ color: "#B8792A" }}>
{aRacheter.map((p) => p.nom).join(" · ")}
</p>
</div>
)}

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("stock_produits")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{produits.length === 0 && (
<p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{produits.map((p, i) => {
const bas = p.stock <= p.seuil;
return (
<div key={p.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
<span
className="text-[11px] px-2 py-0.5 rounded-full shrink-0"
style={{ background: bas ? "#FBEEDD" : "#EAF2EA", color: bas ? "#B8792A" : "#1F4A3D", fontWeight: 600 }}
>
{bas ? t("statut_bas") : t("statut_ok")}
</span>
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("stock_disponible")} : {p.stock} {p.unite}</span>
<span>{t("seuil_alerte")} : {p.seuil} {p.unite}</span>
</div>
</div>
);
})}
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("historique_utilisations")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{historique.length === 0 && (
<p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{historique.map((h, i) => (
<div key={i} className="px-4 py-3 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div>
<p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{h.produit}</p>
<p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>{h.date} · {t("utilise_sur")} {h.lot}</p>
</div>
<span className="text-[13px] shrink-0 ml-3" style={{ color: "#1F4A3D", fontWeight: 600 }}>{h.qte}</span>
</div>
))}
</div>

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
</button>
</div>

{showForm && <UtilisationForm produits={produits} onClose={() => setShowForm(false)} onSave={enregistrer} />}
</div>
);
}

/* ---------------- BOUTIQUE ---------------- */
const CATEGORIES_BOUTIQUE = ["cat_outils", "cat_animaux", "cat_recoltes", "cat_vehicules", "cat_autre"];

function AnnonceForm({ onClose, onSave }) {
const { t } = useLang();
const [titre, setTitre] = useState("");
const [prix, setPrix] = useState("");
const [categorie, setCategorie] = useState(CATEGORIES_BOUTIQUE[0]);
const [description, setDescription] = useState("");
const [vendeur, setVendeur] = useState("");
const [telephone, setTelephone] = useState("");
const [ville, setVille] = useState("");
const [photos, setPhotos] = useState([]);

const ajouterPhoto = () => setPhotos([...photos, { id: Date.now() + Math.random() }]);
const retirerPhoto = (i) => setPhotos(photos.filter((_, idx) => idx !== i));

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

const valide = titre.trim() && prix.trim() && vendeur.trim() && telephone.trim();

const submit = () => {
if (!valide) return;
const now = new Date();
onSave({
id: Date.now(), titre: titre.trim(), prix: prix.trim(), categorie,
description: description.trim(), vendeur: vendeur.trim(), telephone: telephone.trim(),
ville: ville.trim(), date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
photos,
});
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "90%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("nouvelle_annonce")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("photos_annonce")}</label>
<div className="flex flex-wrap gap-2 mt-2 mb-1">
{photos.map((ph, i) => (
<div key={ph.id} className="relative w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: "#EAF2EA", border: "1px solid #E7E5DD" }}>
<Camera size={20} color="#1F4A3D" />
<button
onClick={() => retirerPhoto(i)}
className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
style={{ background: "#24261F" }}
>
<X size={11} color="#FAFAF7" />
</button>
</div>
))}
<button
onClick={ajouterPhoto}
className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1"
style={{ border: "1.5px dashed #C9C9BE" }}
>
<Camera size={18} color="#5C5C54" />
<span style={{ fontSize: 9, color: "#5C5C54" }}>{t("photo")}</span>
</button>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("titre_annonce")}</label>
<input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Motoculteur diesel 12CV" style={inputStyle} />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("prix")}</label>
<input value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="ex. 450$" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("categorie")}</label>
<select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={inputStyle}>
{CATEGORIES_BOUTIQUE.map((c) => <option key={c} value={c}>{t(c)}</option>)}
</select>
</div>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("description_annonce")}</label>
<textarea
value={description}
onChange={(e) => setDescription(e.target.value)}
placeholder="État, détails, raison de la vente..."
rows={3}
style={{ ...inputStyle, resize: "none" }}
/>

<p className="text-[11px] uppercase tracking-wider mt-4 mb-1" style={{ color: "#8C8C82", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("vos_coordonnees")}
</p>
<label style={fieldLabel}>{t("nom_vendeur")}</label>
<input value={vendeur} onChange={(e) => setVendeur(e.target.value)} placeholder="ex. Jean-Pierre M." style={inputStyle} />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("telephone")}</label>
<input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+243 ..." style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("ville")}</label>
<input value={ville} onChange={(e) => setVille(e.target.value)} placeholder="ex. Bukavu" style={inputStyle} />
</div>
</div>

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("publier_annonce")}</span>
</button>
<p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>{t("boutique_note")}</p>
</div>
</div>
);
}

function Boutique({ nav }) {
const { t } = useLang();
const [annonces, setAnnonces] = useState(ANNONCES_INIT);
const [filtre, setFiltre] = useState(null);
const [showForm, setShowForm] = useState(false);
const [expanded, setExpanded] = useState(null);

const publier = (a) => { setAnnonces([a, ...annonces]); setShowForm(false); };
const filtrees = filtre ? annonces.filter((a) => a.categorie === filtre) : annonces;

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_boutique")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-2 mb-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
<button
onClick={() => setFiltre(null)}
className="px-3 py-1.5 rounded-full shrink-0"
style={{ background: !filtre ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<span className="text-[12px]" style={{ color: !filtre ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t("toutes_categories")}</span>
</button>
{CATEGORIES_BOUTIQUE.map((c) => (
<button
key={c}
onClick={() => setFiltre(c)}
className="px-3 py-1.5 rounded-full shrink-0"
style={{ background: filtre === c ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<span className="text-[12px]" style={{ color: filtre === c ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t(c)}</span>
</button>
))}
</div>

{filtrees.length === 0 && (
<p className="px-4 py-10 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_annonce")}</p>
)}

<div className="flex flex-col gap-3 mb-5">
{filtrees.map((a) => {
const open = expanded === a.id;
const hasPhotos = a.photos && a.photos.length > 0;
return (
<div key={a.id} className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<button onClick={() => setExpanded(open ? null : a.id)} className="w-full p-4 text-left">
<div className="flex items-start gap-3">
{hasPhotos && (
<div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#EAF2EA" }}>
<Camera size={20} color="#1F4A3D" />
</div>
)}
<div className="flex-1 min-w-0 flex items-start justify-between gap-3">
<div className="flex-1 min-w-0">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{a.titre}</p>
<p className="text-[11px] mt-1" style={{ color: "#8C8C82" }}>{t(a.categorie)} · {a.ville || "—"} · {a.date}</p>
</div>
<span style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 700, color: "#1F4A3D" }}>{a.prix}</span>
</div>
</div>
{open && a.description && (
<p className="text-[13px] mt-3 leading-relaxed" style={{ color: "#3D3D3A" }}>{a.description}</p>
)}
{open && hasPhotos && (
<div className="flex gap-2 mt-3 flex-wrap">
{a.photos.map((ph, pi) => (
<div key={ph.id || pi} className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ background: "#EAF2EA" }}>
<Camera size={18} color="#1F4A3D" />
</div>
))}
</div>
)}
</button>
{open && (
<div className="px-4 pb-4">
<div className="rounded-xl p-3 flex items-center justify-between" style={{ background: "#FAFAF7" }}>
<div>
<p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("publie_par")}</p>
<p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{a.vendeur}</p>
</div>
<div className="flex items-center gap-1.5">
<Phone size={13} color="#1F4A3D" />
<span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{a.telephone}</span>
</div>
</div>
</div>
)}
</div>
);
})}
</div>

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("deposer_annonce")}</span>
</button>
<p className="text-[11px] text-center mt-3" style={{ color: "#C9C9BE" }}>{t("boutique_note")}</p>
</div>

{showForm && <AnnonceForm onClose={() => setShowForm(false)} onSave={publier} />}
</div>
);
}

/* ---------------- INVENTAIRE ---------------- */
function MaterielForm({ onClose, onSave }) {
const { t } = useLang();
const [nom, setNom] = useState("");
const [etat, setEtat] = useState("etat_bon");
const [quantite, setQuantite] = useState("");
const [emplacement, setEmplacement] = useState("");

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};
const valide = nom.trim() && quantite.trim();

const submit = () => {
if (!valide) return;
onSave({ id: Date.now(), nom: nom.trim(), etat, quantite: parseInt(quantite) || 1, emplacement: emplacement.trim() });
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("ajouter_materiel")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("nom_materiel")}</label>
<input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Pulvérisateur à dos" style={inputStyle} autoFocus />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite")}</label>
<input value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="1" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("etat")}</label>
<select value={etat} onChange={(e) => setEtat(e.target.value)} style={inputStyle}>
<option value="etat_bon">{t("etat_bon")}</option>
<option value="etat_moyen">{t("etat_moyen")}</option>
<option value="etat_mauvais">{t("etat_mauvais")}</option>
</select>
</div>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("emplacement")}</label>
<input value={emplacement} onChange={(e) => setEmplacement(e.target.value)} placeholder="ex. Hangar principal" style={inputStyle} />

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_materiel")}</span>
</button>
</div>
</div>
);
}

function StockForm({ onClose, onSave }) {
const { t } = useLang();
const [nom, setNom] = useState("");
const [quantite, setQuantite] = useState("");
const [emplacement, setEmplacement] = useState("");
const [vente, setVente] = useState(false);

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};
const valide = nom.trim() && quantite.trim();

const submit = () => {
if (!valide) return;
onSave({ id: Date.now(), nom: nom.trim(), quantite: quantite.trim(), emplacement: emplacement.trim(), vente });
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("ajouter_stock")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("nom_stock")}</label>
<input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Café parche séché" style={inputStyle} autoFocus />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite")}</label>
<input value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="ex. 620 kg" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("emplacement")}</label>
<input value={emplacement} onChange={(e) => setEmplacement(e.target.value)} placeholder="ex. Entrepôt" style={inputStyle} />
</div>
</div>

<button
onClick={() => setVente(!vente)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-2"
style={{ background: vente ? "#EAF2EA" : "#FAFAF7", border: "1px solid #E7E5DD" }}
>
{vente ? <CheckCircle2 size={16} color="#1F4A3D" /> : <Circle size={16} color="#C9C9BE" />}
<span className="text-[13px]" style={{ color: vente ? "#1F4A3D" : "#5C5C54", fontWeight: 600 }}>{t("destine_vente")}</span>
</button>

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_stock")}</span>
</button>
</div>
</div>
);
}

function Inventaire({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [onglet, setOnglet] = useState("materiel");
const [materiel, setMateriel] = useState(config.materiel);
const [stocks, setStocks] = useState(config.stocks);
const [produitsPhyto] = useState(config.phyto);
const [showFormMateriel, setShowFormMateriel] = useState(false);
const [showFormStock, setShowFormStock] = useState(false);

const etatStyle = (e) =>
e === "etat_bon" ? { background: "#EAF2EA", color: "#1F4A3D" } :
e === "etat_moyen" ? { background: "#FBEEDD", color: "#B8792A" } :
{ background: "#FBE4E1", color: "#C24A3D" };

const onglets = [
{ key: "materiel", label: t("onglet_materiel"), icon: Wrench },
{ key: "phyto", label: t("onglet_phyto"), icon: ClipboardList },
{ key: "stocks", label: t("onglet_stocks"), icon: Warehouse },
];

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_inventaire")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-2 mb-5">
{onglets.map((o) => (
<button
key={o.key}
onClick={() => setOnglet(o.key)}
className="flex-1 rounded-xl py-2.5 flex items-center justify-center gap-1.5"
style={{ background: onglet === o.key ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<o.icon size={14} color={onglet === o.key ? "#FAFAF7" : "#5C5C54"} />
<span className="text-[12px]" style={{ color: onglet === o.key ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{o.label}</span>
</button>
))}
</div>

{onglet === "materiel" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{materiel.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_materiel")}</p>
)}
{materiel.map((m, i) => (
<div key={m.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{m.nom}</p>
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ ...etatStyle(m.etat), fontWeight: 600 }}>
{t(m.etat)}
</span>
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("quantite")} : {m.quantite}</span>
<span>{m.emplacement}</span>
</div>
</div>
))}
</div>
<button
onClick={() => setShowFormMateriel(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_materiel")}</span>
</button>
</>
)}

{onglet === "phyto" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{produitsPhyto.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{produitsPhyto.map((p, i) => {
const bas = p.stock <= p.seuil;
return (
<div key={p.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: bas ? "#FBEEDD" : "#EAF2EA", color: bas ? "#B8792A" : "#1F4A3D", fontWeight: 600 }}>
{bas ? t("statut_bas") : t("statut_ok")}
</span>
</div>
<p className="text-[12px] mt-1.5" style={{ color: "#5C5C54" }}>{t("stock_disponible")} : {p.stock} {p.unite}</p>
</div>
);
})}
</div>
<button
onClick={() => nav("phyto")}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<ChevronRight size={16} color="#1F4A3D" />
<span className="text-[14px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{t("titre_phyto")}</span>
</button>
</>
)}

{onglet === "stocks" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{stocks.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_stock")}</p>
)}
{stocks.map((s, i) => (
<div key={s.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{s.nom}</p>
{s.vente && (
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}>
{t("destine_vente")}
</span>
)}
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("quantite")} : {s.quantite}</span>
<span>{s.emplacement}</span>
</div>
</div>
))}
</div>
<button
onClick={() => setShowFormStock(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_stock")}</span>
</button>
</>
)}
</div>

{showFormMateriel && (
<MaterielForm
onClose={() => setShowFormMateriel(false)}
onSave={(m) => { setMateriel([m, ...materiel]); setShowFormMateriel(false); }}
/>
)}
{showFormStock && (
<StockForm
onClose={() => setShowFormStock(false)}
onSave={(s) => { setStocks([s, ...stocks]); setShowFormStock(false); }}
/>
)}
</div>
);
}

/* ---------------- RECOLTES ---------------- */
function Recoltes({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
return (
<div className="pb-24">
<TopBar title={t(config.sortiesKey)} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("ce_mois")} value={`${config.sorties.length} ${t("releves")}`} sub={t(config.unitesKey)} />
<StatCard label={t("qualite_moy")} value={config.sorties[0]?.qualite || "—"} sub={t("du_volume")} />
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("historique")}
</p>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{config.sorties.map((r, i) => (
<div
key={i}
className="px-4 py-3.5 flex items-center justify-between"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}
>
<div>
<p className="text-[14px]" style={{ color: "#24261F", fontWeight



J'ai répondu à votre question
Merci, j'ai bien reçu le code de ton prototype AGRO-GESTION. C'est un excellent point de départ : l'app est déjà bien structurée (React), multilingue (français, anglais, lingala, swahili, kikongo, tshiluba), avec des filières agriculture/pisciculture/élevage, la gestion d'équipe, la météo, la boutique d'annonces, l'inventaire et l'abonnement.

Deux petites remarques avant de continuer :

Le code est arrivé tronqué : il s'arrête au milieu du composant "Récoltes" (Recoltes). J'ai la moitié environ, mais il me manque la suite (récoltes, équipe, tâches, rapports, météo, carte, abonnement, le conteneur principal…). Il faudra me renvoyer la fin du fichier, ou mieux : de mande à Claude de te l'envoyer en plusieurs messages.
Tu parlais aussi d'un cahier des charges — envoie-le quand tu veux, il m'aidera à prioriser.
Ce que je recommande pour en faire une vraie application
Vu ton profil (sans codage) et ta cible (grand public, apparemment en RDC), voici l'architecture la plus réaliste :

Besoin	Solution	Coût
Interface (déjà faite)	Ton code React, conservé tel quel	0 €
Authentification (comptes)	Supabase (emails/mots de passe, gratuit jusqu'à 50 000 utilisateurs)	0 € au départ
Base de données persistante	Supabase (PostgreSQL) — chaque fermier ne voit que ses données	0 € au départ
Stockage des photos	Supabase Storage	0 € au départ
Déploiement par URL	Vercel ou Netlify (gratuit)	0 €
"Vraie app" sur téléphone	PWA — installable depuis le navigateur, sans passer par les stores	0 €
Le plan de travail, étape par étape
Je vais te guider clic par clic ; chaque étape consiste à créer un compte gratuit (email suffit) et à copier-coller ce que je te prépare :

Mise en place des outils : comptes Supabase et Vercel (~30 min, juste des formulaires).
Base de données : je te fournis le "schéma" à copier-coller dans Supabase (tables parcelles, récoltes, employés, tâches, rapports, annonces…).
Connexion : je réécris les parties de ton code pour qu'elles lisent/écrivent dans la base au lieu de la mémoire (je te donne le fichier complet à chaque fois).
Authentification : écran de connexion/inscription, et logique propriétaire/ouvrier (un ouvrier invité ne voit que l'exploitation de son patron).
Déploiement : mise en ligne sur une URL que tu pourras partager.
Abonnement : c'est la partie la plus délicate (paiements réels en RDC — Mobile Money type M-Pesa/Orange Money, ou Stripe). On la fera en dernier, car elle demande des décisions business.
Deux points d'attention honnêtes : le bouton "abonnement" actuel est une simulation, et la boutique publique devra avoir des règles anti-abus (annonces indésirables) avant l'ouverture au grand public — mais rien de bloquant pour commencer.

Prochaine étape
Commence par me renvoyer la fin du code (celui-ci s'est coupé au composant "Récoltes") si tu l'as. Pendant ce temps, dis-moi si tu veux qu'on suive ce plan Supabase + Vercel, ou si tu préfères que je t'explique d'abord certaines étapes plus en détail avant de te lancer.





Est-ce que c'est en entier ?

const STOCKS_PISCICULTURE = [];
const STOCKS_ELEVAGE = [];

const BASSINS = [
{ id: "01", nom: "Bassin A", variete: "Tilapia", surface: "800 m²", stade: "Grossissement", sante: 88, traitement: "Il y a 4 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Bassin B", variete: "Silure", surface: "600 m²", stade: "Alevinage", sante: 95, traitement: "Il y a 1 jour",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
{ id: "03", nom: "Bassin C", variete: "Tilapia", surface: "950 m²", stade: "Grossissement", sante: 80, traitement: "Il y a 9 jours",
zone: [[60,150],[130,140],[150,190],[100,230],[45,205]] },
];

const PECHES = [
{ date: "20 août", lot: "Bassin A", qte: "85 kg", qualite: "Extra", note: 5 },
{ date: "14 août", lot: "Bassin C", qte: "62 kg", qualite: "Standard", note: 3 },
{ date: "07 août", lot: "Bassin A", qte: "78 kg", qualite: "Extra", note: 4 },
];

const ENCLOS = [
{ id: "01", nom: "Enclos 1", variete: "Poule pondeuse", surface: "120 têtes", stade: "Ponte", sante: 91, traitement: "Il y a 3 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Enclos 2", variete: "Poulet de chair", surface: "200 têtes", stade: "Croissance", sante: 87, traitement: "Il y a 5 jours",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
];

const PRODUCTIONS = [
{ date: "22 août", lot: "Enclos 1", qte: "108 œufs", qualite: "Cal. A", note: 4 },
{ date: "15 août", lot: "Enclos 1", qte: "112 œufs", qualite: "Cal. A", note: 5 },
{ date: "10 août", lot: "Enclos 2", qte: "45 têtes", qualite: "2.1 kg moy.", note: 4 },
];

// Configuration centrale des filières : icône, données, clés de traduction
const FILIERES_CONFIG = {
agriculture: {
icon: Sprout,
unites: PARCELLES,
sorties: RECOLTES,



J'y ai bien réfléchi
Non, ce n'est toujours pas en entier 🙂. Deux choses à noter sur cet envoi :

Ce morceau chevauche le premier : il commence à STOCKS_PISCICULTURE et reprend des sections que j'ai déjà reçues (BASSINS, PECHES, ENCLOS, etc.). Pas grave, mais ça veut dire que tu es reparti du milieu du fichier.
Il se coupe à nouveau, juste au début de FILIERES_CONFIG.
Pour l'instant, il me manque donc toujours la fin du fichier : la fin du composant "Récoltes", puis les écrans Équipe, Tâches, Rapports de mission, Météo, Carte, Abonnement, et surtout le composant principal App avec la navigation.

Comment procéder proprement :

Dans ta conversation avec Claude, demande-lui : « Affiche-moi le reste du code, en plusieurs messages, en t'arrêtant à des limites de fonctions ». Puis envoie-moi chaque message un par un.
Un repère utile : le fichier est complet quand tu vois la dernière ligne, qui ressemble à export default App; ou createRoot(...).render(<App />). Si tu ne vois pas cette ligne à la fin de ce que tu copies, c'est que ce n'est pas la fin.
Alternative plus simple si Claude peut le faire : demande-lui de télécharger le fichier complet (export en fichier .jsx ou .txt). Tu pourras peut-être le joindre directement ici en pièce jointe plutôt que de copier-coller, ce qui évitera toute troncature.
Prends ton temps — envoie-moi les morceaux suivants, et je te dirai à chaque fois s'il me manque encore quelque chose. Une fois le code complet reçu, on pourra passer à la première étape concrète : créer ton compte Supabase.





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
if (nav.startsWith("sw")) return "sw";
if (nav.startsWith("ln")) return "ln";
if (nav.startsWith("kg")) return "kg";
if (nav.startsWith("lu")) return "lu";
// RDC (CD) par défaut si détectable via locale régionale -> français
if (nav.includes("-cd")) return "fr";
// Repli international : anglais si latin, sinon français
return "en";
}

const LangContext = createContext({ lang: "fr", setLang: () => {}, t: (k) => k });
function useLang() { return useContext(LangContext); }

/* ---------------------------------------------
PALETTE — épurée, agri-tech
bg #FAFAF7 (blanc cassé)
ink #24261F (gris ardoise / texte)
forest #1F4A3D (vert forêt — accent principal)
sage #8FBC94 (vert tendre — statuts positifs)
saffron #E8A33D (safran — alertes / priorité, usage rare)
line #E7E5DD (bordures)
---------------------------------------------- */

const PARCELLES = [
{ id: "01", nom: "Lot Nord", variete: "Arabica Bourbon", surface: "2.4 ha", stade: "Floraison", sante: 92, traitement: "Il y a 6 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Lot Ravine", variete: "Arabica Typica", surface: "1.8 ha", stade: "Maturation", sante: 78, traitement: "Il y a 2 jours",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
{ id: "03", nom: "Lot Colline", variete: "Arabica Caturra", surface: "3.1 ha", stade: "Récolte", sante: 85, traitement: "Il y a 14 jours",
zone: [[60,150],[130,140],[150,190],[100,230],[45,205]] },
{ id: "04", nom: "Lot Rivière", variete: "Arabica Bourbon", surface: "1.5 ha", stade: "Végétatif", sante: 96, traitement: "Il y a 3 jours",
zone: [[160,160],[220,155],[230,200],[185,215]] },
];

const RECOLTES = [
{ date: "18 août", lot: "Lot Colline", qte: "340 kg", qualite: "AA", note: 4 },
{ date: "12 août", lot: "Lot Colline", qte: "280 kg", qualite: "AA", note: 5 },
{ date: "05 août", lot: "Lot Ravine", qte: "195 kg", qualite: "AB", note: 3 },
{ date: "29 juil.", lot: "Lot Nord", qte: "410 kg", qualite: "AA", note: 4 },
];

const PEPINIERE = [
{ id: "P1", nom: "Germoir A", variete: "Arabica Bourbon", surface: "800 plants", stade: "Germination", sante: 88, traitement: "Il y a 4 jours",
zone: [[50,40],[100,35],[105,75],[55,80]] },
{ id: "P2", nom: "Germoir B", variete: "Arabica Caturra", surface: "1200 plants", stade: "Repiquage", sante: 91, traitement: "Il y a 2 jours",
zone: [[130,45],[190,40],[195,85],[135,90]] },
{ id: "P3", nom: "Germoir C", variete: "Arabica Typica", surface: "600 plants", stade: "Prêt à transplanter", sante: 95, traitement: "Il y a 7 jours",
zone: [[50,110],[110,105],[115,150],[55,155]] },
];

const PHYTOSANITAIRE = [
{ id: "PH1", nom: "Fongicide cuivre", unite: "L", stock: 8, seuil: 5 },
{ id: "PH2", nom: "Engrais NPK 17-17-17", unite: "kg", stock: 45, seuil: 20 },
{ id: "PH3", nom: "Insecticide bio (huile de neem)", unite: "L", stock: 2, seuil: 4 },
{ id: "PH4", nom: "Herbicide sélectif", unite: "L", stock: 1, seuil: 3 },
{ id: "PH5", nom: "Chaux agricole", unite: "kg", stock: 60, seuil: 25 },
];

const UTILISATIONS_PHYTO = [
{ date: "24 août", produit: "Fongicide cuivre", qte: "1.5 L", lot: "Lot Ravine" },
{ date: "22 août", produit: "Engrais NPK 17-17-17", qte: "8 kg", lot: "Lot Nord" },
{ date: "19 août", produit: "Insecticide bio (huile de neem)", qte: "0.8 L", lot: "Lot Colline" },
{ date: "15 août", produit: "Herbicide sélectif", qte: "2 L", lot: "Lot Rivière" },
];

const ANNONCES_INIT = [
{ id: 1, titre: "Motoculteur diesel 12CV", prix: "450$", categorie: "cat_outils", description: "Bon état, révisé récemment. Vendu avec charrue.", vendeur: "Jean-Pierre M.", telephone: "+243 970 000 000", ville: "Bukavu", date: "26 août", photos: [{ id: "a1" }, { id: "a2" }] },
{ id: 2, titre: "50 plants de caféier Bourbon", prix: "30$", categorie: "cat_recoltes", description: "Plants sains de 8 mois, prêts à transplanter.", vendeur: "Alphonsine K.", telephone: "+243 810 000 000", ville: "Uvira", date: "25 août", photos: [{ id: "b1" }] },
{ id: 3, titre: "Camionnette pick-up 4x4", prix: "6500$", categorie: "cat_vehicules", description: "Année 2015, bon état général, idéale transport agricole.", vendeur: "Didier N.", telephone: "+243 990 000 000", ville: "Goma", date: "23 août", photos: [{ id: "c1" }, { id: "c2" }, { id: "c3" }] },
{ id: 4, titre: "Lot de 20 poules pondeuses", prix: "180$", categorie: "cat_animaux", description: "Poules en bonne santé, en pleine ponte.", vendeur: "Chantal M.", telephone: "+243 850 000 000", ville: "Bukavu", date: "20 août", photos: [] },
];

const MATERIEL_AGRICULTURE = [
{ id: "M1", nom: "Motoculteur diesel", etat: "etat_bon", quantite: 1, emplacement: "Hangar principal" },
{ id: "M2", nom: "Pulvérisateur à dos", etat: "etat_bon", quantite: 4, emplacement: "Hangar principal" },
{ id: "M3", nom: "Brouette", etat: "etat_moyen", quantite: 6, emplacement: "Lot Nord" },
{ id: "M4", nom: "Sécateurs", etat: "etat_mauvais", quantite: 3, emplacement: "Hangar principal" },
];
const MATERIEL_PISCICULTURE = [];
const MATERIEL_ELEVAGE = [];

const STOCKS_AGRICULTURE = [
{ id: "S1", nom: "Café parche séché", quantite: "620 kg", vente: true, emplacement: "Entrepôt central" },
{ id: "S2", nom: "Sacs de jute vides", quantite: "85 unités", vente: false, emplacement: "Hangar principal" },
{ id: "S3", nom: "Café vert trié (export)", quantite: "310 kg", vente: true, emplacement: "Entrepôt central" },
];
const STOCKS_PISCICULTURE = [];
const STOCKS_ELEVAGE = [];

const BASSINS = [
{ id: "01", nom: "Bassin A", variete: "Tilapia", surface: "800 m²", stade: "Grossissement", sante: 88, traitement: "Il y a 4 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Bassin B", variete: "Silure", surface: "600 m²", stade: "Alevinage", sante: 95, traitement: "Il y a 1 jour",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
{ id: "03", nom: "Bassin C", variete: "Tilapia", surface: "950 m²", stade: "Grossissement", sante: 80, traitement: "Il y a 9 jours",
zone: [[60,150],[130,140],[150,190],[100,230],[45,205]] },
];

const PECHES = [
{ date: "20 août", lot: "Bassin A", qte: "85 kg", qualite: "Extra", note: 5 },
{ date: "14 août", lot: "Bassin C", qte: "62 kg", qualite: "Standard", note: 3 },
{ date: "07 août", lot: "Bassin A", qte: "78 kg", qualite: "Extra", note: 4 },
];

const ENCLOS = [
{ id: "01", nom: "Enclos 1", variete: "Poule pondeuse", surface: "120 têtes", stade: "Ponte", sante: 91, traitement: "Il y a 3 jours",
zone: [[40,60],[95,45],[120,90],[70,130],[30,110]] },
{ id: "02", nom: "Enclos 2", variete: "Poulet de chair", surface: "200 têtes", stade: "Croissance", sante: 87, traitement: "Il y a 5 jours",
zone: [[140,70],[200,60],[215,110],[175,140],[135,120]] },
];

const PRODUCTIONS = [
{ date: "22 août", lot: "Enclos 1", qte: "108 œufs", qualite: "Cal. A", note: 4 },
{ date: "15 août", lot: "Enclos 1", qte: "112 œufs", qualite: "Cal. A", note: 5 },
{ date: "10 août", lot: "Enclos 2", qte: "45 têtes", qualite: "2.1 kg moy.", note: 4 },
];

// Configuration centrale des filières : icône, données, clés de traduction
const FILIERES_CONFIG = {
agriculture: {
icon: Sprout,
unites: PARCELLES,
sorties: RECOLTES,
pepiniere: PEPINIERE,
phyto: PHYTOSANITAIRE,
utilisationsPhyto: UTILISATIONS_PHYTO,
materiel: MATERIEL_AGRICULTURE,
stocks: STOCKS_AGRICULTURE,
labelKey: "filiere_agriculture",
descKey: "desc_agriculture",
uniteKey: "unite_parcelle",
unitesKey: "unites_parcelles",
varieteKey: "variete_cafe",
sortieKey: "sortie_recolte",
sortiesKey: "sorties_recoltes",
},
pisciculture: {
icon: Fish,
unites: BASSINS,
sorties: PECHES,
pepiniere: [], // Alevinage — à venir
phyto: [], // Traitements d'eau — à venir
utilisationsPhyto: [],
materiel: MATERIEL_PISCICULTURE,
stocks: STOCKS_PISCICULTURE,
labelKey: "filiere_pisciculture",
descKey: "desc_pisciculture",
uniteKey: "unite_bassin",
unitesKey: "unites_bassins",
varieteKey: "variete_poisson",
sortieKey: "sortie_peche",
sortiesKey: "sorties_peches",
},
elevage: {
icon: Bird,
unites: ENCLOS,
sorties: PRODUCTIONS,
pepiniere: [], // Couvoir — à venir
phyto: [], // Vaccins/vermifuges — à venir
utilisationsPhyto: [],
materiel: MATERIEL_ELEVAGE,
stocks: STOCKS_ELEVAGE,
labelKey: "filiere_elevage",
descKey: "desc_elevage",
uniteKey: "unite_enclos",
unitesKey: "unites_enclos",
varieteKey: "variete_volaille",
sortieKey: "sortie_production",
sortiesKey: "sorties_productions",
},
};

const FiliereContext = createContext({ filiere: "agriculture", setFiliere: () => {}, config: FILIERES_CONFIG.agriculture });
function useFiliere() { return useContext(FiliereContext); }

const EMPLOYES = [
{ nom: "Rasoa H.", role: "Chef de culture", present: true, tache: "Supervision récolte — Lot Colline" },
{ nom: "Nomena R.", role: "Cueilleur", present: true, tache: "Récolte Lot Colline" },
{ nom: "Fetra A.", role: "Cueilleur", present: true, tache: "Récolte Lot Colline" },
{ nom: "Voahangy L.", role: "Irrigation", present: false, tache: "Congé" },
{ nom: "Tiana M.", role: "Cueilleur", present: true, tache: "Taille Lot Nord" },
];

const OUVRIERS = ["Rasoa H.", "Nomena R.", "Fetra A.", "Voahangy L.", "Tiana M."];

const RAPPORTS_INIT = [
{
id: 1, date: "25 août 2026", heure: "16:42", auteur: "Nomena R.",
lot: "Lot Colline", tache: "Récolte cerises mûres",
observation: "Récolte terminée sur la moitié est. Cerises bien mûres, peu de grains verts. Sol encore humide après la pluie de la nuit.",
medias: [{ type: "photo" }, { type: "photo" }],
},
{
id: 2, date: "24 août 2026", heure: "17:15", auteur: "Tiana M.",
lot: "Lot Nord", tache: "Taille des arbustes",
observation: "Taille effectuée sur 40 pieds. Quelques branches montrent des signes de rouille orangée — à surveiller.",
medias: [{ type: "photo" }],
},
{
id: 3, date: "24 août 2026", heure: "11:20", auteur: "Voahangy L.",
lot: "Lot Ravine", tache: "Contrôle irrigation",
observation: "Système d'irrigation fonctionnel. Pression correcte sur toutes les lignes.",
medias: [],
},
];

const TACHES_INIT = [
{ id: 1, titre: "Récolte cerises mûres", lot: "Lot Colline", assigne: "Nomena R.", priorite: "Haute", echeance: "Auj.", fait: false },
{ id: 2, titre: "Taille des arbustes", lot: "Lot Nord", assigne: "Tiana M.", priorite: "Normale", echeance: "Auj.", fait: false },
{ id: 3, titre: "Contrôle irrigation", lot: "Lot Ravine", assigne: "Voahangy L.", priorite: "Normale", echeance: "Demain", fait: false },
{ id: 4, titre: "Désherbage allées", lot: "Lot Rivière", assigne: "Fetra A.", priorite: "Basse", echeance: "27 août", fait: true },
];

const METEO_JOURS = [
{ jour: "Auj.", icone: Sun, temp: "27°", pluie: "5%" },
{ jour: "Mer", icone: CloudRain, temp: "24°", pluie: "70%" },
{ jour: "Jeu", icone: CloudRain, temp: "23°", pluie: "85%" },
{ jour: "Ven", icone: Sun, temp: "26°", pluie: "10%" },
{ jour: "Sam", icone: Wind, temp: "25°", pluie: "20%" },
];

function TopBar({ title, onBack }) {
return (
<div className="flex items-center gap-3 px-5 pt-6 pb-4">
{onBack ? (
<button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full active:bg-black/5">
<ChevronLeft size={22} color="#24261F" />
</button>
) : (
<div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
<span className="text-[13px] font-bold" style={{ color: "#FAFAF7", fontFamily: "'Fraunces', serif" }}>A</span>
</div>
)}
<h1
className="text-[20px] tracking-tight"
style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}
>
{title}
</h1>
</div>
);
}

function StatCard({ label, value, sub, accent }) {
return (
<div className="rounded-2xl p-4 flex-1" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<p className="text-[11px] uppercase tracking-wider" style={{ color: "#1F4A3D", fontWeight: 600, letterSpacing: "0.06em" }}>{label}</p>
<p className="text-[26px] mt-1" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}>{value}</p>
{sub && <p className="text-[12px] mt-0.5" style={{ color: accent || "#1F4A3D" }}>{sub}</p>}
</div>
);
}

function SanteBar({ value }) {
const color = value > 85 ? "#1F4A3D" : value > 70 ? "#E8A33D" : "#C24A3D";
return (
<div className="w-full h-1.5 rounded-full mt-2" style={{ background: "#EDE4D3" }}>
<div className="h-1.5 rounded-full" style={{ width: `${value}%`, background: color }} />
</div>
);
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ nav, statut }) {
const { t } = useLang();
const { config } = useFiliere();
return (
<div className="pb-24">
<div className="flex items-center justify-between px-5 pt-6 pb-4">
<div className="flex items-center gap-3">
<div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
<span className="text-[13px] font-bold" style={{ color: "#FAFAF7", fontFamily: "'Fraunces', serif" }}>A</span>
</div>
<h1 className="text-[20px] tracking-tight" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}>
{t("app_name")}
</h1>
</div>
<div className="flex items-center gap-2">
<LangueButton />
<button onClick={() => nav("abonnement")} className="p-1.5 rounded-full active:bg-black/5">
<UserCircle size={22} color="#24261F" />
</button>
</div>
</div>
<div className="px-5">
{statut && !statut.actif && (
<button
onClick={() => nav("abonnement")}
className="w-full rounded-2xl p-3 mb-4 flex items-center gap-2.5"
style={{ background: "#FBEEDD" }}
>
<Lock size={14} color="#B8792A" className="shrink-0" />
<span className="text-[12px] flex-1 text-left" style={{ color: "#B8792A", fontWeight: 600 }}>
{statut.joursRestants} {t("essai_restant")}
</span>
<ChevronRight size={14} color="#B8792A" />
</button>
)}
<p className="text-[13px] mb-4" style={{ color: "#1F4A3D" }}>{t("accueil_soustitre")}</p>

<FiliereSelector />

<div className="flex gap-3 mb-3">
<StatCard label={t("stat_surface")} value="8.8 ha" sub={`${config.unites.length} ${t(config.unitesKey).toLowerCase()}`} />
<StatCard label={t("stat_recolte_mois")} value="1225 kg" sub="+18%" />
</div>
<div className="flex gap-3 mb-6">
<StatCard label={t("stat_equipe")} value="4/5" sub={t("stat_presents")} />
<StatCard label={t("stat_pluie")} value="70%" sub={t("demain")} accent="#1F4A3D" />
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("acces_rapide")}
</p>
<div className="grid grid-cols-2 gap-3">
{[
{ key: "parcelles", label: t(config.unitesKey), icon: config.icon, desc: t(config.descKey || "desc_parcelles") },
...(config.pepiniere && config.pepiniere.length > 0
? [{ key: "pepiniere", label: t("titre_pepiniere"), icon: Sprout, desc: t("desc_pepiniere") }]
: []),
...(config.phyto && config.phyto.length > 0
? [{ key: "phyto", label: t("titre_phyto"), icon: ClipboardList, desc: t("desc_phyto") }]
: []),
{ key: "recoltes", label: t(config.sortiesKey), icon: Package, desc: t("desc_recoltes") },
{ key: "employes", label: t("nav_equipe"), icon: Users, desc: t("desc_equipe") },
{ key: "meteo", label: t("nav_meteo"), icon: CloudRain, desc: t("desc_meteo") },
{ key: "boutique", label: t("titre_boutique"), icon: ShoppingBag, desc: t("desc_boutique") },
{ key: "inventaire", label: t("titre_inventaire"), icon: Boxes, desc: t("desc_inventaire") },
].map((m) => (
<button
key={m.key}
onClick={() => nav(m.key)}
className="rounded-2xl p-4 text-left active:scale-[0.98] transition-transform"
style={{ background: "#24261F" }}
>
<m.icon size={20} color="#E8A33D" />
<p className="mt-3 text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{m.label}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#8C8C82" }}>{m.desc}</p>
</button>
))}
</div>

<button
onClick={() => nav("rapports")}
className="w-full rounded-2xl p-4 mt-3 flex items-center gap-3 text-left active:scale-[0.99] transition-transform"
style={{ background: "#24261F" }}
>
<FileText size={20} color="#E8A33D" />
<div>
<p className="text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{t("rapports_mission")}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#8C8C82" }}>{t("desc_rapports")}</p>
</div>
</button>

<p className="text-[13px] uppercase tracking-wider mt-6 mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("activite_recente")}
</p>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[
{ txt: "Récolte enregistrée — Lot Colline, 340 kg", time: "07:40" },
{ txt: "Traitement phytosanitaire — Lot Ravine", time: "Hier 16:10" },
{ txt: "Nomena R. a pointé — Lot Colline", time: "06:05" },
].map((a, i) => (
<div key={i} className="px-4 py-3 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<p className="text-[13px]" style={{ color: "#24261F" }}>{a.txt}</p>
<p className="text-[11px] shrink-0 ml-3" style={{ color: "#8C8C82" }}>{a.time}</p>
</div>
))}
</div>
</div>
</div>
);
}

/* ---------------- PARCELLES ---------------- */
function Parcelles({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [parcelles, setParcelles] = useState(config.unites);
const [drawingFor, setDrawingFor] = useState(null);

const saveZone = (id, points) => {
setParcelles(parcelles.map((p) => p.id === id ? { ...p, zone: points } : p));
setDrawingFor(null);
};

const p = parcelles.find((x) => x.id === drawingFor);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t(config.unitesKey)} onBack={() => nav("dashboard")} />
<div className="px-5">
<button
onClick={() => nav("carte")}
className="w-full rounded-2xl p-3.5 mb-4 flex items-center justify-between"
style={{ background: "#1F4A3D" }}
>
<div className="flex items-center gap-2.5">
<MapIcon size={18} color="#FAFAF7" />
<span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("voir_carte")}</span>
</div>
<ChevronRight size={16} color="#B9D3C4" />
</button>

{parcelles.map((pc) => (
<div key={pc.id} className="rounded-2xl p-4 mb-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<div className="flex items-start justify-between">
<div className="flex items-center gap-3">
<div
className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 14 }}>{pc.id}</span>
</div>
<div>
<p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
<p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
</div>
</div>
<span
className="text-[11px] px-2.5 py-1 rounded-full shrink-0"
style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}
>
{pc.stade}
</span>
</div>

<div className="flex items-center justify-between mt-3 text-[12px]" style={{ color: "#5C5C54" }}>
<span className="flex items-center gap-1"><MapPin size={12} /> {pc.surface}</span>
<span>{t("dernier_traitement")} : {pc.traitement}</span>
</div>

<div className="flex items-center justify-between mt-2">
<p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("vigueur_lot")}</p>
<p className="text-[11px] font-semibold" style={{ color: "#24261F" }}>{pc.sante}%</p>
</div>
<SanteBar value={pc.sante} />

<button
onClick={() => setDrawingFor(pc.id)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-1.5"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<Pencil size={13} color="#1F4A3D" />
<span className="text-[12px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
{pc.zone ? t("modifier_contour") : t("tracer_contour")}
</span>
</button>
</div>
))}

<button
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
style={{ background: "#24261F" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
{t("ajouter_parcelle").replace(t("unite_parcelle").toLowerCase(), t(config.uniteKey).toLowerCase())}
</span>
</button>
</div>

{p && (
<ZoneDrawer
parcelle={p}
onClose={() => setDrawingFor(null)}
onSave={(points) => saveZone(p.id, points)}
/>
)}
</div>
);
}

/* ---------------- PÉPINIÈRE ---------------- */
function Pepiniere({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [lots, setLots] = useState(config.pepiniere);
const [drawingFor, setDrawingFor] = useState(null);

const saveZone = (id, points) => {
setLots(lots.map((l) => l.id === id ? { ...l, zone: points } : l));
setDrawingFor(null);
};

const p = lots.find((x) => x.id === drawingFor);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_pepiniere")} onBack={() => nav("dashboard")} />
<div className="px-5">
{lots.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_tache")}</p>
)}
{lots.map((pc) => (
<div key={pc.id} className="rounded-2xl p-4 mb-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<div className="flex items-start justify-between">
<div className="flex items-center gap-3">
<div
className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 14 }}>{pc.id}</span>
</div>
<div>
<p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
<p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
</div>
</div>
<span
className="text-[11px] px-2.5 py-1 rounded-full shrink-0"
style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}
>
{pc.stade}
</span>
</div>

<div className="flex items-center justify-between mt-3 text-[12px]" style={{ color: "#5C5C54" }}>
<span className="flex items-center gap-1"><Sprout size={12} /> {pc.surface}</span>
<span>{t("dernier_traitement")} : {pc.traitement}</span>
</div>

<div className="flex items-center justify-between mt-2">
<p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("vigueur_lot")}</p>
<p className="text-[11px] font-semibold" style={{ color: "#24261F" }}>{pc.sante}%</p>
</div>
<SanteBar value={pc.sante} />

<button
onClick={() => setDrawingFor(pc.id)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-1.5"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<Pencil size={13} color="#1F4A3D" />
<span className="text-[12px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
{pc.zone ? t("modifier_contour") : t("tracer_contour")}
</span>
</button>
</div>
))}

<button
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
style={{ background: "#24261F" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_lot_semis")}</span>
</button>
</div>

{p && (
<ZoneDrawer
parcelle={p}
onClose={() => setDrawingFor(null)}
onSave={(points) => saveZone(p.id, points)}
/>
)}
</div>
);
}

/* ---------------- PHYTOSANITAIRE ---------------- */
function UtilisationForm({ produits, onClose, onSave }) {
const { t } = useLang();
const { config } = useFiliere();
const [produit, setProduit] = useState(produits[0]?.nom || "");
const [qte, setQte] = useState("");
const [lot, setLot] = useState(config.unites[0]?.nom || "");

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

const submit = () => {
if (!qte.trim()) return;
const now = new Date();
onSave({
produit, qte: qte.trim(), lot,
date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
});
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("nouvelle_utilisation")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("produit")}</label>
<select value={produit} onChange={(e) => setProduit(e.target.value)} style={inputStyle}>
{produits.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
</select>

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite_utilisee")}</label>
<input
value={qte}
onChange={(e) => setQte(e.target.value)}
placeholder="ex. 1.5 L"
style={inputStyle}
autoFocus
/>
</div>
<div>
<label style={fieldLabel}>{t(config.uniteKey)}</label>
<select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
{config.unites.map((u) => <option key={u.id} value={u.nom}>{u.nom}</option>)}
</select>
</div>
</div>

<button
onClick={submit}
disabled={!qte.trim()}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: qte.trim() ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
</button>
</div>
</div>
);
}

function Phytosanitaire({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [produits, setProduits] = useState(config.phyto);
const [historique, setHistorique] = useState(config.utilisationsPhyto);
const [showForm, setShowForm] = useState(false);

const enregistrer = (u) => {
setHistorique([u, ...historique]);
setProduits(produits.map((p) => {
if (p.nom !== u.produit) return p;
const valeur = parseFloat(u.qte.replace(",", "."));
if (isNaN(valeur)) return p;
return { ...p, stock: Math.max(0, +(p.stock - valeur).toFixed(2)) };
}));
setShowForm(false);
};

const aRacheter = produits.filter((p) => p.stock <= p.seuil);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_phyto")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("stock_produits")} value={produits.length} />
<StatCard label={t("a_racheter")} value={aRacheter.length} sub={aRacheter.length > 0 ? t("statut_bas") : t("statut_ok")} accent={aRacheter.length > 0 ? "#B8792A" : "#1F4A3D"} />
</div>

{aRacheter.length > 0 && (
<div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
<p className="text-[12px]" style={{ color: "#B8792A", fontWeight: 600 }}>{t("a_racheter")}</p>
<p className="text-[13px] mt-1" style={{ color: "#B8792A" }}>
{aRacheter.map((p) => p.nom).join(" · ")}
</p>
</div>
)}

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("stock_produits")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{produits.length === 0 && (
<p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{produits.map((p, i) => {
const bas = p.stock <= p.seuil;
return (
<div key={p.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
<span
className="text-[11px] px-2 py-0.5 rounded-full shrink-0"
style={{ background: bas ? "#FBEEDD" : "#EAF2EA", color: bas ? "#B8792A" : "#1F4A3D", fontWeight: 600 }}
>
{bas ? t("statut_bas") : t("statut_ok")}
</span>
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("stock_disponible")} : {p.stock} {p.unite}</span>
<span>{t("seuil_alerte")} : {p.seuil} {p.unite}</span>
</div>
</div>
);
})}
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("historique_utilisations")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{historique.length === 0 && (
<p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{historique.map((h, i) => (
<div key={i} className="px-4 py-3 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div>
<p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{h.produit}</p>
<p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>{h.date} · {t("utilise_sur")} {h.lot}</p>
</div>
<span className="text-[13px] shrink-0 ml-3" style={{ color: "#1F4A3D", fontWeight: 600 }}>{h.qte}</span>
</div>
))}
</div>

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
</button>
</div>

{showForm && <UtilisationForm produits={produits} onClose={() => setShowForm(false)} onSave={enregistrer} />}
</div>
);
}

/* ---------------- BOUTIQUE ---------------- */
const CATEGORIES_BOUTIQUE = ["cat_outils", "cat_animaux", "cat_recoltes", "cat_vehicules", "cat_autre"];

function AnnonceForm({ onClose, onSave }) {
const { t } = useLang();
const [titre, setTitre] = useState("");
const [prix, setPrix] = useState("");
const [categorie, setCategorie] = useState(CATEGORIES_BOUTIQUE[0]);
const [description, setDescription] = useState("");
const [vendeur, setVendeur] = useState("");
const [telephone, setTelephone] = useState("");
const [ville, setVille] = useState("");
const [photos, setPhotos] = useState([]);

const ajouterPhoto = () => setPhotos([...photos, { id: Date.now() + Math.random() }]);
const retirerPhoto = (i) => setPhotos(photos.filter((_, idx) => idx !== i));

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

const valide = titre.trim() && prix.trim() && vendeur.trim() && telephone.trim();

const submit = () => {
if (!valide) return;
const now = new Date();
onSave({
id: Date.now(), titre: titre.trim(), prix: prix.trim(), categorie,
description: description.trim(), vendeur: vendeur.trim(), telephone: telephone.trim(),
ville: ville.trim(), date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
photos,
});
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "90%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("nouvelle_annonce")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("photos_annonce")}</label>
<div className="flex flex-wrap gap-2 mt-2 mb-1">
{photos.map((ph, i) => (
<div key={ph.id} className="relative w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: "#EAF2EA", border: "1px solid #E7E5DD" }}>
<Camera size={20} color="#1F4A3D" />
<button
onClick={() => retirerPhoto(i)}
className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
style={{ background: "#24261F" }}
>
<X size={11} color="#FAFAF7" />
</button>
</div>
))}
<button
onClick={ajouterPhoto}
className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1"
style={{ border: "1.5px dashed #C9C9BE" }}
>
<Camera size={18} color="#5C5C54" />
<span style={{ fontSize: 9, color: "#5C5C54" }}>{t("photo")}</span>
</button>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("titre_annonce")}</label>
<input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Motoculteur diesel 12CV" style={inputStyle} />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("prix")}</label>
<input value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="ex. 450$" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("categorie")}</label>
<select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={inputStyle}>
{CATEGORIES_BOUTIQUE.map((c) => <option key={c} value={c}>{t(c)}</option>)}
</select>
</div>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("description_annonce")}</label>
<textarea
value={description}
onChange={(e) => setDescription(e.target.value)}
placeholder="État, détails, raison de la vente..."
rows={3}
style={{ ...inputStyle, resize: "none" }}
/>

<p className="text-[11px] uppercase tracking-wider mt-4 mb-1" style={{ color: "#8C8C82", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("vos_coordonnees")}
</p>
<label style={fieldLabel}>{t("nom_vendeur")}</label>
<input value={vendeur} onChange={(e) => setVendeur(e.target.value)} placeholder="ex. Jean-Pierre M." style={inputStyle} />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("telephone")}</label>
<input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+243 ..." style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("ville")}</label>
<input value={ville} onChange={(e) => setVille(e.target.value)} placeholder="ex. Bukavu" style={inputStyle} />
</div>
</div>

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("publier_annonce")}</span>
</button>
<p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>{t("boutique_note")}</p>
</div>
</div>
);
}

function Boutique({ nav }) {
const { t } = useLang();
const [annonces, setAnnonces] = useState(ANNONCES_INIT);
const [filtre, setFiltre] = useState(null);
const [showForm, setShowForm] = useState(false);
const [expanded, setExpanded] = useState(null);

const publier = (a) => { setAnnonces([a, ...annonces]); setShowForm(false); };
const filtrees = filtre ? annonces.filter((a) => a.categorie === filtre) : annonces;

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_boutique")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-2 mb-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
<button
onClick={() => setFiltre(null)}
className="px-3 py-1.5 rounded-full shrink-0"
style={{ background: !filtre ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<span className="text-[12px]" style={{ color: !filtre ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t("toutes_categories")}</span>
</button>
{CATEGORIES_BOUTIQUE.map((c) => (
<button
key={c}
onClick={() => setFiltre(c)}
className="px-3 py-1.5 rounded-full shrink-0"
style={{ background: filtre === c ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<span className="text-[12px]" style={{ color: filtre === c ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t(c)}</span>
</button>
))}
</div>

{filtrees.length === 0 && (
<p className="px-4 py-10 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_annonce")}</p>
)}

<div className="flex flex-col gap-3 mb-5">
{filtrees.map((a) => {
const open = expanded === a.id;
const hasPhotos = a.photos && a.photos.length > 0;
return (
<div key={a.id} className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
<button onClick={() => setExpanded(open ? null : a.id)} className="w-full p-4 text-left">
<div className="flex items-start gap-3">
{hasPhotos && (
<div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#EAF2EA" }}>
<Camera size={20} color="#1F4A3D" />
</div>
)}
<div className="flex-1 min-w-0 flex items-start justify-between gap-3">
<div className="flex-1 min-w-0">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{a.titre}</p>
<p className="text-[11px] mt-1" style={{ color: "#8C8C82" }}>{t(a.categorie)} · {a.ville || "—"} · {a.date}</p>
</div>
<span style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 700, color: "#1F4A3D" }}>{a.prix}</span>
</div>
</div>
{open && a.description && (
<p className="text-[13px] mt-3 leading-relaxed" style={{ color: "#3D3D3A" }}>{a.description}</p>
)}
{open && hasPhotos && (
<div className="flex gap-2 mt-3 flex-wrap">
{a.photos.map((ph, pi) => (
<div key={ph.id || pi} className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ background: "#EAF2EA" }}>
<Camera size={18} color="#1F4A3D" />
</div>
))}
</div>
)}
</button>
{open && (
<div className="px-4 pb-4">
<div className="rounded-xl p-3 flex items-center justify-between" style={{ background: "#FAFAF7" }}>
<div>
<p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("publie_par")}</p>
<p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{a.vendeur}</p>
</div>
<div className="flex items-center gap-1.5">
<Phone size={13} color="#1F4A3D" />
<span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{a.telephone}</span>
</div>
</div>
</div>
)}
</div>
);
})}
</div>

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("deposer_annonce")}</span>
</button>
<p className="text-[11px] text-center mt-3" style={{ color: "#C9C9BE" }}>{t("boutique_note")}</p>
</div>

{showForm && <AnnonceForm onClose={() => setShowForm(false)} onSave={publier} />}
</div>
);
}

/* ---------------- INVENTAIRE ---------------- */
function MaterielForm({ onClose, onSave }) {
const { t } = useLang();
const [nom, setNom] = useState("");
const [etat, setEtat] = useState("etat_bon");
const [quantite, setQuantite] = useState("");
const [emplacement, setEmplacement] = useState("");

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};
const valide = nom.trim() && quantite.trim();

const submit = () => {
if (!valide) return;
onSave({ id: Date.now(), nom: nom.trim(), etat, quantite: parseInt(quantite) || 1, emplacement: emplacement.trim() });
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("ajouter_materiel")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("nom_materiel")}</label>
<input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Pulvérisateur à dos" style={inputStyle} autoFocus />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite")}</label>
<input value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="1" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("etat")}</label>
<select value={etat} onChange={(e) => setEtat(e.target.value)} style={inputStyle}>
<option value="etat_bon">{t("etat_bon")}</option>
<option value="etat_moyen">{t("etat_moyen")}</option>
<option value="etat_mauvais">{t("etat_mauvais")}</option>
</select>
</div>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("emplacement")}</label>
<input value={emplacement} onChange={(e) => setEmplacement(e.target.value)} placeholder="ex. Hangar principal" style={inputStyle} />

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_materiel")}</span>
</button>
</div>
</div>
);
}

function StockForm({ onClose, onSave }) {
const { t } = useLang();
const [nom, setNom] = useState("");
const [quantite, setQuantite] = useState("");
const [emplacement, setEmplacement] = useState("");
const [vente, setVente] = useState(false);

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};
const valide = nom.trim() && quantite.trim();

const submit = () => {
if (!valide) return;
onSave({ id: Date.now(), nom: nom.trim(), quantite: quantite.trim(), emplacement: emplacement.trim(), vente });
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("ajouter_stock")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("nom_stock")}</label>
<input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Café parche séché" style={inputStyle} autoFocus />

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("quantite")}</label>
<input value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="ex. 620 kg" style={inputStyle} />
</div>
<div>
<label style={fieldLabel}>{t("emplacement")}</label>
<input value={emplacement} onChange={(e) => setEmplacement(e.target.value)} placeholder="ex. Entrepôt" style={inputStyle} />
</div>
</div>

<button
onClick={() => setVente(!vente)}
className="w-full rounded-xl py-2.5 mt-3 flex items-center justify-center gap-2"
style={{ background: vente ? "#EAF2EA" : "#FAFAF7", border: "1px solid #E7E5DD" }}
>
{vente ? <CheckCircle2 size={16} color="#1F4A3D" /> : <Circle size={16} color="#C9C9BE" />}
<span className="text-[13px]" style={{ color: vente ? "#1F4A3D" : "#5C5C54", fontWeight: 600 }}>{t("destine_vente")}</span>
</button>

<button
onClick={submit}
disabled={!valide}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_stock")}</span>
</button>
</div>
</div>
);
}

function Inventaire({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [onglet, setOnglet] = useState("materiel");
const [materiel, setMateriel] = useState(config.materiel);
const [stocks, setStocks] = useState(config.stocks);
const [produitsPhyto] = useState(config.phyto);
const [showFormMateriel, setShowFormMateriel] = useState(false);
const [showFormStock, setShowFormStock] = useState(false);

const etatStyle = (e) =>
e === "etat_bon" ? { background: "#EAF2EA", color: "#1F4A3D" } :
e === "etat_moyen" ? { background: "#FBEEDD", color: "#B8792A" } :
{ background: "#FBE4E1", color: "#C24A3D" };

const onglets = [
{ key: "materiel", label: t("onglet_materiel"), icon: Wrench },
{ key: "phyto", label: t("onglet_phyto"), icon: ClipboardList },
{ key: "stocks", label: t("onglet_stocks"), icon: Warehouse },
];

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_inventaire")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-2 mb-5">
{onglets.map((o) => (
<button
key={o.key}
onClick={() => setOnglet(o.key)}
className="flex-1 rounded-xl py-2.5 flex items-center justify-center gap-1.5"
style={{ background: onglet === o.key ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<o.icon size={14} color={onglet === o.key ? "#FAFAF7" : "#5C5C54"} />
<span className="text-[12px]" style={{ color: onglet === o.key ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{o.label}</span>
</button>
))}
</div>

{onglet === "materiel" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{materiel.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_materiel")}</p>
)}
{materiel.map((m, i) => (
<div key={m.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{m.nom}</p>
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ ...etatStyle(m.etat), fontWeight: 600 }}>
{t(m.etat)}
</span>
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("quantite")} : {m.quantite}</span>
<span>{m.emplacement}</span>
</div>
</div>
))}
</div>
<button
onClick={() => setShowFormMateriel(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_materiel")}</span>
</button>
</>
)}

{onglet === "phyto" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{produitsPhyto.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>
)}
{produitsPhyto.map((p, i) => {
const bas = p.stock <= p.seuil;
return (
<div key={p.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: bas ? "#FBEEDD" : "#EAF2EA", color: bas ? "#B8792A" : "#1F4A3D", fontWeight: 600 }}>
{bas ? t("statut_bas") : t("statut_ok")}
</span>
</div>
<p className="text-[12px] mt-1.5" style={{ color: "#5C5C54" }}>{t("stock_disponible")} : {p.stock} {p.unite}</p>
</div>
);
})}
</div>
<button
onClick={() => nav("phyto")}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<ChevronRight size={16} color="#1F4A3D" />
<span className="text-[14px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{t("titre_phyto")}</span>
</button>
</>
)}

{onglet === "stocks" && (
<>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{stocks.length === 0 && (
<p className="px-4 py-8 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_stock")}</p>
)}
{stocks.map((s, i) => (
<div key={s.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{s.nom}</p>
{s.vente && (
<span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}>
{t("destine_vente")}
</span>
)}
</div>
<div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
<span>{t("quantite")} : {s.quantite}</span>
<span>{s.emplacement}</span>
</div>
</div>
))}
</div>
<button
onClick={() => setShowFormStock(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_stock")}</span>
</button>
</>
)}
</div>

{showFormMateriel && (
<MaterielForm
onClose={() => setShowFormMateriel(false)}
onSave={(m) => { setMateriel([m, ...materiel]); setShowFormMateriel(false); }}
/>
)}
{showFormStock && (
<StockForm
onClose={() => setShowFormStock(false)}
onSave={(s) => { setStocks([s, ...stocks]); setShowFormStock(false); }}
/>
)}
</div>
);
}

/* ---------------- RECOLTES ---------------- */
function Recoltes({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
return (
<div className="pb-24">
<TopBar title={t(config.sortiesKey)} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("ce_mois")} value={`${config.sorties.length} ${t("releves")}`} sub={t(config.unitesKey)} />
<StatCard label={t("qualite_moy")} value={config.sorties[0]?.qualite || "—"} sub={t("du_volume")} />
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("historique")}
</p>
<div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{config.sorties.map((r, i) => (
<div
key={i}
className="px-4 py-3.5 flex items-center justify-between"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}
>
<div>
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.lot}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{r.date}</p>
</div>
<div className="text-right">
<div className="flex items-center gap-1.5 justify-end">
<Scale size={12} color="#5C5C54" />
<span className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.qte}</span>
</div>
<div className="flex items-center gap-1 justify-end mt-1">
<span className="text-[11px] px-1.5 py-0.5 rounded" style={{ background: "#FAFAF7", color: "#1F4A3D", fontWeight: 600 }}>
{r.qualite}
</span>
<div className="flex ml-1">
{Array.from({ length: 5 }).map((_, s) => (
<Star key={s} size={9} fill={s < r.note ? "#E8A33D" : "none"} color="#E8A33D" />
))}
</div>
</div>
</div>
</div>
))}
</div>

<button
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#24261F" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_recolte")}</span>
</button>
</div>
</div>
);
}

/* ---------------- EMPLOYES ---------------- */
function Employes({ nav }) {
const { t } = useLang();
const [equipe, setEquipe] = useState(EMPLOYES);
const toggle = (i) => setEquipe(equipe.map((e, idx) => idx === i ? { ...e, present: !e.present } : e));

return (
<div className="pb-24">
<TopBar title={t("titre_equipe")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("presents")} value={`${equipe.filter(e => e.present).length}/${equipe.length}`} sub={t("aujourdhui")} />
<StatCard label={t("taches_actives")} value="3" sub={t("en_cours")} />
</div>

<button
onClick={() => nav("taches")}
className="w-full rounded-2xl p-4 mb-5 flex items-center justify-between active:scale-[0.99] transition-transform"
style={{ background: "#1F4A3D" }}
>
<div className="flex items-center gap-3">
<ClipboardList size={20} color="#FAFAF7" />
<div className="text-left">
<p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("taches_travail")}</p>
<p className="text-[12px]" style={{ color: "#B9D3C4" }}>{t("creer_assigner")}</p>
</div>
</div>
<ChevronRight size={18} color="#B9D3C4" />
</button>

<button
onClick={() => nav("rapports")}
className="w-full rounded-2xl p-4 mb-5 flex items-center justify-between active:scale-[0.99] transition-transform"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<div className="flex items-center gap-3">
<FileText size={20} color="#1F4A3D" />
<div className="text-left">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{t("rapports_mission")}</p>
<p className="text-[12px]" style={{ color: "#5C5C54" }}>{t("desc_rapports")}</p>
</div>
</div>
<ChevronRight size={18} color="#8C8C82" />
</button>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("presence")}
</p>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{equipe.map((e, i) => (
<button
key={i}
onClick={() => toggle(i)}
className="w-full px-4 py-3.5 flex items-center gap-3 text-left active:bg-black/[0.02]"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}
>
{e.present ? <CheckCircle2 size={20} color="#1F4A3D" /> : <Circle size={20} color="#C9C9BE" />}
<div className="flex-1 min-w-0">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{e.nom}</p>
<p className="text-[12px] mt-0.5 truncate" style={{ color: "#1F4A3D" }}>{e.role} · {e.tache}</p>
</div>
</button>
))}
</div>
<p className="text-[11px] mt-2 px-1" style={{ color: "#8C8C82" }}>{t("touchez_nom")}</p>
</div>
</div>
);
}

/* ---------------- TACHES ---------------- */
function TacheForm({ onClose, onSave }) {
const { t } = useLang();
const [titre, setTitre] = useState("");
const [lot, setLot] = useState(PARCELLES[0].nom);
const [assigne, setAssigne] = useState(OUVRIERS[0]);
const [priorite, setPriorite] = useState("Normale");
const [echeance, setEcheance] = useState("Auj.");

const submit = () => {
if (!titre.trim()) return;
onSave({ id: Date.now(), titre, lot, assigne, priorite, echeance, fait: false });
};

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const select = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("nouvelle_tache")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<label style={fieldLabel}>{t("description_tache")}</label>
<input
value={titre}
onChange={(e) => setTitre(e.target.value)}
placeholder="ex. Récolte cerises mûres"
style={select}
autoFocus
/>

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("parcelle")}</label>
<select value={lot} onChange={(e) => setLot(e.target.value)} style={select}>
{PARCELLES.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
</select>
</div>
<div>
<label style={fieldLabel}>{t("assigner_a")}</label>
<select value={assigne} onChange={(e) => setAssigne(e.target.value)} style={select}>
{OUVRIERS.map((o) => <option key={o} value={o}>{o}</option>)}
</select>
</div>
</div>

<div className="grid grid-cols-2 gap-3 mt-3">
<div>
<label style={fieldLabel}>{t("priorite")}</label>
<select value={priorite} onChange={(e) => setPriorite(e.target.value)} style={select}>
<option value="Basse">{t("basse")}</option>
<option value="Normale">{t("normale")}</option>
<option value="Haute">{t("haute")}</option>
</select>
</div>
<div>
<label style={fieldLabel}>{t("echeance")}</label>
<select value={echeance} onChange={(e) => setEcheance(e.target.value)} style={select}>
<option value="Auj.">{t("auj")}</option>
<option value="Demain">{t("demain")}</option>
<option value="Cette semaine">{t("cette_sem")}</option>
</select>
</div>
</div>

<button
onClick={submit}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: titre.trim() ? "#1F4A3D" : "#C9C9BE" }}
disabled={!titre.trim()}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("creer_tache")}</span>
</button>
</div>
</div>
);
}

function Taches({ nav }) {
const { t } = useLang();
const [taches, setTaches] = useState(TACHES_INIT);
const [showForm, setShowForm] = useState(false);

const toggleFait = (id) => setTaches(taches.map((tk) => tk.id === id ? { ...tk, fait: !tk.fait } : tk));
const ajouter = (nv) => { setTaches([nv, ...taches]); setShowForm(false); };

const prioriteLabel = (p) => p === "Haute" ? t("haute") : p === "Basse" ? t("basse") : t("normale");
const prioriteStyle = (p) =>
p === "Haute" ? { background: "#FBEEDD", color: "#B8792A" } :
p === "Basse" ? { background: "#EFEEE8", color: "#8C8C82" } :
{ background: "#EAF2EA", color: "#1F4A3D" };

const enCours = taches.filter((tk) => !tk.fait);
const terminees = taches.filter((tk) => tk.fait);

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_taches")} onBack={() => nav("employes")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("en_cours")} value={enCours.length} sub={t("a_realiser")} />
<StatCard label={t("terminees")} value={terminees.length} sub={t("cette_semaine")} />
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("a_faire")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{enCours.length === 0 && (
<p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_tache")}</p>
)}
{enCours.map((tk, i) => (
<button
key={tk.id}
onClick={() => toggleFait(tk.id)}
className="w-full px-4 py-3.5 flex items-start gap-3 text-left active:bg-black/[0.02]"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}
>
<Circle size={20} color="#C9C9BE" className="mt-0.5 shrink-0" />
<div className="flex-1 min-w-0">
<div className="flex items-center gap-2 flex-wrap">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{tk.titre}</p>
<span className="text-[10px] px-1.5 py-0.5 rounded" style={{ ...prioriteStyle(tk.priorite), fontWeight: 600 }}>
{prioriteLabel(tk.priorite)}
</span>
</div>
<p className="text-[12px] mt-0.5" style={{ color: "#5C5C54" }}>{tk.lot} · {tk.assigne} · {tk.echeance}</p>
</div>
</button>
))}
</div>

{terminees.length > 0 && (
<>
<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("terminees")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{terminees.map((tk, i) => (
<button
key={tk.id}
onClick={() => toggleFait(tk.id)}
className="w-full px-4 py-3.5 flex items-start gap-3 text-left active:bg-black/[0.02]"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}
>
<CheckCircle2 size={20} color="#1F4A3D" className="mt-0.5 shrink-0" />
<div className="flex-1 min-w-0">
<p className="text-[14px] line-through" style={{ color: "#8C8C82", fontWeight: 600 }}>{tk.titre}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#8C8C82" }}>{tk.lot} · {tk.assigne}</p>
</div>
</button>
))}
</div>
</>
)}

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("creer_tache")}</span>
</button>
</div>

{showForm && <TacheForm onClose={() => setShowForm(false)} onSave={ajouter} />}
</div>
);
}

/* ---------------- METEO ---------------- */
function Meteo({ nav }) {
const { t } = useLang();
return (
<div className="pb-24">
<TopBar title={t("titre_meteo")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="rounded-2xl p-5 mb-5" style={{ background: "#24261F" }}>
<div className="flex items-center justify-between">
<div>
<p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("maintenant")}</p>
<p className="text-[36px] mt-1" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>27°C</p>
<p className="text-[12px] mt-0.5" style={{ color: "#E8A33D" }}>{t("ensoleille")}</p>
</div>
<Sun size={40} color="#E8A33D" />
</div>
<div className="flex justify-between mt-5 pt-4" style={{ borderTop: "1px solid #2E3B34" }}>
{METEO_JOURS.map((j, i) => (
<div key={i} className="flex flex-col items-center gap-1.5">
<p className="text-[11px]" style={{ color: "#8C8C82" }}>{j.jour}</p>
<j.icone size={16} color="#FAFAF7" />
<p className="text-[12px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{j.temp}</p>
<p className="text-[10px]" style={{ color: "#7A8A80" }}>{j.pluie}</p>
</div>
))}
</div>
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("irrigation_par_lot")}
</p>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{PARCELLES.map((p, i) => (
<div key={p.id} className="px-4 py-3.5 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<div className="flex items-center gap-3">
<Droplets size={16} color="#1F4A3D" />
<div>
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
<p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("pluie_suffisante")}</p>
</div>
</div>
<span className="text-[11px] px-2 py-1 rounded-full" style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}>OK</span>
</div>
))}
</div>
</div>
</div>
);
}

/* ---------------- CARTE (SVG, terrain stylisé) ---------------- */
const MAP_W = 260, MAP_H = 260;

function polyToPoints(zone) {
return zone.map(([x, y]) => `${x},${y}`).join(" ");
}
function polyCentroid(zone) {
const x = zone.reduce((s, p) => s + p[0], 0) / zone.length;
const y = zone.reduce((s, p) => s + p[1], 0) / zone.length;
return [x, y];
}

function TerrainBg() {
// fond "satellite" stylisé : dégradé + courbes de relief, pas de tuiles réseau
return (
<>
<defs>
<linearGradient id="terrain" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stopColor="#DDE7D6" />
<stop offset="100%" stopColor="#C9D9BE" />
</linearGradient>
</defs>
<rect width={MAP_W} height={MAP_H} fill="url(#terrain)" />
<path d="M0,90 Q70,70 140,95 T260,80" stroke="#B9CBAD" strokeWidth="2" fill="none" opacity="0.6" />
<path d="M0,170 Q90,150 180,175 T260,160" stroke="#B9CBAD" strokeWidth="2" fill="none" opacity="0.6" />
<path d="M200,0 Q230,60 210,120 T230,260" stroke="#A8C0E0" strokeWidth="3" fill="none" opacity="0.4" />
</>
);
}

function FarmMap({ parcelles, selectedId, onSelect, height = 260 }) {
const colors = ["#1F4A3D", "#E8A33D", "#5C7CBA", "#B8792A"];
return (
<svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width="100%" height={height} className="rounded-2xl" style={{ display: "block" }}>
<TerrainBg />
{parcelles.map((p, i) => {
const active = selectedId === p.id;
const [cx, cy] = polyCentroid(p.zone);
const color = colors[i % colors.length];
return (
<g key={p.id} onClick={() => onSelect && onSelect(p.id)} style={{ cursor: onSelect ? "pointer" : "default" }}>
<polygon
points={polyToPoints(p.zone)}
fill={color}
fillOpacity={active ? 0.45 : 0.28}
stroke={color}
strokeWidth={active ? 3 : 1.5}
/>
<circle cx={cx} cy={cy} r={11} fill="#FFFFFF" stroke={color} strokeWidth={2} />
<text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={color} fontFamily="Inter, sans-serif">
{p.id}
</text>
</g>
);
})}
</svg>
);
}

function ZoneDrawer({ parcelle, onClose, onSave }) {
const { t } = useLang();
const [points, setPoints] = useState(parcelle.zone || []);

const addPoint = (e) => {
const svg = e.currentTarget;
const rect = svg.getBoundingClientRect();
const x = Math.round(((e.clientX - rect.left) / rect.width) * MAP_W);
const y = Math.round(((e.clientY - rect.top) / rect.height) * MAP_H);
setPoints([...points, [x, y]]);
};
const undo = () => setPoints(points.slice(0, -1));
const reset = () => setPoints([]);

return (
<div className="absolute inset-0 z-20 flex flex-col" style={{ background: "#FAFAF7" }}>
<div className="flex items-center justify-between px-5 pt-6 pb-3">
<button onClick={onClose} className="p-1.5 -ml-1.5 rounded-full active:bg-black/5">
<ChevronLeft size={22} color="#24261F" />
</button>
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 600, color: "#24261F" }}>
{t("tracer_titre")} — {parcelle.nom}
</h2>
<div className="w-8" />
</div>

<div className="px-5">
<p className="text-[12px] mb-3" style={{ color: "#5C5C54" }}>
{t("tracer_instruction")}
</p>
<svg
viewBox={`0 0 ${MAP_W} ${MAP_H}`}
width="100%"
height={300}
className="rounded-2xl"
style={{ display: "block", border: "1px solid #E7E5DD", touchAction: "none" }}
onClick={addPoint}
>
<TerrainBg />
{points.length > 1 && (
<polygon points={polyToPoints(points)} fill="#1F4A3D" fillOpacity="0.3" stroke="#1F4A3D" strokeWidth="2" />
)}
{points.map(([x, y], i) => (
<circle key={i} cx={x} cy={y} r={5} fill="#FAFAF7" stroke="#1F4A3D" strokeWidth={2.5} />
))}
</svg>

<div className="flex gap-2 mt-4">
<button
onClick={undo}
disabled={!points.length}
className="flex-1 rounded-xl py-2.5 flex items-center justify-center gap-1.5"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", opacity: points.length ? 1 : 0.5 }}
>
<Undo2 size={14} color="#5C5C54" />
<span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>{t("annuler_point")}</span>
</button>
<button
onClick={reset}
disabled={!points.length}
className="flex-1 rounded-xl py-2.5"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", opacity: points.length ? 1 : 0.5 }}
>
<span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>{t("effacer")}</span>
</button>
</div>

<button
onClick={() => onSave(points)}
disabled={points.length < 3}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-4"
style={{ background: points.length >= 3 ? "#1F4A3D" : "#C9C9BE" }}
>
<Check size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
{t("enregistrer_contour")} {points.length > 0 && `(${points.length})`}
</span>
</button>
{points.length > 0 && points.length < 3 && (
<p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>{3 - points.length} {t("points_min")}</p>
)}
</div>
</div>
);
}

function CarteEcran({ nav }) {
const { t } = useLang();
const { config } = useFiliere();
const [selected, setSelected] = useState(null);
const p = config.unites.find((x) => x.id === selected);

return (
<div className="pb-24">
<TopBar title={t("titre_carte")} onBack={() => nav("dashboard")} />
<div className="px-5">
<FarmMap parcelles={config.unites} selectedId={selected} onSelect={setSelected} height={280} />

<p className="text-[13px] uppercase tracking-wider mt-5 mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t(config.unitesKey)}
</p>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{config.unites.map((pl, i) => (
<button
key={pl.id}
onClick={() => setSelected(pl.id === selected ? null : pl.id)}
className="w-full px-4 py-3 flex items-center gap-3 text-left active:bg-black/[0.02]"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: selected === pl.id ? "#EAF2EA" : "transparent" }}
>
<div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
<span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 12 }}>{pl.id}</span>
</div>
<div className="flex-1 min-w-0">
<p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{pl.nom}</p>
<p className="text-[11px]" style={{ color: "#5C5C54" }}>{pl.surface} · {pl.variete}</p>
</div>
</button>
))}
</div>

{p && (
<button
onClick={() => nav("parcelles")}
className="w-full rounded-2xl py-3 mt-3 flex items-center justify-center gap-2"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<Pencil size={14} color="#1F4A3D" />
<span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{t("modifier_contour")} — {p.nom}</span>
</button>
)}
</div>
</div>
);
}

/* ---------------- RAPPORTS DE MISSION ---------------- */
function RapportForm({ onClose, onSave }) {
const { t, lang } = useLang();
const [auteur, setAuteur] = useState(OUVRIERS[0]);
const [lot, setLot] = useState(PARCELLES[0].nom);
const [tache, setTache] = useState("");
const [observation, setObservation] = useState("");
const [medias, setMedias] = useState([]);

const ajouterMedia = (type) => setMedias([...medias, { type }]);
const retirerMedia = (i) => setMedias(medias.filter((_, idx) => idx !== i));

const localeMap = { fr: "fr-FR", en: "en-US", sw: "sw-KE", ln: "fr-CD", kg: "fr-CD", lu: "fr-CD" };
const locale = localeMap[lang] || "fr-FR";

const submit = () => {
if (!observation.trim()) return;
const now = new Date();
onSave({
id: Date.now(),
date: now.toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" }),
heure: now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
auteur, lot, tache: tache.trim() || "—", observation, medias,
});
};

const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = {
width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
};

return (
<div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "90%", overflowY: "auto" }}>
<div className="flex items-center justify-between mb-5">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("titre_rapports")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>

<div className="grid grid-cols-2 gap-3">
<div>
<label style={fieldLabel}>{t("ouvrier")}</label>
<select value={auteur} onChange={(e) => setAuteur(e.target.value)} style={inputStyle}>
{OUVRIERS.map((o) => <option key={o} value={o}>{o}</option>)}
</select>
</div>
<div>
<label style={fieldLabel}>{t("parcelle")}</label>
<select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
{PARCELLES.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
</select>
</div>
</div>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("tache_realisee")}</label>
<input
value={tache}
onChange={(e) => setTache(e.target.value)}
placeholder="ex. Récolte cerises mûres"
style={inputStyle}
/>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("observation")}</label>
<textarea
value={observation}
onChange={(e) => setObservation(e.target.value)}
placeholder={t("observation_placeholder")}
rows={4}
style={{ ...inputStyle, resize: "none" }}
/>

<label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("photos_videos")}</label>
<div className="flex flex-wrap gap-2 mt-2">
{medias.map((m, i) => (
<div key={i} className="relative w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: "#EAF2EA", border: "1px solid #E7E5DD" }}>
{m.type === "photo" ? <Camera size={20} color="#1F4A3D" /> : <Video size={20} color="#1F4A3D" />}
<button
onClick={() => retirerMedia(i)}
className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
style={{ background: "#24261F" }}
>
<X size={11} color="#FAFAF7" />
</button>
</div>
))}
<button
onClick={() => ajouterMedia("photo")}
className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1"
style={{ border: "1.5px dashed #C9C9BE" }}
>
<Camera size={18} color="#5C5C54" />
<span style={{ fontSize: 9, color: "#5C5C54" }}>{t("photo")}</span>
</button>
<button
onClick={() => ajouterMedia("video")}
className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1"
style={{ border: "1.5px dashed #C9C9BE" }}
>
<Video size={18} color="#5C5C54" />
<span style={{ fontSize: 9, color: "#5C5C54" }}>{t("video")}</span>
</button>
</div>

<button
onClick={submit}
disabled={!observation.trim()}
className="w-full rounded-2xl py-3.5 mt-5"
style={{ background: observation.trim() ? "#1F4A3D" : "#C9C9BE" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("soumettre_archiver")}</span>
</button>
<p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>
{t("archive_note")}
</p>
</div>
</div>
);
}

function Rapports({ nav }) {
const { t, lang } = useLang();
const [rapports, setRapports] = useState(RAPPORTS_INIT);
const [showForm, setShowForm] = useState(false);
const [expanded, setExpanded] = useState(null);

const ajouter = (r) => { setRapports([r, ...rapports]); setShowForm(false); };

const localeMap = { fr: "fr-FR", en: "en-US", sw: "sw-KE", ln: "fr-CD", kg: "fr-CD", lu: "fr-CD" };
const locale = localeMap[lang] || "fr-FR";

const groupes = rapports.reduce((acc, r) => {
(acc[r.date] = acc[r.date] || []).push(r);
return acc;
}, {});

return (
<div className="pb-24 relative min-h-full">
<TopBar title={t("titre_rapports")} onBack={() => nav("employes")} />
<div className="px-5">
<div className="flex gap-3 mb-5">
<StatCard label={t("ce_mois")} value={rapports.length} sub={t("archives")} />
<StatCard label={t("aujourdhui")} value={rapports.filter(r => r.date === new Date().toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" })).length} sub={t("soumis")} />
</div>

{Object.entries(groupes).map(([date, items]) => (
<div key={date} className="mb-5">
<div className="flex items-center gap-2 mb-3">
<p className="text-[13px] uppercase tracking-wider" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{date}</p>
<div className="flex-1 h-px" style={{ background: "#E7E5DD" }} />
<Lock size={11} color="#C9C9BE" />
</div>
<div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{items.map((r, i) => {
const open = expanded === r.id;
return (
<div key={r.id} style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<button
onClick={() => setExpanded(open ? null : r.id)}
className="w-full px-4 py-3.5 flex items-start gap-3 text-left active:bg-black/[0.02]"
>
<div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "#EAF2EA" }}>
<FileText size={15} color="#1F4A3D" />
</div>
<div className="flex-1 min-w-0">
<div className="flex items-center justify-between">
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.auteur}</p>
<p className="text-[11px]" style={{ color: "#8C8C82" }}>{r.heure}</p>
</div>
<p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{r.lot} · {r.tache}</p>
{!open && (
<p className="text-[12px] mt-1 truncate" style={{ color: "#5C5C54" }}>{r.observation}</p>
)}
</div>
</button>
{open && (
<div className="px-4 pb-4">
<p className="text-[13px] leading-relaxed" style={{ color: "#3D3D3A" }}>{r.observation}</p>
{r.medias.length > 0 && (
<div className="flex gap-2 mt-3">
{r.medias.map((m, mi) => (
<div key={mi} className="w-14 h-14 rounded-lg flex items-center justify-center" style={{ background: "#EAF2EA" }}>
{m.type === "photo" ? <Camera size={16} color="#1F4A3D" /> : <Video size={16} color="#1F4A3D" />}
</div>
))}
</div>
)}
</div>
)}
</div>
);
})}
</div>
</div>
))}

<button
onClick={() => setShowForm(true)}
className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
style={{ background: "#1F4A3D" }}
>
<Plus size={16} color="#FAFAF7" />
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("nouveau_rapport")}</span>
</button>
</div>

{showForm && <RapportForm onClose={() => setShowForm(false)} onSave={ajouter} />}
</div>
);
}

/* ---------------- SÉLECTEUR DE LANGUE ---------------- */
function LangueModal({ onClose }) {
const { lang, setLang, t } = useLang();
return (
<div className="absolute inset-0 z-30 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
<div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF" }}>
<div className="flex items-center justify-between mb-4">
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("choisir_langue")}</h2>
<button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
<X size={20} color="#5C5C54" />
</button>
</div>
<div className="rounded-2xl overflow-hidden" style={{ border: "1px solid #E7E5DD" }}>
{LANGUES.map((l, i) => (
<button
key={l.code}
onClick={() => { setLang(l.code); onClose(); }}
className="w-full px-4 py-3.5 flex items-center justify-between text-left active:bg-black/[0.02]"
style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: lang === l.code ? "#EAF2EA" : "#FFFFFF" }}
>
<div>
<p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{l.label}</p>
<p className="text-[11px]" style={{ color: "#8C8C82" }}>{l.pays}</p>
</div>
{lang === l.code && <Check size={18} color="#1F4A3D" />}
</button>
))}
</div>
</div>
</div>
);
}

function LangueButton() {
const [open, setOpen] = useState(false);
const { lang, t } = useLang();
const label = LANGUES.find((l) => l.code === lang)?.label || lang;
return (
<>
<button
onClick={() => setOpen(true)}
className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<Globe size={13} color="#1F4A3D" />
<span className="text-[12px]" style={{ color: "#24261F", fontWeight: 600 }}>{label}</span>
</button>
{open && <LangueModal onClose={() => setOpen(false)} />}
</>
);
}

/* ---------------- SÉLECTEUR DE FILIÈRE ---------------- */
function FiliereSelector() {
const { t } = useLang();
const { filiere, setFiliere } = useFiliere();
const items = [
{ key: "agriculture", icon: Sprout },
{ key: "pisciculture", icon: Fish },
{ key: "elevage", icon: Bird },
];
return (
<div className="flex gap-2 mb-4">
{items.map((it) => {
const active = filiere === it.key;
return (
<button
key={it.key}
onClick={() => setFiliere(it.key)}
className="flex-1 rounded-xl py-2.5 flex flex-col items-center gap-1"
style={{
background: active ? "#1F4A3D" : "#FFFFFF",
border: active ? "1px solid #1F4A3D" : "1px solid #E7E5DD",
}}
>
<it.icon size={16} color={active ? "#E8A33D" : "#8C8C82"} />
<span className="text-[10px]" style={{ color: active ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>
{t(`filiere_${it.key}`)}
</span>
</button>
);
})}
</div>
);
}

/* ---------------- ABONNEMENT ---------------- */
const ESSAI_DUREE_JOURS = 7;

function joursRestantsEssai() {
// Simulation : essai fixé à 3 jours restants pour la démo
return 3;
}

function OffreCard({ type, prix, periode, badge, selected, onSelect, t }) {
return (
<button
onClick={onSelect}
className="w-full rounded-2xl p-4 text-left relative"
style={{
background: selected ? "#1F4A3D" : "#FFFFFF",
border: selected ? "1px solid #1F4A3D" : "1px solid #E7E5DD",
}}
>
{badge && (
<span
className="absolute -top-2.5 right-4 text-[10px] px-2 py-0.5 rounded-full"
style={{ background: "#E8A33D", color: "#24261F", fontWeight: 700 }}
>
{badge}
</span>
)}
<div className="flex items-center justify-between">
<div>
<p className="text-[14px]" style={{ color: selected ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>{type}</p>
<div className="flex items-baseline gap-1 mt-1">
<span style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700, color: selected ? "#FAFAF7" : "#24261F" }}>{prix}</span>
<span className="text-[12px]" style={{ color: selected ? "#B9D3C4" : "#8C8C82" }}>{periode}</span>
</div>
</div>
<div
className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
style={{ border: `2px solid ${selected ? "#E8A33D" : "#C9C9BE"}`, background: selected ? "#E8A33D" : "transparent" }}
>
{selected && <Check size={12} color="#24261F" strokeWidth={3} />}
</div>
</div>
</button>
);
}

function AbonnementEcran({ nav, statut, activerAbonnement, activerProprietaire }) {
const { t } = useLang();
const [offre, setOffre] = useState("annuel");
const [confirme, setConfirme] = useState(false);

const souscrire = () => {
activerAbonnement(offre);
setConfirme(true);
};

if (statut.proprietaire) {
return (
<div className="pb-24">
<TopBar title={t("abonnement")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="rounded-2xl p-5 mb-5" style={{ background: "#24261F" }}>
<div className="flex items-center gap-2.5 mb-2">
<UserCircle size={20} color="#10B981" />
<p className="text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{t("statut_proprietaire_actif")}</p>
</div>
<p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("proprietaire_note")}</p>
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("fonctionnalites_incluses")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[t("f_parcelles"), t("f_rapports"), t("f_equipe"), t("f_meteo")].map((f, i) => (
<div key={i} className="px-4 py-3 flex items-center gap-3" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<CheckCircle2 size={16} color="#10B981" className="shrink-0" />
<span className="text-[13px]" style={{ color: "#24261F" }}>{f}</span>
</div>
))}
</div>
</div>
</div>
);
}

if (confirme || statut.actif) {
return (
<div className="pb-24">
<TopBar title={t("abonnement")} onBack={() => nav("dashboard")} />
<div className="px-5">
<div className="rounded-2xl p-5 mb-5" style={{ background: "#1F4A3D" }}>
<div className="flex items-center gap-2.5 mb-2">
<CheckCircle2 size={20} color="#E8A33D" />
<p className="text-[15px]" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{t("abonnement_actif")}</p>
</div>
<p className="text-[12px]" style={{ color: "#B9D3C4" }}>
{statut.plan === "annuel" ? `${t("offre_annuelle")} — 12$${t("par_an")}` : `${t("offre_mensuelle")} — 1$${t("par_mois")}`}
</p>
<p className="text-[11px] mt-1" style={{ color: "#8FBC94" }}>{t("renouvellement")}</p>
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("fonctionnalites_incluses")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[t("f_parcelles"), t("f_rapports"), t("f_equipe"), t("f_meteo")].map((f, i) => (
<div key={i} className="px-4 py-3 flex items-center gap-3" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<CheckCircle2 size={16} color="#1F4A3D" className="shrink-0" />
<span className="text-[13px]" style={{ color: "#24261F" }}>{f}</span>
</div>
))}
</div>

<button
className="w-full rounded-2xl py-3.5"
style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
>
<span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>{t("annuler_abonnement")}</span>
</button>
</div>
</div>
);
}

return (
<div className="pb-24">
<TopBar title={t("abonnement")} onBack={() => nav("dashboard")} />
<div className="px-5">
{!statut.expire ? (
<div className="rounded-2xl p-4 mb-5" style={{ background: "#EAF2EA" }}>
<p className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{t("essai_gratuit")}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{statut.joursRestants} {t("essai_restant")}</p>
</div>
) : (
<div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
<p className="text-[13px]" style={{ color: "#B8792A", fontWeight: 600 }}>{t("essai_expire")}</p>
<p className="text-[12px] mt-0.5" style={{ color: "#B8792A" }}>{t("abonnez_vous")}</p>
</div>
)}

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("choisir_offre")}
</p>

<div className="flex flex-col gap-3 mb-5">
<OffreCard
type={t("offre_annuelle")}
prix="12$"
periode={t("par_an")}
badge={t("economie")}
selected={offre === "annuel"}
onSelect={() => setOffre("annuel")}
t={t}
/>
<OffreCard
type={t("offre_mensuelle")}
prix="1$"
periode={t("par_mois")}
selected={offre === "mensuel"}
onSelect={() => setOffre("mensuel")}
t={t}
/>
</div>

<p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
{t("fonctionnalites_incluses")}
</p>
<div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[t("f_parcelles"), t("f_rapports"), t("f_equipe"), t("f_meteo")].map((f, i) => (
<div key={i} className="px-4 py-3 flex items-center gap-3" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<CheckCircle2 size={16} color="#1F4A3D" className="shrink-0" />
<span className="text-[13px]" style={{ color: "#24261F" }}>{f}</span>
</div>
))}
</div>

<button
onClick={souscrire}
className="w-full rounded-2xl py-3.5"
style={{ background: "#1F4A3D" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("sabonner")}</span>
</button>
<p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>{t("paiement_securise")}</p>
<p className="text-[10px] text-center mt-1" style={{ color: "#C9C9BE" }}>{t("simulation_note")}</p>

<div className="rounded-2xl p-4 mt-6" style={{ background: "#FFFFFF", border: "1px dashed #C9C9BE" }}>
<div className="flex items-center gap-2 mb-1.5">
<UserCircle size={15} color="#5C5C54" />
<p className="text-[12px]" style={{ color: "#24261F", fontWeight: 600 }}>{t("compte_proprietaire")}</p>
</div>
<p className="text-[11px] mb-3" style={{ color: "#8C8C82" }}>{t("proprietaire_desc")}</p>
<button
onClick={activerProprietaire}
className="w-full rounded-xl py-2.5"
style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}
>
<span className="text-[12px]" style={{ color: "#5C5C54", fontWeight: 600 }}>{t("activer_proprietaire")}</span>
</button>
</div>

{!statut.expire && (
<button onClick={() => nav("dashboard")} className="w-full py-3 mt-2">
<span className="text-[12px]" style={{ color: "#8C8C82", fontWeight: 600 }}>{t("continuer_gratuit")}</span>
</button>
)}
</div>
</div>
);
}

function Paywall({ nav, statut }) {
const { t } = useLang();
return (
<div className="pb-24">
<div className="px-5 pt-16 flex flex-col items-center text-center">
<div className="w-16 h-16 rounded-full flex items-center justify-center mb-5" style={{ background: "#FBEEDD" }}>
<Lock size={26} color="#B8792A" />
</div>
<h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 600, color: "#24261F" }}>{t("essai_expire")}</h2>
<p className="text-[13px] mt-2 mb-6" style={{ color: "#5C5C54" }}>{t("abonnez_vous")}</p>

<div className="w-full rounded-2xl overflow-hidden mb-6" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
{[t("f_parcelles"), t("f_rapports"), t("f_equipe"), t("f_meteo")].map((f, i) => (
<div key={i} className="px-4 py-3 flex items-center gap-3 text-left" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
<Lock size={14} color="#C9C9BE" className="shrink-0" />
<span className="text-[13px]" style={{ color: "#8C8C82" }}>{f}</span>
</div>
))}
</div>

<button
onClick={() => nav("abonnement")}
className="w-full rounded-2xl py-3.5"
style={{ background: "#1F4A3D" }}
>
<span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("choisir_offre")}</span>
</button>
</div>
</div>
);
}

/* ---------------- APP SHELL ---------------- */
export default function App() {
const [screen, setScreen] = useState("dashboard");
const [lang, setLang] = useState(detectLangue());
const t = (key) => tr(key, lang);

// Filière active
const [filiere, setFiliere] = useState("agriculture");
const filiereConfig = FILIERES_CONFIG[filiere];

// État d'abonnement simulé
const [plan, setPlan] = useState(null); // null | "mensuel" | "annuel"
const [proprietaire, setProprietaire] = useState(false);
const joursRestants = joursRestantsEssai();
const statut = {
actif: !!plan || proprietaire,
plan,
proprietaire,
expire: !plan && !proprietaire && joursRestants <= 0,
joursRestants,
};
const activerAbonnement = (offre) => setPlan(offre);
const activerProprietaire = () => setProprietaire(true);

const screens = {
dashboard: Dashboard,
parcelles: Parcelles,
pepiniere: Pepiniere,
phyto: Phytosanitaire,
boutique: Boutique,
inventaire: Inventaire,
recoltes: Recoltes,
employes: Employes,
taches: Taches,
meteo: Meteo,
carte: CarteEcran,
rapports: Rapports,
abonnement: (props) => <AbonnementEcran {...props} statut={statut} activerAbonnement={activerAbonnement} activerProprietaire={activerProprietaire} />,
};
const Screen = statut.expire && screen !== "abonnement"
? (props) => <Paywall {...props} statut={statut} />
: screens[screen];

const tabs = [
{ key: "dashboard", icon: LayoutGrid, label: t("nav_accueil") },
{ key: "parcelles", icon: filiereConfig.icon, label: t(filiereConfig.unitesKey) },
{ key: "recoltes", icon: Package, label: t(filiereConfig.sortiesKey) },
{ key: "rapports", icon: FileText, label: t("nav_rapports") },
{ key: "employes", icon: Users, label: t("nav_equipe") },
];

return (
<LangContext.Provider value={{ lang, setLang, t }}>
<FiliereContext.Provider value={{ filiere, setFiliere, config: filiereConfig }}>
<div className="min-h-screen flex items-center justify-center" style={{ background: "#EBEAE3" }}>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
<div
className="w-full max-w-[390px] h-[820px] relative overflow-hidden shadow-2xl"
style={{ background: "#FAFAF7", fontFamily: "'Inter', sans-serif", borderRadius: 36, border: "8px solid #1A2620" }}
>
<div className="h-full overflow-y-auto">
<Screen nav={setScreen} statut={statut} />
</div>

<div
className="absolute bottom-0 left-0 right-0 flex items-center justify-around px-2 pt-2"
style={{ background: "rgba(245,239,230,0.92)", backdropFilter: "blur(12px)", borderTop: "1px solid #E7E5DD", paddingBottom: 22 }}
>
{tabs.map((tb) => {
const active = screen === tb.key;
return (
<button key={tb.key} onClick={() => setScreen(tb.key)} className="flex flex-col items-center gap-1 px-2 py-1">
<tb.icon size={20} color={active ? "#10B981" : "#8C8C82"} strokeWidth={active ? 2.4 : 2} />
<span className="text-[10px]" style={{ color: active ? "#10B981" : "#8C8C82", fontWeight: active ? 600 : 500 }}>
{tb.label}
</span>
</button>
);
})}
</div>
</div>
</div>
</FiliereContext.Provider>
</LangContext.Provider>
);
}
