import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  MapPin,
  User as UserIcon,
  Menu,
  X,
  ChevronDown,
  Bookmark,
  Layers,
  Shield,
  Briefcase,
  LogOut,
} from 'lucide-react';
import { Container } from '../ui/Container';
import { NotificationBell } from '../notifications/NotificationBell';
import { SUPPORTED_CITIES } from '../../constants/locations';
import { useFilterStore } from '../../store/useFilterStore';
import { useAuthStore } from '../../store/useAuthStore';
import { ROUTES } from '../../constants/routes';
import { trackLocationSelected, trackSearchPerformed } from '../../utils/analytics';

const HUB_MENU_GROUPS = [
  {
    label: 'Explore & Living',
    links: [
      { to: '/events', label: 'Events & Fests' },
      { to: '/offers', label: 'Deals & Offers' },
      { to: '/students', label: 'Student Hub' },
      { to: '/housing', label: 'Housing & PGs' },
      { to: '/jobs', label: 'Jobs & Internships' },
      { to: '/discover', label: 'Curated Vibes' },
    ],
  },
  {
    label: 'Destinations & Heritage',
    links: [
      { to: '/delhi/weekend-getaways', label: 'Weekend Getaways' },
      { to: '/delhi/heritage', label: 'Delhi Heritage' },
      { to: '/india/spiritual', label: 'Spiritual India' },
      { to: '/india', label: 'India Directory' },
      { to: '/categories', label: 'All Categories' },
      { to: '/locations', label: 'Localities & Hubs' },
    ],
  },
  {
    label: 'Knowledge Hubs',
    links: [
      { to: '/guides', label: 'Top 10 Guides' },
      { to: '/books', label: 'Books & Authors' },
      { to: '/articles', label: 'Editorial Magazine' },
      { to: '/brics', label: 'BRICS 2026 India' },
      { to: '/pricing', label: 'For Businesses' },
      { to: '/about', label: 'About SpotPicx' },
    ],
  },
];

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { city, setCity } = useFilterStore();
  const { user, isAuthenticated, logout, hasRole } = useAuthStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  const currentCityObj = SUPPORTED_CITIES.find((c) => c.id === city) || SUPPORTED_CITIES[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = navSearch.trim();
    if (trimmed) {
      trackSearchPerformed(trimmed, { city: currentCityObj.name });
      navigate(`/search?q=${encodeURIComponent(trimmed)}&city=${encodeURIComponent(currentCityObj.name)}`);
      setNavSearch('');
      setMobileMenuOpen(false);
    }
  };

  const closeAllMenus = () => {
    setCityDropdownOpen(false);
    setMoreDropdownOpen(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const isNavActive = (prefix: string) =>
    prefix === '/'
      ? location.pathname === '/'
      : location.pathname === prefix || location.pathname.startsWith(`${prefix}/`);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <Container size="xl" className="h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark + compact city selector */}
        <div className="flex items-center gap-4 shrink-0">
          <Link
            to={ROUTES.HOME}
            onClick={closeAllMenus}
            className="flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="8" fill="#1E3A8A" />
              <path
                d="M14 6.75C10.55 6.75 7.75 9.55 7.75 13C7.75 17.52 14 22.25 14 22.25C14 22.25 20.25 17.52 20.25 13C20.25 9.55 17.45 6.75 14 6.75Z"
                fill="white"
              />
              <circle cx="14" cy="13" r="2.5" fill="#1E3A8A" />
            </svg>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
              Spot<span className="text-indigo-800">Picx</span>
            </span>
          </Link>

          {/* Compact City Switcher */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setCityDropdownOpen(!cityDropdownOpen);
                setMoreDropdownOpen(false);
                setUserDropdownOpen(false);
              }}
              aria-expanded={cityDropdownOpen}
              aria-label="Select city"
              className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 py-1.5 px-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{currentCityObj.name}</span>
              <ChevronDown className="h-3 w-3 text-slate-400 shrink-0" />
            </button>

            {cityDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setCityDropdownOpen(false)} />
                <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white text-slate-900 shadow-lg border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Discovery City
                  </div>
                  {SUPPORTED_CITIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCity(c.id);
                        trackLocationSelected(c.name, 'city');
                        setCityDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                        c.id === city ? 'font-semibold text-indigo-800 bg-indigo-50/70' : 'text-slate-700'
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-[11px] text-slate-400">{c.tag}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Zone 2: Clean single-line navigation (5 concise links) */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 shrink-0">
          <Link
            to={ROUTES.EXPLORE}
            className={`whitespace-nowrap transition-colors hover:text-slate-900 ${
              isNavActive('/explore') || isNavActive('/search')
                ? 'text-indigo-800 font-semibold'
                : ''
            }`}
          >
            Explore
          </Link>
          <Link
            to={ROUTES.INDIA}
            className={`whitespace-nowrap transition-colors hover:text-slate-900 ${
              isNavActive('/india') || isNavActive('/locations')
                ? 'text-indigo-800 font-semibold'
                : ''
            }`}
          >
            Cities
          </Link>
          <Link
            to={ROUTES.GUIDES}
            className={`whitespace-nowrap transition-colors hover:text-slate-900 ${
              isNavActive('/guides') ? 'text-indigo-800 font-semibold' : ''
            }`}
          >
            Guides
          </Link>
          <Link
            to={ROUTES.ARTICLES}
            className={`whitespace-nowrap transition-colors hover:text-slate-900 ${
              isNavActive('/articles') || isNavActive('/article')
                ? 'text-indigo-800 font-semibold'
                : ''
            }`}
          >
            Magazine
          </Link>
          <Link
            to={ROUTES.BRICS}
            className={`whitespace-nowrap transition-colors hover:text-slate-900 ${
              isNavActive('/brics') ? 'text-indigo-800 font-semibold' : ''
            }`}
          >
            BRICS 2026
          </Link>

          {/* More Hubs Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMoreDropdownOpen(!moreDropdownOpen);
                setCityDropdownOpen(false);
                setUserDropdownOpen(false);
              }}
              aria-expanded={moreDropdownOpen}
              className="flex items-center gap-1 whitespace-nowrap text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span>More</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreDropdownOpen(false)} />
                <div className="absolute right-0 mt-3 w-[520px] rounded-2xl bg-white border border-slate-200 shadow-xl p-5 z-50 grid grid-cols-3 gap-6">
                  {HUB_MENU_GROUPS.map((group) => (
                    <div key={group.label} className="space-y-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {group.label}
                      </div>
                      <ul className="space-y-1">
                        {group.links.map((item) => (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              onClick={() => setMoreDropdownOpen(false)}
                              className="block text-sm text-slate-700 hover:text-indigo-800 py-1 transition-colors"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Zone 3: Single primary action / authenticated user menu */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            to={ROUTES.SEARCH}
            aria-label="Search SpotPicx"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>

          {isAuthenticated && user ? (
            <>
              <NotificationBell />
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setCityDropdownOpen(false);
                    setMoreDropdownOpen(false);
                  }}
                  aria-expanded={userDropdownOpen}
                  className="flex items-center gap-2 py-1 pl-1 pr-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <div className="w-7 h-7 rounded-md bg-indigo-900 text-white font-semibold text-xs flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white text-slate-900 shadow-xl border border-slate-200 py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="text-xs font-semibold text-slate-900 truncate">{user.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                      </div>

                      <Link
                        to={ROUTES.PROFILE}
                        onClick={() => setUserDropdownOpen(false)}
                        className="px-4 py-2 text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to={ROUTES.SAVED}
                        onClick={() => setUserDropdownOpen(false)}
                        className="px-4 py-2 text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        <Bookmark className="h-3.5 w-3.5 text-slate-400" />
                        <span>Saved Places</span>
                      </Link>
                      <Link
                        to={ROUTES.COLLECTIONS}
                        onClick={() => setUserDropdownOpen(false)}
                        className="px-4 py-2 text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        <span>Collections</span>
                      </Link>

                      {hasRole(['BUSINESS_OWNER', 'ADMIN', 'SUPER_ADMIN']) && (
                        <Link
                          to={ROUTES.BUSINESS_DASHBOARD}
                          onClick={() => setUserDropdownOpen(false)}
                          className="px-4 py-2 text-xs flex items-center gap-2 hover:bg-slate-50 text-indigo-800 font-semibold border-t border-slate-100"
                        >
                          <Briefcase className="h-3.5 w-3.5 text-indigo-700" />
                          <span>Business Dashboard</span>
                        </Link>
                      )}

                      {hasRole(['ADMIN', 'SUPER_ADMIN']) && (
                        <Link
                          to={ROUTES.ADMIN}
                          onClick={() => setUserDropdownOpen(false)}
                          className="px-4 py-2 text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-900 font-semibold"
                        >
                          <Shield className="h-3.5 w-3.5 text-slate-700" />
                          <span>Admin Console</span>
                        </Link>
                      )}

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-rose-50 text-rose-600 font-semibold cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-900 hover:bg-indigo-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to={ROUTES.SEARCH}
            aria-label="Search"
            className="p-2 text-slate-600 hover:text-slate-900"
          >
            <Search className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:text-slate-900 focus:outline-none cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </Container>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-4 pb-8 space-y-5 shadow-lg max-h-[85vh] overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder={`Search places in ${currentCityObj.name}...`}
              className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-700"
            />
          </form>

          {/* Primary city switcher on mobile */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              City
            </div>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_CITIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCity(c.id);
                    trackLocationSelected(c.name, 'city');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    c.id === city
                      ? 'bg-indigo-900 text-white border-indigo-900'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            {HUB_MENU_GROUPS.map((group) => (
              <div key={group.label} className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {group.label}
                </div>
                <div className="flex flex-col space-y-0.5">
                  {group.links.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-2 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-800"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={ROUTES.PROFILE}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 bg-slate-50"
                >
                  My Profile ({user.name})
                </Link>
                <Link
                  to={ROUTES.SAVED}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Saved Places
                </Link>
                {hasRole(['BUSINESS_OWNER', 'ADMIN', 'SUPER_ADMIN']) && (
                  <Link
                    to={ROUTES.BUSINESS_DASHBOARD}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-indigo-800 hover:bg-indigo-50"
                  >
                    Business Dashboard
                  </Link>
                )}
                {hasRole(['ADMIN', 'SUPER_ADMIN']) && (
                  <Link
                    to={ROUTES.ADMIN}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold text-rose-600 border border-rose-200 hover:bg-rose-50 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to={ROUTES.LOGIN}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center rounded-lg text-sm font-semibold bg-indigo-900 text-white"
                >
                  Sign In
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center rounded-lg text-sm font-semibold border border-slate-300 text-slate-800"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
