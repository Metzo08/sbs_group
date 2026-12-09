export const SITE_URL = 'https://www.sbs-group.sn';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/img/logo-sbs-group.png`;

const ORGANIZATION_REF = {
  '@type': 'ConstructionBusiness',
  '@id': `${SITE_URL}/#organization`,
  name: 'SB-S GROUP — Stein Bauer Sénégal Group',
  alternateName: ['SB-S GROUP', 'Stein Bauer Sénégal Group', 'SBS Group Sénégal'],
  url: `${SITE_URL}/`,
  logo: DEFAULT_OG_IMAGE,
  image: DEFAULT_OG_IMAGE,
  foundingDate: '2016',
  telephone: '+221338710861',
  email: 'infos@sbsgroup.sn',
  priceRange: 'FCFA',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Mbao Ville Neuve, Villa S/04, Route Nationale',
    addressLocality: 'Dakar',
    addressRegion: 'Dakar',
    addressCountry: 'SN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 14.7456,
    longitude: -17.3236,
  },
  areaServed: [
    { '@type': 'Country', name: 'Sénégal' },
    { '@type': 'Country', name: "Côte d'Ivoire" },
    { '@type': 'Country', name: 'Mali' },
    { '@type': 'Country', name: 'Guinée' },
    { '@type': 'Country', name: 'Mauritanie' },
    { '@type': 'Country', name: 'Burkina Faso' },
  ],
  sameAs: ['https://www.magatteniang-expert.sn'],
};

function makeBreadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export const ROUTE_SEO = {
  '/': {
    title: "SB-S GROUP | Entreprise BTP, Génie civil & Construction clé en main au Sénégal et en Afrique de l'Ouest",
    description:
      "SB-S GROUP (Stein Bauer Sénégal Group), entreprise générale de BTP à Dakar depuis 2016 : construction clé en main, génie civil, charpente métallique, travaux publics, ouvrages d'art, hydraulique, assainissement et énergie au Sénégal et en Afrique de l'Ouest.",
    keywords:
      "entreprise BTP Sénégal, entreprise construction Dakar, génie civil Sénégal, charpente métallique Dakar, construction clé en main Sénégal, travaux publics Afrique de l'Ouest, SB-S GROUP, Stein Bauer Sénégal Group, ouvrages d'art Sénégal, VRD Dakar, hydraulique assainissement Sénégal, entreprise générale BTP UEMOA",
    canonical: `${SITE_URL}/`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        ...ORGANIZATION_REF,
        description:
          "Entreprise générale de bâtiment, génie civil, charpente métallique, travaux publics, hydraulique, assainissement et construction industrielle clé en main au Sénégal et en Afrique de l'Ouest.",
        serviceType: [
          'Construction clé en main',
          'Bâtiment tous corps d état',
          'Génie civil',
          'Charpente métallique',
          'Travaux publics et VRD',
          'Ouvrages d art',
          'Hydraulique et assainissement',
          'Énergie et électrification',
          'Second œuvre : carrelage, faux plafond, menuiserie, plomberie',
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'SB-S GROUP (Stein Bauer Sénégal Group)',
        url: `${SITE_URL}/`,
        inLanguage: 'fr-SN',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Quels travaux de BTP réalise SB-S GROUP au Sénégal et en Afrique de l Ouest ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "SB-S GROUP réalise des projets de construction clé en main, bâtiment tous corps d'état (gros œuvre, carrelage, faux plafond, menuiserie, plomberie), génie civil, charpente métallique, ouvrages d'art, VRD, hydraulique, assainissement et travaux industriels au Sénégal (Dakar, régions) et en Afrique de l'Ouest (Côte d'Ivoire, UEMOA).",
            },
          },
          {
            '@type': 'Question',
            name: 'Comment obtenir un chiffrage ou déposer un cahier d offres (DAO) chez SB-S GROUP ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "Vous pouvez déposer votre cahier d'offres (DAO, DQE, BPU ou plans) directement sur la page Devis de www.sbs-group.sn, ou contacter notre bureau des méthodes au +221 33 871 08 61 / +221 76 600 96 32.",
            },
          },
          {
            '@type': 'Question',
            name: 'Où se situe le siège de SB-S GROUP à Dakar ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "Le siège de SB-S GROUP (Stein Bauer Sénégal Group) est situé à Mbao Ville Neuve, Villa S/04, Route Nationale, Dakar, Sénégal.",
            },
          },
        ],
      },
    ],
  },

  '/a-propos': {
    title: "À propos de SB-S GROUP | Organisation DG, DT, Bureau des méthodes & QHSE — BTP Sénégal",
    description:
      "Découvrez l'histoire, la gouvernance (DG, DGA, DAF, Direction Technique, Bureau des méthodes, QHSE) et les locaux de SB-S GROUP (Stein Bauer Sénégal Group), acteur de référence du BTP au Sénégal et en Afrique de l'Ouest depuis 2016.",
    keywords:
      "à propos SB-S GROUP, Stein Bauer Sénégal Group Dakar, direction technique BTP Sénégal, bureau des méthodes BTP Dakar, QHSE chantier Sénégal, organisation entreprise BTP Afrique de l'Ouest, Mbao Dakar",
    canonical: `${SITE_URL}/a-propos`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'À propos de SB-S GROUP',
        url: `${SITE_URL}/a-propos`,
        mainEntity: ORGANIZATION_REF,
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'À propos', path: '/a-propos' },
      ]),
    ],
  },

  '/metiers': {
    title: "Nos métiers BTP | Bâtiment, Génie civil, Charpente métallique, VRD & Hydraulique au Sénégal",
    description:
      "Expertise complète de SB-S GROUP : bâtiment gros œuvre et second œuvre (carrelage, faux plafond, menuiserie, plomberie), génie civil, charpente métallique, travaux publics, ouvrages d'art, hydraulique, assainissement et énergie au Sénégal et en UEMOA.",
    keywords:
      "métiers BTP Sénégal, bâtiment tous corps d'état Dakar, carrelage faux plafond menuiserie plomberie Sénégal, charpente métallique industrielle Dakar, génie civil ouvrages d'art Sénégal, hydraulique assainissement VRD Dakar, énergie solaire BTP Afrique de l'Ouest",
    canonical: `${SITE_URL}/metiers`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        serviceType: 'Entreprise générale de BTP, Génie civil et Construction industrielle',
        provider: ORGANIZATION_REF,
        areaServed: "Sénégal et Afrique de l'Ouest (UEMOA)",
        description:
          "Prestations complètes en bâtiment, génie civil, charpente métallique, ouvrages d'art, hydraulique, assainissement, VRD et énergie.",
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Métiers', path: '/metiers' },
      ]),
    ],
  },

  '/realisations': {
    title: "Réalisations & Chantiers BTP au Sénégal et en Afrique de l'Ouest | SB-S GROUP",
    description:
      "Explorez les chantiers et réalisations de SB-S GROUP : bâtiments industriels, hôpitaux, laboratoires, entrepôts logistiques, charpentes métalliques, immeubles et ouvrages de génie civil livrés à Dakar, au Sénégal et en Côte d'Ivoire.",
    keywords:
      "réalisations BTP Sénégal, chantiers Dakar, projets génie civil Sénégal, construction entrepôt industriel Dakar, références BTP Afrique de l'Ouest, réalisations SB-S GROUP, Institut Pasteur Dakar BTP",
    canonical: `${SITE_URL}/realisations`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Réalisations et chantiers BTP SB-S GROUP',
        url: `${SITE_URL}/realisations`,
        description:
          "Catalogue des chantiers et réalisations de construction, génie civil et charpente métallique livrés par SB-S GROUP au Sénégal et en Afrique de l'Ouest.",
        publisher: ORGANIZATION_REF,
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Réalisations', path: '/realisations' },
      ]),
    ],
  },

  '/ecosysteme': {
    title: "Écosystème industriel & Entités du Groupe | SB-S GROUP, SB-S INDUSTRIES & SB-S LOGISTIK",
    description:
      "Synergie intégrée du groupe : construction clé en main (SB-S GROUP), fabrication et pôle industriel (SB-S INDUSTRIES), transport d'engins et logistique chantier (SB-S LOGISTIK) au Sénégal et en Afrique de l'Ouest.",
    keywords:
      "écosystème SB-S GROUP, SB-S INDUSTRIES Sénégal, SB-S LOGISTIK Dakar, groupe industriel BTP Sénégal, logistique engins chantier Dakar, Magatte NIANG groupe",
    canonical: `${SITE_URL}/ecosysteme`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Écosystème et entités associées SB-S GROUP',
        url: `${SITE_URL}/ecosysteme`,
        about: ORGANIZATION_REF,
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Écosystème', path: '/ecosysteme' },
      ]),
    ],
  },

  '/devis': {
    title: "Demande de devis BTP & Dépôt de cahier d'offres (DAO) | SB-S GROUP Sénégal",
    description:
      "Déposez votre cahier d'offres (DAO), DQE ou projet de construction au Sénégal et en Afrique de l'Ouest. Réponse rapide du bureau des méthodes SB-S GROUP avec chiffrage technique et planning MS Project.",
    keywords:
      "devis BTP Sénégal, chiffrage DAO Dakar, devis construction clé en main Sénégal, DQE BPU génie civil Dakar, appel d'offres BTP Afrique de l'Ouest, bureau des méthodes SB-S GROUP",
    canonical: `${SITE_URL}/devis`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: "Demande de devis BTP et dépôt de cahier d'offres (DAO)",
        url: `${SITE_URL}/devis`,
        mainEntity: ORGANIZATION_REF,
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Devis & DAO', path: '/devis' },
      ]),
    ],
  },

  '/contact': {
    title: "Contact SB-S GROUP Dakar | Téléphone, WhatsApp & Siège Mbao Ville Neuve",
    description:
      "Contactez SB-S GROUP (Stein Bauer Sénégal Group) à Mbao Ville Neuve, Dakar : +221 33 871 08 61, +221 76 600 96 32, +221 76 600 96 35, infos@sbsgroup.sn. Accueil clients, courrier officiel et accompagnement maîtres d'ouvrage.",
    keywords:
      "contact SB-S GROUP, téléphone entreprise BTP Dakar, adresse SB-S GROUP Mbao Ville Neuve, WhatsApp BTP Sénégal, infos@sbsgroup.sn, maître d'ouvrage Sénégal",
    canonical: `${SITE_URL}/contact`,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact SB-S GROUP Dakar',
        url: `${SITE_URL}/contact`,
        mainEntity: ORGANIZATION_REF,
      },
      makeBreadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Contact', path: '/contact' },
      ]),
    ],
  },

  '/admin': {
    title: 'Administration | SB-S GROUP',
    description: 'Espace d administration sécurisé SB-S GROUP.',
    keywords: 'admin sbs group',
    canonical: `${SITE_URL}/admin`,
    robots: 'noindex, nofollow',
    jsonLd: [],
  },
};

export function getSeoForPath(pathname) {
  const clean = pathname && pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  return ROUTE_SEO[clean] || ROUTE_SEO['/'];
}
