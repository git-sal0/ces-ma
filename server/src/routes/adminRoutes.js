const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { requireAuth, requireAdmin, requirePerm } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

router.use(requireAuth, requireAdmin);

router.get('/team', requirePerm('team.manage'), wrap(ctrl.listTeam));
router.post('/team', requirePerm('team.manage'), wrap(ctrl.inviteMember));
router.patch('/team/:id', requirePerm('team.manage'), wrap(ctrl.updateMember));
router.delete('/team/:id', requirePerm('team.manage'), wrap(ctrl.removeMember));
router.put('/roles', requirePerm('roles.edit'), wrap(ctrl.updateRolePerms));

router.get('/settings', requirePerm('settings.edit'), wrap(ctrl.getSettings));
router.put('/settings', requirePerm('settings.edit'), wrap(ctrl.saveSettings));

router.get('/activity', requirePerm('activity.view'), wrap(ctrl.listActivity));
router.delete('/activity', requirePerm('team.manage'), wrap(ctrl.clearActivity));

module.exports = router;