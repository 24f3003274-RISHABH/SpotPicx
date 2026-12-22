import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { HomePage } from '../pages/HomePage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { ROUTES } from '../constants/routes';

// Lightweight fallback shown while lazy-loaded route chunks download
const RouteFallback: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center px-4 py-16">
    <div className="flex flex-col items-center gap-3 text-slate-500">
      <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-indigo-800 animate-spin" />
      <span className="text-xs font-medium">Loading page...</span>
    </div>
  </div>
);

// Helper to lazy-load named exports cleanly
function lazyNamed<T extends Record<string, any>>(
  loader: () => Promise<T>,
  name: keyof T
) {
  return lazy(() => loader().then((m) => ({ default: m[name] as React.ComponentType<any> })));
}

// Primary discovery pages (lazy split to keep initial bundle lean on mobile)
const ExplorePage = lazyNamed(() => import('../pages/ExplorePage'), 'ExplorePage');
const CategoriesPage = lazyNamed(() => import('../pages/CategoriesPage'), 'CategoriesPage');
const CategoryDetailPage = lazyNamed(() => import('../pages/CategoryDetailPage'), 'CategoryDetailPage');
const LocationsPage = lazyNamed(() => import('../pages/LocationsPage'), 'LocationsPage');
const LocationDetailPage = lazyNamed(() => import('../pages/LocationDetailPage'), 'LocationDetailPage');
const LocationHubPage = lazyNamed(() => import('../pages/LocationHubPage'), 'LocationHubPage');
const SearchPage = lazyNamed(() => import('../pages/SearchPage'), 'SearchPage');
const BusinessDetailPage = lazyNamed(() => import('../pages/BusinessDetailPage'), 'BusinessDetailPage');
const LoginPage = lazyNamed(() => import('../pages/LoginPage'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('../pages/RegisterPage'), 'RegisterPage');
const ProfilePage = lazyNamed(() => import('../pages/ProfilePage'), 'ProfilePage');
const SavedSpotsPage = lazyNamed(() => import('../pages/SavedSpotsPage'), 'SavedSpotsPage');
const CollectionsPage = lazyNamed(() => import('../pages/CollectionsPage'), 'CollectionsPage');
const CollectionDetailPage = lazyNamed(() => import('../pages/CollectionDetailPage'), 'CollectionDetailPage');
const ArticlesPage = lazyNamed(() => import('../pages/ArticlesPage'), 'ArticlesPage');
const ArticleDetailPage = lazyNamed(() => import('../pages/ArticleDetailPage'), 'ArticleDetailPage');
const EventsPage = lazyNamed(() => import('../pages/EventsPage'), 'EventsPage');
const EventDetailPage = lazyNamed(() => import('../pages/EventDetailPage'), 'EventDetailPage');
const OffersPage = lazyNamed(() => import('../pages/OffersPage'), 'OffersPage');
const StudentHubPage = lazyNamed(() => import('../pages/StudentHubPage'), 'StudentHubPage');
const StudentOpportunitiesPage = lazyNamed(() => import('../pages/StudentOpportunitiesPage'), 'StudentOpportunitiesPage');
const HousingPage = lazyNamed(() => import('../pages/HousingPage'), 'HousingPage');
const JobsPage = lazyNamed(() => import('../pages/JobsPage'), 'JobsPage');
const SpecialDiscoveryPage = lazyNamed(() => import('../pages/SpecialDiscoveryPage'), 'SpecialDiscoveryPage');
const SeoPageTemplate = lazyNamed(() => import('../pages/SeoPageTemplate'), 'SeoPageTemplate');
const PricingPage = lazyNamed(() => import('../pages/PricingPage'), 'PricingPage');
const NotFoundPage = lazyNamed(() => import('../pages/NotFoundPage'), 'NotFoundPage');
const TrustLegalPage = lazyNamed(() => import('../pages/TrustLegalPage'), 'TrustLegalPage');

// India Expansion
const IndiaExpansionPage = lazyNamed(() => import('../pages/IndiaExpansionPage'), 'IndiaExpansionPage');
const StateOverviewPage = lazyNamed(() => import('../pages/StateOverviewPage'), 'StateOverviewPage');
const CityDiscoveryPage = lazyNamed(() => import('../pages/CityDiscoveryPage'), 'CityDiscoveryPage');

// Delhi Heritage Hub
const DelhiHeritageHubPage = lazyNamed(() => import('../pages/delhi/DelhiHeritageHubPage'), 'DelhiHeritageHubPage');
const DelhiHeritagePlaceDetailPage = lazyNamed(() => import('../pages/delhi/DelhiHeritagePlaceDetailPage'), 'DelhiHeritagePlaceDetailPage');
const DelhiHeritageGuideDetailPage = lazyNamed(() => import('../pages/delhi/DelhiHeritageGuideDetailPage'), 'DelhiHeritageGuideDetailPage');

// Spiritual India Hub
const SpiritualHubPage = lazyNamed(() => import('../pages/spiritual/SpiritualHubPage'), 'SpiritualHubPage');
const SpiritualStatePage = lazyNamed(() => import('../pages/spiritual/SpiritualStatePage'), 'SpiritualStatePage');
const SpiritualPlaceDetailPage = lazyNamed(() => import('../pages/spiritual/SpiritualPlaceDetailPage'), 'SpiritualPlaceDetailPage');
const SpiritualGuideDetailPage = lazyNamed(() => import('../pages/spiritual/SpiritualGuideDetailPage'), 'SpiritualGuideDetailPage');
const SpiritualTraditionPage = lazyNamed(() => import('../pages/spiritual/SpiritualTraditionPage'), 'SpiritualTraditionPage');

// Weekend Getaways Hub
const WeekendGetawaysHubPage = lazyNamed(() => import('../pages/getaways/WeekendGetawaysHubPage'), 'WeekendGetawaysHubPage');
const GetawayDetailPage = lazyNamed(() => import('../pages/getaways/GetawayDetailPage'), 'GetawayDetailPage');
const GetawayGuideDetailPage = lazyNamed(() => import('../pages/getaways/GetawayGuideDetailPage'), 'GetawayGuideDetailPage');

// Guides Content Engine
const GuidesIndexPage = lazyNamed(() => import('../pages/guides/GuidesIndexPage'), 'GuidesIndexPage');
const GuideDetailPage = lazyNamed(() => import('../pages/guides/GuideDetailPage'), 'GuideDetailPage');

// Books & Authors Hub
const BooksHubPage = lazyNamed(() => import('../pages/books/BooksHubPage'), 'BooksHubPage');
const BookDetailPage = lazyNamed(() => import('../pages/books/BookDetailPage'), 'BookDetailPage');
const BookCategoriesPage = lazyNamed(() => import('../pages/books/BookCategoriesPage'), 'BookCategoriesPage');
const BookCollectionsPage = lazyNamed(() => import('../pages/books/BookCollectionsPage'), 'BookCollectionsPage');
const BookCollectionDetailPage = lazyNamed(() => import('../pages/books/BookCollectionDetailPage'), 'BookCollectionDetailPage');
const AuthorListPage = lazyNamed(() => import('../pages/books/AuthorListPage'), 'AuthorListPage');
const AuthorDetailPage = lazyNamed(() => import('../pages/books/AuthorDetailPage'), 'AuthorDetailPage');
const ReadingPathsPage = lazyNamed(() => import('../pages/books/ReadingPathsPage'), 'ReadingPathsPage');
const ReadingPathDetailPage = lazyNamed(() => import('../pages/books/ReadingPathDetailPage'), 'ReadingPathDetailPage');

// BRICS 2026 India Knowledge Hub
const BricsHubPage = lazyNamed(() => import('../pages/brics/BricsHubPage'), 'BricsHubPage');
const BricsCountryPage = lazyNamed(() => import('../pages/brics/BricsCountryPage'), 'BricsCountryPage');

// Business Owner Dashboard (lazy-loaded — never downloaded by regular visitors)
const BusinessDashboardLayout = lazyNamed(() => import('../pages/business/BusinessDashboardLayout'), 'BusinessDashboardLayout');
const BusinessOverviewTab = lazyNamed(() => import('../pages/business/BusinessOverviewTab'), 'BusinessOverviewTab');
const BusinessListingsTab = lazyNamed(() => import('../pages/business/BusinessListingsTab'), 'BusinessListingsTab');
const BusinessListingEditor = lazyNamed(() => import('../pages/business/BusinessListingEditor'), 'BusinessListingEditor');
const BusinessLeadsTab = lazyNamed(() => import('../pages/business/BusinessLeadsTab'), 'BusinessLeadsTab');
const BusinessSubscriptionTab = lazyNamed(() => import('../pages/business/BusinessSubscriptionTab'), 'BusinessSubscriptionTab');
const BusinessReviewsTab = lazyNamed(() => import('../pages/business/BusinessReviewsTab'), 'BusinessReviewsTab');
const BusinessOffersTab = lazyNamed(() => import('../pages/business/BusinessOffersTab'), 'BusinessOffersTab');
const BusinessAnalyticsTab = lazyNamed(() => import('../pages/business/BusinessAnalyticsTab'), 'BusinessAnalyticsTab');

// Admin Control Center (lazy-loaded — isolated from public bundle)
const AdminDashboardLayout = lazyNamed(() => import('../pages/admin/AdminDashboardLayout'), 'AdminDashboardLayout');
const AdminOverviewTab = lazyNamed(() => import('../pages/admin/AdminOverviewTab'), 'AdminOverviewTab');
const AdminRevenueTab = lazyNamed(() => import('../pages/admin/AdminRevenueTab'), 'AdminRevenueTab');
const AdminAnalyticsTab = lazyNamed(() => import('../pages/admin/AdminAnalyticsTab'), 'AdminAnalyticsTab');
const AdminUsersTab = lazyNamed(() => import('../pages/admin/AdminUsersTab'), 'AdminUsersTab');
const AdminBusinessesTab = lazyNamed(() => import('../pages/admin/AdminBusinessesTab'), 'AdminBusinessesTab');
const AdminClaimsTab = lazyNamed(() => import('../pages/admin/AdminClaimsTab'), 'AdminClaimsTab');
const AdminCategoriesTab = lazyNamed(() => import('../pages/admin/AdminCategoriesTab'), 'AdminCategoriesTab');
const AdminLocationsTab = lazyNamed(() => import('../pages/admin/AdminLocationsTab'), 'AdminLocationsTab');
const AdminReviewsTab = lazyNamed(() => import('../pages/admin/AdminReviewsTab'), 'AdminReviewsTab');
const AdminReportsTab = lazyNamed(() => import('../pages/admin/AdminReportsTab'), 'AdminReportsTab');
const AdminEventsTab = lazyNamed(() => import('../pages/admin/AdminEventsTab'), 'AdminEventsTab');
const AdminOffersTab = lazyNamed(() => import('../pages/admin/AdminOffersTab'), 'AdminOffersTab');
const AdminArticlesTab = lazyNamed(() => import('../pages/admin/AdminArticlesTab'), 'AdminArticlesTab');
const AdminOpportunitiesTab = lazyNamed(() => import('../pages/admin/AdminOpportunitiesTab'), 'AdminOpportunitiesTab');
const AdminSeoPagesTab = lazyNamed(() => import('../pages/admin/AdminSeoPagesTab'), 'AdminSeoPagesTab');
const AdminDataSourcesTab = lazyNamed(() => import('../pages/admin/AdminDataSourcesTab'), 'AdminDataSourcesTab');
const AdminGuidesTab = lazyNamed(() => import('../pages/admin/AdminGuidesTab'), 'AdminGuidesTab');
const AdminBooksTab = lazyNamed(() => import('../pages/admin/AdminBooksTab'), 'AdminBooksTab');
const AdminAuthorsTab = lazyNamed(() => import('../pages/admin/AdminAuthorsTab'), 'AdminAuthorsTab');
const AdminBricsTab = lazyNamed(() => import('../pages/admin/AdminBricsTab'), 'AdminBricsTab');

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Main layout routes */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />

          {/* Trust, Company & Legal Pages (declared above /:slug catch-all) */}
          <Route path={ROUTES.ABOUT} element={<TrustLegalPage page="about" />} />
          <Route path={ROUTES.CONTACT} element={<TrustLegalPage page="contact" />} />
          <Route path={ROUTES.PRIVACY} element={<TrustLegalPage page="privacy" />} />
          <Route path={ROUTES.TERMS} element={<TrustLegalPage page="terms" />} />
          <Route path={ROUTES.COMMUNITY_GUIDELINES} element={<TrustLegalPage page="community-guidelines" />} />
          <Route path={ROUTES.LISTING_GUIDELINES} element={<TrustLegalPage page="listing-guidelines" />} />
          <Route path={ROUTES.REVIEW_POLICY} element={<TrustLegalPage page="review-policy" />} />

          {/* Curated Explore Route */}
          <Route path={ROUTES.EXPLORE} element={<ExplorePage />} />

          {/* Categories Routes */}
          <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
          <Route path={ROUTES.CATEGORY_DETAILS} element={<CategoryDetailPage />} />

          {/* Locations Routes */}
          <Route path={ROUTES.LOCATIONS} element={<LocationsPage />} />
          <Route path={ROUTES.LOCATION_DETAILS} element={<LocationDetailPage />} />

          {/* Spiritual India Specialized Nationwide Discovery Directory */}
          <Route path="/india/spiritual" element={<SpiritualHubPage />} />
          <Route path="/india/spiritual/place/:placeSlug" element={<SpiritualPlaceDetailPage />} />
          <Route path="/india/spiritual/guide/:guideSlug" element={<SpiritualGuideDetailPage />} />
          <Route path="/india/spiritual/tradition/:traditionSlug" element={<SpiritualTraditionPage />} />
          <Route path="/india/spiritual/:stateSlug" element={<SpiritualStatePage />} />

          {/* India-Wide Scalability Dynamic Routes */}
          <Route path="/india" element={<IndiaExpansionPage />} />
          <Route path="/india/:stateSlug" element={<StateOverviewPage />} />
          <Route path="/india/:stateSlug/:citySlug" element={<CityDiscoveryPage />} />

          {/* Weekend Getaways From Delhi Discovery System */}
          <Route path="/delhi/weekend-getaways" element={<WeekendGetawaysHubPage />} />
          <Route path="/delhi/weekend-getaways/destination/:destinationSlug" element={<GetawayDetailPage />} />
          <Route path="/delhi/weekend-getaways/guide/:guideSlug" element={<GetawayGuideDetailPage />} />

          {/* Delhi Heritage & History Specialized Discovery Hub */}
          <Route path="/delhi/heritage" element={<DelhiHeritageHubPage />} />
          <Route path="/delhi/heritage/category/:categorySlug" element={<DelhiHeritageHubPage />} />
          <Route path="/delhi/heritage/place/:placeSlug" element={<DelhiHeritagePlaceDetailPage />} />
          <Route path="/delhi/heritage/guide/:guideSlug" element={<DelhiHeritageGuideDetailPage />} />

          {/* Database-Driven Location Dynamic Hubs */}
          <Route path="/delhi" element={<LocationHubPage />} />
          <Route path="/delhi/:categorySlug" element={<LocationHubPage />} />
          <Route path="/city/:citySlug" element={<LocationHubPage />} />
          <Route path="/city/:citySlug/:categorySlug" element={<LocationHubPage />} />

          {/* Search & Discovery Routes */}
          <Route path={ROUTES.BUSINESSES} element={<SearchPage />} />
          <Route path={ROUTES.SEARCH} element={<SearchPage />} />
          <Route path={ROUTES.BUSINESS_DETAILS} element={<BusinessDetailPage />} />
          <Route path={ROUTES.SPOT_DETAILS} element={<BusinessDetailPage />} />

          {/* Articles & Editorial Magazine */}
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="/article/:slug" element={<ArticleDetailPage />} />

          {/* BRICS 2026 India Knowledge Hub Platform */}
          <Route path="/brics" element={<BricsHubPage />} />
          <Route path="/brics/2026" element={<BricsHubPage />} />
          <Route path="/brics/countries/:slug" element={<BricsCountryPage />} />

          {/* Events, Offers, Jobs & Specialized Discovery */}
          <Route path={ROUTES.EVENTS} element={<EventsPage />} />
          <Route path={ROUTES.EVENT_DETAILS} element={<EventDetailPage />} />
          <Route path={ROUTES.OFFERS} element={<OffersPage />} />
          <Route path={ROUTES.STUDENTS} element={<StudentHubPage />} />
          <Route path={ROUTES.STUDENT_OPPORTUNITIES} element={<StudentOpportunitiesPage />} />
          <Route path="/opportunities" element={<StudentOpportunitiesPage />} />
          <Route path={ROUTES.HOUSING} element={<HousingPage />} />
          <Route path={ROUTES.JOBS} element={<JobsPage />} />
          <Route path={ROUTES.SPECIAL_DISCOVERY} element={<SpecialDiscoveryPage />} />
          <Route path="/special" element={<SpecialDiscoveryPage />} />

          {/* Book Discovery, Authors Directory & Knowledge Platform */}
          <Route path="/books" element={<BooksHubPage />} />
          <Route path="/books/categories" element={<BookCategoriesPage />} />
          <Route path="/books/category/:slug" element={<BooksHubPage />} />
          <Route path="/books/topics/:topic" element={<BooksHubPage />} />
          <Route path="/books/goals" element={<BooksHubPage />} />
          <Route path="/books/goals/:goal" element={<BooksHubPage />} />
          <Route path="/books/careers" element={<BooksHubPage />} />
          <Route path="/books/careers/:career" element={<BooksHubPage />} />
          <Route path="/books/india" element={<BooksHubPage />} />
          <Route path="/books/world" element={<BooksHubPage />} />
          <Route path="/books/paths" element={<ReadingPathsPage />} />
          <Route path="/books/paths/:slug" element={<ReadingPathDetailPage />} />
          <Route path="/books/reading-paths/:slug" element={<ReadingPathDetailPage />} />
          <Route path="/books/collections" element={<BookCollectionsPage />} />
          <Route path="/books/collections/:slug" element={<BookCollectionDetailPage />} />
          <Route path="/books/authors" element={<AuthorListPage />} />
          <Route path="/books/authors/:slug" element={<AuthorDetailPage />} />
          <Route path="/authors" element={<AuthorListPage />} />
          <Route path="/authors/:slug" element={<AuthorDetailPage />} />
          <Route path="/authors/india" element={<AuthorListPage />} />
          <Route path="/books/:slug" element={<BookDetailPage />} />

          {/* SpotPicx Top 10 Guides Content Engine */}
          <Route path={ROUTES.GUIDES} element={<GuidesIndexPage />} />
          <Route path={ROUTES.GUIDE_DETAILS} element={<GuideDetailPage />} />

          {/* Dynamic SEO Landing Pages (Top 10 Guides & Neighborhood Picks) */}
          <Route path="/best-:slug" element={<SeoPageTemplate />} />
          <Route path="/top-:slug" element={<SeoPageTemplate />} />
          <Route path="/guide/:slug" element={<SeoPageTemplate />} />
          <Route path={ROUTES.PRICING} element={<PricingPage />} />

          {/* Collections */}
          <Route path={ROUTES.COLLECTIONS} element={<CollectionsPage />} />
          <Route path={ROUTES.COLLECTION_DETAILS} element={<CollectionDetailPage />} />

          {/* Protected Routes (All Authenticated Users) */}
          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.SAVED}
            element={
              <ProtectedRoute>
                <SavedSpotsPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Business Owner Dashboard */}
          <Route
            path="/business"
            element={
              <ProtectedRoute allowedRoles={['BUSINESS_OWNER', 'ADMIN', 'SUPER_ADMIN']}>
                <BusinessDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to={ROUTES.BUSINESS_DASHBOARD} replace />} />
            <Route path="dashboard" element={<BusinessOverviewTab />} />
            <Route path="businesses" element={<BusinessListingsTab />} />
            <Route path="businesses/new" element={<BusinessListingEditor />} />
            <Route path="businesses/:id/edit" element={<BusinessListingEditor />} />
            <Route path="leads" element={<BusinessLeadsTab businessId="spot-1" />} />
            <Route path="subscription" element={<BusinessSubscriptionTab businessId="spot-1" />} />
            <Route path="reviews" element={<BusinessReviewsTab />} />
            <Route path="offers" element={<BusinessOffersTab />} />
            <Route path="analytics" element={<BusinessAnalyticsTab />} />
          </Route>

          {/* Protected Admin Control Center */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                <AdminDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewTab />} />
            <Route path="revenue" element={<AdminRevenueTab />} />
            <Route path="analytics" element={<AdminAnalyticsTab />} />
            <Route path="users" element={<AdminUsersTab />} />
            <Route path="businesses" element={<AdminBusinessesTab />} />
            <Route path="claims" element={<AdminClaimsTab />} />
            <Route path="categories" element={<AdminCategoriesTab />} />
            <Route path="locations" element={<AdminLocationsTab />} />
            <Route path="reviews" element={<AdminReviewsTab />} />
            <Route path="reports" element={<AdminReportsTab />} />
            <Route path="events" element={<AdminEventsTab />} />
            <Route path="offers" element={<AdminOffersTab />} />
            <Route path="articles" element={<AdminArticlesTab />} />
            <Route path="opportunities" element={<AdminOpportunitiesTab />} />
            <Route path="seo-pages" element={<AdminSeoPagesTab />} />
            <Route path="guides" element={<AdminGuidesTab />} />
            <Route path="books" element={<AdminBooksTab />} />
            <Route path="authors" element={<AdminAuthorsTab />} />
            <Route path="sources" element={<AdminDataSourcesTab />} />
            <Route path="brics" element={<AdminBricsTab />} />
          </Route>

          {/* Generic SEO Page & Guide Slug Matcher */}
          <Route path="/:slug" element={<SeoPageTemplate />} />

          <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
        </Route>

        {/* Auth layout routes */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
