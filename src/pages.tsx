export type Page = { title: string; blocks: [string, string][] }
export const pages: Record<string, Page> = {
  about: { title: 'About FileCraft', blocks: [
    ['What it is', 'A growing set of document tools. Tools shown with “Open tool” work today; the others are marked “Coming soon”.'],
    ['How we work', 'Files are processed in your browser where possible. A tool that ever needs a server will say so before you use it.']] },
  pricing: { title: 'Pricing', blocks: [
    ['Free', '10 tasks a day are free across all tools, with no account. The count resets at midnight on your device.'],
    ['Premium', 'Paid plans for more than 10 tasks a day are planned. There is nothing to buy yet.']] },
  privacy: { title: 'Privacy policy', blocks: [
    ['Your files', 'The available tools read and write files on your device. They are not uploaded to us. OCR PDF downloads its reader and language data from the jsDelivr network the first time; your document is not sent there.'],
    ['Data we collect', 'Your daily task count is stored in your browser. The app has no accounts, analytics or adverts. A hosting provider may keep standard server logs, such as IP addresses.'],
    ['Changes', 'This page will be updated before any server processing, analytics or adverts are added.']] },
  terms: { title: 'Terms of service', blocks: [
    ['Your responsibility', 'Only process files you have the right to use.'],
    ['No warranty', 'The tools are provided as they are. Keep your original files and check every result before relying on it.']] },
  cookies: { title: 'Cookie policy', blocks: [['Cookies', 'FileCraft’s own code sets no cookies. This will change here first if adverts or analytics are added.']] },
  disclaimer: { title: 'Disclaimer', blocks: [['Results', 'Output may differ from the original, for example in bookmarks or forms. FileCraft does not give legal or professional advice.']] },
}
export const faqs: [string, string][] = [
  ['Are my files uploaded?', 'No. The available tools run entirely in your browser.'],
  ['Do I need an account?', 'No.'],
  ['Is there a daily limit?', 'Yes, 10 free tasks a day across all tools.'],
  ['Is there a size limit?', 'Up to 100 MB per task. PDF to JPG also has a 100-page limit.'],
  ['Can I use protected PDFs?', 'Not yet. Password-protected files are rejected.'],
]
