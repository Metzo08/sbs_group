import crypto from 'crypto';
import { dbQuery } from './db/pool.js';
import { SEED_OFFRES_REGISTRE_2026, SEED_OFFRES_ARCHIVES_2026 } from './db/seedOffres2026.js';

export const VALID_DOC_TYPES = ['DAO', 'DEVIS', 'OFFRE TECHNIQUE ET FINANCIERE'];

export function computeOfferTotals(items = [], applyTva = true, tvaRate = 18) {
  const safeItems = Array.isArray(items) ? items : [];
  let montantHt = 0;
  for (const row of safeItems) {
    const qty = Number(row?.quantite) || 0;
    const pu = Number(row?.prixUnitaire) || 0;
    montantHt += qty * pu;
  }
  montantHt = Math.round(montantHt);
  const effectiveRate = applyTva ? (Number(tvaRate) || 18) : 0;
  const montantTva = Math.round(montantHt * (effectiveRate / 100));
  const montantTtc = montantHt + montantTva;
  return { montantHt, montantTva, montantTtc, tvaRate: effectiveRate };
}

export function formatReferenceCode(docType, seqNumber, docYear) {
  const safeType = VALID_DOC_TYPES.includes(docType) ? docType : 'DEVIS';
  const padded = String(Math.max(1, Number(seqNumber) || 1)).padStart(2, '0');
  const year = Number(docYear) || new Date().getFullYear();
  return `${safeType} N°${padded}-${year}`;
}

async function getNextSequence(docType, docYear) {
  const safeType = VALID_DOC_TYPES.includes(docType) ? docType : 'DEVIS';
  const year = Number(docYear) || new Date().getFullYear();
  const r = await dbQuery(
    `SELECT COALESCE(MAX(seq_number), 0) AS max_seq
     FROM sbs_offres_archives
     WHERE entity_slug = 'sbs-group' AND doc_type = $1 AND doc_year = $2`,
    [safeType, year]
  );
  const nextSeq = (Number(r.rows[0]?.max_seq) || 0) + 1;
  return {
    seqNumber: nextSeq,
    referenceCode: formatReferenceCode(safeType, nextSeq, year),
  };
}

export async function handleOffersApi(req, res, pathname, urlObj, method, sendJson, readJsonBody) {
  // ── A. REGISTRE & PLANNING DES OFFRES (REVUE DU LUNDI) ──────────────────
  if (pathname === '/api/offres-registre' && method === 'GET') {
    try {
      const year = urlObj.searchParams.get('year');
      const month = urlObj.searchParams.get('month');
      const mondayOnly = urlObj.searchParams.get('mondayOnly') === 'true';
      const includeArchived = urlObj.searchParams.get('includeArchived') === 'true';

      const conditions = [`entity_slug = 'sbs-group'`];
      const params = [];
      if (year && year !== 'all') {
        params.push(Number(year));
        conditions.push(`year = $${params.length}`);
      }
      if (month && month !== 'all') {
        params.push(Number(month));
        conditions.push(`month_index = $${params.length}`);
      }
      if (mondayOnly) {
        conditions.push(`(monday_priority = TRUE OR offre_envoyee = 'EN COURS' OR LOWER(offre_retenue) LIKE '%susceptible%' OR LOWER(offre_retenue) LIKE '%attente%')`);
      }
      if (!includeArchived) {
        conditions.push(`archived = FALSE`);
      }

      const r = await dbQuery(
        `SELECT id, year, month_index, row_number, intitule, client_pays, date_depot,
                delai_modification, montant_htva, observations, offre_envoyee, offre_retenue,
                contact_client, relance, monday_priority, archived, created_at, updated_at
         FROM sbs_offres_registre
         WHERE ${conditions.join(' AND ')}
         ORDER BY year DESC, month_index DESC, row_number ASC, created_at DESC`,
        params
      );
      return sendJson(res, 200, { ok: true, source: 'postgresql', offres: r.rows });
    } catch {
      return sendJson(res, 200, { ok: true, source: 'fallback', offres: SEED_OFFRES_REGISTRE_2026 });
    }
  }

  if (pathname === '/api/offres-registre' && method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const intitule = String(body.intitule || '').trim();
      if (!intitule) return sendJson(res, 400, { ok: false, error: "L'intitulé de l'offre est obligatoire." });

      const year = Number(body.year) || new Date().getFullYear();
      const monthIndex = Math.min(12, Math.max(1, Number(body.month_index || body.monthIndex) || (new Date().getMonth() + 1)));

      const seqRes = await dbQuery(
        `SELECT COALESCE(MAX(row_number), 0) AS max_num FROM sbs_offres_registre WHERE entity_slug = 'sbs-group' AND year = $1 AND month_index = $2`,
        [year, monthIndex]
      );
      const rowNumber = Number(body.row_number) || (Number(seqRes.rows[0]?.max_num) || 0) + 1;
      const id = `REG-${year}-${String(monthIndex).padStart(2, '0')}-${String(rowNumber).padStart(2, '0')}-${crypto.randomBytes(2).toString('hex')}`;

      const r = await dbQuery(
        `INSERT INTO sbs_offres_registre
          (id, entity_slug, year, month_index, row_number, intitule, client_pays, date_depot,
           delai_modification, montant_htva, observations, offre_envoyee, offre_retenue,
           contact_client, relance, monday_priority, archived)
         VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, FALSE)
         RETURNING *`,
        [
          id,
          year,
          monthIndex,
          rowNumber,
          intitule,
          String(body.client_pays || '').trim(),
          String(body.date_depot || '').trim(),
          String(body.delai_modification || '').trim(),
          Number(body.montant_htva) || 0,
          String(body.observations || '').trim(),
          String(body.offre_envoyee || 'EN COURS').trim(),
          String(body.offre_retenue || '').trim(),
          String(body.contact_client || '').trim(),
          String(body.relance || '').trim(),
          Boolean(body.monday_priority),
        ]
      );
      return sendJson(res, 201, { ok: true, offre: r.rows[0] });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/offres-registre/') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.replace('/api/offres-registre/', ''));
    try {
      const body = await readJsonBody(req);
      const r = await dbQuery(
        `UPDATE sbs_offres_registre
         SET intitule = COALESCE($2, intitule),
             client_pays = COALESCE($3, client_pays),
             date_depot = COALESCE($4, date_depot),
             delai_modification = COALESCE($5, delai_modification),
             montant_htva = COALESCE($6, montant_htva),
             observations = COALESCE($7, observations),
             offre_envoyee = COALESCE($8, offre_envoyee),
             offre_retenue = COALESCE($9, offre_retenue),
             contact_client = COALESCE($10, contact_client),
             relance = COALESCE($11, relance),
             monday_priority = COALESCE($12, monday_priority),
             archived = COALESCE($13, archived),
             month_index = COALESCE($14, month_index),
             year = COALESCE($15, year),
             updated_at = NOW()
         WHERE id = $1 AND entity_slug = 'sbs-group'
         RETURNING *`,
        [
          id,
          body.intitule !== undefined ? String(body.intitule).trim() : null,
          body.client_pays !== undefined ? String(body.client_pays).trim() : null,
          body.date_depot !== undefined ? String(body.date_depot).trim() : null,
          body.delai_modification !== undefined ? String(body.delai_modification).trim() : null,
          body.montant_htva !== undefined ? (Number(body.montant_htva) || 0) : null,
          body.observations !== undefined ? String(body.observations).trim() : null,
          body.offre_envoyee !== undefined ? String(body.offre_envoyee).trim() : null,
          body.offre_retenue !== undefined ? String(body.offre_retenue).trim() : null,
          body.contact_client !== undefined ? String(body.contact_client).trim() : null,
          body.relance !== undefined ? String(body.relance).trim() : null,
          body.monday_priority !== undefined ? Boolean(body.monday_priority) : null,
          body.archived !== undefined ? Boolean(body.archived) : null,
          body.month_index !== undefined ? Number(body.month_index) : null,
          body.year !== undefined ? Number(body.year) : null,
        ]
      );
      if (r.rowCount === 0) return sendJson(res, 404, { ok: false, error: 'Offre introuvable.' });
      return sendJson(res, 200, { ok: true, offre: r.rows[0] });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/offres-registre/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.replace('/api/offres-registre/', ''));
    try {
      await dbQuery(`DELETE FROM sbs_offres_registre WHERE id = $1 AND entity_slug = 'sbs-group'`, [id]);
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  // ── B. ARCHIVAGE & GÉNÉRATEUR D'OFFRES (DAO / DEVIS / OTF) ──────────────
  if (pathname === '/api/offres-archives/next-ref' && method === 'GET') {
    try {
      const docType = urlObj.searchParams.get('docType') || 'OFFRE TECHNIQUE ET FINANCIERE';
      const docYear = Number(urlObj.searchParams.get('year')) || new Date().getFullYear();
      const next = await getNextSequence(docType, docYear);
      return sendJson(res, 200, { ok: true, ...next, docType, docYear });
    } catch {
      const docType = urlObj.searchParams.get('docType') || 'OFFRE TECHNIQUE ET FINANCIERE';
      const docYear = Number(urlObj.searchParams.get('year')) || new Date().getFullYear();
      return sendJson(res, 200, { ok: true, seqNumber: 2, referenceCode: formatReferenceCode(docType, 2, docYear), docType, docYear });
    }
  }

  if (pathname === '/api/offres-archives' && method === 'GET') {
    try {
      const docType = urlObj.searchParams.get('docType');
      const year = urlObj.searchParams.get('year');
      const status = urlObj.searchParams.get('status');

      const conditions = [`entity_slug = 'sbs-group'`];
      const params = [];
      if (docType && docType !== 'all') {
        params.push(docType);
        conditions.push(`doc_type = $${params.length}`);
      }
      if (year && year !== 'all') {
        params.push(Number(year));
        conditions.push(`doc_year = $${params.length}`);
      }
      if (status && status !== 'all') {
        params.push(status);
        conditions.push(`status = $${params.length}`);
      }

      const r = await dbQuery(
        `SELECT * FROM sbs_offres_archives
         WHERE ${conditions.join(' AND ')}
         ORDER BY doc_year DESC, created_at DESC, seq_number DESC`,
        params
      );
      return sendJson(res, 200, { ok: true, source: 'postgresql', archives: r.rows });
    } catch {
      const fallback = SEED_OFFRES_ARCHIVES_2026.map((a) => {
        const totals = computeOfferTotals(a.items, a.apply_tva, a.tva_rate);
        return { ...a, montant_ht: totals.montantHt, montant_tva: totals.montantTva, montant_ttc: totals.montantTtc };
      });
      return sendJson(res, 200, { ok: true, source: 'fallback', archives: fallback });
    }
  }

  if (pathname === '/api/offres-archives' && method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const docType = VALID_DOC_TYPES.includes(body.doc_type) ? body.doc_type : 'OFFRE TECHNIQUE ET FINANCIERE';
      const docDate = String(body.doc_date || new Date().toISOString().slice(0, 10)).slice(0, 10);
      const docYear = Number(body.doc_year) || Number(docDate.slice(0, 4)) || new Date().getFullYear();
      const intitule = String(body.intitule || '').trim();
      if (!intitule) return sendJson(res, 400, { ok: false, error: "L'intitulé de l'offre est obligatoire." });

      const next = await getNextSequence(docType, docYear);
      const seqNumber = Number(body.seq_number) || next.seqNumber;
      const referenceCode = String(body.reference_code || '').trim() || formatReferenceCode(docType, seqNumber, docYear);

      const items = Array.isArray(body.items) ? body.items : [];
      const applyTva = body.apply_tva !== undefined ? Boolean(body.apply_tva) : true;
      const totals = computeOfferTotals(items, applyTva, body.tva_rate ?? 18);
      const status = String(body.status || 'Brouillon').trim();
      const id = `ARC-${docYear}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const r = await dbQuery(
        `INSERT INTO sbs_offres_archives
          (id, entity_slug, registre_id, doc_type, doc_year, seq_number, reference_code, doc_date,
           intitule, client_name, client_contact, location, delai_execution, validite_offre,
           conditions_paiement, presentation_technique, items, apply_tva, tva_rate,
           montant_ht, montant_tva, montant_ttc, status, archived_at)
         VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16::jsonb, $17, $18, $19, $20, $21, $22, $23)
         RETURNING *`,
        [
          id,
          body.registre_id || null,
          docType,
          docYear,
          seqNumber,
          referenceCode,
          docDate,
          intitule,
          String(body.client_name || '').trim(),
          String(body.client_contact || '').trim(),
          String(body.location || 'Dakar, Sénégal').trim(),
          String(body.delai_execution || '30 jours calendaires').trim(),
          String(body.validite_offre || '30 jours').trim(),
          String(body.conditions_paiement || '40% à la commande, 40% à l’avancement, 20% à la réception').trim(),
          String(body.presentation_technique || '').trim(),
          JSON.stringify(items),
          applyTva,
          totals.tvaRate,
          totals.montantHt,
          totals.montantTva,
          totals.montantTtc,
          status,
          status === 'Archivée' ? new Date().toISOString() : null,
        ]
      );
      return sendJson(res, 201, { ok: true, archive: r.rows[0] });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/offres-archives/') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.replace('/api/offres-archives/', ''));
    try {
      const body = await readJsonBody(req);
      const existingRes = await dbQuery(`SELECT * FROM sbs_offres_archives WHERE id = $1 AND entity_slug = 'sbs-group'`, [id]);
      if (existingRes.rowCount === 0) return sendJson(res, 404, { ok: false, error: 'Document introuvable.' });
      const cur = existingRes.rows[0];

      const items = body.items !== undefined ? body.items : cur.items;
      const applyTva = body.apply_tva !== undefined ? Boolean(body.apply_tva) : cur.apply_tva;
      const tvaRate = body.tva_rate !== undefined ? Number(body.tva_rate) : Number(cur.tva_rate);
      const totals = computeOfferTotals(items, applyTva, tvaRate);
      const nextStatus = body.status !== undefined ? String(body.status).trim() : cur.status;
      const archivedAt = nextStatus === 'Archivée' ? (cur.archived_at || new Date().toISOString()) : null;

      const r = await dbQuery(
        `UPDATE sbs_offres_archives
         SET doc_date = COALESCE($2, doc_date),
             intitule = COALESCE($3, intitule),
             client_name = COALESCE($4, client_name),
             client_contact = COALESCE($5, client_contact),
             location = COALESCE($6, location),
             delai_execution = COALESCE($7, delai_execution),
             validite_offre = COALESCE($8, validite_offre),
             conditions_paiement = COALESCE($9, conditions_paiement),
             presentation_technique = COALESCE($10, presentation_technique),
             items = $11::jsonb,
             apply_tva = $12,
             tva_rate = $13,
             montant_ht = $14,
             montant_tva = $15,
             montant_ttc = $16,
             status = $17,
             archived_at = $18,
             updated_at = NOW()
         WHERE id = $1 AND entity_slug = 'sbs-group'
         RETURNING *`,
        [
          id,
          body.doc_date !== undefined ? String(body.doc_date).slice(0, 10) : null,
          body.intitule !== undefined ? String(body.intitule).trim() : null,
          body.client_name !== undefined ? String(body.client_name).trim() : null,
          body.client_contact !== undefined ? String(body.client_contact).trim() : null,
          body.location !== undefined ? String(body.location).trim() : null,
          body.delai_execution !== undefined ? String(body.delai_execution).trim() : null,
          body.validite_offre !== undefined ? String(body.validite_offre).trim() : null,
          body.conditions_paiement !== undefined ? String(body.conditions_paiement).trim() : null,
          body.presentation_technique !== undefined ? String(body.presentation_technique).trim() : null,
          JSON.stringify(items),
          applyTva,
          totals.tvaRate,
          totals.montantHt,
          totals.montantTva,
          totals.montantTtc,
          nextStatus,
          archivedAt,
        ]
      );
      return sendJson(res, 200, { ok: true, archive: r.rows[0] });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/offres-archives/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.replace('/api/offres-archives/', ''));
    try {
      await dbQuery(`DELETE FROM sbs_offres_archives WHERE id = $1 AND entity_slug = 'sbs-group'`, [id]);
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return false;
}
