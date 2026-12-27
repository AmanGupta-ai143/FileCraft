import { Link } from 'react-router-dom'
import { Archive, Combine, Droplet, Hash, Scaling, Shrink, FileImage, FileOutput, FileText, Image, ImageDown, Images, Minimize2, RotateCw, ScanText, Scissors, Table, type LucideIcon } from 'lucide-react'
import type { Tool } from './registry'

const icons: Record<string, LucideIcon> = {
  'merge-pdf': Combine, 'add-page-numbers': Hash, 'watermark-pdf': Droplet, 'compress-image': Shrink, 'resize-image': Scaling, 'create-zip': Archive, 'split-pdf': Scissors, 'compress-pdf': Minimize2, 'rotate-pdf': RotateCw,
  'extract-pdf-pages': FileOutput, 'image-to-pdf': Images, 'pdf-to-jpg': FileImage, 'jpg-to-png': Image,
  'png-to-jpg': ImageDown, 'word-to-pdf': FileText, 'excel-to-pdf': Table, 'ocr-pdf': ScanText,
}
const tones: Record<Tool['category'], string> = {
  PDF: 'bg-rose-50 text-rose-600', Image: 'bg-amber-50 text-amber-700', Word: 'bg-blue-50 text-blue-700',
  Excel: 'bg-emerald-50 text-emerald-700', OCR: 'bg-violet-50 text-violet-700', Files: 'bg-slate-100 text-slate-700',
}

export default function ToolCard({ tool }: { tool: Tool }) {
  const Icon = icons[tool.slug] ?? FileText
  const body = <>
    <span className={`grid h-12 w-12 place-items-center rounded-xl ${tones[tool.category]}`}><Icon size={24} aria-hidden /></span>
    <h2 className="mt-4 text-lg font-semibold">{tool.name}</h2>
    <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
    <span className={`mt-auto pt-4 text-sm font-medium ${tool.ready ? 'text-brand' : 'text-slate-500'}`}>{tool.ready ? 'Open tool' : 'Coming soon'}</span>
  </>
  const base = 'flex h-full flex-col rounded-2xl border p-5'
  return tool.ready
    ? <Link to={`/${tool.slug}`} className={`${base} border-slate-200 bg-white shadow-sm transition hover:border-brand hover:shadow-lg motion-safe:hover:-translate-y-1`}>{body}</Link>
    : <div className={`${base} border-slate-200/70 bg-white/60`}>{body}</div>
}
