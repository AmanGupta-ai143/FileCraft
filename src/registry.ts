export const categories = ['PDF', 'Image', 'Word', 'Excel', 'OCR', 'Files'] as const
export type Tool = { slug: string; name: string; category: (typeof categories)[number]; description: string; ready: boolean }
const t = (slug: string, name: string, category: Tool['category'], description: string, ready = false): Tool =>
  ({ slug, name, category, description, ready })
// Set ready=true only after the tool works and has been tested.
export const tools: Tool[] = [
  t('merge-pdf', 'Merge PDF', 'PDF', 'Combine PDFs in the order you choose.', true),
  t('split-pdf', 'Split PDF', 'PDF', 'Separate a PDF by page range.', true),
  t('compress-pdf', 'Compress PDF', 'PDF', 'Reduce PDF file size.', true),
  t('rotate-pdf', 'Rotate PDF', 'PDF', 'Turn pages the right way up.', true),
  t('extract-pdf-pages', 'Extract PDF pages', 'PDF', 'Save selected pages.', true),
  t('image-to-pdf', 'Image to PDF', 'PDF', 'Turn JPG or PNG images into a PDF.', true),
  t('pdf-to-jpg', 'PDF to JPG', 'PDF', 'Export pages as images.', true),
  t('add-page-numbers', 'Add page numbers', 'PDF', 'Number every page of a PDF.', true),
  t('watermark-pdf', 'Watermark PDF', 'PDF', 'Stamp your own text on every page.', true),
  t('compress-image', 'Compress image', 'Image', 'Make JPG and WebP images smaller.', true),
  t('resize-image', 'Resize image', 'Image', 'Change image width and keep the shape.', true),
  t('create-zip', 'Create ZIP', 'Files', 'Pack several files into one ZIP.', true),
  t('jpg-to-png', 'JPG to PNG', 'Image', 'Convert JPG images to PNG.', true),
  t('png-to-jpg', 'PNG to JPG', 'Image', 'Convert PNG images to JPG.', true),
  t('word-to-pdf', 'Word to PDF', 'Word', 'Convert DOCX to PDF.'),
  t('excel-to-pdf', 'Excel to PDF', 'Excel', 'Convert spreadsheets to PDF.'),
  t('ocr-pdf', 'OCR PDF', 'OCR', 'Get the text from scanned pages.', true),
]
