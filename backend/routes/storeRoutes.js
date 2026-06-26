const express = require('express');
const { body } = require('express-validator');
const storeController = require('../controllers/storeController');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');

const router = express.Router();

const createStoreRules = [
  body('name')
    .isLength({ min: 3, max: 60 })
    .withMessage('Store name must be between 3 and 60 characters.'),
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('address')
    .isLength({ max: 400 })
    .withMessage('Address cannot exceed 400 characters.')
    .notEmpty()
    .withMessage('Address is required.'),
  body('ownerId')
    .optional({ nullable: true })
    .isInt()
    .withMessage('Owner ID must be an integer.')
];

router.get('/', authenticate, storeController.getStores);
router.get('/:id', authenticate, storeController.getStoreById);
router.post('/', authenticate, authorize('admin'), createStoreRules, validate, storeController.createStore);

module.exports = router;
