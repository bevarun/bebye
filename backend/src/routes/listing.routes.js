const router = require('express').Router();
const listingController = require('../controllers/listing.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { createListingSchema, updateListingSchema } = require('../schemas/listing.schema');

// Public routes (no authentication required)
router.get('/', listingController.getListings);
router.get('/my', authenticate, authorize('seller'), listingController.getMyListings);
router.get('/:id', listingController.getListing);

// Seller-only routes
router.post(
  '/',
  authenticate,
  authorize('seller'),
  validate(createListingSchema),
  listingController.createListing
);

router.put(
  '/:id',
  authenticate,
  authorize('seller'),
  validate(updateListingSchema),
  listingController.updateListing
);

router.patch(
  '/:id/deactivate',
  authenticate,
  authorize('seller'),
  listingController.deactivateListing
);

module.exports = router;
