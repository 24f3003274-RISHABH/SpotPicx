import { Router } from 'express';
import { BusinessController } from '../controllers/business.controller';
import { ClaimController } from '../controllers/claim.controller';
import { OfferController } from '../controllers/offer.controller';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { aiLimiter, submissionLimiter } from '../middleware/rateLimiter';
import { USER_ROLES } from '../constants/roles';

const router = Router();

// GET /api/v1/businesses
router.get('/', BusinessController.getBusinesses);

// POST /api/v1/businesses/:id/ask-place - Ask AI specific questions about this venue
router.post('/:id/ask-place', aiLimiter, BusinessController.askAboutPlace);

// POST /api/v1/businesses/:id/generate-summary - Generate or refresh concise AI place summary
router.post('/:id/generate-summary', aiLimiter, BusinessController.generateSummary);

// GET /api/v1/businesses/:slug
router.get('/:slug', BusinessController.getBusinessBySlug);

// GET /api/v1/businesses/:id/offers
router.get('/:id/offers', OfferController.getOffersByBusiness);

// POST /api/v1/businesses/:id/track (track views, directions, calls)
router.post('/:id/track', submissionLimiter, AnalyticsController.trackAction);

// POST /api/v1/businesses/:id/claim - Authenticated user can submit ownership claim
router.post('/:id/claim', authenticate, submissionLimiter, ClaimController.submitClaim);

// POST /api/v1/businesses/batch - Authorized roles batch creation
router.post(
  '/batch',
  authenticate,
  authorize(USER_ROLES.BUSINESS_OWNER, USER_ROLES.EDITOR, USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN),
  BusinessController.createBatchBusinesses
);

// POST /api/v1/businesses - Authorized roles only
router.post(
  '/',
  authenticate,
  authorize(USER_ROLES.BUSINESS_OWNER, USER_ROLES.EDITOR, USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN),
  BusinessController.createBusiness
);

// PUT /api/v1/businesses/:id - Authenticated owner or editor/admin
router.put('/:id', authenticate, BusinessController.updateBusiness);

// DELETE /api/v1/businesses/:id - Authenticated owner or admin
router.delete('/:id', authenticate, BusinessController.deleteBusiness);

export default router;

