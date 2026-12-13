/**
 * Données initiales extraites du classeur Excel « REGISTRE DE SUIVI DES APPELS D'OFFRES 2026 »
 * de SB-S GROUP (Janvier à Décembre 2026) pour amorcer immédiatement le planning du lundi.
 */
export const SEED_OFFRES_REGISTRE_2026 = [
  // JANVIER 2026
  { id: 'REG-2026-01-01', year: 2026, month_index: 1, row_number: 1, intitule: "PROJET DE CONSTRUCTION D'UN LOCAL DE STOCKAGE BOUTEILLES", client_pays: 'BOTO SA', date_depot: '05/01/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-02', year: 2026, month_index: 1, row_number: 2, intitule: 'Menuiseries villa BOIRO', client_pays: 'BOIRO', date_depot: '', offre_envoyee: 'EN COURS', offre_retenue: '' },
  { id: 'REG-2026-01-03', year: 2026, month_index: 1, row_number: 3, intitule: 'F/P EQUIPEMENTS ELECTRIQUES POUR BUREAU BOYA ET CAMP DIAMBA SUD', client_pays: 'BOYA', date_depot: '12/01/2026', offre_envoyee: 'NON ENVOYER', offre_retenue: 'Bloquée par la non inscription sur le site' },
  { id: 'REG-2026-01-04', year: 2026, month_index: 1, row_number: 4, intitule: 'Conteneur à aménager en magasin pour gare Tivaouane', client_pays: 'GCO', date_depot: '13/01/2026', offre_envoyee: 'EN COURS', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-05', year: 2026, month_index: 1, row_number: 5, intitule: "PROJET DE CONSTRUCTION D'UNE VILLA RDC+2 + TERRASSE ACCESSIBLE", client_pays: 'Adama NDIAYE', date_depot: '', observations: 'Problème au niveau des plans', offre_envoyee: 'EN COURS', offre_retenue: '' },
  { id: 'REG-2026-01-06', year: 2026, month_index: 1, row_number: 6, intitule: 'F&P ACHAT PLAQUES FAUX PLAFOND / AFM', client_pays: 'IPD', date_depot: '14/01/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-01-07', year: 2026, month_index: 1, row_number: 7, intitule: 'EXECUTION REPRISE FONDATION BATIMENT VACCIN / SMTI', client_pays: 'IPD', date_depot: '23/01/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-08', year: 2026, month_index: 1, row_number: 8, intitule: 'FOURNITURE DE CLÔTURES POUR LE PÉRIMÈTRE DU SITE MINIER DE BOYA', client_pays: 'BOYA', date_depot: '24/01/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-09', year: 2026, month_index: 1, row_number: 9, intitule: "CONSTRUCTION D'UNE UNITE DE TRANSFORMATION POUR LES FEMMES DE DAROU KHOUDOUSS", client_pays: 'ICS', date_depot: '25/01/2026', offre_envoyee: 'NON ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-10', year: 2026, month_index: 1, row_number: 10, intitule: "CONSTRUCTION D'UNE UNITE DE TRANSFORMATION POUR LES FEMMES DE PIRE", client_pays: 'ICS', date_depot: '25/01/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-01-14', year: 2026, month_index: 1, row_number: 14, intitule: '2026-CP002-MTN-AO - Travaux de GC pour Shining 2026 : Réfection de 20 stations-service SHELL', client_pays: 'VIVO ENERGY SENEGAL', date_depot: '04/02/2026 à 17H', observations: 'Visite obligatoire à programmer - M. Niang', offre_envoyee: 'NON ENVOYER', offre_retenue: 'RED AU GREENBANDING' },
  { id: 'REG-2026-01-20', year: 2026, month_index: 1, row_number: 20, intitule: "Travaux d'Amélioration de l'Assainissement de Rufisque Ouest (Sortie 9 sens 2 et section PR 24+450 à PR 26+250)", client_pays: 'SECCA SA', date_depot: '13/02/2026', observations: 'Visite 03/02/2026 - M. Niang', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },

  // FEVRIER 2026
  { id: 'REG-2026-02-09', year: 2026, month_index: 2, row_number: 9, intitule: "Travaux d'Amélioration de l'Assainissement de Rufisque Ouest (Sortie 9 sens 2 et section PR 24+450 à PR 26+250)", client_pays: 'SECCA SA', date_depot: '13/02/2026', observations: 'Visite 03/02/2026 - M. Niang', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-02-11', year: 2026, month_index: 2, row_number: 11, intitule: 'REFECTION DES BASES DE VIE', client_pays: 'SGS', date_depot: '', observations: 'Visites faites', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-02-12', year: 2026, month_index: 2, row_number: 12, intitule: 'CLOTURE TERRAIN A TUJERENG, GAMBIE', client_pays: 'KANTE GROUP', date_depot: '20/02/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-02-15', year: 2026, month_index: 2, row_number: 15, intitule: "REALISATION D'UNE STRUCTURE DE 9m DE HAUTEUR POUVANT SUPPORTER 250KG", client_pays: 'GCO', date_depot: '05/03/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-02-16', year: 2026, month_index: 2, row_number: 16, intitule: 'DEMANDE DE COTATION WASH CARS', client_pays: 'GCO', date_depot: '05/03/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },

  // MARS 2026
  { id: 'REG-2026-03-07', year: 2026, month_index: 3, row_number: 7, intitule: "Travaux d'Amélioration de l'Assainissement de Rufisque Ouest (Sortie 9 sens 2)", client_pays: 'SECCA SA', date_depot: '11/03/2026', observations: 'Révision', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-03-09', year: 2026, month_index: 3, row_number: 9, intitule: "PROJET DE CONSTRUCTION D'UN HANGAR 20x30m AU LAYDOWN", client_pays: 'BOTO SA', date_depot: '27/03/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-03-11', year: 2026, month_index: 3, row_number: 11, intitule: 'PROJET DE CONSTRUCTION DE LA MOSQUÉE GENDARMERIE SARAYA', client_pays: 'BOTO SA', date_depot: '02/04/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-03-15', year: 2026, month_index: 3, row_number: 15, intitule: 'PROJET DE REHABILITATION DES BUREAUX DU DEPOT BAD VIVO', client_pays: 'SERMA', date_depot: '13/04/2026', observations: 'Attente des plans pour finalisation', offre_envoyee: 'EN COURS', offre_retenue: 'RED AU GREENBANDING' },
  { id: 'REG-2026-03-16', year: 2026, month_index: 3, row_number: 16, intitule: "TRAVAUX DE GENIE CIVIL POUR LE PROJET D'ARGILE ACTIVEE", client_pays: 'SOCOCIM SA', date_depot: '16/04/2026', observations: 'Visite', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },

  // AVRIL 2026
  { id: 'REG-2026-04-10', year: 2026, month_index: 4, row_number: 10, intitule: 'PROJET DE RECONSTRUCTION DU POSTE DE SANTE DE DIAMAGUENE (TAIF)', client_pays: 'SECCA SA', date_depot: '04/05/2026', observations: 'Visite effectuée', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-04-14', year: 2026, month_index: 4, row_number: 14, intitule: "PROJET DE CONSTRUCTION D'UN HANGAR DE 1200 m² A KEUR MOUSSA", client_pays: 'BATICHIMIE', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-04-16', year: 2026, month_index: 4, row_number: 16, intitule: 'PROJET DE CONSTRUCTION R+2 AUX MAMELLES', client_pays: 'HAMID FAYE', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },

  // MAI 2026
  { id: 'REG-2026-05-09', year: 2026, month_index: 5, row_number: 9, intitule: 'PROJET DE CONSTRUCTION R+2 AUX MAMELLES', client_pays: 'HAMID FAYE', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-05-14', year: 2026, month_index: 5, row_number: 14, intitule: 'AOR SO N°05062026 // DF N°8927 // CONFECTION ET INSTALLATION CUISINE EN ALUMINIUM', client_pays: 'SECCA SA', date_depot: '16/06/2026 à 8H', observations: 'Visite 09/06', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-05-16', year: 2026, month_index: 5, row_number: 16, intitule: 'MODERNISATION DES AIRES DE REPOS DE TOGLOU 2026', client_pays: 'SECCA SA', date_depot: '23/06/2026 à 8H', observations: 'Visite 10/06', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },

  // JUIN 2026
  { id: 'REG-2026-06-06', year: 2026, month_index: 6, row_number: 6, intitule: 'PROJET DE RECONSTRUCTION DU POSTE DE SANTE DE DIAMAGUENE (TAIF)', client_pays: 'SECCA SA', date_depot: '04/05/2026', observations: 'Révision et FT', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },

  // JUILLET 2026
  { id: 'REG-2026-07-08', year: 2026, month_index: 7, row_number: 8, intitule: 'AOI AGROPOLE SUD : TRAVAUX DE CONSTRUCTION DE 4 HANGARS INDUSTRIELS DE ADEANE (ZIGUINCHOR)', client_pays: 'AGROPOLE SUD', date_depot: '01/09/2026 à 11h', observations: 'Attente achat DAO', offre_envoyee: 'EN COURS', offre_retenue: '' },
  { id: 'REG-2026-07-12', year: 2026, month_index: 7, row_number: 12, intitule: 'Demande de cotation ETIS, BOTO (Souleymane NDOYE)', client_pays: 'ETIS', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },

  // AOUT 2026
  { id: 'REG-2026-08-02', year: 2026, month_index: 8, row_number: 2, intitule: 'N°T_KMOUSSA_006/2026 : CONSTRUCTION DE GRADINS ET AMENAGEMENT DU STADE MUNICIPAL DE KEUR MOUSSA', client_pays: 'PRESS HIGH TECH', date_depot: '17/08/2026 à 11h', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-08-03', year: 2026, month_index: 8, row_number: 3, intitule: 'Demande de cotation ETIS, BOTO (Souleymane NDOYE)', client_pays: 'ETIS', date_depot: '17/08/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE ; BUDGET 2027' },

  // SEPTEMBRE 2026
  { id: 'REG-2026-09-02', year: 2026, month_index: 9, row_number: 2, intitule: 'TRAVAUX DE REALISATION DU MASSIF COMBINE POUR RESERVOIRS & POMPES', client_pays: 'GIE COMET', date_depot: '15/09/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },
  { id: 'REG-2026-09-04', year: 2026, month_index: 9, row_number: 4, intitule: 'DRP - CONSTRUCTION D’UNE MOSQUÉE DE 80 M² AVEC BLOC SANITAIRE ET PETIT MINARET', client_pays: 'Qatar Charity – Bureau Sénégal', date_depot: '22/09/2026', offre_envoyee: 'ENVOYER', offre_retenue: 'Non retenue' },

  // OCTOBRE 2026
  { id: 'REG-2026-10-01', year: 2026, month_index: 10, row_number: 1, intitule: "Réparation fuite sur un tuyau d'eau incendie - SEDES Port de SENDOU", client_pays: 'POLYTECH ENTREPRISE', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE' },
  { id: 'REG-2026-10-02', year: 2026, month_index: 10, row_number: 2, intitule: 'Travaux de construction du hall de palettisation CIMAF', client_pays: 'POLYTECH ENTREPRISE', date_depot: '05/10/2026', observations: 'Gros et second œuvre ; charpente et conception Polytech', offre_envoyee: 'ENVOYER', offre_retenue: 'RETENUE ; BUDGET 2027' },

  // NOVEMBRE 2026
  { id: 'REG-2026-11-01', year: 2026, month_index: 11, row_number: 1, intitule: 'Travaux de construction du hall de palettisation CIMAF', client_pays: 'POLYTECH ENTREPRISE', date_depot: '05/11/2026', observations: 'Gros et second œuvre ; charpente et conception Polytech', offre_envoyee: 'ENVOYER', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-11-02', year: 2026, month_index: 11, row_number: 2, intitule: "CONSTRUCTION D'UNE CLÔTURE POUR L'EXTENSION DU MAGASIN", client_pays: 'ETIS', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-11-05', year: 2026, month_index: 11, row_number: 5, intitule: 'PROJET DE CONSTRUCTION RESIDENCE NIANG SIS A THIES', client_pays: 'BATARCHI', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: "Susceptible d'être retenue", monday_priority: true },

  // DECEMBRE 2026 (Actifs pour revue du lundi)
  { id: 'REG-2026-12-04', year: 2026, month_index: 12, row_number: 4, intitule: 'CONSTRUCTION DU POINT DE PASSAGE FRONTALIER MARITIME (PPF) TYPE B POUR LA DIRECTION DE LA POLICE AUX FRONTIERES (03 LOTS)', client_pays: 'CIVIPOL', date_depot: '04/12/2026', observations: 'Visite et réunion faites', offre_envoyee: 'NON ENVOYER', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-12-05', year: 2026, month_index: 12, row_number: 5, intitule: 'PROJET DE CONSTRUCTION RESIDENCE NIANG SIS A THIES', client_pays: 'BATARCHI', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: "Susceptible d'être retenue", monday_priority: true },
  { id: 'REG-2026-12-06', year: 2026, month_index: 12, row_number: 6, intitule: 'PROJET DE CONSTRUCTION RESIDENCE Dr DIOUF R+3', client_pays: 'BATARCHI', date_depot: '', offre_envoyee: 'EN COURS', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-12-07', year: 2026, month_index: 12, row_number: 7, intitule: 'HALL DE STOCKAGE DES BRIQUES & SACS DE LA CIMENTERIE CIMAF SENEGAL', client_pays: 'VINCI ENERGIES SENEGAL', date_depot: '', offre_envoyee: 'ENVOYER', offre_retenue: "Susceptible d'être retenue", monday_priority: true },
  { id: 'REG-2026-12-08', year: 2026, month_index: 12, row_number: 8, intitule: 'RENOVATION VILLA R+1 à MBAO', client_pays: 'TONTON KADER', date_depot: '', offre_envoyee: 'EN COURS', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-12-09', year: 2026, month_index: 12, row_number: 9, intitule: 'Dallage Ruelles', client_pays: 'Mme GUEYE', date_depot: '', offre_envoyee: 'EN COURS', offre_retenue: 'En attente', monday_priority: true },
  { id: 'REG-2026-12-10', year: 2026, month_index: 12, row_number: 10, intitule: "PROJET DE CONSTRUCTION D'UNE USINE DE FABRICATION DE POTEAUX ELECTRIQUES EN ACIER GALVANISE", client_pays: 'ARC STRUCTURE', date_depot: '21/12/2026', observations: 'Révision devis', offre_envoyee: 'EN COURS', offre_retenue: "Susceptible d'être retenue", monday_priority: true },
];

export const SEED_OFFRES_ARCHIVES_2026 = [
  {
    id: 'ARC-DAO-2026-01',
    registre_id: 'REG-2026-12-04',
    doc_type: 'DAO',
    doc_year: 2026,
    seq_number: 1,
    reference_code: 'DAO N°01-2026',
    doc_date: '2026-12-04',
    intitule: 'Construction du Point de Passage Frontalier Maritime (PPF) Type B - 03 Lots',
    client_name: 'CIVIPOL / Direction de la Police aux Frontières',
    client_contact: 'Dakar, Sénégal',
    location: 'Dakar, Sénégal',
    delai_execution: '90 jours calendaires',
    validite_offre: '60 jours',
    conditions_paiement: '30% avance de démarrage, situations mensuelles, 10% retenue de garantie',
    presentation_technique: 'Travaux de génie civil, gros œuvre, charpente métallique et second œuvre conformes aux Eurocodes et DTU en vigueur au Sénégal, avec contrôle qualité SB-S LABO (Catégories C2 & A3).',
    items: [
      { code: '1.1', designation: 'Installation de chantier, mobilisation et implantation', unite: 'FF', quantite: 1, prixUnitaire: 4500000 },
      { code: '2.1', designation: 'Terrassements généraux, fouilles et fondations béton armé', unite: 'm³', quantite: 145, prixUnitaire: 145000 },
      { code: '3.1', designation: 'Superstructure, maçonnerie et charpente métallique', unite: 'FF', quantite: 1, prixUnitaire: 38500000 },
    ],
    apply_tva: true,
    tva_rate: 18,
    status: 'Archivée',
  },
  {
    id: 'ARC-DEV-2026-01',
    registre_id: 'REG-2026-12-10',
    doc_type: 'DEVIS',
    doc_year: 2026,
    seq_number: 1,
    reference_code: 'DEVIS N°01-2026',
    doc_date: '2026-12-12',
    intitule: "Construction d'une usine de fabrication de poteaux électriques en acier galvanisé",
    client_name: 'ARC STRUCTURE',
    client_contact: 'Direction Technique',
    location: 'Région de Dakar / Thiès',
    delai_execution: '120 jours calendaires',
    validite_offre: '30 jours',
    conditions_paiement: '40% à la commande, 40% à l’avancement, 20% à la réception provisoire',
    presentation_technique: 'Exécution des travaux de génie civil industriel, dallages lourds industriels, massifs de fondation et voiries de desserte.',
    items: [
      { code: '1.1', designation: 'Mobilisation chantier et études d’exécution', unite: 'FF', quantite: 1, prixUnitaire: 3200000 },
      { code: '2.1', designation: 'Massifs béton armé C30/37 pour hall industriel', unite: 'm³', quantite: 180, prixUnitaire: 155000 },
      { code: '3.1', designation: 'Dallage industriel quartzé ép. 20 cm armé', unite: 'm²', quantite: 1200, prixUnitaire: 28500 },
    ],
    apply_tva: true,
    tva_rate: 18,
    status: 'Validée',
  },
  {
    id: 'ARC-OTF-2026-01',
    registre_id: 'REG-2026-12-07',
    doc_type: 'OFFRE TECHNIQUE ET FINANCIERE',
    doc_year: 2026,
    seq_number: 1,
    reference_code: 'OFFRE TECHNIQUE ET FINANCIERE N°01-2026',
    doc_date: '2026-12-10',
    intitule: 'Hall de stockage des briques et sacs de la cimenterie CIMAF Sénégal',
    client_name: 'VINCI ENERGIES SENEGAL',
    client_contact: 'Direction Achats & Projets',
    location: 'Dakar, Sénégal',
    delai_execution: '75 jours calendaires',
    validite_offre: '45 jours',
    conditions_paiement: '40% à la commande, 40% à mi-parcours, 20% à la réception',
    presentation_technique: 'Offre technique et financière intégrée SB-S GROUP mobilisant les études structurelles SERMA BTP, le contrôle géotechnique SB-S LABO, le béton BPE SB-S INDUSTRIES et le levage SB-S LOGISTIK.',
    items: [
      { code: '1.1', designation: 'Installation de chantier, HSE et plan assurance qualité', unite: 'FF', quantite: 1, prixUnitaire: 2800000 },
      { code: '2.1', designation: 'Fondations profondes, longrines et dallage industriel renforcé', unite: 'm²', quantite: 950, prixUnitaire: 32000 },
      { code: '3.1', designation: 'Charpente métallique galvanisée, bardage et couverture bac acier', unite: 'kg', quantite: 28000, prixUnitaire: 1850 },
    ],
    apply_tva: true,
    tva_rate: 18,
    status: 'Envoyée au client',
  },
];
