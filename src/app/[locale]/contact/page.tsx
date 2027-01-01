import type { Metadata } from "next"
import { locales } from "@/i18n/request"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: "Contact",
    description: "Contact Craftisle Draw — bug reports, feature requests and privacy requests.",
    alternates: {
      canonical: `https://draw.craftisle.com/${locale}/contact`,
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, `https://draw.craftisle.com/${l}/contact`])),
        "x-default": `https://draw.craftisle.com/en/contact`,
      },
    },
  }
}

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Contact</h1>
      <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
        <p>We read every message. Pick the address that fits best:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Bug reports, feature requests, general questions</strong><br /><a href="mailto:hello@craftisle.com" className="text-blue-600 hover:underline">hello@craftisle.com</a></li>
          <li><strong>Privacy and data requests</strong><br /><a href="mailto:privacy@craftisle.com" className="text-blue-600 hover:underline">privacy@craftisle.com</a></li>
        </ul>
        <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">What to include</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>The board or page URL (for example https://draw.craftisle.com/en/board/...).</li>
          <li>What you expected and what happened instead.</li>
          <li>Your browser and device, if the issue looks visual.</li>
        </ul>
        <p>We usually reply within 2–3 business days.</p>
      </div>
    </div>
  )
}
