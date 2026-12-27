import { LIMIT, LIMIT_MESSAGE, recordTask, used } from './quota'
import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, X } from 'lucide-react'
const MAX = 100 * 1024 * 1024

export default function MergeTool() {
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [url, setUrl] = useState('')
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const update = (next: File[]) => { setFiles(next); setUrl(''); setError('') }

  function add(list: FileList | null) {
    if (!list || busy) return
    const picked = [...list]
    if (picked.some(f => !/\.pdf$/i.test(f.name) || f.size === 0)) return setError('Choose non-empty .pdf files only.')
    const next = [...files, ...picked]
    if (next.reduce((n, f) => n + f.size, 0) > MAX) return setError('Keep the total under 100 MB.')
    update(next)
  }
  const move = (i: number, d: number) => { const n = [...files]; [n[i], n[i + d]] = [n[i + d], n[i]]; update(n) }

  async function run() {
    if (used() >= LIMIT) return setError(LIMIT_MESSAGE)
    setBusy(true); setError('')
    try {
      const { mergePdfs } = await import('./merge')
      const out = await mergePdfs(await Promise.all(files.map(f => f.arrayBuffer())))
      recordTask()
      setUrl(URL.createObjectURL(new Blob([new Uint8Array(out)], { type: 'application/pdf' })))
    } catch {
      setError('Merge failed. A file may be damaged or password-protected. Remove it and try again.')
    } finally { setBusy(false) }
  }

  return (
    <div className="space-y-4">
      <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files) }}
        className="block cursor-pointer rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft p-10 text-center focus-within:ring-2 ring-brand">
        <span className="font-medium">Drop PDFs here or choose files</span>
        <input type="file" accept=".pdf,application/pdf" multiple className="sr-only" disabled={busy}
          onChange={e => { add(e.target.files); e.target.value = '' }} />
      </label>
      <ul>{files.map((f, i) => (
        <li key={i} className="flex items-center gap-2 border-b py-2">
          <span className="min-w-0 flex-1 truncate">{f.name} <small>({(f.size / 1048576).toFixed(2)} MB)</small></span>
          <button className="p-2 disabled:opacity-30" aria-label="Move up" disabled={busy || i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
          <button className="p-2 disabled:opacity-30" aria-label="Move down" disabled={busy || i === files.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
          <button className="p-2" aria-label="Remove" disabled={busy} onClick={() => update(files.filter((_, j) => j !== i))}><X size={16} /></button>
        </li>))}</ul>
      <p role="alert" className="text-red-700">{error}</p>
      {url ? <div className="flex gap-4">
          <a className="btn" href={url} download="filecraft-merged.pdf">Download merged PDF</a>
          <button onClick={() => update([])}>Merge more files</button></div>
        : <button className="btn" disabled={busy || files.length < 2} onClick={run}>{busy ? 'Merging…' : 'Merge PDFs'}</button>}
      <p className="text-sm text-slate-600">Files are processed in your browser and are not uploaded. Bookmarks and interactive form behaviour may not survive merging.</p>
    </div>
  )
}
