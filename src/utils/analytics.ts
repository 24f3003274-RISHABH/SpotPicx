/**
 * Google Analytics 4 (GA4) Integration Utility for SpotPicx SPA
 * 
 * Provides unified, duplicate-safe pageview and event tracking using Google gtag.js.
 */

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Default production GA4 Measurement ID for SpotPicx
export const DEFAULT_GA_MEASUREMENT_ID = 'G-XE6TKDXPNN';

export const GA_MEASUREMENT_ID: string =
  (import.meta as any).env?.VITE_GA_MEASUREMENT_ID || DEFAULT_GA_MEASUREMENT_ID;

let isInitialized = false;

/**
 * Initializes Google Analytics 4 script and global gtag function once.
 * Note: 'send_page_view: false' is explicitly configured so GA4 does NOT
 * send an automatic page_view before our SPA router can coordinate it,
 * preventing duplicate pageview events on initial load.
 */
export function initGA(measurementId: string = GA_MEASUREMENT_ID): void {
  if (typeof window === 'undefined') return;

  // Prevent multiple script insertions
  if (isInitialized || document.getElementById('ga4-gtag-script')) {
    return;
  }

  if (!measurementId || !measurementId.trim()) {
    if ((import.meta as any).env?.DEV) {
      console.warn('[GA4] No Measurement ID provided; skipping Google Analytics initialization.');
    }
    return;
  }

  // 1. Initialize dataLayer and gtag stub
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  window.gtag('js', new Date());

  // 2. Configure GA4 with automatic pageview disabled for SPA coordination
  window.gtag('config', measurementId, {
    send_page_view: false,
    transport_type: 'beacon',
  });

  // 3. Inject the Google Tag script element asynchronously
  const script = document.createElement('script');
  script.id = 'ga4-gtag-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  isInitialized = true;
}

/**
 * Tracks a Single Page Application (SPA) route change as a GA4 'page_view' event.
 * Coordinates with React Router and document.title to send clean, deduplicated metrics.
 */
export function trackPageView(path?: string, title?: string): void {
  if (typeof window === 'undefined') return;

  // If gtag hasn't been initialized yet, initialize it
  if (!isInitialized) {
    initGA();
  }

  if (typeof window.gtag !== 'function') return;

  const currentPath = path || `${window.location.pathname}${window.location.search}`;
  const currentTitle = title || document.title || 'SpotPicx';
  const fullLocation = window.location.href;

  window.gtag('event', 'page_view', {
    page_title: currentTitle,
    page_location: fullLocation,
    page_path: currentPath,
  });
}

/**
 * Custom event tracking helper for user interactions
 */
export function trackEvent(
  eventName: string,
  eventParams?: Record<string, any>
): void {
  if (typeof window === 'undefined') return;

  if (!isInitialized) {
    initGA();
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, eventParams);
  }
}

/**
 * Typed, PII-free GA4 product analytics helpers for SpotPicx discovery funnel.
 */
export const trackSearchPerformed = (query: string, filters?: { category?: string; city?: string; locality?: string }): void => {
  trackEvent('search_performed', {
    search_term: query.slice(0, 100),
    category: filters?.category || undefined,
    city: filters?.city || undefined,
    locality: filters?.locality || undefined,
  });
};

export const trackSearchResultClicked = (params: {
  businessId: string;
  businessSlug?: string;
  position?: number;
  query?: string;
}): void => {
  trackEvent('search_result_clicked', {
    business_id: params.businessId,
    business_slug: params.businessSlug,
    result_position: params.position,
    search_term: params.query ? params.query.slice(0, 100) : undefined,
  });
};

export const trackCategorySelected = (categorySlug: string, source?: string): void => {
  trackEvent('category_selected', {
    category_slug: categorySlug,
    source: source || 'ui',
  });
};

export const trackLocationSelected = (locationName: string, type: 'city' | 'locality' | 'gps' = 'locality'): void => {
  trackEvent('location_selected', {
    location_name: locationName.slice(0, 80),
    selection_type: type,
  });
};

export const trackBusinessViewed = (params: { businessId: string; category?: string; city?: string; locality?: string }): void => {
  trackEvent('business_viewed', {
    business_id: params.businessId,
    category: params.category,
    city: params.city,
    locality: params.locality,
  });
};

export const trackBusinessContactClicked = (businessId: string, channel: 'phone' | 'email' | 'website' | 'enquiry'): void => {
  trackEvent('business_contact_clicked', {
    business_id: businessId,
    contact_channel: channel,
  });
};

export const trackDirectionsClicked = (businessId: string, provider?: string): void => {
  trackEvent('directions_clicked', {
    business_id: businessId,
    map_provider: provider || 'default',
  });
};

export const trackFavouriteAdded = (businessId: string, added: boolean): void => {
  trackEvent('favourite_added', {
    business_id: businessId,
    action: added ? 'save' : 'unsave',
  });
};

export const trackArticleViewed = (slug: string, category?: string): void => {
  trackEvent('article_viewed', {
    article_slug: slug,
    category: category || undefined,
  });
};

export const trackEnquirySubmitted = (businessId: string): void => {
  trackEvent('enquiry_submitted', {
    business_id: businessId,
  });
};

export const trackBusinessClaimStarted = (businessId: string): void => {
  trackEvent('business_claim_started', {
    business_id: businessId,
  });
};

