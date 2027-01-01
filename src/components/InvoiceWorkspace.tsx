import { useMemo, useState } from 'react';
import { FileSpreadsheet, FlaskConical, Lock, PencilLine, RotateCcw } from 'lucide-react';
import type {
  InvoiceDocumentState,
  InvoiceMetadata,
  InvoiceMode,
} from '../types/invoice';
import {
  calculateInvoiceProration,
  createBlankLineItem,
  EMPTY_METADATA,
  SAMPLE_EXPORT_INVOICE,
} from '../utils/invoiceMath';
import { InvoiceUploadTab } from './InvoiceUploadTab';
import { InvoiceBuilderTab } from './InvoiceBuilderTab';
import { InvoiceResultsView } from './InvoiceResultsView';

interface InvoiceWorkspaceProps {
  doc: InvoiceDocumentState;
  onChangeDoc: (next: InvoiceDocumentState) => void;
  onLoadSample: () => void;
}

export function InvoiceWorkspace({
  doc,
  onChangeDoc,
  onLoadSample,
}: InvoiceWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'builder'>('builder');

  const result = useMemo(() => calculateInvoiceProration(doc), [doc]);

  const handlePatchDoc = (patch: Partial<InvoiceDocumentState>) => {
    onChangeDoc({ ...doc, ...patch });
  };

  const handlePatchMetadata = (patch: Partial<InvoiceMetadata>) => {
    onChangeDoc({
      ...doc,
      metadata: { ...doc.metadata, ...patch },
    });
  };

  const handleModeChange = (mode: InvoiceMode) => {
    if (mode === doc.mode) return;
    onChangeDoc({ ...doc, mode });
  };

  const handleResetInvoice = () => {
    onChangeDoc({
      mode: doc.mode,
      items: [createBlankLineItem()],
      seaFreight: '',
      insurance: '',
      metadata: { ...EMPTY_METADATA },
    });
    setActiveTab('builder');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Top Workspace Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8 py-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Mode Switcher */}
          <div
            className="inline-flex rounded-lg bg-slate-100 p-1"
            role="tablist"
            aria-label="Invoice conversion mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={doc.mode === 'fob-to-cif'}
              onClick={() => handleModeChange('fob-to-cif')}
              className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                doc.mode === 'fob-to-cif'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#334155] hover:text-[#0F172A]'
              }`}
            >
              FOB → CIF Invoice
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={doc.mode === 'cif-to-fob'}
              onClick={() => handleModeChange('cif-to-fob')}
              className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                doc.mode === 'cif-to-fob'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#334155] hover:text-[#0F172A]'
              }`}
            >
              CIF → FOB Reverse
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5 text-[#059669] shrink-0" />
            100% Client-Side · Your Invoice Data Stays Local
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onLoadSample();
              setActiveTab('builder');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-100/70 cursor-pointer whitespace-nowrap"
          >
            <FlaskConical className="h-3.5 w-3.5 shrink-0" />
            Load Sample Export Invoice
          </button>
          <button
            type="button"
            onClick={handleResetInvoice}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            Clear
          </button>
        </div>
      </div>

      {/* Tab Selector: Upload Excel/CSV vs Interactive Line-Item Builder */}
      <div className="border-b border-slate-200 bg-[#F8FAFC]/70 px-5 sm:px-8">
        <div className="flex items-center gap-6" role="tablist" aria-label="Invoice input method">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upload'}
            onClick={() => setActiveTab('upload')}
            className={`inline-flex items-center gap-2 border-b-2 py-3.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'upload'
                ? 'border-[#059669] text-[#047857]'
                : 'border-transparent text-slate-500 hover:text-[#0F172A]'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            Upload Excel / CSV Invoice
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'builder'}
            onClick={() => setActiveTab('builder')}
            className={`inline-flex items-center gap-2 border-b-2 py-3.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'builder'
                ? 'border-[#059669] text-[#047857]'
                : 'border-transparent text-slate-500 hover:text-[#0F172A]'
            }`}
          >
            <PencilLine className="h-4 w-4 shrink-0" />
            Interactive Invoice Builder ({doc.items.length})
          </button>
        </div>
      </div>

      {/* Active Tab Content */}
      <div className="p-5 sm:p-8">
        {activeTab === 'upload' ? (
          <InvoiceUploadTab
            onImportDocument={(imported) => onChangeDoc(imported)}
            onProceedToBuilder={() => setActiveTab('builder')}
          />
        ) : (
          <InvoiceBuilderTab
            doc={doc}
            onChangeDoc={handlePatchDoc}
            onChangeMetadata={handlePatchMetadata}
          />
        )}
      </div>

      {/* Live Proration Results & Document Preview */}
      <InvoiceResultsView doc={doc} result={result} />
    </div>
  );
}

export { SAMPLE_EXPORT_INVOICE };
