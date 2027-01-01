import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import type {
  InvoiceCalculationResult,
  InvoiceDocumentState,
} from '../types/invoice';
import { formatUSD } from './invoiceMath';

export function buildInvoiceShareText(
  doc: InvoiceDocumentState,
  result: InvoiceCalculationResult
): string {
  const { metadata } = doc;
  const modeLabel =
    doc.mode === 'fob-to-cif'
      ? 'FOB → CIF Line-Item Prorated Invoice'
      : 'CIF → FOB Line-Item Prorated Invoice';

  const lines: string[] = [
    `COMMERCIAL INVOICE PRORATION (${modeLabel})`,
    metadata.invoiceNo ? `Invoice No: ${metadata.invoiceNo}` : '',
    metadata.exporterName ? `Exporter: ${metadata.exporterName}` : '',
    metadata.portOfLoading || metadata.portOfDischarge
      ? `Route: ${metadata.portOfLoading || 'POL'} → ${metadata.portOfDischarge || 'POD'}`
      : '',
    `Proration Multiplier: ${result.multiplier.toFixed(6)}`,
    '',
  ].filter(Boolean);

  result.lines.forEach((line) => {
    const unitLabel = line.pricingBasis === 'SQF' && line.qtySqf ? 'SQF' : line.unit;
    const qtyVal = line.pricingBasis === 'SQF' && line.qtySqf ? line.qtySqf : line.quantity;
    lines.push(
      `${line.index}. ${line.description} (HSN ${line.hsn}) — ${qtyVal} ${unitLabel} | FOB ${formatUSD(line.fobUnitPrice)} → CIF ${formatUSD(line.cifUnitPrice)} | Line CIF: ${formatUSD(line.cifAmount)}`
    );
  });

  lines.push('');
  if (doc.mode === 'fob-to-cif') {
    lines.push(`TOTAL CIF VALUE US$: ${formatUSD(result.totalCif)}`);
    lines.push(`Sea Freight US$: ${formatUSD(result.seaFreight)}`);
    lines.push(`Insurance US$: ${formatUSD(result.insurance)}`);
    if (Math.abs(result.roundOff) > 0) {
      lines.push(`Round Off US$: ${formatUSD(result.roundOff)}`);
    }
    lines.push(`TOTAL FOB VALUE US$: ${formatUSD(result.totalFob)}`);
  } else {
    lines.push(`TOTAL CIF VALUE US$: ${formatUSD(result.totalCif)}`);
    lines.push(`Less Sea Freight US$: ${formatUSD(result.seaFreight)}`);
    lines.push(`Less Insurance US$: ${formatUSD(result.insurance)}`);
    if (Math.abs(result.roundOff) > 0) {
      lines.push(`Round Off US$: ${formatUSD(result.roundOff)}`);
    }
    lines.push(`TOTAL FOB VALUE US$: ${formatUSD(result.totalFob)}`);
  }

  lines.push('');
  lines.push(`Amount in Words: ${result.amountInWords}`);
  return lines.join('\n');
}

export function exportConvertedExcel(
  doc: InvoiceDocumentState,
  result: InvoiceCalculationResult
): void {
  const { metadata } = doc;
  const isFobToCif = doc.mode === 'fob-to-cif';
  const targetTerm = isFobToCif ? 'CIF' : 'FOB';

  const aoa: (string | number)[][] = [
    [`COMMERCIAL INVOICE (${targetTerm} CONVERTED)`],
    [
      metadata.exporterName ? `Exporter: ${metadata.exporterName}` : 'Exporter:',
      '',
      '',
      '',
      `Invoice No: ${metadata.invoiceNo || '-'}`,
      '',
      `Date: ${metadata.invoiceDate || '-'}`,
    ],
    [metadata.exporterAddress || '', '', '', '', `LUT / ARN: ${metadata.lutArn || '-'}`],
    [
      `IEC: ${metadata.iec || '-'}`,
      `PAN: ${metadata.pan || '-'}`,
      `GSTIN: ${metadata.gstin || '-'}`,
      '',
      `Country of Origin: ${metadata.countryOfOrigin || 'India'}`,
    ],
    [
      `Consignee: ${metadata.consigneeName || '-'}`,
      '',
      '',
      '',
      `Notify Party: ${metadata.notifyParty || '-'}`,
    ],
    [metadata.consigneeAddress || ''],
    [
      `Port of Loading: ${metadata.portOfLoading || '-'}`,
      '',
      '',
      '',
      `Port of Discharge: ${metadata.portOfDischarge || '-'}`,
    ],
    [
      `Container / Marks: ${metadata.containerMarks || '-'}`,
      '',
      `Gross Wt: ${metadata.grossWeight || '-'}`,
      '',
      `Net Wt: ${metadata.netWeight || '-'}`,
    ],
    [],
    [
      'Sr.',
      'Description of Goods',
      'HSN Code',
      'Quantity SQF',
      'Quantity',
      'Unit',
      `${targetTerm} Price US$`,
      `${targetTerm} Amount USD`,
    ],
  ];

  result.lines.forEach((line) => {
    aoa.push([
      line.index,
      line.description,
      line.hsn,
      line.qtySqf ?? '',
      line.quantity,
      line.unit,
      isFobToCif ? line.cifUnitPrice : line.fobUnitPrice,
      isFobToCif ? line.cifAmount : line.fobAmount,
    ]);
  });

  aoa.push([]);

  // Flipped summary block matching real Indian export invoices
  if (isFobToCif) {
    aoa.push(['', '', '', '', '', '', 'CIF US$', result.totalCif]);
    aoa.push(['', '', '', '', '', '', 'Sea Freight US$', result.seaFreight]);
    aoa.push(['', '', '', '', '', '', 'Insurance US$', result.insurance]);
    if (Math.abs(result.roundOff) > 0) {
      aoa.push(['', '', '', '', '', '', 'Round off US$', result.roundOff]);
    }
    aoa.push(['', '', '', '', '', '', 'TOTAL FOB VALUE US$', result.totalFob]);
  } else {
    aoa.push(['', '', '', '', '', '', 'TOTAL CIF VALUE US$', result.totalCif]);
    aoa.push(['', '', '', '', '', '', 'Sea Freight US$', result.seaFreight]);
    aoa.push(['', '', '', '', '', '', 'Insurance US$', result.insurance]);
    if (Math.abs(result.roundOff) > 0) {
      aoa.push(['', '', '', '', '', '', 'Round off US$', result.roundOff]);
    }
    aoa.push(['', '', '', '', '', '', 'TOTAL FOB VALUE US$', result.totalFob]);
  }

  aoa.push([]);
  aoa.push([`Amount Chargeable (in words): ${result.amountInWords}`]);
  aoa.push([`FOB Value (in words for RoDTEP / Drawback): ${result.fobAmountInWords}`]);
  if (metadata.supplierDetails) {
    aoa.push([`Supplier Factory Details: ${metadata.supplierDetails}`]);
  }
  aoa.push([`Declaration: ${metadata.declaration}`]);
  aoa.push([`Proration Multiplier Used: ${result.multiplier.toFixed(6)}`]);

  // Second sheet: Side-by-side Proration Audit
  const auditAoa: (string | number)[][] = [
    ['FOB <-> CIF LINE-ITEM PRORATION AUDIT'],
    [`Conversion Mode: ${isFobToCif ? 'FOB -> CIF' : 'CIF -> FOB'}`, '', `Multiplier: ${result.multiplier.toFixed(6)}`],
    [],
    [
      'Sr.',
      'Description',
      'HSN Code',
      'Qty SQF',
      'Quantity',
      'Unit',
      'FOB Unit (US$)',
      'FOB Amount (US$)',
      'Share %',
      'Freight Share (US$)',
      'Insurance Share (US$)',
      'CIF Unit (US$)',
      'CIF Amount (US$)',
      'Unit Delta (US$)',
    ],
  ];

  result.lines.forEach((l) => {
    auditAoa.push([
      l.index,
      l.description,
      l.hsn,
      l.qtySqf ?? '',
      l.quantity,
      l.unit,
      l.fobUnitPrice,
      l.fobAmount,
      Number(l.sharePct.toFixed(2)),
      l.allocatedFreight,
      l.allocatedInsurance,
      l.cifUnitPrice,
      l.cifAmount,
      l.unitDelta,
    ]);
  });

  auditAoa.push([
    '',
    'TOTAL',
    '',
    result.totalSqf || '',
    result.totalQuantity,
    '',
    '',
    result.totalFob,
    100,
    result.seaFreight,
    result.insurance,
    '',
    result.totalCif,
    '',
  ]);
  if (Math.abs(result.roundOff) > 0) {
    auditAoa.push(['', 'Round Off Adjustment', '', '', '', '', '', '', '', '', '', '', result.roundOff, '']);
  }

  const wb = XLSX.utils.book_new();
  const wsInvoice = XLSX.utils.aoa_to_sheet(aoa);
  wsInvoice['!cols'] = [
    { wch: 6 },
    { wch: 42 },
    { wch: 12 },
    { wch: 13 },
    { wch: 11 },
    { wch: 9 },
    { wch: 18 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsInvoice, `Invoice (${targetTerm})`);

  const wsAudit = XLSX.utils.aoa_to_sheet(auditAoa);
  wsAudit['!cols'] = [
    { wch: 5 },
    { wch: 36 },
    { wch: 11 },
    { wch: 10 },
    { wch: 9 },
    { wch: 8 },
    { wch: 13 },
    { wch: 15 },
    { wch: 9 },
    { wch: 16 },
    { wch: 16 },
    { wch: 13 },
    { wch: 15 },
    { wch: 13 },
  ];
  XLSX.utils.book_append_sheet(wb, wsAudit, 'Proration Audit');

  const safeInv = (metadata.invoiceNo || 'export-invoice').replace(/[^a-zA-Z0-9-_]/g, '_');
  XLSX.writeFile(wb, `${safeInv}-${targetTerm}.xlsx`);
}

export function exportInvoicePdf(
  doc: InvoiceDocumentState,
  result: InvoiceCalculationResult
): void {
  const { metadata } = doc;
  const isFobToCif = doc.mode === 'fob-to-cif';
  const targetTerm = isFobToCif ? 'CIF' : 'FOB';

  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth(); // 595.28
  const margin = 32;
  const width = pageW - margin * 2;
  let y = 30;

  // Outer border frame
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(1);
  pdf.rect(margin, y, width, 770);

  // Title banner
  pdf.setFillColor(15, 23, 42);
  pdf.rect(margin, y, width, 34, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text(`COMMERCIAL INVOICE (${targetTerm} BASIS)`, margin + width / 2, y + 21, {
    align: 'center',
  });
  y += 34;

  // Top split: Exporter vs Invoice Ref / Ports
  const midX = margin + width * 0.54;
  const topBoxH = 98;
  pdf.setDrawColor(100, 116, 139);
  pdf.setLineWidth(0.6);
  pdf.line(midX, y, midX, y + topBoxH);
  pdf.line(margin, y + topBoxH, margin + width, y + topBoxH);

  pdf.setTextColor(100, 116, 139);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.text('EXPORTER', margin + 8, y + 12);
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9.5);
  pdf.text((metadata.exporterName || 'Exporter Name').slice(0, 48), margin + 8, y + 26);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.6);
  pdf.setTextColor(51, 65, 85);
  const expAddrLines = pdf.splitTextToSize(metadata.exporterAddress || '-', width * 0.5);
  pdf.text(expAddrLines.slice(0, 2), margin + 8, y + 38);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.3);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`IEC: ${metadata.iec || '-'}   PAN: ${metadata.pan || '-'}`, margin + 8, y + 66);
  pdf.text(`GSTIN: ${metadata.gstin || '-'}`, margin + 8, y + 78);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`LUT / ARN: ${metadata.lutArn || '-'}`, margin + 8, y + 90);

  // Right column of top split
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('INVOICE NO. & DATE', midX + 8, y + 12);
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(8.8);
  pdf.text(`${metadata.invoiceNo || '-'}   |   ${metadata.invoiceDate || '-'}`, midX + 8, y + 25);

  pdf.line(midX, y + 33, margin + width, y + 33);
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('PORT OF LOADING', midX + 8, y + 45);
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text((metadata.portOfLoading || '-').slice(0, 38), midX + 8, y + 57);

  pdf.line(midX, y + 65, margin + width, y + 65);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('PORT OF DISCHARGE / FINAL DESTINATION', midX + 8, y + 77);
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text(
    `${metadata.portOfDischarge || '-'}  (${metadata.finalDestination || '-'})`.slice(0, 40),
    midX + 8,
    y + 89
  );
  y += topBoxH;

  // Second split: Consignee vs Notify / Container / Weights
  const midBoxH = 68;
  pdf.line(midX, y, midX, y + midBoxH);
  pdf.line(margin, y + midBoxH, margin + width, y + midBoxH);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('CONSIGNEE / BUYER', margin + 8, y + 12);
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9);
  pdf.text((metadata.consigneeName || '-').slice(0, 48), margin + 8, y + 25);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.6);
  pdf.setTextColor(51, 65, 85);
  const consLines = pdf.splitTextToSize(metadata.consigneeAddress || '-', width * 0.5);
  pdf.text(consLines.slice(0, 2), margin + 8, y + 37);
  pdf.text(`Notify Party: ${(metadata.notifyParty || 'Same as Consignee').slice(0, 42)}`, margin + 8, y + 60);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('MARKS & CONTAINER NO.', midX + 8, y + 12);
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.8);
  pdf.text((metadata.containerMarks || '-').slice(0, 42), midX + 8, y + 25);
  pdf.line(midX, y + 34, margin + width, y + 34);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('GROSS WEIGHT / NET WEIGHT / ORIGIN', midX + 8, y + 46);
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.8);
  pdf.text(
    `${metadata.grossWeight || '-'}  /  ${metadata.netWeight || '-'}  |  Origin: ${metadata.countryOfOrigin || 'India'}`,
    midX + 8,
    y + 59
  );
  y += midBoxH;

  // Line-Item Table Header
  const colX = {
    sr: margin + 6,
    desc: margin + 28,
    hsn: margin + 245,
    sqf: margin + 305,
    qty: margin + 350,
    unit: margin + 392,
    price: margin + 455,
    amount: margin + width - 8,
  };

  pdf.setFillColor(241, 245, 249);
  pdf.rect(margin, y, width, 24, 'F');
  pdf.line(margin, y + 24, margin + width, y + 24);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(15, 23, 42);
  pdf.text('Sr.', colX.sr, y + 15);
  pdf.text('DESCRIPTION OF GOODS', colX.desc, y + 15);
  pdf.text('HSN CODE', colX.hsn, y + 15);
  pdf.text('QTY SQF', colX.sqf, y + 15, { align: 'right' });
  pdf.text('QTY', colX.qty, y + 15, { align: 'right' });
  pdf.text('UNIT', colX.unit, y + 15);
  pdf.text(`${targetTerm} US$`, colX.price, y + 15, { align: 'right' });
  pdf.text('AMOUNT USD', colX.amount, y + 15, { align: 'right' });
  y += 24;

  // Line Items
  const maxLines = Math.min(result.lines.length, 16);
  const rowH = 22;
  for (let i = 0; i < maxLines; i++) {
    const line = result.lines[i];
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(15, 23, 42);
    pdf.text(String(line.index), colX.sr + 2, y + 14);
    const descLines = pdf.splitTextToSize(line.description, 208);
    pdf.text(descLines[0] || '', colX.desc, y + 14);
    pdf.text(line.hsn, colX.hsn, y + 14);
    pdf.text(line.qtySqf ? line.qtySqf.toLocaleString('en-US') : '-', colX.sqf, y + 14, { align: 'right' });
    pdf.text(line.quantity.toLocaleString('en-US'), colX.qty, y + 14, { align: 'right' });
    pdf.text(line.unit, colX.unit, y + 14);
    pdf.text(
      (isFobToCif ? line.cifUnitPrice : line.fobUnitPrice).toFixed(2),
      colX.price,
      y + 14,
      { align: 'right' }
    );
    pdf.setFont('helvetica', 'bold');
    pdf.text(
      (isFobToCif ? line.cifAmount : line.fobAmount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      colX.amount,
      y + 14,
      { align: 'right' }
    );
    pdf.setDrawColor(226, 232, 240);
    pdf.line(margin, y + rowH, margin + width, y + rowH);
    y += rowH;
  }

  if (result.lines.length > maxLines) {
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(7.2);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `+ ${result.lines.length - maxLines} additional line items included in Excel export.`,
      colX.desc,
      y + 13
    );
    y += 18;
  }

  // Push summary near bottom nicely if few items
  const summaryTop = Math.max(y + 18, 540);
  pdf.setDrawColor(100, 116, 139);
  pdf.line(margin, summaryTop, margin + width, summaryTop);

  // Summary Block (Flipped for Mode A)
  const sumLeft = margin + width * 0.56;
  pdf.line(sumLeft, summaryTop, sumLeft, summaryTop + 98);

  // Amount in words on left side of summary
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.1);
  pdf.setTextColor(100, 116, 139);
  pdf.text('AMOUNT CHARGEABLE (IN WORDS)', margin + 8, summaryTop + 14);
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(8);
  const wordsLines = pdf.splitTextToSize(result.amountInWords, width * 0.52);
  pdf.text(wordsLines, margin + 8, summaryTop + 28);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    `Proration Multiplier: ${result.multiplier.toFixed(6)}`,
    margin + 8,
    summaryTop + 72
  );
  pdf.text(
    `FOB Basis (for RoDTEP / Drawback): ${formatUSD(result.totalFob)}`,
    margin + 8,
    summaryTop + 85
  );

  // Right side summary ladder
  const summaryRows: Array<{ label: string; value: string; bold?: boolean; accent?: boolean }> =
    isFobToCif
      ? [
          { label: 'CIF US$', value: formatUSD(result.totalCif), bold: true, accent: true },
          { label: 'Sea Freight US$', value: formatUSD(result.seaFreight) },
          { label: 'Insurance US$', value: formatUSD(result.insurance) },
          ...(Math.abs(result.roundOff) > 0
            ? [{ label: 'Round off US$', value: formatUSD(result.roundOff) }]
            : []),
          { label: 'TOTAL FOB VALUE US$', value: formatUSD(result.totalFob), bold: true },
        ]
      : [
          { label: 'TOTAL CIF VALUE US$', value: formatUSD(result.totalCif), bold: true },
          { label: 'Less: Sea Freight US$', value: formatUSD(result.seaFreight) },
          { label: 'Less: Insurance US$', value: formatUSD(result.insurance) },
          ...(Math.abs(result.roundOff) > 0
            ? [{ label: 'Round off US$', value: formatUSD(result.roundOff) }]
            : []),
          { label: 'TOTAL FOB VALUE US$', value: formatUSD(result.totalFob), bold: true, accent: true },
        ];

  let sy = summaryTop + 18;
  summaryRows.forEach((sr) => {
    if (sr.accent) {
      pdf.setFillColor(236, 253, 245);
      pdf.rect(sumLeft + 1, sy - 11, margin + width - sumLeft - 2, 17, 'F');
    }
    pdf.setFont('helvetica', sr.bold ? 'bold' : 'normal');
    pdf.setFontSize(sr.bold ? 8.4 : 7.8);
    pdf.setTextColor(sr.accent ? 5 : 15, sr.accent ? 150 : 23, sr.accent ? 105 : 42);
    pdf.text(sr.label, sumLeft + 8, sy);
    pdf.text(sr.value, margin + width - 8, sy, { align: 'right' });
    sy += 17;
  });

  // Bottom block: Supplier details + Declaration + Signature
  const footerTop = summaryTop + 98;
  pdf.setDrawColor(100, 116, 139);
  pdf.line(margin, footerTop, margin + width, footerTop);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.1);
  pdf.setTextColor(100, 116, 139);
  pdf.text('SUPPLIER FACTORY DETAILS & GSTIN', margin + 8, footerTop + 14);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.6);
  pdf.setTextColor(15, 23, 42);
  pdf.text((metadata.supplierDetails || 'Same as Exporter').slice(0, 96), margin + 8, footerTop + 26);

  pdf.line(margin, footerTop + 36, margin + width, footerTop + 36);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.1);
  pdf.setTextColor(100, 116, 139);
  pdf.text('DECLARATION', margin + 8, footerTop + 49);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.1);
  pdf.setTextColor(51, 65, 85);
  const declLines = pdf.splitTextToSize(metadata.declaration, width * 0.62);
  pdf.text(declLines.slice(0, 5), margin + 8, footerTop + 61);

  // Authorized Signatory box
  const sigX = margin + width * 0.66;
  pdf.line(sigX, footerTop + 36, sigX, 800);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text(
    `For ${(metadata.exporterName || 'Exporter').slice(0, 26)}`,
    sigX + 8,
    footerTop + 50
  );
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.2);
  pdf.setTextColor(100, 116, 139);
  pdf.text('Authorized Signatory', sigX + 8, 790);

  const safeInv = (metadata.invoiceNo || 'commercial-invoice').replace(/[^a-zA-Z0-9-_]/g, '_');
  pdf.save(`${safeInv}-${targetTerm}.pdf`);
}
