const Bug = require('../models/Bug');
const { generateTags } = require('../services/ai.service');
const { successResponse, errorResponse } = require('../utils/responses');

const regenerateAITags = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json(errorResponse('Bug not found', 404));
    }

    const canUpdate = bug.createdBy.toString() === req.user._id.toString() ||
                     (bug.assignedTo && bug.assignedTo.toString() === req.user._id.toString()) ||
                     req.user.role === 'admin';

    if (!canUpdate) {
      return res.status(403).json(errorResponse('Access denied', 403));
    }

    const aiTags = await generateTags(bug.title, bug.description);

    const userTags = bug.tags.filter(tag => tag.source === 'User');
    const newTags = [...userTags, ...aiTags];

    bug.tags = newTags;
    bug.updatedBy = req.user._id;
    await bug.save();

    await bug.populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);

    res.json(successResponse(bug, 'AI tags regenerated successfully'));
  } catch (error) {
    console.error('Error regenerating AI tags:', error);
    res.status(500).json(errorResponse('Failed to regenerate AI tags', 500));
  }
};

module.exports = {
  regenerateAITags
};