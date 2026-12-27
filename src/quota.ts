// Browser-only limit: clearing site data resets it. Paid plans need a server-side count.
export const LIMIT = 10
export const LIMIT_MESSAGE = `You have used your ${LIMIT} free tasks for today. Come back tomorrow. Paid plans are not available yet.`
const today = () => new Date().toLocaleDateString('en-CA')
export function used(): number {
  try {
    const saved = JSON.parse(localStorage.getItem('fc-usage') ?? '{}')
    return saved.day === today() ? Number(saved.count) || 0 : 0
  } catch { return 0 }
}
export function recordTask() {
  try { localStorage.setItem('fc-usage', JSON.stringify({ day: today(), count: used() + 1 })) } catch { /* storage blocked */ }
  globalThis.dispatchEvent?.(new Event('fc-usage'))
}
