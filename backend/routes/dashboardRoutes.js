const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');

const router = express.Router();

router.get('/admin', authenticate, authorize('admin'), dashboardController.getAdminDashboard);
router.get('/owner', authenticate, authorize('owner'), dashboardController.getOwnerDashboard);

module.exports = router;
