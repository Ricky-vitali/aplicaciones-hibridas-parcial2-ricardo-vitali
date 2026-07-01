const express = require('express');
const { body } = require('express-validator');
const {
  create,
  getMyReservations,
  getAll,
  getById,
  cancel,
  remove,
} = require('../controllers/reservation.controller');
const { protect } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');
const { validate } = require('../middlewares/validate.middleware');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('activityId').notEmpty().withMessage('Activity ID is required').isMongoId().withMessage('Invalid activity ID'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  ],
  validate,
  create
);

router.get('/my-reservations', protect, getMyReservations);
router.get('/', protect, adminOnly, getAll);
router.get('/:id', protect, getById);
router.patch('/:id/cancel', protect, cancel);
router.delete('/:id', protect, remove);

module.exports = router;
