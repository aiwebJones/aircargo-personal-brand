import type { Metadata } from 'next'
import Link from 'next/link'
import QuoteForm from '@/components/QuoteForm'

const pageUrl = 'https://www.eascargo.com/en/tools/africa-project-cargo-rfq/'

export const metadata: Metadata = {
  title: 'China to Africa Project Cargo RFQ | EASCARGO',
  description:
    'Send shipment details for a manual China-to-Africa project cargo route and quotation review. Loading, rates, capacity, routing and transit time are confirmed per shipment.',
  alternates: { canonical: pageUrl },
  openGraph: {
    locale: 'en_US',
    title: 'China to Africa Project Cargo RFQ | EASCARGO',
    description:
      'Share cargo dimensions, origin, destination and delivery requirements for a shipment-specific route review.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export default function EnglishProjectCargoRfqPage() {
  return (
    <main className="min-h-screen bg-[#f6f7f9] text-slate-950">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <Link href="/" className="font-bold text-amberGold">EASCARGO</Link>
          <nav aria-label="English navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="/en/africa-air-freight/jnb/" className="hover:text-amberGold">JNB route</Link>
            <Link href="/en/africa-oversized-air-freight/" className="hover:text-amberGold">Africa service overview</Link>
            <a href="/tools/africa-project-cargo-rfq/" hrefLang="zh-CN" className="text-slate-300 hover:text-white">Chinese RFQ</a>
          </nav>
        </div>
      </header>

      <section className="bg-slate-950 px-5 pb-12 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold text-amberGold">China to Africa project cargo</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-black leading-tight sm:text-5xl">
            Send shipment details for a manual route review.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">
            Provide the cargo, origin, destination and handover details needed to check loading feasibility, routing,
            customs readiness and delivery scope. Rates, capacity, routing and transit time are confirmed manually for each shipment.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)] lg:py-14">
        <QuoteForm lang="en" />

        <aside className="h-fit border-l-4 border-amberGold bg-white px-5 py-5">
          <h2 className="text-lg font-black">Before you send</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <li>List packed dimensions and gross weight for every piece.</li>
            <li>State the destination airport and the final city or site.</li>
            <li>Rates, capacity and transit time require shipment-specific confirmation.</li>
            <li>Do not send passwords, payment details or unrelated sensitive information.</li>
          </ul>
          <div className="mt-6 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
            <p className="font-bold text-slate-950">Contact EASCARGO</p>
            <p className="mt-2">WeChat: jnb931</p>
            <a href="tel:+8613816539222" className="mt-1 block hover:text-amber-700">+86 138 1653 9222</a>
            <a href="mailto:globegsa@gmail.com" className="mt-1 block break-all hover:text-amber-700">globegsa@gmail.com</a>
          </div>
        </aside>
      </section>
    </main>
  )
}
