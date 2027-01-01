import { useState } from 'react';
import { ChevronDown, Globe2 } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are RoDTEP and Duty Drawback calculated on FOB or CIF value?',
    answer:
      'In India, export incentives such as RoDTEP (Remission of Duties and Taxes on Exported Products) and Duty Drawback are always calculated strictly on the FOB value—even when your Commercial Invoice is billed on a CIF or CFR basis. That is why every converted CIF invoice generated here explicitly prints the TOTAL FOB VALUE US$ at the bottom of the summary block for your CHA and ICEGATE Shipping Bill.',
  },
  {
    question: 'What is a LUT / ARN export invoice under Indian GST?',
    answer:
      'Exporters supplying goods outside India without paying upfront IGST must file a Letter of Undertaking (LUT) on the GST portal each financial year. The resulting ARN/LUT reference number must appear on the Commercial Invoice along with the mandatory declaration: "SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING (LUT) WITHOUT PAYMENT OF INTEGRATED TAX (IGST)."',
  },
  {
    question: 'Why does a $0.01 Round off US$ line sometimes appear on prorated invoices?',
    answer:
      'When freight and insurance are multiplied across multiple HSN lines, each line item’s converted CIF amount is rounded to two decimal places for clean commercial presentation. Occasionally, the sum of individually rounded lines differs from the exact Target Total by $0.01 or $0.02. Displaying a Round off US$ line ensures the printed invoice totals reconcile strictly to the penny with your bank remittance and shipping bill.',
  },
  {
    question: 'How does SQF-based tile pricing work with FOB ↔ CIF proration?',
    answer:
      'For ceramic and vitrified tiles (e.g., HSN 69072200), invoices often list both Boxes (Quantity) and Square Feet (Quantity SQF), where unit rates are quoted per SQF rather than per box. Setting a row’s Basis selector to SQF multiplies the unit rate by Quantity SQF while preserving box counts for packing list and customs reconciliation.',
  },
  {
    question: 'Why is marine insurance often calculated on 110% of CIF?',
    answer:
      'Under ICC Incoterms® 2020, minimum marine cargo insurance cover under CIF is 110% of the contract invoice value (CIF + 10% uplift). The extra 10% helps cover anticipated profit, administrative charges, and minor incidental costs if the shipment suffers a covered loss in transit. Use the Single-Shipment Calculator below when you need to derive the insurance premium automatically from a percentage rate.',
  },
  {
    question: 'Does my uploaded Excel or CSV invoice leave my computer?',
    answer:
      'No. All spreadsheet parsing (via SheetJS), line-item proration, PDF rendering, and Excel generation run 100% locally inside your browser tab. Your buyer names, pricing, IEC, GSTIN, and LUT numbers are never uploaded to any server or stored externally.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 py-16 sm:py-20 border-t border-slate-200 bg-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Customs Valuation Note */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 mb-14">
          <div className="flex items-start gap-3">
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Customs Valuation Note: CIF vs. FOB Duty Assessment
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155] max-w-3xl">
                Most importing countries calculate ad valorem customs duty on the full landed CIF
                value, while a few assess duty on FOB alone. Confirm the statutory basis with your
                customs broker prior to filing the Bill of Entry.
              </p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
                <div>
                  <h3 className="text-xs font-semibold text-[#0F172A]">
                    CIF-Basis Jurisdictions
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    <span className="font-medium text-[#334155]">
                      European Union, United Kingdom, India, UAE, Japan, China, Singapore.
                    </span>{' '}
                    Import duties are assessed on CIF (goods + international freight + insurance up
                    to the first port of entry).
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#0F172A]">
                    FOB-Basis Jurisdictions
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    <span className="font-medium text-[#334155]">
                      United States, Canada, Australia, New Zealand, South Africa.
                    </span>{' '}
                    Duties are generally assessed on the transaction value at export (FOB value),
                    excluding international sea freight and marine insurance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#334155]">
              Answers covering Indian export LUT invoices, RoDTEP &amp; Duty Drawback FOB value
              rules, SQF tile pricing, and rounding reconciliation.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-xl px-5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-4.5 text-left transition-colors hover:text-[#059669] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-inset rounded-sm"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#059669]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-[#334155]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
