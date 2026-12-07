// The one page that owns "jewellery shop in Coimbatore": showroom details and map, today's rates, the three types and collections, reasons to visit, and local FAQs with their structured data.

import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Clock, MapPin, Phone, Scale, ShieldCheck, Sparkles } from 'lucide-react';

import Navigation from '@/components/sections/NavigationServer';
import Footer from '@/components/sections/Footer';
import ShopByType from '@/components/sections/ShopByType';
import TodaysRates from '@/components/sections/TodaysRates';
import DiscoverByCategory from '@/components/sections/DiscoverByCategoryServer';
import LocalGuide from '@/components/sections/LocalGuide';
import VisitUs from '@/components/sections/VisitUs';
import Reveal from '@/components/ui/Reveal';
import BookVisitButton from '@/components/ui/BookVisitButton';
import { homeSlot } from '@/lib/imageSlots';
import { SHOWROOMS, SITE_URL, STORE } from '@/constants/store';

const PATH = '/jewellery-shop-in-coimbatore';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Jewellery Shop in Coimbatore, Town Hall',
  description:
    'Sakthi Chains is a jewellery shop at Town Hall, Coimbatore, for BIS hallmarked gold, 925 and 999 silver and certified diamond jewellery, priced at today’s rates.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Jewellery Shop in Coimbatore | Sakthi Chains',
    description: 'Gold, silver and diamond jewellery at our showroom at Town Hall, Coimbatore. Book a visit.',
    type: 'website',
  },
};

const REASONS = [
  { icon: BadgeCheck, title: 'BIS hallmarked gold', body: 'Every gold piece is hallmarked for its purity, so it can be checked anywhere.' },
  { icon: Scale, title: 'Weighed in front of you', body: 'Weight, wastage and making charges are shown line by line at the day’s gold or silver rate.' },
  { icon: Sparkles, title: 'Certified diamonds', body: 'Each diamond piece comes with its certificate, shown to you at the counter.' },
  { icon: ShieldCheck, title: 'Cared for after you buy', body: 'Bring any Sakthi piece back to be cleaned, polished and checked.' },
];

export default function JewelleryShopCoimbatorePage() {
  const showroom = SHOWROOMS[0];
  const url = `${SITE_URL}${PATH}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: 'Jewellery Shop in Coimbatore | Sakthi Chains',
        about: { '@id': `${SITE_URL}/stores#${showroom.id}` },
        isPartOf: { '@id': `${SITE_URL}/#brand` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Jewellery Shop in Coimbatore', item: url },
        ],
      },
    ],
  };

  const facts = [
    { icon: MapPin, label: 'Address', value: showroom.address, href: showroom.mapsUrl, external: true },
    { icon: Clock, label: 'Hours', value: STORE.hours.replace('Mon–Sat:', 'Monday to Saturday,') + '. Closed on Sunday.' },
    { icon: Phone, label: 'Call or WhatsApp', value: STORE.phone, href: STORE.phoneHref },
  ];

  return (
    <div className="landing-bg min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Navigation />

      <main>
        <section aria-labelledby="local-heading" className="container-wide pt-8 md:pt-12">
          <nav aria-label="Breadcrumb" className="text-soft text-[0.72rem] uppercase tracking-[0.18em]">
            <Link href="/" className="hover:text-[var(--c-burgundy)]">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" style={{ color: 'var(--c-text)' }}>Jewellery Shop in Coimbatore</span>
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-8 md:mt-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <Reveal className="lg:col-span-6">
              <h1 id="local-heading" className="lux-eyebrow">Jewellery Shop in Coimbatore</h1>
              <p className="lux-display mt-3" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}>
                Gold, silver &amp; diamond <em>at Town Hall</em>
              </p>
              <p className="lux-body mt-6">
                {STORE.name} is a jewellery shop at Town Hall, Coimbatore. Come in to see gold chains for men and women,
                necklaces, bangles, earrings and bridal sets, alongside 925 sterling and 999 fine silver and certified
                diamond jewellery set in gold. Every piece is priced from the day’s rate, and you can hold it, try it on and
                see its price worked out before you decide.
              </p>

              <ul className="mt-8 divide-y border-y" style={{ borderColor: 'var(--c-border)' }}>
                {facts.map((f) => (
                  <li key={f.label} className="flex items-start gap-4 py-4" style={{ borderColor: 'var(--c-border)' }}>
                    <f.icon size={18} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: 'var(--c-burgundy)' }} />
                    <span>
                      <span className="text-soft block text-[0.66rem] uppercase tracking-[0.2em]">{f.label}</span>
                      {f.href ? (
                        <a
                          href={f.href}
                          {...(f.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="mt-1 block text-[0.95rem] tabular-nums"
                          style={{ textDecoration: 'underline', textUnderlineOffset: '4px', textDecorationColor: 'var(--c-champagne)' }}
                        >
                          {f.value}
                        </a>
                      ) : (
                        <span className="mt-1 block text-[0.95rem]">{f.value}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <BookVisitButton />
                <div>
                  <a href={showroom.mapsUrl} target="_blank" rel="noopener noreferrer" className="lux-link">
                    Get directions
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden" style={{ border: '1px solid var(--c-border)', background: 'var(--c-icing)' }}>
                <iframe
                  src={showroom.mapsEmbedUrl}
                  title={`Map showing ${STORE.name} at Town Hall, Coimbatore`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full"
                  style={{ border: 0 }}
                />
              </div>
            </Reveal>
          </div>
        </section>

        <TodaysRates />
        <ShopByType />
        <DiscoverByCategory />

        <section aria-labelledby="why-heading" className="surface-page pt-12 md:pt-20">
          <div className="container-wide">
            <Reveal className="mb-6 md:mb-10">
              <p className="lux-eyebrow">Why Sakthi Chains</p>
              <h2 id="why-heading" className="lux-display mt-2 md:mt-3" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.6rem)' }}>
                Buying jewellery <em>with confidence</em>
              </h2>
            </Reveal>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
              {REASONS.map((r, i) => (
                <li key={r.title}>
                  <Reveal delay={i * 0.06} className="h-full p-6" style={{ border: '1px solid var(--c-border)', background: 'var(--c-product-card)' }}>
                    <r.icon size={20} strokeWidth={1.4} aria-hidden="true" style={{ color: 'var(--c-gold-ink)' }} />
                    <h3 className="lux-title mt-3 text-[1.2rem]">{r.title}</h3>
                    <p className="lux-body mt-1 text-[0.85rem]">{r.body}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <LocalGuide />
      </main>

      <VisitUs showroom={homeSlot('visitShowroom')} />
      <Footer />
    </div>
  );
}
