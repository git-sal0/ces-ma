const router = require('express').Router();
const ctrl = require('../controllers/filieresController');
const { requireAuth, requireAdmin, requirePerm } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

router.get('/', wrap(ctrl.list));

router.post('/', requireAuth, requireAdmin, requirePerm('filieres.manage'), wrap(ctrl.create));
router.put('/:id', requireAuth, requireAdmin, requirePerm('filieres.manage'), wrap(ctrl.update));
router.delete('/:id', requireAuth, requireAdmin, requirePerm('filieres.manage'), wrap(ctrl.remove));

module.exports = router;