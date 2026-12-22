import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Utensils,
  Coffee,
  Landmark,
  ShoppingBag,
  Hotel,
  Wrench,
  Calendar,
  BookOpen,
  MapPin,
  Navigation,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Compass,
  Globe,
  AlertCircle,
  Search,
} from 'lucide-react';
import heroIndiaImg from '../assets/images/spotpicx_hero_india_1797965490038.jpg';
import cafeSpaceImg from '../assets/images/spotpicx_cafe_space_1797965490172.jpg';
import localDiningImg from '../assets/images/spotpicx_local_dining_1797965490337.jpg';
import heritageDelhiImg from '../assets/images/spotpicx_heritage_delhi_1797965490594.jpg';
import weekendHillsImg from '../assets/images/spotpicx_weekend_hills_1797965491363.jpg';
import { Container } from '../components/ui/Container';
import { BusinessCard } from '../components/discovery/BusinessCard';
import { SearchAutocomplete } from '../components/search/SearchAutocomplete';
import { BusinessCardSkeleton } from '../components/ui/Skeletons';
import { SEOHead } from '../components/seo/SEOHead';
import { PopularSearchesSection } from '../components/discovery/PopularSearchesSection';
import { useBusinesses } from '../hooks/useDiscovery';
import { useFilterStore } from '../store/useFilterStore';
import { SUPPORTED_CITIES } from '../constants/locations';
import { ROUTES } from '../constants/routes';
import { Business } from '../types';
import {
  trackCategorySelected,
  trackLocationSelected,
  trackSearchPerformed,
} from '../utils/analytics';

type DiscoveryTab = 'trending' | 'best_rated' | 'budget' | 'near_me' | 'student' | 'weekend';

const CATEGORIES = [
  {
    name: 'Restaurants & Dining',
    slug: 'food-and-cafes',
    query: 'restaurant',
    icon: Utensils,
    description: 'Neighborhood kitchens, regional cuisines, and family dining.',
  },
  {
    name: 'Cafes & Workspaces',
    slug: 'food-and-cafes',
    query: 'cafe',
    icon: Coffee,
    description: 'Quiet coffee bars, bakeries, and Wi-Fi-friendly study spots.',
  },
  {
    name: 'Heritage & Landmarks',
    slug: 'heritage-and-places',
    query: 'heritage',
    icon: Landmark,
    description: 'Monuments, stepwells, museums, and architectural walks.',
  },
  {
    name: 'Shopping & Markets',
    slug: 'shopping-and-retail',
    query: 'shopping',
    icon: ShoppingBag,
    description: 'Local bazaars, craft markets, bookstores, and everyday retail.',
  },
  {
    name: 'Stays & PGs',
    slug: 'hotels-and-pgs',
    query: 'pg',
    icon: Hotel,
    description: 'Student accommodations, guest houses, and short stays.',
  },
  {
    name: 'Repairs & Services',
    slug: 'repair-and-services',
    query: 'repair',
    icon: Wrench,
    description: 'Electronics care, practical workshops, and local service hubs.',
  },
  {
    name: 'Events & Experiences',
    slug: 'events-and-meetups',
    query: 'events',
    icon: Calendar,
    description: 'Talks, weekend markets, cultural listings, and meetups.',
  },
  {
    name: 'Books & Knowledge',
    slug: 'books',
    to: '/books',
    icon: BookOpen,
    description: 'Curated reading paths, author directories, and study guides.',
  },
];

const FEATURED_LOCALITIES = [
  {
    name: 'Connaught Place',
    area: 'Central Delhi',
    tagline: 'Colonnaded circles, independent bookstores, and dining.',
    image: heroIndiaImg,
  },
  {
    name: 'Hauz Khas & Saket',
    area: 'South Delhi',
    tagline: 'Lakeside ruins, specialty cafes, and cultural spaces.',
    image: cafeSpaceImg,
  },
  {
    name: 'Chandni Chowk',
    area: 'Old Delhi',
    tagline: 'Historic lanes, traditional eateries, and wholesale bazaars.',
    image: localDiningImg,
  },
  {
    name: 'Nizamuddin & Mehrauli',
    area: 'Heritage Corridor',
    tagline: 'Charbagh monuments, walking trails, and Mughal architecture.',
    image: heritageDelhiImg,
  },
];

const SPECIALIZED_HUBS = [
  {
    eyebrow: 'Reference Hub',
    title: 'BRICS 2026 India',
    description:
      'Structured overview of BRICS history, member countries, summit timeline, and India’s 2026 presidency backed by primary sources.',
    to: '/brics',
    icon: Globe,
  },
  {
    eyebrow: 'Travel & Routes',
    title: 'Weekend Getaways from Delhi',
    description:
      'Road trips, hill towns, heritage forts, and expressway circuits within 100–500 km.',
    to: '/delhi/weekend-getaways',
    icon: Compass,
  },
  {
    eyebrow: 'Architecture & History',
    title: 'Delhi Heritage & Walks',
    description:
      'Explore Mughal monuments, Sultanate ruins, stepwells, museums, and self-guided walking itineraries.',
    to: '/delhi/heritage',
    icon: Landmark,
  },
  {
    eyebrow: 'Curated Rankings',
    title: 'Top 10 Guides',
    description:
      'Editorial roundups organized by neighborhood, purpose, and budget for quick everyday decisions.',
    to: '/guides',
    icon: Search,
  },
  {
    eyebrow: 'India Directory',
    title: 'Spiritual India',
    description:
      'State-by-state pilgrimage sites, traditions, and visitor guidance across India.',
    to: '/india/spiritual',
    icon: MapPin,
  },
  {
    eyebrow: 'Reading & Learning',
    title: 'Books & Authors Hub',
    description:
      'Discover notable Indian and global books, reading paths, and structured collections.',
    to: '/books',
    icon: BookOpen,
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { city, setCity } = useFilterStore();
  const currentCity = SUPPORTED_CITIES.find((c) => c.id === city) || SUPPORTED_CITIES[0];

  const [activeTab, setActiveTab] = useState<DiscoveryTab>('trending');
  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle');

  const {
    data: spotsData,
    isLoading: spotsLoading,
    isError: spotsError,
  } = useBusinesses({
    limit: 24,
    city: activeTab === 'near_me' && userGps ? undefined : currentCity.name,
    lat: activeTab === 'near_me' && userGps ? userGps.lat : undefined,
    lng: activeTab === 'near_me' && userGps ? userGps.lng : undefined,
    radiusKm: activeTab === 'near_me' && userGps ? 12 : undefined,
    sort: activeTab === 'near_me' && userGps ? 'distance' : activeTab === 'best_rated' ? 'rating' : undefined,
  });

  const allSpots: Business[] = spotsData?.data || [];

  const getFilteredSpots = (): Business[] => {
    if (allSpots.length === 0) return [];
    switch (activeTab) {
      case 'best_rated':
        return [...allSpots]
          .filter((s) => (s.reviewCount || 0) > 0)
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
      case 'budget':
        return allSpots.filter((s) => s.priceRange === 'BUDGET').slice(0, 6);
      case 'student':
        return allSpots
          .filter((s) =>
            (s.tags || []).some((t) => ['student', 'study', 'pg', 'budget', 'campus'].includes(t.toLowerCase()))
          )
          .slice(0, 6);
      case 'weekend':
        return allSpots
          .filter((s) =>
            (s.tags || []).some((t) => ['heritage', 'monument', 'park', 'weekend', 'getaway'].includes(t.toLowerCase()))
          )
          .slice(0, 6);
      case 'near_me':
        if (!userGps) return [];
        return allSpots.slice(0, 6);
      case 'trending':
      default:
        return allSpots.slice(0, 6);
    }
  };

  const visibleSpots = getFilteredSpots();

  const handleRequestLocation = () => {
    setActiveTab('near_me');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus('granted');
        trackLocationSelected('browser-geolocation', 'gps');
      },
      () => {
        // Never fabricate fallback GPS coordinates when permission is denied
        setGpsStatus('denied');
      },
      { timeout: 8000 }
    );
  };

  const handleSearch = (query: string) => {
    trackSearchPerformed(query, { city: currentCity.name });
    navigate(`/search?q=${encodeURIComponent(query)}&city=${encodeURIComponent(currentCity.name)}`);
  };

  const discoveryTabs: Array<{ id: DiscoveryTab; label: string }> = [
    { id: 'trending', label: 'Featured' },
    { id: 'best_rated', label: 'Highest Rated' },
    { id: 'budget', label: 'Budget-Friendly' },
    { id: 'near_me', label: 'Near You' },
    { id: 'student', label: 'Student Picks' },
    { id: 'weekend', label: 'Weekend Ideas' },
  ];

  return (
    <div className="bg-slate-50 pb-20">
      <SEOHead
        title="SpotPicx — Discover Better Places & Local Guides"
        description="Find reliable places, local services, neighborhoods, travel guides, books, and editorial reference hubs across India and beyond."
        canonicalUrl="/"
      />

      {/* 1. Editorial Hero */}
      <section className="bg-white border-b border-slate-200">
        <Container size="xl" className="py-10 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
                Real-World Discovery · India &amp; Beyond
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-slate-900 tracking-tight leading-[1.08]">
                Discover better places.
                <br />
                Find useful services.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Explore local spots, trusted guides, neighborhoods, and curated knowledge hubs—without clutter, fake ratings, or guesswork.
              </p>

              {/* Search + City Bar */}
              <div className="space-y-3 pt-2 max-w-2xl">
                <SearchAutocomplete
                  placeholder={`Search cafes, repair shops, markets, or guides in ${currentCity.name}...`}
                  onSearch={handleSearch}
                />

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <label htmlFor="hero-city-select" className="font-medium text-slate-500">
                      City:
                    </label>
                    <select
                      id="hero-city-select"
                      value={city}
                      onChange={(e) => {
                        const selected = SUPPORTED_CITIES.find((c) => c.id === e.target.value);
                        setCity(e.target.value);
                        if (selected) trackLocationSelected(selected.name, 'city');
                      }}
                      className="font-semibold text-slate-900 bg-transparent border-b border-slate-300 focus:border-indigo-800 focus:outline-none py-0.5 cursor-pointer"
                    >
                      {SUPPORTED_CITIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestLocation}
                    className="inline-flex items-center gap-1.5 font-semibold text-indigo-800 hover:text-indigo-900 cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>{gpsStatus === 'loading' ? 'Requesting location...' : 'Use my location'}</span>
                  </button>

                  {gpsStatus === 'denied' && (
                    <span className="text-amber-800">
                      Location permission declined. Browse manually by city or locality.
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <PopularSearchesSection variant="compact" />
              </div>
            </div>

            {/* Hero Editorial Photograph */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3] lg:aspect-[5/4]">
                <img
                  src={heroIndiaImg}
                  alt="Sunlit tree-lined boulevard with outdoor cafes and sandstone colonnades in central New Delhi"
                  className="w-full h-full object-cover"
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Browse by Category */}
      <section className="py-14 md:py-20">
        <Container size="xl" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Browse by category
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Start with everyday places, essential services, or curated knowledge.
              </p>
            </div>
            <Link
              to={ROUTES.CATEGORIES}
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-800 hover:text-indigo-900 whitespace-nowrap"
            >
              <span>All categories</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const href = cat.to || `/search?category=${encodeURIComponent(cat.slug)}&q=${encodeURIComponent(cat.query || '')}&city=${encodeURIComponent(currentCity.name)}`;
              return (
                <Link
                  key={cat.name}
                  to={href}
                  onClick={() => trackCategorySelected(cat.slug, 'home_grid')}
                  className="group bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-3">
                    <Icon className="h-5 w-5 text-indigo-800" />
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-800 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-indigo-800">
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Live Listings Directory */}
      <section className="bg-white border-y border-slate-200 py-14 md:py-20">
        <Container size="xl" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Listings in {currentCity.name}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Verified status, ratings, and hours are shown only when real data is available.
              </p>
            </div>
            <Link
              to={`/search?city=${encodeURIComponent(currentCity.name)}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-900 whitespace-nowrap"
            >
              <span>Open map &amp; full search</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Segmented Filter Tabs */}
          <div role="tablist" aria-label="Listing filters" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-200">
            {discoveryTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (tab.id === 'near_me' && !userGps) {
                      handleRequestLocation();
                    } else {
                      setActiveTab(tab.id);
                    }
                  }}
                  className={`px-3.5 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-indigo-900 text-indigo-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* States: Loading / Error / Near-Me Permission / Empty / Results */}
          {spotsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <BusinessCardSkeleton key={i} />
              ))}
            </div>
          ) : spotsError ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center space-y-3">
              <AlertCircle className="h-6 w-6 text-slate-500 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900">
                Live listings could not be loaded right now
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                The listings service is temporarily unavailable. You can still browse editorial guides, heritage hubs, and reference sections below.
              </p>
            </div>
          ) : activeTab === 'near_me' && !userGps ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-4">
              <Navigation className="h-6 w-6 text-indigo-800 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-slate-900">
                  Enable location to see nearby places
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  SpotPicx never assumes your location without permission. Allow browser access or select a neighborhood manually.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="px-4 py-2 rounded-lg bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Allow location access
                </button>
                <Link
                  to={ROUTES.LOCATIONS}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  Choose locality
                </Link>
              </div>
            </div>
          ) : visibleSpots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                No listings matched this view yet
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Try switching tabs or exploring all categories across {currentCity.name}.
              </p>
              <Link
                to={ROUTES.EXPLORE}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-900"
              >
                <span>Browse full directory</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleSpots.map((spot) => (
                <BusinessCard key={spot._id || spot.slug} business={spot} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 4. Explore Neighborhoods */}
      <section className="py-14 md:py-20">
        <Container size="xl" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Explore by neighborhood
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Well-known districts across Delhi with distinct dining, culture, and markets.
              </p>
            </div>
            <Link
              to={ROUTES.LOCATIONS}
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-800 hover:text-indigo-900 whitespace-nowrap"
            >
              <span>All localities</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED_LOCALITIES.map((loc) => (
              <Link
                key={loc.name}
                to={`/search?locality=${encodeURIComponent(loc.name)}`}
                onClick={() => trackLocationSelected(loc.name, 'locality')}
                className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 overflow-hidden transition-colors flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={loc.image}
                    alt={`${loc.name}, ${loc.area}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    {loc.area}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-800 transition-colors">
                    {loc.name}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {loc.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. Editorial & Knowledge Hubs */}
      <section className="bg-white border-y border-slate-200 py-14 md:py-20">
        <Container size="xl" className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
                Editorial &amp; Reference Hubs
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                More than a local directory
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                SpotPicx pairs practical city discovery with structured guides, travel itineraries, curated books, and source-cited reference hubs.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={weekendHillsImg}
                  alt="Misty northern Himalayan foothills trail at sunrise"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SPECIALIZED_HUBS.map((hub) => {
              const Icon = hub.icon;
              return (
                <Link
                  key={hub.to}
                  to={hub.to}
                  className="group p-6 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-slate-500">
                        {hub.eyebrow}
                      </span>
                      <Icon className="h-4 w-4 text-indigo-800" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-800 transition-colors">
                      {hub.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {hub.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800">
                    <span>Open hub</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 6. Trust Standards & Business Owner Onboarding */}
      <section className="pt-14 md:pt-20">
        <Container size="xl">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
                <ShieldCheck className="h-4 w-4" />
                <span>Our Trust Standard</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Built around honest data and clear verification
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Listings clearly show whether they are verified, owner-submitted, community-contributed, or unclaimed. Missing ratings and unconfirmed opening hours are never filled in with fabricated values.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={ROUTES.LISTING_GUIDELINES}
                  className="text-sm font-semibold text-indigo-800 hover:text-indigo-900 inline-flex items-center gap-1"
                >
                  <span>Read listing guidelines</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={ROUTES.ABOUT}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  About SpotPicx
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Run a local business?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Claim your listing to keep contact details, hours, photos, and customer responses accurate.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={ROUTES.PRICING}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-semibold transition-colors"
                >
                  View business options
                </Link>
                <Link
                  to={ROUTES.CONTACT}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors"
                >
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};
