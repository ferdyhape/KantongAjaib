// Audit UI otomatis (R1,R2,R3,R4,R5,R9,R10). Jalankan: node e2e/ui-audit.mjs [demo|stress|empty] [lebar,lebar]
// Butuh backend :8000 dan vite :5199 berjalan. Keluaran: docs/development/ui-audit-output/
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'

const BASE = 'http://localhost:5199'
const acct = process.argv[2] ?? 'demo'
const widths = (process.argv[3] ?? '320,360,412,768,1280').split(',').map(Number)
const email = `${acct}@kantongajaib.test`
const out = 'D:/Research/Kantong-Ajaib/docs/development/ui-audit-output/'
mkdirSync(out, { recursive: true })

const seeds = ['/', '/jatah', '/tabungan', '/riwayat', '/tagihan', '/tutup-bulan', '/tutup-bulan/saldo', '/laporan', '/log', '/riwayat-periode', '/pengaturan', '/pengaturan/kebutuhan', '/pengaturan/notifikasi', '/notifikasi']
const pattern = (p) => p.replace(/\/\d+/g, '/:id')

const probe = () => {
  const iw = document.documentElement.clientWidth
  const res = { overflow: document.documentElement.scrollWidth > iw, out: [], small: [], clip: [], noname: [], rows: 0, h1: document.querySelectorAll('h1').length }
  const label = (e) => ((e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30) || e.tagName)
  document.querySelectorAll('body *').forEach((e) => {
    const r = e.getBoundingClientRect()
    if (!r.width || !r.height) return
    const cs = getComputedStyle(e)
    if (cs.visibility === 'hidden' || cs.display === 'none') return
    if (r.right > iw + 1 || r.left < -1) {
      let p = e.parentElement, scroller = false
      while (p) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroller = true; break } p = p.parentElement }
      if (!scroller) res.out.push(`${e.tagName}.${String(e.className).slice(0, 20)} ${Math.round(r.left)}..${Math.round(r.right)}`)
    }
    if (e.matches('a,button,input,select,textarea,[role=button]')) {
      if (r.height < 43.5 || r.width < 43.5) {
        const after = getComputedStyle(e, '::after')
        const hit = after.position === 'absolute' && after.content !== 'none'
        if (!hit) res.small.push(`${label(e)} ${Math.round(r.width)}x${Math.round(r.height)}`)
      }
      if (!e.getAttribute('aria-label') && !e.textContent.trim() && !(e.labels && e.labels.length) && !e.getAttribute('aria-labelledby') && !e.getAttribute('title')) res.noname.push(`${e.tagName}.${String(e.className).slice(0, 20)}`)
    }
    if (e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== 'ellipsis' && cs.overflowX === 'visible' && cs.display !== 'inline') res.clip.push(`${label(e)} ${e.scrollWidth}>${e.clientWidth}`)
  })
  res.rows = document.querySelectorAll('main .row').length
  return res
}

const browser = await chromium.launch()
const report = []
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)) })
  page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('/api/')) errs.push(`${r.status()} ${r.url().replace(/^.*\/api/, '/api')}`) })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.fill('input[type=email]', email)
  await page.fill('input[type=password]', 'password')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(3000)
  const seen = new Set(), queue = [...seeds]
  while (queue.length && seen.size < 40) {
    const path = queue.shift()
    const key = pattern(path.split('?')[0])
    if (seen.has(key)) continue
    seen.add(key)
    errs.length = 0
    await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => {})
    await page.waitForTimeout(700)
    const r = await page.evaluate(probe)
    const hrefs = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))
    hrefs.forEach((h) => { if (!h.startsWith('/api') && !seen.has(pattern(h.split('?')[0]))) queue.push(h) })
    const name = `${acct}-${w}-${key.replace(/[\/:]/g, '_') || 'home'}`
    await page.screenshot({ path: `${out}${name}.png` })
    report.push({ w, path, key, url: page.url().replace(BASE, ''), ...r, errs: [...errs] })
  }
  await ctx.close()
}
await browser.close()
writeFileSync(`${out}report-${acct}.json`, JSON.stringify(report, null, 1))
let bad = 0
for (const r of report) {
  const issues = []
  if (r.overflow) issues.push('R1 overflow')
  if (r.out.length) issues.push('R2 ' + r.out.slice(0, 3).join('; '))
  if (r.small.length) issues.push('R3 ' + r.small.slice(0, 4).join('; '))
  if (r.clip.length) issues.push('R5 ' + r.clip.slice(0, 3).join('; '))
  if (r.noname.length) issues.push('R9 ' + r.noname.slice(0, 3).join('; '))
  if (r.errs.length) issues.push('R4 ' + r.errs.slice(0, 2).join('; '))
  if (issues.length) { bad++; console.log(`${r.w} ${r.url} h1=${r.h1} rows=${r.rows}\n   ` + issues.join('\n   ')) }
}
console.log(`\n${report.length} halaman x lebar diperiksa, ${bad} bermasalah`)
