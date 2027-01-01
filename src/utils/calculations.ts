import type {
  CalculatorState,
  CalculationErrors,
  CalculationResult,
  CurrencyCode,
  CurrencyMeta,
} from '../types/trade';

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', defaultRateFromUSD: 1 },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', defaultRateFromUSD: 84.5 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'en-IE', defaultRateFromUSD: 0.92 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', defaultRateFromUSD: 0.79 },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham', locale: 'en-AE', defaultRateFromUSD: 3.67 },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN', defaultRateFromUSD: 7.24 },
};

export const CURRENCY_LIST: CurrencyMeta[] = Object.values(CURRENCIES);

export const SHIPMENT_UNITS = ['Pieces', 'Kg', 'Metric Tonnes', 'Containers'] as const;

export const INITIAL_STATE: CalculatorState = {
  mode: 'fob-to-cif',
  includeExw: false,
  basePrice: '',
  exwPrice: '',
  inlandFreight: '',
  originHandling: '',
  exportCustoms: '',
  freightCost: '',
  insuranceMode: 'percentage',
  insuranceFixed: '',
  insuranceRate: '0.30',
  insuranceUplift: '110',
  currency: 'USD',
  showSecondaryCurrency: false,
  secondaryCurrency: 'INR',
  exchangeRate: '84.50',
  quantity: '',
  unit: 'Pieces',
  quoteRef: '',
  originPort: '',
  destinationPort: '',
  goodsDescription: '',
};

export const SAMPLE_SHIPMENT: CalculatorState = {
  mode: 'fob-to-cif',
  includeExw: false,
  basePrice: '48000',
  exwPrice: '45400',
  inlandFreight: '1400',
  originHandling: '850',
  exportCustoms: '350',
  freightCost: '3400',
  insuranceMode: 'percentage',
  insuranceFixed: '185',
  insuranceRate: '0.35',
  insuranceUplift: '110',
  currency: 'USD',
  showSecondaryCurrency: true,
  secondaryCurrency: 'INR',
  exchangeRate: '84.50',
  quantity: '1200',
  unit: 'Pieces',
  quoteRef: 'CQ-2026-0418',
  originPort: 'Nhava Sheva (INNSA)',
  destinationPort: 'Rotterdam (NLRTM)',
  goodsDescription: 'Industrial Stainless Steel Gate Valves (1x40ft HC)',
};

export const WORKED_EXAMPLE_SHIPMENT: CalculatorState = {
  mode: 'fob-to-cif',
  includeExw: true,
  basePrice: '50000',
  exwPrice: '47200',
  inlandFreight: '1550',
  originHandling: '900',
  exportCustoms: '350',
  freightCost: '3500',
  insuranceMode: 'percentage',
  insuranceFixed: '200',
  insuranceRate: '0.30',
  insuranceUplift: '110',
  currency: 'USD',
  showSecondaryCurrency: false,
  secondaryCurrency: 'EUR',
  exchangeRate: '0.92',
  quantity: '500',
  unit: 'Pieces',
  quoteRef: 'EX-2026-VALVES',
  originPort: 'Nhava Sheva (INNSA)',
  destinationPort: 'Rotterdam (NLRTM)',
  goodsDescription: 'Precision Machined Industrial Valves (1x40ft FCL)',
};

export function suggestExchangeRate(from: CurrencyCode, to: CurrencyCode): string {
  if (from === to) return '1.00';
  const rate = CURRENCIES[to].defaultRateFromUSD / CURRENCIES[from].defaultRateFromUSD;
  if (rate >= 10) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  return rate.toFixed(4);
}

function parseField(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return 0;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : NaN;
}

export function formatCurrency(amount: number, code: CurrencyCode, decimals = 2): string {
  const meta = CURRENCIES[code];
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safeAmount);
  const formatted = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  const prefix = safeAmount < 0 ? '-' : '';
  return `${prefix}${meta.symbol}${formatted}`;
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0.00%';
  return `${value.toFixed(decimals)}%`;
}

export function calculateTradePricing(state: CalculatorState): CalculationResult {
  const errors: CalculationErrors = {};
  const warnings: string[] = [];

  const isExwActive = state.mode === 'fob-to-cif' && state.includeExw;

  const baseRaw = parseField(state.basePrice);
  const exwRaw = parseField(state.exwPrice);
  const inlandRaw = parseField(state.inlandFreight);
  const originHandlingRaw = parseField(state.originHandling);
  const exportCustomsRaw = parseField(state.exportCustoms);
  const freightRaw = parseField(state.freightCost);
  const fixedInsRaw = parseField(state.insuranceFixed);
  const rateRaw = parseField(state.insuranceRate);
  const upliftRaw = parseField(state.insuranceUplift);
  const quantityRaw = parseField(state.quantity);
  const fxRaw = parseField(state.exchangeRate);

  const validateNonNeg = (val: number, field: keyof CalculationErrors, label: string): number => {
    if (Number.isNaN(val)) {
      errors[field] = `Enter a valid number for ${label}.`;
      return 0;
    }
    if (val < 0) {
      errors[field] = `${label} cannot be negative.`;
      return 0;
    }
    return val;
  };

  let fob = 0;
  let cif = 0;
  let cfr = 0;
  let insurance = 0;
  let insuredValue: number | null = null;
  let effectiveInsuranceRate: number | null = null;
  let exw = 0;
  let inlandFreight = 0;
  let originHandling = 0;
  let exportCustoms = 0;

  if (isExwActive) {
    exw = validateNonNeg(exwRaw, 'exwPrice', 'Ex-Works price');
    inlandFreight = validateNonNeg(inlandRaw, 'inlandFreight', 'Inland freight');
    originHandling = validateNonNeg(originHandlingRaw, 'originHandling', 'Origin handling');
    exportCustoms = validateNonNeg(exportCustomsRaw, 'exportCustoms', 'Export customs');
  } else {
    validateNonNeg(baseRaw, 'basePrice', state.mode === 'fob-to-cif' ? 'FOB value' : 'CIF value');
  }

  const freight = validateNonNeg(freightRaw, 'freightCost', 'International freight');

  let insuranceRate = 0;
  let insuranceUplift = 110;
  let fixedInsurance = 0;

  if (state.insuranceMode === 'fixed') {
    fixedInsurance = validateNonNeg(fixedInsRaw, 'insuranceFixed', 'Insurance amount');
  } else {
    insuranceRate = validateNonNeg(rateRaw, 'insuranceRate', 'Insurance rate');
    if (insuranceRate >= 100) {
      errors.insuranceRate = 'Insurance rate must be less than 100%.';
    }
    if (Number.isNaN(upliftRaw) || state.insuranceUplift.trim() === '') {
      errors.insuranceUplift = 'Enter an uplift between 100% and 120%.';
    } else if (upliftRaw < 100 || upliftRaw > 120) {
      errors.insuranceUplift = 'Standard Incoterms uplift must be between 100% and 120%.';
    } else {
      insuranceUplift = upliftRaw;
    }

    if (!errors.insuranceRate && !errors.insuranceUplift) {
      effectiveInsuranceRate = (insuranceRate / 100) * (insuranceUplift / 100);
      if (effectiveInsuranceRate >= 1) {
        errors.insuranceRate = 'Combined rate and uplift must remain below 100%.';
      }
    }
  }

  let validQuantity: number | null = null;
  if (state.quantity.trim() !== '') {
    if (Number.isNaN(quantityRaw) || quantityRaw <= 0) {
      errors.quantity = 'Quantity must be greater than 0.';
    } else {
      validQuantity = quantityRaw;
    }
  }

  let validFxRate: number | null = null;
  if (state.showSecondaryCurrency) {
    if (state.exchangeRate.trim() === '' || Number.isNaN(fxRaw) || fxRaw <= 0) {
      errors.exchangeRate = 'Enter a positive exchange rate.';
    } else {
      validFxRate = fxRaw;
    }
  }

  const hasInputs = isExwActive
    ? state.exwPrice.trim() !== '' ||
      state.inlandFreight.trim() !== '' ||
      state.originHandling.trim() !== '' ||
      state.exportCustoms.trim() !== '' ||
      state.freightCost.trim() !== ''
    : state.basePrice.trim() !== '' || state.freightCost.trim() !== '';

  const originTotal = inlandFreight + originHandling + exportCustoms;

  if (Object.keys(errors).length === 0) {
    if (state.mode === 'fob-to-cif') {
      fob = isExwActive ? exw + originTotal : baseRaw;
      cfr = fob + freight;

      if (state.insuranceMode === 'fixed') {
        insurance = fixedInsurance;
        cif = cfr + insurance;
        insuredValue = cif > 0 ? cif * 1.1 : null;
      } else {
        const eff = effectiveInsuranceRate ?? 0;
        cif = cfr / (1 - eff);
        insurance = cif - cfr;
        insuredValue = cif * (insuranceUplift / 100);
      }
    } else {
      // Reverse Mode: CIF -> FOB
      cif = baseRaw;
      if (state.insuranceMode === 'fixed') {
        insurance = fixedInsurance;
        insuredValue = cif > 0 ? cif * 1.1 : null;
      } else {
        const eff = effectiveInsuranceRate ?? 0;
        insurance = cif * eff;
        insuredValue = cif * (insuranceUplift / 100);
      }
      cfr = cif - insurance;
      fob = cif - freight - insurance;

      if (fob < 0 && hasInputs) {
        warnings.push(
          'Freight plus insurance exceeds the entered CIF value, resulting in a negative FOB price. Check your cost inputs.'
        );
      }
    }
  }

  const isValid = Object.keys(errors).length === 0;

  const perUnit =
    isValid && validQuantity !== null && validQuantity > 0
      ? {
          exw: exw / validQuantity,
          fob: fob / validQuantity,
          freight: freight / validQuantity,
          cfr: cfr / validQuantity,
          insurance: insurance / validQuantity,
          cif: cif / validQuantity,
        }
      : null;

  const secondary =
    isValid && state.showSecondaryCurrency && validFxRate !== null
      ? {
          currency: state.secondaryCurrency,
          rate: validFxRate,
          exw: exw * validFxRate,
          fob: fob * validFxRate,
          freight: freight * validFxRate,
          cfr: cfr * validFxRate,
          insurance: insurance * validFxRate,
          cif: cif * validFxRate,
        }
      : null;

  // Percentage shares relative to total CIF (safe when cif > 0)
  const shareBase = isValid && cif > 0 ? Math.max(fob, 0) + freight + insurance : 0;
  const fobPct = shareBase > 0 ? (Math.max(fob, 0) / shareBase) * 100 : 0;
  const freightPct = shareBase > 0 ? (freight / shareBase) * 100 : 0;
  const insurancePct = shareBase > 0 ? (insurance / shareBase) * 100 : 0;

  const shares = [
    {
      key: 'fob' as const,
      label: isExwActive ? 'Goods & Origin (FOB)' : 'Goods Value (FOB)',
      amount: fob,
      percentage: fobPct,
      color: '#0F172A',
    },
    {
      key: 'freight' as const,
      label: 'International Freight',
      amount: freight,
      percentage: freightPct,
      color: '#0284C7',
    },
    {
      key: 'insurance' as const,
      label: 'Marine Insurance',
      amount: insurance,
      percentage: insurancePct,
      color: '#0D9488',
    },
  ];

  return {
    isValid,
    hasInputs,
    errors,
    warnings,
    mode: state.mode,
    includeExw: isExwActive,
    exw,
    originTotal,
    inlandFreight,
    originHandling,
    exportCustoms,
    fob,
    freight,
    cfr,
    insurance,
    insuredValue,
    effectiveInsuranceRate,
    cif,
    quantity: validQuantity,
    unit: state.unit,
    perUnit,
    secondary,
    shares,
  };
}

export function buildQuoteSummaryText(state: CalculatorState, result: CalculationResult): string {
  const c = state.currency;
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const lines: string[] = [
    `CARGOQUOTE — INCOTERMS 2020 PRICING ESTIMATE`,
    `Date: ${dateStr}`,
  ];

  if (state.quoteRef.trim()) lines.push(`Reference: ${state.quoteRef.trim()}`);
  if (state.goodsDescription.trim()) lines.push(`Goods: ${state.goodsDescription.trim()}`);
  if (state.originPort.trim() || state.destinationPort.trim()) {
    lines.push(
      `Route: ${state.originPort.trim() || 'Origin'} → ${state.destinationPort.trim() || 'Destination'}`
    );
  }

  lines.push(`Mode: ${state.mode === 'fob-to-cif' ? 'FOB to CIF' : 'CIF to FOB'}`);
  lines.push('');

  if (result.includeExw) {
    lines.push(`EXW (Ex-Works Goods): ${formatCurrency(result.exw, c)}`);
    lines.push(`Inland Freight & Haulage: ${formatCurrency(result.inlandFreight, c)}`);
    lines.push(`Origin Port Handling: ${formatCurrency(result.originHandling, c)}`);
    lines.push(`Export Customs Clearance: ${formatCurrency(result.exportCustoms, c)}`);
  }

  lines.push(`FOB Value: ${formatCurrency(result.fob, c)}`);
  lines.push(`International Freight: ${formatCurrency(result.freight, c)}`);
  lines.push(`CFR (Cost & Freight): ${formatCurrency(result.cfr, c)}`);

  const insDetail =
    state.insuranceMode === 'percentage'
      ? ` (${state.insuranceRate}% @ ${state.insuranceUplift}% CIF)`
      : ' (Fixed)';
  lines.push(`Marine Insurance${insDetail}: ${formatCurrency(result.insurance, c)}`);
  lines.push(`TOTAL CIF VALUE: ${formatCurrency(result.cif, c)}`);

  if (result.perUnit && result.quantity) {
    lines.push('');
    lines.push(`Quantity: ${result.quantity.toLocaleString('en-US')} ${result.unit}`);
    lines.push(`FOB per ${result.unit}: ${formatCurrency(result.perUnit.fob, c)}`);
    lines.push(`CIF per ${result.unit}: ${formatCurrency(result.perUnit.cif, c)}`);
  }

  if (result.secondary) {
    lines.push('');
    lines.push(`Secondary Currency (1 ${c} = ${result.secondary.rate} ${result.secondary.currency}):`);
    lines.push(`FOB (${result.secondary.currency}): ${formatCurrency(result.secondary.fob, result.secondary.currency)}`);
    lines.push(`CIF (${result.secondary.currency}): ${formatCurrency(result.secondary.cif, result.secondary.currency)}`);
  }

  lines.push('');
  lines.push('Note: Commercial estimate only. Confirm final terms under ICC Incoterms® 2020.');
  return lines.join('\n');
}
