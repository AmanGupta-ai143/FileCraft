import { LIMIT, LIMIT_MESSAGE, recordTask, used } from './quota'
import { useEffect, useState } from 'react'
import { ArrowUp, X } from 'lucide-react'

const accepts: Record<string, string> = {
  'extract-pdf-pages': '.pdf', 'pdf-to-jpg': '.pdf', 'image-to-pdf': '.jpg,.jpeg,.png',
  'compress-pdf': '.pdf', 'add-page-numbers': '.pdf', 'watermark-pdf': '.pdf',
  'compress-image': '.jpg,.jpeg,.webp', 'resize-image': '.jpg,.jpeg,.png,.webp', 'create-zip': '', 'ocr-pdf': '.pdf', 'jpg-to-png': '.jpg,.jpeg', 'png-to-jpg': '.png',
}
const options: Record<string, [string, string][]> = {
  'compress-pdf': [['keep', 'Keep selectable text (small savings)'], ['images', 'Smaller scans (pages become images; text and links are lost)']],
  'ocr-pdf': [['eng', 'English'], ['hin', 'Hindi'], ['eng+hin', 'English and Hindi']],
}
const inputs: Record<string, [string, string]> = {
  'extract-pdf-pages': ['Pages to keep', '1-3, 5'], 'watermark-pdf': ['Watermark text (English letters)', 'CONFIDENTIAL'],
  'resize-image': ['New width in pixels', '1200'],
}
export default function ConvertTool({ slug, label }: { slug: string; label: string }) {
  const accept = accepts[slug], many = !accept.includes('pdf')
  const [files, setFiles] = useState<File[]>([])
  const [ranges, setRanges] = useState('')
  const [option, setOption] = useState(options[slug]?.[0][0] ?? '')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ url: string; name: string }>()
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])
  const update = (next: File[]) => { setFiles(next); setResult(undefined); setError(''); setStatus('') }

  function add(list: FileList | null) {
    if (!list?.length || busy) return
    const picked = [...list]
    if (picked.some(f => !f.size || !accept.split(',').some(x => f.name.toLowerCase().endsWith(x))))
      return setError(`Choose ${accept} files only.`)
    const next = many ? [...files, ...picked] : [picked[0]]
    if (next.reduce((n, f) => n + f.size, 0) > 100 * 1048576) return setError('Keep the total under 100 MB.')
    update(next)
  }
  async function run() {
    if (used() >= LIMIT) return setError(LIMIT_MESSAGE)
    setBusy(true); setError(''); setStatus('')
    try {
      const outputs = await (await import('./convert')).convert(slug, files, ranges, option, setStatus)
      let { data, name } = outputs[0]
      if (outputs.length > 1) {
        const zip = new (await import('jszip')).default()
        outputs.forEach(o => zip.file(o.name, o.data))
        data = await zip.generateAsync({ type: 'blob' }); name = `${slug}.zip`
      }
      recordTask()
      setResult({ url: URL.createObjectURL(data), name })
    } catch (e) {
      setError(e instanceof RangeError ? e.message : 'Conversion failed. The file may be damaged, protected or too large.')
    } finally { setBusy(false) }
  }
  return <div className="space-y-4">
    <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files) }}
      className="block cursor-pointer rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft p-10 text-center focus-within:ring-2 ring-brand">
      <span className="font-medium">Drop or choose {accept || 'any'} {many ? 'files' : 'file'}</span>
      <input type="file" accept={accept} multiple={many} className="sr-only" disabled={busy} onChange={e => { add(e.target.files); e.target.value = '' }} />
    </label>
    <ul>{files.map((f, i) => <li key={i} className="flex items-center gap-2 border-b py-2">
      <span className="min-w-0 flex-1 truncate">{f.name}</span>
      {many && <button className="p-2 disabled:opacity-30" aria-label="Move up" disabled={busy || !i}
        onClick={() => { const n = [...files]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; update(n) }}><ArrowUp size={16} /></button>}
      <button className="p-2" aria-label="Remove" disabled={busy} onClick={() => update(files.filter((_, j) => j !== i))}><X size={16} /></button>
    </li>)}</ul>
    {inputs[slug] && <label className="block">{inputs[slug][0]}
      <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" placeholder={inputs[slug][1]} value={ranges} disabled={busy}
        onChange={e => { setRanges(e.target.value); setResult(undefined); setError('') }} /></label>}
    {options[slug] && <label className="block">{slug === 'ocr-pdf' ? 'Language in the document' : 'Method'}
      <select className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" value={option} disabled={busy}
        onChange={e => { setOption(e.target.value); update(files) }}>{options[slug].map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>}
    <p role="status">{status}</p>
    <p role="alert" className="text-red-700">{error}</p>
    {result ? <a className="btn" href={result.url} download={result.name}>Download {result.name}</a>
      : <button className="btn" disabled={busy || !files.length || (!!inputs[slug] && !ranges.trim())} onClick={run}>{busy ? 'Working…' : label}</button>}
    <p className="text-sm text-slate-600">Files are processed in your browser and are not uploaded.</p>
  </div>
}
