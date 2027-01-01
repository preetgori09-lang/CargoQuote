import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, FlaskConical } from 'lucide-react';
import type {
  CalculatorState,
  CalculationResult,
  CurrencyCode,
  ShipmentUnit,
} from '../types/trade';
import {
  CURRENCIES,
  CURRENCY_LIST,
  SHIPMENT_UNITS,
  suggestExchangeRate,
} from '../utils/calculations';
import { ResultsCard } from './ResultsCard';

interface CalculatorProps {
  state: CalculatorState;
  result: CalculationResult;
  onChange: (patch: Partial<CalculatorState>) => void;
  onLoadSample: () => void;
}

export function Calculator({
  state,
  result,
  onChange,
  onLoadSample,
}: CalculatorProps) {
  const [showQuoteDetails, setShowQuoteDetails] = useState(false);
  const symbol = CURRENCIES[state.currency].symbol.trim();
  const { errors } = result;

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    const patch: Partial<CalculatorState> = { currency: nextCurrency };
    if (state.showSecondaryCurrency) {
      patch.exchangeRate = suggestExchangeRate(nextCurrency, state.secondaryCurrency);
    }
    onChange(patch);
  };

  const handleSecondaryCurrencyChange = (nextSec: CurrencyCode) => {
    onChange({
      secondaryCurrency: nextSec,
      exchangeRate: suggestExchangeRate(state.currency, nextSec),
    });
  };

  const handleToggleSecondary = () => {
    const next = !state.showSecondaryCurrency;
    const patch: Partial<CalculatorState> = { showSecondaryCurrency: next };
    if (next && (!state.exchangeRate || state.exchangeRate === '0')) {
      patch.exchangeRate = suggestExchangeRate(state.currency, state.secondaryCurrency);
    } else if (next) {
      patch.exchangeRate = suggestExchangeRate(state.currency, state.secondaryCurrency);
    }
    onChange(patch);
  };

  const handleModeSwitch = (mode: CalculatorState['mode']) => {
    if (mode === state.mode) return;
    onChange({
      mode,
      includeExw: mode === 'cif-to-fob' ? false : state.includeExw,
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Input Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          {/* Mode Bar + Sample Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex rounded-lg bg-slate-100 p-1"
              role="tablist"
              aria-label="Calculation direction"
            >
              <button
                type="button"
                role="tab"
                aria-selected={state.mode === 'fob-to-cif'}
                onClick={() => handleModeSwitch('fob-to-cif')}
                className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  state.mode === 'fob-to-cif'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                FOB → CIF
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={state.mode === 'cif-to-fob'}
                onClick={() => handleModeSwitch('cif-to-fob')}
                className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  state.mode === 'cif-to-fob'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                CIF → FOB
              </button>
            </div>

            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0D9488] transition-colors duration-150 hover:border-[#0D9488]/40 hover:bg-teal-50/50 cursor-pointer whitespace-nowrap"
            >
              <FlaskConical className="h-3.5 w-3.5 shrink-0" />
              Load Sample Shipment
            </button>
          </div>

          {/* Currency & EXW toggle row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-slate-100">
            <div>
              <label
                htmlFor="primary-currency"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                Quote Currency
              </label>
              <select
                id="primary-currency"
                value={state.currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-[#0F172A] transition-colors focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              >
                {CURRENCY_LIST.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.code} ({cur.symbol.trim()}) — {cur.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              {state.mode === 'fob-to-cif' ? (
                <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] cursor-pointer select-none transition-colors hover:border-slate-300">
                  <input
                    type="checkbox"
                    checked={state.includeExw}
                    onChange={(e) => onChange({ includeExw: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0D9488] cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-medium">
                    Include EXW → FOB build-up
                  </span>
                </label>
              ) : (
                <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] px-3 py-2.5 text-xs text-slate-600">
                  Deducts freight and marine insurance from total CIF price.
                </div>
              )}
            </div>
          </div>

          {/* Goods Value Section */}
          <div className="space-y-4">
            {state.mode === 'fob-to-cif' && state.includeExw ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    Ex-Works (EXW) to FOB Build-Up
                  </h2>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    FOB = {CURRENCIES[state.currency].symbol}
                    {result.fob.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MoneyInput
                    id="exw-price"
                    label="Ex-Works (EXW) Goods Price"
                    symbol={symbol}
                    value={state.exwPrice}
                    onChange={(v) => onChange({ exwPrice: v })}
                    error={errors.exwPrice}
                    placeholder="e.g. 47200"
                  />
                  <MoneyInput
                    id="inland-freight"
                    label="Inland Freight & Haulage"
                    symbol={symbol}
                    value={state.inlandFreight}
                    onChange={(v) => onChange({ inlandFreight: v })}
                    error={errors.inlandFreight}
                    placeholder="e.g. 1550"
                  />
                  <MoneyInput
                    id="origin-handling"
                    label="Origin Port Handling / THC"
                    symbol={symbol}
                    value={state.originHandling}
                    onChange={(v) => onChange({ originHandling: v })}
                    error={errors.originHandling}
                    placeholder="e.g. 900"
                  />
                  <MoneyInput
                    id="export-customs"
                    label="Export Customs Clearance"
                    symbol={symbol}
                    value={state.exportCustoms}
                    onChange={(v) => onChange({ exportCustoms: v })}
                    error={errors.exportCustoms}
                    placeholder="e.g. 350"
                  />
                </div>
              </div>
            ) : (
              <MoneyInput
                id="base-price"
                label={
                  state.mode === 'fob-to-cif'
                    ? 'FOB Value (Goods Loaded on Vessel)'
                    : 'Total CIF Value (Invoice Price)'
                }
                symbol={symbol}
                value={state.basePrice}
                onChange={(v) => onChange({ basePrice: v })}
                error={errors.basePrice}
                placeholder={state.mode === 'fob-to-cif' ? 'e.g. 48000' : 'e.g. 51600'}
                hint={
                  state.mode === 'fob-to-cif'
                    ? 'Includes export packaging, inland transport, port loading, and export customs.'
                    : 'Supplier quoted price including ocean/air freight and cargo insurance.'
                }
              />
            )}

            <MoneyInput
              id="freight-cost"
              label="International Freight (Ocean / Air)"
              symbol={symbol}
              value={state.freightCost}
              onChange={(v) => onChange({ freightCost: v })}
              error={errors.freightCost}
              placeholder="e.g. 3400"
              hint="Main carriage cost from port of loading to destination port."
            />
          </div>

          {/* Insurance Section */}
          <div className="space-y-3 pt-5 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0F172A]">
                Marine Cargo Insurance
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => onChange({ insuranceMode: 'percentage' })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    state.insuranceMode === 'percentage'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  % of CIF
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ insuranceMode: 'fixed' })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    state.insuranceMode === 'fixed'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  Fixed Amount
                </button>
              </div>
            </div>

            {state.insuranceMode === 'percentage' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="insurance-rate"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    Insurance Rate (%)
                  </label>
                  <div className="relative">
                    <input
                      id="insurance-rate"
                      type="number"
                      min="0"
                      max="99.99"
                      step="0.01"
                      value={state.insuranceRate}
                      onChange={(e) => onChange({ insuranceRate: e.target.value })}
                      placeholder="0.30"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-3 pr-8 font-mono text-sm text-[#0F172A] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.insuranceRate
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                          : 'border-slate-200 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                      %
                    </span>
                  </div>
                  {errors.insuranceRate && (
                    <p className="mt-1 text-xs text-red-600">{errors.insuranceRate}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">Typical range: 0.15% – 0.65%</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="insurance-uplift"
                      className="text-xs font-medium text-[#334155]"
                    >
                      Insured Value Uplift
                    </label>
                    <div className="flex items-center gap-2 text-xs">
                      {(['100', '110', '120'] as const).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onChange({ insuranceUplift: preset })}
                          className={`font-mono transition-colors cursor-pointer ${
                            state.insuranceUplift === preset
                              ? 'font-semibold text-[#0D9488] underline underline-offset-2'
                              : 'text-slate-500 hover:text-[#0F172A]'
                          }`}
                        >
                          {preset}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      id="insurance-uplift"
                      type="number"
                      min="100"
                      max="120"
                      step="1"
                      value={state.insuranceUplift}
                      onChange={(e) => onChange({ insuranceUplift: e.target.value })}
                      className={`w-full rounded-lg border bg-white py-2.5 pl-3 pr-8 font-mono text-sm text-[#0F172A] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.insuranceUplift
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                          : 'border-slate-200 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                      %
                    </span>
                  </div>
                  {errors.insuranceUplift ? (
                    <p className="mt-1 text-xs text-red-600">{errors.insuranceUplift}</p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">
                      Incoterms 2020 standard is 110% of CIF.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <MoneyInput
                id="insurance-fixed"
                label="Exact Insurance Premium"
                symbol={symbol}
                value={state.insuranceFixed}
                onChange={(v) => onChange({ insuranceFixed: v })}
                error={errors.insuranceFixed}
                placeholder="e.g. 185"
                hint="Enter the exact policy premium quoted by your insurer or forwarder."
              />
            )}
          </div>

          {/* Quantity & Secondary Currency */}
          <div className="space-y-4 pt-5 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quantity-input"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  Shipment Quantity <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="flex rounded-lg border border-slate-200 bg-white focus-within:border-[#0D9488] focus-within:ring-2 focus-within:ring-[#0D9488]/20 transition-colors overflow-hidden">
                  <input
                    id="quantity-input"
                    type="number"
                    min="0"
                    step="any"
                    value={state.quantity}
                    onChange={(e) => onChange({ quantity: e.target.value })}
                    placeholder="e.g. 1200"
                    className="w-full min-w-0 bg-transparent px-3 py-2.5 font-mono text-sm text-[#0F172A] tabular-nums focus:outline-none"
                  />
                  <select
                    aria-label="Quantity unit"
                    value={state.unit}
                    onChange={(e) => onChange({ unit: e.target.value as ShipmentUnit })}
                    className="border-l border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-medium text-[#334155] focus:outline-none"
                  >
                    {SHIPMENT_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.quantity && (
                  <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
                )}
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] cursor-pointer select-none transition-colors hover:border-slate-300">
                  <input
                    type="checkbox"
                    checked={state.showSecondaryCurrency}
                    onChange={handleToggleSecondary}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0D9488] cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-medium">
                    Convert to secondary currency
                  </span>
                </label>
              </div>
            </div>

            {state.showSecondaryCurrency && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div>
                  <label
                    htmlFor="secondary-currency"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    Local / Secondary Currency
                  </label>
                  <select
                    id="secondary-currency"
                    value={state.secondaryCurrency}
                    onChange={(e) =>
                      handleSecondaryCurrencyChange(e.target.value as CurrencyCode)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {CURRENCY_LIST.map((cur) => (
                      <option key={cur.code} value={cur.code}>
                        {cur.code} ({cur.symbol.trim()}) — {cur.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="exchange-rate"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    Exchange Rate (1 {state.currency} = ? {state.secondaryCurrency})
                  </label>
                  <input
                    id="exchange-rate"
                    type="number"
                    min="0"
                    step="0.0001"
                    value={state.exchangeRate}
                    onChange={(e) => onChange({ exchangeRate: e.target.value })}
                    className={`w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 ${
                      errors.exchangeRate
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                    }`}
                  />
                  {errors.exchangeRate ? (
                    <p className="mt-1 text-xs text-red-600">{errors.exchangeRate}</p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">
                      Editable indicative rate for your quote.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Optional Quote Reference / Ports for PDF Export */}
          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowQuoteDetails((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              <span>Optional quote details for PDF &amp; WhatsApp export</span>
              {showQuoteDetails ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>

            {showQuoteDetails && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextInput
                  id="quote-ref"
                  label="Quote Reference"
                  value={state.quoteRef}
                  onChange={(v) => onChange({ quoteRef: v })}
                  placeholder="e.g. CQ-2026-0418"
                />
                <TextInput
                  id="goods-desc"
                  label="Cargo Description"
                  value={state.goodsDescription}
                  onChange={(v) => onChange({ goodsDescription: v })}
                  placeholder="e.g. Stainless Steel Valves"
                />
                <TextInput
                  id="origin-port"
                  label="Port of Loading (Origin)"
                  value={state.originPort}
                  onChange={(v) => onChange({ originPort: v })}
                  placeholder="e.g. Nhava Sheva (INNSA)"
                />
                <TextInput
                  id="dest-port"
                  label="Port of Discharge (Destination)"
                  value={state.destinationPort}
                  onChange={(v) => onChange({ destinationPort: v })}
                  placeholder="e.g. Rotterdam (NLRTM)"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Results Panel */}
        <div className="lg:col-span-5">
          <ResultsCard state={state} result={result} />
        </div>
      </div>
    </div>
  );
}

interface MoneyInputProps {
  id: string;
  label: string;
  symbol: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  hint?: string;
}

function MoneyInput({
  id,
  label,
  symbol,
  value,
  onChange,
  error,
  placeholder,
  hint,
}: MoneyInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#334155] mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-slate-400">
          {symbol}
        </span>
        <input
          id={id}
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-lg border bg-white py-2.5 pr-3 font-mono text-sm font-medium text-[#0F172A] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
            symbol.length > 2 ? 'pl-12' : 'pl-8'
          } ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-200 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
          }`}
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

interface TextInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function TextInput({ id, label, value, onChange, placeholder }: TextInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-[#334155] mb-1">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] transition-colors focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
      />
    </div>
  );
}
