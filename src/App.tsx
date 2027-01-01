import { useMemo, useState } from 'react';
import { Calculator as CalcIcon } from 'lucide-react';
import { InvoiceWorkspace, SAMPLE_EXPORT_INVOICE } from './components/InvoiceWorkspace';
import { Calculator } from './components/Calculator';
import { IncotermsTable } from './components/IncotermsTable';
import { ProrationGuide } from './components/ProrationGuide';
import { FaqSection } from './components/FaqSection';
import { DesktopDistributionSection } from './components/DesktopDistributionSection';
import type { InvoiceDocumentState } from './types/invoice';
import type { CalculatorState } from './types/trade';
import { calculateTradePricing, SAMPLE_SHIPMENT } from './utils/calculations';

export default function App() {
  const [invoiceDoc, setInvoiceDoc] = useState<InvoiceDocumentState>(SAMPLE_EXPORT_INVOICE);
  const [singleState, setSingleState] = useState<CalculatorState>(SAMPLE_SHIPMENT);

  const singleResult = useMemo(() => calculateTradePricing(singleState), [singleState]);

  const handleLoadSampleInvoice = () => {
    setInvoiceDoc({
      ...SAMPLE_EXPORT_INVOICE,
      items: SAMPLE_EXPORT_INVOICE.items.map((item) => ({ ...item })),
      metadata: { ...SAMPLE_EXPORT_INVOICE.metadata },
    });
    const el = document.getElementById('invoice-tool');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#invoice-tool"
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            CargoQuote
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#334155]"
          >
            <a
              href="#invoice-tool"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Invoice Tool
            </a>
            <a
              href="#single-calculator"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Single Calc
            </a>
            <a
              href="#allocation-guide"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Guide
            </a>
            <a
              href="#desktop-app"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Desktop App
            </a>
            <a
              href="#faq"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <button
            type="button"
            onClick={handleLoadSampleInvoice}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] cursor-pointer whitespace-nowrap shrink-0"
          >
            Load Sample Invoice
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Flagship Multi-Item Commercial Invoice FOB <-> CIF Proration Workspace */}
        <section id="invoice-tool" className="scroll-mt-20 py-10 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-7">
              <h1 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.12] tracking-tight text-[#0F172A]">
                Commercial Invoice FOB ↔ CIF Converter
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#334155]">
                Upload an existing Excel or CSV export invoice—or edit line items directly—to
                prorate Sea Freight and Marine Insurance across every HSN code. Exports print-ready
                A4 PDF and Indian Customs / DGFT-ready Excel files with flipped summary blocks and
                amount in words.
              </p>
            </div>

            <InvoiceWorkspace
              doc={invoiceDoc}
              onChangeDoc={setInvoiceDoc}
              onLoadSample={handleLoadSampleInvoice}
            />
          </div>
        </section>

        {/* How Proportional CIF Allocation Works */}
        <ProrationGuide />

        {/* Single-Shipment Quick Calculator (with 110% Marine Insurance Algebra & Multi-Currency) */}
        <section
          id="single-calculator"
          className="scroll-mt-24 border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mb-2">
                <CalcIcon className="h-3.5 w-3.5 shrink-0" />
                Single-Shipment Utility
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Quick FOB ↔ CIF &amp; 110% Insurance Calculator
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#334155]">
                Need a rapid single-shipment estimate with percentage marine insurance (110% of
                CIF), EXW build-up, or secondary local currency conversion? Calculate it below.
              </p>
            </div>

            <Calculator
              state={singleState}
              result={singleResult}
              onChange={(patch) => setSingleState((prev) => ({ ...prev, ...patch }))}
              onLoadSample={() => setSingleState({ ...SAMPLE_SHIPMENT })}
            />
          </div>
        </section>

        {/* Incoterms 2020 Matrix */}
        <IncotermsTable />

        {/* Customs Valuation & FAQ (RoDTEP, LUT/ARN, SQF, Rounding) */}
        <FaqSection />

        {/* Desktop App (PWA) & Windows .EXE Packaging */}
        <DesktopDistributionSection />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200/80">
            <span
              className="text-base font-bold tracking-tight text-[#0F172A]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CargoQuote
            </span>
            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#334155]">
              <a href="#invoice-tool" className="hover:text-[#0F172A] transition-colors">
                Invoice Tool
              </a>
              <a href="#single-calculator" className="hover:text-[#0F172A] transition-colors">
                Single Calc
              </a>
              <a href="#allocation-guide" className="hover:text-[#0F172A] transition-colors">
                Allocation Guide
              </a>
              <a href="#incoterms" className="hover:text-[#0F172A] transition-colors">
                Incoterms
              </a>
              <a href="#desktop-app" className="hover:text-[#0F172A] transition-colors">
                Desktop App
              </a>
              <a href="#faq" className="hover:text-[#0F172A] transition-colors">
                FAQ
              </a>
            </nav>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-slate-500 max-w-4xl">
            Disclaimer: Calculations, prorated invoices, and PDF/Excel exports generated by
            CargoQuote are for commercial documentation and estimation purposes only. Always verify
            HSN classifications, RoDTEP/Duty Drawback FOB declarations, LUT/ARN wording, and
            Incoterms® 2020 obligations with your licensed Customs House Agent (CHA) or freight
            forwarder. All processing happens locally inside your browser—invoice files and trade
            data never leave your device.
          </p>
        </div>
      </footer>
    </div>
  );
}
