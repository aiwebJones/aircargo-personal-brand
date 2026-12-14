import type { Metadata } from 'next'
import EnglishHome from '@/components/EnglishHome'

export const metadata: Metadata = {
  title: 'EASCARGO | China to Africa Air Freight & Oversized Project Cargo',
  description: 'China to Africa air freight from Shanghai for project cargo. Share origin, destination and each piece\'s packed dimensions and gross weight for a shipment-specific quote.',
  alternates: { canonical: 'https://www.eascargo.com/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.eascargo.com/',
    siteName: 'EASCARGO',
    title: 'EASCARGO | China to Africa Air Freight',
    description: 'China to Africa air freight from Shanghai for project cargo. Share origin, destination and each piece\'s packed dimensions and gross weight for a shipment-specific quote.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EASCARGO | China to Africa Air Freight',
    description: 'China to Africa air freight from Shanghai for project cargo. Share origin, destination and each piece\'s packed dimensions and gross weight for a shipment-specific quote.',
  },
}

export default function Home() {
  return <EnglishHome />
}
