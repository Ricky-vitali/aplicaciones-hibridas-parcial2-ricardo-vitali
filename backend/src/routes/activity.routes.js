const express = require('express');
const { body } = require('express-validator');
const { getAll, getById, create, update, remove } = require('../controllers/activity.controller');
const { protect } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');
const { validate } = require('../middlewares/validate.middleware');

const router = express.Router();

const activityValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
];

router.get('/', getAll);
router.get('/:id', getById);

router.post('/', protect, adminOnly, activityValidation, validate, create);
router.put('/:id', protect, adminOnly, activityValidation, validate, update);
router.delete('/:id', protect, adminOnly, remove);

module.exports = router;
