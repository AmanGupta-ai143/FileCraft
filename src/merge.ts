import { PDFDocument } from 'pdf-lib'
export async function mergePdfs(inputs: ArrayBuffer[]): Promise<Uint8Array> {
  const out = await PDFDocument.create()
  for (const bytes of inputs) {
    const src = await PDFDocument.load(bytes)
    for (const page of await out.copyPages(src, src.getPageIndices())) out.addPage(page)
  }
  return out.save()
}
