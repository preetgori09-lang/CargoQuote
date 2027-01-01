import { ArrowUpRight } from 'lucide-react';

interface FormulasSectionProps {
  onLoadWorkedExample: () => void;
}

export function FormulasSection({ onLoadWorkedExample }: FormulasSectionProps) {
  return (
    <section id="formulas" className="scroll-mt-24 py-16 sm:py-20 border-t border-slate-200 bg-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            How the FOB to CIF Formula Works
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#334155]">
            Because marine insurance is priced as a percentage of the final CIF value—not the CFR
            value—adding a flat percentage of CFR understates the required premium. Below is the
            exact algebraic derivation used in international trade invoicing.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Step-by-step formulas */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border-b border-slate-200 pb-6">
              <div className="text-xs font-semibold text-[#0D9488]">Step 1 · Optional EXW to FOB</div>
              <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
                Calculate Free On Board (FOB) Value
              </h3>
              <div className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                FOB = EXW + Inland Freight + Origin Handling + Export Customs
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Starts with the factory-gate Ex-Works price and adds every cost required to deliver
                the export-cleared cargo onto the vessel at the origin port.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-6">
              <div className="text-xs font-semibold text-[#0D9488]">Step 2 · FOB to CFR</div>
              <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
                Calculate Cost and Freight (CFR)
              </h3>
              <div className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                CFR = FOB + International Freight
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Adds main ocean or air carriage charges (plus applicable carrier surcharges such as
                BAF/CAF) to reach the named destination port without insurance.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-6">
              <div className="text-xs font-semibold text-[#0D9488]">Step 3 · CFR to CIF (110% Cover)</div>
              <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
                Calculate Marine Insurance &amp; Total CIF
              </h3>
              <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white px-4 py-3.5 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                <div>CIF = CFR / (1 − (Rate% / 100) × (Uplift% / 100))</div>
                <div className="text-[#0D9488]">Insurance Cost = CIF − CFR</div>
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Under standard Incoterms® 2020 marine insurance, cargo is insured for 110% of CIF.
                Solving the circular equation <span className="font-mono text-xs">CIF = CFR + Rate × 1.10 × CIF</span> yields
                the divisor <span className="font-mono text-xs">1 − (Rate% × 1.10 / 100)</span> so your policy premium covers the full invoice value.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500">Reverse Conversion · CIF to FOB</div>
              <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
                Back-Calculate FOB from a Supplier Quote
              </h3>
              <div className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                FOB = CIF − International Freight − Insurance Cost
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                When using percentage insurance in reverse mode, the implied premium is{' '}
                <span className="font-mono text-xs">CIF × (Rate% / 100) × (Uplift% / 100)</span>.
              </p>
            </div>
          </div>

          {/* Right: Worked Real-World Example */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="text-xs font-medium text-slate-500">
                Worked Export Example · 1 × 40ft FCL
              </div>
              <h3 className="mt-1 text-lg font-bold text-[#0F172A]">
                Industrial Valves: Nhava Sheva → Rotterdam
              </h3>
              <p className="mt-1.5 text-xs text-slate-600">
                500 precision-machined valves quoted in USD with 0.30% marine insurance at the
                standard 110% CIF uplift.
              </p>

              <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-200/80 text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-slate-600">EXW Factory Price</dt>
                  <dd className="font-mono font-medium text-[#0F172A] tabular-nums">$47,200.00</dd>
                </div>
                <div className="flex justify-between py-2 text-xs">
                  <dt className="text-slate-500 pl-2">+ Inland haulage ($1,550) &amp; THC ($900)</dt>
                  <dd className="font-mono text-slate-600 tabular-nums">$2,450.00</dd>
                </div>
                <div className="flex justify-between py-2 text-xs">
                  <dt className="text-slate-500 pl-2">+ Export customs clearance</dt>
                  <dd className="font-mono text-slate-600 tabular-nums">$350.00</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="font-medium text-[#0F172A]">FOB Nhava Sheva</dt>
                  <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">$50,000.00</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-slate-600">+ Ocean Freight (40ft HC)</dt>
                  <dd className="font-mono text-[#334155] tabular-nums">$3,500.00</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="font-medium text-[#0F172A]">CFR Rotterdam</dt>
                  <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">$53,500.00</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-slate-600">
                    Effective factor (0.30% × 110%)
                  </dt>
                  <dd className="font-mono text-slate-600 tabular-nums">0.0033</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-slate-600">Marine Insurance (CIF − CFR)</dt>
                  <dd className="font-mono font-medium text-[#0D9488] tabular-nums">$177.13</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-semibold text-[#0F172A]">
                    Final CIF Rotterdam
                    <span className="block text-xs font-normal text-slate-500">
                      $53,500 ÷ (1 − 0.0033)
                    </span>
                  </dt>
                  <dd className="text-right font-mono text-base font-semibold text-[#0D9488] tabular-nums">
                    $53,677.13
                    <span className="block text-xs font-normal text-slate-500">
                      $107.35 / piece
                    </span>
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-slate-500 leading-relaxed">
                Check: 110% of $53,677.13 is $59,044.85 insured value. Multiplying by 0.30% gives
                exactly <span className="font-mono text-[#0F172A]">$177.13</span>.
              </p>

              <button
                type="button"
                onClick={onLoadWorkedExample}
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#0D9488]/50 hover:bg-teal-50/40 hover:text-[#0F766E] cursor-pointer"
              >
                Load this example into calculator
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
