const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

router.post('/login', wrap(ctrl.login));
router.post('/admin/login', wrap(ctrl.adminLogin));
router.post('/register', wrap(ctrl.register));
router.get('/me', requireAuth, ctrl.me);

module.exports = router;
