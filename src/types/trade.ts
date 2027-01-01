export type CalculationMode = 'fob-to-cif' | 'cif-to-fob';

export type InsuranceMode = 'percentage' | 'fixed';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'AED' | 'CNY';

export type ShipmentUnit = 'Pieces' | 'Kg' | 'Metric Tonnes' | 'Containers';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  defaultRateFromUSD: number;
}

export interface CalculatorState {
  mode: CalculationMode;
  includeExw: boolean;
  // Base price input: represents FOB in fob-to-cif (when includeExw is false), or CIF in cif-to-fob
  basePrice: string;
  // Optional EXW -> FOB build-up fields
  exwPrice: string;
  inlandFreight: string;
  originHandling: string;
  exportCustoms: string;
  // Main carriage
  freightCost: string;
  // Insurance
  insuranceMode: InsuranceMode;
  insuranceFixed: string;
  insuranceRate: string;
  insuranceUplift: string;
  // Currency & Conversion
  currency: CurrencyCode;
  showSecondaryCurrency: boolean;
  secondaryCurrency: CurrencyCode;
  exchangeRate: string;
  // Shipment Quantity
  quantity: string;
  unit: ShipmentUnit;
  // Optional commercial quote details
  quoteRef: string;
  originPort: string;
  destinationPort: string;
  goodsDescription: string;
}

export interface CalculationErrors {
  basePrice?: string;
  exwPrice?: string;
  inlandFreight?: string;
  originHandling?: string;
  exportCustoms?: string;
  freightCost?: string;
  insuranceFixed?: string;
  insuranceRate?: string;
  insuranceUplift?: string;
  exchangeRate?: string;
  quantity?: string;
  general?: string;
}

export interface BreakdownItem {
  key: 'fob' | 'freight' | 'insurance';
  label: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface CalculationResult {
  isValid: boolean;
  hasInputs: boolean;
  errors: CalculationErrors;
  warnings: string[];
  mode: CalculationMode;
  includeExw: boolean;
  exw: number;
  originTotal: number;
  inlandFreight: number;
  originHandling: number;
  exportCustoms: number;
  fob: number;
  freight: number;
  cfr: number;
  insurance: number;
  insuredValue: number | null;
  effectiveInsuranceRate: number | null;
  cif: number;
  quantity: number | null;
  unit: ShipmentUnit;
  perUnit: {
    exw: number;
    fob: number;
    freight: number;
    cfr: number;
    insurance: number;
    cif: number;
  } | null;
  secondary: {
    currency: CurrencyCode;
    rate: number;
    exw: number;
    fob: number;
    freight: number;
    cfr: number;
    insurance: number;
    cif: number;
  } | null;
  shares: BreakdownItem[];
}
