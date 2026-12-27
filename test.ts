import assert from 'node:assert'
import { PDFDocument } from 'pdf-lib'
import { mergePdfs } from './src/merge'
const make = async (n: number) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage(); return (await d.save()).slice().buffer as ArrayBuffer }
const out = await PDFDocument.load(await mergePdfs([await make(2), await make(3)]))
assert.equal(out.getPageCount(), 5)
await assert.rejects(mergePdfs([new TextEncoder().encode('not a pdf').buffer as ArrayBuffer]))
console.log('merge tests passed')

import { parseRanges, splitPdf, rotatePdf } from './src/pdf'
assert.deepEqual(parseRanges('1-3, 5', 5), [[0, 1, 2], [4]])
for (const bad of ['', '0', '3-1', '6', 'a']) assert.throws(() => parseRanges(bad, 5), RangeError)
const parts = await splitPdf(await make(5), '1-3, 5')
assert.deepEqual(await Promise.all(parts.map(async p => (await PDFDocument.load(p)).getPageCount())), [3, 1])
const turned = await PDFDocument.load(await rotatePdf(await make(2), 90, '2'))
assert.deepEqual(turned.getPages().map(p => p.getRotation().angle), [0, 90])
console.log('split and rotate tests passed')

import { extractPages } from './src/convert'
assert.equal((await PDFDocument.load(await extractPages(await make(5), '2, 4-5'))).getPageCount(), 3)
console.log('extract tests passed')

import { resave } from './src/convert'
assert.equal((await PDFDocument.load(await resave(await make(3)))).getPageCount(), 3)
console.log('compress test passed')

import { stamp } from './src/convert'
assert.equal((await PDFDocument.load(await stamp(await make(2), 'DRAFT'))).getPageCount(), 2)
await assert.rejects(stamp(await make(1), 'गोपनीय'), RangeError)
console.log('stamp tests passed')
