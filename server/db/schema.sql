-- ============================================================================
-- SB-S GROUP (Stein Bauer Sénégal Group) — SCHÉMA POSTGRESQL 17 MULTI-ENTITÉS
-- Base initiale : sbs_group (PostgreSQL 17, 10 Go)
-- Évolution prévue : Cluster / Partitionnement 10 To réparti sur les 7 entités
--   1. sbs-group      (Construction & exécution clé en main)
--   2. sbs-logistik   (Engins lourds, levage & transport)
--   3. sbs-industries (Béton BPE & préfabriqués)
--   4. sbs-labo       (Géotechnique & contrôle matériaux C2 / A3)
--   5. serma-btp      (Ingénierie, études & modélisation 3D / BIM)
--   6. p2m-showroom   (Second œuvre & matériaux de finition)
--   7. pgt-sourcing   (Sourcing international & équipements)
--
-- Règle d'architecture 10 To :
--   - Chaque table métier porte la colonne `entity_slug` indexée (clé de
--     partitionnement / sharding future sans aucune réécriture applicative).
--   - Les pièces lourdes (DAO, plans BIM, photos chantiers, PDF) stockent
--     uniquement leurs métadonnées et `storage_driver` ('local' | 's3') +
--     `storage_key` dans PostgreSQL, jamais de BLOB/BYTEA en base.
-- ============================================================================

CREATE TABLE IF NOT EXISTS sbs_schema_migrations (
  version VARCHAR(64) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1. Les 7 entités de l'écosystème SB-S GROUP (avec quota cible pour répartition 10 To)
CREATE TABLE IF NOT EXISTS sbs_entities (
  entity_slug VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  role VARCHAR(240) NOT NULL,
  description TEXT DEFAULT '',
  url TEXT DEFAULT '',
  status VARCHAR(40) NOT NULL DEFAULT 'Actif',
  quota_gb INTEGER NOT NULL DEFAULT 1500,
  sort_order INTEGER NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Contenu dynamique du portail (société, chiffres clés, métiers, équipe, locaux, partenaires...)
CREATE TABLE IF NOT EXISTS sbs_site_content (
  content_key VARCHAR(80) NOT NULL,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (entity_slug, content_key)
);

-- 3. Projets & réalisations (catalogue dynamique multi-entités)
CREATE TABLE IF NOT EXISTS sbs_projects (
  id VARCHAR(80) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  title VARCHAR(260) NOT NULL,
  category VARCHAR(120) NOT NULL DEFAULT 'Bâtiment',
  client VARCHAR(180) DEFAULT '',
  location VARCHAR(180) DEFAULT 'Dakar',
  year VARCHAR(20) DEFAULT '',
  description TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_projects_entity_cat ON sbs_projects (entity_slug, category, sort_order);

-- 4. Chantiers actifs (Direction Travaux /admin)
CREATE TABLE IF NOT EXISTS sbs_sites (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  name VARCHAR(260) NOT NULL,
  client VARCHAR(180) DEFAULT '',
  location VARCHAR(180) DEFAULT 'Dakar',
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status VARCHAR(60) NOT NULL DEFAULT 'En cours',
  linked_entities JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_sites_entity_status ON sbs_sites (entity_slug, status);

-- 5. Flux & ordres de mobilisation inter-entités (7 pôles)
CREATE TABLE IF NOT EXISTS sbs_dispatches (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  target VARCHAR(120) NOT NULL,
  site VARCHAR(240) NOT NULL,
  detail TEXT NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'En attente',
  dispatch_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_dispatches_entity_date ON sbs_dispatches (entity_slug, dispatch_date DESC);

-- 6. Dossiers Cahiers d'Offres (DAO) déposés depuis /devis
CREATE TABLE IF NOT EXISTS sbs_dao_dossiers (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  status VARCHAR(60) NOT NULL DEFAULT 'Nouveau',
  assigned_to VARCHAR(180) DEFAULT 'Mme Mareme DIOP (Bureau des Méthodes & Commercial)',
  client_name VARCHAR(200) NOT NULL,
  client_phone VARCHAR(80) NOT NULL,
  client_email VARCHAR(180) DEFAULT '',
  domain VARCHAR(120) DEFAULT 'Bâtiment',
  location VARCHAR(180) DEFAULT 'Dakar',
  deadline VARCHAR(80) DEFAULT '',
  reference VARCHAR(160) DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_dao_entity_created ON sbs_dao_dossiers (entity_slug, created_at DESC);

-- 7. Pièces jointes DAO (prêt stockage local disque OU S3/MinIO pour la montée à 10 To)
CREATE TABLE IF NOT EXISTS sbs_dao_files (
  id UUID PRIMARY KEY,
  dossier_id VARCHAR(64) NOT NULL REFERENCES sbs_dao_dossiers(id) ON DELETE CASCADE,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  original_name VARCHAR(240) NOT NULL,
  stored_name VARCHAR(120) NOT NULL UNIQUE,
  ext VARCHAR(20) NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  size_label VARCHAR(40) DEFAULT '',
  storage_driver VARCHAR(30) NOT NULL DEFAULT 'local',
  storage_bucket VARCHAR(120) DEFAULT '',
  storage_key TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_dao_files_dossier ON sbs_dao_files (dossier_id);

-- 8. Messages de contact & demandes commerciales
CREATE TABLE IF NOT EXISTS sbs_contact_messages (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  name VARCHAR(180) NOT NULL,
  company VARCHAR(180) DEFAULT '',
  phone VARCHAR(80) DEFAULT '',
  email VARCHAR(180) DEFAULT '',
  subject VARCHAR(240) DEFAULT '',
  message TEXT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Nouveau',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_contacts_entity_created ON sbs_contact_messages (entity_slug, created_at DESC);

-- 9. Registre & Planning des Appels d'Offres (Revue hebdomadaire du lundi)
CREATE TABLE IF NOT EXISTS sbs_offres_registre (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  year INTEGER NOT NULL DEFAULT 2026,
  month_index INTEGER NOT NULL CHECK (month_index >= 1 AND month_index <= 12),
  row_number INTEGER NOT NULL DEFAULT 1,
  intitule TEXT NOT NULL,
  client_pays VARCHAR(240) NOT NULL DEFAULT '',
  date_depot VARCHAR(80) DEFAULT '',
  delai_modification VARCHAR(120) DEFAULT '',
  montant_htva NUMERIC(16, 2) DEFAULT 0,
  observations TEXT DEFAULT '',
  offre_envoyee VARCHAR(40) NOT NULL DEFAULT 'EN COURS',
  offre_retenue VARCHAR(120) NOT NULL DEFAULT '',
  contact_client VARCHAR(200) DEFAULT '',
  relance VARCHAR(200) DEFAULT '',
  monday_priority BOOLEAN NOT NULL DEFAULT FALSE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_offres_reg_ym ON sbs_offres_registre (entity_slug, year, month_index, row_number);

-- 10. Archivage & Générateur d'Offres (DAO / DEVIS / OFFRE TECHNIQUE ET FINANCIERE)
CREATE TABLE IF NOT EXISTS sbs_offres_archives (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  registre_id VARCHAR(64) REFERENCES sbs_offres_registre(id) ON DELETE SET NULL,
  doc_type VARCHAR(60) NOT NULL,
  doc_year INTEGER NOT NULL DEFAULT 2026,
  seq_number INTEGER NOT NULL DEFAULT 1,
  reference_code VARCHAR(120) NOT NULL UNIQUE,
  doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  intitule TEXT NOT NULL,
  client_name VARCHAR(220) NOT NULL DEFAULT '',
  client_contact VARCHAR(200) DEFAULT '',
  location VARCHAR(180) DEFAULT 'Dakar, Sénégal',
  delai_execution VARCHAR(120) DEFAULT '30 jours calendaires',
  validite_offre VARCHAR(120) DEFAULT '30 jours',
  conditions_paiement TEXT DEFAULT '40% à la commande, 40% à l’avancement, 20% à la réception',
  presentation_technique TEXT DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  apply_tva BOOLEAN NOT NULL DEFAULT TRUE,
  tva_rate NUMERIC(5, 2) NOT NULL DEFAULT 18,
  montant_ht NUMERIC(16, 2) NOT NULL DEFAULT 0,
  montant_tva NUMERIC(16, 2) NOT NULL DEFAULT 0,
  montant_ttc NUMERIC(16, 2) NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Brouillon',
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sbs_offres_arch_type_year ON sbs_offres_archives (entity_slug, doc_type, doc_year DESC, seq_number DESC);

-- 11. Comptes administrateurs sécurisés (hash scrypt uniquement + 2FA TOTP RFC 6238)
CREATE TABLE IF NOT EXISTS sbs_admin_users (
  id VARCHAR(64) PRIMARY KEY,
  entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
  username VARCHAR(120) NOT NULL UNIQUE,
  display_name VARCHAR(180) NOT NULL,
  email VARCHAR(180) DEFAULT '',
  role VARCHAR(60) NOT NULL DEFAULT 'ADMIN',
  password_hash TEXT NOT NULL,
  totp_secret TEXT NOT NULL,
  totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  recovery_codes_hash JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO sbs_schema_migrations (version)
VALUES ('20261208_001_initial_multi_entity_10tb_ready'), ('20261213_002_offres_registre_archives'), ('20261213_003_admin_2fa_totp')
ON CONFLICT (version) DO NOTHING;
