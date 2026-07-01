# Business Case Rechner

React + Vite + TypeScript-App zur Kalkulation von Business Cases (Nutzen, Kosten, NPV, IRR, Payback, Sensitivität).

## Entwicklung

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest gegen Excel-Referenzwerte
npm run build      # Produktion → dist/
```

## Deployment auf Vercel

1. Repo bei GitHub anlegen und pushen.
2. Auf [vercel.com](https://vercel.com) mit GitHub einloggen → **Add New → Project** → Repo auswählen.
3. **Root Directory** auf `app` setzen. Framework wird automatisch als Vite erkannt.
4. **Deploy** klicken.

Der teilbare Link steht direkt danach zur Verfügung (`<projekt>.vercel.app`).

## Kalkulationslogik

Alle Berechnungen liegen in `src/calc/engine.ts` und sind gegen die Excel-Referenz validiert
(`src/calc/engine.test.ts`) — Payback ≈ 2,08 J, ROI Y5 ≈ 59 % bei den Defaultwerten.
# business-case-app
