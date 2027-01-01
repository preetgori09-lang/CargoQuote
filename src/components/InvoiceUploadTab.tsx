import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
} from 'lucide-react';
import type { InvoiceDocumentState } from '../types/invoice';
import {
  downloadSampleExcelTemplate,
  parseCommercialInvoiceFile,
  type ParsedSpreadsheetResult,
} from '../utils/spreadsheet';

interface InvoiceUploadTabProps {
  onImportDocument: (doc: InvoiceDocumentState) => void;
  onProceedToBuilder: () => void;
}

export function InvoiceUploadTab({
  onImportDocument,
  onProceedToBuilder,
}: InvoiceUploadTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedSpreadsheetResult | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setParsing(true);
    try {
      const result = await parseCommercialInvoiceFile(file);
      setParsed(result);
      onImportDocument(result.document);
    } catch (err) {
      setParsed(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to parse file. Please upload a valid .xlsx, .xls, or .csv invoice.'
      );
    } finally {
      setParsing(false);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          isDragging
            ? 'border-[#059669] bg-emerald-50/60'
            : 'border-slate-300 bg-[#F8FAFC] hover:border-slate-400'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#059669]">
          <UploadCloud className="h-6 w-6" />
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
          Drop your Commercial Invoice (.xlsx, .xls, or .csv)
        </h3>
        <p className="mt-1.5 max-w-lg text-xs sm:text-sm text-[#334155]">
          Auto-detects Description, HSN Code, Quantity SQF, Quantity, Unit, Price US$, Amount USD,
          Sea Freight, Insurance, and preserves Indian export header/footer metadata (IEC, PAN,
          GSTIN, LUT/ARN, ports, and container details).
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="hidden"
        />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={parsing}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            {parsing ? 'Parsing Invoice...' : 'Choose Excel / CSV File'}
          </button>

          <button
            type="button"
            onClick={downloadSampleExcelTemplate}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0 text-slate-500" />
            Download Sample .XLSX
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Could not parse invoice file</p>
            <p className="mt-0.5 text-red-700">{error}</p>
          </div>
        </div>
      )}

      {parsed && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              <div>
                <h4 className="text-sm font-semibold text-[#0F172A]">
                  Invoice imported — {parsed.detectedRowsCount} line items ready
                </h4>
                <ul className="mt-1.5 space-y-1 text-xs text-[#334155]">
                  {parsed.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                  <li>
                    Detected direction:{' '}
                    <span className="font-semibold text-[#0F172A]">
                      {parsed.detectedMode === 'fob-to-cif' ? 'FOB → CIF' : 'CIF → FOB'}
                    </span>{' '}
                    (you can switch modes anytime in the header above).
                  </li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToBuilder}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
            >
              Edit in Line-Item Builder
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {parsed.document.metadata.preservedHeaderNotes &&
            parsed.document.metadata.preservedHeaderNotes.length > 0 && (
              <div className="mt-4 border-t border-emerald-200/70 pt-3">
                <p className="text-xs font-medium text-[#047857]">
                  Preserved Invoice Header Lines ({parsed.document.metadata.preservedHeaderNotes.length})
                </p>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {parsed.document.metadata.preservedHeaderNotes.slice(0, 3).join(' · ')}
                </p>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
