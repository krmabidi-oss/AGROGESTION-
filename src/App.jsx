/* ============================================================
   CAPTEUR D'ERREURS — affiche les plantages à l'écran (debug)
   À SUPPRIMER plus tard, une fois tout stabilisé.
============================================================ */
window.onerror = function (msg, src, ligne, col, err) {
  try {
    var d = document.getElementById("diag-erreur");
    if (!d) {
      d = document.createElement("div");
      d.id = "diag-erreur";
      d.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;background:#C24A3D;color:#fff;font-size:12px;padding:10px;font-family:monospace;white-space:pre-wrap;word-break:break-all;";
      (document.body || document.documentElement).appendChild(d);
    }
    d.textContent = "ERREUR: " + msg + " (ligne " + ligne + ")";
  } catch (e) { /* on ne fait rien de plus */ }
  return false;
};

import React, { useState, useEffect, useRef, createContext, useContext } from "react";
import { supabase } from "./supabaseClient";
import L from "leaflet";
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
     modifier: { fr: "Modifier", en: "Edit", ln: "Bongisa", sw: "Hariri", kg: "Sobisa", lu: "Alula" },
  enregistrer: { fr: "Enregistrer", en: "Save", ln: "Bomba", sw: "Hifadhi", kg: "Bomba", lu: "Landa" },
  surface: { fr: "Surface", en: "Area", ln: "Bonene", sw: "Eneo", kg: "Nsobolo", lu: "Buloba" },
  date: { fr: "Date", en: "Date", ln: "Mokolo", sw: "Tarehe", kg: "Lumbu", lu: "Dituku" },
  ajouter_lot_semis: { fr: "Ajouter un lot de semis", en: "Add a seedling lot", ln: "Bakisa lot ya mbuma", sw: "Ongeza kundi la miche", kg: "Yika kundi ya mbuma", lu: "Longeza kundi dia mbuma" },
  aucun_lot: { fr: "Aucun lot enregistré", en: "No lot recorded", ln: "Lot ezali te", sw: "Hakuna kundi", kg: "Kundi ve", lu: "Kakuena kundi" },
  erreur_supabase: { fr: "Erreur base de données", en: "Database error", ln: "Mpaku ya banki ya banso", sw: "Kosa la hifadhidata", kg: "Kisosa kia banki", lu: "Dibeji dia bakala" },
  chargement: { fr: "Chargement...", en: "Loading...", ln: "Ezali kofungwama...", sw: "Inapakia...", kg: "Ke funfungwana...", lu: "Didi difungwuna..." },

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
  offre_mensuelle: { fr: "Mensuel", en: "Monthly", ln: "Sanza na sanza", sw: "Kila mwezi", kg: "Ngonda na ngonda", lu: "Ngodo ku ngodo" },
  offre_annuelle: { fr: "Annuel", en: "Yearly", ln: "Mbula na mbula", sw: "Kila mwaka", kg: "Mvu na mvu", lu: "Tshidimu ku tshidimu" },
  par_mois: { fr: "/ mois", en: "/ month", ln: "/ sanza", sw: "/ mwezi", kg: "/ ngonda", lu: "/ ngondo" },
  par_an: { fr: "/ an", en: "/ year", ln: "/ mbula", sw: "/ mwaka", kg: "/ mvu", lu: "/ tshidimu" },
  economie: { fr: "Économisez 2 mois", en: "Save 2 months", ln: "Bomba sanza 2", sw: "Okoa miezi 2", kg: "Bomba ngonda zole", lu: "Lama ngondo ibidi" },economie_3_mois: { fr: "Économisez 3 mois", en: "Save 3 months", ln: "Bomba sanza 3", sw: "Okoa miezi 3", kg: "Bomba ngonda tatu", lu: "Lama ngondo isatu" },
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
  sortie_pisciculture: { fr: "Pêche", en: "Catch", ln: "Boboti", sw: "Uvuvi", kg: "Lokotu", lu: "Dikwata" },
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
     envoyer_message: { fr: "ENVOYER UN MESSAGE", en: "SEND A MESSAGE", ln: "TINDA SANGU", sw: "TUMA UJUMBE", kg: "TUMA SANGU", lu: "TUMA LAPO" },
  message_envoye: { fr: "Message envoyé", en: "Message sent", ln: "Sangu etindami", sw: "Ujumbe umetumwa", kg: "Sangu tuminua", lu: "Lapo tumua" },
  ma_messagerie: { fr: "Ma messagerie", en: "My messages", ln: "Basangu na ngai", sw: "Ujumbe wangu", kg: "Bansangu nami", lu: "Malapo ami" },
     titre_messagerie: { fr: "Ma messagerie", en: "My messages", ln: "Basangu na ngai", sw: "Ujumbe wangu", kg: "Bansangu nami", lu: "Malapo ami" },
  aucun_message: { fr: "Aucun message pour le moment", en: "No messages yet", ln: "Sangu moko te", sw: "Hakuna ujumbe bado", kg: "Sangu ve", lu: "Kakuena lapo" },
  transmettre_numero: { fr: "TRANSMETTRE MON NUMÉRO", en: "SHARE MY NUMBER", ln: "TINDA NIMERO NA NGAI", sw: "TUMA NAMBA YANGU", kg: "TUMA NIMERO NA NGE", lu: "TUMA NIMERO DIEBE" },
     nom_parcelle: { fr: "Nom", en: "Name", ln: "Nkombo", sw: "Jina", kg: "Nkumbu", lu: "Dîna" },
  culture: { fr: "Culture", en: "Crop", ln: "Mbuma", sw: "Zao", kg: "Mbuma", lu: "Bidimu" },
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
  detectee_auto: { fr: "Détectée automatiquement", en: "Auto-detected", ln: "Emonani yango moko", sw: "Imegunduliwa iotomatiki", kg: "Monikinwa na yandi mosi", lu: "Wanyika nkayanyi" },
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
  if (nav.includes("-cd")) return "fr";
  return "en";
}

const LangContext = createContext({ lang: "fr", setLang: () => {}, t: (k) => k });
function useLang() { return useContext(LangContext); }
/* ---------------- AUTHENTIFICATION ---------------- */
const AuthContext = createContext({
  user: null, profil: null, role: null, exploitation: null,
  chargement: true, signOut: async () => {},
});
function useAuth() { return useContext(AuthContext); }

function Auth() {
  const { t } = useLang();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [erreur, setErreur] = useState("");
     const [codeInv, setCodeInv] = useState("");
  const [enCours, setEnCours] = useState(false);

  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };
  const valider = async () => {
    if (enCours) return;
    setErreur("");
    if (!email.trim() || !mdp.trim()) { setErreur("Email et mot de passe obligatoires"); return; }

        if (mode === "signup") {
      const c = codeInv.trim().toUpperCase();
      if (c) {
        // Vérifier le code d'invitation via RPC SECURITY DEFINER (aucune donnée exposée)
        setEnCours(true);
        try {
          const { data: ok, error: errInv } = await supabase
            .rpc("verifier_code_invitation", { code_in: c });
          if (errInv) {
            setErreur("Erreur lors de la vérification du code : " + errInv.message);
            return;
          }
          if (ok !== true) {
            setErreur("Code d'invitation invalide ou déjà utilisé");
            return;
          }
        } catch (e) {
          setErreur(e.message || "Erreur inconnue");
          return;
        } finally {
          setEnCours(false);
        }
        // Code valide → on le stocke pour qu'AuthProvider le consomme après signup
        sessionStorage.setItem("code_invitation", c);
      } else {
        // Champ vide → comportement d'origine : propriétaire
        sessionStorage.removeItem("code_invitation");
      }
    }

    setEnCours(true);
    try {
      const res = mode === "signup"
        ? await supabase.auth.signUp({ email: email.trim(), password: mdp })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password: mdp });
      if (res.error) {
        setErreur(res.error.message);
      } else if (mode === "signup" && res.data && !res.data.session) {
        setErreur("Compte créé. Vérifie ton email pour confirmer (ou désactive la confirmation).");
      }
    } catch (e) {
      setErreur(e.message || "Erreur inconnue");
    } finally { setEnCours(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5"
      style={{ background: "#FAFAF7", fontFamily: "Inter, sans-serif" }}>
      <div className="rounded-2xl p-6 w-full" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", maxWidth: 360 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
            <span className="text-[14px] font-bold" style={{ color: "#FAFAF7", fontFamily: "'Fraunces', serif" }}>A</span>
          </div>
          <h1 className="text-[20px]" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600 }}>
            {t("app_name")}
          </h1>
        </div>

        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 600, color: "#24261F" }}>
          {mode === "signup" ? "Créer un compte" : "Se connecter"}
        </h2>

        <label style={{ fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginTop: 12 }}>
          Email
        </label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="ex. toi@exemple.com" style={inputStyle} autoComplete="email" />

        <label style={{ fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginTop: 12 }}>
          Mot de passe
        </label>
        <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)}
          placeholder="6 caractères min." style={inputStyle}
          autoComplete={mode === "signup" ? "new-password" : "current-password"} />
         
  {mode === "signup" && (
          <>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginTop: 12 }}>
              Code d'invitation (facultatif)
            </label>
            <input value={codeInv}
              onChange={(e) => setCodeInv(e.target.value.toUpperCase())}
              placeholder="ex. ABC12K"
              style={inputStyle}
              autoComplete="off" />
          </>
        )}
        {erreur && (
          <p className="text-[11px] mt-2" style={{ color: "#C24A3D" }}>{erreur}</p>
        )}

        <button type="button" onClick={valider} disabled={enCours}
          className="w-full rounded-2xl py-3.5 mt-4"
          style={{ background: enCours ? "#C9C9BE" : "#1F4A3D" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
            {enCours ? "..." : (mode === "signup" ? "Créer mon compte" : "Se connecter")}
          </span>
        </button>

        <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setErreur(""); }}
          className="w-full rounded-2xl py-2.5 mt-2"
          style={{ background: "transparent" }}>
          <span className="text-[12px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
            {mode === "signup" ? "J'ai déjà un compte — Se connecter" : "Pas de compte ? Créer un compte"}
          </span>
        </button>
      </div>
    </div>
  );
}
const VIP_EMAILS = ["kr.mabidi@gmail.com", "denzelperardmabidi@gmail.com"].map((e) => e.toLowerCase());
// --- Paiement Orange Money (mode semi-manuel, D2b) ---
const ORANGE_MARCHAND = "07 66 61 01 31";
const ORANGE_BENEFICIAIRE = "AGRO-GESTION";
const ORANGE_USSD = "#144#";
// Taux indicatifs (1 $ = X devise locale) — à ajuster quand le taux bouge
const DEVISES = {
  CDF: { taux: 2800, label: "Franc congolais", symbole: "FC" },
  XAF: { taux: 600,  label: "Franc CFA (CEMAC)", symbole: "FCFA" },
  DZD: { taux: 135,  label: "Dinar algérien",  symbole: "DA" },
};
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profil, setProfil] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [profilCharge, setProfilCharge] = useState(false);
  const [explExpireLe, setExplExpireLe] = useState(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session || null;
      if (!annule) setUser(session?.user || null);
      setChargement(false);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => { annule = true; sub?.subscription?.unsubscribe?.(); };
  }, []);

  useEffect(() => {
    let annule = false;
    (async () => {
      if (!user) { if (!annule) setProfil(null); return; }
      if (!annule) setProfilCharge(false); 
      const { data } = await supabase
        .from("profils")
                .select("id, email, nom, role, exploitation, expire_le")
        .eq("id", user.id)
        .limit(1);
      if (!annule) setProfil(!data || data.length === 0 ? null : data[0]);
       // C5 — lire l'expiration de l'exploitation
      const explId = data && data[0] ? data[0].exploitation : null;
      if (explId) {
        const { data: ex } = await supabase
          .from("exploitations")
          .select("expire_le")
          .eq("id", explId)
          .limit(1);
        if (!annule) setExplExpireLe(ex && ex[0] ? ex[0].expire_le : null);
      } else if (!annule) {
        setExplExpireLe(null);
      }
    })();
           if (!annule) setProfilCharge(true);
    return () => { annule = true; };
  }, [user]);
  // Bloc 4/8 + 8/8 — auto-création exploitation + profil, optionnellement lié à une invitation
  const creationEnCours = useRef(false);
  useEffect(() => {
    if (!user || profil || creationEnCours.current) return;
    if (true) return; // C2c — auto-création désactivée : profil + exploitation créés au paiement
    let annule = false;
    creationEnCours.current = true;
    (async () => {
      try {
        // 1) l'utilisateur a-t-il déjà un profil ? (sécurité anti-doublon)
        const { data: deja, error: errLire } = await supabase
          .from("profils")
                    .select("id, email, nom, role, exploitation, expire_le")
          .eq("id", user.id)
          .limit(1);
        if (errLire) throw errLire;
        if (deja && deja.length > 0) {
          if (!annule) setProfil(deja[0]);
          // Nettoyage au cas où un code aurait été laissé par un signup précédent
          sessionStorage.removeItem("code_invitation");
          return;
        }

        // 2) Bloc 8/8 — tentative via code d'invitation si fourni au signup
        let explIdFinal = null;
        let roleFinal = "proprietaire";
        let codeUtilise = null;

        const code = (sessionStorage.getItem("code_invitation") || "").trim().toUpperCase();
        sessionStorage.removeItem("code_invitation");

        if (code) {
          const { data: inv, error: errInv } = await supabase
            .from("invitations")
            .select("id, exploitation, role, utilise")
            .eq("code", code)
            .limit(1);
          if (!errInv && inv && inv[0] && !inv[0].utilise) {
            explIdFinal = inv[0].exploitation;
            roleFinal = inv[0].role || "ouvrier";
            codeUtilise = inv[0].id;
          } else {
            console.warn("Bloc 8/8 — code d'invitation introuvable ou déjà utilisé :", code);
          }
        }

        // 3) Si pas de code valide, créer une exploitation personnelle (comportement bloc 4/8)
        if (explIdFinal === null) {
           const estVip = !!user.email && VIP_EMAILS.includes(user.email.toLowerCase());
          const { data: expl, error: errExpl } = await supabase
            .from("exploitations")
         
            .select("id");
          if (errExpl) throw errExpl;
          explIdFinal = expl && expl[0] ? expl[0].id : null;
          roleFinal = "proprietaire";
        }

        // 4) créer le profil lié
               // expire_le : 24 h pour un compte créé par code, NULL (illimité) pour un propriétaire
        const expireLe = codeUtilise
          ? new Date(Date.now() + 24 * 3600 * 1000).toISOString()
          : null;

        const { data: prof, error: errProf } = await supabase
          .from("profils")
          .insert({
            id: user.id,
            email: user.email || null,
            nom: (user.user_metadata && user.user_metadata.nom) || (user.email ? user.email.split("@")[0] : ""),
            role: roleFinal,
            exploitation: explIdFinal,
            expire_le: expireLe,
          })
          .select("id, email, nom, role, exploitation, expire_le");
        if (errProf) throw errProf;

        // 5) marquer le code comme utilisé
               // 5) consommer le code : suppression de la ligne d'invitation
        if (codeUtilise) {
          const { error: errMaj } = await supabase
            .from("invitations")
            .delete()
            .eq("id", codeUtilise);
          if (errMaj) console.error("Bloc 8/8 — suppression invitation consommée :", errMaj);
        }

        if (!annule && prof && prof[0]) setProfil(prof[0]);
      } catch (e) {
        // On ne bloque pas l'app : on log l'erreur mais l'utilisateur reste connecté
        console.error("Bloc 4/8 + 8/8 — création profil/exploitation :", e);
      } finally {
        creationEnCours.current = false;
      }
    })();
    return () => { annule = true; };
  }, [user, profil]);
     const activerProprietaire = async () => {
    if (!user) return;
    const estVip = !!user?.email && VIP_EMAILS.includes(user?.email?.toLowerCase());

    // 1) l'utilisateur a-t-il déjà un profil ?
    const { data: deja } = await supabase
      .from("profils")
      .select("id, email, nom, role, exploitation, expire_le")
      .eq("id", user.id)
      .limit(1);
    if (deja && deja.length > 0) { setProfil(deja[0]); return; }

    // 2) créer une exploitation personnelle
    const { data: expl, error: errExpl } = await supabase
      .from("exploitations")
      .insert({ nom: `Exploitation de ${user.email || "moi"}`, expire_le: estVip ? null : new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() })
      .select("id");
    if (errExpl) throw errExpl;
    const explIdFinal = expl && expl[0] ? expl[0].id : null;

    // 3) créer le profil propriétaire (expire_le = NULL = illimité)
    const { data: prof, error: errProf } = await supabase
      .from("profils")
      .insert({
        id: user.id,
        email: user.email || null,
        nom: (user.user_metadata && user.user_metadata.nom) || (user.email ? user.email.split("@")[0] : ""),
        role: "proprietaire",
        exploitation: explIdFinal,
        expire_le: null,
      })
      .select("id, email, nom, role, exploitation, expire_le");
    if (errProf) throw errProf;
    if (prof && prof[0]) setProfil(prof[0]);
  };
const renouvelerExploitation = async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      const u = authData?.user || null;
      if (!u) return { ok: false, error: "Non connecté." };
      const { data: prof } = await supabase
        .from("profils")
        .select("exploitation")
        .eq("id", u.id)
        .limit(1);
      const explId = prof && prof[0] ? prof[0].exploitation : null;
      if (!explId) return { ok: false, error: "Exploitation introuvable." };
      const nouvelleDate = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
      const { error } = await supabase
        .from("exploitations")
        .update({ expire_le: nouvelleDate })
        .eq("id", explId);
      if (error) return { ok: false, error: error.message };
      setExplExpireLe(nouvelleDate);
      return { ok: true, expireLe: nouvelleDate };
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : String(e) };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfil(null);
  };
    // A5 — accès expiré si expire_le est renseigné et déjà passé. NULL = illimité.
  const expireLe = profil?.expire_le || null;
  const accesExpire = !!expireLe && new Date(expireLe).getTime() < Date.now();
  const enAttentePaiement = !!user && !profil && profilCharge && !accesExpire;
  const exploitationExpiree = !!explExpireLe && new Date(explExpireLe).getTime() < Date.now();
  const value = {
    user, profil,
    role: profil?.role || null,
    exploitation: profil?.exploitation || null,
    expireLe, accesExpire,
    enAttentePaiement, 
    exploitationExpiree, 
    profilCharge, activerProprietaire, renouvelerExploitation,
    chargement, signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
function PaiementChoix({ onActiver }) {
  const [plan, setPlan] = useState("mensuel");
  const [choix, setChoix] = useState(null);
  const [devise, setDevise] = useState("CDF");
  const [enregistre, setEnregistre] = useState(false);
  const [reference, setReference] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  const montantUSD = plan === "annuel" ? 9 : 1;
  const d = DEVISES[devise] || DEVISES.CDF;
  const montantLocal = Math.round(montantUSD * d.taux);

  const genererReference = () => {
    const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 4; i++) s += alpha[Math.floor(Math.random() * alpha.length)];
    return `AG-${plan}-${s}`;
  };

  const enregistrer = async () => {
    if (enCours || enregistre) return;
    setEnCours(true);
    setErreur("");
    try {
      const explId = await getExploitationId();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id || null;
      const userEmail = authData?.user?.email || null;
      const ref = genererReference();
      const { data, error } = await supabase
        .from("paiements")
        .insert({
          exploitation: explId,
          user_id: userId,
          email: userEmail,
          fournisseur: "orange_money",
          plan,
          montant_usd: montantUSD,
          devise,
          reference: ref,
          statut: "en_attente",
        })
        .select();
      if (error) { setErreur("Erreur Supabase : " + error.message); return; }
      const refFinale = (data && data[0] && data[0].reference) || ref;
      setReference(refFinale);
      setEnregistre(true);
    } catch (e) {
      setErreur(e && e.message ? e.message : String(e));
    } finally { setEnCours(false); }
  };

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };

  // --- Écran Orange Money ---
  if (choix === "orange") {
    return (
      <div className="mt-5">
        <button type="button" onClick={() => setChoix(null)} className="text-[12px] mb-3"
          style={{ color: "#1F4A3D", fontWeight: 600 }}>
          ← Changer de moyen de paiement
        </button>

        <p style={fieldLabel}>Devise</p>
        <div className="flex gap-2 mb-4">
          {Object.keys(DEVISES).map((code) => (
            <button key={code} type="button" onClick={() => setDevise(code)}
              className="flex-1 rounded-xl py-2"
              style={{
                background: devise === code ? "#1F4A3D" : "#FFFFFF",
                border: `1px solid ${devise === code ? "#1F4A3D" : "#E7E5DD"}`,
              }}>
              <span className="text-[12px]" style={{ color: devise === code ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>
                {code}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-2xl p-4 mb-3" style={{ background: "#FFF3E6", border: "1px solid #FFD9B0" }}>
          <p className="text-[11px] uppercase mb-1" style={{ color: "#B85A00", fontWeight: 700, letterSpacing: "0.05em" }}>
            À payer par Orange Money
          </p>
          <p className="text-[13px]" style={{ color: "#24261F" }}>
            Bénéficiaire : <strong>{ORANGE_BENEFICIAIRE}</strong>
          </p>
          <p className="text-[13px] mt-0.5" style={{ color: "#24261F" }}>
            Numéro : <strong>{ORANGE_MARCHAND}</strong>
          </p>
          <p className="text-[13px] mt-0.5" style={{ color: "#24261F" }}>
            Code USSD : <strong>{ORANGE_USSD}</strong>
          </p>
          <div className="mt-2 pt-2" style={{ borderTop: "1px solid #FFD9B0" }}>
            <p className="text-[13px]" style={{ color: "#24261F" }}>
              Montant : <strong>{montantLocal} {d.symbole}</strong>
              <span className="text-[11px]" style={{ color: "#8C8C82" }}> ≈ {montantUSD} $</span>
            </p>
            <p className="text-[11px] mt-1" style={{ color: "#8C8C82" }}>
              Taux indicatif : 1 $ = {d.taux} {d.symbole} — ajustable au taux du jour.
            </p>
          </div>
        </div>

        <p className="text-[12px] mb-2" style={{ color: "#5C5C54" }}>
          Composez <strong>{ORANGE_USSD}</strong> sur votre téléphone, choisissez « Paiement marchand »,
          saisissez le numéro <strong>{ORANGE_MARCHAND}</strong>, puis payez <strong>{montantLocal} {d.symbole}</strong>.
        </p>

        {!enregistre && (
          <button type="button" onClick={enregistrer} disabled={enCours}
            className="w-full rounded-2xl py-3.5 mt-3"
            style={{ background: enCours ? "#C9C9BE" : "#1F4A3D" }}>
            <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
              {enCours ? "Enregistrement..." : "J'ai payé — enregistrer ma demande"}
            </span>
          </button>
        )}

        {enregistre && (
          <div className="rounded-2xl p-4 mt-3" style={{ background: "#EAF2EA", border: "1px solid #C9DFD3" }}>
            <p className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 700 }}>
              Demande enregistrée — en attente de confirmation.
            </p>
            <p className="text-[12px] mt-1" style={{ color: "#1F4A3D" }}>
              Votre référence : <strong>{reference}</strong>
            </p>
            <p className="text-[11px] mt-1" style={{ color: "#5C5C54" }}>
              Le propriétaire va vérifier la réception du paiement et activer votre exploitation (D2c).
            </p>
          </div>
        )}

        {erreur && (
          <p className="text-[12px] mt-2" style={{ color: "#C24A3D", fontWeight: 600 }}>{erreur}</p>
        )}
      </div>
    );
  }

  // --- Écran de choix ---
  return (
    <div className="mt-5">
      <p className="text-[12px] mb-2" style={{ color: "#5C5C54", fontWeight: 600 }}>Formule</p>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button type="button" onClick={() => setPlan("mensuel")}
          className="rounded-2xl p-3 text-left"
          style={{
            background: plan === "mensuel" ? "#1F4A3D" : "#FFFFFF",
            border: `1.5px solid ${plan === "mensuel" ? "#1F4A3D" : "#E7E5DD"}`,
          }}>
          <p className="text-[13px]" style={{ color: plan === "mensuel" ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>Mensuel</p>
          <p className="mt-1" style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, color: plan === "mensuel" ? "#FAFAF7" : "#24261F" }}>
            1$
          </p>
        </button>
        <button type="button" onClick={() => setPlan("annuel")}
          className="rounded-2xl p-3 text-left"
          style={{
            background: plan === "annuel" ? "#1F4A3D" : "#FFFFFF",
            border: `1.5px solid ${plan === "annuel" ? "#1F4A3D" : "#E7E5DD"}`,
          }}>
          <p className="text-[13px]" style={{ color: plan === "annuel" ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>Annuel</p>
          <p className="mt-1" style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, color: plan === "annuel" ? "#FAFAF7" : "#24261F" }}>
            9$
          </p>
        </button>
      </div>

      <p className="text-[12px] mb-2" style={{ color: "#5C5C54", fontWeight: 600 }}>Moyen de paiement</p>

      <button type="button" onClick={() => setChoix("orange")}
        className="w-full rounded-2xl p-4 mb-2 flex items-center justify-between text-left"
        style={{ background: "#FFFFFF", border: "1.5px solid #FF7900" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#FFF3E6" }}>
            <Phone size={18} color="#B85A00" />
          </div>
          <div>
            <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>Orange Money</p>
            <p className="text-[11px]" style={{ color: "#5C5C54" }}>Paiement mobile direct (RDC)</p>
          </div>
        </div>
        <ChevronRight size={16} color="#B85A00" />
      </button>

      <button type="button" disabled
        className="w-full rounded-2xl p-4 flex items-center justify-between text-left"
        style={{ background: "#FAFAF7", border: "1.5px solid #E7E5DD", opacity: 0.6 }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#EFEFE8" }}>
            <Phone size={18} color="#8C8C82" />
          </div>
          <div>
            <p className="text-[14px]" style={{ color: "#5C5C54", fontWeight: 600 }}>FlexPay (M-Pesa, Airtel…)</p>
            <p className="text-[11px]" style={{ color: "#8C8C82" }}>Bientôt disponible</p>
          </div>
        </div>
        <Lock size={14} color="#8C8C82" />
      </button>
    </div>
  );
}
function PaiementsEnAttente({ nav }) {
  const { user } = useAuth();
  const [paiements, setPaiements] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(null);
  const [erreur, setErreur] = useState("");

  const estFondateur = VIP_EMAILS.includes((user?.email || "").toLowerCase());

  const charger = async () => {
    setChargement(true);
    try {
      const { data, error } = await supabase
        .from("paiements")
        .select("id, exploitation, user_id, email, fournisseur, plan, montant_usd, devise, reference, statut, created_at")
        .eq("statut", "en_attente")
        .order("created_at", { ascending: false });
      if (error) { setErreur("Erreur Supabase : " + error.message); setPaiements([]); }
      else setPaiements(data || []);
    } catch (e) {
      setErreur(e && e.message ? e.message : String(e));
    } finally { setChargement(false); }
  };

  useEffect(() => { charger(); }, []);

  if (!estFondateur) {
    return (
      <div className="pb-24">
        <TopBar title="Paiements en attente" onBack={() => nav("abonnement")} />
        <div className="px-5 py-10 text-center">
          <p className="text-[13px]" style={{ color: "#8C8C82" }}>
            Accès réservé au fondateur.
          </p>
        </div>
      </div>
    );
  }

  const confirmer = async (p) => {
    if (enCours) return;
    setEnCours(p.id);
    setErreur("");
    try {
      // 1) marquer le paiement payé
      const { error: errP } = await supabase
        .from("paiements")
        .update({ statut: "paye", updated_at: new Date().toISOString() })
        .eq("id", p.id);
      if (errP) throw errP;

      // 2) prolonger l'exploitation (ou créer exploitation + profil si absents)
      const duree = p.plan === "annuel" ? 365 : 30;
      const { data: ex } = await supabase
        .from("exploitations")
        .select("id, expire_le")
        .eq("id", p.exploitation)
        .limit(1);

      if (ex && ex[0]) {
        const base = ex[0].expire_le ? new Date(ex[0].expire_le) : new Date();
        const maintenant = new Date();
        const depart = base.getTime() > maintenant.getTime() ? base : maintenant;
        depart.setDate(depart.getDate() + duree);
        const { error: errE } = await supabase
          .from("exploitations")
          .update({
            expire_le: depart.toISOString(),
            abonnement_plan: p.plan,
          })
          .eq("id", ex[0].id);
        if (errE) throw errE;

        // Si l'utilisateur n'a pas encore de profil (cas rare), on en crée un
        if (p.user_id) {
          const { data: profExistant } = await supabase
            .from("profils")
            .select("id")
            .eq("id", p.user_id)
            .limit(1);
          if (!profExistant || profExistant.length === 0) {
            const { error: errProf } = await supabase
              .from("profils")
              .insert({
                id: p.user_id,
                email: p.email || null,
                nom: p.email ? p.email.split("@")[0] : "",
                role: "proprietaire",
                exploitation: ex[0].id,
                expire_le: null,
              });
            if (errProf) throw errProf;
          }
        }
      } else {
        // Exploitation absente : on en crée une pour le payeur
        if (!p.user_id) {
          throw new Error("Paiement sans user_id : impossible de créer l'exploitation.");
        }
        const { data: nouvelle, error: errNew } = await supabase
          .from("exploitations")
          .insert({
            nom: `Exploitation de ${p.email || "proprietaire"}`,
            expire_le: new Date(Date.now() + duree * 24 * 3600 * 1000).toISOString(),
            abonnement_plan: p.plan,
          })
          .select("id");
        if (errNew) throw errNew;
        const nouvelExplId = nouvelle && nouvelle[0] ? nouvelle[0].id : null;
        if (!nouvelExplId) throw new Error("Création d'exploitation : id manquant.");

        // Relier le paiement à la nouvelle exploitation
        const { error: errLien } = await supabase
          .from("paiements")
          .update({ exploitation: nouvelExplId })
          .eq("id", p.id);
        if (errLien) throw errLien;

        // Créer le profil propriétaire (expire_le = null → illimité ; c'est l'exploitation qui porte la date)
        const { data: profExistant } = await supabase
          .from("profils")
          .select("id")
          .eq("id", p.user_id)
          .limit(1);
        if (!profExistant || profExistant.length === 0) {
          const { error: errProf } = await supabase
            .from("profils")
            .insert({
              id: p.user_id,
              email: p.email || null,
              nom: p.email ? p.email.split("@")[0] : "",
              role: "proprietaire",
              exploitation: nouvelExplId,
              expire_le: null,
            });
          if (errProf) throw errProf;
        }
      }

      await charger();
    } catch (e) {
      setErreur(e && e.message ? e.message : String(e));
    } finally { setEnCours(null); }
  };

  const refuser = async (p) => {
    if (enCours) return;
    setEnCours(p.id);
    setErreur("");
    try {
      const { error } = await supabase
        .from("paiements")
        .update({ statut: "echec", updated_at: new Date().toISOString() })
        .eq("id", p.id);
      if (error) throw error;
      await charger();
    } catch (e) {
      setErreur(e && e.message ? e.message : String(e));
    } finally { setEnCours(null); }
  };

  return (
    <div className="pb-24">
      <TopBar title="Paiements en attente" onBack={() => nav("abonnement")} />
      <div className="px-5">
        {erreur && (
          <div className="rounded-xl p-3 mb-3" style={{ background: "#FBE4E1" }}>
            <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>{erreur}</p>
          </div>
        )}

        {chargement && (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>Chargement...</p>
        )}

        {!chargement && paiements.length === 0 && (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>
            Aucun paiement en attente.
          </p>
        )}

        {!chargement && paiements.length > 0 && (
          <div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            {paiements.map((p, i) => (
              <div key={p.id} className="px-4 py-3.5" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 700, letterSpacing: "0.04em" }}>
                    {p.reference}
                  </p>
                  <span className="text-[11px] px-2 py-0.5 rounded-full"
                    style={{ background: "#FBEEDD", color: "#B8792A", fontWeight: 600 }}>
                    {p.statut}
                  </span>
                </div>
                <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>
                  {p.fournisseur} · {p.plan} · {p.montant_usd} $ · {p.devise}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>
                  {p.email || "—"} · Exploitation #{p.exploitation ?? "—"} · {new Date(p.created_at).toLocaleString("fr-FR")}
                </p>
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={() => confirmer(p)} disabled={enCours === p.id}
                    className="flex-1 rounded-xl py-2.5"
                    style={{ background: enCours === p.id ? "#C9C9BE" : "#1F4A3D" }}>
                    <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
                      {enCours === p.id ? "..." : "Confirmer"}
                    </span>
                  </button>
                  <button type="button" onClick={() => refuser(p)} disabled={enCours === p.id}
                    className="flex-1 rounded-xl py-2.5"
                    style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                    <span className="text-[13px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Refuser</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function AppGate({ Screen }) {
  const { user, chargement } = useAuth();
  if (chargement) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#FAFAF7" }}>
        <p className="text-[13px]" style={{ color: "#8C8C82" }}>Chargement...</p>
      </div>
    );
  }
  return !user ? <Auth /> : <Screen />;
}

/* ---------------------------------------------
   PALETTE — épurée, agri-tech
   bg        #FAFAF7  (blanc cassé)
   ink       #24261F  (gris ardoise / texte)
   forest    #1F4A3D  (vert forêt — accent principal)
   sage      #8FBC94  (vert tendre — statuts positifs)
   saffron   #E8A33D  (safran — alertes / priorité, usage rare)
   line      #E7E5DD  (bordures)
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
    pepiniere: [],
    phyto: [],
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
    pepiniere: [],
    phyto: [],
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
/* ---------------- COMPOSANTS DE BASE ---------------- */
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
  const { filiere, config } = useFiliere();
  const { role } = useAuth(); 
  const [stats, setStats] = useState({ surface: 0, recolteMois: 0, recoltePrec: 0, nbUnites: 0, equipePresent: 0, equipeTotal: 0 });
  const [charge, setCharge] = useState(true);

  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const explId = await getExploitationId();
        if (!explId || annule) { setCharge(false); return; }
        const [uRes, sRes, eRes] = await Promise.all([
          supabase.from("unites").select("surface").eq("exploitation", explId).eq("filiere", filiere),
          supabase.from("sorties").select("qte, date_sortie").eq("filiere", filiere),
          supabase.from("equipe").select("present").eq("exploitation", explId),
        ]);

        // Surface en ha (parsing tolérant, autres unités → 0 pour l'instant)
        const listeU = (uRes.data || []);
        const surface = listeU.reduce((acc, u) => {
          const m = String(u.surface || "").match(/([\d.,]+)\s*ha/i);
          if (!m) return acc;
          const val = parseFloat(m[1].replace(",", "."));
          return acc + (isNaN(val) ? 0 : val);
        }, 0);

        // Récolte par mois : on regroupe les sorties par nom de mois (fr)
        const nomMois = (src) => src ? String(src).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
        const moisCourant = nomMois(new Date().toLocaleDateString("fr-FR", { month: "long" })).slice(0, 4);
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        const moisPrec = nomMois(d.toLocaleDateString("fr-FR", { month: "long" })).slice(0, 4);

        const sommeParMois = (moisCle) => (sRes.data || []).reduce((acc, s) => {
          const ds = nomMois(s.date_sortie);
          if (!ds.includes(moisCle)) return acc;
          const m = String(s.qte || "").match(/([\d.,]+)/);
          if (!m) return acc;
          const val = parseFloat(m[1].replace(",", "."));
          return acc + (isNaN(val) ? 0 : val);
        }, 0);

        const recolteMois = sommeParMois(moisCourant);
        const recoltePrec = sommeParMois(moisPrec);

        // Équipe
        const eq = eRes.data || [];
        const equipePresent = eq.filter((e) => e.present).length;
        const equipeTotal = eq.length;

        if (!annule) {
          setStats({
            surface: +surface.toFixed(1),
            recolteMois: Math.round(recolteMois || 0),
            recoltePrec: Math.round(recoltePrec || 0),
            nbUnites: listeU.length,
            equipePresent,
            equipeTotal,
          });
          setCharge(false);
        }
      } catch (e) {
        if (!annule) setCharge(false);
      }
    })();
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filiere]);

  // Calcul du % de variation (null si non calculable)
  const variation = stats.recoltePrec > 0
    ? Math.round(((stats.recolteMois - stats.recoltePrec) / stats.recoltePrec) * 100)
    : null;
  const variationTxt = variation === null ? null : `${variation >= 0 ? "+" : ""}${variation}%`;
  const variationColor = variation === null ? "#1F4A3D" : (variation >= 0 ? "#1F4A3D" : "#C24A3D");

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
         {false && ( 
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
          <StatCard
            label={t("stat_surface")}
            value={charge ? "…" : `${stats.surface} ha`}
            sub={charge ? "" : `${stats.nbUnites} ${t(config.unitesKey).toLowerCase()}`}
          />
          <StatCard
            label={t("stat_recolte_mois")}
            value={charge ? "…" : `${stats.recolteMois} kg`}
            sub={variationTxt || ""}
            accent={variationColor}
          />
        </div>
        <div className="flex gap-3 mb-6">
          <StatCard
            label={t("stat_equipe")}
            value={charge ? "…" : `${stats.equipePresent}/${stats.equipeTotal}`}
            sub={t("stat_presents")}
          />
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
                     { key: "boutique", label: t("titre_boutique"), icon: ShoppingBag, desc: t("desc_boutique"), interditAgronome: true },
            { key: "inventaire", label: t("titre_inventaire"), icon: Boxes, desc: t("desc_inventaire") },
          ].filter((m) => !(m.interditAgronome && role === "agronome")).map((m) => ( 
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
/* ---------------- PARCELLES — CONNECTÉ SUPABASE (PHASE 1) ---------------- */
async function getExploitationId() {
  // Bloc 4b/8 — lit l'exploitation de l'utilisateur connecté via son profil.
  // Ne crée plus d'exploitation : la création est faite à l'inscription (bloc 4/8).
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user || null;
    if (!user) {
      console.error("getExploitationId : aucun utilisateur connecté.");
      return null;
    }
    const { data, error } = await supabase
      .from("profils")
      .select("exploitation")
      .eq("id", user.id)
      .limit(1);
    if (error) {
      alert("Erreur Supabase (profil exploitation) : " + error.message);
      return null;
    }
    const expl = data && data[0] ? data[0].exploitation : null;
    if (!expl) {
      console.error("getExploitationId : profil sans exploitation. Reconnecte-toi pour que le profil soit recréé.");
      return null;
    }
    return expl;
  } catch (e) {
    console.error("getExploitationId : erreur inattendue :", e);
    return null;
  }
}function LotForm({ initial, onClose, onSave, isPepiniere, nomsExistants }) {
  const { t } = useLang();
  const [nom, setNom]             = useState(initial?.nom || "");
  const [variete, setVariete]     = useState(initial?.variete || "");
  const [stade, setStade]         = useState(initial?.stade || "");
  const [surface, setSurface]     = useState(initial?.surface || "");
  const [traitement, setTraitement] = useState(initial?.traitement || "");
  const [date, setDate]           = useState(initial?.date || "");

  const listeNoms = Array.isArray(nomsExistants) ? nomsExistants : [];
  const nomActuel = (initial?.nom || "").trim().toLowerCase();
  const nomSaisi  = nom.trim().toLowerCase();
  const estDoublon = nomSaisi !== "" && nomSaisi !== nomActuel && listeNoms.some((n) => (n || "").trim().toLowerCase() === nomSaisi);

  const valide = nom.trim() && stade.trim() && surface.trim() && !estDoublon;

  const submit = () => {
    if (!valide) return;
    onSave({
      ...(initial || {}),
      nom: nom.trim(),
      variete: variete.trim(),
      stade: stade.trim(),
      surface: surface.trim(),
      traitement: traitement.trim(),
      date: date.trim(),
    });
  };

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54",
    letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = { width: "100%", marginTop: 6, padding: "11px 12px",
    borderRadius: 12, border: "1px solid #E7E5DD", background: "#FAFAF7",
    fontSize: 14, color: "#24261F" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
         style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }}
           onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
            {initial ? t("modifier") : (isPepiniere ? t("ajouter_lot_semis") : t("ajouter_parcelle"))}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5">
            <X size={20} color="#5C5C54" />
          </button>
        </div>

        <label style={fieldLabel}>{t("nom_parcelle")}</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)}
               placeholder={isPepiniere ? "ex. Germoir 8" : "ex. Parcelle 8"}
               style={{ ...inputStyle, border: estDoublon ? "1px solid #C24A3D" : "1px solid #E7E5DD" }}
               autoFocus />
        {estDoublon && (
          <p className="text-[11px] mt-1" style={{ color: "#C24A3D" }}>Ce nom est déjà utilisé</p>
        )}

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("culture")}</label>
        <input value={variete} onChange={(e) => setVariete(e.target.value)}
               placeholder="ex. Arabica Bourbon" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("vigueur_lot")}</label>
        <input value={stade} onChange={(e) => setStade(e.target.value)}
               placeholder="ex. Maturation" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("surface")}</label>
        <input value={surface} onChange={(e) => setSurface(e.target.value)}
               placeholder={isPepiniere ? "ex. 800 plants" : "ex. 1.8 ha"} style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("dernier_traitement")}</label>
        <input value={traitement} onChange={(e) => setTraitement(e.target.value)}
               placeholder="ex. Il y a 2 jours" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("date")}</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />

        <button onClick={submit} disabled={!valide}
          className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
            {initial ? t("enregistrer") : (isPepiniere ? t("ajouter_lot_semis") : t("ajouter_parcelle"))}
          </span>
        </button>
      </div>
    </div>
  );
}
function Parcelles({ nav }) {
  const { t } = useLang();
  const { filiere, config } = useFiliere();
  const [unites, setUnites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [detailsFor, setDetailsFor] = useState(null);
  const [formFor, setFormFor] = useState(null);

  const verger = {
    agriculture: PARCELLES,
    pisciculture: BASSINS,
    elevage: ENCLOS,
  };
  const suffixeNouveau = {
    agriculture: "Parcelle",
    pisciculture: "Bassin",
    elevage: "Enclos",
  };

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      let { data, error } = await supabase
        .from("unites")
        .select("id, nom, variete, surface, stade, sante, traitement, date, zone, filiere, exploitation, type, image_url")
        .eq("filiere", filiere)
        .eq("type", "production");
      if (error) { setChargement(false); alert("Erreur Supabase (lecture unites) : " + error.message); return; }

      if (!data || data.length === 0) {
        const aSemer = verger[filiere].map((u) => ({
          filiere, exploitation: explId, type: "production", nom: u.nom, variete: u.variete, surface: u.surface,
          stade: u.stade, sante: u.sante, traitement: u.traitement,
        }));
        const ins = await supabase.from("unites").insert(aSemer);
        if (ins.error) { setChargement(false); alert("Erreur Supabase (semis démo) : " + ins.error.message); return; }
        ({ data, error } = await supabase
          .from("unites")
          .select("id, nom, variete, surface, stade, sante, traitement, date, zone, filiere, exploitation, type, image_url")
          .eq("filiere", filiere)
          .eq("type", "production"));
        if (error) { setChargement(false); alert("Erreur Supabase (relecture) : " + error.message); return; }
      }

      if (!annule) {
        setUnites((data || []).map((u) => ({
          ...u,
          zone: Array.isArray(u.zone) ? u.zone : (typeof u.zone === "string" ? JSON.parse(u.zone) : null),
        })));
        setChargement(false);
      }
    })();
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filiere]);
   const ouvrirAjout = () => setFormFor("new");
   const ouvrirModif = (unite) => { setDetailsFor(null); setFormFor(unite); };
    const enregistrerForm = async (data) => {
    const explId = await getExploitationId();
    if (!explId) return;
    if (formFor === "new") {
      // Générer un nom unique si le champ Nom est vide (sinon on prend le nom saisi)
      let nom;
      if (data.nom && data.nom.trim()) {
        nom = data.nom.trim();
      } else {
        const prefixe = suffixeNouveau[filiere];
        const pris = new Set(unites.map((u) => (u.nom || "").trim().toLowerCase()));
        let n = 1;
        while (pris.has(`${prefixe} ${n}`.toLowerCase())) n++;
        nom = `${prefixe} ${n}`;
      }
      const variete = data.variete && data.variete.trim() ? data.variete.trim() : "—";
      const { data: ins, error } = await supabase
        .from("unites")
        .insert({
          filiere, exploitation: explId, type: "production",
          nom, variete,
          surface: data.surface, stade: data.stade,
          traitement: data.traitement, date: data.date,
          sante: 80,
        })
        .select();
      if (error) { alert("Erreur Supabase (ajout) : " + error.message); return; }
      if (ins && ins[0]) setUnites([...unites, ins[0]]);
    } else {
      const id = formFor.id;
      const { error } = await supabase.from("unites").update({
        nom: data.nom, variete: data.variete,
        stade: data.stade, surface: data.surface,
        traitement: data.traitement, date: data.date,
      }).eq("id", id);
      if (error) { alert("Erreur Supabase (modif) : " + error.message); return; }
      setUnites(unites.map((u) => u.id === id ? { ...u, ...data } : u));
    }
    setFormFor(null);
  };
  const d = unites.find((x) => x.id === detailsFor);
  const uniteEnEdition = formFor === "new" ? null : (unites.find((x) => x.id === formFor?.id) || formFor);

  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title={t(config.unitesKey)} onBack={() => nav("dashboard")} />
      <div className="px-5">
        <button
          onClick={() => nav("carte")}
          className="w-full rounded-2xl p-3.5 mb-4 flex items-center justify-between"
          style={{ background: "#1F4A3D" }}>
          <div className="flex items-center gap-2.5">
            <MapIcon size={18} color="#FAFAF7" />
            <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("voir_carte")}</span>
          </div>
          <ChevronRight size={16} color="#B9D3C4" />
        </button>

        {chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        {unites.map((pc) => (
          <button
            key={pc.id}
            onClick={() => setDetailsFor(pc.id)}
            className="w-full text-left rounded-2xl p-4 mb-3 active:scale-[0.99] transition-transform block"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {pc.image_url ? (
                  <img src={pc.image_url} alt={pc.nom}
                    style={{ width: 44, height: 44, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                ) : (
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
                    <span style={{ fontFamily: "'Fraunces', serif", color: "#1F4A3D", fontWeight: 700, fontSize: 14 }}>
                      {(typeof pc.id === "string" ? pc.id.slice(-2) : "").toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
                  <p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full shrink-0" style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}>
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
          </button>
        ))}

        <button
          onClick={ouvrirAjout}
          className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
          style={{ background: "#24261F" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
            {t("ajouter_parcelle")}
          </span>
        </button>
      </div>

      {d && !formFor && (
        <DetailUnite unite={d}
          onEdit={() => ouvrirModif(d)}
          onClose={() => setDetailsFor(null)}
          onDeleted={(id) => setUnites((prev) => prev.filter((x) => x.id !== id))}
          hideZone={true} />
      )}
          {formFor && (
        <LotForm
          initial={formFor === "new" ? null : lotEnEdition}
          onClose={() => setFormFor(null)}
          onSave={enregistrerForm}
          isPepiniere={true}
           nomsExistants={unites.map((u) => u.nom)}
        />
      )}
    </div>
  );
}
const MAP_W = 260, MAP_H = 260;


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
function DetailUnite({ unite, onTracer, onEdit, onClose, onDeleted, hideZone }) {
  const { t } = useLang();
  const [confirmSuppr, setConfirmSuppr] = useState(false);
  const [suppression, setSuppression] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const supprimer = async () => {
    if (suppression) return;
    setSuppression(true);
    try {
      const { error } = await supabase.from("unites").delete().eq("id", unite.id);
      if (error) throw error;
      if (onDeleted) onDeleted(unite.id);
      onClose();
    } catch (e) {
      alert("Erreur Supabase (supprimer unite) : " + (e.message || JSON.stringify(e)));
    } finally { setSuppression(false); }
  };

  const ligne = (label, valeur) => (
    <div className="flex items-center justify-between py-2.5" style={{ borderTop: "1px solid #EFEEE8" }}>
      <span className="text-[12px]" style={{ color: "#8C8C82" }}>{label}</span>
      <span className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{valeur}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }}
        onClick={(e) => e.stopPropagation()}>

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 21, fontWeight: 600, color: "#24261F" }}>{unite.nom}</h2>
            <p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{unite.variete}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <UnitePhoto unite={unite} onClose={onClose} />

             {!hideZone && unite.zone && unite.zone.length >= 3 && (
          <div className="mt-4">
            <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width="100%" height={160} className="rounded-2xl" style={{ display: "block", border: "1px solid #E7E5DD" }}>
              <TerrainBg />
              <polygon points={polyToPoints(unite.zone)} fill="#1F4A3D" fillOpacity="0.35" stroke="#1F4A3D" strokeWidth="2" />
            </svg>
          </div>
        )}

        <div className="rounded-2xl p-4 mt-4" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
          {ligne(t("vigueur_lot"), unite.stade)}
          {ligne(t("surface"), unite.surface)}
          {ligne(t("dernier_traitement"), unite.traitement)}
          {ligne(t("date"), unite.date || "—")}
          <div className="pt-3" style={{ borderTop: "1px solid #EFEEE8" }}>
            <div className="flex items-center justify-between mb-1">
              <p className="text-[11px]" style={{ color: "#1F4A3D" }}>{t("vigueur_lot")}</p>
              <p className="text-[12px] font-semibold" style={{ color: "#24261F" }}>{unite.sante}%</p>
            </div>
            <SanteBar value={unite.sante} />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {onEdit && (
            <button type="button" onClick={onEdit}
              className="w-full rounded-xl py-3 flex items-center justify-center gap-2"
              style={{ background: "#1F4A3D" }}>
              <Pencil size={15} color="#FAFAF7" />
              <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("modifier")}</span>
            </button>
          )}

          {onTracer && (
            <button type="button" onClick={onTracer}
              className="w-full rounded-xl py-3 flex items-center justify-center gap-2"
              style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <MapIcon size={15} color="#1F4A3D" />
              <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
                {unite.zone && unite.zone.length >= 3 ? t("modifier_contour") : t("tracer_contour")}
              </span>
            </button>
          )}

          {!confirmSuppr ? (
            <button type="button" onClick={() => setConfirmSuppr(true)} disabled={suppression}
              className="w-full rounded-xl py-3 flex items-center justify-center gap-2"
              style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <X size={16} color="#C0392B" />
              <span className="text-[13px]" style={{ color: "#C0392B", fontWeight: 600 }}>
                {suppression ? "Suppression..." : "Supprimer cette unité"}
              </span>
            </button>
          ) : (
            <div>
              <p className="text-[13px] mb-3 text-center" style={{ color: "#24261F" }}>
                Supprimer définitivement « {unite.nom} » ?
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={supprimer} disabled={suppression}
                  className="flex-1 rounded-xl py-2.5 text-[13px]"
                  style={{ background: "#C0392B", color: "#FAFAF7", fontWeight: 600 }}>
                  {suppression ? "..." : "Oui, supprimer"}
                </button>
                <button type="button" onClick={() => setConfirmSuppr(false)} disabled={suppression}
                  className="flex-1 rounded-xl py-2.5 text-[13px]"
                  style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F", fontWeight: 600 }}>
                  Non
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function polyToPoints(zone) {
  return zone.map(([x, y]) => `${x},${y}`).join(" ");
}

function TerrainBg() {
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
function Pepiniere({ nav }) {
  const { t } = useLang();
  const [lots, setLots] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [detailsFor, setDetailsFor] = useState(null);
  const [formFor, setFormFor] = useState(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      let { data, error } = await supabase
        .from("unites")
        .select("id, nom, variete, surface, stade, sante, traitement, date, zone, filiere, exploitation, type, image_url")
        .eq("filiere", "agriculture")
        .eq("type", "pepiniere");
      if (error) { setChargement(false); alert("Erreur Supabase (lecture pepiniere) : " + error.message); return; }

      if (!data || data.length === 0) {
        const aSemer = PEPINIERE.map((u) => ({
          filiere: "agriculture", exploitation: explId, type: "pepiniere",
          nom: u.nom, variete: u.variete, surface: u.surface,
          stade: u.stade, sante: u.sante, traitement: u.traitement,
        }));
        const ins = await supabase.from("unites").insert(aSemer);
        if (ins.error) { setChargement(false); alert("Erreur Supabase (semis pepiniere) : " + ins.error.message); return; }
        ({ data, error } = await supabase
          .from("unites")
          .select("id, nom, variete, surface, stade, sante, traitement, date, zone, filiere, exploitation, type, image_url")
          .eq("filiere", "agriculture")
          .eq("type", "pepiniere"));
        if (error) { setChargement(false); alert("Erreur Supabase (relecture pepiniere) : " + error.message); return; }
      }

      if (!annule) {
        setLots(data || []);
        setChargement(false);
      }
    })();
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ouvrirAjout = () => setFormFor("new");
  const ouvrirModif = (unite) => { setDetailsFor(null); setFormFor(unite); };
    const enregistrerForm = async (data) => {
    const explId = await getExploitationId();
    if (!explId) return;
    if (formFor === "new") {
      // Générer un nom unique si le champ Nom est vide
      let nom;
      if (data.nom && data.nom.trim()) {
        nom = data.nom.trim();
      } else {
        const pris = new Set(lots.map((l) => (l.nom || "").trim().toLowerCase()));
        let n = 1;
        while (pris.has(`Germoir ${n}`.toLowerCase())) n++;
        nom = `Germoir ${n}`;
      }
      const variete = data.variete && data.variete.trim() ? data.variete.trim() : "—";
      const { data: ins, error } = await supabase
        .from("unites")
        .insert({
          filiere: "agriculture", exploitation: explId, type: "pepiniere",
          nom, variete,
          surface: data.surface, stade: data.stade,
          traitement: data.traitement, date: data.date,
          sante: 80,
        })
        .select();
      if (error) { alert("Erreur Supabase (ajout lot) : " + error.message); return; }
      if (ins && ins[0]) setLots([...lots, ins[0]]);
    } else {
      const id = formFor.id;
      const { error } = await supabase.from("unites").update({
        nom: data.nom, variete: data.variete,
        stade: data.stade, surface: data.surface,
        traitement: data.traitement, date: data.date,
      }).eq("id", id);
      if (error) { alert("Erreur Supabase (modif lot) : " + error.message); return; }
      setLots(lots.map((l) => l.id === id ? { ...l, ...data } : l));
    }
    setFormFor(null);
  };
  const d = lots.find((x) => x.id === detailsFor);
  const lotEnEdition = formFor === "new" ? null : (lots.find((x) => x.id === formFor?.id) || formFor);

  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title={t("titre_pepiniere")} onBack={() => nav("dashboard")} />
      <div className="px-5">
        {chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        {lots.map((pc) => (
          <button key={pc.id} onClick={() => setDetailsFor(pc.id)}
            className="w-full text-left rounded-2xl p-4 mb-3 active:scale-[0.99] transition-transform block"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {pc.image_url ? (
                  <img src={pc.image_url} alt={pc.nom}
                    style={{ width: 44, height: 44, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                ) : (
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#EAF2EA" }}>
                    <Sprout size={18} color="#1F4A3D" />
                  </div>
                )}
                <div>
                  <p style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 600, fontSize: 16 }}>{pc.nom}</p>
                  <p className="text-[12px]" style={{ color: "#1F4A3D" }}>{pc.variete}</p>
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full shrink-0" style={{ background: "#EAF2EA", color: "#1F4A3D", fontWeight: 600 }}>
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
          </button>
        ))}

        <button onClick={ouvrirAjout}
          className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
          style={{ background: "#24261F" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("ajouter_lot_semis")}</span>
        </button>
      </div>

      {d && !formFor && (
        <DetailUnite unite={d}
          onEdit={() => ouvrirModif(d)}
          onClose={() => setDetailsFor(null)}
          onDeleted={(id) => setLots((prev) => prev.filter((x) => x.id !== id))}
          hideZone={true} />
      )}
          {formFor && (
        <LotForm
          initial={formFor === "new" ? null : lotEnEdition}
          onClose={() => setFormFor(null)}
          onSave={enregistrerForm}
          isPepiniere={true}
          nomsExistants={lots.map((l) => l.nom)}
        />
      )}
    </div>
  );
}

/* ---------------- PHYTOSANITAIRE ---------------- */
function UtilisationForm({ produits, onClose, onSave }) {
  const { t } = useLang();
     const [confirmSuppr, setConfirmSuppr] = useState(false);
  const [suppression, setSuppression] = useState(false);

  const supprimer = async () => {
    if (suppression) return;
    setSuppression(true);
    try {
      const { error } = await supabase.from("unites").delete().eq("id", unite.id);
      if (error) throw error;
      if (onDeleted) onDeleted(unite.id);
      onClose();
    } catch (e) {
      alert("Erreur Supabase (supprimer unite) : " + (e.message || JSON.stringify(e)));
    } finally { setSuppression(false); }
  };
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
    const prod = produits.find((p) => p.nom === produit);
    onSave({
      produit,
      produit_id: prod ? prod.id : null,
      qte: qte.trim(),
      lot,
      date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
    });
  };

    return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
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
            <input value={qte} onChange={(e) => setQte(e.target.value)} placeholder="ex. 1.5 L" style={inputStyle} autoFocus />
          </div>
          <div>
            <label style={fieldLabel}>{t(config.uniteKey)}</label>
            <select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
              {config.unites.map((u) => <option key={u.id} value={u.nom}>{u.nom}</option>)}
            </select>
          </div>
        </div>

        <button onClick={submit} disabled={!qte.trim()} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: qte.trim() ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
        </button>
      </div>
    </div>
  );
}
function UtilisationDetail({ utilisation, produits, onClose, onModifier, onSupprimer }) {
  const { t } = useLang();
  const { config } = useFiliere();
  const [produit, setProduit] = useState(utilisation.produit_nom || "");
  const [qte, setQte] = useState(utilisation.qte || "");
  const [lot, setLot] = useState(utilisation.lot || "");
  const [date, setDate] = useState(utilisation.date_util || "");
  const [confirmer, setConfirmer] = useState(false);

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };
  const valide = qte.trim() !== "" && !isNaN(parseFloat(qte.replace(",", ".")));

  const enregistrer = () => {
    if (!valide) return;
    const prod = produits.find((p) => p.nom === produit);
    onModifier(utilisation, {
      produit_nom: produit,
      produit_id: prod ? prod.id : utilisation.produit_id,
      qte: qte.trim(),
      lot,
      date_util: date,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>Utilisation</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <label style={fieldLabel}>{t("produit")}</label>
        <select value={produit} onChange={(e) => setProduit(e.target.value)} style={inputStyle}>
          {produits.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
        </select>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label style={fieldLabel}>{t("quantite_utilisee")}</label>
            <input value={qte} onChange={(e) => setQte(e.target.value)} placeholder="ex. 1.5 L" style={inputStyle} />
          </div>
          <div>
            <label style={fieldLabel}>{t(config.uniteKey)}</label>
            <select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
              {config.unites.map((u) => <option key={u.id} value={u.nom}>{u.nom}</option>)}
            </select>
          </div>
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Date</label>
        <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="ex. 24 août" style={inputStyle} />

        <button onClick={enregistrer} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Enregistrer les modifications</span>
        </button>

        {!confirmer ? (
          <button onClick={() => setConfirmer(true)} className="w-full rounded-2xl py-3 mt-3"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <span className="text-[13px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Supprimer cette utilisation</span>
          </button>
        ) : (
          <div className="mt-3 rounded-xl p-3" style={{ background: "#FBE4E1" }}>
            <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Confirmer la suppression ?</p>
            <div className="flex gap-2 mt-2">
              <button onClick={() => onSupprimer(utilisation)} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#C24A3D" }}>
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Supprimer</span>
              </button>
              <button onClick={() => setConfirmer(false)} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Annuler</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LotsProduit({ produit, onClose }) {
  const { t } = useLang();
  const [lots, setLots] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [edition, setEdition] = useState(false);
  const [lotId, setLotId] = useState(null);
  const [lot, setLot] = useState({ numero_lot: "", quantite: "", unite: produit.unite || "L", date_achat: "", date_peremption: "" });
  const [supprimerId, setSupprimerId] = useState(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      const { data, error } = await supabase
        .from("lots_phyto")
        .select("id, numero_lot, quantite, unite, date_achat, date_peremption")
        .eq("produit_id", produit.id)
        .order("id", { ascending: false });
      if (error) { setChargement(false); alert("Erreur Supabase (lots) : " + error.message); return; }
      if (!annule) { setLots(data || []); setChargement(false); }
    })();
    return () => { annule = true; };
  }, [produit]);

  const editer = (l) => {
    if (l) {
      setLotId(l.id);
      setLot({ numero_lot: l.numero_lot || "", quantite: String(l.quantite ?? ""), unite: l.unite || "L", date_achat: l.date_achat || "", date_peremption: l.date_peremption || "" });
    } else {
      setLotId(null);
      setLot({ numero_lot: "", quantite: "", unite: produit.unite || "L", date_achat: "", date_peremption: "" });
    }
    setEdition(true);
  };

  const enregistrer = async () => {
    const valide = lot.quantite !== "" && !isNaN(Number(lot.quantite));
    if (!valide) return;
    const explId = await getExploitationId();
    if (!explId) return;
    const payload = {
      exploitation: explId,
      produit_id: produit.id,
      numero_lot: lot.numero_lot.trim() || "—",
      quantite: Number(lot.quantite),
      unite: lot.unite.trim() || "L",
      date_achat: lot.date_achat || null,
      date_peremption: lot.date_peremption || null,
    };
    if (lotId) {
      const { error } = await supabase.from("lots_phyto").update(payload).eq("id", lotId);
      if (error) { alert("Erreur Supabase (modif lot) : " + error.message); return; }
      setLots(lots.map((l) => l.id === lotId ? { ...l, ...payload } : l));
    } else {
      const { data, error } = await supabase.from("lots_phyto").insert(payload).select();
      if (error) { alert("Erreur Supabase (ajout lot) : " + error.message); return; }
      if (data && data[0]) setLots([data[0], ...lots]);
    }
    setEdition(false);
    setLotId(null);
  };

  const supprimer = async (id) => {
    const { error } = await supabase.from("lots_phyto").delete().eq("id", id);
    if (error) { alert("Erreur Supabase (suppression lot) : " + error.message); return; }
    setLots(lots.filter((l) => l.id !== id));
    setSupprimerId(null);
  };

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };

  const total = lots.reduce((s, l) => s + Number(l.quantite || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }}
        onClick={(e) => e.stopPropagation()}>

        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: "#24261F" }}>Lots — {produit.nom}</h2>
            <p className="text-[11px] mt-0.5" style={{ color: "#1F4A3D" }}>Total en stock : {total} {produit.unite}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        {chargement && <p className="text-[13px] text-center py-4" style={{ color: "#8C8C82" }}>{t("chargement")}</p>}

        {!chargement && lots.length === 0 && (
          <p className="text-[13px] text-center py-4" style={{ color: "#8C8C82" }}>Aucun lot pour ce produit.</p>
        )}

        {!edition && lots.map((l) => (
          <div key={l.id} className="rounded-xl p-3 mb-2 flex items-center justify-between"
            style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
            <div className="min-w-0">
              <p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{l.numero_lot || "—"}</p>
              <p className="text-[11px]" style={{ color: "#5C5C54" }}>
                {l.quantite} {l.unite}
                {l.date_achat ? ` · achat ${l.date_achat}` : ""}
                {l.date_peremption ? ` · péremp. ${l.date_peremption}` : ""}
              </p>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button onClick={() => editer(l)} className="p-1.5 rounded-full active:bg-black/5" title="Modifier">
                <Pencil size={14} color="#1F4A3D" />
              </button>
              {supprimerId === l.id ? (
                <>
                  <button onClick={() => supprimer(l.id)} className="text-[11px] px-2 py-1 rounded-full"
                    style={{ background: "#C24A3D", color: "#FAFAF7", fontWeight: 600 }}>Oui</button>
                  <button onClick={() => setSupprimerId(null)} className="text-[11px] px-2 py-1 rounded-full"
                    style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#5C5C54", fontWeight: 600 }}>Non</button>
                </>
              ) : (
                <button onClick={() => setSupprimerId(l.id)} className="p-1.5 rounded-full active:bg-black/5" title="Supprimer">
                  <X size={14} color="#C24A3D" />
                </button>
              )}
            </div>
          </div>
        ))}

        {edition && (
          <div className="rounded-xl p-3 mb-3" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
            <p className="text-[12px] mb-2" style={{ color: "#24261F", fontWeight: 600 }}>
              {lotId ? "Modifier le lot" : "Nouveau lot"}
            </p>
            <label style={fieldLabel}>Numéro de lot</label>
            <input value={lot.numero_lot} onChange={(e) => setLot({ ...lot, numero_lot: e.target.value })} placeholder="ex. LOT-2026-01" style={inputStyle} />

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label style={fieldLabel}>Quantité</label>
                <input value={lot.quantite} onChange={(e) => setLot({ ...lot, quantite: e.target.value })} type="number" step="0.01" style={inputStyle} />
              </div>
              <div>
                <label style={fieldLabel}>Unité</label>
                <input value={lot.unite} onChange={(e) => setLot({ ...lot, unite: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label style={fieldLabel}>Date d'achat</label>
                <input type="date" value={lot.date_achat} onChange={(e) => setLot({ ...lot, date_achat: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={fieldLabel}>Date de péremption</label>
                <input type="date" value={lot.date_peremption} onChange={(e) => setLot({ ...lot, date_peremption: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={() => { setEdition(false); setLotId(null); }} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Annuler</span>
              </button>
              <button onClick={enregistrer} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#1F4A3D" }}>
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Enregistrer</span>
              </button>
            </div>
          </div>
        )}

        {!edition && (
          <button onClick={() => editer(null)} className="w-full rounded-2xl py-3 mt-2 flex items-center justify-center gap-2"
            style={{ background: "#1F4A3D" }}>
            <Plus size={15} color="#FAFAF7" />
            <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter un lot</span>
          </button>
        )}
      </div>
    </div>
  );
}

function ProduitForm({ produit, onClose, onSave }) {
  const { t } = useLang();
  const [nom, setNom] = useState(produit.nom || "");
  const [unite, setUnite] = useState(produit.unite || "L");
  const [stock, setStock] = useState(String(produit.stock ?? ""));
  const [seuil, setSeuil] = useState(String(produit.seuil ?? ""));

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };

  const valide = nom.trim() && stock.trim() !== "" && !isNaN(Number(stock));

  const submit = () => {
    if (!valide) return;
    onSave({
      id: produit.id,
      nom: nom.trim(),
      unite: unite.trim() || "L",
      stock: Number(stock),
      seuil: seuil === "" ? 0 : Number(seuil),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }}
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>Modifier le produit</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <label style={fieldLabel}>{t("produit")}</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} style={inputStyle} />

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label style={fieldLabel}>Unité</label>
            <input value={unite} onChange={(e) => setUnite(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={fieldLabel}>{t("stock_disponible")}</label>
            <input value={stock} onChange={(e) => setStock(e.target.value)} type="number" step="0.01" style={inputStyle} />
          </div>
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("seuil_alerte")}</label>
        <input value={seuil} onChange={(e) => setSeuil(e.target.value)} type="number" step="0.01" style={inputStyle} />

        <button onClick={submit} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Enregistrer les modifications</span>
        </button>
      </div>
    </div>
  );
}

function Phytosanitaire({ nav }) {
  const { t } = useLang();
  const [produits, setProduits] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [chargement, setChargement] = useState(true);
   const [showForm, setShowForm] = useState(false);
   const [produitModif, setProduitModif] = useState(null);
   const [produitNouveau, setProduitNouveau] = useState(false); 
     const [utilModif, setUtilModif] = useState(null);
  const [lotsPour, setLotsPour] = useState(null);
  const [confirmSupprProduit, setConfirmSupprProduit] = useState(null) 
  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      let { data: prods, error: errP } = await supabase
        .from("produits_phyto")
        .select("id, nom, unite, stock, seuil")
        .eq("exploitation", explId)
        .order("id");
      if (errP) { setChargement(false); alert("Erreur Supabase (produits_phyto) : " + errP.message); return; }
      const { data: utils, error: errU } = await supabase
        .from("utilisations_phyto")
        .select("id, produit_id, produit_nom, qte, lot, date_util")
        .eq("exploitation", explId)
        .order("id", { ascending: false });
      if (errU) { setChargement(false); alert("Erreur Supabase (utilisations_phyto) : " + errU.message); return; }
      if (!annule) {
        setProduits(prods || []);
        setHistorique(utils || []);
        setChargement(false);
      }
    })();
    return () => { annule = true; };
  }, []);

  const enregistrer = async (u) => {
    const explId = await getExploitationId();
    if (!explId) return;

    const { data: ins, error: errI } = await supabase
      .from("utilisations_phyto")
      .insert({
        exploitation: explId,
        produit_id: u.produit_id,
        produit_nom: u.produit,
        qte: u.qte,
        lot: u.lot,
        date_util: u.date,
      })
      .select();
    if (errI) { alert("Erreur Supabase (ajout utilisation) : " + errI.message); return; }

    const prod = produits.find((p) => p.nom === u.produit);
    let nouveauxProduits = produits;
    if (prod) {
      const valeur = parseFloat(u.qte.replace(",", "."));
      if (!isNaN(valeur)) {
        const nouveauStock = Math.max(0, +(Number(prod.stock) - valeur).toFixed(2));
        const { error: errU } = await supabase
          .from("produits_phyto")
          .update({ stock: nouveauStock })
          .eq("id", prod.id);
        if (errU) { alert("Erreur Supabase (maj stock) : " + errU.message); return; }
        nouveauxProduits = produits.map((p) =>
          p.id === prod.id ? { ...p, stock: nouveauStock } : p
        );
      }
    }

    setProduits(nouveauxProduits);
    if (ins && ins[0]) setHistorique([ins[0], ...historique]);
    setShowForm(false);
  };
    const ajouterProduit = async (p) => {
    const explId = await getExploitationId();
    if (!explId) return;
    const { data, error } = await supabase
      .from("produits_phyto")
      .insert({
        exploitation: explId,
        nom: p.nom,
        unite: p.unite,
        stock: p.stock,
        seuil: p.seuil,
      })
      .select();
    if (error) { alert("Erreur Supabase (ajout produit) : " + error.message); return; }
    if (data && data[0]) setProduits([...produits, data[0]]);
    setProduitNouveau(false);
  };

  const modifierProduit = async (p) => {
  
    const { error } = await supabase
      .from("produits_phyto")
      .update({ nom: p.nom, unite: p.unite, stock: p.stock, seuil: p.seuil })
      .eq("id", p.id);
    if (error) { alert("Erreur Supabase (modif produit) : " + error.message); return; }
    setProduits(produits.map((x) => x.id === p.id ? { ...x, ...p } : x));
    setProduitModif(null);
  };
  const supprimerProduit = async (id) => {
    const { error } = await supabase.from("produits_phyto").delete().eq("id", id);
    if (error) { alert("Erreur Supabase (suppr produit) : " + error.message); return; }
    setProduits(produits.filter((x) => x.id !== id));
  };

  const aRacheter = produits.filter((p) => Number(p.stock) <= Number(p.seuil));

     const modifierUtilisation = async (ancienne, nouvelle) => {
    // 1) maj de la ligne
    const { error } = await supabase
      .from("utilisations_phyto")
      .update({
        produit_nom: nouvelle.produit_nom,
        produit_id: nouvelle.produit_id,
        qte: nouvelle.qte,
        lot: nouvelle.lot,
        date_util: nouvelle.date_util,
      })
      .eq("id", ancienne.id);
    if (error) { alert("Erreur Supabase (modif utilisation) : " + error.message); return; }

    // 2) recalcul du stock : on restitue l'ancienne quantité et on déduit la nouvelle
    let prods = produits;
    const ancProd = produits.find((p) => p.id === ancienne.produit_id || p.nom === ancienne.produit_nom);
    const ancVal = parseFloat(String(ancienne.qte).replace(",", "."));
    if (ancProd && !isNaN(ancVal)) {
      const st = +(Number(ancProd.stock) + ancVal).toFixed(2);
      const { error: e1 } = await supabase.from("produits_phyto").update({ stock: st }).eq("id", ancProd.id);
      if (e1) { alert("Erreur Supabase (maj stock) : " + e1.message); return; }
      prods = prods.map((p) => p.id === ancProd.id ? { ...p, stock: st } : p);
    }
    const nvProd = produits.find((p) => p.id === nouvelle.produit_id || p.nom === nouvelle.produit_nom);
    const nvVal = parseFloat(String(nouvelle.qte).replace(",", "."));
    if (nvProd && !isNaN(nvVal)) {
      const st = Math.max(0, +(Number(nvProd.stock) - nvVal).toFixed(2));
      const { error: e2 } = await supabase.from("produits_phyto").update({ stock: st }).eq("id", nvProd.id);
      if (e2) { alert("Erreur Supabase (maj stock) : " + e2.message); return; }
      prods = prods.map((p) => p.id === nvProd.id ? { ...p, stock: st } : p);
    }

    setProduits(prods);
    setHistorique(historique.map((h) => h.id === ancienne.id ? { ...h, ...nouvelle } : h));
    setUtilModif(null);
  };

  const supprimerUtilisation = async (u) => {
    const { error } = await supabase.from("utilisations_phyto").delete().eq("id", u.id);
    if (error) { alert("Erreur Supabase (suppr utilisation) : " + error.message); return; }

    // restitution du stock du produit
    const prod = produits.find((p) => p.id === u.produit_id || p.nom === u.produit_nom);
    const val = parseFloat(String(u.qte).replace(",", "."));
    if (prod && !isNaN(val)) {
      const st = +(Number(prod.stock) + val).toFixed(2);
      const { error: e1 } = await supabase.from("produits_phyto").update({ stock: st }).eq("id", prod.id);
      if (e1) { alert("Erreur Supabase (maj stock) : " + e1.message); return; }
      setProduits(produits.map((p) => p.id === prod.id ? { ...p, stock: st } : p));
    }

    setHistorique(historique.filter((h) => h.id !== u.id));
    setUtilModif(null);
  };
  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title={t("titre_phyto")} onBack={() => nav("dashboard")} />
      <div className="px-5">
        <div className="flex gap-3 mb-5">
          <StatCard label={t("stock_produits")} value={produits.length} />
          <StatCard label={t("a_racheter")} value={aRacheter.length} sub={aRacheter.length > 0 ? t("statut_bas") : t("statut_ok")} accent={aRacheter.length > 0 ? "#B8792A" : "#1F4A3D"} />
        </div>

        {chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        {aRacheter.length > 0 && (
          <div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
            <p className="text-[12px]" style={{ color: "#B8792A", fontWeight: 600 }}>{t("a_racheter")}</p>
            <p className="text-[13px] mt-1" style={{ color: "#B8792A" }}>{aRacheter.map((p) => p.nom).join(" · ")}</p>
          </div>
        )}

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("stock_produits")}</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {produits.length === 0 && !chargement && <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>}
                {produits.map((p, i) => {
            const bas = Number(p.stock) <= Number(p.seuil);
            return (
                                                       <div key={p.id} onClick={() => setLotsPour(p)}
                className="w-full text-left px-4 py-3.5 active:bg-black/[0.02] block"
                style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
                <div className="flex items-center justify-between">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{p.nom}</p>
                  <span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: bas ? "#FBEEDD" : "#EAF2EA", color: bas ? "#B8792A" : "#1F4A3D", fontWeight: 600 }}>
                    {bas ? t("statut_bas") : t("statut_ok")}
                  </span>
                </div>
                                    {confirmSupprProduit === p.id ? (
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Supprimer ?</span>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setConfirmSupprProduit(null); supprimerProduit(p.id); }}
                        className="px-2.5 py-1 rounded-full text-[11px]"
                        style={{ background: "#C24A3D", color: "#FAFAF7", fontWeight: 600 }}>
                        Oui
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setConfirmSupprProduit(null); }}
                        className="px-2.5 py-1 rounded-full text-[11px]"
                        style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#5C5C54", fontWeight: 600 }}>
                        Non
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-1.5 mt-1.5 items-center">
                      <button type="button" onClick={(e) => { e.stopPropagation(); setProduitModif(p); }}
                        className="p-1 rounded-full active:bg-black/5">
                        <Pencil size={13} color="#1F4A3D" />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setConfirmSupprProduit(p.id); }}
                        className="p-1 rounded-full active:bg-black/5">
                        <X size={13} color="#C24A3D" />
                      </button>
                    </div>
                  )}
                <div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
                  <span>{t("stock_disponible")} : {p.stock} {p.unite}</span>
                  <span>{t("seuil_alerte")} : {p.seuil} {p.unite}</span>
                </div>
              </div> 
            );
          })}
        </div>

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("historique_utilisations")}</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {historique.length === 0 && !chargement && <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_produit")}</p>}
                  {historique.map((h, i) => (
            <button key={h.id} onClick={() => setUtilModif(h)}
              className="w-full px-4 py-3 flex items-center justify-between active:bg-black/[0.02] block text-left"
              style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
              <div>
                <p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{h.produit_nom}</p>
                <p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>{h.date_util} · {t("utilise_sur")} {h.lot}</p>
              </div>
              <span className="text-[13px] shrink-0 ml-3" style={{ color: "#1F4A3D", fontWeight: 600 }}>{h.qte}</span>
            </button> 
          ))}
        </div>
        <button onClick={() => setProduitNouveau(true)} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mb-3" style={{ background: "#24261F" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter un produit</span>
        </button>

        <button onClick={() => setShowForm(true)} disabled={produits.length === 0} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2" style={{ background: produits.length ? "#1F4A3D" : "#C9C9BE" }}>
    
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_utilisation")}</span>
        </button>
      </div>
             {showForm && <UtilisationForm produits={produits} onClose={() => setShowForm(false)} onSave={enregistrer} />}
            {produitModif && <ProduitForm produit={produitModif} onClose={() => setProduitModif(null)} onSave={modifierProduit} />}
       {produitNouveau && <ProduitForm produit={{}} onClose={() => setProduitNouveau(false)} onSave={ajouterProduit} />}
             {utilModif && <UtilisationDetail utilisation={utilModif} produits={produits} onClose={() => setUtilModif(null)} onModifier={modifierUtilisation} onSupprimer={supprimerUtilisation} />}
             {lotsPour && <LotsProduit produit={lotsPour} onClose={() => setLotsPour(null)} />}
    </div>
  );
}
/* ---------------- BOUTIQUE ---------------- */
const CATEGORIES_BOUTIQUE = ["cat_outils", "cat_animaux", "cat_recoltes", "cat_vehicules", "cat_autre"];
async function compresserImage(file) {
  // Ne s'applique qu'aux images ; sinon on renvoie le fichier tel quel
  if (!file || !file.type || !file.type.startsWith("image/")) return file;
  // Si l'image est déjà petite (< 500 Ko), on ne la retouche pas
  if (file.size < 500 * 1024) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const MAX = 1600;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          const ratio = Math.min(MAX / width, MAX / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) { resolve(file); return; }
          const nom = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
          const compresse = new File([blob], nom, { type: "image/jpeg" });
          resolve(compresse);
        }, "image/jpeg", 0.85);
      } catch (e) {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

async function uploadAnnonceMedia(file, kind) {
  const fichierFinal = kind === "photo" ? await compresserImage(file) : file;
  const ext = (fichierFinal.name.split(".").pop() || (kind === "video" ? "mp4" : "jpg")).toLowerCase();
  const chemin = `annonce_${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from("annonces_medias")
    .upload(chemin, fichierFinal, { upsert: true, contentType: fichierFinal.type || undefined });
  if (error) throw error;
  const { data } = supabase.storage.from("annonces_medias").getPublicUrl(chemin);
  return data.publicUrl;
}
function AnnonceForm({ annonce, onClose, onSave }) {
  const { t } = useLang();
  const enEdition = !!annonce;
  const [titre, setTitre] = useState(annonce?.titre || "");
  const [prix, setPrix] = useState(annonce?.prix || "");
  const [categorie, setCategorie] = useState(annonce?.categorie || CATEGORIES_BOUTIQUE[0]);
  const [description, setDescription] = useState(annonce?.description || "");
  const [vendeur, setVendeur] = useState(annonce?.vendeur || "");
  const [telephone, setTelephone] = useState(annonce?.telephone || "");
  const [ville, setVille] = useState(annonce?.ville || "");
  // Médias : { kind: "url" | "file", value/url | preview }
  const [photos, setPhotos] = useState(
    (annonce?.photos || []).map((u) => typeof u === "string" ? { url: u } : null).filter(Boolean)
  );
  const [videos, setVideos] = useState(
    (annonce?.videos || []).map((u) => typeof u === "string" ? { url: u } : null).filter(Boolean)
  );
  const [envoi, setEnvoi] = useState(false);

  const ajouterPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file || photos.length >= 5) return;
    setPhotos([...photos, { file, preview: URL.createObjectURL(file) }]);
    e.target.value = "";
  };
  const retirerPhoto = (i) => setPhotos(photos.filter((_, idx) => idx !== i));

  const ajouterVideo = (e) => {
    const file = e.target.files?.[0];
    if (!file || videos.length >= 5) return;
    setVideos([...videos, { file, preview: URL.createObjectURL(file) }]);
    e.target.value = "";
  };
  const retirerVideo = (i) => setVideos(videos.filter((_, idx) => idx !== i));

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = { width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F" };

  const valide = titre.trim() && prix.trim() && vendeur.trim() && telephone.trim() && !envoi;

  const submit = async () => {
    if (!valide) return;
    setEnvoi(true);
    try {
      const urlsPhotos = [];
      for (const p of photos) {
        if (p.url) urlsPhotos.push(p.url);
        else if (p.file) urlsPhotos.push(await uploadAnnonceMedia(p.file, "photo"));
      }
      const urlsVideos = [];
      for (const v of videos) {
        if (v.url) urlsVideos.push(v.url);
        else if (v.file) urlsVideos.push(await uploadAnnonceMedia(v.file, "video"));
      }
      const now = new Date();
      onSave({
        ...(enEdition ? { id: annonce.id } : { id: Date.now() }),
        titre: titre.trim(), prix: prix.trim(), categorie,
        description: description.trim(), vendeur: vendeur.trim(), telephone: telephone.trim(),
        ville: ville.trim(),
        date: enEdition ? annonce.date : now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        photos: urlsPhotos,
        videos: urlsVideos,
      });
    } catch (err) {
      alert("Erreur Supabase (upload annonce) : " + (err.message || err));
    } finally { setEnvoi(false); }
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
      <div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF", maxHeight: "90%", overflowY: "auto" }}>
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
            {enEdition ? "Modifier l'annonce" : t("nouvelle_annonce")}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <label style={fieldLabel}>{t("photos_annonce")} ({photos.length}/5)</label>
        <div className="flex flex-wrap gap-2 mt-2 mb-1">
          {photos.map((ph, i) => (
            <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden" style={{ border: "1px solid #E7E5DD" }}>
              <img src={ph.preview || ph.url} alt="" className="w-full h-full" style={{ objectFit: "cover" }} />
              <button onClick={() => retirerPhoto(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "#24261F" }}>
                <X size={11} color="#FAFAF7" />
              </button>
            </div>
          ))}
          {photos.length < 5 && (
            <label className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer" style={{ border: "1.5px dashed #C9C9BE" }}>
              <Camera size={18} color="#5C5C54" />
              <span style={{ fontSize: 9, color: "#5C5C54" }}>{t("photo")}</span>
              <input type="file" accept="image/*" onChange={ajouterPhoto} className="hidden" />
            </label>
          )}
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("videos")} ({videos.length}/5)</label>
        <div className="flex flex-wrap gap-2 mt-2 mb-1">
          {videos.map((vi, i) => (
            <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: "#24261F", border: "1px solid #E7E5DD" }}>
              <Video size={20} color="#FAFAF7" />
              <button onClick={() => retirerVideo(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "#C24A3D" }}>
                <X size={11} color="#FAFAF7" />
              </button>
            </div>
          ))}
          {videos.length < 5 && (
            <label className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer" style={{ border: "1.5px dashed #C9C9BE" }}>
              <Video size={18} color="#5C5C54" />
              <span style={{ fontSize: 9, color: "#5C5C54" }}>{t("video")}</span>
              <input type="file" accept="video/*" onChange={ajouterVideo} className="hidden" />
            </label>
          )}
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
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="État, détails, raison de la vente..." rows={3} style={{ ...inputStyle, resize: "none" }} />

        <p className="text-[11px] uppercase tracking-wider mt-4 mb-1" style={{ color: "#8C8C82", fontWeight: 600, letterSpacing: "0.05em" }}>{t("vos_coordonnees")}</p>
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

        <button onClick={submit} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5" style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
            {envoi ? t("chargement") : (enEdition ? "Enregistrer les modifications" : t("publier_annonce"))}
          </span>
        </button>
        <p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>{t("boutique_note")}</p>
      </div>
    </div>
  );
}

function Boutique({ nav }) {
  const { t } = useLang();
  const [annonces, setAnnonces] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [filtre, setFiltre] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [annonceEnEdition, setAnnonceEnEdition] = useState(null);
  const [detail, setDetail] = useState(null);
  const [envoiMsg, setEnvoiMsg] = useState(false);
  const [nomExp, setNomExp] = useState("");
  const [contenu, setContenu] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [confirme, setConfirme] = useState(false);
  const [confirmSuppr, setConfirmSuppr] = useState(false);
  const [supprEnCours, setSupprEnCours] = useState(false);
  const [mediaZoom, setMediaZoom] = useState(null); 

  useEffect(() => {
    let annule = false;
    (async () => {
      const { data, error } = await supabase
        .from("annonces")
        .select("id, titre, prix, categorie, description, vendeur, telephone, ville, date_pub, photos, videos, exploitation")
        .order("id", { ascending: false });
      if (error) {
        setChargement(false);
        alert("Erreur Supabase (annonces) : " + error.message);
        if (!annule) setAnnonces(ANNONCES_INIT);
        return;
      }
      if (!annule) {
        if (data && data.length > 0) {
          setAnnonces(data.map((a) => ({
            id: a.id,
            titre: a.titre || "",
            prix: a.prix || "",
            categorie: a.categorie || "",
            description: a.description || "",
            vendeur: a.vendeur || "",
            telephone: a.telephone || "",
            ville: a.ville || "",
            date: a.date_pub || "",
            photos: Array.isArray(a.photos) ? a.photos : [],
            videos: Array.isArray(a.videos) ? a.videos : [],
          })));
        } else {
          setAnnonces(ANNONCES_INIT);
        }
        setChargement(false);
      }
    })();
    return () => { annule = true; };
  }, []);

  const publier = async (a) => {
    const explId = await getExploitationId();
    if (a.id && annonceEnEdition) {
      // ---- MODE ÉDITION ----
      const { data, error } = await supabase
        .from("annonces")
        .update({
          titre: a.titre, prix: a.prix, categorie: a.categorie,
          description: a.description, vendeur: a.vendeur, telephone: a.telephone,
          ville: a.ville, date_pub: a.date,
          photos: a.photos || [], videos: a.videos || [],
        })
        .eq("id", a.id)
        .select();
      if (error) { alert("Erreur Supabase (modif annonce) : " + error.message); return; }
      const upd = data && data[0];
      if (upd) {
        const maj = {
          id: upd.id, titre: upd.titre || "", prix: upd.prix || "", categorie: upd.categorie || "",
          description: upd.description || "", vendeur: upd.vendeur || "", telephone: upd.telephone || "",
          ville: upd.ville || "", date: upd.date_pub || "",
          photos: Array.isArray(upd.photos) ? upd.photos : [],
          videos: Array.isArray(upd.videos) ? upd.videos : [],
        };
        setAnnonces((prev) => prev.map((x) => x.id === maj.id ? maj : x));
        setDetail(maj);
      }
      setShowForm(false);
      setAnnonceEnEdition(null);
      return;
    }
    // ---- MODE AJOUT ----
    const { data, error } = await supabase
      .from("annonces")
      .insert({
        exploitation: explId,
        titre: a.titre, prix: a.prix, categorie: a.categorie,
        description: a.description, vendeur: a.vendeur, telephone: a.telephone,
        ville: a.ville, date_pub: a.date,
        photos: a.photos || [], videos: a.videos || [],
      })
      .select();
    if (error) { alert("Erreur Supabase (ajout annonce) : " + error.message); return; }
    const ins = data && data[0];
    if (ins) {
      setAnnonces([{
        id: ins.id, titre: ins.titre || "", prix: ins.prix || "", categorie: ins.categorie || "",
        description: ins.description || "", vendeur: ins.vendeur || "", telephone: ins.telephone || "",
        ville: ins.ville || "", date: ins.date_pub || "",
        photos: Array.isArray(ins.photos) ? ins.photos : [],
        videos: Array.isArray(ins.videos) ? ins.videos : [],
      }, ...annonces]);
    }
    setShowForm(false);
  };

  const supprimer = async (id) => {
    if (supprEnCours) return;
    setSupprEnCours(true);
    try {
      const { error } = await supabase.from("annonces").delete().eq("id", id);
      if (error) { alert("Erreur Supabase (suppr annonce) : " + error.message); return; }
      setAnnonces((prev) => prev.filter((x) => x.id !== id));
      fermerDetail();
    } catch (e) {
      alert("Erreur Supabase (suppr annonce) : " + (e.message || e));
    } finally { setSupprEnCours(false); }
  };

  const filtrees = filtre ? annonces.filter((a) => a.categorie === filtre) : annonces;

  const medias = (a) => {
    const ph = Array.isArray(a.photos) ? a.photos : [];
    const vi = Array.isArray(a.videos) ? a.videos : [];
    return { ph, vi };
  };

  const fermerDetail = () => {
    setDetail(null);
    setEnvoiMsg(false);
    setNomExp("");
    setContenu("");
    setConfirme(false);
    setConfirmSuppr(false);
  };

  const envoyerMessage = async () => {
    if (!detail || enCours) return;
    if (!nomExp.trim() || !contenu.trim()) return;
    setEnCours(true);
    try {
      const { error } = await supabase.from("messages").insert({
        annonce_id: detail.id,
        expediteur_nom: nomExp.trim(),
        destinataire: detail.vendeur || "",
        contenu: contenu.trim(),
      });
      if (error) {
        alert("Erreur Supabase (message) : " + error.message);
      } else {
        setConfirme(true);
        setNomExp("");
        setContenu("");
        setTimeout(() => { setEnvoiMsg(false); setConfirme(false); }, 1200);
      }
    } catch (e) {
      alert("Erreur Supabase (message) : " + (e.message || e));
    } finally { setEnCours(false); }
  };

  return (
    <div className="pb-24 relative min-h-full">
          <div className="flex items-center justify-between pr-5">
        <TopBar title={t("titre_boutique")} onBack={() => nav("dashboard")} />
        <button type="button" onClick={() => nav("messagerie")} className="p-2 rounded-full active:bg-black/5 relative" title={t("ma_messagerie")}>
          <FileText size={20} color="#1F4A3D" />
        </button>
      </div>
      <div className="px-5">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          <button onClick={() => setFiltre(null)} className="px-3 py-1.5 rounded-full shrink-0" style={{ background: !filtre ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <span className="text-[12px]" style={{ color: !filtre ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t("toutes_categories")}</span>
          </button>
          {CATEGORIES_BOUTIQUE.map((c) => (
            <button key={c} onClick={() => setFiltre(c)} className="px-3 py-1.5 rounded-full shrink-0" style={{ background: filtre === c ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <span className="text-[12px]" style={{ color: filtre === c ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{t(c)}</span>
            </button>
          ))}
        </div>

        {chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        {!chargement && filtrees.length === 0 && (
          <p className="px-4 py-10 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_annonce")}</p>
        )}

        {!chargement && (
          <div className="flex flex-col gap-3 mb-5">
            {filtrees.map((a) => {
              const { ph } = medias(a);
              const premierePhoto = ph.length > 0 && typeof ph[0] === "string" ? ph[0] : null;
              return (
                <button key={a.id} type="button" onClick={() => setDetail(a)}
                  className="w-full text-left rounded-2xl p-4 active:scale-[0.99] transition-transform"
                  style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                  <div className="flex items-start gap-3">
                    {premierePhoto && (
                      <img src={premierePhoto} alt="" className="w-14 h-14 rounded-xl shrink-0" style={{ objectFit: "cover" }} />
                    )}
                    <div className="flex-1 min-w-0 flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{a.titre}</p>
                        <p className="text-[11px] mt-1" style={{ color: "#8C8C82" }}>{t(a.categorie)} · {a.ville || "—"} · {a.date}</p>
                      </div>
                      <span style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 700, color: "#1F4A3D" }}>{a.prix}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <button onClick={() => { setAnnonceEnEdition(null); setShowForm(true); }} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2" style={{ background: "#1F4A3D" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("deposer_annonce")}</span>
        </button>
        <p className="text-[11px] text-center mt-3" style={{ color: "#C9C9BE" }}>{t("boutique_note")}</p>
         {paiementOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
          style={{ background: "rgba(36,38,31,0.55)" }}
          onClick={() => setPaiementOuvert(false)}>
          <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
                Paiement
              </h2>
              <button type="button" onClick={() => setPaiementOuvert(false)} className="p-1 rounded-full active:bg-black/5">
                <X size={20} color="#5C5C54" />
              </button>
            </div>
            <PaiementChoix onActiver={() => {}} />
          </div>
        </div>
      )}
      </div>

      {detail && (() => {
        const { ph, vi } = medias(detail);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
            style={{ background: "rgba(36,38,31,0.55)" }} onClick={fermerDetail}>
            <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 380 }}
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{detail.titre}</h2>
                  <p className="text-[11px] mt-1" style={{ color: "#8C8C82" }}>
                    {t(detail.categorie)} · {detail.ville || "—"} · {detail.date}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button type="button" onClick={() => { setAnnonceEnEdition(detail); fermerDetail(); setShowForm(true); }}
                    className="p-1.5 rounded-full active:bg-black/5" title="Modifier">
                    <Pencil size={17} color="#1F4A3D" />
                  </button>
                  <button type="button" onClick={() => setConfirmSuppr(true)}
                    className="p-1.5 rounded-full active:bg-black/5" title="Supprimer">
                    <X size={18} color="#C24A3D" />
                  </button>
                  <button type="button" onClick={fermerDetail}
                    className="p-1.5 rounded-full active:bg-black/5" title="Fermer">
                    <X size={20} color="#5C5C54" />
                  </button>
                </div>
              </div>

              {confirmSuppr && (
                <div className="rounded-xl p-3 mb-3" style={{ background: "#FBE4E1" }}>
                  <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Supprimer définitivement cette annonce ?</p>
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => supprimer(detail.id)} disabled={supprEnCours}
                      className="flex-1 rounded-xl py-2.5"
                      style={{ background: supprEnCours ? "#C9C9BE" : "#C24A3D" }}>
                      <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{supprEnCours ? "..." : "Oui, supprimer"}</span>
                    </button>
                    <button type="button" onClick={() => setConfirmSuppr(false)} disabled={supprEnCours}
                      className="flex-1 rounded-xl py-2.5"
                      style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                      <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Non</span>
                    </button>
                  </div>
                </div>
              )}

              <p style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700, color: "#1F4A3D" }}>{detail.prix}</p>

              {detail.description && (
                <p className="text-[13px] mt-3 leading-relaxed" style={{ color: "#3D3D3A" }}>{detail.description}</p>
              )}

              {ph.length > 0 && (
                <>
                  <p className="text-[11px] uppercase tracking-wider mt-4 mb-2" style={{ color: "#8C8C82", fontWeight: 600, letterSpacing: "0.05em" }}>{t("photos_annonce")}</p>
                  <div className="flex gap-2 flex-wrap">
                    {ph.map((url, pi) => {
                      const src = typeof url === "string" ? url : null;
                      return src ? (
                        <img key={pi} src={src} alt="" className="w-16 h-16 rounded-lg" style={{ objectFit: "cover", border: "1px solid #E7E5DD" }} />
                      ) : (
                        <div key={pi} className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ background: "#EAF2EA" }}>
                          <Camera size={18} color="#1F4A3D" />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {vi.length > 0 && (
                <>
                  <p className="text-[11px] uppercase tracking-wider mt-4 mb-2" style={{ color: "#8C8C82", fontWeight: 600, letterSpacing: "0.05em" }}>{t("videos")}</p>
                  <div className="flex gap-2 flex-wrap">
                    {vi.map((url, vi2) => {
                      const src = typeof url === "string" ? url : null;
                      return src ? (
                        <video key={vi2} src={src} controls className="w-24 h-24 rounded-lg" style={{ objectFit: "cover", border: "1px solid #E7E5DD", background: "#000" }} />
                      ) : (
                        <div key={vi2} className="w-24 h-24 rounded-lg flex items-center justify-center" style={{ background: "#24261F" }}>
                          <Video size={20} color="#FAFAF7" />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="rounded-xl p-3 mt-4" style={{ background: "#FAFAF7" }}>
                <p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("publie_par")}</p>
                <p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{detail.vendeur || "—"}</p>
              </div>

              {!envoiMsg && !confirme && (
                <button type="button" onClick={() => setEnvoiMsg(true)}
                  className="w-full rounded-xl py-3 mt-3 flex items-center justify-center gap-2"
                  style={{ background: "#1F4A3D" }}>
                  <Phone size={15} color="#FAFAF7" />
                  <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("envoyer_message")}</span>
                </button>
              )}

              {envoiMsg && !confirme && (
                <div className="mt-3 rounded-xl p-3" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
                  <p className="text-[12px] mb-2" style={{ color: "#24261F", fontWeight: 600 }}>{t("envoyer_message")}</p>
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" }}>{t("nom_vendeur")}</label>
                  <input value={nomExp} onChange={(e) => setNomExp(e.target.value)} placeholder="Votre nom"
                    style={{ width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FFFFFF", fontSize: 14, color: "#24261F" }} />
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginTop: 10 }}>{t("observation")}</label>
                  <textarea value={contenu} onChange={(e) => setContenu(e.target.value)} rows={3} placeholder="Votre message..."
                    style={{ width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FFFFFF", fontSize: 14, color: "#24261F", resize: "none", fontFamily: "inherit" }} />
                  <div className="flex gap-2 mt-3">
                    <button type="button" onClick={() => { setEnvoiMsg(false); setNomExp(""); setContenu(""); }} disabled={enCours}
                      className="flex-1 rounded-xl py-2.5"
                      style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                      <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Annuler</span>
                    </button>
                    <button type="button" onClick={envoyerMessage} disabled={enCours || !nomExp.trim() || !contenu.trim()}
                      className="flex-1 rounded-xl py-2.5"
                      style={{ background: (enCours || !nomExp.trim() || !contenu.trim()) ? "#C9C9BE" : "#1F4A3D" }}>
                      <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{enCours ? "Envoi..." : "Envoyer"}</span>
                    </button>
                  </div>
                </div>
              )}

              {confirme && (
                <div className="mt-3 rounded-xl p-3 flex items-center gap-2" style={{ background: "#EAF2EA" }}>
                  <CheckCircle2 size={16} color="#1F4A3D" />
                  <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>{t("message_envoye")}</span>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {showForm && (
        <AnnonceForm
          annonce={annonceEnEdition}
          onClose={() => { setShowForm(false); setAnnonceEnEdition(null); }}
          onSave={publier}
        />
      )}
    </div>
  );
}
/* ---------------- MESSAGERIE ---------------- */
function Messagerie({ nav }) {
  const { t } = useLang();
  const [messages, setMessages] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [conv, setConv] = useState(null);
  const [reponse, setReponse] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [msgConfirmSuppr, setMsgConfirmSuppr] = useState(null); // id du message à confirmer
  const [convConfirmSuppr, setConvConfirmSuppr] = useState(null); // annonce_id de la conv à confirmer
  const [supprEnCours, setSupprEnCours] = useState(false);

  const charger = async () => {
    setChargement(true);
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("id, annonce_id, expediteur_nom, destinataire, contenu, lu, created_at")
        .order("created_at", { ascending: true });
      if (error) { alert("Erreur Supabase (messages) : " + error.message); setMessages([]); }
      else setMessages(data || []);
    } catch (e) {
      alert("Erreur Supabase (messages) : " + (e.message || e));
    } finally { setChargement(false); }
  };

  useEffect(() => { charger(); }, []);

  // Charge les annonces pour récupérer titre + téléphone du vendeur
  const [annonces, setAnnonces] = useState([]);
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("annonces")
        .select("id, titre, vendeur, telephone");
      if (!error && data) setAnnonces(data);
    })();
  }, []);

  // Grouper messages par annonce_id
  const groupes = {};
  messages.forEach((m) => {
    const k = m.annonce_id ?? "sans";
    if (!groupes[k]) groupes[k] = [];
    groupes[k].push(m);
  });
  const convs = Object.entries(groupes).map(([annonce_id, items]) => {
    const annonce = annonces.find((a) => String(a.id) === String(annonce_id));
    return {
      annonce_id,
      annonce,
      items,
      dernier: items[items.length - 1],
      nonLus: items.filter((m) => !m.lu).length,
    };
  }).sort((a, b) => {
    const ta = new Date(a.dernier?.created_at || 0).getTime();
    const tb = new Date(b.dernier?.created_at || 0).getTime();
    return tb - ta;
  });

  const ouvrirConv = async (c) => {
    setConv(c);
    setReponse("");
    setConvConfirmSuppr(null);
    setMsgConfirmSuppr(null);
    // Marquer tous les messages de cette conversation comme lus
    const ids = c.items.map((m) => m.id).filter(Boolean);
    if (ids.length) {
      await supabase.from("messages").update({ lu: true }).in("id", ids);
      setMessages((prev) => prev.map((m) => ids.includes(m.id) ? { ...m, lu: true } : m));
    }
  };

  const envoyerReponse = async () => {
    if (!conv || enCours) return;
    if (!reponse.trim()) return;
    const vendeur = conv.annonce?.vendeur || "Vendeur";
    setEnCours(true);
    try {
      const { error } = await supabase.from("messages").insert({
        annonce_id: conv.annonce?.id ?? conv.annonce_id,
        expediteur_nom: vendeur,
        destinataire: conv.dernier?.expediteur_nom || "",
        contenu: reponse.trim(),
      });
      if (error) { alert("Erreur Supabase (réponse) : " + error.message); return; }
      const { data } = await supabase
        .from("messages")
        .select("id, annonce_id, expediteur_nom, destinataire, contenu, lu, created_at")
        .eq("annonce_id", conv.annonce?.id ?? conv.annonce_id)
        .order("created_at", { ascending: true });
      if (data) {
        setMessages((prev) => {
          const autres = prev.filter((m) => String(m.annonce_id) !== String(conv.annonce?.id ?? conv.annonce_id));
          return [...autres, ...data].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        });
        setConv({ ...conv, items: data, dernier: data[data.length - 1] });
      }
      setReponse("");
    } catch (e) {
      alert("Erreur Supabase (réponse) : " + (e.message || e));
    } finally { setEnCours(false); }
  };

  const transmettreNumero = async () => {
    if (!conv?.annonce?.telephone) { alert("Aucun numéro renseigné sur cette annonce."); return; }
    const vendeur = conv.annonce?.vendeur || "Vendeur";
    const tel = conv.annonce.telephone;
    const texte = `Bonjour, voici mon numéro : ${tel}\n— ${vendeur}`;
    setEnCours(true);
    try {
      const { error } = await supabase.from("messages").insert({
        annonce_id: conv.annonce.id,
        expediteur_nom: vendeur,
        destinataire: conv.dernier?.expediteur_nom || "",
        contenu: texte,
      });
      if (error) { alert("Erreur Supabase (transmission) : " + error.message); return; }
      const { data } = await supabase
        .from("messages")
        .select("id, annonce_id, expediteur_nom, destinataire, contenu, lu, created_at")
        .eq("annonce_id", conv.annonce.id)
        .order("created_at", { ascending: true });
      if (data) {
        setMessages((prev) => {
          const autres = prev.filter((m) => String(m.annonce_id) !== String(conv.annonce.id));
          return [...autres, ...data].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        });
        setConv({ ...conv, items: data, dernier: data[data.length - 1] });
      }
    } catch (e) {
      alert("Erreur Supabase (transmission) : " + (e.message || e));
    } finally { setEnCours(false); }
  };

  const supprimerMessage = async (id) => {
    if (supprEnCours) return;
    setSupprEnCours(true);
    try {
      const { error } = await supabase.from("messages").delete().eq("id", id);
      if (error) { alert("Erreur Supabase (suppr message) : " + error.message); return; }
      const reste = messages.filter((m) => m.id !== id);
      setMessages(reste);
      if (conv) {
        const items = reste.filter((m) => String(m.annonce_id) === String(conv.annonce_id));
        if (items.length === 0) {
          setConv(null);
        } else {
          setConv({ ...conv, items, dernier: items[items.length - 1] });
        }
      }
      setMsgConfirmSuppr(null);
    } catch (e) {
      alert("Erreur Supabase (suppr message) : " + (e.message || e));
    } finally { setSupprEnCours(false); }
  };

  const supprimerConversation = async (annonce_id) => {
    if (supprEnCours) return;
    setSupprEnCours(true);
    try {
      const { error } = await supabase.from("messages").delete().eq("annonce_id", annonce_id);
      if (error) { alert("Erreur Supabase (suppr conversation) : " + error.message); return; }
      setMessages((prev) => prev.filter((m) => String(m.annonce_id) !== String(annonce_id)));
      setConvConfirmSuppr(null);
    } catch (e) {
      alert("Erreur Supabase (suppr conversation) : " + (e.message || e));
    } finally { setSupprEnCours(false); }
  };

  return (
    <div className="pb-24">
      <TopBar title={t("titre_messagerie")} onBack={() => (conv ? setConv(null) : nav("boutique"))} />
      <div className="px-5">
        {!conv && chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        {!conv && !chargement && convs.length === 0 && (
          <p className="px-4 py-10 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucun_message")}</p>
        )}

        {!conv && !chargement && convs.map((c) => {
          const enConfirm = String(convConfirmSuppr) === String(c.annonce_id);
          return (
            <div key={c.annonce_id} className="rounded-2xl mb-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <button type="button" onClick={() => ouvrirConv(c)}
                className="w-full text-left p-4 active:scale-[0.99] transition-transform">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>
                      {c.annonce?.titre || "Annonce supprimée"}
                    </p>
                    <p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>
                      {c.items.length} message{c.items.length > 1 ? "s" : ""}
                      {c.dernier?.expediteur_nom ? ` · ${c.dernier.expediteur_nom}` : ""}
                    </p>
                    <p className="text-[12px] mt-1 truncate" style={{ color: "#3D3D3A" }}>
                      {c.dernier?.contenu || "—"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {c.nonLus > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full"
                        style={{ background: "#E8A33D", color: "#24261F", fontWeight: 700 }}>
                        {c.nonLus}
                      </span>
                    )}
                    <span onClick={(e) => { e.stopPropagation(); setConvConfirmSuppr(String(c.annonce_id)); }}
                      className="p-1.5 rounded-full active:bg-black/5 cursor-pointer" title="Supprimer la conversation">
                      <X size={16} color="#C24A3D" />
                    </span>
                  </div>
                </div>
              </button>

              {enConfirm && (
                <div className="px-4 pb-4">
                  <div className="rounded-xl p-3" style={{ background: "#FBE4E1" }}>
                    <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>
                      Supprimer tous les messages de cette conversation ?
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button type="button" onClick={() => supprimerConversation(c.annonce_id)} disabled={supprEnCours}
                        className="flex-1 rounded-xl py-2"
                        style={{ background: supprEnCours ? "#C9C9BE" : "#C24A3D" }}>
                        <span className="text-[12px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{supprEnCours ? "..." : "Oui, supprimer"}</span>
                      </button>
                      <button type="button" onClick={() => setConvConfirmSuppr(null)} disabled={supprEnCours}
                        className="flex-1 rounded-xl py-2"
                        style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                        <span className="text-[12px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Non</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {conv && (
          <div className="pb-3">
            <div className="rounded-2xl p-4 mb-3" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
              <p className="text-[12px]" style={{ color: "#8C8C82" }}>{t("publie_par")}</p>
              <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>
                {conv.annonce?.vendeur || "—"}
              </p>
              {conv.annonce?.titre && (
                <p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{conv.annonce.titre}</p>
              )}
            </div>

            {conv.items.map((m) => {
              const vendeur = conv.annonce?.vendeur || "Vendeur";
              const deMoi = (m.expediteur_nom || "") === vendeur;
              const enConfirmMsg = msgConfirmSuppr === m.id;
              return (
                <div key={m.id} className="mb-2">
                  <div className="flex items-center gap-1.5" style={{ justifyContent: deMoi ? "flex-end" : "flex-start" }}>
                    <div className="rounded-2xl px-3.5 py-2.5 max-w-[76%]"
                      style={{ background: deMoi ? "#1F4A3D" : "#FFFFFF", border: deMoi ? "none" : "1px solid #E7E5DD" }}>
                      <p className="text-[10px] mb-1" style={{ color: deMoi ? "#B9D3C4" : "#8C8C82", fontWeight: 600 }}>
                        {m.expediteur_nom || "?"}
                      </p>
                      <p className="text-[13px]" style={{ color: deMoi ? "#FAFAF7" : "#24261F", whiteSpace: "pre-wrap" }}>
                        {m.contenu}
                      </p>
                    </div>
                    <button type="button" onClick={() => setMsgConfirmSuppr(m.id)}
                      className="p-1 rounded-full active:bg-black/5 shrink-0" title="Supprimer ce message">
                      <X size={14} color="#C24A3D" />
                    </button>
                  </div>
                  {enConfirmMsg && (
                    <div className="mt-1.5 flex gap-2" style={{ justifyContent: deMoi ? "flex-end" : "flex-start" }}>
                      <button type="button" onClick={() => supprimerMessage(m.id)} disabled={supprEnCours}
                        className="rounded-lg px-3 py-1.5"
                        style={{ background: supprEnCours ? "#C9C9BE" : "#C24A3D" }}>
                        <span className="text-[11px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{supprEnCours ? "..." : "Supprimer"}</span>
                      </button>
                      <button type="button" onClick={() => setMsgConfirmSuppr(null)} disabled={supprEnCours}
                        className="rounded-lg px-3 py-1.5"
                        style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                        <span className="text-[11px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Annuler</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="rounded-2xl p-3 mt-3" style={{ background: "#FAFAF7", border: "1px solid #E7E5DD" }}>
              <textarea value={reponse} onChange={(e) => setReponse(e.target.value)} rows={2}
                placeholder="Votre réponse..."
                style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FFFFFF", fontSize: 14, color: "#24261F", resize: "none", fontFamily: "inherit" }} />
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={transmettreNumero} disabled={enCours || !conv.annonce?.telephone}
                  className="flex-1 rounded-xl py-2.5"
                  style={{ background: (enCours || !conv.annonce?.telephone) ? "#C9C9BE" : "#E8A33D" }}>
                  <span className="text-[12px]" style={{ color: "#24261F", fontWeight: 700 }}>{t("transmettre_numero")}</span>
                </button>
                <button type="button" onClick={envoyerReponse} disabled={enCours || !reponse.trim()}
                  className="flex-1 rounded-xl py-2.5"
                  style={{ background: (enCours || !reponse.trim()) ? "#C9C9BE" : "#1F4A3D" }}>
                  <span className="text-[12px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{enCours ? "Envoi..." : "Répondre"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
/* ---------------- INVENTAIRE ---------------- */
function Inventaire({ nav }) {
  const { t } = useLang();
  const [items, setItems] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [onglet, setOnglet] = useState("materiel");
  const [showForm, setShowForm] = useState(false);
  const [modif, setModif] = useState(null);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      const { data, error } = await supabase
        .from("inventaire")
        .select("id, categorie, nom, quantite, unite, seuil, etat, note")
        .eq("exploitation", explId)
        .order("id", { ascending: false });
      if (error) { setChargement(false); alert("Erreur Supabase (inventaire) : " + error.message); return; }
      if (!annule) { setItems(data || []); setChargement(false); }
    })();
    return () => { annule = true; };
  }, []);

  const enregistrer = async (item) => {
    const explId = await getExploitationId();
    if (!explId) return;
    if (item.id) {
      const { error } = await supabase.from("inventaire").update({
        categorie: item.categorie, nom: item.nom, quantite: item.quantite,
        unite: item.unite, seuil: item.seuil, etat: item.etat, note: item.note,
      }).eq("id", item.id);
      if (error) { alert("Erreur Supabase (modif inventaire) : " + error.message); return; }
      setItems(items.map((x) => x.id === item.id ? { ...x, ...item } : x));
    } else {
      const { data, error } = await supabase.from("inventaire").insert({
        exploitation: explId,
        categorie: item.categorie, nom: item.nom, quantite: item.quantite,
        unite: item.unite, seuil: item.seuil, etat: item.etat, note: item.note,
      }).select();
      if (error) { alert("Erreur Supabase (ajout inventaire) : " + error.message); return; }
      if (data && data[0]) setItems([data[0], ...items]);
    }
    setShowForm(false);
    setModif(null);
  };

  const supprimer = async (id) => {
    const { error } = await supabase.from("inventaire").delete().eq("id", id);
    if (error) { alert("Erreur Supabase (suppr inventaire) : " + error.message); return; }
    setItems(items.filter((x) => x.id !== id));
    setDetail(null);
  };

  const liste = items.filter((i) => i.categorie === onglet);
  const alertes = items.filter((i) => i.categorie === "consommable" && Number(i.quantite) <= Number(i.seuil));

  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title="Inventaire" onBack={() => nav("dashboard")} />
      <div className="px-5">

        <div className="flex gap-3 mb-5">
          <StatCard label="Matériel" value={items.filter((i) => i.categorie === "materiel").length} />
          <StatCard label="Consommables" value={items.filter((i) => i.categorie === "consommable").length} />
          <StatCard label="À racheter" value={alertes.length} sub={alertes.length > 0 ? "stock bas" : "OK"} accent={alertes.length > 0 ? "#B8792A" : "#1F4A3D"} />
        </div>

        {alertes.length > 0 && (
          <div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
            <p className="text-[12px]" style={{ color: "#B8792A", fontWeight: 600 }}>À racheter</p>
            <p className="text-[13px] mt-1" style={{ color: "#B8792A" }}>{alertes.map((a) => a.nom).join(" · ")}</p>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <button onClick={() => setOnglet("materiel")} className="flex-1 rounded-xl py-2"
            style={{ background: onglet === "materiel" ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <span className="text-[13px]" style={{ color: onglet === "materiel" ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>Matériel</span>
          </button>
          <button onClick={() => setOnglet("consommable")} className="flex-1 rounded-xl py-2"
            style={{ background: onglet === "consommable" ? "#1F4A3D" : "#FFFFFF", border: "1px solid #E7E5DD" }}>
            <span className="text-[13px]" style={{ color: onglet === "consommable" ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>Consommables</span>
          </button>
        </div>

        {chargement && <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>}

        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {!chargement && liste.length === 0 && (
            <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>Aucun article dans cette catégorie.</p>
          )}
          {liste.map((it, i) => {
            const bas = it.categorie === "consommable" && Number(it.quantite) <= Number(it.seuil);
            return (
              <button key={it.id} onClick={() => setDetail(it)}
                className="w-full text-left px-4 py-3.5 active:bg-black/[0.02] block"
                style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
                <div className="flex items-center justify-between">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{it.nom}</p>
                  {bas && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full shrink-0"
                      style={{ background: "#FBEEDD", color: "#B8792A", fontWeight: 600 }}>stock bas</span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-1.5 text-[12px]" style={{ color: "#5C5C54" }}>
                  <span>{it.quantite} {it.unite}</span>
                  {it.categorie === "materiel" && <span>{it.etat || "—"}</span>}
                  {it.categorie === "consommable" && <span>seuil : {it.seuil} {it.unite}</span>}
                </div>
              </button>
            );
          })}
        </div>

        <button onClick={() => setShowForm(true)} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
          style={{ background: "#1F4A3D" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter un article</span>
        </button>
      </div>

      {showForm && <InventaireForm onClose={() => setShowForm(false)} onSave={enregistrer} />}
      {modif && <InventaireForm item={modif} onClose={() => setModif(null)} onSave={enregistrer} />}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={() => setDetail(null)}>
          <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: "#24261F" }}>{detail.nom}</h2>
              <button onClick={() => setDetail(null)} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
            </div>
            <p className="text-[13px]" style={{ color: "#5C5C54" }}>
              {detail.categorie === "materiel" ? "Matériel" : "Consommable"} · {detail.quantite} {detail.unite}
            </p>
            {detail.categorie === "materiel" && detail.etat && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>État : {detail.etat}</p>}
            {detail.categorie === "consommable" && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Seuil : {detail.seuil} {detail.unite}</p>}
            {detail.note && <p className="text-[12px] mt-2" style={{ color: "#8C8C82" }}>{detail.note}</p>}

            <div className="flex gap-2 mt-4">
              <button onClick={() => { setModif(detail); setDetail(null); }} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Modifier</span>
              </button>
              <button onClick={() => supprimer(detail.id)} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#C24A3D" }}>
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function InventaireForm({ item, onClose, onSave }) {
  const { t } = useLang();
  const nouveau = !item;
  const [categorie, setCategorie] = useState(item?.categorie || "materiel");
  const [nom, setNom] = useState(item?.nom || "");
  const [quantite, setQuantite] = useState(item ? String(item.quantite ?? "") : "");
  const [unite, setUnite] = useState(item?.unite || "u");
  const [seuil, setSeuil] = useState(item ? String(item.seuil ?? "") : "0");
  const [etat, setEtat] = useState(item?.etat || "");
  const [note, setNote] = useState(item?.note || "");

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };
  const valide = nom.trim() !== "" && quantite !== "" && !isNaN(Number(quantite));

  const submit = () => {
    if (!valide) return;
    onSave({
      ...(item ? { id: item.id } : {}),
      categorie, nom: nom.trim(), quantite: Number(quantite),
      unite: unite.trim() || "u",
      seuil: seuil === "" ? 0 : Number(seuil),
      etat: etat.trim(), note: note.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{nouveau ? "Nouvel article" : "Modifier l'article"}</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <div className="flex gap-2 mb-3">
          <button onClick={() => setCategorie("materiel")} className="flex-1 rounded-xl py-2"
            style={{ background: categorie === "materiel" ? "#1F4A3D" : "#FAFAF7", border: "1px solid #E7E5DD" }}>
            <span className="text-[13px]" style={{ color: categorie === "materiel" ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>Matériel</span>
          </button>
          <button onClick={() => setCategorie("consommable")} className="flex-1 rounded-xl py-2"
            style={{ background: categorie === "consommable" ? "#1F4A3D" : "#FAFAF7", border: "1px solid #E7E5DD" }}>
            <span className="text-[13px]" style={{ color: categorie === "consommable" ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>Consommable</span>
          </button>
        </div>

        <label style={fieldLabel}>Nom</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Houe, Semences maïs" style={inputStyle} />

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label style={fieldLabel}>Quantité</label>
            <input value={quantite} onChange={(e) => setQuantite(e.target.value)} type="number" step="0.01" style={inputStyle} />
          </div>
          <div>
            <label style={fieldLabel}>Unité</label>
            <input value={unite} onChange={(e) => setUnite(e.target.value)} placeholder="u, kg, L..." style={inputStyle} />
          </div>
        </div>

        {categorie === "consommable" && (
          <div className="mt-3">
            <label style={fieldLabel}>Seuil d'alerte</label>
            <input value={seuil} onChange={(e) => setSeuil(e.target.value)} type="number" step="0.01" style={inputStyle} />
          </div>
        )}

        {categorie === "materiel" && (
          <div className="mt-3">
            <label style={fieldLabel}>État</label>
            <input value={etat} onChange={(e) => setEtat(e.target.value)} placeholder="bon, usé, à réparer..." style={inputStyle} />
          </div>
        )}

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Note (facultatif)</label>
        <input value={note} onChange={(e) => setNote(e.target.value)} style={inputStyle} />

        <button onClick={submit} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{nouveau ? "Ajouter" : "Enregistrer les modifications"}</span>
        </button>
      </div>
    </div>
  );
}

/* ---------------- RÉCOLTES ---------------- */
function Recoltes({ nav }) {
  const { t } = useLang();
  const { filiere, config } = useFiliere();
  const [sorties, setSorties] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      let { data, error } = await supabase
        .from("sorties")
        .select("id, lot, date_sortie, qte, qualite, note")
              .eq("filiere", filiere)
              .eq("exploitation", explId)
         
      if (error) { setChargement(false); alert("Erreur Supabase (lecture sorties) : " + error.message); return; }

      // Première fois : semer les données de démo de cette filière
      if (!data || data.length === 0) {
        const aSemer = config.sorties.map((r) => ({
          exploitation: explId, filiere,
          lot: r.lot, date_sortie: r.date, qte: r.qte, qualite: r.qualite, note: r.note,
        }));
        const ins = await supabase.from("sorties").insert(aSemer);
        if (ins.error) { setChargement(false); alert("Erreur Supabase (semis récoltes) : " + ins.error.message); return; }
        ({ data, error } = await supabase
          .from("sorties")
          .select("id, lot, date_sortie, qte, qualite, note")
                   .eq("filiere", filiere)
                   .eq("exploitation", explId));
     
        if (error) { setChargement(false); alert("Erreur Supabase (relecture sorties) : " + error.message); return; }
      }

      if (!annule) {
        setSorties(data || []);
        setChargement(false);
      }
    })();
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filiere]);

  const enregistrer = async (nouvelle) => {
    const explId = await getExploitationId();
    if (!explId) return;
    const { data, error } = await supabase
      .from("sorties")
      .insert({ exploitation: explId, filiere, lot: nouvelle.lot, date_sortie: nouvelle.date, qte: nouvelle.qte, qualite: nouvelle.qualite, note: nouvelle.note })
      .select();
    if (error) { alert("Erreur Supabase (ajouter sortie) : " + error.message); return; }
    if (data && data[0]) setSorties([data[0], ...sorties]);
    setShowForm(false);
  };

  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title={t(config.sortiesKey)} onBack={() => nav("dashboard")} />
      <div className="px-5">
        <div className="flex gap-3 mb-5">
          <StatCard label={t("ce_mois")} value={`${sorties.length} ${t("releves")}`} sub={t(config.unitesKey)} />
          <StatCard label={t("qualite_moy")} value={sorties[0]?.qualite || "—"} sub={t("du_volume")} />
        </div>

        {chargement && (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>
        )}

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("historique")}</p>
        <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {sorties.length === 0 && !chargement && (
            <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>{t("aucune_tache")}</p>
          )}
          {sorties.map((r, i) => (
            <div key={r.id} className="px-4 py-3.5 flex items-center justify-between" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
              <div>
                <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.lot}</p>
                <p className="text-[12px] mt-0.5" style={{ color: "#1F4A3D" }}>{r.date_sortie}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1.5 justify-end">
                  <Scale size={12} color="#5C5C54" />
                  <span className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.qte}</span>
                </div>
                <div className="flex items-center gap-1 justify-end mt-1">
                  <span className="text-[11px] px-1.5 py-0.5 rounded" style={{ background: "#FAFAF7", color: "#1F4A3D", fontWeight: 600 }}>{r.qualite}</span>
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

        <button onClick={() => setShowForm(true)} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2" style={{ background: "#24261F" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("enregistrer_recolte")}</span>
        </button>
      </div>
      {showForm && <SortieForm onClose={() => setShowForm(false)} onSave={enregistrer} />}
    </div>
  );
}

function SortieForm({ onClose, onSave }) {
  const { t } = useLang();
  const { filiere, config } = useFiliere();
  const lotsSupabase = ["Lot Nord", "Lot Ravine", "Lot Colline", "Lot Rivière", "Bassin A", "Bassin B", "Bassin C", "Enclos 1", "Enclos 2"];
  const lotsDefaut = config.unites.map((u) => u.nom);
  const lots = [...new Set([...lotsDefaut, ...lotsSupabase])];
  const [lot, setLot] = useState(lots[0] || "");
  const [qte, setQte] = useState("");
  const [qualite, setQualite] = useState("AA");
  const [note, setNote] = useState(4);

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = { width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F" };

  const submit = () => {
    if (!qte.trim()) return;
    const now = new Date();
    onSave({
      lot,
      date: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
      qte: qte.trim(), qualite, note,
    });
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
      <div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF" }}>
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("enregistrer_recolte")}</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <label style={fieldLabel}>{t("parcelle")}</label>
        <select value={lot} onChange={(e) => setLot(e.target.value)} style={inputStyle}>
          {lots.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label style={fieldLabel}>{t("quantite")}</label>
            <input value={qte} onChange={(e) => setQte(e.target.value)} placeholder="ex. 340 kg" style={inputStyle} autoFocus />
          </div>
          <div>
            <label style={fieldLabel}>{t("qualite_moy")}</label>
            <input value={qualite} onChange={(e) => setQualite(e.target.value)} placeholder="AA" style={inputStyle} />
          </div>
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>{t("priorite")}</label>
        <div className="flex gap-1.5 mt-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setNote(n)} className="flex-1 rounded-xl py-2.5" style={{ background: note === n ? "#1F4A3D" : "#FAFAF7", border: "1px solid #E7E5DD" }}>
              <Star size={16} fill={note === n ? "#E8A33D" : "none"} color="#E8A33D" style={{ margin: "auto", display: "block" }} />
            </button>
          ))}
        </div>

        <button onClick={submit} disabled={!qte.trim()} className="w-full rounded-2xl py-3.5 mt-5" style={{ background: qte.trim() ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("soumettre_archiver")}</span>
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

        <button onClick={() => nav("taches")} className="w-full rounded-2xl p-4 mb-5 flex items-center justify-between active:scale-[0.99] transition-transform" style={{ background: "#1F4A3D" }}>
          <div className="flex items-center gap-3">
            <ClipboardList size={20} color="#FAFAF7" />
            <div className="text-left">
              <p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("taches_travail")}</p>
              <p className="text-[12px]" style={{ color: "#B9D3C4" }}>{t("creer_assigner")}</p>
            </div>
          </div>
          <ChevronRight size={18} color="#B9D3C4" />
        </button>

        <button onClick={() => nav("rapports")} className="w-full rounded-2xl p-4 mb-5 flex items-center justify-between active:scale-[0.99] transition-transform" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <div className="flex items-center gap-3">
            <FileText size={20} color="#1F4A3D" />
            <div className="text-left">
              <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{t("rapports_mission")}</p>
              <p className="text-[12px]" style={{ color: "#5C5C54" }}>{t("desc_rapports")}</p>
            </div>
          </div>
          <ChevronRight size={18} color="#8C8C82" />
        </button>

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("presence")}</p>
        <div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {equipe.map((e, i) => (
            <button key={i} onClick={() => toggle(i)} className="w-full px-4 py-3.5 flex items-center gap-3 text-left active:bg-black/[0.02]" style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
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

/* ---------------- TÂCHES ---------------- */
function TacheForm({ tache, onClose, onSave }) {
  const nouveau = !tache;
  const [titre, setTitre] = useState(tache?.titre || "");
  const [lot, setLot] = useState(tache?.lot || "");
  const [assigne, setAssigne] = useState(tache?.assigne || "");
  const [echeance, setEcheance] = useState(tache?.echeance || "");
  const [priorite, setPriorite] = useState(tache?.priorite || "Normale");
  const [fait, setFait] = useState(!!tache?.fait);

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };
  const valide = titre.trim() !== "";

  const submit = () => {
    if (!valide) return;
    onSave({
      ...(tache ? { id: tache.id } : {}),
      titre: titre.trim(), lot: lot.trim(), assigne: assigne.trim(),
      echeance: echeance.trim(), priorite, fait,
    });
  };

    const prios = [
    { id: "Basse", label: "Basse" },
    { id: "Normale", label: "Normale" },
    { id: "Haute", label: "Haute" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{nouveau ? "Nouvelle tâche" : "Modifier la tâche"}</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <label style={fieldLabel}>Titre</label>
        <input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Arroser les germoirs" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Lot / parcelle</label>
        <input value={lot} onChange={(e) => setLot(e.target.value)} placeholder="ex. Lot Nord" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Assigné à</label>
        <input value={assigne} onChange={(e) => setAssigne(e.target.value)} placeholder="ex. Jean" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Échéance</label>
        <input value={echeance} onChange={(e) => setEcheance(e.target.value)} placeholder="ex. Aujourd'hui, 24 août" style={inputStyle} />

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Priorité</label>
        <div className="flex gap-2 mt-2">
          {prios.map((p) => (
            <button key={p.id} type="button" onClick={() => setPriorite(p.id)} className="flex-1 rounded-xl py-2"
              style={{ background: priorite === p.id ? "#1F4A3D" : "#FAFAF7", border: "1px solid #E7E5DD" }}>
              <span className="text-[12px]" style={{ color: priorite === p.id ? "#FAFAF7" : "#5C5C54", fontWeight: 600 }}>{p.label}</span>
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 mt-4">
          <input type="checkbox" checked={fait} onChange={(e) => setFait(e.target.checked)} />
          <span className="text-[13px]" style={{ color: "#24261F" }}>Tâche terminée</span>
        </label>

        <button onClick={submit} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{nouveau ? "Ajouter la tâche" : "Enregistrer les modifications"}</span>
        </button>
      </div>
    </div>
  );
}

function Taches({ nav }) {
  const { t } = useLang();
  const {signOut} = useAuth();
  const [taches, setTaches] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [modif, setModif] = useState(null);
  const [detail, setDetail] = useState(null);
  const [supprEnCours, setSupprEnCours] = useState(false);
  const [confirmDeconnexion, setConfirmDeconnexion] = useState(false);

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      const { data, error } = await supabase
        .from("taches")
        .select("id, titre, lot, assigne, priorite, echeance, fait")
        .eq("exploitation", explId)
        .order("id", { ascending: false });
      if (error) { setChargement(false); alert("Erreur Supabase (taches) : " + error.message); return; }
      if (!annule) { setTaches(data || []); setChargement(false); }
    })();
    return () => { annule = true; };
  }, []);

  const enregistrer = async (tache) => {
    const explId = await getExploitationId();
    if (!explId) return;
    if (tache.id) {
      const { error } = await supabase.from("taches").update({
        titre: tache.titre, lot: tache.lot, assigne: tache.assigne,
        echeance: tache.echeance, priorite: tache.priorite, fait: tache.fait,
      }).eq("id", tache.id);
      if (error) { alert("Erreur Supabase (modif tache) : " + error.message); return; }
      setTaches((prev) => prev.map((x) => x.id === tache.id ? { ...x, ...tache } : x));
    } else {
      const { data, error } = await supabase.from("taches").insert({
        exploitation: explId,
        titre: tache.titre, lot: tache.lot, assigne: tache.assigne,
        echeance: tache.echeance, priorite: tache.priorite, fait: tache.fait,
      }).select();
      if (error) { alert("Erreur Supabase (ajout tache) : " + error.message); return; }
      if (data && data[0]) setTaches((prev) => [data[0], ...prev]);
    }
    setShowForm(false);
    setModif(null);
  };

  const basculerFait = async (tache) => {
    const nouveauFait = !tache.fait;
    const { error } = await supabase.from("taches").update({ fait: nouveauFait }).eq("id", tache.id);
    if (error) { alert("Erreur Supabase (maj tache) : " + error.message); return; }
    setTaches((prev) => prev.map((x) => x.id === tache.id ? { ...x, fait: nouveauFait } : x));
    setDetail((d) => d && d.id === tache.id ? { ...d, fait: nouveauFait } : d);
  };

  const supprimer = async (id) => {
    setSupprEnCours(true);
    const { error } = await supabase.from("taches").delete().eq("id", id);
    setSupprEnCours(false);
    if (error) { alert("Erreur Supabase (suppr tache) : " + error.message); return; }
    setTaches((prev) => prev.filter((x) => x.id !== id));
    setDetail(null);
  };

  const aFaire = taches.filter((x) => !x.fait);
  const terminees = taches.filter((x) => x.fait);

   const couleurPrio = (p) =>
    p === "Haute" ? { bg: "#FBE4E1", fg: "#C24A3D" } :
    p === "Basse" ? { bg: "#EAF2EA", fg: "#1F4A3D" } :
    { bg: "#EDEBE4", fg: "#5C5C54" };
  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title="Tâches" onBack={() => nav("dashboard")} />
      <div className="px-5">

        <div className="flex gap-3 mb-5">
          <StatCard label="À faire" value={aFaire.length} accent={aFaire.length > 0 ? "#B8792A" : "#1F4A3D"} />
          <StatCard label="Terminées" value={terminees.length} />
        </div>

        {chargement && <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>}

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>À faire</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {!chargement && aFaire.length === 0 && (
            <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>Aucune tâche à faire.</p>
          )}
          {aFaire.map((ta, i) => {
            const c = couleurPrio(ta.priorite);
            return (
              <button key={ta.id} type="button" onClick={() => setDetail(ta)}
                className="w-full text-left px-4 py-3.5 active:bg-black/[0.02] block"
                style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{ta.titre}</p>
                  <span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ background: c.bg, color: c.fg, fontWeight: 600 }}>
                    {ta.priorite}
                  </span>
                </div>
                {(ta.lot || ta.assigne || ta.echeance) && (
                  <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>
                    {[ta.echeance, ta.lot, ta.assigne].filter(Boolean).join(" · ")}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>Terminées</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {!chargement && terminees.length === 0 && (
            <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>Aucune tâche terminée.</p>
          )}
          {terminees.map((ta, i) => (
            <button key={ta.id} type="button" onClick={() => setDetail(ta)}
              className="w-full text-left px-4 py-3.5 active:bg-black/[0.02] block"
              style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
              <p className="text-[14px]" style={{ color: "#8C8C82", fontWeight: 600, textDecoration: "line-through" }}>{ta.titre}</p>
              {(ta.echeance || ta.lot || ta.assigne) && (
                <p className="text-[12px] mt-1" style={{ color: "#8C8C82" }}>
                  {[ta.echeance, ta.lot, ta.assigne].filter(Boolean).join(" · ")}
                </p>
              )}
            </button>
          ))}
        </div>

        <button onClick={() => setShowForm(true)} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
          style={{ background: "#1F4A3D" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter une tâche</span>
        </button>
         
                 {!confirmDeconnexion ? (
          <button
            type="button"
            onClick={() => setConfirmDeconnexion(true)}
            className="w-full rounded-2xl py-3 mt-3"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
          >
            <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Se déconnecter</span>
          </button>
        ) : (
          <div className="mt-3 rounded-2xl p-4" style={{ background: "#FBE4E1" }}>
            <p className="text-[13px] mb-3" style={{ color: "#24261F", fontWeight: 600 }}>
              Confirmer la déconnexion ?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => { setConfirmDeconnexion(false); await signOut(); }}
                className="flex-1 rounded-xl py-2.5"
                style={{ background: "#C24A3D" }}
              >
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Oui, me déconnecter</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeconnexion(false)}
                className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
              >
                <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Non</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && <TacheForm onClose={() => setShowForm(false)} onSave={enregistrer} />}
      {modif && <TacheForm tache={modif} onClose={() => setModif(null)} onSave={enregistrer} />}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={() => setDetail(null)}>
          <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: "#24261F" }}>{detail.titre}</h2>
              <button onClick={() => setDetail(null)} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
            </div>
            {detail.echeance && <p className="text-[12px]" style={{ color: "#5C5C54" }}>Échéance : {detail.echeance}</p>}
            {detail.lot && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Lot / parcelle : {detail.lot}</p>}
            {detail.assigne && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Assigné à : {detail.assigne}</p>}
            <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Priorité : {detail.priorite}</p>

            <label className="flex items-center gap-2 mt-4">
              <input type="checkbox" checked={!!detail.fait} onChange={() => basculerFait(detail)} />
              <span className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>Tâche terminée</span>
            </label>

            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => { const d = detail; setDetail(null); setModif(d); }} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Modifier</span>
              </button>
              <button type="button" disabled={supprEnCours} onClick={() => supprimer(detail.id)} className="flex-1 rounded-xl py-2.5"
                style={{ background: supprEnCours ? "#C9C9BE" : "#C24A3D" }}>
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{supprEnCours ? "Suppression..." : "Supprimer"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- MÉTÉO RÉELLE (Open-Meteo + Leaflet, mondial) ---------------- */
function Meteo({ nav }) {
  const { t } = useLang();
  const [requete, setRequete] = useState("");
  const [resultats, setResultats] = useState([]);
  const [recherche, setRecherche] = useState(false);
  const [erreur, setErreur] = useState("");
  const [lieu, setLieu] = useState(null);
  const [meteo, setMeteo] = useState(null);
  const [previsions, setPrevisions] = useState([]);
  const [chargementMeteo, setChargementMeteo] = useState(false);

  const mapRef = useRef(null);
  const mapDivRef = useRef(null);
  const markerRef = useRef(null);
  const pluieRef = useRef(null);

  const libelleCode = (c) => {
    if (c === 0) return "Ciel dégagé";
    if (c === 1 || c === 2) return "Partiellement nuageux";
    if (c === 3) return "Couvert";
    if (c === 45 || c === 48) return "Brouillard";
    if (c === 51 || c === 53 || c === 55) return "Bruine";
    if (c === 61 || c === 63 || c === 65) return "Pluie";
    if (c === 66 || c === 67) return "Pluie verglaçante";
    if (c === 71 || c === 73 || c === 75) return "Neige";
    if (c === 77) return "Grains de neige";
    if (c === 80 || c === 81 || c === 82) return "Averses";
    if (c === 85 || c === 86) return "Averses de neige";
    if (c === 95) return "Orage";
    if (c === 96 || c === 99) return "Orage avec grêle";
    return "—";
  };

  const jourCourt = (iso) => {
    try {
      return new Date(iso).toLocaleDateString("fr-FR", { weekday: "short" });
    } catch (e) { return iso; }
  };

  // --- Initialise la carte Leaflet une seule fois ---
  useEffect(() => {
    if (mapRef.current || !mapDivRef.current) return;
    const map = L.map(mapDivRef.current, { zoomControl: true, attributionControl: true })
      .setView([0, 0], 2);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);
    mapRef.current = map;
    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  // --- Met à jour marqueur + couche pluie quand le lieu change ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !lieu) return;

    map.setView([lieu.lat, lieu.lon], 7);

    if (markerRef.current) markerRef.current.remove();
    markerRef.current = L.marker([lieu.lat, lieu.lon]).addTo(map)
      .bindPopup(lieu.nom || "Lieu");

    // Couche de précipitations Open-Meteo (image radar, mondiale)
    if (pluieRef.current) { map.removeLayer(pluieRef.current); pluieRef.current = null; }
    const url = `https://tile.open-meteo.com/weather-radar/{z}/{x}/{y}.png`;
    pluieRef.current = L.tileLayer(url, { opacity: 0.55, maxZoom: 12 }).addTo(map);
  }, [lieu]);

  const chercher = async () => {
    const q = requete.trim();
    if (!q) return;
    setErreur("");
    setResultats([]);
    setRecherche(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=fr&format=json`
      );
      const data = await res.json();
      const liste = (data.results || []).map((r) => ({
        nom: r.name, pays: r.country || "", region: r.admin1 || "",
        lat: r.latitude, lon: r.longitude,
      }));
      if (liste.length === 0) setErreur("Aucun lieu trouvé pour « " + q + " ». Essaie un autre nom.");
      else setResultats(liste);
    } catch (e) {
      setErreur("Recherche impossible (réseau). Vérifie ta connexion.");
    } finally { setRecherche(false); }
  };

  const chargerMeteo = async (l) => {
    setLieu(l);
    setResultats([]);
    setErreur("");
    setChargementMeteo(true);
    setMeteo(null);
    setPrevisions([]);
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}` +
        `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum` +
        `&timezone=auto&forecast_days=5`;
      const res = await fetch(url);
      const data = await res.json();
      const cur = data.current || {};
      setMeteo({
        temp: cur.temperature_2m,
        humidite: cur.relative_humidity_2m,
        vent: cur.wind_speed_10m,
        pluie: cur.precipitation,
        code: cur.weather_code,
      });
      const d = data.daily || {};
      if (Array.isArray(d.time)) {
        setPrevisions(d.time.map((iso, i) => ({
          date: iso,
          max: d.temperature_2m_max ? d.temperature_2m_max[i] : null,
          min: d.temperature_2m_min ? d.temperature_2m_min[i] : null,
          pluie: d.precipitation_sum ? d.precipitation_sum[i] : null,
          code: d.weather_code ? d.weather_code[i] : null,
        })));
      }
    } catch (e) {
      setErreur("Météo indisponible pour ce lieu (réseau).");
    } finally { setChargementMeteo(false); }
  };

  const maPosition = () => {
    if (!navigator.geolocation) { setErreur("Géolocalisation non supportée par ce navigateur."); return; }
    setErreur("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        chargerMeteo({ nom: "Ma position", pays: "", region: "", lat: latitude, lon: longitude });
      },
      () => setErreur("Position refusée ou indisponible."),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = { width: "100%", padding: "11px 12px", borderRadius: 12, border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F" };

  return (
    <div className="pb-24">
      <TopBar title={t("titre_meteo")} onBack={() => nav("dashboard")} />
      <div className="px-5">

        <label style={fieldLabel}>Lieu (ville, village, région…)</label>
        <div className="flex gap-2 mt-1.5">
          <input value={requete} onChange={(e) => setRequete(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") chercher(); }}
            placeholder="ex. Bukavu, Paris, Kinshasa…" style={inputStyle} autoComplete="off" />
          <button type="button" onClick={chercher} disabled={recherche || !requete.trim()}
            className="rounded-xl px-4 shrink-0"
            style={{ background: (recherche || !requete.trim()) ? "#C9C9BE" : "#1F4A3D" }}>
            <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
              {recherche ? "..." : "Chercher"}
            </span>
          </button>
        </div>

        <button type="button" onClick={maPosition}
          className="w-full rounded-xl py-2.5 mt-2 flex items-center justify-center gap-2"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <MapPin size={15} color="#1F4A3D" />
          <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Utiliser ma position</span>
        </button>

        {erreur && (
          <div className="rounded-xl p-3 mt-3" style={{ background: "#FBE4E1" }}>
            <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>{erreur}</p>
          </div>
        )}

        {resultats.length > 0 && (
          <div className="rounded-2xl overflow-hidden mt-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            {resultats.map((r, i) => (
              <button type="button" key={i} onClick={() => chargerMeteo(r)}
                className="w-full text-left px-4 py-3 active:bg-black/[0.02] block"
                style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
                <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{r.nom}</p>
                <p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>
                  {[r.region, r.pays].filter(Boolean).join(" · ") || "—"}
                </p>
              </button>
            ))}
          </div>
        )}

        {chargementMeteo && (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>Chargement de la météo...</p>
        )}

        {lieu && meteo && !chargementMeteo && (
          <>
            <div className="rounded-2xl p-5 mt-4" style={{ background: "#24261F" }}>
              <p className="text-[12px]" style={{ color: "#8C8C82" }}>
                {[lieu.nom, lieu.region, lieu.pays].filter(Boolean).join(" · ")}
              </p>
              <p className="text-[38px] mt-1" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>
                {Math.round(meteo.temp)}°C
              </p>
              <p className="text-[13px]" style={{ color: "#E8A33D" }}>{libelleCode(meteo.code)}</p>
              <div className="flex justify-between mt-5 pt-4" style={{ borderTop: "1px solid #2E3B34" }}>
                <div>
                  <p className="text-[11px]" style={{ color: "#8C8C82" }}>Humidité</p>
                  <p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{meteo.humidite} %</p>
                </div>
                <div>
                  <p className="text-[11px]" style={{ color: "#8C8C82" }}>Vent</p>
                  <p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{meteo.vent} km/h</p>
                </div>
                <div>
                  <p className="text-[11px]" style={{ color: "#8C8C82" }}>Pluie</p>
                  <p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{meteo.pluie} mm</p>
                </div>
              </div>
            </div>

            {previsions.length > 0 && (
              <div className="rounded-2xl p-4 mt-3" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <p className="text-[12px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
                  Prévisions 5 jours
                </p>
                <div className="flex justify-between">
                  {previsions.map((p, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 flex-1">
                      <p className="text-[11px]" style={{ color: "#8C8C82" }}>{jourCourt(p.date)}</p>
                      <p className="text-[13px]" style={{ color: "#24261F", fontWeight: 600 }}>
                        {p.max != null ? Math.round(p.max) + "°" : "—"}
                      </p>
                      <p className="text-[11px]" style={{ color: "#8C8C82" }}>
                        {p.min != null ? Math.round(p.min) + "°" : "—"}
                      </p>
                      <p className="text-[10px]" style={{ color: "#1F4A3D" }}>
                        {p.pluie != null ? p.pluie + " mm" : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl mt-3 overflow-hidden" style={{ border: "1px solid #E7E5DD" }}>
              <div ref={mapDivRef} style={{ height: 260, width: "100%" }} />
            </div>
            <p className="text-[11px] text-center mt-2" style={{ color: "#8C8C82" }}>
              Carte OpenStreetMap · couche pluie Open-Meteo
            </p>
          </>
        )}

      </div>
    </div>
  );
}

/* ---------------- RAPPORTS DE MISSION ---------------- */

function RapportForm({ rapport, onClose, onSave }) {
  const nouveau = !rapport;
  const [dateRapport, setDateRapport] = useState(rapport?.date_rapport || "");
  const [heure, setHeure] = useState(rapport?.heure || "");
  const [auteur, setAuteur] = useState(rapport?.auteur || "");
  const [lot, setLot] = useState(rapport?.lot || "");
  const [tache, setTache] = useState(rapport?.tache || "");
  const [observation, setObservation] = useState(rapport?.observation || "");

  const fieldLabel = { fontSize: 11, fontWeight: 600, color: "#5C5C54", letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = {
    width: "100%", marginTop: 6, padding: "11px 12px", borderRadius: 12,
    border: "1px solid #E7E5DD", background: "#FAFAF7", fontSize: 14, color: "#24261F",
  };
  const valide = observation.trim() !== "" || lot.trim() !== "" || tache.trim() !== "";

  const submit = () => {
    if (!valide) return;
    onSave({
      ...(rapport ? { id: rapport.id } : {}),
      date_rapport: dateRapport.trim(),
      heure: heure.trim(),
      auteur: auteur.trim(),
      lot: lot.trim(),
      tache: tache.trim(),
      observation: observation.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={onClose}>
      <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{nouveau ? "Nouveau rapport" : "Modifier le rapport"}</h2>
          <button onClick={onClose} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label style={fieldLabel}>Date</label>
            <input value={dateRapport} onChange={(e) => setDateRapport(e.target.value)} placeholder="ex. 24 août" style={inputStyle} />
          </div>
          <div>
            <label style={fieldLabel}>Heure</label>
            <input value={heure} onChange={(e) => setHeure(e.target.value)} placeholder="ex. 09:30" style={inputStyle} />
          </div>
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Auteur</label>
        <input value={auteur} onChange={(e) => setAuteur(e.target.value)} placeholder="ex. Jean" style={inputStyle} />

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label style={fieldLabel}>Lot / parcelle</label>
            <input value={lot} onChange={(e) => setLot(e.target.value)} placeholder="ex. Lot Nord" style={inputStyle} />
          </div>
          <div>
            <label style={fieldLabel}>Tâche</label>
            <input value={tache} onChange={(e) => setTache(e.target.value)} placeholder="ex. Arrosage" style={inputStyle} />
          </div>
        </div>

        <label style={{ ...fieldLabel, display: "block", marginTop: 12 }}>Observation</label>
        <textarea value={observation} onChange={(e) => setObservation(e.target.value)} rows={4}
          placeholder="Décrivez ce qui a été fait, les observations..."
          style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }} />

        <button onClick={submit} disabled={!valide} className="w-full rounded-2xl py-3.5 mt-5"
          style={{ background: valide ? "#1F4A3D" : "#C9C9BE" }}>
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{nouveau ? "Ajouter le rapport" : "Enregistrer les modifications"}</span>
        </button>
      </div>
    </div>
  );
}

function Rapports({ nav }) {
  const { t } = useLang();
  const [rapports, setRapports] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [modif, setModif] = useState(null);
  const [detail, setDetail] = useState(null);
  const [supprEnCours, setSupprEnCours] = useState(false);

  useEffect(() => {
    let annule = false;
    (async () => {
      const explId = await getExploitationId();
      if (!explId || annule) return;
      const { data, error } = await supabase
        .from("rapports")
        .select("id, date_rapport, heure, auteur, lot, tache, observation, medias")
        .eq("exploitation", explId)
        .order("id", { ascending: false });
      if (error) { setChargement(false); alert("Erreur Supabase (rapports) : " + error.message); return; }
      if (!annule) { setRapports(data || []); setChargement(false); }
    })();
    return () => { annule = true; };
  }, []);

  const enregistrer = async (rapport) => {
    const explId = await getExploitationId();
    if (!explId) return;
    if (rapport.id) {
      const { error } = await supabase.from("rapports").update({
        date_rapport: rapport.date_rapport, heure: rapport.heure, auteur: rapport.auteur,
        lot: rapport.lot, tache: rapport.tache, observation: rapport.observation,
      }).eq("id", rapport.id);
      if (error) { alert("Erreur Supabase (modif rapport) : " + error.message); return; }
      setRapports((prev) => prev.map((x) => x.id === rapport.id ? { ...x, ...rapport } : x));
    } else {
      const { data, error } = await supabase.from("rapports").insert({
        exploitation: explId,
        date_rapport: rapport.date_rapport, heure: rapport.heure, auteur: rapport.auteur,
        lot: rapport.lot, tache: rapport.tache, observation: rapport.observation,
      }).select();
      if (error) { alert("Erreur Supabase (ajout rapport) : " + error.message); return; }
      if (data && data[0]) setRapports((prev) => [data[0], ...prev]);
    }
    setShowForm(false);
    setModif(null);
  };

  const supprimer = async (id) => {
    setSupprEnCours(true);
    const { error } = await supabase.from("rapports").delete().eq("id", id);
    setSupprEnCours(false);
    if (error) { alert("Erreur Supabase (suppr rapport) : " + error.message); return; }
    setRapports((prev) => prev.filter((x) => x.id !== id));
    setDetail(null);
  };

  return (
    <div className="pb-24 relative min-h-full">
      <TopBar title="Rapports" onBack={() => nav("dashboard")} />
      <div className="px-5">

        <div className="flex gap-3 mb-5">
          <StatCard label="Rapports" value={rapports.length} />
          <StatCard label="Dernier" value={rapports.length > 0 ? (rapports[0].date_rapport || "—") : "—"} />
        </div>

        {chargement && <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>{t("chargement")}</p>}

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>Historique</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          {!chargement && rapports.length === 0 && (
            <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>Aucun rapport pour le moment.</p>
          )}
          {rapports.map((r, i) => (
            <button key={r.id} type="button" onClick={() => setDetail(r)}
              className="w-full text-left px-4 py-3.5 active:bg-black/[0.02] block"
              style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none", background: "transparent" }}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>
                  {r.tache || r.lot || "Rapport"}
                </p>
                <span className="text-[11px] shrink-0" style={{ color: "#8C8C82" }}>
                  {[r.date_rapport, r.heure].filter(Boolean).join(" · ")}
                </span>
              </div>
              <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>
                {[r.lot, r.auteur].filter(Boolean).join(" · ")}
              </p>
              {r.observation && (
                <p className="text-[12px] mt-1" style={{ color: "#8C8C82", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {r.observation}
                </p>
              )}
            </button>
          ))}
        </div>

        <button onClick={() => setShowForm(true)} className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
          style={{ background: "#1F4A3D" }}>
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter un rapport</span>
        </button>
      </div>

      {showForm && <RapportForm onClose={() => setShowForm(false)} onSave={enregistrer} />}
      {modif && <RapportForm rapport={modif} onClose={() => setModif(null)} onSave={enregistrer} />}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.45)" }} onClick={() => setDetail(null)}>
          <div className="rounded-2xl p-5 w-full" style={{ background: "#FFFFFF", maxHeight: "88%", overflowY: "auto", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: "#24261F" }}>
                {detail.tache || detail.lot || "Rapport"}
              </h2>
              <button onClick={() => setDetail(null)} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
            </div>
            {(detail.date_rapport || detail.heure) && (
              <p className="text-[12px]" style={{ color: "#5C5C54" }}>{[detail.date_rapport, detail.heure].filter(Boolean).join(" · ")}</p>
            )}
            {detail.lot && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Lot / parcelle : {detail.lot}</p>}
            {detail.auteur && <p className="text-[12px] mt-1" style={{ color: "#5C5C54" }}>Auteur : {detail.auteur}</p>}
            {detail.observation && <p className="text-[13px] mt-3" style={{ color: "#24261F", whiteSpace: "pre-wrap" }}>{detail.observation}</p>}

            <div className="flex gap-2 mt-5">
              <button type="button" onClick={() => { const d = detail; setDetail(null); setModif(d); }} className="flex-1 rounded-xl py-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Modifier</span>
              </button>
              <button type="button" disabled={supprEnCours} onClick={() => supprimer(detail.id)} className="flex-1 rounded-xl py-2.5"
                style={{ background: supprEnCours ? "#C9C9BE" : "#C24A3D" }}>
                <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{supprEnCours ? "Suppression..." : "Supprimer"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- ABONNEMENT ---------------- */
function Abonnement({ nav, statut, setStatut }) {
  const [nbAttente, setNbAttente] = useState(0);
  const { t } = useLang();
  const { user, profil, role, signOut } = useAuth();
  const [offre, setOffre] = useState("annuel");
  const [deconnexion, setDeconnexion] = useState(false);
  const [paiementOuvert, setPaiementOuvert] = useState(false);

  // Bloc 6/8 — compte + bouton déconnexion
    const estFondateur = VIP_EMAILS.includes((user?.email || "").toLowerCase());
  useEffect(() => {
    if (!estFondateur) return;
    (async () => {
      const { data } = await supabase
        .from("paiements")
        .select("id")
        .eq("statut", "en_attente");
      setNbAttente((data && data.length) || 0);
    })();
  }, [estFondateur]);

  const BlocMonCompte = (
    <div className="rounded-2xl p-4 mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
      <p className="text-[11px] uppercase tracking-wider mb-2" style={{ color: "#1F4A3D", fontWeight: 600, letterSpacing: "0.06em" }}>
        Mon compte
      </p>
      <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>
        {profil?.nom || user?.email || "—"}
      </p>
      <p className="text-[12px] mt-0.5" style={{ color: "#5C5C54" }}>
        {user?.email || "—"}
      </p>
            <p className="text-[11px] mt-2 px-2 py-0.5 rounded-full inline-block"
         style={{
           background: role === "ouvrier" ? "#FBEEDD" : role === "agronome" ? "#E8EEF9" : "#EAF2EA",
           color: role === "ouvrier" ? "#B8792A" : role === "agronome" ? "#2D5BA8" : "#1F4A3D",
           fontWeight: 600,
         }}>
        {role === "ouvrier" ? "Ouvrier" : role === "proprietaire" ? "Propriétaire" : role === "agronome" ? "Agronome" : (role || "—")}
      </p>

      {!deconnexion ? (
        <button type="button" onClick={() => setDeconnexion(true)}
          className="w-full rounded-xl py-2.5 mt-4 flex items-center justify-center gap-2"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <span className="text-[13px]" style={{ color: "#C24A3D", fontWeight: 600 }}>Se déconnecter</span>
        </button>
      ) : (
        <div className="mt-4 rounded-xl p-3" style={{ background: "#FBE4E1" }}>
          <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>
            Confirmer la déconnexion ?
          </p>
          <div className="flex gap-2 mt-2">
            <button type="button" onClick={async () => { setDeconnexion(false); await signOut(); }}
              className="flex-1 rounded-xl py-2"
              style={{ background: "#C24A3D" }}>
              <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Oui, me déconnecter</span>
            </button>
            <button type="button" onClick={() => setDeconnexion(false)}
              className="flex-1 rounded-xl py-2"
              style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>Non</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (statut.proprietaire) {
    return (
      <div className="pb-24">
        <TopBar title={t("compte")} onBack={() => nav("dashboard")} />
        <div className="px-5">
           {BlocMonCompte}
           {estFondateur && (
             <button type="button" onClick={() => nav("paiements_attente")}
               className="w-full rounded-2xl p-4 mb-4 flex items-center justify-between text-left"
               style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
               <div className="flex items-center gap-3">
                 <FileText size={20} color="#1F4A3D" />
                 <div>
                   <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>Paiements en attente</p>
                   <p className="text-[12px]" style={{ color: "#5C5C54" }}>
                     {nbAttente} demande{nbAttente > 1 ? "s" : ""} à vérifier
                   </p>
                 </div>
               </div>
               <ChevronRight size={16} color="#8C8C82" />
             </button>
           )}
          <div className="rounded-2xl p-5 mb-4" style={{ background: "#1F4A3D" }}>
            <CheckCircle2 size={28} color="#E8A33D" />
            <p className="text-[18px] mt-3" style={{ fontFamily: "'Fraunces', serif", color: "#FAFAF7", fontWeight: 600 }}>{t("statut_proprietaire_actif")}</p>
            <p className="text-[12px] mt-1" style={{ color: "#B9D3C4" }}>{t("proprietaire_note")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <TopBar title={t("compte")} onBack={() => nav("dashboard")} />
      <div className="px-5">
         {BlocMonCompte}
                   {estFondateur && (
            <button type="button" onClick={() => nav("paiements_attente")}
              className="w-full rounded-2xl p-4 mb-4 flex items-center justify-between text-left"
              style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              <div className="flex items-center gap-3">
                <FileText size={20} color="#1F4A3D" />
                <div>
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>Paiements en attente</p>
                  <p className="text-[12px]" style={{ color: "#5C5C54" }}>
                    {nbAttente} demande{nbAttente > 1 ? "s" : ""} à vérifier
                  </p>
                </div>
              </div>
              <ChevronRight size={16} color="#8C8C82" />
            </button>
          )}
              {true ? (
          <div className="rounded-2xl p-4 mb-5" style={{ background: "#FBEEDD" }}>
            <p className="text-[13px]" style={{ color: "#B8792A", fontWeight: 600 }}>{t("essai_expire")}</p>
            <p className="text-[12px] mt-1" style={{ color: "#B8792A" }}>{t("abonnez_vous")}</p>
          </div>
        ) : (
          <div className="rounded-2xl p-4 mb-5 flex items-center gap-3" style={{ background: "#EAF2EA" }}>
            <Calendar size={18} color="#1F4A3D" />
            <p className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>
              {statut.joursRestants} {t("essai_restant")}
            </p>
          </div>
        )}

        <button
          onClick={() => { const s = { ...statut, proprietaire: true }; setStatut(s); }}
          className="w-full rounded-2xl p-4 mb-5 flex items-center justify-between text-left"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
        >
          <div className="flex items-center gap-3">
            <UserCircle size={22} color="#1F4A3D" />
            <div>
              <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{t("compte_proprietaire")}</p>
              <p className="text-[12px] mt-0.5" style={{ color: "#5C5C54" }}>{t("proprietaire_desc")}</p>
            </div>
          </div>
          <ChevronRight size={16} color="#8C8C82" />
        </button>

        <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("choisir_offre")}</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={() => setOffre("mensuel")} className="rounded-2xl p-4 text-left" style={{ background: offre === "mensuel" ? "#1F4A3D" : "#FFFFFF", border: `1.5px solid ${offre === "mensuel" ? "#1F4A3D" : "#E7E5DD"}` }}>
            <p className="text-[13px]" style={{ color: offre === "mensuel" ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>{t("offre_mensuelle")}</p>
            <p className="mt-2" style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700, color: offre === "mensuel" ? "#FAFAF7" : "#24261F" }}>1$<span style={{ fontSize: 12, fontWeight: 500 }}> {t("par_mois")}</span></p>
          </button>
          <button onClick={() => setOffre("annuel")} className="rounded-2xl p-4 text-left relative" style={{ background: offre === "annuel" ? "#1F4A3D" : "#FFFFFF", border: `1.5px solid ${offre === "annuel" ? "#1F4A3D" : "#E7E5DD"}` }}>
            <span className="text-[9px] px-2 py-0.5 rounded-full absolute top-3 right-3" style={{ background: "#E8A33D", color: "#24261F", fontWeight: 700 }}>{t("economie_3_mois")}</span>
            <p className="text-[13px]" style={{ color: offre === "annuel" ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>{t("offre_annuelle")}</p>
            <p className="mt-2" style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700, color: offre === "annuel" ? "#FAFAF7" : "#24261F" }}>9$<span style={{ fontSize: 12, fontWeight: 500 }}> {t("par_an")}</span></p>
          </button>
        </div>

        <div className="rounded-2xl p-4 mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>{t("fonctionnalites_incluses")}</p>
          {[t("f_parcelles"), t("f_rapports"), t("f_equipe"), t("f_meteo")].map((f, i) => (
            <div key={i} className="flex items-center gap-2.5 mb-2.5">
              <CheckCircle2 size={15} color="#1F4A3D" />
              <p className="text-[13px]" style={{ color: "#3D3D3A" }}>{f}</p>
            </div>
          ))}
          <p className="text-[11px]" style={{ color: "#8C8C82" }}>{t("paiement_securise")}</p>
        </div>

        <button
       onClick={() => setPaiementOuvert(true)}
          className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
          style={{ background: "#24261F" }}
        >
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("sabonner")}</span>
        </button>
        <p className="text-[11px] text-center mt-3" style={{ color: "#C9C9BE" }}>{t("simulation_note")}</p>
      </div>
    </div>
  );
}

/* ---------------- SÉLECTEURS ---------------- */
function LangueButton() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="px-2.5 py-1.5 rounded-full flex items-center gap-1.5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
        <Globe size={13} color="#1F4A3D" />
        <span className="text-[11px]" style={{ color: "#24261F", fontWeight: 600 }}>{lang.toUpperCase()}</span>
      </button>
      {open && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end" style={{ background: "rgba(36,38,31,0.4)" }}>
          <div className="rounded-t-3xl p-5 pb-8" style={{ background: "#FFFFFF" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>{t("choisir_langue")}</h2>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full active:bg-black/5"><X size={20} color="#5C5C54" /></button>
            </div>
            {LANGUES.map((l) => (
              <button
                key={l.code}
                onClick={() => { setLang(l.code); setOpen(false); }}
                className="w-full rounded-xl px-4 py-3 mb-2 flex items-center justify-between"
                style={{ background: lang === l.code ? "#EAF2EA" : "#FAFAF7", border: `1px solid ${lang === l.code ? "#1F4A3D" : "#E7E5DD"}` }}
              >
                <div className="text-left">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{l.label}</p>
                  <p className="text-[11px]" style={{ color: "#8C8C82" }}>{l.pays}</p>
                </div>
                {lang === l.code && <CheckCircle2 size={18} color="#1F4A3D" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function FiliereSelector() {
  const { t } = useLang();
  const { filiere, setFiliere } = useFiliere();
  return (
    <>
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {Object.keys(FILIERES_CONFIG).map((f) => {
          const cfg = FILIERES_CONFIG[f];
          const Icon = cfg.icon;
          const actif = filiere === f;
          return (
            <button key={f} onClick={() => setFiliere(f)} className="px-3.5 py-2 rounded-full flex items-center gap-1.5 shrink-0" style={{ background: actif ? "#1F4A3D" : "#FFFFFF", border: `1px solid ${actif ? "#1F4A3D" : "#E7E5DD"}` }}>
              <Icon size={14} color={actif ? "#FAFAF7" : "#1F4A3D"} />
              <span className="text-[12px]" style={{ color: actif ? "#FAFAF7" : "#24261F", fontWeight: 600 }}>{t(cfg.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- APPLICATION PRINCIPALE ---------------- */
function AppInner() {
  const { role, profil, user } = useAuth();
  console.log("[App] role =", role, "user =", user?.email, "profil =", profil?.email, "profil.role =", profil?.role);
  const [lang, setLang] = useState(detectLangue());
  const [filiere, setFiliere] = useState("agriculture");
  const [screen, setScreen] = useState("dashboard");
     // Bloc 8/8-fix — réinitialise l'écran quand l'utilisateur change
  const { user: authUser } = useAuth();
  useEffect(() => {
    // On force un écran initial neutre à chaque nouvelle session.
    // Le filtrage par rôle (bloc 5/8) affichera Tâches si ouvrier, Dashboard sinon.
    setScreen("dashboard");
  }, [authUser?.id]);
  const [statut, setStatut] = useState({ actif: true, plan: null, proprietaire: false, expire: false, joursRestants: 7 });

  // Bloc 5/8 — un ouvrier n'accède qu'à l'écran Tâches. Toute autre tentative est redirigée.
  const ecranEffectif = role === "ouvrier" ? "taches" : screen;

  const config = FILIERES_CONFIG[filiere];
  const t = (key) => tr(key, lang);

  const screens = {
    dashboard: () => <Dashboard nav={setScreen} statut={statut} />,
    parcelles: () => <Parcelles nav={setScreen} />,
    carte: () => <CarteEcran nav={setScreen} />,
    pepiniere: () => <Pepiniere nav={setScreen} />,
    recoltes: () => <Recoltes nav={setScreen} />,
    employes: () => <Equipe nav={setScreen} />,
    taches: () => <Taches nav={setScreen} />,
    meteo: () => <Meteo nav={setScreen} />,
    rapports: () => <Rapports nav={setScreen} />,
    abonnement: () => <Abonnement nav={setScreen} statut={statut} setStatut={setStatut} />,
    paiements_attente: () => <PaiementsEnAttente nav={setScreen} />,
    phyto: () => <Phytosanitaire nav={setScreen} />,
    inventaire: () => <Inventaire nav={setScreen} />,
    boutique: () => <Boutique nav={setScreen} />,
         messagerie: () => <Messagerie nav={setScreen} />,
  };
     // Bloc 5/8 — verrou défensif : pour un ouvrier, tout écran autre que Tâches est inaccessible.
      // Bloc 5/8 — verrou défensif : pour un ouvrier, tout écran autre que Tâches est inaccessible.
  const ecransOuvrierAutorises = new Set(["taches"]);
  // B1 — un agronome a accès à tout sauf Boutique et Messagerie.
  const ecransAgronomeInterdits = new Set(["boutique", "messagerie"]);
  const _screensFiltres = Object.fromEntries(
    Object.entries(screens).map(([k, v]) => [
      k,
      role === "ouvrier"
        ? (ecransOuvrierAutorises.has(k) ? v : () => null)
        : role === "agronome"
          ? (ecransAgronomeInterdits.has(k) ? () => null : v)
          : v,
    ])
  );
  const ecranChoisi = _screensFiltres[ecranEffectif] || _screensFiltres.dashboard;
  const Screen = role === "ouvrier" ? _screensFiltres.taches : ecranChoisi;
     // Bloc 8/8-fix — tant que l'utilisateur est connecté mais que son profil (donc son rôle) n'est pas chargé,
  // on affiche un écran "Chargement…" pour éviter tout écran transitoire (Abonnement, Dashboard…).
  const _enAttenteProfil = !!authUser && role === null;
     const { accesExpire } = useAuth();
     const { enAttentePaiement } = useAuth(); 
     const { exploitationExpiree } = useAuth();
     const { activerProprietaire} = useAuth(); 
     const { renouvelerExploitation } = useAuth();
     if (enAttentePaiement) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#FAFAF7" }}>
        <div className="rounded-2xl p-6 w-full" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", maxWidth: 380 }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#FBEEDD" }}>
            <Lock size={20} color="#B8792A" />
          </div>
          <h2 className="text-center" style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
            Paiement requis
          </h2>
          <p className="text-[13px] mt-2 text-center" style={{ color: "#5C5C54" }}>
            Votre compte est créé. Choisissez une formule et un moyen de paiement pour activer votre exploitation.
          </p>
          <PaiementChoix onActiver={activerProprietaire} />
        </div>
      </div>
    );
  }
   if (exploitationExpiree) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#FAFAF7" }}>
        <div className="rounded-2xl p-6 w-full text-center" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", maxWidth: 360 }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#FBEEDD" }}>
            <Lock size={20} color="#B8792A" />
          </div>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
            Abonnement expiré
          </h2>
          <p className="text-[13px] mt-2" style={{ color: "#5C5C54" }}>
            L'abonnement de cette exploitation a pris fin. Contactez le propriétaire pour le renouveler.
          </p>
          <button type="button"
            onClick={async () => {
              try {
                const r = await renouvelerExploitation();
                if (r && r.ok) { window.location.reload(); }
                else { alert("Renouvellement impossible : " + (r && r.error ? r.error : "inconnu")); }
              } catch (e) {
                alert("Erreur : " + (e && e.message ? e.message : e));
              }
            }}
            className="w-full rounded-2xl py-3.5 mt-4"
            style={{ background: "#1F4A3D" }}>
            <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
              Renouveler (+30 jours) — simulation
            </span>
          </button>
          <p className="text-[11px] mt-2" style={{ color: "#8C8C82" }}>
            Simulation — le renouvellement réel sera branché avec FlexPay (D3).
          </p>
        </div>
      </div>
    );
  }
  if (accesExpire) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#FAFAF7" }}>
        <div className="rounded-2xl p-6 w-full text-center" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", maxWidth: 360 }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#FBEEDD" }}>
            <Lock size={20} color="#B8792A" />
          </div>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, color: "#24261F" }}>
            Accès expiré
          </h2>
          <p className="text-[13px] mt-2" style={{ color: "#5C5C54" }}>
            Votre accès a pris fin. Contactez le propriétaire de l'exploitation pour obtenir un nouveau code d'invitation.
          </p>
        </div>
      </div>
    );
  }

    return (
    
      <LangContext.Provider value={{ lang, setLang, t }}>
        <FiliereContext.Provider value={{ filiere, setFiliere, config }}>
                  {_enAttenteProfil ? (
            <div className="min-h-screen flex items-center justify-center" style={{ background: "#FAFAF7" }}>
              <p className="text-[13px]" style={{ color: "#8C8C82" }}>Chargement...</p>
                         <button
            type="button"
            onClick={async () => { try { await activerProprietaire(); } catch (e) { alert("Erreur paiement : " + (e.message || e)); } }}
            className="w-full rounded-2xl py-3.5 mt-4"
            style={{ background: "#24261F" }}
          >
            <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>S'abonner</span>
          </button>
          <p className="text-[11px] mt-3" style={{ color: "#8C8C82" }}>
            Simulation — aucun paiement réel ne sera effectué.
          </p>
            </div>
          ) : (
            <AppGate Screen={Screen} />
          )}
        </FiliereContext.Provider>
      </LangContext.Provider>
   
  );
}
// ============ BLOC EQUIPE (Phase 1 — persistance Supabase) ============

function EquipeForm({ membre, onSave, onClose }) {
  const [nom, setNom] = useState(membre?.nom || "");
  const [role, setRole] = useState(membre?.role || "");
  const [telephone, setTelephone] = useState(membre?.telephone || "");
  const [note, setNote] = useState(membre?.note || "");
  const [present, setPresent] = useState(membre?.present ?? true);
  const [enregistre, setEnregistre] = useState(false);

  const valider = async () => {
    if (enregistre || !nom.trim()) return;
    setEnregistre(true);
    try {
      await onSave({ id: membre?.id, nom: nom.trim(), role: role.trim(), telephone: telephone.trim(), note: note.trim(), present });
      onClose();
    } finally {
      setEnregistre(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.55)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl p-5 overflow-y-auto max-h-[90vh]" style={{ background: "#FAFAF7" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <p className="text-[16px]" style={{ color: "#24261F", fontWeight: 700 }}>
            {membre?.id ? "Modifier un membre" : "Ajouter un membre"}
          </p>
          <button type="button" onClick={onClose}><X size={20} color="#8C8C82" /></button>
        </div>

        <label className="block text-[12px] mb-1" style={{ color: "#5C5C54" }}>Nom complet</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. Mabidi Kricha"
          className="w-full rounded-xl px-3 py-2.5 mb-3 text-[14px]"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F" }} />

        <label className="block text-[12px] mb-1" style={{ color: "#5C5C54" }}>Rôle</label>
        <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Ex. Responsable"
          className="w-full rounded-xl px-3 py-2.5 mb-3 text-[14px]"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F" }} />

        <label className="block text-[12px] mb-1" style={{ color: "#5C5C54" }}>Téléphone</label>
        <input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="Ex. +243 81 ..." inputMode="tel"
          className="w-full rounded-xl px-3 py-2.5 mb-3 text-[14px]"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F" }} />

        <label className="block text-[12px] mb-1" style={{ color: "#5C5C54" }}>Note</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Facultatif"
          className="w-full rounded-xl px-3 py-2.5 mb-4 text-[14px]"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F" }} />

        <label className="flex items-center gap-2 mb-4 text-[13px]" style={{ color: "#24261F" }}>
          <input type="checkbox" checked={present} onChange={(e) => setPresent(e.target.checked)} />
          Présent aujourd'hui
        </label>

        <button type="button" onClick={valider} disabled={enregistre || !nom.trim()}
          className="w-full rounded-xl py-3 text-[14px] disabled:opacity-50"
          style={{ background: "#1F4A3D", color: "#FAFAF7", fontWeight: 600 }}>
          {enregistre ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}
/* ---------------- INVITATIONS (Bloc 7/8) ---------------- */
function Invitations({ nav }) {
  const { t } = useLang();
  const [codes, setCodes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [generation, setGeneration] = useState(false);
  const [erreur, setErreur] = useState("");
  const [copie, setCopie] = useState(null);

  const charger = async () => {
    setChargement(true);
    try {
      const explId = await getExploitationId();
      if (!explId) { setCodes([]); setChargement(false); return; }
      const { data, error } = await supabase
        .from("invitations")
        .select("id, code, exploitation, role, utilise, email_invite, created_at")
        .eq("exploitation", explId)
        .order("created_at", { ascending: false });
            if (error) throw error;
      // A6 — on ne garde que les codes encore valides (non utilisés + créés il y a moins de 24 h)
      const limite = Date.now() - 24 * 3600 * 1000;
      const valides = (data || []).filter((c) =>
        !c.utilise && c.created_at && new Date(c.created_at).getTime() > limite
      );
      setCodes(valides);
    } catch (e) {
      setErreur(e.message || String(e));
    } finally { setChargement(false); }
  };

  useEffect(() => { charger(); }, []);

  const genererCode = () => {
    const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++) s += alpha[Math.floor(Math.random() * alpha.length)];
    return s;
  };

  const inviter = async (roleChoisi = "ouvrier") => {
    if (generation) return;
    setGeneration(true);
    setErreur("");
    try {
      const explId = await getExploitationId();
      if (!explId) { setErreur("Exploitation introuvable."); return; }
      let code = genererCode();
      // On s'assure que le code n'est pas déjà pris (rare mais bon à prendre)
      for (let essai = 0; essai < 5; essai++) {
        const { data: exist } = await supabase
          .from("invitations")
          .select("id")
          .eq("code", code)
          .limit(1);
        if (!exist || exist.length === 0) break;
        code = genererCode();
      }
      const { data, error } = await supabase
        .from("invitations")
        .insert({ code, exploitation: explId, role: roleChoisi, utilise: false })
        .select("id, code, exploitation, role, utilise, email_invite, created_at");
      if (error) throw error;
      if (data && data[0]) setCodes((prev) => [data[0], ...prev]);
    } catch (e) {
      setErreur(e.message || String(e));
    } finally { setGeneration(false); }
  };

   const copier = async (code) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        // Fallback : crée un champ temporaire et sélectionne le texte
        const el = document.createElement("textarea");
        el.value = code;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopie(code);
      setTimeout(() => setCopie((c) => (c === code ? null : c)), 1500);
    } catch (e) {
      // En dernier recours : affiche le code en alert pour copie manuelle
      try { window.prompt("Copiez le code :", code); } catch { /* rien */ }
    }
  };

    // A6 — le filtrage est fait au chargement ; il ne reste que des codes actifs.
  const nonUtilises = codes;

  return (
    <div className="pb-24">
            <TopBar title="Invitations" onBack={() => { if (nav) nav("employes"); else window.history.back(); }} />
      <div className="px-5">
                 {typeof window !== "undefined" && (
          <button
            type="button"
            onClick={() => { if (nav) nav("employes"); }}
            className="w-full rounded-xl py-2 mb-4 flex items-center justify-center gap-2"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}
          >
            <span className="text-[13px]" style={{ color: "#5C5C54", fontWeight: 600 }}>
              ← Retour à l'équipe
            </span>
          </button>
        )}
        <p className="text-[12px] mb-4" style={{ color: "#5C5C54" }}>
          Générez un code, transmettez-le à un ouvrier. Il l'utilisera depuis l'écran de connexion pour rejoindre votre exploitation.
        </p>

               <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => inviter("ouvrier")}
            disabled={generation}
            className="flex-1 rounded-2xl py-3.5 flex items-center justify-center gap-2"
            style={{ background: generation ? "#C9C9BE" : "#1F4A3D" }}
          >
            <Plus size={16} color="#FAFAF7" />
            <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
              {generation ? "..." : "Code Ouvrier"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => inviter("agronome")}
            disabled={generation}
            className="flex-1 rounded-2xl py-3.5 flex items-center justify-center gap-2"
            style={{ background: generation ? "#C9C9BE" : "#24261F" }}
          >
            <Plus size={16} color="#E8A33D" />
            <span className="text-[13px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
              {generation ? "..." : "Code Agronome"}
            </span>
          </button>
        </div>

        {erreur && (
          <div className="rounded-xl p-3 mb-4" style={{ background: "#FBE4E1" }}>
            <p className="text-[12px]" style={{ color: "#C24A3D", fontWeight: 600 }}>{erreur}</p>
          </div>
        )}

        {chargement ? (
          <p className="text-[13px] text-center py-6" style={{ color: "#8C8C82" }}>Chargement...</p>
        ) : (
          <>
            <p className="text-[13px] uppercase tracking-wider mb-3" style={{ color: "#24261F", fontWeight: 600, letterSpacing: "0.05em" }}>
              Codes actifs ({nonUtilises.length})
            </p>
            <div className="rounded-2xl overflow-hidden mb-5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
              {nonUtilises.length === 0 && (
                <p className="px-4 py-5 text-[13px] text-center" style={{ color: "#8C8C82" }}>
                  Aucun code actif pour le moment.
                </p>
              )}
              {nonUtilises.map((c, i) => (
                <div key={c.id} className="px-4 py-3.5 flex items-center justify-between"
                  style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
                  <div>
                    <p className="text-[16px]" style={{ fontFamily: "'Fraunces', serif", color: "#24261F", fontWeight: 700, letterSpacing: "0.08em" }}>
                      {c.code}
                    </p>
                                       <p className="text-[11px] mt-0.5" style={{ color: "#8C8C82" }}>
                      {c.role} · expire le {c.created_at ? new Date(new Date(c.created_at).getTime() + 24 * 3600 * 1000).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copier(c.code)}
                    className="rounded-xl px-3 py-2"
                    style={{ background: copie === c.code ? "#EAF2EA" : "#FAFAF7", border: "1px solid #E7E5DD" }}
                  >
                    <span className="text-[12px]" style={{ color: copie === c.code ? "#1F4A3D" : "#1F4A3D", fontWeight: 600 }}>
                      {copie === c.code ? "Copié ✓" : "Copier"}
                    </span>
                  </button>
                </div>
             ))}
             </div>
          </>
       )}
      </div>  
   </div>
  );
}       
function Equipe({ nav }) {
  const { t } = useLang();
  const [membres, setMembres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [formOuvert, setFormOuvert] = useState(false);
  const [membreEdite, setMembreEdite] = useState(null);
  const [fiche, setFiche] = useState(null);
  const [confirmSuppr, setConfirmSuppr] = useState(false);
  const [ouvrirInvits, setOuvrirInvits] = useState(false);
  const charger = async () => {
    setChargement(true);
    try {
      const exploitation = await getExploitationId();
      const { data, error } = await supabase
        .from("equipe")
        .select("*")
        .eq("exploitation", exploitation)
        .order("created_at", { ascending: true });
      if (error) { alert("Erreur Supabase (equipe) : " + error.message); setMembres([]); }
      else setMembres(data || []);
    } catch (e) {
      alert("Erreur Supabase (equipe) : " + (e.message || e));
    } finally { setChargement(false); }
  };

  useEffect(() => { charger(); }, []);

  const enregistrer = async (m) => {
    try {
      const exploitation = await getExploitationId();
      if (m.id) {
        const { error } = await supabase.from("equipe").update({ nom: m.nom, role: m.role, telephone: m.telephone, note: m.note }).eq("id", m.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("equipe").insert({ exploitation, nom: m.nom, role: m.role, telephone: m.telephone, note: m.note });
        if (error) throw error;
      }
      await charger();
    } catch (e) {
      alert("Erreur Supabase (equipe) : " + (e.message || JSON.stringify(e)));
    }
  };

  const supprimer = async (id) => {
    try {
      const { error } = await supabase.from("equipe").delete().eq("id", id);
      if (error) throw error;
      setFiche(null); setConfirmSuppr(false);
      await charger();
    } catch (e) {
      alert("Erreur Supabase (equipe) : " + (e.message || JSON.stringify(e)));
    }
  };

  const responsables = membres.filter(m => (m.role || "").trim().length > 0).length;
  const basculerPresent = async (m) => {
    try {
      const { error } = await supabase.from("equipe").update({ present: !m.present }).eq("id", m.id);
      if (error) throw error;
      setMembres(membres.map(x => x.id === m.id ? { ...x, present: !m.present } : x));
    } catch (e) {
      alert("Erreur Supabase (equipe) : " + (e.message || JSON.stringify(e)));
    }
  };
  return (
    <div className="pb-24">
      <TopBar title={t("titre_equipe")} onBack={() => nav("dashboard")} />
      <div className="px-5">
              <div className="flex gap-3 mb-5">
          <StatCard label="Présents" value={`${membres.filter(m => m.present).length}/${membres.length}`} sub="Aujourd'hui" />
          <StatCard label="Responsables" value={String(responsables)} sub="Avec rôle" />
                       {ouvrirInvits && (
        <div className="fixed inset-0 z-50" style={{ background: "rgba(36,38,31,0.55)" }} onClick={() => setOuvrirInvits(false)}>
          <div className="absolute inset-0 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <Invitations nav={(s) => { setOuvrirInvits(false); nav(s); }} />
          </div>
        </div>
      )}
        </div>

                <button type="button" onClick={() => nav("taches")}
          className="w-full rounded-2xl p-4 mb-3 flex items-center justify-between active:scale-[0.99] transition-transform"
          style={{ background: "#1F4A3D" }}>
          <div className="flex items-center gap-3">
            <ClipboardList size={20} color="#FAFAF7" />
            <div className="text-left">
              <p className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>{t("taches_travail")}</p>
              <p className="text-[12px]" style={{ color: "#B9D3C4" }}>{t("creer_assigner")}</p>
            </div>
          </div>
          <ChevronRight size={18} color="#B9D3C4" />
        </button>

        <button type="button" onClick={() => nav("rapports")}
          className="w-full rounded-2xl p-4 mb-4 flex items-center justify-between active:scale-[0.99] transition-transform"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <div className="flex items-center gap-3">
            <FileText size={20} color="#1F4A3D" />
            <div className="text-left">
              <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{t("rapports_mission")}</p>
              <p className="text-[12px]" style={{ color: "#5C5C54" }}>{t("desc_rapports")}</p>
            </div>
          </div>
          <ChevronRight size={18} color="#8C8C82" />
        </button>

        <button type="button" onClick={() => { setMembreEdite(null); setFormOuvert(true); }}
          className="w-full rounded-2xl p-4 mb-4 flex items-center justify-center gap-2"
          style={{ background: "#1F4A3D" }}>
          <Users size={18} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>Ajouter un membre</span>
        </button>
                <button type="button" onClick={() => setOuvrirInvits(true)}
          className="w-full rounded-2xl p-4 mb-4 flex items-center justify-center gap-2"
          style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
          <UserCircle size={18} color="#1F4A3D" />
          <span className="text-[14px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Inviter un ouvrier</span>
        </button>
        {chargement ? (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>Chargement...</p>
        ) : membres.length === 0 ? (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>Aucun membre pour le moment.</p>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
            {membres.map((m, i) => (
                          <button type="button" key={m.id} onClick={() => setFiche(m)}
                className="w-full px-4 py-3.5 flex items-center gap-3 text-left active:bg-black/[0.02]"
                style={{ borderTop: i > 0 ? "1px solid #EFEEE8" : "none" }}>
                <span onClick={(e) => { e.stopPropagation(); basculerPresent(m); }} className="cursor-pointer">
                  {m.present ? <CheckCircle2 size={20} color="#1F4A3D" /> : <Circle size={20} color="#C9C9BE" />}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px]" style={{ color: "#24261F", fontWeight: 600 }}>{m.nom}</p>
                  <p className="text-[12px] mt-0.5 truncate" style={{ color: "#5C5C54" }}>
                    {[m.role, m.telephone].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <ChevronRight size={16} color="#8C8C82" />
              </button>
            ))}
          </div>
        )}
      </div>

      {formOuvert && (
        <EquipeForm membre={membreEdite} onSave={enregistrer} onClose={() => { setFormOuvert(false); setMembreEdite(null); }} />
      )}

      {fiche && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(36,38,31,0.55)" }} onClick={() => { setFiche(null); setConfirmSuppr(false); }}>
          <div className="w-full max-w-md rounded-2xl p-5" style={{ background: "#FAFAF7" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[16px]" style={{ color: "#24261F", fontWeight: 700 }}>{fiche.nom}</p>
              <button type="button" onClick={() => { setFiche(null); setConfirmSuppr(false); }}><X size={20} color="#8C8C82" /></button>
            </div>
            <p className="text-[13px] mb-1" style={{ color: "#5C5C54" }}>Rôle : <span style={{ color: "#24261F", fontWeight: 600 }}>{fiche.role || "—"}</span></p>
            <p className="text-[13px] mb-1" style={{ color: "#5C5C54" }}>Téléphone : <span style={{ color: "#24261F", fontWeight: 600 }}>{fiche.telephone || "—"}</span></p>
            <p className="text-[13px] mb-4" style={{ color: "#5C5C54" }}>Note : <span style={{ color: "#24261F" }}>{fiche.note || "—"}</span></p>

            {!confirmSuppr ? (
              <div className="flex gap-2">
                <button type="button" onClick={() => { setMembreEdite(fiche); setFiche(null); setFormOuvert(true); }}
                  className="flex-1 rounded-xl py-2.5 flex items-center justify-center gap-2"
                  style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                  <Pencil size={16} color="#1F4A3D" />
                  <span className="text-[13px]" style={{ color: "#1F4A3D", fontWeight: 600 }}>Modifier</span>
                </button>
                <button type="button" onClick={() => setConfirmSuppr(true)}
                  className="flex-1 rounded-xl py-2.5 flex items-center justify-center gap-2"
                  style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                  <X size={16} color="#C0392B" />
                  <span className="text-[13px]" style={{ color: "#C0392B", fontWeight: 600 }}>Supprimer</span>
                </button>
              </div>
            ) : (
              <div>
                <p className="text-[13px] mb-3" style={{ color: "#24261F" }}>Supprimer ce membre ?</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => supprimer(fiche.id)} className="flex-1 rounded-xl py-2.5" style={{ background: "#C0392B", color: "#FAFAF7", fontWeight: 600 }}>Oui</button>
                  <button type="button" onClick={() => setConfirmSuppr(false)} className="flex-1 rounded-xl py-2.5" style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F", fontWeight: 600 }}>Non</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
// ============ BLOC PHOTO UNITE (Supabase Storage) ============

async function uploadUniteImage(file, uniteId) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const chemin = `unite_${uniteId}_${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("unites_images")
    .upload(chemin, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("unites_images").getPublicUrl(chemin);
  return data.publicUrl;
}

function UnitePhoto({ unite, onSaved, onClose }) {
  const [envoi, setEnvoi] = useState(false);
  const [url, setUrl] = useState(unite?.image_url || "");
  const [fichier, setFichier] = useState(null);
  const [apercu, setApercu] = useState("");

  const choisir = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFichier(file);
    setApercu(URL.createObjectURL(file));
  };

  const annuler = () => {
    setFichier(null);
    setApercu("");
  };

  const valider = async () => {
    if (!fichier || envoi) return;
    setEnvoi(true);
    try {
      const publicUrl = await uploadUniteImage(fichier, unite.id);
      const { error } = await supabase.from("unites")
        .update({ image_url: publicUrl }).eq("id", unite.id);
      if (error) throw error;
          setUrl(publicUrl);
      setFichier(null);
      setApercu("");
      if (onSaved) onSaved(publicUrl);
      if (onClose) onClose();
    } catch (err) {
      alert("Erreur Supabase (unites_images) : " + (err.message || err));
    } finally { setEnvoi(false); }
  };

  return (
    <div className="mt-3">
      {(apercu || url) ? (
        <img src={apercu || url} alt={unite?.nom || "image"}
          className="w-full rounded-xl mb-2" style={{ maxHeight: 180, objectFit: "cover" }} />
      ) : (
        <p className="text-[12px] mb-2" style={{ color: "#8C8C82" }}>Aucune photo pour le moment.</p>
      )}

      {fichier ? (
        <div className="flex gap-2">
          <button type="button" onClick={valider} disabled={envoi}
            className="flex-1 rounded-xl py-2.5 text-[13px] disabled:opacity-50"
            style={{ background: "#1F4A3D", color: "#FAFAF7", fontWeight: 600 }}>
            {envoi ? "Envoi..." : "Valider la photo"}
          </button>
          <button type="button" onClick={annuler} disabled={envoi}
            className="flex-1 rounded-xl py-2.5 text-[13px]"
            style={{ background: "#FFFFFF", border: "1px solid #E7E5DD", color: "#24261F", fontWeight: 600 }}>
            Annuler
          </button>
        </div>
      ) : (
        <label className="block w-full text-center rounded-xl py-2.5 text-[13px] cursor-pointer"
          style={{ background: "#1F4A3D", color: "#FAFAF7", fontWeight: 600 }}>
          {url ? "Changer la photo" : "Ajouter une photo"}
          <input type="file" accept="image/*" onChange={choisir} className="hidden" />
        </label>
      )}
    </div>
  );
}
// ============ BLOC CARTE (galerie de photos) ============

function CarteEcran({ nav }) {
  const { t } = useLang();
  const [unites, setUnites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    (async () => {
      setChargement(true);
      try {
        const exploitation = await getExploitationId();
        const { data, error } = await supabase
          .from("unites")
          .select("id, nom, filiere, type, image_url")
          .eq("exploitation", exploitation)
          .not("image_url", "is", null)
          .order("created_at", { ascending: false });
        if (error) { alert("Erreur Supabase (unites) : " + error.message); setUnites([]); }
        else setUnites(data || []);
      } catch (e) {
        alert("Erreur Supabase (unites) : " + (e.message || e));
      } finally { setChargement(false); }
    })();
  }, []);

  return (
    <div className="pb-24">
      <TopBar title={t("titre_carte")} onBack={() => nav("dashboard")} />
      <div className="px-5">
        {chargement ? (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>Chargement...</p>
        ) : unites.length === 0 ? (
          <p className="text-[13px] text-center py-8" style={{ color: "#8C8C82" }}>
            Aucune photo pour le moment. Ajoute une photo depuis une parcelle ou un germoir.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {unites.map((u) => (
              <button type="button" key={u.id} onClick={() => setPhoto(u)}
                className="rounded-2xl overflow-hidden text-left active:scale-[0.98] transition-transform"
                style={{ background: "#FFFFFF", border: "1px solid #E7E5DD" }}>
                <img src={u.image_url} alt={u.nom}
                  className="w-full" style={{ height: 110, objectFit: "cover" }} />
                <p className="px-3 py-2 text-[12px] truncate" style={{ color: "#24261F", fontWeight: 600 }}>
                  {u.nom}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {photo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5"
          style={{ background: "rgba(36,38,31,0.55)" }} onClick={() => setPhoto(null)}>
          <div className="w-full max-w-md rounded-2xl p-4" style={{ background: "#FAFAF7" }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[15px]" style={{ color: "#24261F", fontWeight: 700 }}>{photo.nom}</p>
              <button type="button" onClick={() => setPhoto(null)}><X size={20} color="#8C8C82" /></button>
            </div>
            <img src={photo.image_url} alt={photo.nom} className="w-full rounded-xl" style={{ maxHeight: "60vh", objectFit: "contain" }} />
          </div>
        </div>
      )}
    </div>
  );
}
function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
