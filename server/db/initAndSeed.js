import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbQuery, closePool } from './pool.js';
import {
  SBS_COMPANY,
  SBS_KEY_FIGURES,
  SBS_DOMAINS,
  SBS_ORGANIZATION,
  SBS_OWN_CAPABILITIES,
  SBS_ECOSYSTEM_ENTITIES,
  SBS_PARTNERS,
  SBS_PROJECT_CATEGORIES,
  SBS_PROJECTS,
  SBS_WORK_TOOLS,
  SBS_OFFICE_SLIDES,
  SBS_STAFF_TEAM,
} from '../../src/data/sbsData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_SITES = [
  {
    id: 'CH-2026-01',
    name: 'Immeuble commercial R+7 + terrasse · Sandaga',
    client: 'Press High-Tech',
    location: 'Sandaga · Dakar',
    progress: 72,
    status: 'En cours',
    linkedEntities: ['SB-S LABO', 'SERMA BTP', 'SB-S INDUSTRIES'],
  },
  {
    id: 'CH-2026-02',
    name: 'Aménagement bureaux DFC / SMTI · Institut Pasteur',
    client: 'Institut Pasteur de Dakar',
    location: 'Dakar Plateau',
    progress: 90,
    status: 'Finitions',
    linkedEntities: ['P2M Showroom'],
  },
  {
    id: 'CH-2026-03',
    name: 'Deuxième concasseur & génie civil Plan WOL',
    client: 'Polytech Entreprise',
    location: 'Site industriel',
    progress: 85,
    status: 'En cours',
    linkedEntities: ['SB-S LABO', 'SB-S LOGISTIK'],
  },
  {
    id: 'CH-2026-04',
    name: 'Villa R+2 + piscine · Médinatoul Salam',
    client: 'Daouda THIAM',
    location: 'Mbour',
    progress: 65,
    status: 'Gros œuvre',
    linkedEntities: ['SB-S INDUSTRIES', 'P2M Showroom'],
  },
];

const DEFAULT_DISPATCHES = [
  {
    id: 'FLX-01',
    target: 'SB-S LOGISTIK',
    site: 'Immeuble R+7 Sandaga',
    detail: 'Mobilisation grue mobile 50 T & pompe à béton pour coulage dalle R+6',
    status: 'Validé',
    date: '2026-11-26',
  },
  {
    id: 'FLX-02',
    target: 'SB-S INDUSTRIES',
    site: 'Immeuble R+7 Sandaga',
    detail: 'Commande 120 m³ béton BPE C30 + 2 500 agglos pleins 20×20×40',
    status: 'Livré',
    date: '2026-11-25',
  },
  {
    id: 'FLX-03',
    target: 'SERMA BTP',
    site: 'Hangar industriel Bayakh',
    detail: 'Réception plans d’exécution charpente métallique & carnet d’assemblage BIM',
    status: 'Validé',
    date: '2026-11-24',
  },
  {
    id: 'FLX-04',
    target: 'SB-S LABO',
    site: 'Concasseur Plan WOL',
    detail: 'Demande d’écrasement éprouvettes béton 28 jours (PV Catégorie A3)',
    status: 'En attente',
    date: '2026-11-27',
  },
];

function slugifyEntity(name, idx) {
  const s = String(name || `entity-${idx + 1}`)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || `entity-${idx + 1}`;
}

export async function runInitAndSeed() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await dbQuery(schemaSql);
  console.log('[SBS DB] Schéma PostgreSQL 17 appliqué avec succès.');

  // 1. Seed des 7 entités
  for (let i = 0; i < SBS_ECOSYSTEM_ENTITIES.length; i++) {
    const ent = SBS_ECOSYSTEM_ENTITIES[i];
    const slug = ent.slug || slugifyEntity(ent.name, i);
    await dbQuery(
      `INSERT INTO sbs_entities (entity_slug, name, role, description, url, status, quota_gb, sort_order, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
       ON CONFLICT (entity_slug) DO NOTHING`,
      [
        slug,
        ent.name || slug,
        ent.role || ent.specialty || 'Entité SB-S GROUP',
        ent.description || '',
        ent.url || '',
        'Actif',
        1430, // ~10 To répartis sur 7 entités (7 x 1430 Go = 10 010 Go)
        i + 1,
        JSON.stringify(ent),
      ]
    );
  }

  // 2. Seed des blocs de contenu dynamiques du site
  const contentEntries = [
    ['company', SBS_COMPANY],
    ['key_figures', SBS_KEY_FIGURES],
    ['domains', SBS_DOMAINS],
    ['organization', SBS_ORGANIZATION],
    ['own_capabilities', SBS_OWN_CAPABILITIES],
    ['partners', SBS_PARTNERS],
    ['project_categories', SBS_PROJECT_CATEGORIES],
    ['work_tools', SBS_WORK_TOOLS],
    ['office_slides', SBS_OFFICE_SLIDES],
    ['staff_team', SBS_STAFF_TEAM],
  ];

  for (const [key, payload] of contentEntries) {
    await dbQuery(
      `INSERT INTO sbs_site_content (entity_slug, content_key, payload)
       VALUES ('sbs-group', $1, $2::jsonb)
       ON CONFLICT (entity_slug, content_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [key, JSON.stringify(payload)]
    );
  }

  // 3. Seed des projets / réalisations
  for (let i = 0; i < SBS_PROJECTS.length; i++) {
    const p = SBS_PROJECTS[i];
    const pid = String(p.id || `PRJ-${String(i + 1).padStart(3, '0')}`);
    await dbQuery(
      `INSERT INTO sbs_projects (id, entity_slug, title, category, client, location, year, description, cover_url, gallery, highlights, featured, sort_order)
       VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, $12)
       ON CONFLICT (id) DO NOTHING`,
      [
        pid,
        p.title || 'Projet SB-S GROUP',
        p.category || 'Bâtiment',
        p.client || '',
        p.location || 'Dakar',
        String(p.year || ''),
        p.description || '',
        p.cover || p.image || '',
        JSON.stringify(p.gallery || p.images || []),
        JSON.stringify(p.highlights || []),
        Boolean(p.featured),
        i + 1,
      ]
    );
  }

  // 4. Seed des chantiers actifs (/admin)
  for (const s of DEFAULT_SITES) {
    await dbQuery(
      `INSERT INTO sbs_sites (id, entity_slug, name, client, location, progress, status, linked_entities)
       VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [s.id, s.name, s.client, s.location, s.progress, s.status, JSON.stringify(s.linkedEntities)]
    );
  }

  // 5. Seed des flux inter-entités (/admin)
  for (const d of DEFAULT_DISPATCHES) {
    await dbQuery(
      `INSERT INTO sbs_dispatches (id, entity_slug, target, site, detail, status, dispatch_date)
       VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [d.id, d.target, d.site, d.detail, d.status, d.date]
    );
  }

  console.log(
    `[SBS DB] Seed terminé : ${SBS_ECOSYSTEM_ENTITIES.length} entités, ${SBS_PROJECTS.length} réalisations, ${DEFAULT_SITES.length} chantiers, ${DEFAULT_DISPATCHES.length} flux.`
  );
}

// Exécution directe via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  runInitAndSeed()
    .then(() => closePool())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SBS DB] Erreur initialisation :', err.message);
      closePool().finally(() => process.exit(1));
    });
}
