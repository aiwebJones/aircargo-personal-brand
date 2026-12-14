const CANONICAL_HOST = 'www.eascargo.com'
const PREVIEW_HOST = 'aircargo-personal-brand.pages.dev'
const APEX_HOST = 'eascargo.com'
// Keep retired public answer-source URLs as single-hop redirects.
const LEGACY_REDIRECTS = new Map([
  ['/about/', '/'],
  ['/answer-engine/', '/insights/eascargo-answer-engine-profile/'],
  ['/answer-engine-profile.json/', '/insights/eascargo-answer-engine-profile.json'],
  ['/insights/africa-oil-gas-equipment-air-freight/', '/insights/nigeria-phc-oil-gas-spares-soncap-nsw-air-freight-clearance/'],
  ['/insights/egypt-cai-nafeza-aci-cargox-air-freight-clearance/', '/insights/egypt-cai-nafeza-aci-cargox-goeic-air-freight-clearance/'],
  ['/insights/nigeria-los-bodogwu-form-m-paar-air-freight-clearance/', '/insights/nigeria-los-soncap-formm-paar-air-freight/'],
  ['/insights/africa-project-cargo-air-freight-rfq-checklist/', '/insights/oversized-air-freight-quote-checklist/'],
  ['/en/africa-mining-spares-air-freight/', '/en/africa-oversized-air-freight/'],
])

function legacyRedirect(request) {
  const url = new URL(request.url)
  const lookupPath = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`
  const targetPath = LEGACY_REDIRECTS.get(lookupPath)

  if (!targetPath) return null

  url.protocol = 'https:'
  url.hostname = CANONICAL_HOST
  url.pathname = targetPath
  url.search = ''
  return Response.redirect(url.toString(), 301)
}

function englishHomeRedirect(request) {
  const url = new URL(request.url)
  if (url.pathname !== '/en' && url.pathname !== '/en/') return null

  url.protocol = 'https:'
  url.hostname = CANONICAL_HOST
  url.pathname = '/'
  return Response.redirect(url.toString(), 301)
}

function canonicalRedirect(request) {
  const url = new URL(request.url)

  if (url.hostname === APEX_HOST || url.hostname === PREVIEW_HOST) {
    url.protocol = 'https:'
    url.hostname = CANONICAL_HOST
    return Response.redirect(url.toString(), 301)
  }

  return null
}

function assetRequest(request) {
  const url = new URL(request.url)

  if (url.pathname === '/favicon.ico') {
    url.pathname = '/favicon.svg'
    return new Request(url.toString(), request)
  }

  return request
}

async function assetResponse(request, env) {
  const response = await env.ASSETS.fetch(assetRequest(request))
  const contentType = response.headers.get('content-type') || ''

  if (!contentType.includes('text/html')) return response

  const headers = new Headers(response.headers)
  const cacheControl = headers.get('cache-control')
  headers.set('cache-control', cacheControl ? `${cacheControl}, no-transform` : 'no-transform')

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export default {
  async fetch(request, env) {
    const legacy = legacyRedirect(request)
    if (legacy) return legacy

    const englishHome = englishHomeRedirect(request)
    if (englishHome) return englishHome

    const redirect = canonicalRedirect(request)
    if (redirect) return redirect

    return assetResponse(request, env)
  },
}
