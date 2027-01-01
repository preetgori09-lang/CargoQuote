# Building CargoQuote as a Windows `.exe`

CargoQuote ships with a ready-to-use Electron packaging setup so you can distribute standalone Windows executables (`CargoQuote-Portable.exe` and `CargoQuote-Setup.exe`) that run 100% offline with zero browser or server needed.

## Option A: Build Automatically on GitHub (Easiest — No Setup Needed)

1. Push this project to a GitHub repository.
2. Open the **Actions** tab on GitHub.
3. Select **Build Windows EXE** → click **Run workflow**.
4. When it finishes (~2–3 minutes), download **`CargoQuote-Windows-EXE`** from the Artifacts section. It contains:
   - `CargoQuote-Portable-0.0.0.exe` — Single standalone file you can email, WhatsApp, or share on USB (no installation required).
   - `CargoQuote-Setup-0.0.0.exe` — Standard Windows installer with Desktop and Start Menu shortcuts.

## Option B: Build Locally on a Windows PC

Requirements: [Node.js 18+](https://nodejs.org/)

```bash
npm install
npm install --no-save electron electron-builder
npx vite build --config vite.electron.config.ts
npx electron-builder --win --x64
```

Output `.exe` files appear inside the `release/` folder.

## Included Files

- `electron/main.cjs` — Secure Electron window shell (loads `dist-electron/index.html` offline; opens WhatsApp/email links in the default browser).
- `vite.electron.config.ts` — Dedicated Vite build config using relative paths (`base: './'`) for offline `file://` loading.
- `electron-builder.json` — Windows Portable + NSIS installer build configuration.
- `build/icon.ico` & `build/icon.png` — Application launcher icons.
- `.github/workflows/build-windows-exe.yml` — Automated cloud Windows build workflow.

## Notes on Windows SmartScreen

Unsigned `.exe` files may show a *"Windows protected your PC"* notice the first time someone opens them. Users can click **More info → Run anyway**. For public distribution without the notice, sign the executable with a code-signing certificate via `electron-builder` environment variables (`CSC_LINK` and `CSC_KEY_PASSWORD`).
