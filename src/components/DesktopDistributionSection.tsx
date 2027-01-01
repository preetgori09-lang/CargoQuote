import { useState } from 'react';
import { Check, Copy, FileCode2, MonitorSmartphone, Terminal } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

const BUILD_COMMAND =
  'npm install && npm install --no-save electron electron-builder && npx vite build --config vite.electron.config.ts && npx electron-builder --win --x64';

export function DesktopDistributionSection() {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(BUILD_COMMAND);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = BUILD_COMMAND;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2200);
    }
  };

  return (
    <section
      id="desktop-app"
      className="scroll-mt-24 border-t border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Desktop App &amp; Windows .EXE Packaging
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#334155]">
            Share CargoQuote with buyers, staff, or your CHA as an offline-ready desktop app—either
            installed directly from the browser or compiled into standalone Windows{' '}
            <span className="font-mono text-xs text-[#0F172A]">.exe</span> files using the included
            Electron packaging kit.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Option 1: Instant Offline Desktop Install (PWA) */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0F172A]">
                <MonitorSmartphone className="h-5 w-5 text-[#059669] shrink-0" />
                <span>Option 1: Instant Offline Desktop Install</span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#334155]">
                Best for immediate sharing. Works on Windows, macOS, Android, and iOS in a
                dedicated standalone window with its own icon, offline caching, and zero Windows
                SmartScreen warnings.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 pt-1">
                <li>· Opens in a clean app window with no browser address bar</li>
                <li>· Works offline once loaded—ideal for factory or warehouse PCs</li>
                <li>· Auto-updates silently when you publish a new version</li>
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200/80">
              <PWAInstallButton />
            </div>
          </div>

          {/* Option 2: Standalone Windows .EXE Packaging Kit */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0F172A]">
                <FileCode2 className="h-5 w-5 text-[#0F172A] shrink-0" />
                <span>Option 2: Standalone Windows .EXE Installer</span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#334155]">
                This project includes ready-made Electron packaging files to generate both{' '}
                <span className="font-mono text-xs text-[#0F172A]">CargoQuote-Portable.exe</span>{' '}
                (single-file, no installation needed) and{' '}
                <span className="font-mono text-xs text-[#0F172A]">CargoQuote-Setup.exe</span>{' '}
                (Windows installer with Start Menu &amp; Desktop shortcut).
              </p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    Run on Windows (Node.js 18+)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCommand()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
                  >
                    {copiedCmd ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[#0F172A]">
                  {BUILD_COMMAND}
                </pre>
              </div>
            </div>

            <p className="mt-5 pt-4 border-t border-slate-200/80 text-xs text-slate-500 leading-relaxed">
              No local Windows build tools? Push this project to GitHub—the included{' '}
              <span className="font-mono text-[11px] text-[#334155]">
                .github/workflows/build-windows-exe.yml
              </span>{' '}
              automatically builds downloadable Windows <span className="font-mono text-[11px]">.exe</span>{' '}
              files in the cloud.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
