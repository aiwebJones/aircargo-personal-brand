import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import ConversionReceipt from '@/components/ConversionReceipt'

export const metadata: Metadata = {
  title: 'Inquiry received | EASCARGO',
  description: 'EASCARGO has received your China-to-Africa project cargo inquiry.',
  alternates: { canonical: 'https://www.eascargo.com/en/thank-you/' },
  robots: { index: false, follow: false },
}

export default function EnglishThankYouPage() {
  return (
    <main className="flex min-h-screen items-center bg-[#08111f] px-5 text-white">
      <div className="mx-auto w-full max-w-2xl py-16 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-amberGold" aria-hidden="true" />
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Inquiry received</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
          We will review the cargo dimensions, weight, destination and timing, then reply about the route and quotation scope.
        </p>
        <ConversionReceipt lang="en" />
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-amberGold px-6 py-3 font-semibold text-[#08111f] transition hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to EASCARGO
          </Link>
          <a
            href="mailto:globegsa@gmail.com"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/20 px-6 py-3 font-semibold text-white transition hover:border-amberGold hover:text-amberGold"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Send additional details by email
          </a>
        </div>
      </div>
    </main>
  )
}
