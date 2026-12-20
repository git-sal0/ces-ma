const router = require('express').Router();
const ctrl = require('../controllers/concoursController');
const quiz = require('../controllers/quizController');
const { requireAuth, requireAdmin, requirePerm } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

// Public
router.get('/', wrap(ctrl.list));
router.get('/meta/filters', wrap(ctrl.filters));
router.get('/:id', wrap(ctrl.getOne));
router.get('/:id/quiz', wrap(quiz.get));

// Logged-in users
router.post('/:id/comments', requireAuth, wrap(ctrl.addComment));
router.post('/:id/quiz', requireAuth, wrap(quiz.generate));

// Admin only
router.post('/', requireAuth, requireAdmin, requirePerm('exams.manage'), wrap(ctrl.create));
router.put('/:id', requireAuth, requireAdmin, requirePerm('exams.manage'), wrap(ctrl.update));
router.delete('/:id', requireAuth, requireAdmin, requirePerm('exams.manage'), wrap(ctrl.remove));
router.delete('/:id/quiz', requireAuth, requireAdmin, requirePerm('exams.manage'), wrap(quiz.remove));
router.delete('/:id/comments/:commentId', requireAuth, requireAdmin, requirePerm('comments.moderate'), wrap(ctrl.deleteComment));

module.exports = router;