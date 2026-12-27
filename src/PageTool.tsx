import { LIMIT, LIMIT_MESSAGE, recordTask, used } from './quota'
import { useEffect, useState } from 'react'

export default function PageTool({ mode }: { mode: 'split' | 'rotate' }) {
  const [file, setFile] = useState<File>()
  const [pages, setPages] = useState(0)
  const [ranges, setRanges] = useState('')
  const [angle, setAngle] = useState(90)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ url: string; name: string }>()
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])
  const reset = () => { setResult(undefined); setError('') }

  async function choose(f?: File) {
    if (!f || busy) return
    reset(); setFile(undefined); setRanges('')
    if (!/\.pdf$/i.test(f.name) || !f.size || f.size > 100 * 1048576) return setError('Choose a PDF under 100 MB.')
    setBusy(true)
    try {
      const { pageCount } = await import('./pdf')
      setPages(await pageCount(await f.arrayBuffer())); setFile(f)
    } catch { setError('This file can’t be read. It may be damaged or password-protected.') }
    finally { setBusy(false) }
  }

  async function run() {
    if (!file) return
    if (used() >= LIMIT) return setError(LIMIT_MESSAGE)
    setBusy(true); reset()
    try {
      const { splitPdf, rotatePdf } = await import('./pdf')
      const bytes = await file.arrayBuffer()
      const outputs = mode === 'split' ? await splitPdf(bytes, ranges) : [await rotatePdf(bytes, angle, ranges)]
      const base = file.name.replace(/\.pdf$/i, '')
      let blob = new Blob([new Uint8Array(outputs[0])], { type: 'application/pdf' })
      let name = `${base}-${mode === 'split' ? 'split' : 'rotated'}.pdf`
      if (outputs.length > 1) {
        const zip = new (await import('jszip')).default()
        outputs.forEach((o, i) => zip.file(`${base}-part-${i + 1}.pdf`, o))
        blob = await zip.generateAsync({ type: 'blob' }); name = `${base}-split.zip`
      }
      recordTask()
      setResult({ url: URL.createObjectURL(blob), name })
    } catch (e) {
      setError(e instanceof RangeError ? e.message : 'Processing failed. Try a different PDF.')
    } finally { setBusy(false) }
  }

  const field = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2'
  return <div className="space-y-4">
    <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); choose(e.dataTransfer.files[0]) }}
      className="block cursor-pointer rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft p-10 text-center focus-within:ring-2 ring-brand">
      <span className="font-medium">{file ? `${file.name} (${pages} pages). Choose another` : 'Drop a PDF here or choose a file'}</span>
      <input type="file" accept=".pdf" className="sr-only" disabled={busy} onChange={e => { choose(e.target.files?.[0]); e.target.value = '' }} />
    </label>
    {file && <>
      {mode === 'rotate' && <label className="block">Rotate clockwise by
        <select className={field} value={angle} disabled={busy} onChange={e => { setAngle(Number(e.target.value)); reset() }}>
          {[90, 180, 270].map(a => <option key={a} value={a}>{a} degrees</option>)}</select></label>}
      <label className="block">{mode === 'split' ? 'Page ranges (each becomes its own PDF)' : 'Pages to rotate (leave empty for all)'}
        <input className={field} value={ranges} disabled={busy} placeholder="1-3, 5" onChange={e => { setRanges(e.target.value); reset() }} /></label>
    </>}
    <p role="alert" className="text-red-700">{error}</p>
    {result ? <a className="btn" href={result.url} download={result.name}>Download {result.name.endsWith('zip') ? 'ZIP' : 'PDF'}</a>
      : <button className="btn" disabled={busy || !file || (mode === 'split' && !ranges.trim())} onClick={run}>{busy ? 'Working…' : mode === 'split' ? 'Split PDF' : 'Rotate PDF'}</button>}
    <p className="text-sm text-slate-600">Your file is processed in your browser and is not uploaded. Bookmarks and forms may not be kept.</p>
  </div>
}
