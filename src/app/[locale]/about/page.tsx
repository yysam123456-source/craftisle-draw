import type { Metadata } from "next"
import { locales } from "@/i18n/request"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: "About Craftisle Draw",
    description: "About Craftisle Draw — a free, browser-based whiteboard for sketching diagrams and sharing them with a link.",
    alternates: {
      canonical: `https://draw.craftisle.com/${locale}/about`,
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, `https://draw.craftisle.com/${l}/about`])),
        "x-default": `https://draw.craftisle.com/en/about`,
      },
    },
  }
}

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">About Craftisle Draw</h1>
      <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
        <p>
          Craftisle Draw is a free whiteboard that runs in your browser. Sketch diagrams, wireframes
          and mind maps, save boards to your account, and share any board with a read-only link.
        </p>
        <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">What you can do here</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Draw shapes, arrows, freehand strokes and text on an infinite canvas.</li>
          <li>Organise work into boards and keep them in your account, or try it without signing in.</li>
          <li>Share a board through a read-only link that anyone can open.</li>
          <li>Export your work as an image or a JSON file you can re-import later.</li>
        </ul>
        <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">How we keep it free</h2>
        <p>
          Craftisle Draw is free and funded by advertising. Ads never change how your boards are
          stored or shared. See the <a href="/en/privacy" className="text-blue-600 hover:underline">Privacy Policy</a> for
          what data is processed.
        </p>
        <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Get in touch</h2>
        <p>
          Found a bug or have a feature request? Email{" "}
          <a href="mailto:hello@craftisle.com" className="text-blue-600 hover:underline">hello@craftisle.com</a>.
        </p>
      </div>
    </div>
  )
}
