const express = require('express');
const { z } = require('zod');
const {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug
} = require('../controllers/bugs.controller');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const tagSchema = z.object({
  value: z.string().min(1, 'Tag value is required').max(20, 'Tag too long'),
  source: z.enum(['AI', 'User'])
});

const createBugSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().min(1, 'Description is required').max(2000, 'Description too long'),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Open', 'In Progress', 'Resolved', 'Closed']).optional(),
  assignedTo: z.string().optional().nullable(),
  tags: z.array(tagSchema).optional().default([]),
  dueDate: z.string().datetime().optional().nullable()
});

const updateBugSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  description: z.string().min(1, 'Description is required').max(2000, 'Description too long').optional(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  status: z.enum(['Open', 'In Progress', 'Resolved', 'Closed']).optional(),
  assignedTo: z.string().optional().nullable(),
  tags: z.array(tagSchema).optional(),
  dueDate: z.string().datetime().optional().nullable()
});

router.get('/', auth, getBugs);
router.get('/:id', auth, getBugById);
router.post('/', auth, validate(createBugSchema), createBug);
router.patch('/:id', auth, validate(updateBugSchema), updateBug);
router.delete('/:id', auth, deleteBug);

module.exports = router;