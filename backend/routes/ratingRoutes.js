const express = require('express');
const { body } = require('express-validator');
const ratingController = require('../controllers/ratingController');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');

const router = express.Router();

const submitRatingRules = [
  body('storeId').isInt().withMessage('Store ID must be an integer.'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.')
];

const updateRatingRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.')
];

router.post('/', authenticate, authorize('user'), submitRatingRules, validate, ratingController.submitRating);
router.put('/:id', authenticate, authorize('user'), updateRatingRules, validate, ratingController.updateRating);
router.get('/store/:storeId', authenticate, ratingController.getRatingsByStore);

module.exports = router;
