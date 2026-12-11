// ============================================================
//  NIGHT CITY ARCHIVE — catalogo del Night Market (window.MK)
//  Armi, armature ed equipaggiamento: voci base, voci custom (meta "markethb")
//  e lettore del formato a blocchi per l'importazione.
//  Il cyberware resta in js/cyberware.js (CW); quello importato va nel cyberware custom.
// ============================================================
window.MK = (() => {
  const num = v => { const n = parseFloat(String(v ?? "").replace(/[.,](?=\d{3}(?!\d))/g, "").replace(",", ".")); return isNaN(n) ? 0 : n; };
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

  // categorie di prezzo del manuale
  const PRICES = [["Cheap", 10], ["Everyday", 20], ["Costly", 50], ["Premium", 100], ["Expensive", 500], ["Very Expensive", 1000], ["Luxury", 5000], ["Super Luxury", 10000]];
  const priceCat = cost => { if (!(cost > 0)) return "—"; let c = PRICES[0][0]; PRICES.forEach(([l, v]) => { if (cost >= v) c = l; }); return c; };
  const TYPES = [["weapon", "Armi"], ["armor", "Armature"], ["gear", "Equipaggiamento"], ["cyber", "Cyberware"], ["deck", "Cyberdeck"], ["netitem", "Programmi e hardware"], ["deckprog", "Programmi e hardware"], ["drug", "Droghe"]];
  const QUALITY = [["poor", "Poor"], ["standard", "Standard"], ["excellent", "Excellent"]];

  // W(id, nome, categoria, costo, extra) · le statistiche mancanti vengono dalla categoria (CPR.WEAPON_TYPES)
  const W = (id, name, cat, cost, x = {}) => ({ id, type: "weapon", name, cat, cost, ...x });
  const A = (id, name, sp, pen, cost, desc) => ({ id, type: "armor", name, sp, pen, cost, desc });
  const SOF = "Solo of Fortune 2045", HACK = "Hacking Agents";
  // armi con accessori già montati: att = id delle voci «Accessorio per armi», slotsFree = slot ancora liberi
  const NOMAD = "Un Nomade può riceverla quando monta il primo Vehicle Heavy Weapon Mount";
  const G = (id, name, cost, desc, x = {}) => ({ id, type: "gear", name, cost, desc, gcat: "equip", ...x });
  const GUN = "12 Days of Gunmas";
  const BASE = [
    // armi del manuale base
    W("w-mpistol", "Medium Pistol", "mpistol", 50, { conceal: true, hands: 1, desc: "Pistola semiautomatica standard." }),
    W("w-hpistol", "Heavy Pistol", "hpistol", 100, { conceal: true, hands: 1, desc: "Pistola di grosso calibro." }),
    W("w-vhpistol", "Very Heavy Pistol", "vhpistol", 100, { hands: 1, desc: "Pistola enorme: non si nasconde." }),
    W("w-smg", "SMG", "smg", 100, { conceal: true, hands: 1, desc: "Mitraglietta compatta. Autofire e fuoco di soppressione." }),
    W("w-hsmg", "Heavy SMG", "hsmg", 100, { hands: 1, desc: "Mitraglietta pesante. Autofire e fuoco di soppressione." }),
    W("w-shotgun", "Shotgun", "shotgun", 500, { hands: 2, desc: "Fucile a pompa: slug o pallettoni (Shotgun Shell)." }),
    W("w-ar", "Assault Rifle", "ar", 500, { hands: 2, desc: "Fucile d'assalto. Autofire e fuoco di soppressione." }),
    W("w-sniper", "Sniper Rifle", "sniper", 500, { hands: 2, desc: "Fucile di precisione per le lunghe distanze." }),
    W("w-bow", "Bow / Crossbow", "bow", 100, { hands: 2, desc: "Arco o balestra: frecce, si recuperano." }),
    W("w-gl", "Grenade Launcher", "gl", 500, { hands: 2, desc: "Lanciagranate: danno ad area." }),
    W("w-rl", "Rocket Launcher", "rl", 500, { hands: 2, desc: "Lanciarazzi: danno ad area." }),
    W("w-lmelee", "Light Melee Weapon", "lmelee", 50, { conceal: true, hands: 1, desc: "Coltello, tirapugni… Ignora metà della SP." }),
    W("w-mmelee", "Medium Melee Weapon", "mmelee", 50, { hands: 1, desc: "Mazza, machete… Ignora metà della SP." }),
    W("w-hmelee", "Heavy Melee Weapon", "hmelee", 100, { hands: 2, desc: "Katana, spranga… Ignora metà della SP." }),
    W("w-vhmelee", "Very Heavy Melee Weapon", "vhmelee", 500, { hands: 2, desc: "Motosega, mazza da demolizione… Ignora metà della SP." }),
    // 12 Days of Gunmas (armi esotiche)
    W("g-waa", "Arasaka WAA Bullpup Assault Weapon", "ar", 1000, { src: GUN, skill: "shoulderarms", dmg: "5d6", mag: 30, rof: 1, hands: 2, auto: 4, exotic: true,
      special: "Autofire (4) · Fuoco di soppressione · Smartgun Link · Può usare munizioni non base",
      desc: "Fucile d'assalto bullpup in dotazione ai soldati Arasaka negli anni 2020. Robusto, affidabile e predisposto per lo smartgun." }),
    W("g-multiammo", "Constitutional Arms Multi-Ammo Pistol", "vhpistol", 500, { src: GUN, dmg: "4d6", mag: 5, rof: 1, hands: 1, exotic: true,
      special: "Caricatore misto: fino a 5 tipi di munizioni da Very Heavy Pistol, scegli quale sparare a ogni colpo",
      desc: "Revolver con selettore rapido e display sotto la tacca di mira, per scegliere tra risposta letale e non letale." }),
    W("g-chainknife", "IMI Chainknife", "mmelee", 500, { src: GUN, dmg: "2d6", rof: 1, hands: 1, exotic: true,
      special: "Con un'Azione si avvia (e si spegne): avviato è una Very Heavy Melee Weapon di qualità Excellent, 4d6 e +1 a colpire, finché non la posi o la riponi",
      desc: "Sega da combattimento a forma di coltello da sopravvivenza, usata dal Mossad. Passa le armature come fossero garza." }),
    W("g-dragon", "Kendachi Dragon Flamethrower", "shotgun", 1000, { src: GUN, skill: "heavyweapons", dmg: "3d6", mag: 2, rof: 1, hands: 1, exotic: true, noAim: true, noCrit: true,
      special: "Solo munizioni Incendiary Shotgun Shell (stesso costo) · i bersagli incendiati subiscono 4 danni a fine turno finché non spendono un'Azione per spegnersi (sostituisce un fuoco più debole, non si somma) · niente Critical Injury né colpi mirati",
      desc: "Il lanciafiamme a mano preferito da tutti, un classico del 2020." }),
    W("g-hellbringer", "Magnum Opus Hellbringer", "vhpistol", 1000, { src: GUN, dmg: "5d6", mag: 3, rof: 1, hands: 1, exotic: true,
      special: "Con BODY sotto 10 si inceppa dopo ogni colpo: un'Azione per sbloccarla",
      desc: "Revolver enorme in titanio e acciaio, tre colpi e nessuna elettronica: ogni colpo deve contare." }),
    W("g-malorian", "Malorian Arms Sub-Flechette Gun", "hsmg", 5000, { src: GUN, dmg: "3d6", mag: 25, rof: 1, hands: 1, auto: 4, exotic: true, quality: "excellent", ablate: 4,
      special: "Autofire (4) · Fuoco di soppressione · Smartgun Link · Solo le sue munizioni Armor-Piercing (stesso costo delle AP): ablano l'armatura di 4 invece che di 1",
      desc: "Mitraglietta a flechette semi-bullpup con otturatore rotante. Le sue flechette passano ogni armatura in uso." }),
    W("g-crusher", "Militech Crusher", "vhpistol", 500, { src: GUN, dmg: "3d6", mag: 6, rof: 1, hands: 1, exotic: true,
      special: "Spara solo Shotgun Shell base",
      desc: "Shotgun grande come una pistola, nato nella seconda guerra centroamericana per il combattimento ravvicinato." }),
    W("g-ars5", "Mustang Arms ARS-5 Submachine Gun", "hsmg", 1000, { src: GUN, dmg: "3d6", mag: 40, rof: 1, hands: 1, auto: 3, exotic: true,
      special: "Autofire (3) · Fuoco di soppressione · Smartgun Link · Mirino a infrarossi · Mirino da cecchino",
      desc: "La mitraglietta delle giovani corporazioni e delle forze dell'ordine del 2020, ora ristampata." }),
    W("g-boltgun", "Nomad Pneumatic Bolt Gun", "sniper", 500, { src: GUN, skill: "shoulderarms", dmg: "4d6", mag: 8, rof: 1, hands: 2, exotic: true,
      special: "Spara frecce · Può usare munizioni non base",
      desc: "Arma ad aria compressa dei Nomadi con quattro canne rotanti. Serve a tormentare i guidatori e bucare gomme." }),
    W("g-cityhunter", "Nova Model 757 Cityhunter", "hpistol", 1000, { src: GUN, dmg: "3d6", mag: 18, rof: 2, hands: 1, conceal: true, exotic: true,
      special: "Smartgun Link · Può sparare Smart Ammunition · Munizioni proprie: 18 colpi al prezzo di 10",
      desc: "Revolver a munizioni senza bossolo (tround) con accenditore elettrico, sembra ancora nuovo." }),
    W("g-st5", "Stolbovoy ST-5 Assault Rifle", "ar", 100, { src: GUN, dmg: "5d6", mag: 20, rof: 1, hands: 2, auto: 4, exotic: true, quality: "poor",
      special: "Autofire (4) · Fuoco di soppressione · Inceppata: 50% che spari lo stesso (e si sblocca), altrimenti perdi l'Azione ma si sblocca · Può usare munizioni non base",
      desc: "Funziona con caldo, gelo, fango e sabbia: quasi tutti gli ST-5 sono ancora in servizio." }),
    W("g-teendreem", "Teen Dreem", "smg", 20, { src: GUN, dmg: "2d6", mag: 10, rof: 1, hands: 1, conceal: true, auto: 3, exotic: true, quality: "poor",
      special: "Autofire e soppressione con almeno 2 colpi, svuotano il caricatore · Dopo un autofire o una soppressione la canna si scioglie: arma distrutta",
      desc: "Reliquia pop degli anni 2020 per poser nostalgici. Attento a non scottarti." }),
    // armature
    A("a-leathers", "Leathers", 4, 0, 20, "Giacca e pantaloni di pelle pesante."),
    A("a-kevlar", "Kevlar", 7, 0, 50, "Tessuto antiproiettile, si porta sotto i vestiti."),
    A("a-lightjack", "Light Armorjack", 11, 0, 100, "Giacca imbottita con piastre leggere."),
    A("a-bodyweight", "Bodyweight Suit", 11, 0, 1000, "Tuta aderente: si indossa sotto i vestiti."),
    A("a-mediumjack", "Medium Armorjack", 12, -2, 500, "Piastre più spesse: −2 a REF, DEX e MOVE."),
    A("a-heavyjack", "Heavy Armorjack", 13, -2, 1000, "Armatura pesante: −2 a REF, DEX e MOVE."),
    A("a-flak", "Flak", 15, -4, 500, "Armatura militare: −4 a REF, DEX e MOVE."),
    A("a-metalgear", "Metalgear", 18, -4, 5000, "Armatura completa a piastre: −4 a REF, DEX e MOVE."),
    // equipaggiamento comune
    // equipaggiamento del manuale base (le voci con «bonus» lo portano nel riquadro dei bonus finché sono nell'inventario)
    G("e-airhypo", "Aerodermica", 50, "Inietta una dose di farmaco o droga con un'Azione; su un bersaglio non consenziente serve un Attacco in Mischia, che inietta la dose invece di fare danni. Ricaricarla non richiede Azioni.", { label: "Medicina" }),
    G("e-agent", "Agent", 100, "Smartphone con IA auto-adattante che fa da segretario: chiamate e videochiamate, Data Pool, mappe, agenda e commissioni, personalità olografica, registra su Chip di Memoria, riordina le scorte. +2 a Library Search e a Wardrobe & Style (solo con gli abiti che consiglia, cambiano a ogni stagione). Library Search sale da solo finché l'Agent è nell'inventario; il bonus a Wardrobe & Style arriva con l'acquisto e si spegne in «Modifica scheda» quando non porti gli abiti consigliati. I bonus non si sommano tra più Agent.", { label: "Elettronica", fx: [{ t: "skill", skills: ["library"], v: 2, nc: "Agent" }], bonus: [{ target: "skill:wardrobe", v: 2, name: "Agent (abiti consigliati)" }] }),
    G("e-pocketamp", "Amplificatore Tascabile", 50, "Amplificatore ricaricabile grande come un libro: si sente fino a 100 m, 6 ore di batteria, fino a due strumenti.", { label: "Musica" }),
    G("e-chemanalyzer", "Analizzatore Chimico", 1000, "Con un'Azione analizza la composizione di molte sostanze e le identifica all'istante.", { label: "Elettronica" }),
    G("e-foodstick", "Barretta Alimentare", 10, "Barretta di granaglie secche in molti (pessimi) sapori: vale un pasto.", { label: "Cibo" }),
    G("e-roadflare", "Bengala", 10, "Illumina un'area di 100 × 100 m per 1 ora, in vari colori. Uso singolo.", { label: "Sopravvivenza" }),
    G("e-binoculars", "Binocolo", 50, "Raddoppia o triplica le dimensioni degli oggetti lontani.", { label: "Attrezzo" }),
    G("e-medbag", "Borsa da Meditech", 100, "Borsa da medico con tutto il necessario: suturatrice cutanea, pelle spray, bisturi sterili.", { label: "Medicina" }),
    G("e-techbag", "Borsa da Tecnico", 500, "Cassetta per riparazioni meccaniche ed elettroniche: un Tecnoattrezzo, cavi e crimpaggi, viti e dadi, moduli plug-in, torcia termica, due piccoli piedi di porco e un martello.", { label: "Attrezzo" }),
    G("e-carryall", "Borsone", 20, "Borsa di nylon antistrappo, dalle borse da postino alle sacche da viaggio.", { label: "Attrezzo" }),
    G("e-carepak", "CarePak Personale", 20, "Spazzolino con il dentifricio già messo, salviette detergenti, crema depilatoria…", { label: "Sopravvivenza" }),
    G("e-cellphone", "Cellulare Usa-e-Getta", 50, "Ce ne sono ancora miliardi in giro: perfetto per Fixer e per chi non vuole farsi rintracciare.", { label: "Elettronica" }),
    G("e-memchip", "Chip di Memoria", 10, "Piastrina di plastica che tiene ogni genere di dati.", { label: "Elettronica" }),
    G("e-guitar", "Chitarra Elettrica / Altro Strumento", 500, "Qualsiasi strumento: quelli elettrici hanno bisogno di un amplificatore.", { label: "Musica" }),
    G("e-scrambler", "Codificatore/Decodificatore", 500, "Codifica le comunicazioni in uscita: senza decodificatore (incluso) non si capiscono.", { label: "Elettronica" }),
    G("e-computer", "Computer", 50, "Laptop o desktop, per scrivere comodi o navigare il Data Pool.", { label: "Elettronica" }),
    G("e-radio", "Comunicatore Radio", 100, "Auricolare per comunicare via radio fino a 1,6 km.", { label: "Elettronica" }),
    G("e-rope", "Corda (60 m)", 20, "Corda di nylon colorata a richiesta, regge fino a 360 kg.", { label: "Attrezzo" }),
    G("e-cryopump", "Criopompa", 5000, "Valigetta con sacca e pompa: mettere dentro un consenziente o privo di sensi richiede un'Azione e una carica (1 carica, 1 persona; ricarica 50 eb). In stasi è Privo di Sensi ma non fa Death Save per una settimana finché resta dentro con almeno 1 PF; la sacca è una copertura da 15 PF e si può Stabilizzare il paziente da fuori. Solo i Medtech.", { label: "Medicina" }),
    G("e-cryotank", "Crioserbatoio", 5000, "Contenitore per un adulto: con Medical Tech VD 13 tiene il paziente in stasi quasi all'infinito. È Privo di Sensi ma guarisce al doppio della velocità finché il macchinario ha almeno 1 PF; il serbatoio è una copertura da 30 PF. Solo i Medtech.", { label: "Medicina" }),
    G("e-biotoxin", "Fiala di Biotossina", 500, "Si applica a un'Arma da Mischia Leggera con un'Azione: per 30 minuti l'arma non fa il suo danno, ma chi viene colpito fa Resist Torture/Drugs VD 15 o subisce 3d6 diretti ai PF. L'armatura non si abla.", { label: "Veleno" }),
    G("e-poison", "Fiala di Veleno", 100, "Si applica a un'Arma da Mischia Leggera con un'Azione: per 30 minuti l'arma non fa il suo danno, ma chi viene colpito fa Resist Torture/Drugs VD 13 o subisce 3d6 diretti ai PF. L'armatura non si abla.", { label: "Veleno" }),
    G("e-tracer", "Geolocalizzatore", 500, "Segue un tracciatore fino a 1,6 km. Ne include uno grande come un bottone; gli altri costano 50 eb l'uno.", { label: "Elettronica" }),
    G("e-kibble", "Pacchetto di Kibble", 10, "Cibo secco in busta d'alluminio, come croccantini o wafer ai cereali: vale un pasto. I sapori hanno un numero, non un nome.", { label: "Cibo" }),
    G("e-bed", "Letto Gonfiabile e Sacco a Pelo", 20, "Materassino autogonfiabile con un sottile sacco a pelo, si chiude in un pacchetto di 15 × 15 cm.", { label: "Sopravvivenza" }),
    G("e-handcuffs", "Manette", 50, "Chi ha BODY sopra 10 le rompe facilmente.", { label: "Attrezzo" }),
    G("e-medscanner", "Medscanner", 1000, "Scanner con sonde ed elettrodi per diagnosticare ferite e malattie: +2 a Paramedic e First Aid, da solo nei tiri finché è nell'inventario. Non si somma con altri Medscanner (neanche quello cyberware).", { label: "Medicina", fx: [{ t: "skill", skills: ["paramedic", "firstaid"], v: 2, nc: "Medscanner" }] }),
    G("e-ducttape", "Nastro Isolante", 20, "In molti colori, anche fosforescente: quello luminoso segna tunnel, nascondigli e casse anche al buio.", { label: "Attrezzo" }),
    G("e-smartglasses", "Occhiali Intelligenti", 500, "Visore con due Slot Opzioni da Cyberocchio per chi lo indossa: le opzioni contano sempre come una coppia ma si pagano come una sola, e non costano umanità. Un visore alla volta. Nell'inventario, compare come slot nella tab Cyberware.", { label: "Indossabile" }),
    G("e-grapple", "Pistola con Rampino", 100, "Con un'Azione spara un rampino che si aggancia a una copertura spessa entro 30 m; il cavo regge due volte il tuo peso e ha 10 PF. Niente penalità per arrampicarsi, il cavo si recupera senza Azioni; la mano che la tiene non fa altro. Inutile come arma e nella Lotta.", { label: "Attrezzo" }),
    G("e-earprot", "Protezione Auricolare Autolivellante", 1000, "Rende immuni all'assordamento e agli altri effetti dei rumori forti, come una flashbang: lo stato Assordato non penalizza.", { label: "Indossabile", fx: [{ t: "immune", status: "Assordato" }] }),
    G("e-musicplayer", "Radio/Lettore Musicale", 50, "Musica dal Data Pool o da un Chip di Memoria; si sintonizza su tutte le bande entro 1,6 km (alcune vogliono un Decodificatore).", { label: "Elettronica" }),
    G("e-mre", "Razione Militare", 10, "Pasto autoriscaldante: acqua, linguetta e in 2 minuti è caldo.", { label: "Cibo" }),
    G("e-audiorec", "Registratore Audio", 100, "Registra fino a 24 ore di audio su un Chip di Memoria.", { label: "Elettronica" }),
    G("e-antismog", "Respiratore Anti-Smog", 20, "Immune a gas tossici, fumi e sostanze che agiscono per inalazione.", { label: "Indossabile" }),
    G("e-bugdetector", "Rilevatore di Cimici", 500, "Fa «bip» entro 2 m da una cimice, un microfono o un altro dispositivo d'ascolto.", { label: "Elettronica" }),
    G("e-radardetector", "Rilevatore Radar", 500, "Fa «bip» entro 100 m da un segnale radar attivo.", { label: "Elettronica" }),
    G("e-lockpick", "Set di Grimaldelli", 20, "Piccola borsa di attrezzi per le serrature meccaniche.", { label: "Attrezzo" }),
    G("e-drumsynth", "Sintetizzatore di Percussioni", 500, "Piatti di plastica collegati a un processore: simula quasi ogni percussione. Serve un amplificatore.", { label: "Musica" }),
    G("e-techtool", "Tecnoattrezzo", 100, "Tutto in uno: coltellino, pinze, cacciaviti, lime e forbici.", { label: "Attrezzo" }),
    G("e-techscanner", "Tecnoscanner", 1000, "Analizza macchinari ed elettronica e aiuta nelle riparazioni: +2 a Cybertech, Electronics/Security Tech, Air Vehicle Tech, Land Vehicle Tech, Weaponstech, Sea Vehicle Tech e Basic Tech, da solo nei tiri finché è nell'inventario. Non si somma con altri Tecnoscanner (neanche quello cyberware).", { label: "Attrezzo", fx: [{ t: "skill", skills: ["cybertech", "electronics", "airtech", "landtech", "weaponstech", "seatech", "basictech"], v: 2, nc: "Tecnoscanner" }] }),
    G("e-framesigma", "Telaio Lineare Σ (Sigma)", 1000, "Esoscheletro potenziato (non impiantato): collegato, porta il BODY a 12 (altri bonus fino a 13) senza cambiare PF né Death Save. Per collegarsi serve un Connettore d'Interfaccia: con il Connettore installato il BODY dei tiri sale da solo finché il telaio è nell'inventario.", { label: "Indossabile", fx: [{ t: "frame", v: 12, max: 13, plugs: 1 }] }),
    G("e-frameomega", "Telaio Lineare Ω (Omega)", 10000, "Esoscheletro potenziato perfezionato (non impiantato): collegato, porta il BODY a 16 (non oltre) senza cambiare PF né Death Save. Servono tre Connettori d'Interfaccia.", { label: "Indossabile", src: "Going Metal", fx: [{ t: "frame", v: 16, max: 16, plugs: 3 }] }),
    G("e-framebeta", "Telaio Lineare β (Beta)", 5000, "Esoscheletro potenziato (non impiantato): collegato, porta il BODY a 14 (altri bonus fino a 15) senza cambiare PF né Death Save. Per collegarsi servono due Connettori d'Interfaccia: con i Connettori installati il BODY dei tiri sale da solo finché il telaio è nell'inventario.", { label: "Indossabile", fx: [{ t: "frame", v: 14, max: 15, plugs: 2 }] }),
    G("e-tent", "Tenda ed Equipaggiamento da Campeggio", 50, "Tenda per una persona con picchetti di plastica, pentola autoriscaldante (2 ore di batteria, si ricarica in 5 minuti) e una forchetta che non farebbe male a una mosca.", { label: "Sopravvivenza" }),
    G("e-glowstick", "Torcia Chimica", 10, "Tubo luminoso: illumina 4 × 4 m per 10 ore. Uso singolo.", { label: "Sopravvivenza" }),
    G("e-flashlight", "Torcia Elettrica", 20, "Ricaricabile: cono di luce di 100 m, 10 ore per carica.", { label: "Attrezzo" }),
    G("e-radsuit", "Tuta Antiradiazioni", 1000, "Protegge dalle radiazioni: il massimo della prevenzione nella Zona Calda.", { label: "Indossabile" }),
    G("e-glowpaint", "Vernice Fosforescente", 20, "Bomboletta di vernice luminosa per segnare luoghi o fare arte (e taggare).", { label: "Attrezzo" }),
    G("hk-breacher", "Breacher", 500, "Agent modificato per hackerare altri Agent a distanza (20 m, in linea di vista con l'Agent o con chi lo porta; anche in tasca, non dietro un muro o una copertura). Non funziona come Agent normale e non si può hackerare. Non serve con gli Agent interni né con i telefoni usa e getta. Il tiro è nel riquadro «Hacking Agent» della tab Cyberdeck.", { label: "Elettronica", src: HACK }),
    G("e-videocam", "Videocamera", 100, "Registra fino a 12 ore di audio e video su un Chip di Memoria. Si usa con una mano.", { label: "Elettronica" }),
    G("e-bdviewer", "Visore Braindance", 1000, "Per vivere le braindance: registrazioni di eventi con tutti i sensi e le emozioni di qualcun altro.", { label: "Elettronica" }),
    G("e-virtuality", "Visore Virtuality", 100, "Proietta il cyberspazio in sovrimpressione: consigliato a tutti i Netrunner.", { label: "Netrunning" }),
    // armi esotiche del manuale base (nodmg = niente danni, noAmmo = a batteria: charges/batteryCost; specials = regole speciali)
    W("e-hurricane", "Constitution Arms Hurricane d'Assalto", "shotgun", 5000, { exotic: true, rof: 2, mag: 16, noAim: true, hands: 2,
      special: "ROF 2 · Niente colpi mirati · Tamburo da 16 · Ricarica: 2 Azioni (2 turni) · Se non è montato su un supporto serve BODY 11", desc: "Shotgun esotico con un tamburo da 16 colpi." }),
    W("e-monotre", "Kendachi Mono-Tre", "vhmelee", 5000, { exotic: true, hands: 2, quality: "excellent",
      special: "A due mani · Con la chiave biometrica ignora le armature sotto SP 11", desc: "Katana ad alta tecnologia con la lama quasi trasparente, filo microseghettato rinforzato con cristallo orbitale: con la chiave biometrica vibra quattromila volte al minuto. In mano altrui non vibra. Un laser nell'elsa (gratis) le dà un'aura al neon.",
      specials: [{ id: "biokey", name: "Chiave biometrica", mode: "passive", note: "Con la chiave biometrica ignora le armature con SP inferiore a 11; le altre funzionano normalmente." }] }),
    W("e-flamethrower", "Lanciafiamme", "flamer", 500, { exotic: true, noAim: true, noCrit: true,
      special: "Conta come uno Shotgun ma con Heavy Weapons · Solo Cartucce a Pallini Incendiarie (costo normale) · Niente colpi mirati né Critical Injury", desc: "Chi prende fuoco subisce 4 danni diretti ai PF alla fine del suo turno; se era già In Fiamme, sostituisce gli effetti più deboli.",
      specials: [{ id: "fire", name: "In Fiamme", mode: "passive", note: "Chi prende fuoco subisce 4 danni diretti ai PF alla fine del suo turno; sostituisce effetti di fuoco più deboli." }] }),
    W("e-cowboy", "Lanciagranate Militech «Cowboy» U-56", "gl", 5000, { exotic: true, rof: 2, mag: 4, hands: 2,
      special: "ROF 2 · Caricatore da 4 granate, di ogni tipo · Ricarica: 2 Azioni (2 turni) · Se non è montato su un supporto serve BODY 11", desc: "Lanciagranate esotico che usa ogni tipo di granata." }),
    W("e-malorian3516", "Malorian Arms 3516", "vhpistol", 10000, { exotic: true, dmg: "5d6", quality: "excellent", hands: 1,
      special: "5d6 con il colpo singolo · Smartgun Link fisso: per sparare va attivato con Connettori d'Interfaccia o Presa Sottocutanea", desc: "Rarissima, ricercata e oggi più cara che mai (sempre che se ne trovi una in vendita)." }),
    W("e-microwaver", "Microwaver", "vhpistol", 500, { exotic: true, nodmg: true, noAmmo: true, charges: 8, batteryCost: 50, hands: 1,
      special: "Niente danni: Cybertech VD 15 o due pezzi di cyberware o dispositivi (scelti dal GM) si spengono per 1 minuto · A batteria: 8 colpi, batteria di scorta 50 eb", desc: "Un cyberarto spento è come smembrato (Critical Injury), anche se resta attaccato.",
      specials: [{ id: "mw", name: "Microonde", mode: "passive", note: "La vittima supera Cybertech VD 15 o due suoi pezzi di cyberware o dispositivi elettronici (scelti dal GM) si spengono per 1 minuto; un cyberarto spento è come smembrato." }] }),
    W("e-dartgun", "Pistola a Dardi", "vhpistol", 100, { exotic: true, mag: 8, hands: 1, fam: "Frecce", noBase: true,
      special: "Solo frecce non Base · Caricatore da 8, si ricarica come una Very Heavy Pistol", desc: "Pistola esotica che spara dardi." }),
    W("e-airpistol", "Pistola Pneumatica", "mpistol", 100, { exotic: true, nodmg: true, noCrit: true, hands: 1,
      special: "Pallini di plastica: niente danni · Con l'Acido toglie 1 SP all'armatura della zona colpita per ogni colpo a segno · Niente Critical Injury · Munizioni al prezzo delle Base da Pistola Media", desc: "Ottima per prendere qualcuno vivo.",
      specials: [{ id: "acid", name: "Acido", mode: "passive", note: "Con i pallini all'Acido: −1 SP all'armatura della zona colpita per ogni colpo a segno." }] }),
    W("e-railgun", "Rheinmetall EMG-86 Railgun", "ar", 5000, { exotic: true, skill: "heavyweapons", auto: 0, mag: 4, noAim: true, hands: 2,
      special: "Heavy Weapons · Niente autofire né colpi mirati · 4 colpi · Ignora le armature sotto SP 11 · Ricarica: 2 Azioni (2 turni) · Se non è montato su un supporto serve BODY 11", desc: "Fucile d'assalto esotico a rotaia.",
      specials: [{ id: "rail", name: "Ignora SP < 11", mode: "passive", note: "Ignora le armature con SP inferiore a 11; le altre funzionano normalmente." }] }),
    W("e-stunbaton", "Storditore", "mmelee", 100, { exotic: true, noCrit: true, hands: 1,
      special: "Una mano · Se porta il bersaglio sotto 1 PF, resta a 1 PF e Privo di Sensi · Niente Critical Injury né ablazione", desc: "Manganello elettrico.",
      specials: [{ id: "stun", name: "Non letale", mode: "passive", note: "Se il bersaglio scende sotto 1 PF resta a 1 PF e Privo di Sensi; l'armatura non si abla." }] }),
    W("e-taser", "Taser", "hpistol", 100, { exotic: true, noCrit: true, noAmmo: true, charges: 8, batteryCost: 50, hands: 1,
      special: "Se porta il bersaglio sotto 1 PF, resta a 1 PF e Privo di Sensi · Niente Critical Injury né ablazione · A batteria: 8 colpi, batteria di scorta 50 eb", desc: "Pistola elettrica.",
      specials: [{ id: "stun", name: "Non letale", mode: "passive", note: "Se il bersaglio scende sotto 1 PF resta a 1 PF e Privo di Sensi; l'armatura non si abla." }] }),
    W("e-helix", "Tsunami Arms Helix", "ar", 5000, { exotic: true, auto: 5, afShots: 20, afDmg: "2d6", mag: 40, autoOnly: true, hands: 2,
      special: "Solo Autofire (niente colpo singolo né mirato) · 40 colpi, 20 per raffica · 2d6 × quanto superi la VD (massimo ×5) · Ricarica: 2 Azioni (2 turni) · Se non è montato su un supporto serve BODY 11", desc: "Fucile d'assalto esotico a raffica." }),
    W("e-shrieker", "Urlatore", "vhpistol", 500, { exotic: true, nodmg: true, noAmmo: true, charges: 8, batteryCost: 50, hands: 1,
      special: "Niente danni: Resist Torture/Drugs VD 15 o Damaged Ear · Chi spara deve avere una protezione per le orecchie, o subisce Damaged Ear · A batteria: 8 colpi, batteria di scorta 50 eb", desc: "Pistola sonica.",
      specials: [{ id: "shriek", name: "Urlo", mode: "passive", note: "La vittima supera Resist Torture/Drugs VD 15 o subisce la Critical Injury Damaged Ear. Chi spara deve avere protezioni per le orecchie, o la subisce lui." }] }),
    G("e-battleglove", "Guanto da Battaglia", 1000, "Guanto pesante su mano e avambraccio con 3 slot per opzioni da Cyberbraccio o Cyberarto (compaiono nella tab Cyberware, stesso costo d'installazione, niente umanità). Metterlo o toglierlo è un'Azione; intanto il cyberware del braccio sotto non si usa. Non si occulta.", { label: "Indossabile" }),
    // accessori per armi del manuale base: si montano dalla tab Combattimento (attach = slot e regole)
    G("e-bayonet", "Baionetta", 100, "Si usa come Arma da Mischia Leggera. Solo armi a distanza non esotiche con Shoulder Arms; montata, l'arma non si occulta sotto i vestiti.", { label: "Accessorio per armi", attach: { slots: 1, sa: true, wpn: { cat: "lmelee", skill: "melee", dmg: "1d6", rof: 2, note: "Baionetta: Arma da Mischia Leggera" } } }),
    G("e-drummag", "Caricatore a Tamburo", 500, "L'arma tiene i colpi della colonna Tamburo della Tabella dei Caricatori. Un solo caricatore alla volta, niente archi e balestre; montato, l'arma non si occulta.", { label: "Accessorio per armi", attach: { slots: 1, nobow: true, mag: "drum" } }),
    G("e-extmag", "Caricatore Esteso", 100, "L'arma tiene i colpi della colonna Esteso della Tabella dei Caricatori. Un solo caricatore alla volta, niente archi e balestre; montato, l'arma non si occulta.", { label: "Accessorio per armi", attach: { slots: 1, nobow: true, mag: "ext" } }),
    G("e-smartlink", "Collegamento Smartgun", 500, "L'arma diventa una Smartgun: +1 agli attacchi con il Connettore d'Interfaccia o la Presa Sottocutanea (servono il Collegamento Neurale). Montarlo o toglierlo richiede un'ora. Occupa 2 slot.", { label: "Accessorio per armi", attach: { slots: 2, smart: true } }),
    G("e-doublebarrel", "Doppietta", 500, "Impugnata a due mani, l'arma si usa anche come uno Shotgun con due colpi. Solo armi con Shoulder Arms; non si occulta. Occupa 2 slot.", { label: "Accessorio per armi", attach: { slots: 2, sa: true, wpn: { cat: "shotgun", skill: "shoulderarms", dmg: "5d6", rof: 1, mag: 2, two: true, note: "Doppietta: Shotgun con due colpi, a due mani" } } }),
    G("e-underbarrelgl", "Lanciagranate", 500, "Impugnata a due mani, l'arma si usa anche come un Lanciagranate con un colpo. Solo armi con Shoulder Arms; non si occulta. Occupa 2 slot.", { label: "Accessorio per armi", attach: { slots: 2, sa: true, wpn: { cat: "gl", skill: "heavyweapons", dmg: "6d6", rof: 1, mag: 1, two: true, note: "Lanciagranate sotto la canna: un colpo, a due mani" } } }),
    G("e-irscope", "Mirino a Infrarossi", 500, "Niente penalità per colpire bersagli nascosti da oscurità, fumo, nebbia; distingue la carne calda dal metallo freddo.", { label: "Accessorio per armi", attach: { slots: 1 } }),
    G("e-sniperscope", "Mirino di Precisione", 100, "Distingue dettagli fino a 800 m: +1 al Colpo Singolo e al Colpo Mirato oltre 51 m (già contato nelle distanze del tiro). Non si somma con la TeleOttica.", { label: "Accessorio per armi", attach: { slots: 1, scope: true } }),
    G("e-shield", "Scudo antiproiettile", 100, "Scudo con 10 HP che si mette tra te e i colpi.", { label: "Scudo" }),
    // espansioni (12 Days of …, Hornet's Pharmacy, Midnight with the Upload)
    W("c-cuddlefish", "Captain Cuddlefish Ultra Snag-em", "lmelee", 200, {"src": "12 Days of CutieMAS", "dmg": "1d6", "rof": 2, "hands": 1, "conceal": true, "exotic": true, "special": "Attacchi in mischia fino a 10 m · Colpo mirato a un oggetto in mano a −6 invece di −8: non serve fare danni e l'oggetto finisce in mano tua · Non si installa nel cyberware · Vestitini da collezione a 20 o 50 eb", "desc": "Peluche dell'eroe di un anime per bambini: stringilo e spara una catena d'acciaio adesiva."}),
    W("c-fisherkitty", "Hello Cutie Fisher Kitty", "hpistol", 500, {"src": "12 Days of CutieMAS", "skill": "archery", "dmg": "2d6", "mag": 4, "rof": 2, "hands": 1, "conceal": true, "exotic": true, "noCrit": true, "special": "Al massimo 50 m · I mini-arpioni restano attaccati anche senza fare danni (un'Azione per toglierne uno) · Niente Critical Injury · Con un'Azione li elettrifichi: 2d6 diretti agli HP a chi ne ha 2, 3d6 a chi ne ha 3 o più · Incompatibile con gli accessori del caricatore", "desc": "Lancia-arpioni anti-blindato riciclato in un guscio a forma di gatto."}),
    W("c-gungun", "Hello Cutie Gun-Gun Friend-Friend", "ar", 1000, {"src": "12 Days of CutieMAS", "dmg": "5d6", "mag": 25, "rof": 1, "hands": 2, "auto": 4, "quality": "excellent", "special": "Autofire (4) · Fuoco di soppressione · 2 slot accessori · Con un'Azione monti nel telaio un'arma a distanza a una mano: si occulta senza prove, si estrae senza Azione e, estratta, il grilletto spara quella", "desc": "Replica funzionante del protagonista di un anime sportivo."}),
    W("c-hypurr", "Hello Cutie Hypurr-Hammer", "vhmelee", 1000, {"src": "12 Days of CutieMAS", "dmg": "4d6", "rof": 1, "hands": 2, "special": "Non dimezza la SP · Con BODY 9 o più fa 5d6 e, quando causa una Critical Injury, tiri due volte e scegli · Con BODY 8 o meno ti insulta dopo ogni attacco", "desc": "Martello gigante con un nucleo scorrevole ultra-denso, in quattro razze di gatto."}),
    W("c-janushex", "Hello Cutie Janus Hex", "vhpistol", 500, {"src": "12 Days of CutieMAS", "dmg": "1d6", "mag": 2, "rof": 1, "hands": 1, "conceal": true, "quality": "excellent", "special": "Solo Heavy Scent Ball (4 per 20 eb): chi ha occhi di carne fa Resist Torture/Drugs VD 15, o ha −3 a colpire e alle Perception visive per un'ora (−1 se lo supera) · 2 slot accessori · Incompatibile con gli accessori del caricatore", "desc": "Pistola da idol per tenere a bada i fan che salgono sul palco."}),
    W("c-modball", "Hello Cutie ModBall Gun", "mpistol", 500, {"src": "12 Days of CutieMAS", "mag": 5, "rof": 2, "hands": 1, "conceal": true, "special": "Solo munizioni ModBall, fino a 5 tipi caricati insieme: Dazzle Dazzle (flashbang su un bersaglio, 10 eb), Mega Ouchie (biotossina, 20 eb), Ouchie (veleno, 10 eb), Slippy (lubrificante, 5 eb), Splashie (vernice infiammabile, 5 eb) · Col kit ModBall (100 eb) chiunque le fabbrica · 1 slot accessori", "desc": "Revolver da paintball aziendale con munizioni a effetti."}),
    W("c-ocelot", "Hello Cutie My Friend The Ocelot", "shotgun", 1500, {"src": "12 Days of CutieMAS", "dmg": "5d6", "mag": 12, "rof": 1, "hands": 2, "auto": 4, "autoRange": "smg", "quality": "excellent", "special": "Solo Slug · Autofire (4) con la tabella degli SMG, consuma 4 slug invece di 10 · Fuoco di soppressione · Si ricarica solo accarezzandolo con la chiave biometrica (un'Azione) · 1 slot accessori", "desc": "Fucile da difesa domestica ricoperto di Realskinn a macchie d'ocelot. Fa le fusa."}),
    W("c-thundercat", "Hello Cutie Thundercat Bat", "mmelee", 750, {"src": "12 Days of CutieMAS", "dmg": "2d6", "rof": 2, "hands": 2, "quality": "excellent", "special": "Stun Baton a due mani · Chi viene colpito fa Resist Torture/Drugs VD 15, o subisce Orecchio Danneggiato senza danni bonus (anche tu, se non hai protezioni per le orecchie)", "desc": "Manganello stordente a forma di mazza da baseball, con altoparlante sonico."}),
    W("r-thermaldagger", "Centurion Essentials Thermal Dagger", "mmelee", 1000, {"src": "12 Days of REDMAS", "dmg": "2d6", "rof": 2, "hands": 1, "conceal": true, "exotic": true, "quality": "excellent", "special": "Chi viene colpito è Strongly On Fire · Nome inciso sulla lama: +10 eb", "desc": "Pugnale termico: il segreto per tagliare la plastica dura è un coltello caldo."}),
    W("r-natpistol", "Nat's Long-Barreled Pistol", "vhpistol", 500, {"src": "12 Days of REDMAS", "dmg": "4d6", "mag": 8, "rof": 1, "hands": 1, "quality": "excellent", "range": "lbpistol", "special": "Tabella delle distanze Long Barrel Pistol · 3 slot accessori", "desc": "Versione a canna lunga di una pistola classica, regalo di un Nomade."}),
    W("r-etack", "Pursuit Security E-TACK Rapid Responder", "mpistol", 500, {"src": "12 Days of REDMAS", "dmg": "2d6", "mag": 18, "rof": 2, "hands": 1, "conceal": true, "quality": "poor", "special": "Caricatore esteso installato · Stun Bayonet non rimovibile · Raffica: 3 colpi a pressione, danno da Heavy Pistol (3d6) e munizioni trattate come Armor-Piercing; si disattiva con meno di 3 colpi · 1 slot accessori", "desc": "Pistola leggera e facile da nascondere: quando contano i secondi, non affidarti a un solo proiettile."}),
    // Solo of Fortune 2045: armi
    W("sof-takanami", "Arasaka Takanami SMG", "hsmg", 600, { src: SOF, dmg: "3d6", mag: 50, rof: 1, hands: 1, auto: 4, autoRange: "smg", range: "subsmg", quality: "excellent", att: ["e-extmag"], slotsFree: 2,
      special: "Autofire (SMG 4) · Fuoco di soppressione · Tabella Subcompact SMG · Caricatore Esteso montato · 2 slot liberi",
      desc: "SMG ad alta capacità, versione di calibro maggiore della Minami 10, per forze di sicurezza a cui non serve nasconderla." }),
    W("sof-neora16", "Arasaka Neo Rapid Assault 16", "shotgun", 1600, { src: SOF, dmg: "5d6", mag: 16, rof: 1, hands: 2, auto: 4, autoRange: "mpistol", afShots: 4, autoFromAtt: true, quality: "excellent", att: ["e-drummag", "sof-shotgunacg"], slotsFree: 1,
      special: "Autofire (Machine Pistol 4) con gli slug: ogni raffica consuma 4 slug · Con le cartucce a pallini (Shotgun Shell) puoi spararne 4 invece di 1 e attaccare con Autofire invece di Shoulder Arms: chi schiva ha −3, il danno resta quello della Shotgun Shell · Caricatore a Tamburo e Shotgun Automatic Control Group montati · 1 slot libero",
      desc: "Il ritorno dello shotgun automatico Arasaka, dopo le critiche alla versione semiautomatica. Costa caro anche per i vecchi fan." }),
    W("sof-victoria", "MetaCorp Chaingun «Victoria»", "mg", 4000, { src: SOF, mag: 100, rof: 1, hands: 2, auto: 5, autoRange: "mg", afShots: 20, suppShots: 20, quality: "excellent", autoOnly: true, slotsFree: 3,
      special: `Solo Autofire (Machine Gun 5) e fuoco di soppressione, 20 colpi ciascuno · Ricarica: 2 Azioni · Serve BODY 12 se non è montata · ${NOMAD}`,
      desc: "Mitragliatrice a canna singola a catena, alimentata da uno zaino con un tubo stagno. Pesante e sprecona di colpi." }),
    W("sof-dawnmaker", "Midnight Arms Dawnmaker AMR", "sniper", 2300, { src: SOF, skill: "heavyweapons", dmg: "6d6", mag: 4, rof: 1, hands: 2, range: "antimat", quality: "excellent", att: ["e-irscope", "e-smartlink"], slotsFree: 0,
      special: "Heavy Weapons · Tabella Anti-materiel Rifle · Mirino a Infrarossi, Collegamento Smartgun e Sniper Rifle Rechamber (+1d6, già nel danno) montati · nessuno slot libero",
      desc: "Fucile anti-materiale Midnight Arms." }),
    W("sof-midnightassault", "Midnight Arms Midnight Assault HB", "mg", 3000, { src: SOF, dmg: "5d6", mag: 60, rof: 1, hands: 2, auto: 5, autoRange: "mg", range: "marksman", slotsFree: 3,
      special: `Autofire (Machine Gun 5) · Fuoco di soppressione · Tabella Marksman Rifle · Serve BODY 11 se non è montata e non sei a terra · ${NOMAD}`,
      desc: "La mitragliatrice pesante preferita di Lydia." }),
    W("sof-mk27", "Militech MK.27 LMG", "mg", 1400, { src: SOF, dmg: "4d6", mag: 80, rof: 1, hands: 2, auto: 4, autoRange: "mg", range: "ar", slotsFree: 3,
      special: `Autofire (Machine Gun 4) · Fuoco di soppressione · Ricarica: 2 Azioni · Serve BODY 10 se non è montata e non sei a terra · ${NOMAD}`,
      desc: "Mitragliatrice leggera Militech da produzione di massa, l'arma automatica di squadra degli eserciti moderni." }),
    W("sof-mountaingoat", "Militech Mountain Goat Rifle", "ar", 1550, { src: SOF, dmg: "5d6", mag: 25, rof: 1, hands: 2, auto: 4, autoRange: "ar", range: "battle", quality: "excellent", att: ["e-smartlink", "e-sniperscope"], slotsFree: 0,
      special: "Autofire (Assault Rifle 4) · Fuoco di soppressione · Tabella Battle Rifle · Collegamento Smartgun e Mirino di Precisione montati · nessuno slot libero",
      desc: "Battle rifle Militech pensato e pubblicizzato per i Solo." }),
    W("sof-bmg500", "Techtronika Russia BMG-500 (Silver Edition)", "mg", 3000, { src: SOF, dmg: "5d6", mag: 500, rof: 1, hands: 2, auto: 5, autoRange: "ar", range: "ar", slotsFree: 3,
      special: `Autofire (Assault Rifle 5) · Fuoco di soppressione · Serve BODY 11 se non è montata e non sei a terra · ${NOMAD}`,
      desc: "Variante della mitragliatrice delle squadre di sicurezza SovOil, con un enorme caricatore a nastro assistito magneticamente." }),
    W("sof-helix", "Tsunami Arms Helix (Citrus Edition)", "mg", 5000, { src: SOF, mag: 40, rof: 1, hands: 2, auto: 5, autoRange: "mpistol", quality: "excellent", autoOnly: true, slotsFree: 3,
      special: "Solo Autofire (Machine Pistol 5) e fuoco di soppressione · Ricarica: 2 Azioni · Serve BODY 11 se non è montata",
      desc: "Gatling a sei canne lunga un metro, da sparare dal fianco, rifinita da Koshiro Yuzu." }),
    W("sof-scatterratter", "Scatter Ratter", "mg", 2552, { src: SOF, dmg: "4d6", mag: 56, rof: 2, hands: 2, auto: 5, autoRange: "smg", range: "smg", quality: "poor", slotsFree: 3,
      special: `Autofire (SMG 5) · Fuoco di soppressione · Tabella SMG · Niente colpo singolo nel turno dopo un autofire · Se nel turno prima ha sparato in colpo singolo, conta come Excellent · Serve BODY 8 se non è montata · ${NOMAD}`,
      desc: "Arma stampata a forma di teschio di ratto con due canne negli occhi, opera di BlueRaven." }),
    W("sof-deathwind", "Tsunami Arms «Deathwind» Railgun", "sniper", 12000, { src: SOF, skill: "heavyweapons", dmg: "6d6", mag: 30, rof: 1, hands: 2, range: "scout", quality: "excellent", noAim: true, att: ["e-smartlink"], slotsFree: 1,
      special: "Heavy Weapons · Tabella Scout Rifle · Niente colpi mirati · Dopo 3 colpi in 30 secondi (10 round) diventa Poor finché non la sfiati con un'Azione · Ignora del tutto le armature sotto SP 12 · Ricarica: 2 Azioni · Serve BODY 14 (12 a terra) · Niente accessori che cambiano il caricatore · Collegamento Smartgun non rimovibile: per farla funzionare servono due Connettori d'Interfaccia o Prese Sottocutanee · Sniper Rifle Rechamber e Sniper Scout Barrel montati",
      desc: "Il fucile cinetico più potente che si possa (forse) portare a mano: nato come arma della Tsunami Magus ACPA, «ammazza-ACPA»." }),
    W("sof-bigboomer", "Militech «Big Boomer»", "vhpistol", 1100, { src: SOF, dmg: "4d6", mag: 28, rof: 1, hands: 1, auto: 4, autoRange: "mpistol", autoFromAtt: true, range: "snub", quality: "excellent", att: ["e-drummag", "sof-autosear"], slotsFree: 1,
      special: "Autofire (Machine Pistol 4) · Fuoco di soppressione · Tabella Snubnose Pistol · Caricatore a Tamburo e Pistol Autosear montati · 1 slot libero",
      desc: "Rifacimento a canna corta di un'arma di servizio della 4ª Guerra Corporativa." }),
    W("sof-stickybomb", "Highland Defense Stickybomb Launcher", "gl", 1300, { src: SOF, skill: "heavyweapons", dmg: "6d6", mag: 8, rof: 2, hands: 1, range: "gl", slotsFree: 3,
      special: "Spara Mini C9 adesive invece delle granate (munizioni «Mini C9 (Stickybomb)»): colpito il bersaglio, la carica si pianta con Demolitions VD 17 (6d6 se riesce, 4d6 se fallisce, come una granata perforante) · Esplodono solo a distanza, con un'Azione, dopo 30 secondi (10 round) · Spostarle non le fa esplodere · Incompatibile con Ammunition Compatibility Internals e con gli accessori che cambiano tabella o caricatore",
      desc: "Lanciatore di cariche C9 adesive, per negare il terreno al nemico." }),
    // Solo of Fortune 2045: accessori di autofire (nessuno slot, anche su armi esotiche, uno solo per arma)
    G("sof-autosear", "Pistol Autosear", 100, "Pistole che non sparano solo slug, cartucce o frecce. L'arma ottiene Autofire (Machine Pistol 3) e il fuoco di soppressione; su una pistola Excellent o che aveva già l'autofire diventa Autofire (Machine Pistol 4), al posto di quello che aveva. Non occupa slot, va anche sulle armi esotiche, uno solo per arma.",
      { label: "Accessorio per armi", src: SOF, attach: { slots: 0, exoticOk: true, one: "autofire", cats: ["mpistol", "hpistol", "vhpistol"], autofire: { table: "mpistol", mult: 3, up: 4 } } }),
    G("sof-shotgunacg", "Shotgun Automatic Control Group", 100, "Armi che sparano slug o cartucce; montarlo richiede Weaponstech VD 17. Con gli slug: Autofire (Machine Pistol 3), o (Machine Pistol 4) se l'arma è Excellent o aveva già l'autofire, e ogni raffica consuma 4 slug. Con le cartucce (Shotgun Shell) puoi spararne 4 invece di 1 e attaccare con Autofire invece di Shoulder Arms: chi schiva ha −3, il danno resta quello della Shotgun Shell. Non occupa slot, va anche sulle armi esotiche, uno solo per arma.",
      { label: "Accessorio per armi", src: SOF, attach: { slots: 0, exoticOk: true, one: "autofire", cats: ["shotgun"], dv: 17, autofire: { table: "mpistol", mult: 3, up: 4, shots: 4 } } }),
    G("sof-cyclic", "SMG Cyclic Internals", 100, "Armi con Autofire (SMG 3); montarlo richiede Weaponstech VD 17. L'autofire diventa (SMG 4), oppure (Machine Pistol 4): per questa scegli la tabella Machine Pistol nella scheda dell'arma. Non occupa slot, va anche sulle armi esotiche, uno solo per arma.",
      { label: "Accessorio per armi", src: SOF, attach: { slots: 0, exoticOk: true, one: "autofire", cats: ["smg", "hsmg"], dv: 17, autofire: { mult: 4 } } }),
    // Solo of Fortune 2045: armature (malus diversi per REF, DEX e MOVE)
    { ...A("sof-heavymetalgear", "Heavy Metalgear", 19, -5, 5000, "Metalgear a piastre massime: SP 19, −4 a REF, −5 a DEX e MOVE."), penBy: { REF: -4, DEX: -5, MOVE: -5 }, src: SOF },
    { ...A("sof-hybridmetalgear", "Hybrid Metalgear", 17, -4, 2552, "Metalgear semi-segmentata, con la mobilità di ginocchia e gomiti della Light: SP 17, −3 a REF, −4 a DEX e MOVE."), penBy: { REF: -3, DEX: -4, MOVE: -4 }, src: SOF },
    { ...A("a-lightmetalgear", "Light Metalgear", 16, -3, 1000, "Metalgear segmentata e più leggera: SP 16, −3 a REF, DEX e MOVE."), ...{"src": "12 Days of REDMAS"} },
    { ...A("a-esporma", "Esporma Environment Suit", 8, 0, 5000, "Tuta stagna armata: copre sempre testa e corpo (SP 8 ciascuno) e si ripara insieme. Protegge dalle radiazioni, ha ossigeno per 30 minuti (un'ora per ricaricarlo dall'aria) e ogni ora senza perdere SP ne recupera 1."), ...{"src": "12 Days of GEARMAS", "both": true} },
    // droghe da strada: durata, effetto primario, VD di Resist Torture/Drugs, effetto secondario se la prova fallisce
    // droghe da strada del manuale base (fx = effetti mentre sei sotto effetto, afx = malus della dipendenza
    // quando non sei sotto effetto della stessa droga; hum = umanità persa prendendola: back «ok» torna se la prova riesce, «end» alla fine)
    { id: "blacklace", type: "drug", name: "Black Lace", cost: 50, dur: "24 ore", primary: "Perdi 2d6 di umanità quando la assumi, che recuperi se resisti all'effetto secondario. Finché dura ignori le conseguenze di Seriously Wounded.", dv: 17, secondary: "L'umanità persa con l'effetto primario non si recupera. Se non lo eri già, diventi dipendente dal Black Lace: finché lo resti, REF −2 quando non sei sotto il suo effetto primario.", fx: [{ t: "pain" }], afx: [{ t: "stat", stat: "REF", v: -2 }], hum: { x: "2d6", back: "ok" } },
    { id: "blueglass", type: "drug", name: "Blue Glass", cost: 20, dur: "4 ore", primary: "Il GM ti dice quando stai «flashando»: brevi ma potenti allucinazioni dai colori vorticosi e vibranti. Quando succede perdi l'Azione del tuo turno. Se sei dipendente invece sopprime i flash: ti droghi per restare lucido.", dv: 15, secondary: "Se non lo eri già, diventi dipendente dal Blue Glass: finché lo resti, il GM ti dice quando stai «flashando» (di solito una volta all'ora, ma varia da persona a persona) e in quel turno perdi l'Azione." },
    { id: "boost", type: "drug", name: "Boost", cost: 50, dur: "24 ore", primary: "INT +2 per la durata (può portarla oltre 8).", dv: 17, secondary: "Se non lo eri già, diventi dipendente dal Boost: finché lo resti, INT −2.", fx: [{ t: "stat", stat: "INT", v: 2 }], afx: [{ t: "stat", stat: "INT", v: -2 }] },
    { id: "smash", type: "drug", name: "Smash", cost: 10, dur: "4 ore", primary: "Liquido giallo e schiumoso in lattina, venduto dappertutto. Sei euforico, rilassato, felice e pronto a far festa: +2 a Contortionist, Conversation, Dance, Persuasion, Acting e Human Perception.", dv: 15, secondary: "Se non lo eri già, diventi dipendente dallo Smash: finché lo resti provi un generale disinteresse per le attività piacevoli, −2 a Contortionist, Conversation, Dance, Persuasion, Acting e Human Perception. Ogni tanto il GM ti dice che hai voglia di altro Smash: interpretalo.", fx: [{ t: "skill", skills: ["dance", "contortionist", "conversation", "humanperception", "persuasion", "acting"], v: 2 }], afx: [{ t: "skill", skills: ["dance", "contortionist", "conversation", "humanperception", "persuasion", "acting"], v: -2 }] },
    { id: "piranhasmash", type: "drug", name: "Piranha Smash", cost: 10, dur: "4 ore", primary: "Variante dello Smash fatta dalla gang dei Piranha («Smash che morde»): gli stessi effetti, +2 a Dance, Contortionist, Conversation, Human Perception, Persuasion e Acting.", dv: 9, secondary: "Dipendenza: −2 alle stesse sei abilità e depressione grave.", fx: [{ t: "skill", skills: ["dance", "contortionist", "conversation", "humanperception", "persuasion", "acting"], v: 2 }], afx: [{ t: "skill", skills: ["dance", "contortionist", "conversation", "humanperception", "persuasion", "acting"], v: -2 }], src: "Cyberpunk RED Player Handbook (fan)" },
    { id: "synthcoke", type: "drug", name: "Synthcoke", cost: 20, dur: "4 ore", primary: "REF +1 per la durata (può portarli oltre 8), ma diventi paranoico: ogni tanto il GM ti dice che hai un attacco di paranoia, da interpretare.", dv: 17, secondary: "Se non lo eri già, diventi dipendente dalla Synthcoke: finché lo resti, REF −2 quando non sei sotto il suo effetto primario. Ogni tanto il GM ti dice che hai voglia di altra Synthcoke: interpretalo.", fx: [{ t: "stat", stat: "REF", v: 1 }], afx: [{ t: "stat", stat: "REF", v: -2 }] },
    { id: "h-berserker", type: "drug", name: "Berserker", cost: 100, dur: "10 minuti", primary: "Le Critical Injury non fanno danni bonus. Le penalità a STAT e Azioni da Seriously o Mortally Wounded e da Facedown perso sono dimezzate. Diventi molto aggressivo.", dv: 17, secondary: "2 di perdita d'umanità. Dipendenza: finché dura, il Death Save base sale di 1.", src: "Hornet's Pharmacy" },
    { id: "h-primetime", type: "drug", fx: [{ t: "stat", stat: "COOL", v: 2 }, { t: "stat", stat: "WILL", v: 2 }], afx: [{ t: "stat", stat: "COOL", v: -2 }], hum: { x: "4d6", back: "end" }, name: "Prime Time", cost: 50, dur: "4 ore", primary: "Perdi 4d6 di umanità, che tornano alla fine dell'effetto (non scendi sotto 0). +2 a COOL e WILL, senza aumentare gli HP. Emozioni represse.", dv: 17, secondary: "1 di perdita d'umanità. Dipendenza: −2 a COOL quando non sei sotto effetto.", src: "Hornet's Pharmacy" },
    { id: "h-sixgun", type: "drug", fx: [{ t: "stat", stat: "MOVE", v: -2, min: 1 }, { t: "stat", stat: "REF", v: -2, min: 1 }], name: "Sixgun", cost: 100, dur: "4 ore", primary: "−2 a MOVE e REF (minimo 1). +2 alla Velocità nella NET. I Jack Out non sicuri non causati da programmi contano come sicuri. Una volta per turno puoi perdere 1 di umanità per una NET Action in più.", dv: 17, secondary: "Dipendenza: −2 alla Velocità nella NET quando non sei sotto effetto.", src: "Hornet's Pharmacy" },
    { id: "h-timewarp", type: "drug", afx: [{ t: "mod", target: "init", v: -2 }], name: "Timewarp", cost: 100, dur: "1 minuto", primary: "+3 ai tiri d'iniziativa; se sei già in combattimento, la tua iniziativa attuale sale di 3.", dv: 17, secondary: "Dipendenza: −2 ai tiri d'iniziativa quando non sei sotto effetto.", mod: {"target": "init", "v": 3}, src: "Hornet's Pharmacy" },
    // Solo of Fortune 2045: droghe da combattimento
    { id: "sof-anticerebral", type: "drug", hum: { x: "1d6" }, name: "Anti-Cerebral", cost: 60, dur: "nessuna", primary: "Perdi 1d6 di umanità e tiri subito contro l'effetto secondario.", dv: 17, secondary: "Perdi 1d6 di umanità. Non dà dipendenza.", src: SOF },
    { id: "sof-deliriant", type: "drug", name: "Deliriant", cost: 50, dur: "10 minuti", primary: "Resist Torture/Drugs VD 17, o finché dura subisci le Critical Injury Damaged Ear, Damaged Eye e Torn Muscle, senza Bonus Damage (con i Cyberocchi niente Damaged Eye).", dv: 17, secondary: "Non dà dipendenza. Se sei dipendente dal Blue Glass perdi 1d6 di umanità.", src: SOF },
    { id: "sof-mindfire", type: "drug", name: "Mindfire", cost: 50, dur: "1 minuto (20 round)", primary: "Resist Torture/Drugs VD 15: senza Antidolorifico, se fallisci subisci 1 danno diretto ai PF alla fine di ogni tuo turno (fuori combattimento ogni 3 secondi), ma non scendi sotto 1 PF.", dv: 15, secondary: "Non dà dipendenza. Senza Antidolorifico, se avevi fallito la prova dell'effetto primario, perdi 1d6 di umanità.", src: SOF },
    { id: "sof-mortalis", type: "drug", name: "Mortalis", cost: 250, dur: "9 secondi (3 round)", primary: "Chi non è una Full Body Conversion fa Resist Torture/Drugs VD 21: se fallisce, finché dura ha tutti gli svantaggi di Mortally Wounded, ma senza Death Save. Con gli Enhanced Antibodies dura solo fino alla fine del round successivo.", dv: 13, secondary: "Non dà dipendenza. Chi non è una Full Body Conversion fa un Death Save: se fallisce, invece di morire subisce Brain Injury e Concussion senza Bonus Damage.", src: SOF },
    { id: "sof-rime", type: "drug", name: "Rime", cost: 60, dur: "24 ore", primary: "Senza Cyberspine: REF −2 (non sotto 6) e brividi lungo la schiena quando il GM te lo segnala, da interpretare.", dv: 15, secondary: "Non dà dipendenza. Senza Cyberspine perdi 1d6 di umanità.", src: SOF },
    { id: "sof-terrifier", type: "drug", name: "Terrifier", cost: 40, dur: "24 ore", primary: "Senza Speedware né Berserk Implant: Resist Torture/Drugs VD 15, o finché dura −2 a tutte le Azioni contro le persone che hai visto o con cui hai interagito nel primo minuto dopo la dose (non si somma ad altre penalità). Se intanto subisci l'effetto primario di Berserker o Prime Time, Terrifier finisce subito e non ha effetto secondario.", dv: 17, secondary: "Non dà dipendenza. Chi aveva fallito la prova dell'effetto primario lo subisce di nuovo, con la paura delle stesse persone e nessuna nuova.", src: SOF },
    { id: "sof-redlace", type: "drug", afx: [{ t: "stat", stat: "DEX", v: -2 }], hum: { x: "1d6", unless: "Red Lace" }, name: "Red Lace", cost: 110, dur: "24 ore", primary: "Se non sei dipendente dal Red Lace perdi 1d6 di umanità. Negli attacchi con Melee Weapon i 5 sui dadi del danno contano come 6 per le Critical Injury. Se sei dipendente dal Black Lace, finché dura non hai il suo −2 a REF.", dv: 17, secondary: "Dipendenza dal Red Lace: interpreta più impulsività e, quando non sei sotto effetto, DEX −2.", src: SOF },
    { id: "sof-whitelace", type: "drug", fx: [{ t: "pain", unless: "Black Lace" }], hum: { x: "1d6", back: "ok" }, name: "White Lace", cost: 20, dur: "12 ore", primary: "Perdi 1d6 di umanità, che torna se non subisci l'effetto secondario. Se non sei dipendente dal Black Lace ignori gli effetti di Seriously Wounded. Se sei dipendente da Black Lace o Red Lace, finché dura non hai i loro malus a REF e DEX.", dv: 15, secondary: "L'umanità persa non torna. Dipendenza dal Black Lace: quando non sei sotto il suo effetto, REF −2.", src: SOF },
    G("h-delaying", "Delaying Compound", 50, "Mescolato con un'Azione a una fiala di veleno o biotossina, ne ritarda l'effetto di un minuto o di un'ora. Più dosi non si sommano.", {"label": "Composto per veleni", "src": "Hornet's Pharmacy"}),
    G("h-distilling", "Distilling Compound", 100, "Mescolato con un'Azione a una fiala di veleno o biotossina, alza di 2 la VD di Resist Torture/Drugs. Più dosi non si sommano.", {"label": "Composto per veleni", "src": "Hornet's Pharmacy"}),
    G("h-osmosis", "Osmosis Compound", 50, "Mescolato con un'Azione a una fiala di veleno o biotossina, la fa passare dalla pelle: la spalmi su una superficie fino a 60 × 60 cm e colpisce il primo che la tocca. Dura un'ora, si lava con l'acqua; notarla: Perception VD 17.", {"label": "Composto per veleni", "src": "Hornet's Pharmacy"}),
    G("h-sedative", "Sedative", 0, "Farmaceutico del Medtech (Medical Tech, specialità Farmaceutica). Su un bersaglio consenziente: dorme 4 ore e la Surgery su di lui ha +2. Su uno non consenziente: Resist Torture/Drugs VD 15 o privo di sensi per un minuto, o finché non subisce danni o qualcuno lo sveglia.", {"label": "Farmaco (Medtech)", "src": "Hornet's Pharmacy"}),
    G("h-veritas", "Veritas", 0, "Farmaceutico del Medtech (Medical Tech, specialità Farmaceutica). Resist Torture/Drugs VD 17 o per 10 minuti è confuso e suggestionabile: −5 ad Acting, Concentration, Conversation, Deduction, Human Perception e Persuasion.", {"label": "Farmaco (Medtech)", "src": "Hornet's Pharmacy"}),
    G("h-suzumebachi", "Suzumebachi Assassin Drone", 5000, "Drone volante a forma d'insetto, grande come un tascabile: attacca chi corrisponde a un volto caricato finché non è freddo all'infrarosso o finisce le munizioni, poi scappa. MOVE 6, SP 7, 10 HP; disattivarlo: Electronic/Security Tech VD 17, 5 minuti. Camera con visione notturna, IR e UV, Dartgun con 8 frecce alla biotossina, Airhypo. Portata: il perimetro dell'edificio, o 50 m da un'Architettura portatile.", {"label": "Drone", "src": "Hornet's Pharmacy"}),
    G("h-airhypobayonet", "Airhypo Bayonet", 100, "Per armi a distanza non esotiche con Shoulder Arms. Invece dei danni, se colpisci in mischia inietti la dose caricata (una sola sostanza; ricaricare è un'Azione). Se manchi, la dose non si perde.", {"label": "Accessorio per armi", "attach": {"slots": 1, "sa": true, "wpn": {"cat": "lmelee", "skill": "melee", "dmg": "1d6", "rof": 2, "nodmg": true, "note": "Airhypo Bayonet: se colpisci in mischia inietti la dose caricata invece di fare danni"}}, "src": "Hornet's Pharmacy"}),
    G("h-grapplebarrel", "Grapple Gun Underbarrel", 100, "Per balestre non esotiche e armi a distanza non esotiche con Shoulder Arms: l'arma si usa anche come Grapple Gun, ma intanto non può attaccare.", {"label": "Accessorio per armi", "attach": {"slots": 1, "sa": true}, "src": "Hornet's Pharmacy"}),
    G("h-silencer", "Silencer", 100, "Per armi a distanza non esotiche e non esplosive, esclusi archi e balestre: per sentire lo sparo serve una Perception con VD decisa dal GM (arma, distanza, rumore). L'impatto si nota comunque.", {"label": "Accessorio per armi", "attach": {"slots": 1, "nobow": true}, "src": "Hornet's Pharmacy"}),
    G("r-stunbayonet", "Stun Bayonet", 100, "Per armi a distanza non esotiche con Shoulder Arms: l'arma si usa anche come Stun Baton.", {"label": "Accessorio per armi", "attach": {"slots": 1, "sa": true, "wpn": {"cat": "mmelee", "skill": "melee", "dmg": "2d6", "rof": 2, "note": "Stun Bayonet: si usa come uno Stun Baton"}}, "src": "12 Days of REDMAS"}),
    G("c-ravegrenade", "Hello Cutie Chromatic Rave Grenade", 50, "Granata (Athletics), non va nel lanciagranate. Si attacca dove cade e per 2 round fa musica e luci (anche da un Memory Chip): chi inizia il turno in un'area di 10 × 10 m fa Concentration VD 13 o ha −2 a tutto fino a fine turno. Al terzo round esplode come una Smoke Grenade piena di glitter (il chip si distrugge).", {"label": "Granata", "src": "12 Days of CutieMAS"}),
    G("r-hdshield", "High-Density Bulletproof Shield", 200, "Scudo antiproiettile da 15 HP. Non va in un Pop-up Shield.", {"label": "Scudo", "src": "12 Days of REDMAS"}),
    G("g-packshield", "SkidRow PackShield", 100, "Zaino da Businesswear che si apre in uno scudo antiproiettile da 10 HP: protegge solo impugnato, sulle spalle è un carryall. Non va in un Pop-up Shield.", {"label": "Scudo", "src": "12 Days of GEARMAS"}),
    G("c-underjack", "Húsafell Hydraulic Underjack", 1000, "Maglia con supporti idraulici: indossata dà +2 al BODY (massimo 10), senza aumentare HP né Death Save. Non si somma con altri aumenti del BODY (Grafted Muscle and Bone Lace, Linear Frame…).", {"label": "Indossabile", "src": "12 Days of CutieMAS", "bonus": [{"target": "STAT:BODY", "v": 2, "name": "Húsafell Underjack (indossata, BODY max 10)"}]}),
    G("r-cyberdudeglove", "CyberDude Smart Glove", 750, "Guanto senza dita con Subdermal Grip e 2 slot per opzioni del Cyberbraccio o dei Cyberarti (stesso costo d'installazione). Metterlo o toglierlo è un'Azione; intanto le opzioni della mano sotto, tranne quelle nelle dita, non si usano. Non si occulta.", {"label": "Indossabile", "src": "12 Days of REDMAS"}),
    G("g-xtradexglove", "Dynalar Xtra-Dex Smart Glove", 1000, "Guanto con 2 slot per opzioni del Cyberbraccio o dei Cyberarti, che conta come una Modular Finger Cyberhand per un massimo di 5 cyberdita; funziona collegato con gli Interface Plugs. Metterlo o toglierlo è un'Azione; intanto le opzioni del braccio sotto non si usano. Non si occulta.", {"label": "Indossabile", "src": "12 Days of GEARMAS"}),
    G("r-smartears", "Smart Ears", 1000, "Orecchie esterne stampate su misura con Radio Scanner/Music Player non rimovibile e 2 slot per opzioni del Cyberudito (un'ora per cambiarle). Una sola coppia alla volta.", {"label": "Indossabile", "src": "12 Days of REDMAS"}),
    G("r-cyberconductor", "Zetatech CyberConductor", 1000, "Ospita fino a 3 cyberdeck (un'ora per montarne uno). Nella NET, con una Meat Action passi da uno all'altro: tutti i programmi attivi si derezzano e subisci 3 danni diretti agli HP. I deck non condividono programmi né hardware.", {"label": "Netrunning", "src": "12 Days of REDMAS"}),
    G("g-cyberscanner", "Cyberscanner", 1000, "Bacchetta che in un minuto, a 2 m, legge il cyberware installato di chi resta fermo. Con un solo impianto Hardened, potenziato o sconosciuto dà errore.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-smartsticks", "DPI Smartsticks", 500, "Bacchette elettroniche: +1 a Play Instrument (Drums). Non si somma con altri strumenti che danno bonus.", {"label": "Attrezzo", "src": "12 Days of GEARMAS", "bonus": [{"target": "skill:instrument", "v": 1, "name": "DPI Smartsticks (Drums)"}]}),
    G("g-cybercam", "Cybercam EX-1", 1000, "Videocamera professionale da testa: le storie del Media pubblicate in diretta con l'EX-1 hanno +1 di credibilità, sommabile con le prove verificabili.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-sniffer", "Hammered Industries Green Light Go Sniffer", 100, "Con un'Azione analizza una dose di farmaco o droga: luce verde se è pura, rossa se è stata tagliata. Non dice cos'è.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-ioncuffs", "Ion Cuffs", 500, "Manette: le opzioni non Hardened di un cyberarto non Hardened ammanettato smettono di funzionare finché non le togli. Con BODY 13 o più si spezzano facilmente.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-mastertoolkit", "Master Mechanic's Tool Kit", 20000, "+4 a Basic Tech, Cybertech, Land, Sea e Air Vehicle Tech, Electronics/Security Tech e Weaponstech per gli usi da Maker. È una copertura di acciaio spesso e la sposta solo chi ha BODY 10 o più.", {"label": "Attrezzo", "src": "12 Days of GEARMAS", "fx": [{"t": "maker", "v": 4}]}),
    G("g-minimag", "MiniMag Speakers by Telectronics", 50, "Altoparlanti magnetici da 2,5 cm, collegati senza fili all'Agent entro 100 m, in vari colori.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-magviewer", "Optitech MagViewer", 500, "Binocolo fino a 800 m. Una Complementary Skill Check riuscita con il MagViewer per un colpo singolo o mirato oltre 51 m dà +1 in più. Non si somma con Sniping Scope o TeleOttica.", {"label": "Attrezzo", "src": "12 Days of GEARMAS"}),
    G("g-metrocar", "Zonda Metrocar", 1000, "Compact Groundcar da due posti: SDP 25, velocità di combattimento MOVE 10, narrativa 48 km/h. Nomad Access 1. Incompatibile con Heavy Chassis e Seating Upgrade; con l'AV Engine Upgrade vola alla stessa velocità; la velocità non si potenzia.", {"label": "Veicolo", "src": "12 Days of GEARMAS", "gcat": "veicoli"}),
    // Solo of Fortune 2045: esplosivi e oggetti
    G("sof-c9", "C9 Charge", 250, "Esplosivo: si pianta su qualsiasi superficie con un'Azione e Demolitions VD 17. Se riesce esplode per 8d6 come una granata perforante, se fallisce per 5d6. Si arma dopo 30 secondi (10 round). Va impostata per esplodere a distanza (entro 1,6 km, con un'Azione, quando è armata) o a tempo (da subito dopo l'armatura fino a una settimana). Si disinnesca con un'Azione e Demolitions contro il risultato con cui è stata piantata; se la prova fallisce o provi a spostarla, esplode.", { label: "Esplosivo", src: SOF }),
    G("sof-minic9", "Mini C9 Charge", 60, "Come la C9 Charge ma più piccola: con Demolitions VD 17 esplode per 6d6 come una granata perforante, se la prova fallisce per 4d6. Si arma dopo 30 secondi; a distanza o a tempo; si disinnesca allo stesso modo. Per la Stickybomb Launcher ci sono le munizioni «Mini C9 (Stickybomb)».", { label: "Esplosivo", src: SOF }),
    G("sof-killswitch", "C9 Kill Switch", 100, "Si installa piantando una C9 Charge, se hai accesso autorizzato, su un veicolo con Security Upgrade, un'ACPA o un Linear Frame esterno con Authorization Handshake Port, un'arma con Collegamento Smartgun o un cyberdeck con DNA Lock: la carica esplode quando un utente non autorizzato prova ad accedere. Se la C9 è stata piantata bene (VD 17) il dispositivo è distrutto senza rimedio. Da vicino si nota facilmente, ma si può nascondere con Conceal/Reveal Object. Si disinnesca disinnescando la C9.", { label: "Esplosivo", src: SOF }),
    G("sof-thermaldecoy", "Thermal Decoy", 100, "Si piazza con un'Azione e si gonfia subito: per le Smart e Tech Weapon è una persona, e può sembrarlo a chi guarda con Mirino a Infrarossi o con cyberware e visori Low Light/Infrared/UV. In combattimento entra nell'iniziativa e nel suo turno «aspetta» o «aiuta un compagno» (senza dare bonus). Nel turno di chi deve ingannare, il GM tira in segreto Perception VD 17 (−2 per chi vede solo con Low Light/Infrared o Radar/Sonar). Se subisce danni è distrutta; se tutti la smascherano esce dall'iniziativa.", { label: "Attrezzo", src: SOF }),
    G("sof-multihypo", "Multihypo", 500, "Con un'Azione inietta a un bersaglio una dose di ogni farmaco caricato. Troppo ingombrante per un bersaglio cosciente che non vuole. Quattro serbatoi da quattro dosi di quattro farmaci diversi (16 dosi), caricati con un'Azione; la stessa sostanza non si inietta due volte insieme, anche se è in due serbatoi.", { label: "Attrezzo medico", src: SOF }),
    G("sof-handshake", "Authorization Handshake Port", 100, "Presa alternativa per i Connettori d'Interfaccia su un'ACPA o un Linear Frame esterno che li richiede: una volta installata, lo pilota solo chi ha le credenziali di accesso caricate nei Connettori. Si aggira per 24 ore con Electronics/Security Tech VD 17; con VD 24 la disattivi per sempre.", { label: "Accessorio", src: SOF }),
    { id: "d-poor", type: "deck", name: "Cyberdeck (Bassa Qualità)", slots: 5, cost: 100, special: "5 slot per programmi o hardware · Servono Connettori d'Interfaccia e Collegamento Neurale", desc: "Piattaforma modulare economica per il Netrunning." },
    { id: "d-standard", type: "deck", name: "Cyberdeck (Qualità Standard)", slots: 7, cost: 500, special: "7 slot per programmi o hardware · Servono Connettori d'Interfaccia e Collegamento Neurale", desc: "Piattaforma modulare per il Netrunning." },
    { id: "d-excellent", type: "deck", name: "Cyberdeck (Alta Qualità)", slots: 9, cost: 1000, special: "9 slot per programmi o hardware · Servono Connettori d'Interfaccia e Collegamento Neurale", desc: "Piattaforma modulare di alto livello per il Netrunning." },
    { id: "d-kiramaadv", type: "deck", name: "Kirama Advanced Deck", slots: 5, cost: 500, special: "5 slot per programmi o hardware · Ogni Jack Out non sicuro conta come sicuro", desc: "Il top di Kirama: per andare oltre serve un deck su misura o un'altra marca.", src: "Midnight with the Upload" },
    { id: "d-kiramaentry", type: "deck", name: "Kirama Entry Deck", slots: 5, cost: 100, special: "5 slot solo per programmi · Al massimo un Attacker, un Defender, un Booster e un Black ICE · Ogni Jack Out non sicuro conta come sicuro", desc: "La scelta sicura con pochi soldi, o la trappola da cui molti principianti non escono più.", src: "Midnight with the Upload" },
    { id: "d-kiramatrain", type: "deck", name: "Kirama Training Deck", slots: 5, cost: 20, special: "5 slot solo per programmi · Per collegarti e restare collegato devi stare entro 2 m dall'Access Point · Il danno diretto al cervello raddoppia", desc: "Il primo cyberdeck di ogni Netrunner, e per molti anche l'ultimo.", src: "Midnight with the Upload" },
    { id: "d-mtassault", type: "deck", name: "Microtech Assault", slots: 9, cost: 500, special: "4 slot solo per programmi (solo Black ICE) + 5 slot solo per hardware", desc: "Se accetti i suoi limiti è un paradiso, non una prigione.", src: "Midnight with the Upload" },
    { id: "d-mtscout", type: "deck", name: "Microtech Scout", slots: 5, cost: 500, special: "5 slot per programmi o hardware · Appena fai Jack In usi Pathfinder una volta senza NET Action", desc: "Molto usato come deck di scorta.", src: "Midnight with the Upload" },
    { id: "d-mtwarrior", type: "deck", name: "Microtech Warrior", slots: 7, cost: 1000, special: "7 slot solo per programmi · Appena fai Jack In attivi un programma Armor senza NET Action", desc: "Iperaggressivo: dritto all'uccisione e poi fuori.", src: "Midnight with the Upload" },
    { id: "d-hummingbird", type: "deck", name: "Raven Microcyb Hummingbird", slots: 2, cost: 1000, special: "2 slot solo per hardware · Una NET Action in più ogni turno", desc: "Per chi vuole contare solo sulle proprie capacità.", src: "Midnight with the Upload" },
    { id: "d-kestrel", type: "deck", name: "Raven Microcyb Kestrel 2", slots: 7, cost: 1000, special: "7 slot solo per programmi · Appena fai Jack In attivi fino a 2 Speedy Gonzalvez senza NET Action", desc: "Uno dei più venduti di Raven: ai Netrunner piace andare veloci.", src: "Midnight with the Upload" },
    { id: "d-phoenix", type: "deck", name: "Raven Microcyb Phoenix", slots: 6, cost: 1000, special: "6 slot per programmi o hardware · Con un Jack Out sicuro i programmi distrutti durante la Netrun tornano funzionanti", desc: "Costa come un deck su misura, ma risparmi sui Black ICE distrutti.", src: "Midnight with the Upload" },
    { id: "d-kerberos", type: "deck", name: "SGI Technologies Kerberos", slots: 11, cost: 1000, special: "6 slot solo per programmi (solo Black ICE Cerbero/Hellhound) + 5 slot solo per hardware", desc: "Potenza pura: trascina i nemici all'inferno.", src: "Midnight with the Upload" },
    { id: "d-verdant", type: "deck", name: "SGI Technologies Verdant Knight", slots: 9, cost: 500, special: "9 slot solo per programmi, e solo Sword e Shield", desc: "Semplice, contro le Architetture piene di Black ICE anti-programma.", src: "Midnight with the Upload" },
    { id: "d-warlock", type: "deck", name: "SGI Technologies Warlock's Book", slots: 9, cost: 500, special: "9 slot per programmi o hardware · Niente Attacker né Black ICE", desc: "Se devi solo scivolare tra le Architetture, non serve altro.", src: "Midnight with the Upload" },
    { id: "d-kaliya", type: "deck", name: "Zetatech Kaliya", slots: 9, cost: 500, special: "3 slot solo per Flak + 6 slot per programmi o hardware · Nessun Defender tranne Flak, nessun Black ICE tranne Asp", desc: "Economico, a forma di serpente segmentato.", src: "Midnight with the Upload" },
    { id: "d-micromate", type: "deck", name: "Zetatech MicroMate", slots: 9, cost: 500, special: "9 slot per programmi o hardware · Niente Defender · Il danno diretto al cervello raddoppia", desc: "Portatile: si dice che per farlo così piccolo abbiano tolto delle sicurezze.", src: "Midnight with the Upload" },
    { id: "d-parraline", type: "deck", name: "Zetatech Parraline 6000", slots: 9, cost: 500, special: "3 slot solo per programmi + 6 slot solo per hardware", desc: "Il deck di punta di Zetatech, per chi è fissato con l'hardware.", src: "Midnight with the Upload" },
  ];

  let HB = [];
  const setHomebrew = rec => { HB = ((rec && rec.items) || []).map(x => ({ ...x, custom: true })); };
  const all = () => { const ids = new Set(HB.map(x => x.id)); return [...BASE.filter(x => !ids.has(x.id)), ...HB]; };
  const byId = id => all().find(x => x.id === id) || null;

  // statistiche complete di un'arma (quelle mancanti dalla categoria)
  const weaponStats = it => {
    const T = (window.CPR && CPR.weaponType(it.cat)) || {};
    return { skill: it.skill || T.skill || "handgun", dmg: it.dmg || T.dmg || "", rof: it.rof || T.rof || 1, mag: it.mag ?? T.mag ?? "", auto: it.auto ?? T.auto ?? 0, hands: it.hands || 1 };
  };
  const qualityLabel = q => (QUALITY.find(x => x[0] === q) || [, ""])[1];
  // l'arma come va nella scheda (tab Combattimento)
  const toSheetWeapon = it => {
    const s = weaponStats(it), T = (window.CPR && CPR.weaponType(it.cat)) || {};
    const note = [it.quality && it.quality !== "standard" ? qualityLabel(it.quality) : "", it.exotic ? "Exotic" : "", it.special].filter(Boolean).join(" · ");
    // accessori già montati (att) e slot: quelli occupati più quelli liberi
    const att = (it.att || []).map(id => byId(id)).filter(Boolean);
    const slots = it.att || it.slotsFree != null ? { slots: att.reduce((t, a) => t + num((a.attach || {}).slots ?? 1), 0) + num(it.slotsFree) } : {};
    // autoFromAtt: l'autofire viene dall'accessorio montato (smontandolo sparisce), nella scheda non va scritto nell'arma
    return { cat: it.cat || "", name: it.name, skill: s.skill, dmg: s.dmg, rof: s.rof, mag: s.mag === "" ? "" : String(s.mag), ...(it.auto != null && it.auto !== T.auto && !it.autoFromAtt ? { auto: it.auto } : {}),
      ...(att.length ? { attach: att.map(a => ({ name: a.name, ref: a.id })) } : {}), ...slots,
      ...(it.nodmg ? { nodmg: true } : {}), ...(it.noAmmo ? { noAmmo: true } : {}), ...(it.noCrit ? { noCrit: true } : {}),
      ...(num(it.charges) ? { charges: num(it.charges), batteryCost: num(it.batteryCost) } : {}), ...(it.specials ? { specials: JSON.parse(JSON.stringify(it.specials)) } : {}),
      ...(it.autoOnly ? { autoOnly: true } : {}), ...(it.noAim ? { noAim: true } : {}), ...(num(it.suppShots) ? { suppShots: num(it.suppShots) } : {}),
      ...(it.quality && it.quality !== "standard" ? { quality: it.quality } : {}), ...(it.afDmg ? { afDmg: it.afDmg } : {}), ...(num(it.afShots) && !it.autoFromAtt ? { afShots: num(it.afShots) } : {}), ...(it.range ? { range: it.range } : {}), ...(it.autoRange && !it.autoFromAtt ? { autoRange: it.autoRange } : {}), note, market: it.id };
  };

  // ---------- formato a blocchi ----------
  // ## Nome            (anche «▶ Nome»)
  // Tipo: Arma | Armatura | Equipaggiamento | Cyberware
  // Chiave: valore     (una per riga; le righe senza chiave continuano il campo precedente)
  const KEYS = {
    type: ["tipo", "type"], cat: ["categoria", "category", "classe"], group: ["gruppo", "group"], skill: ["abilita", "skill", "weapon skill"],
    dmg: ["danno", "damage", "single shot damage"], mag: ["caricatore", "magazine", "standard magazine", "mag"], rof: ["rof", "rate of fire", "cadenza"],
    hands: ["mani", "hands", "hands required"], conceal: ["occultabile", "concealable", "can be concealed", "nascondibile"],
    cost: ["costo", "cost", "prezzo", "price"], quality: ["qualita", "quality"], auto: ["autofire"],
    special: ["speciale", "special", "special features", "alt. fire modes & special features", "funzioni speciali"],
    desc: ["descrizione", "description", "desc"], sp: ["sp", "stopping power"], pen: ["malus", "penalty", "penalita"],
    inst: ["installazione", "install", "installation"], pu: ["pu", "humanity loss", "perdita di umanita", "hl"],
    slots: ["slot", "slots"], req: ["richiede", "requires", "requisiti"], src: ["fonte", "source"], qty: ["quantita", "qty"],
    dur: ["durata", "duration", "lasts"], primary: ["effetto primario", "primary effect", "primario"], secondary: ["effetto secondario", "secondary effect", "secondario"],
    dv: ["vd", "dv", "secondary effect dv"], rules: ["regole", "regole del deck"],
  };
  const KEY_OF = {}; Object.entries(KEYS).forEach(([k, l]) => l.forEach(a => { KEY_OF[a] = k; }));
  const TYPE_OF = { arma: "weapon", armi: "weapon", weapon: "weapon", armatura: "armor", armor: "armor", armour: "armor",
    equipaggiamento: "gear", equip: "gear", gear: "gear", oggetto: "gear", item: "gear", cyberware: "cyber", cyber: "cyber", impianto: "cyber",
    droga: "drug", drug: "drug", "street drug": "drug", "droga da strada": "drug", cyberdeck: "deck", deck: "deck" };
  const yes = v => /^(si|sì|yes|y|true|1|x)$/i.test(String(v).trim());
  const findCat = v => {
    const n = norm(v).replace(/\(.*?\)/g, "").trim(); if (!n || !window.CPR) return "";
    const T = CPR.WEAPON_TYPES.find(t => t.id === n || norm(t.label) === n) || CPR.WEAPON_TYPES.find(t => n.includes(norm(t.label)));
    return T ? T.id : CPR.guessWeapon(n, "");
  };
  const findSkill = v => { const n = norm(v); if (!n || !window.CPR) return ""; const k = CPR.SKILLS.find(s => s.id === n || norm(s.label) === n || norm(s.label).replace(/[^a-z]/g, "") === n.replace(/[^a-z]/g, "")); return k ? k.id : ""; };
  const GROUP_ALIAS = { cyberoptics: "optics", cyberocchio: "optics", ottiche: "optics", cyberaudio: "audio", internal: "internal", interni: "internal", "impianti interni": "internal",
    external: "external", esterni: "external", "impianti esterni": "external", cyberarm: "arm", cyberbraccio: "arm", cyberleg: "leg", cybergamba: "leg", cyberlimbs: "limbcover", coperture: "limbcover" };
  const findGroup = v => {
    const n = norm(v); if (!n || !window.CW) return "";
    const g = CW.GROUPS.find(x => x.id === n || norm(x.label) === n) || CW.GROUPS.find(x => norm(x.label).startsWith(n) || n.startsWith(norm(x.label).split(" ")[0]));
    return g ? g.id : (GROUP_ALIAS[n] || "");
  };
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

  function parse(text) {
    const blocks = [], lines = String(text || "").replace(/\r/g, "").split("\n");
    let cur = null, last = null;
    lines.forEach((raw, i) => {
      const line = raw.trim();
      const head = line.match(/^(?:#{1,3}|▶|►|>)\s*(.+)$/);
      if (head) { cur = { name: head[1].trim(), f: {}, line: i + 1 }; blocks.push(cur); last = null; return; }
      if (!cur || !line) { if (!line) last = last === "desc" ? "desc" : null; return; }
      const m = line.match(/^([A-Za-zÀ-ÿ.&' ]{2,40}):\s*(.*)$/);
      const k = m && KEY_OF[norm(m[1])];
      if (k) { cur.f[k] = m[2].trim(); last = k; return; }
      // riga senza chiave: continua il campo precedente (o la descrizione)
      const into = last && ["desc", "special"].includes(last) ? last : "desc";
      cur.f[into] = [cur.f[into], line].filter(Boolean).join(" "); last = into;
    });
    const items = [], errors = [];
    blocks.forEach(b => {
      const f = b.f, err = msg => errors.push(`${b.name} (riga ${b.line}): ${msg}`);
      const type = TYPE_OF[norm(f.type)] || (f.sp ? "armor" : f.primary ? "drug" : f.pu || f.group ? "cyber" : f.dmg || f.cat ? "weapon" : "");
      if (!type) return err("manca «Tipo:» (Arma, Armatura, Equipaggiamento o Cyberware)");
      const cost = num(f.cost); if (!f.cost) err("manca «Costo:», messo a 0");
      const base = { name: b.name, cost, desc: f.desc || "", ...(f.src ? { src: f.src } : {}) };
      if (type === "weapon") {
        const qWords = norm(f.quality);
        const cat = findCat(f.cat || b.name); if (!cat) return err(`categoria dell'arma non riconosciuta («${f.cat || ""}»): usa ad es. Heavy Pistol, SMG, Assault Rifle, Medium Melee Weapon`);
        const dmg = (f.dmg || "").replace(/\s+/g, "");
        if (dmg && !/^n\/?a$/i.test(dmg) && window.CPR && !CPR.parse(dmg)) return err(`danno non valido («${f.dmg}»)`);
        const autoM = (f.auto || f.special || "").match(/autofire\s*\(?\s*(\d+)/i) || (f.auto ? [0, f.auto] : null);
        items.push({ ...base, type, id: "mk-" + slug(b.name), cat, ...(findSkill(f.skill) ? { skill: findSkill(f.skill) } : {}),
          ...(dmg && !/^n\/?a$/i.test(dmg) ? { dmg } : {}), ...(num(f.mag) ? { mag: num(f.mag) } : {}), ...(num(f.rof) ? { rof: num(f.rof) } : {}),
          ...(num(f.hands) ? { hands: num(f.hands) } : {}), ...(f.conceal ? { conceal: yes(f.conceal) } : {}),
          ...(autoM && num(autoM[1]) ? { auto: num(autoM[1]) } : {}),
          ...(/poor/.test(qWords) ? { quality: "poor" } : /excellent|eccellente|high/.test(qWords) ? { quality: "excellent" } : {}),
          ...(/exotic|esotic/.test(qWords) || /exotic/i.test(f.cat || "") ? { exotic: true } : {}), ...(f.special ? { special: f.special } : {}) });
      } else if (type === "armor") {
        if (!num(f.sp)) return err("manca «SP:»");
        items.push({ ...base, type, id: "mk-" + slug(b.name), sp: num(f.sp), pen: -Math.abs(num(f.pen)) });
      } else if (type === "drug") {
        items.push({ ...base, type, id: "mk-" + slug(b.name), dur: f.dur || "", primary: f.primary || f.desc || "", dv: num(f.dv) || 15, secondary: f.secondary || "" });
      } else if (type === "deck") {
        if (!num(f.slots)) return err("manca «Slot:»");
        items.push({ ...base, type, id: "mk-" + slug(b.name), slots: num(f.slots), special: f.rules || f.special || "" });
      } else if (type === "gear") {
        items.push({ ...base, type, id: "mk-" + slug(b.name), gcat: /veicol|vehicle/.test(norm(f.cat)) ? "veicoli" : /vestit|cloth|fashion|abbigliam/.test(norm(f.cat)) ? "vestiti" : "equip", ...(f.cat ? { label: f.cat } : {}) });
      } else {
        const g = findGroup(f.group || f.cat); if (!g) return err(`gruppo del cyberware non riconosciuto («${f.group || f.cat || ""}»): usa ad es. Neuralware, Cyberottiche, Impianti Interni`);
        const pu = String(f.pu || "");
        const dice = (pu.match(/\d+d\d+(?:\/2)?/i) || [""])[0], avg = pu.match(/\((\d+)\)/) ? num(pu.match(/\((\d+)\)/)[1]) : dice ? 0 : num(pu);
        const avgOf = d => { const m = d.match(/(\d+)d(\d+)/); if (!m) return 0; const a = +m[1] * (+m[2] + 1) / 2; return Math.ceil(/\/2$/.test(d) ? a / 2 : a); };
        items.push({ ...base, type, id: "cw-" + slug(b.name), g, inst: f.inst || "Clinica", cat: priceCat(cost), pu: avg || avgOf(dice), dice: dice || "N/A",
          slots: f.slots === "" || f.slots == null ? 1 : num(f.slots), req: f.req || "", fx: [] });
      }
    });
    return { items, errors, blocks: blocks.length };
  }

  // la voce di nuovo nel formato a blocchi (per modificarla)
  function toText(it) {
    const L = [`## ${it.name}`];
    const add = (k, v) => { if (v !== "" && v != null && v !== false) L.push(`${k}: ${v}`); };
    if (it.type === "weapon") {
      const T = (window.CPR && CPR.weaponType(it.cat)) || {};
      add("Tipo", "Arma"); add("Categoria", T.label || it.cat); add("Abilità", it.skill && window.CPR ? (CPR.skill(it.skill) || {}).label : "");
      add("Danno", it.dmg); add("Caricatore", it.mag); add("ROF", it.rof); add("Mani", it.hands); add("Occultabile", it.conceal ? "sì" : it.conceal === false ? "no" : "");
      add("Autofire", it.auto); add("Qualità", [it.exotic ? "Exotic" : "", it.quality ? qualityLabel(it.quality) : ""].filter(Boolean).join(", ")); add("Speciale", it.special);
    } else if (it.type === "armor") { add("Tipo", "Armatura"); add("SP", it.sp); add("Malus", it.pen ? Math.abs(it.pen) : ""); }
    else if (it.type === "gear") { add("Tipo", "Equipaggiamento"); add("Categoria", it.label || (it.gcat === "veicoli" ? "Veicolo" : "")); }
    else if (it.type === "drug") { add("Tipo", "Droga"); add("Durata", it.dur); add("Effetto primario", it.primary); add("VD", it.dv); add("Effetto secondario", it.secondary); }
    else if (it.type === "deck") { add("Tipo", "Cyberdeck"); add("Slot", it.slots); add("Regole", it.special); }
    else {
      add("Tipo", "Cyberware"); add("Gruppo", window.CW ? (CW.GROUPS.find(g => g.id === it.g) || {}).label : it.g); add("Installazione", it.inst);
      add("PU", it.dice && it.dice !== "N/A" ? `${it.dice} (${it.pu})` : it.pu); add("Slot", it.slots); add("Richiede", it.req);
    }
    add("Costo", it.cost); add("Fonte", it.src); add("Descrizione", it.desc);
    return L.join("\n");
  }
  const TEMPLATE = `## Magnum Opus Hellbringer
Tipo: Arma
Categoria: Very Heavy Pistol
Abilità: Handgun
Danno: 5d6
Caricatore: 3
ROF: 1
Mani: 1
Occultabile: no
Qualità: Exotic
Costo: 1000
Speciale: Si inceppa dopo ogni colpo se BODY < 10 (un'Azione per sbloccarla)
Descrizione: Revolver enorme in titanio, tre colpi e niente elettronica.

## Giubbotto rinforzato
Tipo: Armatura
SP: 12
Malus: 2
Costo: 500
Descrizione: Giacca con piastre in ceramica.

## Kit da scasso
Tipo: Equipaggiamento
Costo: 100
Descrizione: Grimaldelli elettronici e meccanici.

## Occhio da cecchino
Tipo: Cyberware
Gruppo: Cyberottiche
Installazione: Clinica
PU: 1d6 (3)
Slot: 1
Richiede: Cyberocchio
Costo: 500
Descrizione: +1 ai tiri oltre i 50 m.`;

  return { PRICES, priceCat, TYPES, QUALITY, qualityLabel, BASE, all, byId, setHomebrew, weaponStats, toSheetWeapon, parse, toText, TEMPLATE, norm };
})();
