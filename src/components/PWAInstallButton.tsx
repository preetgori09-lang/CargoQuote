import { useState } from 'react';
import { Check, Download, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showHint, setShowHint] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
        <Check className="h-4 w-4 shrink-0" />
        Installed as Desktop App
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
      >
        <Download className="h-4 w-4 shrink-0" />
        Install Desktop App
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowHint((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer whitespace-nowrap"
      >
        <Monitor className="h-4 w-4 shrink-0" />
        {isIOS ? 'Add to Home Screen' : 'How to Install App'}
      </button>

      {showHint && (
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-[#334155]">
          {isIOS ? (
            <p>
              Tap the <strong className="text-[#0F172A]">Share</strong> button in Safari, then
              select <strong className="text-[#0F172A]">Add to Home Screen</strong>.
            </p>
          ) : (
            <p>
              In <strong className="text-[#0F172A]">Chrome or Microsoft Edge</strong>, click the
              menu (<strong className="text-[#0F172A]">⋮</strong> or{' '}
              <strong className="text-[#0F172A]">⋯</strong>) →{' '}
              <strong className="text-[#0F172A]">Apps / Save and share</strong> →{' '}
              <strong className="text-[#0F172A]">Install CargoQuote</strong> to add a standalone
              desktop shortcut that works offline.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
