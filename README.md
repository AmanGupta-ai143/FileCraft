# FileCraft
`npm install`, then `npm run dev`. `npm run build` checks types and builds; `npm test` tests merging.

## Development log: Milestone 1 (27 Dec 2026)
- Done: React/TS/Vite/Tailwind setup, tool registry, routing, search, category filter, Merge PDF.
- Decisions: browser-only, no backend; pdf-lib loads on first merge; unfinished tools show "coming soon".
- Limits: 100 MB total; no encrypted PDFs; no Web Worker or cancel yet; no ESLint, legal pages or SEO per route.
- Milestone 2: category pages, homepage sections, info pages, page titles. Legal text is a draft; contact details are missing.
- Done: Split PDF (ZIP for multiple ranges) and Rotate PDF.
- Done: Extract pages, Image to PDF, PDF to JPG, JPG to PNG, PNG to JPG.
- Done: Compress PDF, OCR PDF (text output, 30 pages; loads Tesseract assets from jsDelivr).
- Next: Word and Excel to PDF need a server decision.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, import the repository (framework: Vite; defaults are fine).
3. Add the environment variable `SITE_URL` with your domain, such as `filecraft.example`, then redeploy.
4. Open every tool on the live site once, then submit `/sitemap.xml` in Google Search Console.
