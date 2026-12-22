import React from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../ui/Container';
import { ROUTES } from '../../constants/routes';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 text-sm">
      <Container size="xl" className="py-14 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4">
            <Link to={ROUTES.HOME} className="inline-flex items-center gap-2">
              <svg
                width="26"
                height="26"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="28" height="28" rx="8" fill="#1E3A8A" />
                <path
                  d="M14 6.75C10.55 6.75 7.75 9.55 7.75 13C7.75 17.52 14 22.25 14 22.25C14 22.25 20.25 17.52 20.25 13C20.25 9.55 17.45 6.75 14 6.75Z"
                  fill="white"
                />
                <circle cx="14" cy="13" r="2.5" fill="#1E3A8A" />
              </svg>
              <span className="text-lg font-bold tracking-tight text-slate-900 font-display">
                Spot<span className="text-indigo-800">Picx</span>
              </span>
            </Link>
            <p className="text-slate-600 text-sm leading-relaxed max-w-sm">
              Discover better places, local services, curated guides, and reliable reference hubs across India and beyond.
            </p>
          </div>

          {/* Discover */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Discover
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={ROUTES.EXPLORE} className="hover:text-indigo-800 transition-colors">
                  Explore Places
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CATEGORIES} className="hover:text-indigo-800 transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to={ROUTES.LOCATIONS} className="hover:text-indigo-800 transition-colors">
                  Localities
                </Link>
              </li>
              <li>
                <Link to={ROUTES.INDIA} className="hover:text-indigo-800 transition-colors">
                  India Directory
                </Link>
              </li>
              <li>
                <Link to={ROUTES.EVENTS} className="hover:text-indigo-800 transition-colors">
                  Events &amp; Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Guides & Hubs */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Guides &amp; Hubs
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={ROUTES.GUIDES} className="hover:text-indigo-800 transition-colors">
                  Top 10 Guides
                </Link>
              </li>
              <li>
                <Link to="/delhi/heritage" className="hover:text-indigo-800 transition-colors">
                  Delhi Heritage
                </Link>
              </li>
              <li>
                <Link to="/delhi/weekend-getaways" className="hover:text-indigo-800 transition-colors">
                  Weekend Getaways
                </Link>
              </li>
              <li>
                <Link to="/india/spiritual" className="hover:text-indigo-800 transition-colors">
                  Spiritual India
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-indigo-800 transition-colors">
                  Books &amp; Authors
                </Link>
              </li>
            </ul>
          </div>

          {/* Knowledge & Community */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={ROUTES.ARTICLES} className="hover:text-indigo-800 transition-colors">
                  Magazine
                </Link>
              </li>
              <li>
                <Link to={ROUTES.BRICS} className="hover:text-indigo-800 transition-colors">
                  BRICS 2026 India
                </Link>
              </li>
              <li>
                <Link to={ROUTES.STUDENTS} className="hover:text-indigo-800 transition-colors">
                  Student Hub
                </Link>
              </li>
              <li>
                <Link to={ROUTES.HOUSING} className="hover:text-indigo-800 transition-colors">
                  Housing &amp; PGs
                </Link>
              </li>
              <li>
                <Link to={ROUTES.PRICING} className="hover:text-indigo-800 transition-colors">
                  For Businesses
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Trust */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Trust &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={ROUTES.ABOUT} className="hover:text-indigo-800 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CONTACT} className="hover:text-indigo-800 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to={ROUTES.LISTING_GUIDELINES} className="hover:text-indigo-800 transition-colors">
                  Listing Guidelines
                </Link>
              </li>
              <li>
                <Link to={ROUTES.REVIEW_POLICY} className="hover:text-indigo-800 transition-colors">
                  Review Policy
                </Link>
              </li>
              <li>
                <Link to={ROUTES.COMMUNITY_GUIDELINES} className="hover:text-indigo-800 transition-colors">
                  Community Guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} SpotPicx. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to={ROUTES.PRIVACY} className="hover:text-indigo-800 transition-colors">
              Privacy Policy
            </Link>
            <Link to={ROUTES.TERMS} className="hover:text-indigo-800 transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to={ROUTES.CONTACT} className="hover:text-indigo-800 transition-colors">
              Support
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
};
