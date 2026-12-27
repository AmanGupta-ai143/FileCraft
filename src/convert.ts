import { PDFDocument } from 'pdf-lib'
import { parseRanges } from './pdf'

export type Out = { name: string; data: Blob }
const pdfBlob = (b: Uint8Array) => new Blob([new Uint8Array(b)], { type: 'application/pdf' })
const base = (f: File) => f.name.replace(/\.[^.]+$/, '')

export async function extractPages(bytes: ArrayBuffer, ranges: string) {
  const src = await PDFDocument.load(bytes)
  const out = await PDFDocument.create()
  for (const p of await out.copyPages(src, parseRanges(ranges, src.getPageCount()).flat())) out.addPage(p)
  return out.save()
}
export async function jpegsToPdf(images: ArrayBuffer[]) {
  const doc = await PDFDocument.create()
  for (const bytes of images) {
    const img = await doc.embedJpg(bytes)
    doc.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height })
  }
  return doc.save()
}
const toBlob = (canvas: HTMLCanvasElement, type: string, quality = 0.92) => new Promise<Blob>((ok, fail) =>
  canvas.toBlob(b => b ? ok(b) : fail(new Error('Image too large')), type, quality))

// createImageBitmap applies the photo's EXIF orientation
async function redraw(file: File, type: string) {
  const bmp = await createImageBitmap(file)
  const canvas = Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height })
  const ctx = canvas.getContext('2d')!
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, bmp.width, bmp.height) }
  ctx.drawImage(bmp, 0, 0); bmp.close()
  return toBlob(canvas, type)
}
type Progress = (message: string) => void
type Rendered = { data: Blob; width: number; height: number }

async function eachPage(file: File, limit: number, maxScale: number, quality: number, use: (p: Rendered, n: number, total: number) => Promise<void>) {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
  try {
    const doc = await task.promise
    if (doc.numPages > limit) throw new RangeError(`This option handles up to ${limit} pages.`)
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n)
      const { width, height } = page.getViewport({ scale: 1 })
      const viewport = page.getViewport({ scale: Math.min(maxScale, 4000 / Math.max(width, height)) })
      const canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height })
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise
      await use({ data: await toBlob(canvas, 'image/jpeg', quality), width, height }, n, doc.numPages)
    }
  } finally { await task.destroy() }
}
export const resave = async (bytes: ArrayBuffer) => (await PDFDocument.load(bytes)).save({ useObjectStreams: true })

async function compress(file: File, mode: string, progress: Progress) {
  let bytes: Uint8Array
  if (mode === 'images') {
    const out = await PDFDocument.create()
    await eachPage(file, 100, 1.5, 0.6, async ({ data, width, height }, n, total) => {
      progress(`Page ${n} of ${total}`)
      out.addPage([width, height]).drawImage(await out.embedJpg(await data.arrayBuffer()), { x: 0, y: 0, width, height })
    })
    bytes = await out.save()
  } else bytes = await resave(await file.arrayBuffer())
  if (bytes.length >= file.size) throw new RangeError('This method can’t make this file smaller. Keep your original.')
  const saved = Math.round((1 - bytes.length / file.size) * 100)
  progress(`${(file.size / 1024).toFixed(0)} KB to ${(bytes.length / 1024).toFixed(0)} KB (${saved}% smaller)`)
  return [{ name: `${base(file)}-compressed.pdf`, data: pdfBlob(bytes) }]
}
async function ocr(file: File, language: string, progress: Progress) {
  progress('Loading the text reader…')
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker(language)
  try {
    const text: string[] = []
    await eachPage(file, 30, 2.5, 0.92, async ({ data }, n, total) => {
      progress(`Reading page ${n} of ${total}`)
      text.push((await worker.recognize(data)).data.text.trim())
    })
    if (!text.join('')) throw new RangeError('No text was found in this PDF.')
    progress('Check the text against your original.')
    return [{ name: `${base(file)}.txt`, data: new Blob([text.join('\n\n')], { type: 'text/plain' }) }]
  } finally { await worker.terminate() }
}
export async function convert(slug: string, files: File[], ranges: string, option: string, progress: Progress): Promise<Out[]> {
  const first = files[0]
  if (slug === 'extract-pdf-pages') return [{ name: `${base(first)}-pages.pdf`, data: pdfBlob(await extractPages(await first.arrayBuffer(), ranges)) }]
  if (slug === 'compress-pdf') return compress(first, option, progress)
  if (slug === 'ocr-pdf') return ocr(first, option, progress)
  if (slug === 'pdf-to-jpg') {
    const pages: Out[] = []
    await eachPage(first, 100, 2, 0.92, async ({ data }, n) => { pages.push({ name: `${base(first)}-page-${n}.jpg`, data }) })
    return pages
  }
  if (slug === 'image-to-pdf') {
    const jpegs: ArrayBuffer[] = []
    for (const f of files) jpegs.push(await (await redraw(f, 'image/jpeg')).arrayBuffer())
    return [{ name: 'images.pdf', data: pdfBlob(await jpegsToPdf(jpegs)) }]
  }
  const ext = slug === 'jpg-to-png' ? 'png' : 'jpg'
  const out: Out[] = []
  for (const [i, f] of files.entries())
    out.push({ name: `${base(f)}${files.length > 1 ? `-${i + 1}` : ''}.${ext}`, data: await redraw(f, ext === 'png' ? 'image/png' : 'image/jpeg') })
  return out
}
