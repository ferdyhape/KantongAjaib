// Daftar baris kartu yang memuat lebih dari satu teks. Jalankan: node e2e/row-lines.mjs [demo|stress]
import { chromium } from '@playwright/test'

const BASE = 'http://localhost:5199'
const acct = process.argv[2] ?? 'demo'
const seeds = ['/', '/jatah', '/tabungan', '/riwayat', '/tagihan', '/tutup-bulan', '/tutup-bulan/saldo', '/laporan', '/log', '/riwayat-periode', '/pengaturan', '/pengaturan/kebutuhan', '/pengaturan/notifikasi', '/notifikasi', '/kantong/token', '/kantong/utama', '/kantong/sisa']
const pattern = (p) => p.replace(/\/\d+/g, '/:id')

const multi = () => [...document.querySelectorAll('.row, .link-row, .trx')].filter((e) => e.getBoundingClientRect().width).flatMap((e) => {
  const lines = [...e.querySelectorAll('small, .row-meta, .chip, .rpt-note')].filter((s) => s.getBoundingClientRect().width && s.textContent.trim())
  if (!lines.length) return []
  return [{ t: (e.querySelector('strong')?.textContent ?? e.textContent).trim().slice(0, 28), extra: lines.map((s) => s.textContent.trim().slice(0, 40)).join(' | '), h: Math.round(e.getBoundingClientRect().height) }]
})

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } })
const page = await ctx.newPage()
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.fill('input[type=email]', `${acct}@kantongajaib.test`)
await page.fill('input[type=password]', 'password')
await page.keyboard.press('Enter')
await page.waitForTimeout(3000)
const seen = new Set(), queue = [...seeds]
while (queue.length && seen.size < 40) {
  const path = queue.shift(), key = pattern(path)
  if (seen.has(key)) continue
  seen.add(key)
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const seenText = new Set()
  for (const s of await page.evaluate(multi)) {
    const k = s.extra.replace(/\d/g, '#')
    if (seenText.has(k)) continue
    seenText.add(k)
    console.log(`${key}\t${s.t}\t${s.extra}\th${s.h}`)
  }
  const hrefs = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))
  hrefs.forEach((h) => { if (!h.startsWith('/api') && !seen.has(pattern(h.split('?')[0]))) queue.push(h.split('?')[0]) })
}
await browser.close()
