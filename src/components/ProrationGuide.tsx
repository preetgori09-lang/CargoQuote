export function ProrationGuide() {
  return (
    <section
      id="allocation-guide"
      className="scroll-mt-24 border-t border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            How Proportional CIF Allocation Works
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#334155]">
            When a multi-item export shipment contains goods under different HSN codes—such as
            vitrified tiles, plastic furniture, and sanitaryware—customs authorities and overseas
            buyers often require sea freight and marine insurance to be distributed proportionally
            into each line item’s unit price rather than listed solely as a lump sum at the bottom.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Step-by-step math */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold text-[#059669]">Step 1 · Establish Total FOB &amp; CIF</p>
              <div className="mt-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                Total CIF = Total FOB + Sea Freight + Insurance
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                For the loaded sample invoice: <span className="font-mono text-[#0F172A]">$12,785.90 + $12,855.00 + $80.00 = $25,720.90</span>.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold text-[#059669]">Step 2 · Compute Proration Multiplier</p>
              <div className="mt-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                Multiplier = Total CIF / Total FOB = 25,720.90 / 12,785.90 = 2.011661
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every $1.00 of FOB cargo value absorbs exactly <span className="font-mono text-[#0F172A]">$1.011661</span> of combined
                ocean freight and insurance. In reverse mode (<span className="font-mono text-xs">CIF → FOB</span>), the factor is{' '}
                <span className="font-mono text-[#0F172A]">Total FOB / Total CIF</span>.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#059669]">Step 3 · Allocate Across Each HSN Line Item</p>
              <div className="mt-2 space-y-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] overflow-x-auto">
                <div>Line CIF Amount = Line FOB Amount × Multiplier</div>
                <div>Line CIF Unit Price = Line CIF Amount / Quantity (or SQF)</div>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Full precision is retained during multiplication. Any <span className="font-mono text-[#0F172A]">$0.01</span> variance
                from rounding individual lines to two decimal places is explicitly surfaced in the{' '}
                <span className="font-mono text-[#0F172A]">Round off US$</span> row so the Commercial Invoice always reconciles exactly to the total.
              </p>
            </div>
          </div>

          {/* Why it matters + Flipped Summary explanation */}
          <div className="lg:col-span-5 space-y-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Why the Converted Summary Block Flips
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#334155]">
                In Indian Customs &amp; ICEGATE filing practice, a CIF invoice shows the gross{' '}
                <span className="font-mono text-xs font-semibold text-[#0F172A]">CIF US$</span> total
                directly below the prorated line items, followed by{' '}
                <span className="font-mono text-xs">Sea Freight US$</span> and{' '}
                <span className="font-mono text-xs">Insurance US$</span>, and declares{' '}
                <span className="font-mono text-xs font-semibold text-[#0F172A]">TOTAL FOB VALUE US$</span>{' '}
                at the bottom so your CHA can immediately verify the FOB base for shipping bills.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2.5 text-xs text-[#334155]">
              <div className="flex justify-between">
                <span className="font-semibold text-[#047857]">CIF US$ (Line-Item Sum)</span>
                <span className="font-mono font-bold text-[#047857] tabular-nums">$25,720.90</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Less: Sea Freight US$</span>
                <span className="font-mono tabular-nums">$12,855.00</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Less: Insurance US$</span>
                <span className="font-mono tabular-nums">$80.00</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-[#0F172A]">
                <span>TOTAL FOB VALUE US$</span>
                <span className="font-mono tabular-nums">$12,785.90</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
