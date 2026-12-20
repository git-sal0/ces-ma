const router = require('express').Router();
const ctrl = require('../controllers/ecolesController');
const { requireAuth, requireAdmin, requirePerm } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

router.get('/', wrap(ctrl.list));
router.get('/types', wrap(ctrl.types));

router.post('/', requireAuth, requireAdmin, requirePerm('schools.manage'), wrap(ctrl.create));
router.put('/:id', requireAuth, requireAdmin, requirePerm('schools.manage'), wrap(ctrl.update));
router.delete('/:id', requireAuth, requireAdmin, requirePerm('schools.manage'), wrap(ctrl.remove));

module.exports = router;