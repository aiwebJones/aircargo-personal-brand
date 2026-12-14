import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Languages, Plane, Ruler, ShieldCheck } from 'lucide-react'
import ChargeableWeightCalculator from '@/app/(zh)/tools/air-freight-chargeable-weight-calculator/ChargeableWeightCalculator'

const pageUrl = 'https://www.eascargo.com/en/tools/air-freight-chargeable-weight-calculator/'
const chinesePageUrl = 'https://www.eascargo.com/tools/air-freight-chargeable-weight-calculator/'

export const metadata: Metadata = {
  title: 'Air Freight Chargeable Weight Calculator | EASCARGO',
  description:
    'Calculate air freight CBM, volumetric weight and chargeable weight from piece dimensions and total gross weight. Confirm divisor and carrier rounding before booking.',
  keywords: [
    'air freight chargeable weight calculator',
    'air cargo volumetric weight calculator',
    'air freight chargeable weight formula',
    'chargeable weight calculator China Africa',
  ],
  alternates: {
    canonical: pageUrl,
    languages: {
      en: pageUrl,
      'zh-CN': chinesePageUrl,
    },
  },
  openGraph: {
    locale: 'en_US',
    title: 'Air Freight Chargeable Weight Calculator',
    description:
      'Calculate CBM, volumetric weight and chargeable weight, then request a shipment-specific air freight review.',
    url: pageUrl,
    type: 'website',
  },
}

const applicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Air Freight Chargeable Weight Calculator',
  url: pageUrl,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  description: metadata.description,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  provider: {
    '@type': 'Organization',
    '@id': 'https://www.eascargo.com/#organization',
    name: 'EASCARGO',
    url: 'https://www.eascargo.com/',
  },
}

export default function EnglishChargeableWeightCalculatorPage() {
  return (
    <main lang="en" className="min-h-screen bg-white text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(applicationSchema) }} />

      <section className="bg-slate-950 px-5 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="pt-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link href="/" className="text-sm font-semibold text-amberGold hover:text-white">EASCARGO</Link>
              <Link href="/tools/air-freight-chargeable-weight-calculator/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white">
                <Languages className="h-4 w-4" />
                中文版
              </Link>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 rounded-md border border-amberGold/40 bg-amberGold/10 px-3 py-2 text-sm font-semibold text-amberGold">
              <Ruler className="h-4 w-4" />
              Air cargo weight calculation
            </div>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
              Air Freight Chargeable Weight Calculator
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300">
              Estimate total volume, volumetric weight and chargeable weight from your piece count, package dimensions and total gross weight.
            </p>
            <div className="mt-7 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              {[
                'Volumetric weight (kg) = L x W x H (cm) x pieces / divisor',
                'Chargeable weight = higher of total gross weight and volumetric weight',
                'The 6000 and 5000 divisors are examples; confirm the applicable divisor for your service.',
                'Airlines or agents may apply their own rounding or minimum-charge rules.',
              ].map((item) => (
                <div key={item} className="flex gap-2 rounded-md bg-white/5 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amberGold" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <ChargeableWeightCalculator language="en" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-amberGold">How to read the result</p>
          <h2 className="mt-3 text-3xl font-black">Compare total gross weight with volume weight.</h2>
          <p className="mt-5 text-base leading-8 text-slate-600">
            Enter the dimensions of one packed piece and the total number of pieces. The calculator multiplies the per-piece volume by the piece count, then compares the resulting volumetric weight with the shipment's total gross weight. The higher figure is the preliminary chargeable-weight basis, subject to the carrier's rules.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-slate-200 p-5">
            <Plane className="h-7 w-7 text-amberGold" />
            <h3 className="mt-4 text-lg font-bold">Check the divisor</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">6000 is a common air-freight example and some services use 5000 or another divisor. The applicable service and carrier must confirm it.</p>
          </div>
          <div className="rounded-md border border-slate-200 p-5">
            <ShieldCheck className="h-7 w-7 text-amberGold" />
            <h3 className="mt-4 text-lg font-bold">Confirm rounding and acceptance</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">This estimate does not apply airline rounding, minimum charges, loading limits, rates or transit times. Confirm final chargeable weight and shipment acceptance before booking.</p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-12">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-black">Need a route and shipment review?</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Share the origin, destination, cargo description, piece dimensions, total gross weight and packing details. EASCARGO reviews routing and quote requirements shipment by shipment; this calculator is not a rate or transit-time commitment.
            </p>
          </div>
          <Link href="/?source=calculator&topic=chargeable-weight#quote" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-amberGold px-5 text-sm font-bold text-slate-950 transition hover:bg-amberGold/90">
            Request a shipment review
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
