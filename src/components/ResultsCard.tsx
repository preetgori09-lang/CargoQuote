import { AlertTriangle, Info } from 'lucide-react';
import type { CalculatorState, CalculationResult } from '../types/trade';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { QuoteExporter } from './QuoteExporter';

interface ResultsCardProps {
  state: CalculatorState;
  result: CalculationResult;
}

export function ResultsCard({ state, result }: ResultsCardProps) {
  const c = state.currency;
  const isReverse = state.mode === 'cif-to-fob';
  const heroLabel = isReverse ? 'Calculated FOB Value' : 'Total CIF Value';
  const heroValue = isReverse ? result.fob : result.cif;
  const heroPerUnit = result.perUnit ? (isReverse ? result.perUnit.fob : result.perUnit.cif) : null;
  const heroSecondary = result.secondary
    ? isReverse
      ? result.secondary.fob
      : result.secondary.cif
    : null;

  return (
    <div className="flex h-full flex-col justify-between bg-[#F8FAFC] p-6 sm:p-8 lg:border-l lg:border-slate-200">
      <div className="space-y-6">
        {/* Primary Hero Output */}
        <div className="rounded-xl bg-[#0F172A] p-6 text-white">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-xs font-medium tracking-wide text-slate-300">
              {heroLabel}
            </p>
            <span className="text-xs font-medium text-teal-300 tabular-nums whitespace-nowrap">
              {state.mode === 'fob-to-cif'
                ? result.includeExw
                  ? 'EXW → FOB → CIF'
                  : 'FOB → CFR → CIF'
                : 'CIF → FOB'}
            </span>
          </div>

          <div className="mt-2 font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums break-words">
            {result.isValid ? formatCurrency(heroValue, c) : '—'}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            {heroPerUnit !== null && result.quantity !== null && (
              <span className="tabular-nums">
                {formatCurrency(heroPerUnit, c)} / {result.unit.replace(/s$/, '')}
              </span>
            )}
            {heroSecondary !== null && result.secondary && (
              <>
                {heroPerUnit !== null && <span aria-hidden="true" className="text-slate-600">·</span>}
                <span className="font-mono tabular-nums text-teal-200">
                  {formatCurrency(heroSecondary, result.secondary.currency)} ({result.secondary.currency})
                </span>
              </>
            )}
            {!result.hasInputs && (
              <span>Enter shipment values to calculate live totals.</span>
            )}
          </div>
        </div>

        {/* Validation Errors or Warnings */}
        {!result.isValid && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>Please resolve the highlighted input errors to view updated pricing.</span>
          </div>
        )}

        {result.warnings.length > 0 && (
          <div className="space-y-1.5">
            {result.warnings.map((w) => (
              <div
                key={w}
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        {/* Itemized Incoterms Ladder */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pricing Breakdown</span>
            {result.perUnit && result.quantity && (
              <span>Total / Per {result.unit.replace(/s$/, '')}</span>
            )}
          </div>

          <dl className="divide-y divide-slate-200/80 border-y border-slate-200/80">
            {result.includeExw && (
              <>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-sm text-[#334155]">EXW Value</dt>
                  <dd className="text-right font-mono text-sm font-medium text-[#0F172A] tabular-nums">
                    <span>{formatCurrency(result.exw, c)}</span>
                    {result.perUnit && (
                      <span className="block text-xs font-normal text-slate-500">
                        {formatCurrency(result.perUnit.exw, c)}
                      </span>
                    )}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="text-xs text-slate-500 pl-3">
                    Origin costs (Inland + Handling + Customs)
                  </dt>
                  <dd className="text-right font-mono text-xs text-slate-600 tabular-nums">
                    +{formatCurrency(result.originTotal, c)}
                  </dd>
                </div>
              </>
            )}

            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-medium text-[#0F172A]">
                FOB Value
                <span className="ml-1.5 text-xs font-normal text-slate-500">Free On Board</span>
              </dt>
              <dd className="text-right font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                <span>{result.isValid ? formatCurrency(result.fob, c) : '—'}</span>
                {result.perUnit && (
                  <span className="block text-xs font-normal text-slate-500">
                    {formatCurrency(result.perUnit.fob, c)}
                  </span>
                )}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-[#334155]">
                International Freight
                <span className="ml-1.5 text-xs text-slate-500">Ocean / Air</span>
              </dt>
              <dd className="text-right font-mono text-sm font-medium text-[#334155] tabular-nums">
                <span>
                  {result.isValid
                    ? `${isReverse ? '-' : '+'}${formatCurrency(result.freight, c)}`
                    : '—'}
                </span>
                {result.perUnit && (
                  <span className="block text-xs font-normal text-slate-500">
                    {formatCurrency(result.perUnit.freight, c)}
                  </span>
                )}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-medium text-[#0F172A]">
                CFR Value
                <span className="ml-1.5 text-xs font-normal text-slate-500">Cost &amp; Freight</span>
              </dt>
              <dd className="text-right font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                <span>{result.isValid ? formatCurrency(result.cfr, c) : '—'}</span>
                {result.perUnit && (
                  <span className="block text-xs font-normal text-slate-500">
                    {formatCurrency(result.perUnit.cfr, c)}
                  </span>
                )}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-[#334155]">
                Marine Insurance
                <span className="block text-xs text-slate-500">
                  {state.insuranceMode === 'percentage'
                    ? `${state.insuranceRate || '0'}% on ${state.insuranceUplift || '110'}% of CIF`
                    : 'Fixed premium'}
                  {result.insuredValue !== null && state.insuranceMode === 'percentage' && result.cif > 0
                    ? ` · Insured ${formatCurrency(result.insuredValue, c)}`
                    : ''}
                </span>
              </dt>
              <dd className="text-right font-mono text-sm font-medium text-[#0D9488] tabular-nums">
                <span>
                  {result.isValid
                    ? `${isReverse ? '-' : '+'}${formatCurrency(result.insurance, c)}`
                    : '—'}
                </span>
                {result.perUnit && (
                  <span className="block text-xs font-normal text-slate-500">
                    {formatCurrency(result.perUnit.insurance, c)}
                  </span>
                )}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-3.5">
              <dt className="text-sm font-semibold text-[#0F172A]">
                CIF Value
                <span className="ml-1.5 text-xs font-normal text-slate-500">
                  Cost, Insurance &amp; Freight
                </span>
              </dt>
              <dd className="text-right font-mono text-base font-semibold text-[#0D9488] tabular-nums">
                <span>{result.isValid ? formatCurrency(result.cif, c) : '—'}</span>
                {result.perUnit && (
                  <span className="block text-xs font-normal text-slate-500">
                    {formatCurrency(result.perUnit.cif, c)}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        {/* Secondary Currency Conversion Summary */}
        {result.secondary && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200/80 pb-4 text-xs">
            <span className="font-medium text-slate-500">
              In {result.secondary.currency} (1 {c} = {result.secondary.rate})
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[#0F172A] tabular-nums">
              <span>FOB {formatCurrency(result.secondary.fob, result.secondary.currency)}</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span>CIF {formatCurrency(result.secondary.cif, result.secondary.currency)}</span>
            </div>
          </div>
        )}

        {/* Stacked Visual Breakdown Bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Share of Final CIF Price</span>
            <span className="tabular-nums text-slate-600">
              {result.cif > 0 ? '100.0%' : '—'}
            </span>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200"
            role="img"
            aria-label="Stacked breakdown of FOB goods, international freight, and marine insurance as a percentage of CIF"
          >
            {result.cif > 0 &&
              result.shares.map((share) =>
                share.percentage > 0 ? (
                  <div
                    key={share.key}
                    style={{
                      width: `${Math.max(share.percentage, 0)}%`,
                      backgroundColor: share.color,
                    }}
                    title={`${share.label}: ${formatPercent(share.percentage, 1)}`}
                    className="h-full transition-all duration-200"
                  />
                ) : null
              )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-0.5">
            {result.shares.map((share) => (
              <div key={share.key} className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: share.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs text-slate-600">{share.label.replace(' (FOB)', '')}</span>
                </div>
                <p className="mt-0.5 pl-4 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                  {result.cif > 0 ? formatPercent(share.percentage, 1) : '0.0%'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-7 pt-5 border-t border-slate-200/80 no-print">
        <QuoteExporter state={state} result={result} />
      </div>
    </div>
  );
}
