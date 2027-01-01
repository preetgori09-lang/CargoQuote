import { Check, Minus } from 'lucide-react';

interface MatrixRow {
  responsibility: string;
  note: string;
  exw: 'seller' | 'buyer';
  fob: 'seller' | 'buyer';
  cfr: 'seller' | 'buyer';
  cif: 'seller' | 'buyer';
}

const MATRIX_ROWS: MatrixRow[] = [
  {
    responsibility: 'Export Packaging & Goods',
    note: 'Commercial invoice, packing list, and export-ready goods at premises.',
    exw: 'seller',
    fob: 'seller',
    cfr: 'seller',
    cif: 'seller',
  },
  {
    responsibility: 'Export Customs Clearance',
    note: 'Filing export declarations, duties, and origin regulatory permits.',
    exw: 'buyer',
    fob: 'seller',
    cfr: 'seller',
    cif: 'seller',
  },
  {
    responsibility: 'Inland Haulage & Origin Handling',
    note: 'Trucking/rail to port of loading and terminal handling charges (THC).',
    exw: 'buyer',
    fob: 'seller',
    cfr: 'seller',
    cif: 'seller',
  },
  {
    responsibility: 'Loading on Vessel',
    note: 'Placing cargo physically on board the nominated ship at origin port.',
    exw: 'buyer',
    fob: 'seller',
    cfr: 'seller',
    cif: 'seller',
  },
  {
    responsibility: 'Main Carriage (Ocean / Air Freight)',
    note: 'International freight charges to the named port of destination.',
    exw: 'buyer',
    fob: 'buyer',
    cfr: 'seller',
    cif: 'seller',
  },
  {
    responsibility: 'Cargo Insurance (Marine)',
    note: 'Minimum Institute Cargo Clauses (C) covering 110% of CIF value.',
    exw: 'buyer',
    fob: 'buyer',
    cfr: 'buyer',
    cif: 'seller',
  },
];

const RISK_TRANSFER = [
  {
    term: 'EXW',
    full: 'Ex Works',
    point: 'Seller’s factory or warehouse door',
    mode: 'Any transport mode',
    sellerPct: 16,
  },
  {
    term: 'FOB',
    full: 'Free On Board',
    point: 'On board vessel at port of loading',
    mode: 'Sea & inland waterway',
    sellerPct: 50,
  },
  {
    term: 'CFR',
    full: 'Cost & Freight',
    point: 'On board vessel at port of loading (cost paid to destination)',
    mode: 'Sea & inland waterway',
    sellerPct: 68,
  },
  {
    term: 'CIF',
    full: 'Cost, Insurance & Freight',
    point: 'On board vessel at port of loading (cost & insurance paid to destination)',
    mode: 'Sea & inland waterway',
    sellerPct: 84,
  },
];

function PartyCell({ party }: { party: 'seller' | 'buyer' }) {
  if (party === 'seller') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
        <Check className="h-3.5 w-3.5 shrink-0" />
        Seller
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
      <Minus className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      Buyer
    </span>
  );
}

export function IncotermsTable() {
  return (
    <section id="incoterms" className="scroll-mt-24 py-16 sm:py-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Incoterms 2020 Responsibility Matrix
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#334155]">
            Compare how costs, export formalities, international freight, cargo insurance, and
            transit risk shift between seller and buyer across EXW, FOB, CFR, and CIF.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                <th className="py-3.5 pl-5 pr-4 text-xs font-semibold text-[#0F172A] w-[36%]">
                  Responsibility / Cost Item
                </th>
                <th className="px-4 py-3.5 text-xs font-semibold text-[#0F172A]">
                  EXW
                  <span className="block font-normal text-slate-500">Ex Works</span>
                </th>
                <th className="px-4 py-3.5 text-xs font-semibold text-[#0F172A]">
                  FOB
                  <span className="block font-normal text-slate-500">Free On Board</span>
                </th>
                <th className="px-4 py-3.5 text-xs font-semibold text-[#0F172A]">
                  CFR
                  <span className="block font-normal text-slate-500">Cost &amp; Freight</span>
                </th>
                <th className="py-3.5 pl-4 pr-5 text-xs font-semibold text-[#0D9488]">
                  CIF
                  <span className="block font-normal text-slate-500">Cost, Ins. &amp; Freight</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 bg-white">
              {MATRIX_ROWS.map((row) => (
                <tr
                  key={row.responsibility}
                  className="transition-colors hover:bg-[#F8FAFC]/80"
                >
                  <td className="py-3.5 pl-5 pr-4 align-top">
                    <div className="text-sm font-medium text-[#0F172A]">{row.responsibility}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{row.note}</div>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <PartyCell party={row.exw} />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <PartyCell party={row.fob} />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <PartyCell party={row.cfr} />
                  </td>
                  <td className="py-3.5 pl-4 pr-5 align-middle">
                    <PartyCell party={row.cif} />
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F8FAFC]">
                <td className="py-4 pl-5 pr-4 align-top">
                  <div className="text-sm font-semibold text-[#0F172A]">Point of Risk Transfer</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Exact moment liability shifts from seller to buyer.
                  </div>
                </td>
                <td className="px-4 py-4 text-xs leading-relaxed text-[#334155] align-top">
                  Seller’s premises
                </td>
                <td className="px-4 py-4 text-xs leading-relaxed text-[#334155] align-top">
                  On board vessel at loading port
                </td>
                <td className="px-4 py-4 text-xs leading-relaxed text-[#334155] align-top">
                  On board vessel at loading port
                </td>
                <td className="py-4 pl-4 pr-5 text-xs leading-relaxed text-[#334155] align-top">
                  On board vessel at loading port
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pl-5 pr-4 align-middle">
                  <div className="text-sm font-medium text-[#0F172A]">Recommended Mode</div>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600">Any mode</td>
                <td className="px-4 py-3.5 text-xs text-slate-600">Sea / waterway</td>
                <td className="px-4 py-3.5 text-xs text-slate-600">Sea / waterway</td>
                <td className="py-3.5 pl-4 pr-5 text-xs text-slate-600">Sea / waterway</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Visual Cost Responsibility Progression */}
        <div className="mt-10 pt-8 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Cost Coverage Across the Shipment Journey
            </h3>
            <div className="flex items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0F172A]" aria-hidden="true" />
                Seller pays
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-200" aria-hidden="true" />
                Buyer pays
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RISK_TRANSFER.map((item) => (
              <div key={item.term} className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-sm font-semibold text-[#0F172A]">{item.term}</span>
                  <span className="text-xs text-slate-500">{item.full}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-[#0F172A]"
                    style={{ width: `${item.sellerPct}%` }}
                  />
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{item.point}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-500 leading-relaxed">
            Important distinction: Under CFR and CIF, the seller pays ocean freight (and insurance
            under CIF) to the destination port, but risk of loss or damage still transfers to the
            buyer as soon as the goods are loaded on board the vessel at the port of shipment.
          </p>
        </div>
      </div>
    </section>
  );
}
