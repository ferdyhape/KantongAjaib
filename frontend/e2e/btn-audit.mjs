// Tanda tangan gaya semua tombol per halaman. Jalankan: node e2e/btn-audit.mjs [demo|stress]
import { chromium } from '@playwright/test'

const BASE = 'http://localhost:5199'
const acct = process.argv[2] ?? 'demo'
const seeds = ['/', '/jatah', '/tabungan', '/riwayat', '/tagihan', '/tutup-bulan', '/tutup-bulan/saldo', '/laporan', '/log', '/riwayat-periode', '/pengaturan', '/pengaturan/kebutuhan', '/pengaturan/notifikasi', '/notifikasi', '/kantong/token', '/kantong/utama', '/kantong/sisa']
const pattern = (p) => p.replace(/\/\d+/g, '/:id')

const sig = () => [...document.querySelectorAll('.btn.wide, .btn.soft')].filter((e) => e.getBoundingClientRect().width).map((e) => {
  const c = getComputedStyle(e), r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect()
  const ic = e.querySelector('svg')
  return {
    t: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 28),
    cls: e.className.toString().slice(0, 30),
    h: Math.round(r.height), full: Math.abs(r.width - p.width) < 40,
    fs: c.fontSize, fw: c.fontWeight, rad: c.borderRadius, bg: c.backgroundColor, col: c.color,
    sh: c.boxShadow === 'none' ? '-' : 'S', pad: c.padding, gap: (e.previousElementSibling ? Math.round(r.top - e.previousElementSibling.getBoundingClientRect().bottom) : 'x'), pcls: e.parentElement.className.toString().slice(0,18), icon: ic ? (e.firstElementChild === ic ? 'lead' : 'trail') : '-',
  }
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
  await page.waitForTimeout(600)
  for (const s of await page.evaluate(sig)) console.log(`${key}\t${s.cls}\t${s.t}\th${s.h} ${s.full ? 'FULL' : 'auto'} ${s.fs}/${s.fw} r${s.rad} pad${s.pad} sh${s.sh} icon:${s.icon} gap${s.gap} in:${s.pcls} bg${s.bg} c${s.col}`)
  const hrefs = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))
  hrefs.forEach((h) => { if (!h.startsWith('/api') && !seen.has(pattern(h.split('?')[0]))) queue.push(h.split('?')[0]) })
}
await browser.close()
