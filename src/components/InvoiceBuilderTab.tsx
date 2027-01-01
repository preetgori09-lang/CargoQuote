import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, Plus, Trash2 } from 'lucide-react';
import type {
  InvoiceDocumentState,
  InvoiceLineItem,
  InvoiceMetadata,
  InvoiceUnit,
  PricingBasis,
} from '../types/invoice';
import { createBlankLineItem, formatUSD, INVOICE_UNITS } from '../utils/invoiceMath';

interface InvoiceBuilderTabProps {
  doc: InvoiceDocumentState;
  onChangeDoc: (patch: Partial<InvoiceDocumentState>) => void;
  onChangeMetadata: (patch: Partial<InvoiceMetadata>) => void;
}

export function InvoiceBuilderTab({
  doc,
  onChangeDoc,
  onChangeMetadata,
}: InvoiceBuilderTabProps) {
  const [showMetaDrawer, setShowMetaDrawer] = useState(false);
  const priceHeaderLabel =
    doc.mode === 'fob-to-cif' ? 'FOB Price (US$)' : 'CIF Price (US$)';

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    onChangeDoc({
      items: doc.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const addItem = () => {
    onChangeDoc({ items: [...doc.items, createBlankLineItem()] });
  };

  const removeItem = (id: string) => {
    if (doc.items.length <= 1) return;
    onChangeDoc({ items: doc.items.filter((item) => item.id !== id) });
  };

  const computeRowPreview = (item: InvoiceLineItem): number => {
    const qty = Number(item.quantity) || 0;
    const sqf = Number(item.qtySqf) || 0;
    const price = Number(item.unitPrice) || 0;
    const billingQty = item.pricingBasis === 'SQF' && sqf > 0 ? sqf : qty;
    return billingQty * price;
  };

  return (
    <div className="space-y-6">
      {/* Editable Line Items Spreadsheet Table */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Commercial Invoice Line Items
            </h3>
            <p className="text-xs text-slate-500">
              Use <span className="font-mono text-[#0F172A]">SQF</span> basis for area-priced tiles
              or <span className="font-mono text-[#0F172A]">QTY</span> basis for standard piece/box
              items.
            </p>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#059669] transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Line Item
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[900px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                <th className="py-2.5 pl-3 pr-2 w-10">#</th>
                <th className="py-2.5 px-2 min-w-[220px]">Description of Goods</th>
                <th className="py-2.5 px-2 w-28">HSN Code</th>
                <th className="py-2.5 px-2 w-24 text-right">Qty SQF</th>
                <th className="py-2.5 px-2 w-22 text-right">Quantity</th>
                <th className="py-2.5 px-2 w-24">Unit</th>
                <th className="py-2.5 px-2 w-20">Basis</th>
                <th className="py-2.5 px-2 w-28 text-right">{priceHeaderLabel}</th>
                <th className="py-2.5 px-2 w-28 text-right">
                  {doc.mode === 'fob-to-cif' ? 'FOB Amt' : 'CIF Amt'}
                </th>
                <th className="py-2.5 pl-2 pr-3 w-10" aria-label="Remove row" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {doc.items.map((item, idx) => (
                <tr key={item.id} className="group hover:bg-slate-50/60">
                  <td className="py-2 pl-3 pr-2 font-mono text-xs text-slate-400 align-middle">
                    {idx + 1}
                  </td>
                  <td className="py-2 px-1.5">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      placeholder="Product description"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm text-[#0F172A] transition-colors hover:border-slate-200 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                    />
                  </td>
                  <td className="py-2 px-1.5">
                    <input
                      type="text"
                      value={item.hsn}
                      onChange={(e) => updateItem(item.id, { hsn: e.target.value })}
                      placeholder="69072200"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 font-mono text-xs text-[#334155] tabular-nums transition-colors hover:border-slate-200 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                    />
                  </td>
                  <td className="py-2 px-1.5">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.qtySqf}
                      onChange={(e) => updateItem(item.id, { qtySqf: e.target.value })}
                      placeholder="—"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-right font-mono text-xs text-[#0F172A] tabular-nums transition-colors hover:border-slate-200 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                    />
                  </td>
                  <td className="py-2 px-1.5">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                      placeholder="0"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums transition-colors hover:border-slate-200 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                    />
                  </td>
                  <td className="py-2 px-1.5">
                    <select
                      aria-label={`Unit for row ${idx + 1}`}
                      value={item.unit}
                      onChange={(e) =>
                        updateItem(item.id, { unit: e.target.value as InvoiceUnit })
                      }
                      className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-1.5 py-1.5 text-xs font-medium text-[#334155] focus:border-[#059669] focus:outline-none"
                    >
                      {INVOICE_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-1.5">
                    <select
                      aria-label={`Pricing basis for row ${idx + 1}`}
                      value={item.pricingBasis}
                      onChange={(e) =>
                        updateItem(item.id, { pricingBasis: e.target.value as PricingBasis })
                      }
                      className={`w-full rounded-md border px-1.5 py-1.5 font-mono text-xs font-medium focus:border-[#059669] focus:outline-none ${
                        item.pricingBasis === 'SQF'
                          ? 'border-emerald-300 bg-emerald-50 text-[#047857]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <option value="QTY">QTY</option>
                      <option value="SQF">SQF</option>
                    </select>
                  </td>
                  <td className="py-2 px-1.5">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(item.id, { unitPrice: e.target.value })}
                      placeholder="0.00"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums transition-colors hover:border-slate-200 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                    />
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                    {formatUSD(computeRowPreview(item))}
                  </td>
                  <td className="py-2 pl-1 pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={doc.items.length <= 1}
                      aria-label={`Delete row ${idx + 1}`}
                      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-slate-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shipment-Level Sea Freight & Insurance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <label
            htmlFor="inv-sea-freight"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            Sea Freight (US$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
              $
            </span>
            <input
              id="inv-sea-freight"
              type="number"
              min="0"
              step="any"
              value={doc.seaFreight}
              onChange={(e) => onChangeDoc({ seaFreight: e.target.value })}
              placeholder="e.g. 12855.00"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-8 pr-3 font-mono text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Ocean freight paid from port of loading to destination port.
          </p>
        </div>

        <div>
          <label
            htmlFor="inv-insurance"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            Marine Insurance (US$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
              $
            </span>
            <input
              id="inv-insurance"
              type="number"
              min="0"
              step="any"
              value={doc.insurance}
              onChange={(e) => onChangeDoc({ insurance: e.target.value })}
              placeholder="e.g. 80.00"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-8 pr-3 font-mono text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Total policy premium to allocate proportionally across HSN items.
          </p>
        </div>
      </div>

      {/* Collapsible Indian Export Metadata Drawer */}
      <div className="border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={() => setShowMetaDrawer((prev) => !prev)}
          className="inline-flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-left text-xs sm:text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-100/80 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-500 shrink-0" />
            Exporter, IEC/GSTIN/LUT, Consignee &amp; Port Details (for PDF / Excel export)
          </span>
          {showMetaDrawer ? (
            <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showMetaDrawer && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC]/60 p-4">
            <MetaField
              label="Exporter Name"
              value={doc.metadata.exporterName}
              onChange={(v) => onChangeMetadata({ exporterName: v })}
              placeholder="Gujarat Ceramix & Exports Pvt. Ltd."
            />
            <MetaField
              label="Invoice No."
              value={doc.metadata.invoiceNo}
              onChange={(v) => onChangeMetadata({ invoiceNo: v })}
              placeholder="GCE/EXP/26-27/114"
            />
            <MetaField
              label="Invoice Date"
              value={doc.metadata.invoiceDate}
              onChange={(v) => onChangeMetadata({ invoiceDate: v })}
              placeholder="YYYY-MM-DD"
            />
            <MetaField
              label="Exporter Address"
              value={doc.metadata.exporterAddress}
              onChange={(v) => onChangeMetadata({ exporterAddress: v })}
              placeholder="Morbi, Gujarat, India"
              className="sm:col-span-2"
            />
            <MetaField
              label="LUT / ARN Number"
              value={doc.metadata.lutArn}
              onChange={(v) => onChangeMetadata({ lutArn: v })}
              placeholder="AD2403260491827"
            />
            <MetaField
              label="IEC Code"
              value={doc.metadata.iec}
              onChange={(v) => onChangeMetadata({ iec: v })}
              placeholder="AAFCG4821K"
            />
            <MetaField
              label="PAN"
              value={doc.metadata.pan}
              onChange={(v) => onChangeMetadata({ pan: v })}
              placeholder="AAFCG4821K"
            />
            <MetaField
              label="GSTIN"
              value={doc.metadata.gstin}
              onChange={(v) => onChangeMetadata({ gstin: v })}
              placeholder="24AAFCG4821K1Z5"
            />
            <MetaField
              label="Consignee / Buyer Name"
              value={doc.metadata.consigneeName}
              onChange={(v) => onChangeMetadata({ consigneeName: v })}
              placeholder="Al Noor Building Materials LLC"
            />
            <MetaField
              label="Consignee Address"
              value={doc.metadata.consigneeAddress}
              onChange={(v) => onChangeMetadata({ consigneeAddress: v })}
              placeholder="Dubai, UAE"
            />
            <MetaField
              label="Notify Party"
              value={doc.metadata.notifyParty}
              onChange={(v) => onChangeMetadata({ notifyParty: v })}
              placeholder="Same as Consignee"
            />
            <MetaField
              label="Port of Loading"
              value={doc.metadata.portOfLoading}
              onChange={(v) => onChangeMetadata({ portOfLoading: v })}
              placeholder="Mundra Port, India (INMUN)"
            />
            <MetaField
              label="Port of Discharge"
              value={doc.metadata.portOfDischarge}
              onChange={(v) => onChangeMetadata({ portOfDischarge: v })}
              placeholder="Jebel Ali Port, UAE (AEJEA)"
            />
            <MetaField
              label="Container Marks & Nos."
              value={doc.metadata.containerMarks}
              onChange={(v) => onChangeMetadata({ containerMarks: v })}
              placeholder="MSKU-948217-4 / 1x40ft HC"
            />
            <MetaField
              label="Gross Weight"
              value={doc.metadata.grossWeight}
              onChange={(v) => onChangeMetadata({ grossWeight: v })}
              placeholder="26,450 KGS"
            />
            <MetaField
              label="Net Weight"
              value={doc.metadata.netWeight}
              onChange={(v) => onChangeMetadata({ netWeight: v })}
              placeholder="25,800 KGS"
            />
            <MetaField
              label="Supplier Factory & GSTIN"
              value={doc.metadata.supplierDetails}
              onChange={(v) => onChangeMetadata({ supplierDetails: v })}
              placeholder="Factory Name · GSTIN · City"
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Invoice Declaration (LUT / Customs)
              </label>
              <textarea
                rows={2}
                value={doc.metadata.declaration}
                onChange={(e) => onChangeMetadata({ declaration: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MetaFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

function MetaField({ label, value, onChange, placeholder, className = '' }: MetaFieldProps) {
  return (
    <div className={className}>
      <label className="block text-xs font-medium text-[#334155] mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
      />
    </div>
  );
}
