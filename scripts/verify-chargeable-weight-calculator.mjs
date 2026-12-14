import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { calculateChargeableWeight } from '../app/(zh)/tools/air-freight-chargeable-weight-calculator/calculation.ts'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relativePath) => fs.readFileSync(path.join(repoRoot, relativePath), 'utf8')
const toolPath = 'tools/air-freight-chargeable-weight-calculator'
const englishToolUrl = 'https://www.eascargo.com/en/tools/air-freight-chargeable-weight-calculator/'
const originalUrlHash = '2de96ee51652945b3296369613a0fcb6dc96d76c4abbf99740267cf8c0655e9b'

const input = {
  pieces: '1',
  lengthCm: '120',
  widthCm: '80',
  heightCm: '90',
  grossWeightKg: '180',
  divisorMode: '6000',
  customDivisor: '6000',
}

const normal = calculateChargeableWeight(input)
assert.equal(normal.valid, true)
if (normal.valid) {
  assert.equal(normal.result.totalCbm, 0.864)
  assert.equal(normal.result.volumetricWeight, 144)
  assert.equal(normal.result.chargeableWeight, 180)
  assert.equal(normal.result.basis, 'gross')
}

const bulky = calculateChargeableWeight({ ...input, pieces: '2', lengthCm: '100', widthCm: '100', heightCm: '100', grossWeightKg: '100' })
assert.equal(bulky.valid, true)
if (bulky.valid) {
  assert.equal(Math.round(bulky.result.volumetricWeight * 100) / 100, 333.33)
  assert.equal(bulky.result.chargeableWeight, bulky.result.volumetricWeight)
  assert.equal(bulky.result.basis, 'volume')
}

const alternateDivisor = calculateChargeableWeight({ ...input, divisorMode: '5000' })
assert.equal(alternateDivisor.valid, true)
if (alternateDivisor.valid) assert.equal(alternateDivisor.result.volumetricWeight, 172.8)

for (const invalidInput of [
  { ...input, pieces: '' },
  { ...input, pieces: '1.5' },
  { ...input, lengthCm: '0' },
  { ...input, widthCm: '-2' },
  { ...input, grossWeightKg: 'not-a-number' },
  { ...input, divisorMode: 'custom', customDivisor: '0' },
  { ...input, pieces: '1e308' },
]) {
  const invalid = calculateChargeableWeight(invalidInput)
  assert.equal(invalid.valid, false, `Invalid input unexpectedly produced a result: ${JSON.stringify(invalidInput)}`)
  assert.ok(invalid.invalidFields.length > 0)
}

const chinesePage = read(`app/(zh)/${toolPath}/page.tsx`)
const component = read(`app/(zh)/${toolPath}/ChargeableWeightCalculator.tsx`)
const englishPage = read(`app/en/${toolPath}/page.tsx`)
const sitemap = read('public/sitemap.xml')
const llms = read('public/llms.txt')
const coreEvidenceScript = read('scripts/verify-core-route-evidence.mjs')

assert.match(chinesePage, /canonical:\s*pageUrl/)
assert.match(chinesePage, /en:\s*'https:\/\/www\.eascargo\.com\/en\/tools\/air-freight-chargeable-weight-calculator\/'/)
assert.match(chinesePage, /'zh-CN':\s*pageUrl/)
assert.ok(chinesePage.includes('href="/en/tools/air-freight-chargeable-weight-calculator/"'))
assert.match(englishPage, /canonical:\s*pageUrl/)
assert.match(englishPage, /en:\s*pageUrl/)
assert.match(englishPage, /'zh-CN':\s*chinesePageUrl/)
assert.ok(englishPage.includes('href="/tools/air-freight-chargeable-weight-calculator/"'))
assert.ok(englishPage.includes('<ChargeableWeightCalculator language="en" />'))
assert.ok(englishPage.includes("@\/app\/(zh)\/tools\/air-freight-chargeable-weight-calculator\/ChargeableWeightCalculator"))
assert.ok(englishPage.toLowerCase().includes('total gross weight') && englishPage.includes('carrier'))
assert.ok(englishPage.includes('6000 and 5000') && englishPage.includes('rounding'))
const englishTitle = englishPage.match(/title:\s*'([^']+)'/)?.[1]
const englishDescription = englishPage.match(/description:\s*'([^']+)'/)?.[1]
assert.ok(englishTitle && englishTitle.length <= 60, 'English SEO title should remain compact')
assert.ok(englishDescription && englishDescription.length <= 170, 'English SEO description should remain compact')
assert.ok(component.includes('calculation.valid ? calculation.result : null'))
assert.ok(component.includes('href="/?source=calculator&topic=chargeable-weight#quote"'))
assert.ok(component.includes("const rfqText = result"))

const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
assert.equal(urls.length, 131)
assert.equal(new Set(urls).size, 131)
assert.equal(urls.filter((url) => url === englishToolUrl).length, 1)
const originalUrls = urls.filter((url) => url !== englishToolUrl).sort()
assert.equal(originalUrls.length, 130)
assert.equal(createHash('sha256').update(originalUrls.join('\n')).digest('hex'), originalUrlHash)

const entry = (url) => {
  const block = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]).find((value) => value.includes(`<loc>${url}</loc>`))
  assert.ok(block, `Missing sitemap URL: ${url}`)
  return block
}
for (const url of [
  'https://www.eascargo.com/',
  'https://www.eascargo.com/en/africa-oversized-air-freight/',
  'https://www.eascargo.com/en/africa-air-freight/jnb/',
  englishToolUrl,
]) assert.ok(entry(url).includes('<lastmod>2026-12-13</lastmod>'), `Unexpected lastmod for ${url}`)
assert.ok(entry('https://www.eascargo.com/tools/air-freight-chargeable-weight-calculator/').includes('<lastmod>2026-07-01</lastmod>'))

assert.ok(llms.includes('https://www.eascargo.com/en/africa-air-freight/jnb/'))
assert.ok(llms.includes(englishToolUrl))
assert.ok(llms.includes('https://www.eascargo.com/#quote'))
assert.ok(!llms.includes('source=calculator'))
assert.ok(coreEvidenceScript.includes("const expectedModifiedDate = '2026-11-12'"))
assert.ok(coreEvidenceScript.includes("const expectedEnglishUpdateDate = '2026-12-13'"))
assert.ok(coreEvidenceScript.includes('const originalSitemapUrlCount = 130'))
assert.ok(coreEvidenceScript.includes(englishToolUrl))
assert.ok(coreEvidenceScript.includes(originalUrlHash))

if (process.argv[2]) {
  const exportRoot = path.resolve(process.argv[2])
  const englishHtml = fs.readFileSync(path.join(exportRoot, 'en', toolPath, 'index.html'), 'utf8')
  const chineseHtml = fs.readFileSync(path.join(exportRoot, toolPath, 'index.html'), 'utf8')
  const { parse } = createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
  for (const [lang, html] of [['en', englishHtml], ['zh', chineseHtml]]) {
    const calculator = parse(html).querySelector('input[type="number"]')?.closest('section')
    assert.equal(calculator?.querySelectorAll('input').length, 5, `${lang} calculator missing initial inputs`)
    assert.equal(calculator.querySelectorAll('button').length, 4, `${lang} calculator missing divisor or copy buttons`)
    for (const control of calculator.querySelectorAll('input, button')) {
      assert.ok(control.hasAttribute('disabled') || control.closest('fieldset[disabled]'),
        `${lang} calculator ${control.getAttribute('aria-label') || control.textContent} enabled before hydration`)
    }
    assert.ok(calculator.querySelector(lang === 'zh' ? 'a[href^="mailto:"]' : 'a[href$="#quote"]'),
      `${lang} calculator missing contact link`)
  }
  assert.ok(englishHtml.includes('<html lang="en"'))
  assert.ok(englishHtml.includes(`rel="canonical" href="${englishToolUrl}"`))
  assert.ok(englishHtml.includes(`hrefLang="en" href="${englishToolUrl}"`))
  assert.ok(englishHtml.includes('hrefLang="zh-CN" href="https://www.eascargo.com/tools/air-freight-chargeable-weight-calculator/"'))
  assert.ok(englishHtml.includes('href="/tools/air-freight-chargeable-weight-calculator/"'))
  assert.ok(englishHtml.includes('Total gross weight: 180 kg'))
  assert.ok(englishHtml.includes('Calculated volumetric weight: 144 kg'))
  assert.ok(englishHtml.includes('href="/?source=calculator&amp;topic=chargeable-weight#quote"'))
  assert.ok(chineseHtml.includes('<html lang="zh-CN"'))
  assert.ok(chineseHtml.includes('hrefLang="en" href="https://www.eascargo.com/en/tools/air-freight-chargeable-weight-calculator/"'))
  assert.ok(chineseHtml.includes('hrefLang="zh-CN" href="https://www.eascargo.com/tools/air-freight-chargeable-weight-calculator/"'))
  assert.ok(chineseHtml.includes('href="/en/tools/air-freight-chargeable-weight-calculator/"'))
}

console.log(`PASS: shared calculator math and invalid-input cases; bilingual routes, canonicals and switches; compact English SEO metadata; exact sitemap URL set and dates; evidence checks; llms entries and attribution boundary${process.argv[2] ? '; static export SSR checks' : ''}.`)
