import type {
  ConvertedLineItem,
  InvoiceCalculationResult,
  InvoiceDocumentState,
  InvoiceLineItem,
  InvoiceMetadata,
} from '../types/invoice';
import { amountToInvoiceWords } from './numberToWords';

export const INVOICE_UNITS = ['BOXES', 'NOS', 'CTN', 'SQM', 'KGS'] as const;

export const DEFAULT_DECLARATION =
  'SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING (LUT) WITHOUT PAYMENT OF INTEGRATED TAX (IGST). We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.';

export const EMPTY_METADATA: InvoiceMetadata = {
  exporterName: '',
  exporterAddress: '',
  iec: '',
  pan: '',
  gstin: '',
  lutArn: '',
  invoiceNo: '',
  invoiceDate: new Date().toISOString().slice(0, 10),
  consigneeName: '',
  consigneeAddress: '',
  notifyParty: '',
  portOfLoading: '',
  portOfDischarge: '',
  countryOfOrigin: 'India',
  finalDestination: '',
  containerMarks: '',
  grossWeight: '',
  netWeight: '',
  supplierDetails: '',
  declaration: DEFAULT_DECLARATION,
};

export const SAMPLE_EXPORT_INVOICE: InvoiceDocumentState = {
  mode: 'fob-to-cif',
  seaFreight: '12855.00',
  insurance: '80.00',
  items: [
    {
      id: 'item-1',
      description: 'Vitrified Tiles 600x600mm Glossy (15.5 SQF/Box)',
      hsn: '69072200',
      qtySqf: '9920',
      quantity: '640',
      unit: 'BOXES',
      pricingBasis: 'SQF',
      unitPrice: '0.62',
    },
    {
      id: 'item-2',
      description: 'Moulded Plastic Arm Chairs (Stackable)',
      hsn: '94037000',
      qtySqf: '',
      quantity: '455',
      unit: 'NOS',
      pricingBasis: 'QTY',
      unitPrice: '8.50',
    },
    {
      id: 'item-3',
      description: 'Ceramic Sanitaryware Complete Set (WC + Basin)',
      hsn: '69101000',
      qtySqf: '',
      quantity: '64',
      unit: 'NOS',
      pricingBasis: 'QTY',
      unitPrice: '43.25',
    },
  ],
  metadata: {
    exporterName: 'Gujarat Ceramix & Exports Pvt. Ltd.',
    exporterAddress: 'Plot 14, 8-A National Highway, Morbi - 363642, Gujarat, India',
    iec: 'AAFCG4821K',
    pan: 'AAFCG4821K',
    gstin: '24AAFCG4821K1Z5',
    lutArn: 'AD2403260491827 (FY 2026-27)',
    invoiceNo: 'GCE/EXP/26-27/114',
    invoiceDate: '2026-12-31',
    consigneeName: 'Al Noor Building Materials LLC',
    consigneeAddress: 'Warehouse 12, Al Quoz Industrial Area 3, Dubai, UAE',
    notifyParty: 'Same as Consignee',
    portOfLoading: 'Mundra Port, India (INMUN)',
    portOfDischarge: 'Jebel Ali Port, UAE (AEJEA)',
    countryOfOrigin: 'India',
    finalDestination: 'United Arab Emirates',
    containerMarks: 'MSKU-948217-4 / 1x40ft HC / SEAL: INMUN88412',
    grossWeight: '26,450 KGS',
    netWeight: '25,800 KGS',
    supplierDetails: 'Shreeji Vitrified Works LLP · GSTIN: 24AABFS9032C1Z8 · Morbi, Gujarat',
    declaration: DEFAULT_DECLARATION,
  },
};

export function createBlankLineItem(): InvoiceLineItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    description: '',
    hsn: '',
    qtySqf: '',
    quantity: '',
    unit: 'NOS',
    pricingBasis: 'QTY',
    unitPrice: '',
  };
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function parseNum(raw: string): number {
  const cleaned = raw.replace(/[,$\s]/g, '').trim();
  if (cleaned === '') return 0;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : NaN;
}

export function formatUSD(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(safe));
  return `${safe < 0 ? '-' : ''}$${formatted}`;
}

export function calculateInvoiceProration(
  doc: InvoiceDocumentState
): InvoiceCalculationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const seaFreight = parseNum(doc.seaFreight);
  const insurance = parseNum(doc.insurance);

  if (Number.isNaN(seaFreight) || seaFreight < 0) {
    errors.push('Sea Freight must be a valid non-negative number.');
  }
  if (Number.isNaN(insurance) || insurance < 0) {
    errors.push('Insurance must be a valid non-negative number.');
  }

  const safeFreight = Number.isFinite(seaFreight) && seaFreight >= 0 ? round2(seaFreight) : 0;
  const safeInsurance = Number.isFinite(insurance) && insurance >= 0 ? round2(insurance) : 0;

  interface ParsedRow {
    item: InvoiceLineItem;
    index: number;
    quantity: number;
    qtySqf: number | null;
    billingQty: number;
    unitPrice: number;
    baseAmount: number;
  }

  const parsedRows: ParsedRow[] = [];

  doc.items.forEach((item, idx) => {
    const qty = parseNum(item.quantity);
    const sqfRaw = item.qtySqf.trim() === '' ? null : parseNum(item.qtySqf);
    const price = parseNum(item.unitPrice);

    if (Number.isNaN(qty) || qty < 0) {
      errors.push(`Line ${idx + 1}: Quantity must be a valid non-negative number.`);
      return;
    }
    if (sqfRaw !== null && (Number.isNaN(sqfRaw) || sqfRaw < 0)) {
      errors.push(`Line ${idx + 1}: Quantity SQF must be a valid non-negative number.`);
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      errors.push(`Line ${idx + 1}: Unit price must be a valid non-negative number.`);
      return;
    }

    const useSqf = item.pricingBasis === 'SQF' && sqfRaw !== null && sqfRaw > 0;
    if (item.pricingBasis === 'SQF' && (!sqfRaw || sqfRaw <= 0) && qty > 0) {
      warnings.push(
        `Line ${idx + 1} uses SQF pricing basis but has no SQF entered; falling back to Quantity.`
      );
    }

    const billingQty = useSqf ? sqfRaw : qty;
    const baseAmount = round2(billingQty * price);

    parsedRows.push({
      item,
      index: idx + 1,
      quantity: qty,
      qtySqf: sqfRaw,
      billingQty,
      unitPrice: price,
      baseAmount,
    });
  });

  if (doc.items.length === 0) {
    errors.push('Add at least one line item to calculate invoice proration.');
  }

  const baseSum = round2(parsedRows.reduce((acc, r) => acc + r.baseAmount, 0));
  const totalQuantity = parsedRows.reduce((acc, r) => acc + r.quantity, 0);
  const totalSqf = parsedRows.reduce((acc, r) => acc + (r.qtySqf ?? 0), 0);

  let totalFob = 0;
  let totalCif = 0;
  let multiplier = 0;
  let targetTotal = 0;

  if (doc.mode === 'fob-to-cif') {
    totalFob = baseSum;
    totalCif = round2(totalFob + safeFreight + safeInsurance);
    targetTotal = totalCif;
    multiplier = totalFob > 0 ? totalCif / totalFob : 0;
  } else {
    totalCif = baseSum;
    totalFob = round2(totalCif - safeFreight - safeInsurance);
    targetTotal = totalFob;
    multiplier = totalCif > 0 ? totalFob / totalCif : 0;
    if (totalCif > 0 && totalFob < 0) {
      warnings.push(
        'Sea Freight plus Insurance exceeds the Total CIF line-item sum, producing a negative FOB value.'
      );
    }
  }

  // Prorate each line item proportionally
  const lines: ConvertedLineItem[] = parsedRows.map((row) => {
    const shareRatio = baseSum > 0 ? row.baseAmount / baseSum : 0;
    const convertedAmountRaw = baseSum > 0 ? row.baseAmount * multiplier : 0;
    const convertedAmount = round2(convertedAmountRaw);
    const convertedUnitPriceExact =
      row.billingQty > 0 ? convertedAmountRaw / row.billingQty : 0;
    const convertedUnitPrice =
      row.billingQty > 0 ? round2(convertedAmount / row.billingQty) : 0;

    const allocatedFreight = round2(safeFreight * shareRatio);
    const allocatedInsurance = round2(safeInsurance * shareRatio);

    const fobUnitPrice =
      doc.mode === 'fob-to-cif' ? row.unitPrice : convertedUnitPrice;
    const fobAmount =
      doc.mode === 'fob-to-cif' ? row.baseAmount : convertedAmount;
    const cifUnitPrice =
      doc.mode === 'fob-to-cif' ? convertedUnitPrice : row.unitPrice;
    const cifAmount =
      doc.mode === 'fob-to-cif' ? convertedAmount : row.baseAmount;

    return {
      id: row.item.id,
      index: row.index,
      description: row.item.description || `Item ${row.index}`,
      hsn: row.item.hsn || '—',
      qtySqf: row.qtySqf,
      quantity: row.quantity,
      unit: row.item.unit,
      pricingBasis: row.item.pricingBasis,
      billingQty: row.billingQty,
      originalUnitPrice: row.unitPrice,
      originalAmount: row.baseAmount,
      convertedUnitPrice,
      convertedUnitPriceExact,
      convertedAmountRaw,
      convertedAmount,
      fobUnitPrice,
      fobAmount,
      cifUnitPrice,
      cifAmount,
      allocatedFreight,
      allocatedInsurance,
      unitDelta: round2(cifUnitPrice - fobUnitPrice),
      sharePct: shareRatio * 100,
    };
  });

  const sumRoundedConverted = round2(
    lines.reduce((acc, l) => acc + l.convertedAmount, 0)
  );
  const roundOff =
    baseSum > 0 ? round2(targetTotal - sumRoundedConverted) : 0;

  if (Math.abs(roundOff) > 0 && Math.abs(roundOff) <= 0.1) {
    warnings.push(
      `A rounding variance of ${roundOff >= 0 ? '+' : ''}${formatUSD(roundOff)} is shown in the Round Off line so the invoice reconciles exactly to ${formatUSD(targetTotal)}.`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    mode: doc.mode,
    lines,
    totalFob,
    totalCif,
    seaFreight: safeFreight,
    insurance: safeInsurance,
    multiplier,
    sumRoundedConverted,
    roundOff,
    targetTotal,
    amountInWords: amountToInvoiceWords(totalCif, 'USD'),
    fobAmountInWords: amountToInvoiceWords(totalFob, 'USD'),
    totalQuantity,
    totalSqf,
  };
}
