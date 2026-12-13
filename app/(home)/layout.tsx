import SiteDocument, { siteMetadata } from '@/components/SiteDocument'

export const metadata = siteMetadata

// The root page is English. It cannot stay under app/(zh), which sets zh-CN.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument lang="en">{children}</SiteDocument>
}
