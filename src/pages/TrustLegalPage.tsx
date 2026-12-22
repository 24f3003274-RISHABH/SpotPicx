import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Mail, ArrowRight } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { SEOHead } from '../components/seo/SEOHead';
import { ROUTES } from '../constants/routes';

export type TrustPageKey =
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'community-guidelines'
  | 'listing-guidelines'
  | 'review-policy';

interface SectionContent {
  heading: string;
  body: string[];
  bullets?: string[];
}

interface TrustPageConfig {
  title: string;
  eyebrow: string;
  description: string;
  canonicalPath: string;
  lastUpdated: string;
  legalReviewNote?: boolean;
  sections: SectionContent[];
}

const TRUST_PAGES: Record<TrustPageKey, TrustPageConfig> = {
  about: {
    title: 'About SpotPicx',
    eyebrow: 'Company & Mission',
    description:
      'SpotPicx is a real-world discovery platform helping people find reliable places, local services, guides, and structured knowledge across India and beyond.',
    canonicalPath: ROUTES.ABOUT,
    lastUpdated: 'December 2026',
    sections: [
      {
        heading: 'Our mission',
        body: [
          'Finding a dependable café to work from, a transparent repair shop, a neighborhood worth exploring, or well-researched travel and reference material should not require sifting through noisy ads or unverified lists.',
          'SpotPicx organizes places, local services, editorial guides, and curated knowledge hubs into one calm, searchable discovery experience built first for India and architected to scale globally.',
        ],
      },
      {
        heading: 'How we approach accuracy and trust',
        body: [
          'We distinguish clearly between unclaimed directory entries, owner-submitted updates, community contributions, and verified listings.',
        ],
        bullets: [
          'We never invent star ratings, review counts, or live opening hours when verified data is missing.',
          'Distance calculations only run after you explicitly grant location permission in your browser.',
          'Any sponsored placement must be visibly labeled as sponsored and separated from editorial rankings.',
          'Knowledge hubs such as BRICS 2026 cite primary government and institutional sources.',
        ],
      },
      {
        heading: 'Built for everyday explorers and local businesses',
        body: [
          'Whether you are a student discovering budget spots, a traveler planning a weekend drive, or an independent business owner claiming your page, SpotPicx is built around clarity, mobile speed, and honest utility.',
        ],
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    eyebrow: 'Support & Feedback',
    description:
      'Reach the SpotPicx team for listing corrections, business ownership verification, editorial feedback, privacy requests, or general support.',
    canonicalPath: ROUTES.CONTACT,
    lastUpdated: 'December 2026',
    sections: [
      {
        heading: 'How to reach SpotPicx',
        body: [
          'Use the channels below to report inaccurate information, ask about business verification, or share feedback about the platform.',
        ],
        bullets: [
          'General support & feedback: support@spotpicx.me',
          'Business listings & claims: business@spotpicx.me',
          'Editorial corrections & source updates: editorial@spotpicx.me',
          'Privacy & data requests: privacy@spotpicx.me',
        ],
      },
      {
        heading: 'Reporting an issue with a listing',
        body: [
          'If a business has closed, changed its hours, or shows outdated details, open the listing page and use the Report Issue action so our moderation queue receives the exact record.',
        ],
      },
      {
        heading: 'For business owners',
        body: [
          'Business owners can sign in to submit an ownership claim, update contact details, manage photos, and respond to customer reviews directly through the Business Dashboard.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Legal & Data Protection',
    description:
      'Learn how SpotPicx collects, uses, stores, and protects personal information, including location permissions and analytics.',
    canonicalPath: ROUTES.PRIVACY,
    lastUpdated: 'December 2026',
    legalReviewNote: true,
    sections: [
      {
        heading: 'Information we collect',
        body: [
          'We collect only the information needed to operate SpotPicx safely and provide discovery features you choose to use.',
        ],
        bullets: [
          'Account details you provide during registration (such as name, email, and authentication credentials hashed server-side).',
          'Optional content you submit, including reviews, saved spots, collections, enquiries, and business claim documents.',
          'Approximate or precise coordinates only if you explicitly enable browser geolocation for nearby discovery.',
          'Pseudonymous usage analytics via Google Analytics 4 (page views and non-PII discovery events) to improve performance and search relevance.',
        ],
      },
      {
        heading: 'How we protect your data',
        body: [
          'Private credentials and API secrets are stored exclusively on the backend server. Passwords are hashed using industry-standard cryptography, and session tokens are issued via secure mechanisms.',
          'We do not send personal names, email addresses, or phone numbers in analytics event payloads.',
        ],
      },
      {
        heading: 'Your choices and India DPDP Act alignment',
        body: [
          'In line with India’s Digital Personal Data Protection (DPDP) framework and standard privacy principles, you may request access to, correction of, or deletion of your account data by contacting privacy@spotpicx.me.',
          'You may revoke browser location access at any time through your browser or device settings.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Legal',
    description:
      'Terms governing access to and use of SpotPicx, user accounts, business claims, community submissions, and editorial content.',
    canonicalPath: ROUTES.TERMS,
    lastUpdated: 'December 2026',
    legalReviewNote: true,
    sections: [
      {
        heading: 'Using SpotPicx',
        body: [
          'By accessing spotpicx.me or any related SpotPicx service, you agree to use the platform lawfully, respect other users, and refrain from automated scraping, spam, or attempts to disrupt service availability.',
        ],
      },
      {
        heading: 'Accuracy of listings and third-party information',
        body: [
          'While SpotPicx strives to maintain accurate, up-to-date listings and editorial references, venue hours, pricing, availability, and local regulations can change without notice. Please confirm critical details directly with the business or official source before visiting.',
        ],
      },
      {
        heading: 'User-submitted content & business claims',
        body: [
          'You remain responsible for the truthfulness and legality of any review, photo, enquiry, or claim submission you provide. SpotPicx reserves the right to moderate, edit for formatting, or remove content that violates our Community Guidelines or Review Policy.',
        ],
      },
      {
        heading: 'Intellectual property',
        body: [
          'Original editorial guides, interface design, and platform software belong to SpotPicx. Third-party trademarks, venue names, and referenced public documents remain the property of their respective owners.',
        ],
      },
    ],
  },
  'community-guidelines': {
    title: 'Community Guidelines',
    eyebrow: 'Trust & Safety',
    description:
      'Standards for respectful, truthful, and genuinely helpful participation across SpotPicx reviews, collections, and reports.',
    canonicalPath: ROUTES.COMMUNITY_GUIDELINES,
    lastUpdated: 'December 2026',
    sections: [
      {
        heading: 'Keep contributions genuine and helpful',
        body: [
          'SpotPicx exists to help real people make better decisions. Share first-hand context—such as atmosphere, accessibility, pricing expectations, and practical tips—rather than vague praise or attacks.',
        ],
      },
      {
        heading: 'What is not allowed',
        body: ['The following content may be removed and can result in account suspension:'],
        bullets: [
          'Harassment, hate speech, threats, or personal attacks against staff, owners, or other reviewers.',
          'Personal contact information (doxxing), private photos taken without consent, or defamatory claims.',
          'Paid, incentivized, or self-promotional reviews posted without disclosure.',
          'Spam, repeated copy-pasted text, or misleading links.',
        ],
      },
      {
        heading: 'Reporting violations',
        body: [
          'If you encounter abusive or inaccurate content, flag it directly from the listing or contact support@spotpicx.me so our moderation team can review it.',
        ],
      },
    ],
  },
  'listing-guidelines': {
    title: 'Business Listing Guidelines',
    eyebrow: 'Verification & Quality',
    description:
      'How SpotPicx verifies local business listings, labels data sources, and handles ownership claims and edits.',
    canonicalPath: ROUTES.LISTING_GUIDELINES,
    lastUpdated: 'December 2026',
    sections: [
      {
        heading: 'Listing status definitions',
        body: [
          'Every listing on SpotPicx reflects its true verification state so users know how reliable the information is:',
        ],
        bullets: [
          'Verified — Ownership or factual accuracy has been checked by the SpotPicx team.',
          'Owner-submitted — Added or updated by an authenticated business owner account, pending or after verification.',
          'Community-submitted — Contributed by a platform user or editorial researcher.',
          'Unclaimed — Public directory entry awaiting owner verification.',
          'Needs Update — Flagged for outdated hours, phone number, or address.',
        ],
      },
      {
        heading: 'Requirements for approval',
        body: [
          'Submitted businesses must represent real, active establishments with accurate names, street addresses, categories, and honest descriptions. Keyword-stuffed names and duplicate listings are rejected.',
        ],
      },
      {
        heading: 'Sponsored visibility',
        body: [
          'Commercial promotions or featured placements are strictly labeled as Sponsored and do not alter a business’s verification status or genuine community rating.',
        ],
      },
    ],
  },
  'review-policy': {
    title: 'Content & Review Policy',
    eyebrow: 'Editorial Integrity',
    description:
      'How SpotPicx moderates reviews, protects editorial independence, handles conflicts of interest, and treats missing ratings honestly.',
    canonicalPath: ROUTES.REVIEW_POLICY,
    lastUpdated: 'December 2026',
    sections: [
      {
        heading: 'No fabricated ratings or reviews',
        body: [
          'If a business has zero submitted reviews, SpotPicx displays “No ratings yet” instead of filling in placeholder scores. Ratings reflect real authenticated submissions only.',
        ],
      },
      {
        heading: 'Conflicts of interest',
        body: [
          'Business owners, employees, relatives, and direct competitors may not post biased reviews to artificially raise or lower a score. Owners may respond publicly to customer reviews through the Business Dashboard.',
        ],
      },
      {
        heading: 'Editorial guides & research hubs',
        body: [
          'Editorial lists, local guides, and reference hubs (such as our BRICS 2026 India hub) prioritize primary official sources, cite references clearly, and separate factual summaries from subjective opinion.',
        ],
      },
    ],
  },
};

const ALL_TRUST_LINKS: Array<{ key: TrustPageKey; label: string; to: string }> = [
  { key: 'about', label: 'About Us', to: ROUTES.ABOUT },
  { key: 'contact', label: 'Contact Us', to: ROUTES.CONTACT },
  { key: 'listing-guidelines', label: 'Listing Guidelines', to: ROUTES.LISTING_GUIDELINES },
  { key: 'review-policy', label: 'Review Policy', to: ROUTES.REVIEW_POLICY },
  { key: 'community-guidelines', label: 'Community Guidelines', to: ROUTES.COMMUNITY_GUIDELINES },
  { key: 'privacy', label: 'Privacy Policy', to: ROUTES.PRIVACY },
  { key: 'terms', label: 'Terms & Conditions', to: ROUTES.TERMS },
];

export const TrustLegalPage: React.FC<{ page: TrustPageKey }> = ({ page }) => {
  const config = TRUST_PAGES[page];

  return (
    <div className="py-10 md:py-16 bg-slate-50 min-h-[70vh]">
      <SEOHead
        title={`${config.title} — SpotPicx`}
        description={config.description}
        canonicalUrl={config.canonicalPath}
      />

      <Container size="xl">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 mb-8">
          <Link to={ROUTES.HOME} className="hover:text-indigo-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-slate-900 font-medium">{config.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 order-2 lg:order-1">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sticky top-24">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Trust &amp; Policies
              </div>
              <ul className="space-y-1">
                {ALL_TRUST_LINKS.map((item) => {
                  const isActive = item.key === page;
                  return (
                    <li key={item.key}>
                      <Link
                        to={item.to}
                        className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-800 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Main Content */}
          <article className="lg:col-span-9 order-1 lg:order-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 md:p-12 space-y-8">
            <header className="border-b border-slate-200 pb-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                {config.eyebrow}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                {config.title}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                {config.description}
              </p>
              <div className="text-xs text-slate-500 pt-1">
                Last updated: {config.lastUpdated}
              </div>
            </header>

            {config.legalReviewNote && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  This draft policy summarizes SpotPicx’s platform practices and should be reviewed by qualified legal counsel before formal public launch or commercial scaling.
                </p>
              </div>
            )}

            <div className="space-y-8">
              {config.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="text-xl font-semibold text-slate-900">{section.heading}</h2>
                  {section.body.map((paragraph, idx) => (
                    <p key={idx} className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-2 pt-1 pl-5 list-disc text-sm sm:text-base text-slate-600">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {page === 'contact' && (
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Mail className="h-4 w-4 text-indigo-700" />
                  <span>Direct email: support@spotpicx.me</span>
                </div>
                <Link
                  to={ROUTES.EXPLORE}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                >
                  <span>Back to Discovery</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </article>
        </div>
      </Container>
    </div>
  );
};
