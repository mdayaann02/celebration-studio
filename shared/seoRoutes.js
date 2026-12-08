/**
 * @file shared/seoRoutes.js
 * @description Centralized SEO route catalog, metadata, FAQs, and SSR fallback HTML builder
 * shared between the Vite SPA router and Cloudflare Pages edge middleware.
 */

import { isLaunchLocked, buildLaunchSsrHtml, LAUNCH_PAGE_TITLE } from './launchConfig.js';

export const SITE_ORIGIN = 'https://celebration-studio.pages.dev';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/showcase/hero-cards.webp`;

export const SEO_LANDING_SLUGS = [
  '/happy-birthday-website',
  '/wishing-website',
  '/birthday-website-for-girlfriend',
  '/3d-birthday-website'
];

export const SEO_ROUTES = {
  '/': {
    path: '/',
    kind: 'home',
    breadcrumbLabel: 'Celebration Studio',
    title: 'Celebration Studio: Custom Birthday & Gift Websites',
    description:
      'Build a personalized happy birthday or 3D gift website with photos, custom music, and countdown lock. 50% OFF every website on Launch Day (lowest price from ₹29). Join the waitlist & preview free.',
    keywords:
      'happy birthday website, wishing website, birthday wishing website, online birthday wish maker, personalized birthday gift website, birthday link maker, 3d birthday website, digital gift link india, custom love letter website, celebration studio',
    h1: 'Custom gift websites built in minutes',
    lead:
      'Pick a 3D room, cake or letter, add your photos and track, and send one WhatsApp link from ₹29. Preview every scene free before checkout.',
    featuredTemplateIds: ['birthday', 'paigaam-bloom-birthday', 'birthday_paigaam', 'kitten_wish', 'real_3d_museum', 'ever_tide'],
    highlights: [
      { title: 'Interactive 3D Cake & Rooms', desc: 'Light candles, pop confetti, explore 3D galleries or sunset islands right inside any phone browser.' },
      { title: 'Custom Photos, Song & Letter', desc: 'Upload Polaroid memories, attach your favorite song or voice audio, and seal a personal message.' },
      { title: 'Midnight Countdown Lock', desc: 'Keep your birthday wishing website locked until 12:00 am on their special day, with zero app install.' }
    ],
    faqs: [
      {
        q: 'How do I make a happy birthday website on Celebration Studio?',
        a: 'Pick any birthday or wishing template, enter their name, add photos, music, and your letter, then preview the full experience for free before publishing your shareable WhatsApp link.'
      },
      {
        q: 'Can I preview my wishing website before paying?',
        a: 'Yes — customize all names, photos, letters, and music inside the studio and preview the entire experience free. You only pay once when publishing your permanent shareable link.'
      },
      {
        q: 'What payment methods work?',
        a: 'Secured by Razorpay: GPay, PhonePe, Paytm, BHIM UPI, Debit/Credit Cards, and Netbanking.'
      },
      {
        q: 'Will they need an app or account?',
        a: 'Never. Your recipient taps the WhatsApp link and opens the celebration right inside their mobile or desktop browser.'
      },
      {
        q: 'Can I hide it until midnight?',
        a: 'Yes. Enable the Countdown Lock in the editor to keep your celebration sealed until 12:00 am on their special date.'
      }
    ]
  },

  '/happy-birthday-website': {
    path: '/happy-birthday-website',
    kind: 'seo-landing',
    breadcrumbLabel: 'Happy Birthday Website',
    badge: 'HAPPY BIRTHDAY WEBSITE MAKER',
    title: 'Make a Happy Birthday Website | Celebration Studio',
    description:
      'Create a personalized happy birthday website with photos, custom music, 3D cake, and countdown lock. Preview free and share one link from ₹29.',
    keywords:
      'happy birthday website, happy birthday website maker, birthday website link, online birthday surprise website, personalized birthday webpage, birthday wish website',
    h1: 'Make a Happy Birthday Website They Will Never Forget',
    lead:
      'Turn photos, music, and a birthday wish into a private, interactive happy birthday website you can send on WhatsApp in two minutes. Free live preview before you pay.',
    featuredTemplateIds: ['birthday', 'handmade_birthday', 'birthday_paigaam', 'paigaam-bloom-birthday', 'kitten_wish', 'real_3d_museum', 'our_museum'],
    highlights: [
      { title: '7 Birthday Visual Worlds', desc: 'Adaptive themes for best friends, partners, siblings, or family — each with confetti, balloons, and music.' },
      { title: 'Cake, Polaroids & Secret Letter', desc: 'Interactive birthday cake ceremony, Polaroid memory deck, and a heartfelt letter they unwrap at their own pace.' },
      { title: 'One Link, Zero App Download', desc: 'Works smoothly on Android, iPhone, and desktop browsers with optional midnight countdown lock.' }
    ],
    faqs: [
      {
        q: 'How much does a custom happy birthday website cost?',
        a: 'You can design and preview your happy birthday website for free. Publishing a permanent shareable link starts at ₹29 (with launch coupon LAUNCH50 for 50% off).'
      },
      {
        q: 'Can I add my own birthday song and photos?',
        a: 'Yes. Every birthday template supports your uploaded photos, custom captions, personal letter, and background song or audio track.'
      },
      {
        q: 'How long does the birthday website stay online?',
        a: 'Once published, your custom /s/ celebration link remains live so the birthday person can revisit and bookmark it anytime.'
      }
    ]
  },

  '/wishing-website': {
    path: '/wishing-website',
    kind: 'seo-landing',
    breadcrumbLabel: 'Wishing Website',
    badge: 'ONLINE WISHING WEBSITE',
    title: 'Interactive Wishing Website Maker | Celebration Studio',
    description:
      'Build an interactive wishing website for birthdays, anniversaries, weddings, or apologies with 3D rooms, music, and Polaroid photos in one link.',
    keywords:
      'wishing website, birthday wishing website, online wishing website maker, personalized wishing link, surprise wishing page, digital wishing card',
    h1: 'Create an Interactive Wishing Website in Two Minutes',
    lead:
      'Go beyond plain text messages and generic e-cards. Build an emotional wishing website with 3D rooms, twilight sky lanterns, custom soundtrack, and Polaroid memories for any occasion.',
    featuredTemplateIds: ['birthday', 'long_romance', 'ever_tide', 'kitten_wish', 'our_museum', 'wedding_invite'],
    highlights: [
      { title: 'Birthdays, Anniversaries & Apologies', desc: '17 handcrafted wishing templates tailored for birthdays, romance, weddings, and heartfelt apologies.' },
      { title: 'Instant WhatsApp Preview Card', desc: 'Your shared link shows their name and preview image cleanly inside WhatsApp and Instagram DMs.' },
      { title: 'Built-In Countdown & Passcode', desc: 'Schedule a midnight reveal or lock your wishing website with a special date passcode.' }
    ],
    faqs: [
      {
        q: 'What occasions can I make a wishing website for?',
        a: 'Celebration Studio includes dedicated templates for happy birthday wishes, romantic love letters, anniversaries, 3D museum memories, wedding invitations, and heartfelt apologies.'
      },
      {
        q: 'Do I need coding skills to build a wishing website?',
        a: 'No coding needed. Choose a template, type their name, upload photos, edit your wishes, and preview everything live on your phone.'
      },
      {
        q: 'How do I share the wishing website?',
        a: 'After publishing, you get a clean permanent URL ready to copy and paste into WhatsApp, Instagram, SMS, or email.'
      }
    ]
  },

  '/birthday-website-for-girlfriend': {
    path: '/birthday-website-for-girlfriend',
    kind: 'seo-landing',
    breadcrumbLabel: 'Partner Birthday Gift',
    badge: 'ROMANTIC BIRTHDAY GIFT',
    title: 'Birthday Website for Girlfriend | Celebration Studio',
    description:
      'Surprise your girlfriend or boyfriend with a romantic 3D birthday website featuring rose petals, sky lanterns, Polaroids, music & a sealed letter.',
    keywords:
      'birthday website for girlfriend, birthday website for boyfriend, romantic birthday wish website, birthday surprise website for partner, love birthday link',
    h1: 'A Romantic Birthday Website for Someone You Love',
    lead:
      'Craft an unforgettable birthday website for your girlfriend or boyfriend — complete with 3D rose petals, twilight sky lanterns, your shared Polaroids, a soundtrack, and a sacred vow.',
    featuredTemplateIds: ['paigaam-bloom-birthday', 'birthday_paigaam', 'long_romance', 'ever_tide', 'kitten_wish', 'birthday'],
    highlights: [
      { title: '12-Act 3D Romance Birthday', desc: 'Cinematic scenes from blossom opener to sky lanterns, memory book, and ember letter.' },
      { title: 'Ever Tide Sunset Island', desc: 'A live 3D beach world with your names carved in sand and a sky plane flying your custom banner.' },
      { title: 'Private Passcode Option', desc: 'Seal your romantic birthday website with a date or PIN only the two of you know.' }
    ],
    faqs: [
      {
        q: 'Which template is best for a girlfriend or boyfriend birthday?',
        a: 'Paigaam Bloom 3D Birthday, Birthday Paigaam, Long Romance Masterpiece, and Ever Tide Island are our most popular romantic birthday experiences.'
      },
      {
        q: 'Can I include our couple photos and our song?',
        a: 'Yes — upload your favorite couple photos with captions and select or upload the song that means the most to you both.'
      }
    ]
  },

  '/3d-birthday-website': {
    path: '/3d-birthday-website',
    kind: 'seo-landing',
    breadcrumbLabel: '3D Birthday Worlds',
    badge: 'INTERACTIVE 3D WORLDS',
    title: '3D Birthday & Wishing Websites | Celebration Studio',
    description:
      'Send an interactive 3D birthday website, walkable memory museum, or sunset island with your photos and music — plays right in any mobile browser.',
    keywords:
      '3d birthday website, 3d wishing website, interactive 3d birthday card, virtual birthday museum website, 3d surprise website',
    h1: '3D Birthday & Wishing Worlds Inside Any Browser',
    lead:
      'Step inside a walkable 3D memory museum, a sunset island with a banner plane, or a 3D plush kitten wishing card — powered by WebGL right inside their phone browser.',
    featuredTemplateIds: ['our_museum', 'real_3d_museum', 'ever_tide', 'paigaam-bloom-birthday', 'kitten_wish', 'kintsugi_apology'],
    highlights: [
      { title: 'Walkable 3D Photo Museum', desc: 'Your uploaded memories framed inside a glowing 3D gallery with ambient music and avatars.' },
      { title: 'Multiplayer Sunset Island', desc: 'Meet together on Ever Tide Island with live emotes, chat bubbles, and a towed sky banner.' },
      { title: 'Instant Browser Playback', desc: 'No app install or VR headset required — works on standard Android, iOS, and laptop browsers.' }
    ],
    faqs: [
      {
        q: 'Do 3D birthday websites work on mobile phones?',
        a: 'Yes. All 3D worlds are optimized for mobile Safari and Chrome with touch controls and lightweight asset loading.'
      },
      {
        q: 'Can I preview a 3D world before customizing?',
        a: 'Every 3D template has a full-screen interactive demo on the storefront so you can walk through it first.'
      }
    ]
  },

  '/plus': {
    path: '/plus',
    kind: 'plus',
    breadcrumbLabel: 'Studio Plus',
    title: 'Celebration Studio Plus — 50% Off Gift Links All Year',
    description:
      'Pay once for 12 months of Studio Plus (₹99) for 50% off every gift link, or Plus Unlimited (₹999) for 3 free gifts monthly. Zero auto-renew.',
    keywords: 'celebration studio plus, birthday website discount pass, unlimited digital gifts india',
    h1: 'Celebration Studio Plus — Half Price on Gifts All Year',
    lead: 'Pay once and for the next 12 months get 50% off every gift link (up to ₹100 off each) or 3 free gifts every month. Zero auto-renew.',
    faqs: [
      { q: 'Which gifts does Plus work on?', a: 'Every celebration template on Celebration Studio including 3D Museums, Nikah & Wedding Invites, and Velvet Cinema.' },
      { q: 'Does Plus auto-renew?', a: 'Never. One payment covers 12 months cleanly with no recurring subscription charges.' }
    ]
  },

  '/about': {
    path: '/about',
    kind: 'legal',
    breadcrumbLabel: 'About',
    title: 'About Celebration Studio — Interactive Gift Websites',
    description: 'Learn about Celebration Studio, our 17 interactive 3D birthday and celebration templates, privacy model, and upcoming 2nd January 2027 public launch.',
    h1: 'About Celebration Studio',
    lead: 'Celebration Studio helps creators build personalized 3D birthday websites, love letters, wedding invites, and digital keepsakes shared via one private link.'
  },
  '/terms': {
    path: '/terms',
    kind: 'legal',
    breadcrumbLabel: 'Terms & Conditions',
    title: 'Terms & Conditions — Celebration Studio',
    description: 'Terms and Conditions for purchasing and sharing personalized digital celebration websites on Celebration Studio.',
    h1: 'Terms & Conditions — Celebration Studio',
    lead: 'Terms governing instant digital celebration micro-websites, acceptable content, and pricing on Celebration Studio.'
  },
  '/privacy': {
    path: '/privacy',
    kind: 'legal',
    breadcrumbLabel: 'Privacy Policy',
    title: 'Privacy Policy — Celebration Studio',
    description: 'Privacy Policy detailing minimal data collection, Razorpay payment security, and content deletion requests on Celebration Studio.',
    h1: 'Privacy Policy — Celebration Studio',
    lead: 'How Celebration Studio handles uploaded photos, messages, and Razorpay checkout details.'
  },
  '/refunds': {
    path: '/refunds',
    kind: 'legal',
    breadcrumbLabel: 'Refund Policy',
    title: 'Cancellation & Refund Policy — Celebration Studio',
    description: 'Cancellation and 48-hour refund eligibility policy for digital celebration links on Celebration Studio.',
    h1: 'Cancellation & Refund Policy — Celebration Studio',
    lead: 'Refund eligibility for duplicate charges or technical delivery failures on Celebration Studio.'
  },
  '/contact': {
    path: '/contact',
    kind: 'legal',
    breadcrumbLabel: 'Contact Us',
    title: 'Contact Us — Celebration Studio',
    description: 'Contact Celebration Studio support for order assistance, celebration links, or refund inquiries.',
    h1: 'Contact Us — Celebration Studio',
    lead: 'Reach Celebration Studio support for order help, custom links, or refund requests.',
    faqs: [
      {
        q: 'How fast does Celebration Studio respond to support requests?',
        a: 'Support inquiries sent to mdayaann02@gmail.com are answered within 24 hours between 10:00 AM and 8:00 PM IST.'
      },
      {
        q: 'How do I request a refund or report a failed link?',
        a: 'Email your Razorpay payment ID or order ID within 48 hours so our team can verify and resolve it right away.'
      }
    ]
  }
};

export function normalizeRoutePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export function getSeoRoute(pathname) {
  return SEO_ROUTES[normalizeRoutePath(pathname)] || null;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildJsonLd(route) {
  const canonical = `${SITE_ORIGIN}${route.path}`;
  const breadcrumbId = `${canonical}#breadcrumb`;
  const breadcrumbItems = route.path === '/'
    ? [{ '@type': 'ListItem', position: 1, name: 'Celebration Studio', item: `${SITE_ORIGIN}/` }]
    : [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: route.breadcrumbLabel || route.title, item: canonical }
      ];

  const graphs = [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'Celebration Studio',
      url: `${SITE_ORIGIN}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/images/brand/logo-square.png`
      },
      email: 'mdayaann02@gmail.com',
      areaServed: {
        '@type': 'Country',
        name: 'India'
      },
      sameAs: [
        'https://github.com/mdayaann02/celebration-studio',
        'https://www.instagram.com/celebration_studio_02/'
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'mdayaann02@gmail.com',
        availableLanguage: ['English', 'Hindi']
      }
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'Celebration Studio',
      description: SEO_ROUTES['/'].description,
      publisher: { '@id': `${SITE_ORIGIN}/#organization` }
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: route.title,
      description: route.description,
      datePublished: '2026-11-21T00:00:00+05:30',
      dateModified: '2026-12-07T05:15:00+05:30',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      breadcrumb: { '@id': breadcrumbId }
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbItems
    }
  ];

  if (route.kind === 'home' || route.kind === 'seo-landing') {
    graphs.push({
      '@type': 'SoftwareApplication',
      name: 'Celebration Studio',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web',
      url: canonical,
      image: DEFAULT_OG_IMAGE,
      screenshot: DEFAULT_OG_IMAGE,
      description: route.description,
      datePublished: '2026-11-21T00:00:00+05:30',
      dateModified: '2026-12-07T05:15:00+05:30',
      author: { '@id': `${SITE_ORIGIN}/#organization` },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: '29',
        highPrice: '199',
        offerCount: '17'
      }
    });
  }

  if (Array.isArray(route.faqs) && route.faqs.length > 0) {
    graphs.push({
      '@type': 'FAQPage',
      mainEntity: route.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a
        }
      }))
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graphs
  });
}

export function buildMarkdownDocument(route, locked = false) {
  if (!route) return '# Celebration Studio\n';
  const lines = [
    `# ${locked && route.kind !== 'legal' ? 'Celebration Studio — Launching on 2nd January 2027' : route.h1}`,
    '',
    `> ${route.description}`,
    '',
    `Canonical URL: ${SITE_ORIGIN}${route.path}`,
    `Last Updated: 2026-12-07`,
    ''
  ];

  if (locked && route.kind !== 'legal') {
    lines.push(
      '## Release Notice',
      '',
      'Celebration Studio is a web platform for building personalized interactive birthday, romance, wedding, and apology gift websites with 3D rooms, custom photos, background music, and midnight countdown locks. Public launch is scheduled for 2nd January 2027.',
      ''
    );
  } else if (route.lead) {
    lines.push(route.lead, '');
  }

  if (Array.isArray(route.highlights) && route.highlights.length > 0) {
    lines.push('## Highlights', '');
    for (const h of route.highlights) {
      lines.push(`- **${h.title}**: ${h.desc}`);
    }
    lines.push('');
  }

  if (Array.isArray(route.faqs) && route.faqs.length > 0) {
    lines.push('## Frequently Asked Questions', '');
    for (const f of route.faqs) {
      lines.push(`### ${f.q}`, '', f.a, '');
    }
  }

  lines.push(
    '## Links',
    '',
    `- [About](${SITE_ORIGIN}/about)`,
    `- [Terms](${SITE_ORIGIN}/terms)`,
    `- [Privacy](${SITE_ORIGIN}/privacy)`,
    `- [Refunds](${SITE_ORIGIN}/refunds)`,
    `- [Contact](${SITE_ORIGIN}/contact)`,
    `- [llms.txt](${SITE_ORIGIN}/llms.txt)`
  );

  return `${lines.join('\n')}\n`;
}

export function buildSsrFallbackHtml(route) {
  const links = [
    { href: '/', label: 'Celebration Studio Home' },
    { href: '/happy-birthday-website', label: 'Happy Birthday Website Maker' },
    { href: '/wishing-website', label: 'Online Wishing Website' },
    { href: '/birthday-website-for-girlfriend', label: 'Birthday Website for Girlfriend' },
    { href: '/3d-birthday-website', label: '3D Birthday Websites' },
    { href: '/plus', label: 'Studio Plus' },
    { href: '/about', label: 'About' },
    { href: '/terms', label: 'Terms' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/refunds', label: 'Refund Policy' },
    { href: '/contact', label: 'Contact' }
  ];

  const breadcrumbHtml = route.path === '/'
    ? ''
    : `<nav aria-label="Breadcrumb" style="font-size:13px;margin:12px 0 18px;color:#57524c;"><a href="/" style="color:#9b2242;">Home</a> <span aria-hidden="true">/</span> <span>${escapeHtml(route.breadcrumbLabel || route.title)}</span></nav>`;

  const highlightsHtml = Array.isArray(route.highlights)
    ? `<ul>${route.highlights.map((h) => `<li><strong>${escapeHtml(h.title)}:</strong> ${escapeHtml(h.desc)}</li>`).join('')}</ul>`
    : '';

  const faqsHtml = Array.isArray(route.faqs)
    ? `<section><h2>Frequently Asked Questions</h2>${route.faqs.map((f) => `<article><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></article>`).join('')}</section>`
    : '';

  return `
    <header style="max-width:960px;margin:0 auto;padding:24px 20px 0;font-family:system-ui,-apple-system,sans-serif;">
      <p><a href="/" style="color:#9b2242;font-weight:700;text-decoration:none;">Celebration Studio</a></p>
      <nav aria-label="Primary pages">${links.slice(0, 6).map((l) => `<a href="${l.href}" style="color:#1c1917;margin-right:16px;">${escapeHtml(l.label)}</a>`).join('')}</nav>
    </header>
    <main style="max-width:960px;margin:0 auto;padding:24px 20px;color:#1c1917;background:#f4efe6;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;">
      ${breadcrumbHtml}
      <section>
        <p style="margin:0 0 10px;font-family:monospace;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9b2242;">Launching 2nd January 2027 · 50% OFF Launch Day Lowest Price</p>
        <h1>${escapeHtml(route.h1)}</h1>
        <p>${escapeHtml(route.lead)}</p>
        ${highlightsHtml}
      </section>
      ${faqsHtml}
    </main>
    <footer style="max-width:960px;margin:0 auto;padding:16px 20px 32px;border-top:1px solid rgba(28,25,23,0.12);font-family:system-ui,-apple-system,sans-serif;">
      <nav aria-label="Footer links">${links.map((l) => `<a href="${l.href}" style="color:#9b2242;margin-right:14px;">${escapeHtml(l.label)}</a>`).join('')}</nav>
    </footer>
  `.trim();
}

export function renderSsrHtmlDocument(templateHtml, route) {
  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  const jsonLd = buildJsonLd(route);
  const locked = isLaunchLocked() && route.kind === 'home';
  const ssrBody = locked ? buildLaunchSsrHtml() : buildSsrFallbackHtml(route);
  const pageTitle = locked ? LAUNCH_PAGE_TITLE : route.title;

  return String(templateHtml)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(pageTitle)}</title>`)
    .replace(
      /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />'
    )
    .replace(
      /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
      () => `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta property="og:title" content="${escapeHtml(route.title)}" />`
    )
    .replace(
      /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta property="og:description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
    )
    .replace(
      /<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']\s*\/?>/i,
      () => `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<script\s+type=["']application\/ld\+json["']\s+id=["']cs-jsonld["']>[\s\S]*?<\/script>/i,
      () => `<script type="application/ld+json" id="cs-jsonld">${jsonLd}</script>`
    )
    .replace(
      /<div\s+id=["']app["']>(?:<!--CS_SSR_APP_START-->[\s\S]*?<!--CS_SSR_APP_END-->)?<\/div>/i,
      () => `<div id="app"><!--CS_SSR_APP_START-->${ssrBody}<!--CS_SSR_APP_END--></div>`
    );
}

export function buildNotFoundHtml(pathname = '') {
  const safePath = escapeHtml(pathname || '/');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, follow" />
    <title>404 — Page Not Found | Celebration Studio</title>
    <meta name="description" content="The requested page could not be found on Celebration Studio." />
    <link rel="icon" type="image/png" href="/images/brand/logo-square.png" />
    <style>
      body{margin:0;background:#f4efe6;color:#1c1917;font-family:"Host Grotesk",system-ui,-apple-system,sans-serif;line-height:1.6}
      .wrap{max-width:720px;margin:0 auto;padding:72px 24px}
      .crumb{font-size:13px;color:#57524c;margin-bottom:20px}
      .crumb a{color:#9b2242;text-decoration:none}
      h1{font-size:clamp(32px,5vw,52px);line-height:1.08;letter-spacing:-0.02em;margin:0 0 14px;font-weight:600}
      p{color:#57524c;margin:0 0 28px;font-size:18px}
      .btn{display:inline-flex;align-items:center;height:44px;padding:0 22px;border-radius:999px;background:#9b2242;color:#fff;text-decoration:none;font-weight:500}
      .links{display:flex;flex-wrap:wrap;gap:14px;margin-top:36px;padding-top:20px;border-top:1px solid rgba(28,25,23,.12);font-size:14px}
      .links a{color:#1c1917}
    </style>
  </head>
  <body>
    <main class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <span>404</span></nav>
      <h1>Page not found</h1>
      <p>No celebration page exists at <code>${safePath}</code>. Pick a theme or browse our main pages below.</p>
      <a class="btn" href="/">Go to Celebration Studio</a>
      <nav class="links" aria-label="Site links">
        <a href="/happy-birthday-website">Happy Birthday Websites</a>
        <a href="/wishing-website">Wishing Websites</a>
        <a href="/birthday-website-for-girlfriend">Partner Gifts</a>
        <a href="/3d-birthday-website">3D Birthday Worlds</a>
        <a href="/plus">Studio Plus</a>
        <a href="/contact">Contact</a>
      </nav>
    </main>
  </body>
</html>`;
}
