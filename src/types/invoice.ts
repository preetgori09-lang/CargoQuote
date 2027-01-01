export type InvoiceMode = 'fob-to-cif' | 'cif-to-fob';

export type InvoiceUnit = 'BOXES' | 'NOS' | 'CTN' | 'SQM' | 'KGS';

export type PricingBasis = 'QTY' | 'SQF';

export interface InvoiceLineItem {
  id: string;
  description: string;
  hsn: string;
  qtySqf: string; // Optional area in SQF (e.g. vitrified tiles)
  quantity: string;
  unit: InvoiceUnit;
  pricingBasis: PricingBasis;
  unitPrice: string; // FOB unit price in fob-to-cif mode, CIF unit price in cif-to-fob mode
}

export interface InvoiceMetadata {
  exporterName: string;
  exporterAddress: string;
  iec: string;
  pan: string;
  gstin: string;
  lutArn: string;
  invoiceNo: string;
  invoiceDate: string;
  consigneeName: string;
  consigneeAddress: string;
  notifyParty: string;
  portOfLoading: string;
  portOfDischarge: string;
  countryOfOrigin: string;
  finalDestination: string;
  containerMarks: string;
  grossWeight: string;
  netWeight: string;
  supplierDetails: string;
  declaration: string;
  // Preserved raw non-table rows from uploaded Excel/CSV files
  preservedHeaderNotes?: string[];
  preservedFooterNotes?: string[];
}

export interface InvoiceDocumentState {
  mode: InvoiceMode;
  items: InvoiceLineItem[];
  seaFreight: string;
  insurance: string;
  metadata: InvoiceMetadata;
}

export interface ConvertedLineItem {
  id: string;
  index: number;
  description: string;
  hsn: string;
  qtySqf: number | null;
  quantity: number;
  unit: InvoiceUnit;
  pricingBasis: PricingBasis;
  billingQty: number;
  // Original entered values (FOB in Mode A, CIF in Mode B)
  originalUnitPrice: number;
  originalAmount: number;
  // Converted values (CIF in Mode A, FOB in Mode B)
  convertedUnitPrice: number; // Rounded to 2 decimals for invoice display
  convertedUnitPriceExact: number; // Full precision before rounding
  convertedAmountRaw: number;
  convertedAmount: number; // Reconciled to 2 decimals
  // Explicit FOB & CIF columns for comparison views
  fobUnitPrice: number;
  fobAmount: number;
  cifUnitPrice: number;
  cifAmount: number;
  // Allocated freight & insurance share for this SKU
  allocatedFreight: number;
  allocatedInsurance: number;
  unitDelta: number; // CIF unit - FOB unit
  sharePct: number; // % of total base value
}

export interface InvoiceCalculationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  mode: InvoiceMode;
  lines: ConvertedLineItem[];
  totalFob: number;
  totalCif: number;
  seaFreight: number;
  insurance: number;
  multiplier: number; // Total CIF / Total FOB in Mode A, Total FOB / Total CIF in Mode B
  sumRoundedConverted: number;
  roundOff: number; // Variance to reconcile rounded line sums to target total
  targetTotal: number;
  amountInWords: string;
  fobAmountInWords: string;
  totalQuantity: number;
  totalSqf: number;
}
