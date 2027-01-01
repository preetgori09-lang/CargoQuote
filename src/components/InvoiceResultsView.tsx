import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Info,
  MessageCircle,
} from 'lucide-react';
import type {
  InvoiceCalculationResult,
  InvoiceDocumentState,
} from '../types/invoice';
import { formatUSD } from '../utils/invoiceMath';
import {
  buildInvoiceShareText,
  exportConvertedExcel,
  exportInvoicePdf,
} from '../utils/invoiceExport';

interface InvoiceResultsViewProps {
  doc: InvoiceDocumentState;
  result: InvoiceCalculationResult;
}

export function InvoiceResultsView({ doc, result }: InvoiceResultsViewProps) {
  const [viewMode, setViewMode] = useState<'invoice' | 'compare'>('invoice');
  const [copied, setCopied] = useState(false);

  const isFobToCif = doc.mode === 'fob-to-cif';
  const targetTerm = isFobToCif ? 'CIF' : 'FOB';
  const disabled = !result.isValid || result.lines.length === 0;

  const shareText = buildInvoiceShareText(doc, result);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    if (disabled) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="space-y-6 border-t border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
      {/* Live Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <SummaryMetric label="Total FOB" value={formatUSD(result.totalFob)} />
        <SummaryMetric label="Sea Freight" value={formatUSD(result.seaFreight)} />
        <SummaryMetric label="Insurance" value={formatUSD(result.insurance)} />
        <SummaryMetric
          label="Total CIF"
          value={formatUSD(result.totalCif)}
          highlight={isFobToCif}
        />
        <SummaryMetric
          label="Proration Factor"
          value={result.multiplier > 0 ? result.multiplier.toFixed(6) : '—'}
          sub={isFobToCif ? 'CIF ÷ FOB' : 'FOB ÷ CIF'}
          accent
        />
      </div>

      {/* Errors / Rounding Warnings */}
      {!result.isValid && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="space-y-0.5">
            {result.errors.map((e) => (
              <p key={e}>{e}</p>
            ))}
          </div>
        </div>
      )}

      {result.warnings.length > 0 && (
        <div className="space-y-1.5">
          {result.warnings.map((w) => (
            <div
              key={w}
              className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar: View Switch + Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-lg bg-slate-200/70 p-1"
          role="tablist"
          aria-label="Preview mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'invoice'}
            onClick={() => setViewMode('invoice')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'invoice'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Converted {targetTerm} Invoice
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'compare'}
            onClick={() => setViewMode('compare')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'compare'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            FOB vs. CIF Comparison
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => exportConvertedExcel(doc, result)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#047857] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
            Export .XLSX
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => exportInvoicePdf(doc, result)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            Download PDF
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" />
                Copy Summary
              </>
            )}
          </button>

          <a
            href={disabled ? undefined : whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={disabled}
            onClick={(e) => {
              if (disabled) e.preventDefault();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#334155] transition-colors whitespace-nowrap ${
              disabled
                ? 'pointer-events-none opacity-45'
                : 'hover:border-emerald-300 hover:text-[#047857]'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#059669]" />
            Share on WhatsApp
          </a>
        </div>
      </div>

      {/* Preview Table */}
      {viewMode === 'invoice' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Document Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0F172A] px-5 py-3 text-white">
            <div className="text-xs sm:text-sm font-semibold">
              Commercial Invoice Preview ({targetTerm} Basis)
            </div>
            <div className="text-xs text-slate-300 font-mono">
              {doc.metadata.invoiceNo || 'DRAFT'} · {doc.metadata.portOfLoading || 'POL'} →{' '}
              {doc.metadata.portOfDischarge || 'POD'}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                  <th className="py-2.5 pl-5 pr-2 w-10">Sr.</th>
                  <th className="py-2.5 px-3">Description of Goods</th>
                  <th className="py-2.5 px-3">HSN Code</th>
                  <th className="py-2.5 px-3 text-right">Qty SQF</th>
                  <th className="py-2.5 px-3 text-right">Quantity</th>
                  <th className="py-2.5 px-3">Unit</th>
                  <th className="py-2.5 px-3 text-right">{targetTerm} Price US$</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">{targetTerm} Amount USD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {result.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-5 pr-2 font-mono text-xs text-slate-500">
                      {line.index}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#0F172A]">
                      {line.description}
                      {line.pricingBasis === 'SQF' && line.qtySqf ? (
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          (priced per SQF)
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-600 tabular-nums">
                      {line.hsn}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {line.qtySqf ? line.qtySqf.toLocaleString('en-US') : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-[#0F172A] tabular-nums">
                      {line.quantity.toLocaleString('en-US')}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">{line.unit}</td>
                    <td
                      className="py-3 px-3 text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums"
                      title={`Exact: $${line.convertedUnitPriceExact.toFixed(6)}`}
                    >
                      {formatUSD(line.convertedUnitPrice)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                      {formatUSD(line.convertedAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Flipped Summary Block & Amount in Words */}
          <div className="grid grid-cols-1 md:grid-cols-12 border-t border-slate-200 bg-[#F8FAFC]/70">
            <div className="md:col-span-7 p-5 space-y-2 border-b md:border-b-0 md:border-r border-slate-200">
              <p className="text-[11px] font-semibold text-slate-500">
                Amount Chargeable (In Words)
              </p>
              <p className="font-mono text-xs sm:text-sm font-medium text-[#0F172A] leading-relaxed">
                {result.amountInWords}
              </p>
              {doc.metadata.iec || doc.metadata.lutArn || doc.metadata.supplierDetails ? (
                <div className="pt-3 mt-3 border-t border-slate-200/80 text-xs text-slate-600 space-y-1">
                  <p>
                    {doc.metadata.iec && (
                      <span>
                        <strong className="text-[#0F172A]">IEC:</strong> {doc.metadata.iec}
                      </span>
                    )}
                    {doc.metadata.gstin && (
                      <span>
                        {' · '}
                        <strong className="text-[#0F172A]">GSTIN:</strong> {doc.metadata.gstin}
                      </span>
                    )}
                    {doc.metadata.lutArn && (
                      <span>
                        {' · '}
                        <strong className="text-[#0F172A]">LUT:</strong> {doc.metadata.lutArn}
                      </span>
                    )}
                  </p>
                  {doc.metadata.supplierDetails && (
                    <p className="text-slate-500">Supplier: {doc.metadata.supplierDetails}</p>
                  )}
                </div>
              ) : null}
            </div>

            <div className="md:col-span-5 divide-y divide-slate-200 text-sm">
              {isFobToCif ? (
                <>
                  <div className="flex items-center justify-between px-5 py-3 bg-emerald-50/70">
                    <span className="font-semibold text-[#047857]">CIF US$</span>
                    <span className="font-mono text-base font-bold text-[#047857] tabular-nums">
                      {formatUSD(result.totalCif)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-2.5">
                    <span className="text-xs text-[#334155]">Sea Freight US$</span>
                    <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      {formatUSD(result.seaFreight)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-2.5">
                    <span className="text-xs text-[#334155]">Insurance US$</span>
                    <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      {formatUSD(result.insurance)}
                    </span>
                  </div>
                  {Math.abs(result.roundOff) > 0 && (
                    <div className="flex items-center justify-between px-5 py-2">
                      <span className="text-xs text-slate-500">Round off US$</span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {result.roundOff > 0 ? '+' : ''}
                        {formatUSD(result.roundOff)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between px-5 py-3 bg-white">
                    <span className="text-xs font-bold text-[#0F172A]">TOTAL FOB VALUE US$</span>
                    <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatUSD(result.totalFob)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between px-5 py-3 bg-white">
                    <span className="text-xs font-bold text-[#0F172A]">TOTAL CIF VALUE US$</span>
                    <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatUSD(result.totalCif)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-2.5">
                    <span className="text-xs text-[#334155]">Less: Sea Freight US$</span>
                    <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      -{formatUSD(result.seaFreight)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-2.5">
                    <span className="text-xs text-[#334155]">Less: Insurance US$</span>
                    <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      -{formatUSD(result.insurance)}
                    </span>
                  </div>
                  {Math.abs(result.roundOff) > 0 && (
                    <div className="flex items-center justify-between px-5 py-2">
                      <span className="text-xs text-slate-500">Round off US$</span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {result.roundOff > 0 ? '+' : ''}
                        {formatUSD(result.roundOff)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between px-5 py-3 bg-emerald-50/70">
                    <span className="font-semibold text-[#047857]">TOTAL FOB VALUE US$</span>
                    <span className="font-mono text-base font-bold text-[#047857] tabular-nums">
                      {formatUSD(result.totalFob)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Side-by-Side FOB vs CIF SKU Comparison */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3">Description &amp; HSN</th>
                  <th className="py-3 px-3 text-right">Share</th>
                  <th className="py-3 px-3 text-right">FOB Unit</th>
                  <th className="py-3 px-3 text-right">FOB Amount</th>
                  <th className="py-3 px-3 text-right">Freight Share</th>
                  <th className="py-3 px-3 text-right">Ins. Share</th>
                  <th className="py-3 px-3 text-right text-[#047857]">CIF Unit</th>
                  <th className="py-3 px-3 text-right text-[#047857]">CIF Amount</th>
                  <th className="py-3 pl-3 pr-5 text-right">Unit Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {result.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-5 pr-3">
                      <div className="font-medium text-[#0F172A]">{line.description}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        HSN {line.hsn} ·{' '}
                        {line.pricingBasis === 'SQF' && line.qtySqf
                          ? `${line.qtySqf.toLocaleString('en-US')} SQF`
                          : `${line.quantity.toLocaleString('en-US')} ${line.unit}`}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {line.sharePct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-[#334155] tabular-nums">
                      {formatUSD(line.fobUnitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      {formatUSD(line.fobAmount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {formatUSD(line.allocatedFreight)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {formatUSD(line.allocatedInsurance)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-semibold text-[#047857] tabular-nums">
                      {formatUSD(line.cifUnitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-bold text-[#047857] tabular-nums">
                      {formatUSD(line.cifAmount)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {line.unitDelta >= 0 ? '+' : ''}
                      {formatUSD(line.unitDelta)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-[#F8FAFC] text-xs font-bold text-[#0F172A]">
                  <td className="py-3 pl-5 pr-3">Totals</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">100.0%</td>
                  <td className="py-3 px-3 text-right">—</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {formatUSD(result.totalFob)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {formatUSD(result.seaFreight)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {formatUSD(result.insurance)}
                  </td>
                  <td className="py-3 px-3 text-right">—</td>
                  <td className="py-3 px-3 text-right font-mono text-[#047857] tabular-nums">
                    {formatUSD(result.totalCif)}
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right font-mono text-slate-500">
                    ×{result.multiplier.toFixed(4)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

interface SummaryMetricProps {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  accent?: boolean;
}

function SummaryMetric({ label, value, sub, highlight, accent }: SummaryMetricProps) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? 'border-[#0F172A] bg-[#0F172A] text-white'
          : 'border-slate-200 bg-white text-[#0F172A]'
      }`}
    >
      <p
        className={`text-xs font-medium ${
          highlight ? 'text-slate-300' : 'text-slate-500'
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-1 font-mono text-lg sm:text-xl font-bold tracking-tight tabular-nums ${
          highlight ? 'text-white' : accent ? 'text-[#059669]' : 'text-[#0F172A]'
        }`}
      >
        {value}
      </p>
      {sub && (
        <p className={`mt-0.5 text-[11px] ${highlight ? 'text-slate-400' : 'text-slate-500'}`}>
          {sub}
        </p>
      )}
    </div>
  );
}
