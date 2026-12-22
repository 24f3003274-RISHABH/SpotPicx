import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Phone,
  Heart,
  Train,
  Navigation,
  Building2,
} from 'lucide-react';
import { Business } from '../../types';
import { useSavedStore } from '../../store/useSavedStore';
import { trackFavouriteAdded } from '../../utils/analytics';

interface BusinessCardProps {
  business: Business;
  viewMode?: 'grid' | 'list';
}

const priceLabelMap: Record<string, { symbol: string; label: string }> = {
  BUDGET: { symbol: '₹', label: 'Budget' },
  MODERATE: { symbol: '₹₹', label: 'Moderate' },
  PREMIUM: { symbol: '₹₹₹', label: 'Premium' },
  LUXURY: { symbol: '₹₹₹₹', label: 'Luxury' },
};

const getTrustLabel = (business: Business): { text: string; isVerified: boolean } | null => {
  const status = (business as any).verificationStatus as string | undefined;
  if (business.verified || status === 'VERIFIED') {
    return { text: 'Verified', isVerified: true };
  }
  if (status === 'OWNER_SUBMITTED') {
    return { text: 'Owner-submitted', isVerified: false };
  }
  if (status === 'COMMUNITY_SUBMITTED') {
    return { text: 'Community', isVerified: false };
  }
  return null;
};

/**
 * Only return live open/closed label when structured opening hours actually exist.
 * Never fabricate "Open Now" for missing or unparseable schedules.
 */
const getReliableHoursLabel = (openingHours: Business['openingHours']): { isOpen: boolean; label: string } | null => {
  if (!openingHours) return null;
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const currentDay = days[new Date().getDay()];

  if (Array.isArray(openingHours)) {
    if (openingHours.length === 0) return null;
    const todaySchedule = openingHours.find((h) => h.day && h.day.toLowerCase() === currentDay);
    if (!todaySchedule) return null;
    if (todaySchedule.isClosed) return { isOpen: false, label: 'Closed today' };

    const parseTime = (timeStr: string): number | null => {
      const parts = (timeStr || '').split(':').map(Number);
      if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) return null;
      return parts[0] * 60 + parts[1];
    };

    const openMin = parseTime(todaySchedule.open);
    const closeMin = parseTime(todaySchedule.close);
    if (openMin === null || closeMin === null) return null;

    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    if (currentMin >= openMin && currentMin <= closeMin) {
      return { isOpen: true, label: `Open until ${todaySchedule.close}` };
    }
    return { isOpen: false, label: `Opens ${todaySchedule.open}` };
  }

  if (typeof openingHours === 'object') {
    const entries = Object.entries(openingHours as Record<string, string>);
    if (entries.length === 0) return null;
    const match = entries.find(([k]) => k.toLowerCase() === currentDay);
    if (match && typeof match[1] === 'string' && match[1].trim()) {
      return { isOpen: true, label: match[1].trim() };
    }
  }

  return null;
};

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, viewMode = 'grid' }) => {
  const { isSpotSaved, toggleSaveSpot } = useSavedStore();
  const [imgFailed, setImgFailed] = useState(false);

  const spotId = business._id || business.slug;
  const isSaved = isSpotSaved(spotId);

  const primaryImage =
    business.coverImage ||
    (business.images && business.images.length > 0 ? business.images[0] : null) ||
    business.thumbnail ||
    null;

  const categoryName =
    typeof business.category === 'object' && business.category !== null
      ? (business.category as any).name
      : business.categoryDetails?.name || 'Local Spot';

  const priceInfo = priceLabelMap[business.priceRange] || null;
  const trustLabel = getTrustLabel(business);
  const hoursInfo = getReliableHoursLabel(business.openingHours);
  const isSponsored = Boolean((business as any).isSponsored);
  const sponsoredLabel = (business as any).sponsoredLabel || 'Sponsored';

  const hasRealRating = typeof business.rating === 'number' && business.rating > 0 && (business.reviewCount || 0) > 0;

  const metroStation =
    typeof business.placeIntelligence?.metroNearby === 'string'
      ? business.placeIntelligence.metroNearby
      : typeof business.placeIntelligence?.transport?.metroNearby === 'string'
      ? business.placeIntelligence.transport.metroNearby
      : null;

  const distanceText =
    typeof business.distanceKm === 'number'
      ? business.distanceKm < 1
        ? `${Math.round(business.distanceKm * 1000)} m`
        : `${business.distanceKm.toFixed(1)} km`
      : null;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaveSpot(business);
    trackFavouriteAdded(spotId, !isSaved);
  };

  const renderThumbnail = (className: string) => {
    if (!primaryImage || imgFailed) {
      return (
        <div className={`${className} bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-4 text-center`}>
          <Building2 className="h-7 w-7 mb-1.5 text-slate-300" />
          <span className="text-xs font-medium text-slate-500 line-clamp-1">{categoryName}</span>
        </div>
      );
    }
    return (
      <img
        src={primaryImage}
        alt={business.name}
        className={`${className} object-cover group-hover:scale-[1.03] transition-transform duration-300`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
      />
    );
  };

  if (viewMode === 'list') {
    return (
      <article className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors overflow-hidden flex flex-col sm:flex-row">
        <Link to={`/business/${business.slug}`} className="relative sm:w-56 h-48 sm:h-auto shrink-0 bg-slate-100 overflow-hidden block">
          {renderThumbnail('w-full h-full')}
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isSaved ? `Remove ${business.name} from saved` : `Save ${business.name}`}
            className={`absolute top-3 right-3 p-2 rounded-full transition-colors cursor-pointer ${
              isSaved
                ? 'bg-rose-600 text-white'
                : 'bg-white/90 text-slate-700 hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </Link>

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                <span className="font-semibold text-indigo-800">{categoryName}</span>
                {trustLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={`inline-flex items-center gap-1 font-medium ${trustLabel.isVerified ? 'text-emerald-700' : 'text-slate-600'}`}>
                      {trustLabel.isVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {trustLabel.text}
                    </span>
                  </>
                )}
                {isSponsored && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-amber-800">{sponsoredLabel}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs tabular-nums">
                {distanceText && (
                  <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                    <Navigation className="h-3 w-3 text-slate-400" />
                    {distanceText}
                  </span>
                )}
                {hasRealRating ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {business.rating.toFixed(1)}
                    <span className="text-slate-500 font-normal">({business.reviewCount})</span>
                  </span>
                ) : (
                  <span className="text-slate-400">No ratings yet</span>
                )}
              </div>
            </div>

            <Link to={`/business/${business.slug}`} className="block focus:outline-none">
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-800 transition-colors line-clamp-1">
                {business.name}
              </h3>
            </Link>

            <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {business.placeIntelligence?.aiSummary?.whyVisit || business.shortDescription || business.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {business.locality}{business.city ? `, ${business.city}` : ''}
              </span>
              {priceInfo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{priceInfo.symbol} {priceInfo.label}</span>
                </>
              )}
              {hoursInfo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={hoursInfo.isOpen ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                    {hoursInfo.label}
                  </span>
                </>
              )}
              {metroStation && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Train className="h-3.5 w-3.5 text-slate-400" />
                    {metroStation}
                  </span>
                </>
              )}
              {business.phone && (
                <>
                  <span aria-hidden="true" className="hidden md:inline">·</span>
                  <span className="hidden md:inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {business.phone}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 truncate max-w-[240px]">
              {business.address || `${business.locality}, ${business.city}`}
            </span>
            <Link
              to={`/business/${business.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800 hover:text-indigo-900"
            >
              <span>View details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Default Grid Card — clean, editorial, zero pill clutter, zero fake defaults
  return (
    <article className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors overflow-hidden flex flex-col h-full">
      <Link to={`/business/${business.slug}`} className="relative h-48 w-full bg-slate-100 overflow-hidden shrink-0 block">
        {renderThumbnail('w-full h-full')}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={isSaved ? `Remove ${business.name} from saved` : `Save ${business.name}`}
          className={`absolute top-3 right-3 p-2 rounded-full transition-colors cursor-pointer ${
            isSaved
              ? 'bg-rose-600 text-white'
              : 'bg-white/90 text-slate-700 hover:bg-white'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-white' : ''}`} />
        </button>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-indigo-800 truncate">{categoryName}</span>
            {hasRealRating ? (
              <span className="inline-flex items-center gap-1 font-semibold text-slate-900 shrink-0 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {business.rating.toFixed(1)}
                <span className="text-slate-500 font-normal">({business.reviewCount})</span>
              </span>
            ) : (
              <span className="text-slate-400 shrink-0">No ratings yet</span>
            )}
          </div>

          <Link to={`/business/${business.slug}`} className="block focus:outline-none">
            <h3 className="font-semibold text-slate-900 text-base group-hover:text-indigo-800 transition-colors line-clamp-1">
              {business.name}
            </h3>
          </Link>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {business.placeIntelligence?.aiSummary?.whyVisit || business.shortDescription || business.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-slate-500">
            <span className="truncate max-w-[140px]">
              {business.locality}{business.city ? `, ${business.city}` : ''}
            </span>
            {priceInfo && (
              <>
                <span aria-hidden="true">·</span>
                <span>{priceInfo.symbol}</span>
              </>
            )}
            {distanceText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{distanceText}</span>
              </>
            )}
            {trustLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className={trustLabel.isVerified ? 'text-emerald-700 font-medium inline-flex items-center gap-0.5' : 'text-slate-500'}>
                  {trustLabel.isVerified && <CheckCircle2 className="h-3 w-3" />}
                  {trustLabel.text}
                </span>
              </>
            )}
            {isSponsored && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-800 font-medium">{sponsoredLabel}</span>
              </>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className={`truncate ${hoursInfo?.isOpen ? 'text-emerald-700 font-medium' : 'text-slate-500'}`}>
            {hoursInfo ? hoursInfo.label : 'Hours not listed'}
          </span>
          <Link
            to={`/business/${business.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-indigo-800 hover:text-indigo-900 shrink-0"
          >
            <span>View</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
};
