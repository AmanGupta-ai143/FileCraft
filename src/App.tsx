import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { categories, tools } from './registry'
import MergeTool from './MergeTool'
import PageTool from './PageTool'
import ConvertTool from './ConvertTool'
import { LIMIT, used } from './quota'
import seo from './seo.json'
import ToolCard from './ToolCard'
import { faqs, pages } from './pages'

const intro: Record<string, string> = {
  PDF: 'Organise, combine and convert PDF files.', Image: 'Convert images between common formats.',
  Word: 'Turn Word documents into other formats.', Excel: 'Turn spreadsheets into other formats.',
  OCR: 'Get text out of scanned pages.', Files: 'Pack files together.',
}

const steps: Record<string, string[]> = {
  'merge-pdf': ['Add two or more PDFs.', 'Arrange them with the arrows.', 'Merge, then download.'],
  'split-pdf': ['Add one PDF.', 'Enter page ranges, such as 1-3, 5.', 'Split, then download the PDF or ZIP.'],
  'rotate-pdf': ['Add one PDF.', 'Pick an angle and, if needed, the pages.', 'Rotate, then download.'],
}

function Usage() {
  const [count, setCount] = useState(used)
  useEffect(() => {
    const update = () => setCount(used())
    window.addEventListener('fc-usage', update)
    return () => window.removeEventListener('fc-usage', update)
  }, [])
  return <p className="mb-4 text-sm font-medium text-brand">{Math.max(0, LIMIT - count)} of {LIMIT} free tasks left today</p>
}

function NotFound() {
  return <main className="wrap py-12"><p>That page isn’t available. <Link className="underline" to="/">See all tools</Link></p></main>
}

function Directory() {
  const { name } = useParams()
  const category = categories.find(c => c.toLowerCase() === name)
  const [q, setQ] = useState('')
  const found = tools.filter(t => (!category || t.category === category) &&
    `${t.name} ${t.description}`.toLowerCase().includes(q.toLowerCase()))
  if (name && !category) return <NotFound />
  return <main><div className="bg-mist"><div className="wrap py-12">
    <h1 className="max-w-xl text-4xl font-semibold tracking-tight">{category ? `${category} tools` : 'Everything you need to work with documents.'}</h1>
    {category && <p className="mt-3 text-slate-600">{intro[category]}</p>}
    <input type="search" aria-label="Search tools" placeholder="Search tools, such as merge PDF" value={q}
      onChange={e => { setQ(e.target.value) }} className="mt-6 w-full max-w-xl rounded-xl border border-slate-300 bg-white px-5 py-4 shadow-sm" />
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{found.map(t =>
      <li key={t.slug}><ToolCard tool={t} /></li>)}</ul>
    {!found.length && <p>No tool matches. Try a shorter word such as “PDF”.</p>}
  </div></div>
    {!category && <div className="wrap space-y-16 py-16">
      <section><h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">{['Pick a tool', 'Add your files', 'Download the result'].map((step, i) =>
          <li key={step} className="rounded-2xl bg-brand-soft p-5 font-medium"><span className="mr-3 text-brand">{i + 1}</span>{step}</li>)}</ol></section>
      <section><h2 className="text-2xl font-semibold">Why FileCraft</h2>
        <p className="mt-3 max-w-2xl text-slate-600">Your files stay on your device, there is no account to create, and it works on a phone or a computer.</p></section>
      <section className="max-w-2xl"><h2 className="text-2xl font-semibold">Questions</h2>{faqs.map(([question, answer]) =>
        <details key={question} className="border-b py-4"><summary className="cursor-pointer font-medium">{question}</summary><p className="mt-2 text-slate-600">{answer}</p></details>)}</section>
    </div>}
  </main>
}

function InfoPage({ id }: { id: string }) {
  const page = pages[id]
  return <main className="wrap max-w-2xl py-12">
    <h1 className="text-3xl font-semibold">{page.title}</h1>
    {page.blocks.map(([h, text]) => <section key={h} className="mt-6"><h2 className="font-semibold">{h}</h2><p className="mt-1 text-slate-600">{text}</p></section>)}
  </main>
}

function ToolPage() {
  const { slug } = useParams()
  const tool = tools.find(t => t.slug === slug && t.ready)
  if (!tool) return <NotFound />
  return <main className="wrap max-w-2xl py-10">
    <Link to="/" className="text-sm underline">All tools</Link>
    <h1 className="mt-3 text-3xl font-semibold">{tool.name}</h1>
    <p className="mb-6 mt-2">{(seo as Record<string, string[]>)[tool.slug]?.[1] ?? tool.description}</p>
    <Usage />
    {slug === 'merge-pdf' ? <MergeTool /> : slug === 'split-pdf' || slug === 'rotate-pdf'
      ? <PageTool key={slug} mode={slug === 'split-pdf' ? 'split' : 'rotate'} />
      : <ConvertTool key={slug} slug={tool.slug} label={tool.name} />}
    <h2 className="mt-10 text-xl font-semibold">How to use {tool.name}</h2>
    <ol className="mt-2 list-decimal pl-5">{(steps[tool.slug] ?? ['Add your file.', `Select ${tool.name}.`, 'Download the result.']).map(step => <li key={step}>{step}</li>)}</ol>
    <p className="mt-4 text-slate-600">{(seo as Record<string, string[]>)[tool.slug]?.[2]}</p>
  </main>
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const info = (seo as Record<string, string[]>)[pathname.slice(1)]
    document.querySelector('meta[name=description]')?.setAttribute('content', info?.[1] ?? 'Free document tools that work in your browser.')
    const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')
    if (canonical) canonical.href = new URL(pathname, canonical.href).href
    const id = pathname.split('/').pop() ?? ''
    const label = pages[id]?.title ?? tools.find(t => t.slug === id)?.name ?? categories.find(c => c.toLowerCase() === id)?.concat(' tools')
    document.title = label ? `${label} | FileCraft` : 'FileCraft: Your Documents. Simplified.'
  }, [pathname])
  return <>
    <header className="border-b"><nav className="wrap flex flex-wrap items-center gap-4 py-4">
      <Link to="/" className="mr-auto text-xl font-bold text-brand">FileCraft</Link>
      {categories.map(c => <Link key={c} to={`/category/${c.toLowerCase()}`} className="text-sm">{c}</Link>)}
    </nav></header>
    <Routes>
      <Route path="/" element={<Directory />} />
      <Route path="/category/:name" element={<Directory key={pathname} />} />
      {Object.keys(pages).map(id => <Route key={id} path={`/${id}`} element={<InfoPage id={id} />} />)}
      <Route path="/:slug" element={<ToolPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <footer className="border-t"><div className="wrap flex flex-wrap gap-x-6 gap-y-2 py-8 text-sm text-slate-600">
      <span className="mr-auto">FileCraft. Your documents, simplified.</span>
      {Object.entries(pages).map(([id, p]) => <Link key={id} to={`/${id}`}>{p.title}</Link>)}
    </div></footer>
  </>
}
