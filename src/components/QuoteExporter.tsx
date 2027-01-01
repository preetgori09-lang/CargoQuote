import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Check, Copy, Download, Mail, MessageCircle } from 'lucide-react';
import type { CalculatorState, CalculationResult } from '../types/trade';
import {
  buildQuoteSummaryText,
  CURRENCIES,
  formatCurrency,
  formatPercent,
} from '../utils/calculations';

interface QuoteExporterProps {
  state: CalculatorState;
  result: CalculationResult;
}

// jsPDF default Helvetica does not include ₹ or some non-Latin symbols; format cleanly with ISO codes in PDF
function formatPdfMoney(amount: number, code: CalculatorState['currency']): string {
  const meta = CURRENCIES[code];
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));
  return `${safe < 0 ? '-' : ''}${meta.code} ${formatted}`;
}

export function QuoteExporter({ state, result }: QuoteExporterProps) {
  const [copied, setCopied] = useState(false);

  const disabled = !result.isValid || !result.hasInputs;
  const summaryText = buildQuoteSummaryText(state, result);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
  const emailSubject = state.quoteRef.trim()
    ? `Trade Pricing Quote ${state.quoteRef.trim()} (${state.mode === 'fob-to-cif' ? 'FOB to CIF' : 'CIF to FOB'})`
    : `CargoQuote Pricing Estimate (${state.currency} ${result.cif.toFixed(2)} CIF)`;
  const mailtoHref = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(summaryText)}`;

  const handleCopy = async () => {
    if (disabled) return;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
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

  const handleDownloadPdf = () => {
    if (disabled) return;

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 48;
    const contentW = pageW - margin * 2;
    let y = 52;

    // Header bar
    doc.setFillColor(15, 23, 42); // #0F172A
    doc.rect(0, 0, pageW, 88, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('CargoQuote', margin, 44);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text('Incoterms 2020 Export & Import Pricing Estimate', margin, 62);

    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(dateStr, pageW - margin, 44, { align: 'right' });
    if (state.quoteRef.trim()) {
      doc.setTextColor(94, 234, 212);
      doc.text(`Ref: ${state.quoteRef.trim()}`, pageW - margin, 62, { align: 'right' });
    }

    y = 118;

    // Shipment Metadata Strip
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, state.goodsDescription.trim() ? 72 : 52, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('CALCULATION MODE', margin + 16, y + 20);
    doc.text('ROUTE', margin + 185, y + 20);
    doc.text('CURRENCY', margin + 390, y + 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      state.mode === 'fob-to-cif'
        ? result.includeExw
          ? 'EXW -> FOB -> CIF'
          : 'FOB -> CFR -> CIF'
        : 'CIF -> FOB (Reverse)',
      margin + 16,
      y + 38
    );
    const routeText =
      state.originPort.trim() || state.destinationPort.trim()
        ? `${state.originPort.trim() || 'Origin'} -> ${state.destinationPort.trim() || 'Destination'}`
        : 'Not specified';
    doc.text(routeText.slice(0, 34), margin + 185, y + 38);
    doc.text(
      `${state.currency}${result.secondary ? ` / ${result.secondary.currency}` : ''}`,
      margin + 390,
      y + 38
    );

    if (state.goodsDescription.trim()) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`Cargo: ${state.goodsDescription.trim().slice(0, 80)}`, margin + 16, y + 58);
      y += 96;
    } else {
      y += 76;
    }

    // Hero Summary Highlight Box
    doc.setFillColor(13, 148, 136); // #0D9488
    doc.roundedRect(margin, y, contentW, 64, 6, 6, 'F');
    doc.setTextColor(240, 253, 250);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(
      state.mode === 'fob-to-cif' ? 'TOTAL CIF VALUE' : 'CALCULATED FOB VALUE',
      margin + 20,
      y + 24
    );

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    const heroVal = state.mode === 'fob-to-cif' ? result.cif : result.fob;
    doc.text(formatPdfMoney(heroVal, state.currency), margin + 20, y + 48);

    if (result.perUnit && result.quantity) {
      doc.setFontSize(9);
      doc.setTextColor(204, 251, 241);
      doc.text(
        `PER ${result.unit.toUpperCase()} (${result.quantity.toLocaleString('en-US')} TOTAL)`,
        pageW - margin - 20,
        y + 24,
        { align: 'right' }
      );
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      const perUnitHero = state.mode === 'fob-to-cif' ? result.perUnit.cif : result.perUnit.fob;
      doc.text(formatPdfMoney(perUnitHero, state.currency), pageW - margin - 20, y + 46, {
        align: 'right',
      });
    }

    y += 90;

    // Breakdown Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Cost Breakdown', margin, y);
    y += 14;

    const colLabel = margin + 12;
    const colTotal = result.perUnit ? pageW - margin - 135 : pageW - margin - 12;
    const colUnit = pageW - margin - 12;

    // Table header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentW, 26, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('INCOTERM COMPONENT', colLabel, y + 16);
    doc.text(`TOTAL (${state.currency})`, colTotal, y + 16, { align: 'right' });
    if (result.perUnit) {
      doc.text(`PER ${state.unit.toUpperCase()}`, colUnit, y + 16, { align: 'right' });
    }
    y += 26;

    const rows: Array<{ label: string; total: number; unit?: number; bold?: boolean; highlight?: boolean }> = [];

    if (result.includeExw) {
      rows.push({ label: 'EXW (Ex-Works Goods Value)', total: result.exw, unit: result.perUnit?.exw });
      rows.push({ label: 'Inland Freight & Haulage', total: result.inlandFreight });
      rows.push({ label: 'Origin Handling & THC', total: result.originHandling });
      rows.push({ label: 'Export Customs Clearance', total: result.exportCustoms });
    }

    rows.push({
      label: 'FOB (Free On Board)',
      total: result.fob,
      unit: result.perUnit?.fob,
      bold: true,
    });
    rows.push({
      label: 'International Freight (Ocean / Air)',
      total: result.freight,
      unit: result.perUnit?.freight,
    });
    rows.push({
      label: 'CFR (Cost & Freight)',
      total: result.cfr,
      unit: result.perUnit?.cfr,
      bold: true,
    });
    const insNote =
      state.insuranceMode === 'percentage'
        ? `Marine Insurance (${state.insuranceRate}% @ ${state.insuranceUplift}% CIF)`
        : 'Marine Insurance (Fixed Amount)';
    rows.push({
      label: insNote,
      total: result.insurance,
      unit: result.perUnit?.insurance,
    });
    rows.push({
      label: 'CIF (Cost, Insurance & Freight)',
      total: result.cif,
      unit: result.perUnit?.cif,
      bold: true,
      highlight: true,
    });

    rows.forEach((row) => {
      if (row.highlight) {
        doc.setFillColor(240, 253, 250);
        doc.rect(margin, y, contentW, 28, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 28, margin + contentW, y + 28);

      doc.setFont('helvetica', row.bold ? 'bold' : 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(row.highlight ? 15 : 30, row.highlight ? 118 : 41, row.highlight ? 110 : 59);
      doc.text(row.label, colLabel, y + 18);

      doc.setTextColor(15, 23, 42);
      doc.text(formatPdfMoney(row.total, state.currency), colTotal, y + 18, { align: 'right' });

      if (result.perUnit) {
        doc.setTextColor(71, 85, 105);
        doc.text(
          row.unit !== undefined ? formatPdfMoney(row.unit, state.currency) : '—',
          colUnit,
          y + 18,
          { align: 'right' }
        );
      }
      y += 28;
    });

    // Secondary currency block
    if (result.secondary) {
      y += 20;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentW, 46, 5, 5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `CONVERTED TOTALS (1 ${state.currency} = ${result.secondary.rate} ${result.secondary.currency})`,
        margin + 14,
        y + 18
      );
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`FOB: ${formatPdfMoney(result.secondary.fob, result.secondary.currency)}`, margin + 14, y + 35);
      doc.text(`CFR: ${formatPdfMoney(result.secondary.cfr, result.secondary.currency)}`, margin + 190, y + 35);
      doc.text(`CIF: ${formatPdfMoney(result.secondary.cif, result.secondary.currency)}`, margin + 365, y + 35);
      y += 62;
    } else {
      y += 24;
    }

    // Visual Share Bar
    if (result.cif > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('CIF Cost Composition', margin, y);
      y += 12;

      const barH = 14;
      let cursorX = margin;
      const barColors: Record<'fob' | 'freight' | 'insurance', [number, number, number]> = {
        fob: [15, 23, 42],
        freight: [2, 132, 199],
        insurance: [13, 148, 136],
      };

      result.shares.forEach((share) => {
        const w = (share.percentage / 100) * contentW;
        if (w > 0.5) {
          const [r, g, b] = barColors[share.key];
          doc.setFillColor(r, g, b);
          doc.rect(cursorX, y, w, barH, 'F');
          cursorX += w;
        }
      });

      y += 30;
      let legendX = margin;
      doc.setFontSize(9);
      result.shares.forEach((share) => {
        const [r, g, b] = barColors[share.key];
        doc.setFillColor(r, g, b);
        doc.rect(legendX, y - 7, 8, 8, 'F');
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        const text = `${share.label}: ${formatPercent(share.percentage, 1)}`;
        doc.text(text, legendX + 13, y);
        legendX += doc.getTextWidth(text) + 34;
      });
    }

    // Footer disclaimer
    const footerY = doc.internal.pageSize.getHeight() - 48;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, footerY - 12, margin + contentW, footerY - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Disclaimer: Figures provided are for commercial estimation purposes only. Confirm final delivery, insurance, and risk transfer terms',
      margin,
      footerY
    );
    doc.text(
      'under ICC Incoterms 2020 rules, and verify applicable customs valuation rules in the destination jurisdiction. Generated by CargoQuote.',
      margin,
      footerY + 12
    );

    const safeRef = state.quoteRef.trim().replace(/[^a-zA-Z0-9-_]/g, '_') || 'estimate';
    doc.save(`CargoQuote-${safeRef}.pdf`);
  };

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          Download PDF Quote
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-[#0D9488]" />
              Copied Summary
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0 text-slate-500" />
              Copy Quote Summary
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={disabled ? undefined : whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={disabled}
          onClick={(e) => {
            if (disabled) e.preventDefault();
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#334155] transition-colors duration-150 whitespace-nowrap ${
            disabled
              ? 'pointer-events-none opacity-45'
              : 'hover:border-[#0D9488]/50 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]'
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
          Share via WhatsApp
        </a>

        <a
          href={disabled ? undefined : mailtoHref}
          aria-disabled={disabled}
          onClick={(e) => {
            if (disabled) e.preventDefault();
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#334155] transition-colors duration-150 whitespace-nowrap ${
            disabled
              ? 'pointer-events-none opacity-45'
              : 'hover:border-[#0D9488]/50 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]'
          }`}
        >
          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          Share via Email
        </a>
      </div>
    </div>
  );
}
