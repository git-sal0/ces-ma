const router = require('express').Router();
const ctrl = require('../controllers/searchController');
const wrap = require('../utils/asyncHandler');

router.get('/', wrap(ctrl.search));

module.exports = router;