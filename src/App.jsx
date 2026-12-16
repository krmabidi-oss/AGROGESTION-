======================================   PHASE 1 — CONNEXION À LA BASE DE DONNÉES SUPABASE   Bloc ajouté à la fin du fichier : écran Parcelles /   Bassins / Enclos connecté à la vraie base.
   (En JavaScript, la dernière définition d'une fonction
   remplace les précédentes — c'est celle-ci qui est utilisée.)
   ===================================================== */

const EXPLOITATION_ID = 1; // provisoire — chaque utilisateur aura la sienne en phase 2

async function chargerUnites(filiere, type) {
  const { data, error } = await supabase
    .from("unites")
    .select("*")
    .eq("exploitation", EXPLOITATION_ID)
    .eq("filiere", filiere)
    .eq("type", type)
    .order("id", { ascending: true });
  if (error) { console.error("chargerUnites", error); return []; }
  return data || [];
}

// Au premier lancement : recopie les données de démonstration
// du prototype dans la base, une seule fois.
async function semerUnitesSiVide() {
  const { count, error } = await supabase
    .from("unites")
    .select("id", { count: "exact", head: true });
  if (error || count > 0) return;
  const sansId = ({ id, ...reste }) => reste;
  const graines = [
    ...PARCELLES.map((p) => ({ ...sansId(p), exploitation: EXPLOITATION_ID, filiere: "agriculture", type: "production" })),
    ...BASSINS.map((b) => ({ ...sansId(b), exploitation: EXPLOITATION_ID, filiere: "pisciculture", type: "production" })),
    ...ENCLOS.map((e) => ({ ...sansId(e), exploitation: EXPLOITATION_ID, filiere: "elevage", type: "production" })),
    ...PEPINIERE.map((pe) => ({ ...sansId(pe), exploitation: EXPLOITATION_ID, filiere: "agriculture", type: "pepiniere" })),
  ];
  const { error: errInsert } = await supabase.from("unites").insert(graines);
  if (errInsert) console.error("semerUnitesSiVide", errInsert);
}

function ParcellesConnectee({ nav }) {
  const { t } = useLang();
  const { config, filiere } = useFiliere();
  const [parcelles, setParcelles] = useState([]);
  const [drawingFor, setDrawingFor] = useState(null);

  useEffect(() => {
    let vivant = true;
    (async () => {
      await semerUnitesSiVide();
      const data = await chargerUnites(filiere, "production");
      if (vivant) setParcelles(data);
    })();
    return () => { vivant = false; };
  }, [filiere]);

  const saveZone = async (id, points) => {
    setParcelles((prev) => prev.map((p) => (p.id === id ? { ...p, zone: points } : p)));
    setDrawingFor(null);
    const { error } = await supabase.from("unites").update({ zone: points }).eq("id", id);
    if (error) console.error("saveZone", error);
  };

  const ajouterUnite = async () => {
    const { data, error } = await supabase
      .from("unites")
      .insert({
        exploitation: EXPLOITATION_ID,
        filiere,
        type: "production",
        nom: `${t(config.uniteKey)} ${parcelles.length + 1}`,
        sante: 100,
        traitement: "—",
      })
      .select();
      if (error) { alert("Erreur Supabase : " + error.message); return; }
    if (data && data[0]) setParcelles([...parcelles, data[0]]);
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
          onClick={ajouterUnite}
          className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 mt-1"
          style={{ background: "#24261F" }}
        >
          <Plus size={16} color="#FAFAF7" />
          <span className="text-[14px]" style={{ color: "#FAFAF7", fontWeight: 600 }}>
            {t("ajouter_parcelle")}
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
