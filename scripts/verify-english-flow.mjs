import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const attributionSource = fs.readFileSync(path.join(repoRoot, 'lib/attribution.ts'), 'utf8')
const compiledAttribution = ts.transpileModule(attributionSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const attributionModule = { exports: {} }
new Function('exports', 'module', compiledAttribution)(attributionModule.exports, attributionModule)

function createBrowser({ pathname, search = '', referrer = '', values = new Map() }) {
  const storage = {
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
  }
  globalThis.window = { location: { hostname: 'www.eascargo.com', pathname, search }, sessionStorage: storage }
  globalThis.document = { referrer }
  return values
}

const { captureAttribution, buildThankYouUrl, getRouteRfqPrefill } = attributionModule.exports
const chatGptStorage = createBrowser({
  pathname: '/en/africa-air-freight/jnb/',
  search: '?source=route&topic=jnb-foc&utm_campaign=review&utm_term=project-cargo',
  referrer: 'https://chatgpt.com/c/abc?private=value',
})
const firstTouch = captureAttribution()
assert.equal(firstTouch.firstSource, 'chatgpt.com')
assert.equal(firstTouch.ctaSource, 'route')
assert.equal(firstTouch.topic, 'jnb-foc')
assert.equal(firstTouch.landingPage, '/en/africa-air-freight/jnb/')
assert.equal(firstTouch.referrer, 'https://chatgpt.com')
assert.equal(firstTouch.campaign, 'review')
assert.equal(firstTouch.term, 'project-cargo')
assert.ok(!firstTouch.landingPage.includes('?'))
assert.ok(!firstTouch.referrer.includes('/c/'))
assert.equal(JSON.parse(chatGptStorage.get('eascargo_attribution')).referrer, 'https://chatgpt.com')

createBrowser({
  pathname: '/en/tools/africa-project-cargo-rfq/',
  search: '?source=route&topic=jnb-foc',
  referrer: 'https://www.eascargo.com/en/africa-air-freight/jnb/',
  values: chatGptStorage,
})
const carriedTouch = captureAttribution()
assert.equal(carriedTouch.firstSource, 'chatgpt.com')
assert.equal(carriedTouch.topic, 'jnb-foc')
assert.match(buildThankYouUrl(carriedTouch, 'detailed-rfq', 'en'), /^\/en\/thank-you\//)

const legacyStorage = new Map([[
  'eascargo_attribution',
  JSON.stringify({
    ctaSource: 'route',
    firstSource: 'chatgpt.com',
    topic: 'jnb-foc',
    landingPage: '/en/africa-air-freight/jnb/?email=private',
    referrer: 'https://chatgpt.com/c/abc?private=value',
  }),
]])
createBrowser({
  pathname: '/en/tools/africa-project-cargo-rfq/',
  search: '',
  referrer: 'https://www.eascargo.com/en/africa-air-freight/jnb/',
  values: legacyStorage,
})
const sanitizedStoredTouch = captureAttribution()
assert.equal(sanitizedStoredTouch.referrer, 'https://chatgpt.com')
assert.equal(sanitizedStoredTouch.landingPage, '/en/africa-air-freight/jnb/')
assert.ok(!JSON.stringify(sanitizedStoredTouch).includes('/c/abc'))
assert.equal(
  getRouteRfqPrefill({ topic: 'jnb-foc' }).destination,
  'JNB 约翰内斯堡；最终南非城市或现场待补',
)
assert.equal(
  getRouteRfqPrefill({ topic: 'jnb-foc' }, 'en').destination,
  'JNB Johannesburg; final South Africa city or site to be confirmed',
)
assert.equal(getRouteRfqPrefill({ topic: 'jnb-foc' }).origin, '福州（FOC）/ 福建工厂周边')
assert.equal(getRouteRfqPrefill({ topic: 'jnb-foc' }, 'en').origin, 'Fuzhou (FOC) / factory vicinity in Fujian')

const nationwideJnbStorage = createBrowser({
  pathname: '/en/africa-air-freight/jnb/',
  search: '?source=route&topic=jnb',
  referrer: 'https://www.eascargo.com/',
})
const nationwideJnbTouch = captureAttribution()
assert.equal(nationwideJnbTouch.topic, 'jnb')
assert.equal(Object.hasOwn(getRouteRfqPrefill(nationwideJnbTouch), 'origin'), false)
assert.equal(
  getRouteRfqPrefill(nationwideJnbTouch).destination,
  'JNB 约翰内斯堡；最终南非城市或现场待补',
)
assert.equal(
  getRouteRfqPrefill(nationwideJnbTouch, 'en').destination,
  'JNB Johannesburg; final South Africa city or site to be confirmed',
)

const utmStorage = createBrowser({
  pathname: '/en/tools/africa-project-cargo-rfq/',
  search: '?utm_source=bing&utm_medium=cpc&utm_campaign=spring&utm_term=lift&utm_content=guide&topic=nbo&source=route',
  referrer: 'https://www.google.com/search?q=private',
})
const utmTouch = captureAttribution()
assert.equal(utmTouch.firstSource, 'bing')
assert.equal(utmTouch.ctaSource, 'route')
assert.equal(utmTouch.topic, 'nbo')
assert.equal(utmTouch.medium, 'cpc')
assert.equal(utmTouch.campaign, 'spring')
assert.equal(utmTouch.term, 'lift')
assert.equal(utmTouch.content, 'guide')
assert.equal(utmTouch.referrer, 'https://www.google.com')
assert.equal(utmTouch.landingPage, '/en/tools/africa-project-cargo-rfq/')
assert.ok(!utmTouch.landingPage.includes('?'))

const workerSource = fs.readFileSync(path.join(repoRoot, 'public/_worker.js'), 'utf8')
const workerModuleUrl = `data:text/javascript;base64,${Buffer.from(workerSource).toString('base64')}`
const { default: worker } = await import(workerModuleUrl)
const assetRequests = []
const env = {
  ASSETS: {
    async fetch(request) {
      assetRequests.push(request.url)
      return new Response('static asset', { headers: { 'content-type': 'text/html' } })
    },
  },
}

for (const sourcePath of ['/en', '/en/']) {
  const query = '?source=route&topic=jnb-foc&campaign=private'
  const response = await worker.fetch(new Request(`https://www.eascargo.com${sourcePath}${query}`), env)
  assert.equal(response.status, 301)
  assert.equal(response.headers.get('location'), `https://www.eascargo.com/${query}`)
}

const apexRedirect = await worker.fetch(
  new Request('https://eascargo.com/en/?source=route&topic=jnb-foc'),
  env,
)
assert.equal(apexRedirect.status, 301)
assert.equal(apexRedirect.headers.get('location'), 'https://www.eascargo.com/?source=route&topic=jnb-foc')

for (const pathName of [
  '/en/africa-air-freight/jnb/',
  '/en/africa-oversized-air-freight/',
  '/en/tools/air-freight-chargeable-weight-calculator/',
  '/en/tools/africa-project-cargo-rfq/',
  '/en/thank-you/',
]) {
  const response = await worker.fetch(new Request(`https://www.eascargo.com${pathName}?source=route`), env)
  assert.equal(response.status, 200, `${pathName} should reach its static page`)
  assert.equal(assetRequests.at(-1), `https://www.eascargo.com${pathName}?source=route`)
}

console.log('PASS: source attribution preserves legacy fields/topics and ChatGPT first touch; exact /en redirects preserve query; English child routes pass through.')

const buildRoot = process.argv[2] ? path.resolve(process.argv[2]) : null
if (buildRoot) {
  function readPage(relativePath, canonical, expectedText = []) {
    const html = fs.readFileSync(path.join(buildRoot, relativePath), 'utf8')
    assert.match(html, /<html lang="en"/i, `${relativePath} should be marked English`)
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${relativePath} canonical mismatch`)
    for (const text of expectedText) assert.ok(html.includes(text), `${relativePath} missing ${text}`)
    return html
  }

  const home = readPage('index.html', 'https://www.eascargo.com/', [
    'Chargeable weight calculator',
    'href="/en/tools/air-freight-chargeable-weight-calculator/"',
    'Projects (Chinese)',
    'EBB',
    'CKY',
    'JNB',
    'LBV',
    'WDH',
  ])
  assert.ok(home.includes('/en/tools/africa-project-cargo-rfq/?source=home-en'))
  const { parse } = require('next/dist/compiled/node-html-parser')
  for (const route of ['', 'en/tools/africa-project-cargo-rfq/', 'tools/africa-project-cargo-rfq/']) {
    const page = parse(route ? fs.readFileSync(path.join(buildRoot, route, 'index.html'), 'utf8') : home)
    const form = page.querySelector('input[name="origin"]')?.closest('form')
    assert.ok(form?.querySelector('button[type="submit"]'), `/${route} missing RFQ form or submit button`)
    for (const control of form.querySelectorAll('input, select, textarea, button')) {
      assert.ok(control.hasAttribute('disabled') || control.closest('fieldset[disabled]'),
        `/${route} RFQ ${control.getAttribute('name') || control.rawTagName} enabled before hydration`)
    }
    assert.equal(form.getAttribute('method'), 'post', `/${route} must not submit RFQ fields via GET`)
    assert.ok(page.querySelector('a[href^="mailto:"]'), `/${route} missing direct email link`)
    if (!route) assert.ok(form.querySelector('a[href="#contact"]'), 'Quick quote needs a direct contact link')
  }

  const jnb = readPage('en/africa-air-freight/jnb/index.html', 'https://www.eascargo.com/en/africa-air-freight/jnb/', [
    '/en/tools/africa-project-cargo-rfq/?source=route&amp;topic=jnb',
    'Request a JNB route review',
  ])
  const jnbRouteCtas = [...jnb.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
    .map(([markup, innerHtml]) => ({
      href: markup.match(/\bhref="([^"]*)"/)?.[1] ?? '',
      text: innerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    }))
    .filter((cta) => cta.href.includes('/en/tools/africa-project-cargo-rfq/'))
  assert.equal(jnbRouteCtas.length, 3, 'all JNB quote CTAs should target the project cargo RFQ')
  assert.ok(jnbRouteCtas.every((cta) => cta.href.endsWith('source=route&amp;topic=jnb')))
  assert.ok(jnbRouteCtas.some((cta) => cta.text.includes('Request a JNB route review')))
  assert.ok(jnbRouteCtas.some((cta) => cta.text.includes('Open the project cargo RFQ')))
  assert.ok(jnbRouteCtas.some((cta) => cta.text.includes('Start the RFQ')))
  assert.ok(!jnb.includes('topic=jnb-foc'), 'nationwide JNB CTAs must not preselect Fuzhou')
  readPage('en/africa-oversized-air-freight/index.html', 'https://www.eascargo.com/en/africa-oversized-air-freight/', [
    'Request a detailed RFQ',
    'Chinese route page',
  ])
  readPage('en/tools/africa-project-cargo-rfq/index.html', 'https://www.eascargo.com/en/tools/africa-project-cargo-rfq/', [
    'Send shipment details for a manual route review.',
    'Dimensions and gross weight per piece',
    'Send RFQ',
  ])
  readPage('en/thank-you/index.html', 'https://www.eascargo.com/en/thank-you/', ['Inquiry received'])
  readPage(
    'en/tools/air-freight-chargeable-weight-calculator/index.html',
    'https://www.eascargo.com/en/tools/air-freight-chargeable-weight-calculator/',
  )
  console.log('PASS: built English routes have English language metadata, canonical URLs, required CTAs, and calculator target.')
}
