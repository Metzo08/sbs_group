import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  WidthType,
  AlignmentType,
  BorderStyle,
  ShadingType,
} from 'docx';

export function formatFcfa(amount) {
  const num = Math.round(Number(amount) || 0);
  return `${num.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA`;
}

export function numberToFrenchWords(raw) {
  const n = Math.floor(Math.abs(Number(raw) || 0));
  if (n === 0) return 'zéro';
  const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

  function under100(val) {
    if (val < 20) return units[val];
    const t = Math.floor(val / 10);
    const u = val % 10;
    if (t === 7 || t === 9) {
      const rem = val - (t === 7 ? 60 : 80);
      if (t === 7 && rem === 11) return 'soixante et onze';
      return `${tens[t]}-${units[rem]}`;
    }
    if (u === 0) return t === 8 ? 'quatre-vingts' : tens[t];
    if (u === 1 && t !== 8) return `${tens[t]} et un`;
    return `${tens[t]}-${units[u]}`;
  }

  function under1000(val) {
    const h = Math.floor(val / 100);
    const r = val % 100;
    let out = '';
    if (h > 0) {
      out = h === 1 ? 'cent' : `${units[h]} cent${r === 0 ? 's' : ''}`;
    }
    if (r > 0) out = out ? `${out} ${under100(r)}` : under100(r);
    return out;
  }

  const parts = [];
  const milliards = Math.floor(n / 1_000_000_000);
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000);
  const milliers = Math.floor((n % 1_000_000) / 1000);
  const reste = n % 1000;

  if (milliards > 0) parts.push(`${under1000(milliards)} milliard${milliards > 1 ? 's' : ''}`);
  if (millions > 0) parts.push(`${under1000(millions)} million${millions > 1 ? 's' : ''}`);
  if (milliers > 0) parts.push(milliers === 1 ? 'mille' : `${under1000(milliers)} mille`);
  if (reste > 0) parts.push(under1000(reste));
  return parts.join(' ');
}

export function computeClientTotals(items = [], applyTva = true, tvaRate = 18) {
  const list = Array.isArray(items) ? items : [];
  const montantHt = Math.round(list.reduce((acc, r) => acc + (Number(r?.quantite) || 0) * (Number(r?.prixUnitaire) || 0), 0));
  const rate = applyTva ? (Number(tvaRate) || 18) : 0;
  const montantTva = Math.round(montantHt * (rate / 100));
  const montantTtc = montantHt + montantTva;
  return { montantHt, montantTva, montantTtc, tvaRate: rate };
}

function safeFilename(ref) {
  return String(ref || 'OFFRE-SBS-GROUP')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Exporte une offre complète (DAO / DEVIS / OFFRE TECHNIQUE ET FINANCIERE) au format Word (.docx)
 */
export async function exportOfferToDocx(offer) {
  const items = Array.isArray(offer.items) ? offer.items : [];
  const applyTva = offer.apply_tva !== undefined ? Boolean(offer.apply_tva) : true;
  const totals = computeClientTotals(items, applyTva, offer.tva_rate ?? 18);
  const finalAmount = applyTva ? totals.montantTtc : totals.montantHt;
  const taxSuffix = applyTva ? 'TTC' : 'Hors Taxes (HTVA)';
  const words = numberToFrenchWords(finalAmount);
  const capitalizedWords = words.charAt(0).toUpperCase() + words.slice(1);
  const dateFormatted = offer.doc_date
    ? new Date(`${String(offer.doc_date).slice(0, 10)}T00:00:00`).toLocaleDateString('fr-FR')
    : new Date().toLocaleDateString('fr-FR');

  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
  };

  const headerCells = ['N°', 'Désignation des travaux / prestations', 'Unité', 'Qté', 'P.U. HTVA', 'Total HTVA'].map(
    (label, idx) =>
      new TableCell({
        borders: tableBorders,
        shading: { fill: '0F172A', type: ShadingType.CLEAR },
        children: [
          new Paragraph({
            alignment: idx >= 3 ? AlignmentType.RIGHT : AlignmentType.LEFT,
            children: [new TextRun({ text: label, bold: true, color: 'FFFFFF', size: 18, font: 'Calibri' })],
          }),
        ],
      })
  );

  const dataRows = (items.length > 0 ? items : [{ code: '1.1', designation: offer.intitule || 'Prestation BTP', unite: 'FF', quantite: 1, prixUnitaire: 0 }]).map((row, idx) => {
    const qty = Number(row.quantite) || 0;
    const pu = Number(row.prixUnitaire) || 0;
    const lineTotal = Math.round(qty * pu);
    const cells = [
      String(row.code || `${idx + 1}`),
      String(row.designation || ''),
      String(row.unite || 'FF'),
      qty.toLocaleString('fr-FR').replace(/\u202f/g, ' '),
      pu.toLocaleString('fr-FR').replace(/\u202f/g, ' '),
      lineTotal.toLocaleString('fr-FR').replace(/\u202f/g, ' '),
    ];
    return new TableRow({
      children: cells.map((text, cIdx) =>
        new TableCell({
          borders: tableBorders,
          shading: idx % 2 === 1 ? { fill: 'F8FAFC', type: ShadingType.CLEAR } : undefined,
          children: [
            new Paragraph({
              alignment: cIdx >= 3 ? AlignmentType.RIGHT : AlignmentType.LEFT,
              children: [new TextRun({ text, size: 18, font: 'Calibri', bold: cIdx === 5 })],
            }),
          ],
        })
      ),
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: 'SB-S GROUP — STEIN BAUER SÉNÉGAL GROUP', bold: true, size: 28, color: 'C8102E', font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'Génie Civil • Bâtiment • Charpente Métallique • Travaux Publics & Industrie | Dakar, Sénégal | www.sbs-group.sn',
                size: 18,
                color: '475569',
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 120 },
            children: [
              new TextRun({
                text: String(offer.reference_code || `${offer.doc_type} N°01-${offer.doc_year || 2026}`).toUpperCase(),
                bold: true,
                size: 28,
                color: '0F172A',
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({ text: 'Date : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: `${dateFormatted}    |    `, size: 20, font: 'Calibri' }),
              new TextRun({ text: 'Lieu : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.location || 'Dakar, Sénégal', size: 20, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({ text: 'Client : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.client_name || 'À l’attention du Maître d’Ouvrage', size: 20, font: 'Calibri' }),
              ...(offer.client_contact ? [new TextRun({ text: ` (${offer.client_contact})`, size: 19, color: '475569', font: 'Calibri' })] : []),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({ text: 'Objet : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.intitule || '', bold: true, size: 20, color: 'C8102E', font: 'Calibri' }),
            ],
          }),
          ...(offer.presentation_technique
            ? [
                new Paragraph({
                  spacing: { before: 120, after: 80 },
                  children: [new TextRun({ text: '1. MÉTHODOLOGIE & SPÉCIFICATIONS TECHNIQUES', bold: true, size: 22, color: '0F172A', font: 'Calibri' })],
                }),
                new Paragraph({
                  spacing: { after: 200 },
                  children: [new TextRun({ text: offer.presentation_technique, size: 20, font: 'Calibri' })],
                }),
              ]
            : []),
          new Paragraph({
            spacing: { before: 120, after: 100 },
            children: [new TextRun({ text: '2. BORDEREAU DES PRIX UNITAIRES & DÉTAIL QUANTITATIF ESTIMATIF (DQE)', bold: true, size: 22, color: '0F172A', font: 'Calibri' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [new TableRow({ children: headerCells }), ...dataRows],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 200, after: 60 },
            children: [
              new TextRun({ text: 'Montant Total HTVA : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: formatFcfa(totals.montantHt), bold: true, size: 20, font: 'Calibri' }),
            ],
          }),
          ...(applyTva
            ? [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 60 },
                  children: [
                    new TextRun({ text: `TVA (${totals.tvaRate}%) : `, bold: true, size: 20, font: 'Calibri' }),
                    new TextRun({ text: formatFcfa(totals.montantTva), size: 20, font: 'Calibri' }),
                  ],
                }),
              ]
            : []),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 180 },
            children: [
              new TextRun({ text: applyTva ? 'MONTANT TOTAL TTC : ' : 'NET À PAYER (HORS TAXES) : ', bold: true, size: 24, color: 'C8102E', font: 'Calibri' }),
              new TextRun({ text: formatFcfa(finalAmount), bold: true, size: 24, color: 'C8102E', font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({ text: 'Arrêté la présente offre à la somme de : ', italic: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: `${capitalizedWords} francs CFA ${taxSuffix}.`, bold: true, size: 20, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { before: 80, after: 80 },
            children: [new TextRun({ text: '3. CONDITIONS D’EXÉCUTION ET DE RÈGLEMENT', bold: true, size: 22, color: '0F172A', font: 'Calibri' })],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: '• Délai d’exécution : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.delai_execution || '30 jours calendaires', size: 20, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: '• Validité de l’offre : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.validite_offre || '30 jours', size: 20, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            spacing: { after: 260 },
            children: [
              new TextRun({ text: '• Conditions de paiement : ', bold: true, size: 20, font: 'Calibri' }),
              new TextRun({ text: offer.conditions_paiement || '40% à la commande, 40% à l’avancement, 20% à la réception', size: 20, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 200 },
            children: [new TextRun({ text: 'La Direction Générale — SB-S GROUP', bold: true, size: 20, font: 'Calibri' })],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(offer.reference_code)}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Ouvre la version PDF officielle prête à imprimer / enregistrer en PDF pour envoi client
 */
export function exportOfferToPdfPrint(offer) {
  const items = Array.isArray(offer.items) ? offer.items : [];
  const applyTva = offer.apply_tva !== undefined ? Boolean(offer.apply_tva) : true;
  const totals = computeClientTotals(items, applyTva, offer.tva_rate ?? 18);
  const finalAmount = applyTva ? totals.montantTtc : totals.montantHt;
  const taxSuffix = applyTva ? 'TTC' : 'Hors Taxes (HTVA)';
  const words = numberToFrenchWords(finalAmount);
  const capitalizedWords = words.charAt(0).toUpperCase() + words.slice(1);
  const dateFormatted = offer.doc_date
    ? new Date(`${String(offer.doc_date).slice(0, 10)}T00:00:00`).toLocaleDateString('fr-FR')
    : new Date().toLocaleDateString('fr-FR');

  const escapeHtml = (v) =>
    String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const rowsHtml = (items.length > 0 ? items : [{ code: '1.1', designation: offer.intitule || 'Prestation BTP', unite: 'FF', quantite: 1, prixUnitaire: 0 }])
    .map((r, i) => {
      const qty = Number(r.quantite) || 0;
      const pu = Number(r.prixUnitaire) || 0;
      const tot = Math.round(qty * pu);
      return `<tr>
        <td>${escapeHtml(r.code || i + 1)}</td>
        <td>${escapeHtml(r.designation)}</td>
        <td style="text-align:center">${escapeHtml(r.unite || 'FF')}</td>
        <td style="text-align:right">${qty.toLocaleString('fr-FR')}</td>
        <td style="text-align:right">${pu.toLocaleString('fr-FR')}</td>
        <td style="text-align:right;font-weight:700">${tot.toLocaleString('fr-FR')}</td>
      </tr>`;
    })
    .join('');

  const win = window.open('', '_blank', 'width=960,height=1100');
  if (!win) {
    alert("Veuillez autoriser l'ouverture de fenêtres pour générer le PDF.");
    return;
  }

  win.document.write(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(offer.reference_code)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 24px; line-height: 1.45; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c8102e; padding-bottom: 14px; margin-bottom: 20px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { height: 54px; width: auto; object-fit: contain; }
    .brand h1 { margin: 0; font-size: 20px; color: #0f172a; letter-spacing: 0.03em; }
    .brand p { margin: 2px 0 0; font-size: 11px; color: #475569; }
    .ref-box { text-align: right; }
    .ref-code { font-size: 15px; font-weight: 800; color: #c8102e; }
    .ref-meta { font-size: 12px; color: #475569; margin-top: 3px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 18px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; font-size: 12.5px; }
    .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; color: #0f172a; border-left: 4px solid #c8102e; padding-left: 8px; margin: 18px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 6px; }
    th { background: #0f172a; color: #fff; padding: 8px 6px; text-align: left; }
    td { border: 1px solid #cbd5e1; padding: 7px 6px; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    .totals { margin-top: 14px; margin-left: auto; width: 320px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 5px 8px; border-bottom: 1px solid #e2e8f0; }
    .totals .grand { background: #0f172a; color: #fff; font-weight: 800; font-size: 14px; border-radius: 4px; margin-top: 4px; }
    .words { margin-top: 14px; font-size: 12.5px; background: #fef2f2; border-left: 3px solid #c8102e; padding: 8px 12px; }
    .conditions { font-size: 12px; margin-top: 10px; }
    .signature { margin-top: 34px; display: flex; justify-content: flex-end; }
    .sig-box { text-align: center; width: 240px; }
    .sig-box .line { margin-top: 46px; border-top: 1px solid #94a3b8; padding-top: 5px; font-size: 11px; color: #475569; }
    .no-print { text-align: right; margin-bottom: 12px; }
    .no-print button { background: #c8102e; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 700; cursor: pointer; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()">Imprimer / Enregistrer en PDF</button>
  </div>
  <div class="header">
    <div class="brand">
      <img src="${window.location.origin}/img/logo-sbs-group.png" alt="SB-S GROUP" onerror="this.style.display='none'" />
      <div>
        <h1>SB-S GROUP</h1>
        <p>Stein Bauer Sénégal Group • Génie Civil, Bâtiment, Charpente & Travaux Publics</p>
        <p>Dakar, Sénégal • www.sbs-group.sn</p>
      </div>
    </div>
    <div class="ref-box">
      <div class="ref-code">${escapeHtml(offer.reference_code)}</div>
      <div class="ref-meta">Date : ${escapeHtml(dateFormatted)}</div>
      <div class="ref-meta">Lieu : ${escapeHtml(offer.location || 'Dakar, Sénégal')}</div>
    </div>
  </div>

  <div class="info-grid">
    <div>
      <strong>Client / Maître d'ouvrage :</strong><br />
      ${escapeHtml(offer.client_name || '—')}<br />
      <span style="color:#475569">${escapeHtml(offer.client_contact || '')}</span>
    </div>
    <div>
      <strong>Objet de l'offre :</strong><br />
      <span style="color:#c8102e;font-weight:700">${escapeHtml(offer.intitule)}</span>
    </div>
  </div>

  ${offer.presentation_technique ? `
    <div class="section-title">1. Méthodologie & Spécifications techniques</div>
    <p style="font-size:12.5px;white-space:pre-line;margin:0">${escapeHtml(offer.presentation_technique)}</p>
  ` : ''}

  <div class="section-title">2. Bordereau des Prix Unitaires & DQE</div>
  <table>
    <thead>
      <tr>
        <th style="width:8%">N°</th>
        <th style="width:46%">Désignation des travaux / prestations</th>
        <th style="width:9%;text-align:center">Unité</th>
        <th style="width:10%;text-align:right">Qté</th>
        <th style="width:13%;text-align:right">P.U. HTVA</th>
        <th style="width:14%;text-align:right">Total HTVA</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="totals">
    <div><span>Montant Total HTVA</span><strong>${formatFcfa(totals.montantHt)}</strong></div>
    ${applyTva ? `<div><span>TVA (${totals.tvaRate}%)</span><strong>${formatFcfa(totals.montantTva)}</strong></div>` : ''}
    <div class="grand"><span>${applyTva ? 'TOTAL TTC' : 'NET À PAYER (HT)'}</span><span>${formatFcfa(finalAmount)}</span></div>
  </div>

  <div class="words">
    Arrêté la présente offre à la somme de : <strong>${escapeHtml(capitalizedWords)} francs CFA ${escapeHtml(taxSuffix)}</strong>.
  </div>

  <div class="section-title">3. Conditions d'exécution et de règlement</div>
  <div class="conditions">
    <div><strong>Délai d'exécution :</strong> ${escapeHtml(offer.delai_execution || '30 jours calendaires')}</div>
    <div><strong>Validité de l'offre :</strong> ${escapeHtml(offer.validite_offre || '30 jours')}</div>
    <div><strong>Conditions de paiement :</strong> ${escapeHtml(offer.conditions_paiement || '40% à la commande, 40% à l’avancement, 20% à la réception')}</div>
  </div>

  <div class="signature">
    <div class="sig-box">
      <strong>Pour SB-S GROUP</strong>
      <div class="line">La Direction Générale — Cachet & Signature</div>
    </div>
  </div>
</body>
</html>`);
  win.document.close();
  setTimeout(() => {
    try { win.focus(); win.print(); } catch { /* ignore */ }
  }, 450);
}

/**
 * Exporte le registre des appels d'offres du lundi en CSV compatible Excel (UTF-8 BOM)
 */
export function exportMondayRegisterCsv(rows = [], label = 'Registre_Offres_SBS_Group') {
  const headers = [
    'N°', 'Année', 'Mois', 'Intitulé', 'Pays et Clients', 'Date Dépôt',
    'Délai Modification', 'Montant HTVA (FCFA)', 'Observations',
    'Offre Envoyée', 'Offre Retenue', 'Contact Client', 'Relance',
  ];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.map(esc).join(';'),
    ...rows.map((r) => [
      r.row_number, r.year, r.month_index, r.intitule, r.client_pays, r.date_depot,
      r.delai_modification, r.montant_htva || 0, r.observations,
      r.offre_envoyee, r.offre_retenue, r.contact_client, r.relance,
    ].map(esc).join(';')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(label)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exporte une offre technique et financière complète au format Excel (.xls compatible MS Excel / LibreOffice)
 */
export function exportOfferToExcel(offer) {
  const items = Array.isArray(offer.items) && offer.items.length > 0
    ? offer.items
    : [{ code: '1.1', designation: offer.intitule || 'Prestation BTP', unite: 'FF', quantite: 1, prixUnitaire: 0 }];
  const applyTva = offer.apply_tva !== undefined ? Boolean(offer.apply_tva) : true;
  const totals = computeClientTotals(items, applyTva, offer.tva_rate ?? 18);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const rowsHtml = items
    .map((r, idx) => {
      const q = Number(r.quantite) || 0;
      const pu = Number(r.prixUnitaire) || 0;
      const tot = Math.round(q * pu);
      return `<tr>
        <td style="border:1px solid #cbd5e1;padding:6px;">${esc(r.code || idx + 1)}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${esc(r.designation || '')}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${esc(r.unite || 'FF')}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;">${q}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;">${pu}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;font-weight:bold;">${tot}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" lang="fr">
<head><meta charset="utf-8" /></head>
<body style="font-family:Calibri,Arial,sans-serif;">
  <table style="border-collapse:collapse;width:100%;">
    <tr><td colspan="6" style="font-size:16pt;font-weight:bold;background:#0A192F;color:#ffffff;padding:10px;">STEIN BAUER SÉNÉGAL GROUP (SB-S GROUP) — ${esc(offer.doc_type || 'OFFRE TECHNIQUE ET FINANCIERE')}</td></tr>
    <tr><td colspan="3" style="padding:6px;"><strong>Référence :</strong> ${esc(offer.reference_code)}</td><td colspan="3" style="padding:6px;"><strong>Date :</strong> ${esc(String(offer.doc_date || '').slice(0, 10))}</td></tr>
    <tr><td colspan="3" style="padding:6px;"><strong>Client :</strong> ${esc(offer.client_name || '—')}</td><td colspan="3" style="padding:6px;"><strong>Site :</strong> ${esc(offer.location || 'Dakar, Sénégal')}</td></tr>
    <tr><td colspan="6" style="padding:6px;"><strong>Objet :</strong> ${esc(offer.intitule || '')}</td></tr>
    <tr><td colspan="6" style="padding:4px;"></td></tr>
    <tr style="background:#0F172A;color:#ffffff;font-weight:bold;">
      <th style="border:1px solid #0F172A;padding:7px;">N°</th>
      <th style="border:1px solid #0F172A;padding:7px;text-align:left;">Désignation des prestations</th>
      <th style="border:1px solid #0F172A;padding:7px;">Unité</th>
      <th style="border:1px solid #0F172A;padding:7px;text-align:right;">Quantité</th>
      <th style="border:1px solid #0F172A;padding:7px;text-align:right;">P.U. HTVA (FCFA)</th>
      <th style="border:1px solid #0F172A;padding:7px;text-align:right;">Total HTVA (FCFA)</th>
    </tr>
    ${rowsHtml}
    <tr>
      <td colspan="5" style="border:1px solid #cbd5e1;padding:7px;text-align:right;font-weight:bold;">Total HTVA</td>
      <td style="border:1px solid #cbd5e1;padding:7px;text-align:right;font-weight:bold;">${totals.montantHt}</td>
    </tr>
    ${applyTva ? `<tr>
      <td colspan="5" style="border:1px solid #cbd5e1;padding:7px;text-align:right;">TVA (${totals.tvaRate}%)</td>
      <td style="border:1px solid #cbd5e1;padding:7px;text-align:right;">${totals.montantTva}</td>
    </tr>` : ''}
    <tr style="background:#FEF2F2;">
      <td colspan="5" style="border:1px solid #cbd5e1;padding:8px;text-align:right;font-weight:bold;color:#C8102E;">${applyTva ? 'TOTAL TTC (FCFA)' : 'TOTAL HTVA (FCFA)'}</td>
      <td style="border:1px solid #cbd5e1;padding:8px;text-align:right;font-weight:bold;color:#C8102E;">${applyTva ? totals.montantTtc : totals.montantHt}</td>
    </tr>
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(offer.reference_code || 'OFFRE_SBS_GROUP')}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Évaluateur sécurisé de formules dans les cellules du suivi journalier
 * Supporte : =10*500, =12000+3500-500, =SOMME(10;20;30), =SUM(10,20), =MOYENNE(10;20)
 */
export function evaluateCellFormula(rawInput) {
  const s = String(rawInput ?? '').trim();
  if (!s) return { value: 0, display: '0', isFormula: false };
  if (!s.startsWith('=')) {
    const cleaned = s.replace(/\s+/g, '').replace(',', '.');
    const num = Number(cleaned);
    if (!Number.isNaN(num)) return { value: num, display: num.toLocaleString('fr-FR'), isFormula: false };
    return { value: 0, display: s, isFormula: false };
  }

  try {
    let expr = s.slice(1).trim().replace(/,/g, '.');
    expr = expr.replace(/(?:SOMME|SUM)\(([^)]+)\)/gi, (_, args) => {
      const nums = args.split(/[;+]/).map((n) => Number(n.trim()) || 0);
      return String(nums.reduce((a, b) => a + b, 0));
    });
    expr = expr.replace(/(?:MOYENNE|AVG|AVERAGE)\(([^)]+)\)/gi, (_, args) => {
      const nums = args.split(/[;]/).map((n) => Number(n.trim())).filter((n) => !Number.isNaN(n));
      return nums.length ? String(nums.reduce((a, b) => a + b, 0) / nums.length) : '0';
    });
    // Strict whitelist: only digits, operators, parentheses, decimal point, spaces
    if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
      return { value: 0, display: 'Err', isFormula: true, error: true };
    }
    const val = Function(`"use strict"; return (${expr});`)();
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      return { value: 0, display: 'Err', isFormula: true, error: true };
    }
    const rounded = Math.round(val * 100) / 100;
    return { value: rounded, display: rounded.toLocaleString('fr-FR'), isFormula: true };
  } catch {
    return { value: 0, display: 'Err', isFormula: true, error: true };
  }
}
