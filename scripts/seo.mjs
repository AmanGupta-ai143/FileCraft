// Gives each route its own HTML head, then writes sitemap.xml and robots.txt
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const seo = JSON.parse(readFileSync('src/seo.json', 'utf8'))
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = host && `https://${host.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
const template = readFileSync('dist/index.html', 'utf8')
const routes = [['', 'Your Documents. Simplified.', 'Free document tools that work in your browser.'],
  ...Object.entries(seo).map(([slug, [name, text]]) => [slug, name, text]),
  ...['pdf', 'image', 'ocr', 'files'].map(c => [`category/${c}`, `${c === 'image' ? 'Image' : c.toUpperCase()} tools`, `FileCraft ${c} tools.`]),
  ...['about', 'pricing', 'privacy', 'terms', 'cookies', 'disclaimer'].map(p => [p, p[0].toUpperCase() + p.slice(1), `FileCraft ${p} page.`])]
for (const [path, name, text] of routes) {
  const html = template
    .replace(/<title>.*<\/title>/, `<title>${path ? `${name} | FileCraft` : `FileCraft: ${name}`}</title>`)
    .replace(/(name="description" content=")[^"]*/, `$1${text}`)
    .replace('</head>', site ? `<link rel="canonical" href="${site}/${path}"></head>` : '</head>')
  if (path) mkdirSync(`dist/${path}`, { recursive: true })
  writeFileSync(`dist/${path ? `${path}/` : ''}index.html`, html)
}
if (site) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(([p]) => `<url><loc>${site}/${p}</loc></url>`).join('')}</urlset>`)
else console.warn('SITE_URL not set: skipped sitemap and canonical links')
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
