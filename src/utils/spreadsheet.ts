import * as XLSX from 'xlsx';
import type {
  InvoiceDocumentState,
  InvoiceLineItem,
  InvoiceMetadata,
  InvoiceMode,
  InvoiceUnit,
} from '../types/invoice';
import { DEFAULT_DECLARATION, EMPTY_METADATA, INVOICE_UNITS } from './invoiceMath';

export interface ParsedSpreadsheetResult {
  document: InvoiceDocumentState;
  detectedMode: InvoiceMode;
  detectedRowsCount: number;
  sheetName: string;
  notes: string[];
}

function normalizeCell(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\s+/g, ' ').trim();
}

function parseNumericCell(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = normalizeCell(val)
    .replace(/US\$|\$|USD|INR|₹|EUR|€|,|\s/gi, '')
    .trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function normalizeUnit(raw: string): InvoiceUnit {
  const up = raw.toUpperCase().trim();
  if (up.includes('BOX')) return 'BOXES';
  if (up.includes('CTN') || up.includes('CARTON')) return 'CTN';
  if (up.includes('SQM') || up.includes('SQ.M')) return 'SQM';
  if (up.includes('KG')) return 'KGS';
  if (up.includes('NO') || up.includes('PC') || up.includes('SET')) return 'NOS';
  return (INVOICE_UNITS.includes(up as InvoiceUnit) ? up : 'NOS') as InvoiceUnit;
}

function extractValueAfterLabel(rowText: string, regex: RegExp): string | null {
  const match = rowText.match(regex);
  if (!match) return null;
  const val = (match[1] || '').replace(/^[:\s-]+/, '').trim();
  return val || null;
}

export async function parseCommercialInvoiceFile(
  file: File
): Promise<ParsedSpreadsheetResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('The uploaded file does not contain any worksheets.');
  }
  const sheet = workbook.Sheets[sheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    raw: true,
  });

  if (rows.length === 0) {
    throw new Error('The uploaded sheet appears to be empty.');
  }

  const notes: string[] = [];

  // 1. Detect table header row
  let headerRowIdx = -1;
  let colMap = {
    desc: -1,
    hsn: -1,
    sqf: -1,
    qty: -1,
    unit: -1,
    price: -1,
    amount: -1,
  };

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    const lowered = row.map((c) => normalizeCell(c).toLowerCase());
    const joined = lowered.join(' ');
    if (
      /(description|goods|particulars|item)/.test(joined) &&
      /(qty|quantity|nos|boxes)/.test(joined) &&
      /(price|rate|amount|usd|us\$)/.test(joined)
    ) {
      headerRowIdx = r;
      lowered.forEach((cell, idx) => {
        if (colMap.desc === -1 && /(description|goods|particulars|item name)/.test(cell)) {
          colMap.desc = idx;
        } else if (colMap.hsn === -1 && /hsn|hs code|tariff/.test(cell)) {
          colMap.hsn = idx;
        } else if (colMap.sqf === -1 && /sqf|sq\.?\s*ft|area/.test(cell)) {
          colMap.sqf = idx;
        } else if (colMap.qty === -1 && /(^qty|quantity|total qty)/.test(cell) && !/sqf/.test(cell)) {
          colMap.qty = idx;
        } else if (colMap.unit === -1 && /\bunit\b|uom/.test(cell)) {
          colMap.unit = idx;
        } else if (colMap.price === -1 && /(price|rate)/.test(cell) && !/amount/.test(cell)) {
          colMap.price = idx;
        } else if (colMap.amount === -1 && /(amount|total value|value)/.test(cell)) {
          colMap.amount = idx;
        }
      });
      break;
    }
  }

  if (headerRowIdx === -1) {
    throw new Error(
      'Could not automatically detect the line-item table header. Ensure columns include Description, Quantity, and Price/Rate.'
    );
  }

  // Detect if header hints FOB or CIF
  const headerJoined = rows[headerRowIdx].map((c) => normalizeCell(c).toLowerCase()).join(' ');
  let detectedMode: InvoiceMode = headerJoined.includes('cif') ? 'cif-to-fob' : 'fob-to-cif';

  // 2. Scan surrounding header metadata rows (above table header)
  const metadata: InvoiceMetadata = {
    ...EMPTY_METADATA,
    declaration: DEFAULT_DECLARATION,
    preservedHeaderNotes: [],
    preservedFooterNotes: [],
  };

  for (let r = 0; r < headerRowIdx; r++) {
    const cells = rows[r].map(normalizeCell).filter(Boolean);
    if (cells.length === 0) continue;
    const line = cells.join(' | ');
    metadata.preservedHeaderNotes?.push(line);

    const iec = extractValueAfterLabel(line, /\bIEC(?:\s*(?:NO\.?|CODE))?[:\s-]*([A-Z0-9]{6,15})/i);
    if (iec && !metadata.iec) metadata.iec = iec;

    const pan = extractValueAfterLabel(line, /\bPAN(?:\s*NO\.?)?[:\s-]*([A-Z]{5}[0-9]{4}[A-Z])/i);
    if (pan && !metadata.pan) metadata.pan = pan;

    const gstin = extractValueAfterLabel(line, /\bGSTIN?(?:\s*NO\.?)?[:\s-]*([0-9A-Z]{15})/i);
    if (gstin && !metadata.gstin) metadata.gstin = gstin;

    const lut = extractValueAfterLabel(line, /\b(?:LUT|ARN)(?:\s*(?:NO\.?|REF))?[:\s-]*([^|]+)/i);
    if (lut && !metadata.lutArn) metadata.lutArn = lut;

    const invNo = extractValueAfterLabel(line, /\bINVOICE\s*(?:NO\.?|NUMBER)[:\s-]*([^|]+)/i);
    if (invNo && !metadata.invoiceNo) metadata.invoiceNo = invNo;

    const invDate = extractValueAfterLabel(line, /\b(?:INVOICE\s*)?DATE[:\s-]*([^|]+)/i);
    if (invDate && !metadata.invoiceDate) metadata.invoiceDate = invDate;

    const pol = extractValueAfterLabel(line, /\bPORT\s+OF\s+LOADING[:\s-]*([^|]+)/i);
    if (pol && !metadata.portOfLoading) metadata.portOfLoading = pol;

    const pod = extractValueAfterLabel(line, /\bPORT\s+OF\s+DISCHARGE[:\s-]*([^|]+)/i);
    if (pod && !metadata.portOfDischarge) metadata.portOfDischarge = pod;

    const consignee = extractValueAfterLabel(line, /\bCONSIGNEE[:\s-]*([^|]+)/i);
    if (consignee && !metadata.consigneeName) metadata.consigneeName = consignee;

    const notify = extractValueAfterLabel(line, /\bNOTIFY\s+PARTY[:\s-]*([^|]+)/i);
    if (notify && !metadata.notifyParty) metadata.notifyParty = notify;

    const container = extractValueAfterLabel(line, /\bCONTAINER(?:\s*NO\.?|\/MARKS)?[:\s-]*([^|]+)/i);
    if (container && !metadata.containerMarks) metadata.containerMarks = container;

    const gross = extractValueAfterLabel(line, /\bGROSS\s*(?:WT|WEIGHT)[:\s-]*([^|]+)/i);
    if (gross && !metadata.grossWeight) metadata.grossWeight = gross;

    const net = extractValueAfterLabel(line, /\bNET\s*(?:WT|WEIGHT)[:\s-]*([^|]+)/i);
    if (net && !metadata.netWeight) metadata.netWeight = net;

    const exporter = extractValueAfterLabel(line, /\bEXPORTER[:\s-]*([^|]+)/i);
    if (exporter && !metadata.exporterName) metadata.exporterName = exporter;
    else if (!metadata.exporterName && r === 0 && !/commercial\s+invoice/i.test(cells[0])) {
      metadata.exporterName = cells[0];
    }
  }

  // 3. Parse line items until summary row
  const items: InvoiceLineItem[] = [];
  let footerStartIdx = rows.length;
  const summaryStopRegex =
    /^(total|sub\s*-?\s*total|fob\b|cif\b|cfr\b|sea\s*freight|ocean\s*freight|freight|insurance|round\s*off|amount\s+in\s+words|declaration)/i;

  for (let r = headerRowIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    const rawDesc = colMap.desc >= 0 ? normalizeCell(row[colMap.desc]) : '';
    const allCells = row.map(normalizeCell).filter(Boolean);
    if (allCells.length === 0) continue;

    const firstNonEmpty = allCells[0];
    const rowJoined = allCells.join(' ');
    if (
      summaryStopRegex.test(firstNonEmpty) ||
      summaryStopRegex.test(rawDesc) ||
      /(sea\s*freight|ocean\s*freight|total\s+cif|total\s+fob|amount\s+in\s+words|supplier\s+details)/i.test(
        rowJoined
      )
    ) {
      footerStartIdx = r;
      break;
    }

    const qty = colMap.qty >= 0 ? parseNumericCell(row[colMap.qty]) : null;
    const sqf = colMap.sqf >= 0 ? parseNumericCell(row[colMap.sqf]) : null;
    const price = colMap.price >= 0 ? parseNumericCell(row[colMap.price]) : null;
    const amount = colMap.amount >= 0 ? parseNumericCell(row[colMap.amount]) : null;

    if (!rawDesc && !qty && !sqf) continue;

    const hsn = colMap.hsn >= 0 ? normalizeCell(row[colMap.hsn]) : '';
    const unitRaw = colMap.unit >= 0 ? normalizeCell(row[colMap.unit]) : 'NOS';
    const unit = normalizeUnit(unitRaw);

    // Infer whether SQF or QTY drives line amount if both exist
    let pricingBasis: 'QTY' | 'SQF' = 'QTY';
    let resolvedPrice = price ?? 0;
    if (sqf && sqf > 0 && amount && amount > 0 && price && price > 0) {
      const sqfDiff = Math.abs(sqf * price - amount);
      const qtyDiff = qty && qty > 0 ? Math.abs(qty * price - amount) : Infinity;
      if (sqfDiff < qtyDiff) pricingBasis = 'SQF';
    } else if ((!price || price === 0) && amount && amount > 0 && qty && qty > 0) {
      resolvedPrice = Math.round((amount / qty) * 100) / 100;
    }

    items.push({
      id: `upload-${r}-${Math.random().toString(36).slice(2, 6)}`,
      description: rawDesc || `Item ${items.length + 1}`,
      hsn: hsn.replace(/\.0$/, ''),
      qtySqf: sqf !== null && sqf > 0 ? String(sqf) : '',
      quantity: qty !== null ? String(qty) : '',
      unit,
      pricingBasis,
      unitPrice: resolvedPrice > 0 ? String(resolvedPrice) : '',
    });
  }

  // 4. Parse summary fields & footer notes
  let seaFreight = '';
  let insurance = '';
  let foundFobFirst = false;
  let foundCifFirst = false;

  for (let r = footerStartIdx; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    const cells = row.map(normalizeCell).filter(Boolean);
    if (cells.length === 0) continue;
    const line = cells.join(' | ');
    metadata.preservedFooterNotes?.push(line);

    // Find numeric value in row (typically rightmost numeric cell)
    let numericVal: number | null = null;
    for (let c = row.length - 1; c >= 0; c--) {
      const n = parseNumericCell(row[c]);
      if (n !== null && n >= 0) {
        numericVal = n;
        break;
      }
    }

    const low = line.toLowerCase();
    if (/(sea\s*freight|ocean\s*freight|\bfreight\b)/.test(low) && numericVal !== null && !seaFreight) {
      seaFreight = numericVal.toFixed(2);
    } else if (/\binsurance\b/.test(low) && numericVal !== null && !insurance) {
      insurance = numericVal.toFixed(2);
    } else if (/\bfob\b/.test(low) && !foundCifFirst) {
      foundFobFirst = true;
    } else if (/\bcif\b/.test(low) && !foundFobFirst) {
      foundCifFirst = true;
    }

    if (/\bsupplier\b/.test(low) && !metadata.supplierDetails) {
      metadata.supplierDetails = line.replace(/^supplier[^:|]*[:|-]?\s*/i, '').trim();
    }
    if (/\bdeclaration\b/.test(low)) {
      const decl = line.replace(/^declaration[:\s-]*/i, '').trim();
      if (decl.length > 20) metadata.declaration = decl;
    }
    const gstinFooter = extractValueAfterLabel(line, /\bGSTIN?(?:\s*NO\.?)?[:\s-]*([0-9A-Z]{15})/i);
    if (gstinFooter && !metadata.gstin) metadata.gstin = gstinFooter;
    const lutFooter = extractValueAfterLabel(line, /\b(?:LUT|ARN)(?:\s*NO\.?)?[:\s-]*([^|]+)/i);
    if (lutFooter && !metadata.lutArn) metadata.lutArn = lutFooter;
  }

  if (foundCifFirst) {
    detectedMode = 'cif-to-fob';
  }

  if (items.length === 0) {
    throw new Error(
      'Header row found, but no valid product line items could be extracted below it.'
    );
  }

  notes.push(`Detected ${items.length} line items from worksheet "${sheetName}".`);
  if (seaFreight) notes.push(`Extracted Sea Freight: $${seaFreight}.`);
  if (insurance) notes.push(`Extracted Insurance: $${insurance}.`);
  if (metadata.iec || metadata.gstin || metadata.lutArn) {
    notes.push('Preserved Indian export metadata (IEC/GSTIN/LUT/Port details).');
  }

  return {
    document: {
      mode: detectedMode,
      items,
      seaFreight,
      insurance,
      metadata,
    },
    detectedMode,
    detectedRowsCount: items.length,
    sheetName,
    notes,
  };
}

export function downloadSampleExcelTemplate(): void {
  const aoa: (string | number)[][] = [
    ['COMMERCIAL INVOICE (FOB SAMPLE TEMPLATE)'],
    ['Exporter: Gujarat Ceramix & Exports Pvt. Ltd.', '', '', '', 'Invoice No: GCE/EXP/26-27/114', '', 'Date: 2026-12-31'],
    ['IEC: AAFCG4821K', 'PAN: AAFCG4821K', 'GSTIN: 24AAFCG4821K1Z5', '', 'LUT / ARN: AD2403260491827'],
    ['Consignee: Al Noor Building Materials LLC, Dubai, UAE', '', '', '', 'Notify Party: Same as Consignee'],
    ['Port of Loading: Mundra Port, India (INMUN)', '', '', '', 'Port of Discharge: Jebel Ali Port, UAE (AEJEA)'],
    ['Container: MSKU-948217-4 / 1x40ft HC', '', 'Gross Weight: 26,450 KGS', '', 'Net Weight: 25,800 KGS'],
    [],
    ['Description of Goods', 'HSN Code', 'Quantity SQF', 'Quantity', 'Unit', 'FOB Price US$', 'Amount USD'],
    ['Vitrified Tiles 600x600mm Glossy (15.5 SQF/Box)', '69072200', 9920, 640, 'BOXES', 0.62, 6150.4],
    ['Moulded Plastic Arm Chairs (Stackable)', '94037000', '', 455, 'NOS', 8.5, 3867.5],
    ['Ceramic Sanitaryware Complete Set (WC + Basin)', '69101000', '', 64, 'NOS', 43.25, 2768.0],
    [],
    ['', '', '', '', '', 'TOTAL FOB US$', 12785.9],
    ['', '', '', '', '', 'Sea Freight US$', 12855.0],
    ['', '', '', '', '', 'Insurance US$', 80.0],
    ['', '', '', '', '', 'TOTAL CIF VALUE US$', 25720.9],
    [],
    ['Supplier Details: Shreeji Vitrified Works LLP | GSTIN: 24AABFS9032C1Z8 | Morbi, Gujarat'],
    ['Declaration: SUPPLY MEANT FOR EXPORT UNDER LUT WITHOUT PAYMENT OF IGST.'],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [
    { wch: 44 },
    { wch: 13 },
    { wch: 14 },
    { wch: 11 },
    { wch: 10 },
    { wch: 15 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Commercial Invoice');
  XLSX.writeFile(wb, 'Sample-Export-FOB-Invoice.xlsx');
}
