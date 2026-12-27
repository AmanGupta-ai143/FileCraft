import { PDFDocument, degrees } from 'pdf-lib'

/** "1-3, 5" -> [[0,1,2],[4]] (zero-based) */
export function parseRanges(text: string, total: number): number[][] {
  return text.split(',').map(part => {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    const from = Number(m?.[1]), to = Number(m?.[2] ?? m?.[1])
    if (!m || from < 1 || to > total || from > to) throw new RangeError(`Use page numbers from 1 to ${total}, such as 1-3, 5.`)
    return Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i)
  })
}
export const pageCount = async (bytes: ArrayBuffer) => (await PDFDocument.load(bytes)).getPageCount()

export async function splitPdf(bytes: ArrayBuffer, ranges: string) {
  const src = await PDFDocument.load(bytes)
  return Promise.all(parseRanges(ranges, src.getPageCount()).map(async indices => {
    const out = await PDFDocument.create()
    for (const page of await out.copyPages(src, indices)) out.addPage(page)
    return out.save()
  }))
}
export async function rotatePdf(bytes: ArrayBuffer, angle: number, ranges: string) {
  const doc = await PDFDocument.load(bytes)
  const total = doc.getPageCount()
  const chosen = new Set(parseRanges(ranges.trim() || `1-${total}`, total).flat())
  for (const i of chosen) {
    const page = doc.getPage(i)
    page.setRotation(degrees((page.getRotation().angle + angle) % 360))
  }
  return doc.save()
}
