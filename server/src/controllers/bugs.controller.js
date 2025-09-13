const Bug = require('../models/Bug');
const { generateTags } = require('../services/ai.service');
const { sendBugAssignmentEmail, sendBugStatusUpdateEmail } = require('../services/email.service');
const { successResponse, errorResponse } = require('../utils/responses');
const { paginate, paginateResults } = require('../utils/pagination');

const getBugs = async (req, res) => {
  try {
    const { page, pageSize, sort, status, severity, assignedTo, tags, dateFrom, dateTo } = req.query;
    const { page: normalizedPage, pageSize: normalizedPageSize, skip } = paginate(page, pageSize);

    let query = {
      $or: [
        { createdBy: req.user._id },
        { assignedTo: req.user._id }
      ]
    };

    if (status) {
      const statusArray = status.split(',').map(s => s.trim());
      query.status = { $in: statusArray };
    }

    if (severity) {
      const severityArray = severity.split(',').map(s => s.trim());
      query.severity = { $in: severityArray };
    }

    if (assignedTo) {
      query.assignedTo = assignedTo === 'unassigned' ? null : assignedTo;
    }

    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim());
      query['tags.value'] = { $in: tagArray };
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }

    let sortQuery = { createdAt: -1 };
    if (sort) {
      const [field, order] = sort.split(':');
      const allowedFields = ['createdAt', 'severity', 'status', 'title', 'dueDate'];
      if (allowedFields.includes(field)) {
        sortQuery = { [field]: order === 'desc' ? -1 : 1 };
      }
    }

    const [bugs, total] = await Promise.all([
      Bug.find(query)
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .populate('assignedTo', 'name email')
        .skip(skip)
        .limit(normalizedPageSize)
        .sort(sortQuery),
      Bug.countDocuments(query)
    ]);

    const result = paginateResults(bugs, total, normalizedPage, normalizedPageSize);

    res.json(successResponse(result, 'Bugs retrieved successfully'));
  } catch (error) {
    console.error('Error fetching bugs:', error);
    res.status(500).json(errorResponse('Failed to get bugs', 500));
  }
};

const getBugById = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!bug) {
      return res.status(404).json(errorResponse('Bug not found', 404));
    }

    res.json(successResponse(bug, 'Bug retrieved successfully'));
  } catch (error) {
    res.status(500).json(errorResponse('Failed to get bug', 500));
  }
};

const createBug = async (req, res) => {
  try {
    const aiTags = await generateTags(req.body.title, req.body.description);

    const userTags = req.body.tags || [];
    const allTags = [...userTags, ...aiTags];

    const bugData = {
      ...req.body,
      tags: allTags,
      createdBy: req.user._id,
      updatedBy: req.user._id
    };

    const bug = new Bug(bugData);
    await bug.save();

    await bug.populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);

    // Send assignment email if bug is created with an assignedTo user
    if (bug.assignedTo) {
      sendBugAssignmentEmail(bug.assignedTo, bug).catch(err =>
        console.error('Failed to send assignment email:', err)
      );
    }

    res.status(201).json(successResponse(bug, 'Bug created successfully', 201));
  } catch (error) {
    console.error('Error creating bug:', error);
    res.status(500).json(errorResponse('Failed to create bug', 500));
  }
};

const updateBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id).populate('assignedTo', 'name email');

    if (!bug) {
      return res.status(404).json(errorResponse('Bug not found', 404));
    }

    const canUpdate = bug.createdBy.toString() === req.user._id.toString() ||
                     (bug.assignedTo && bug.assignedTo.toString() === req.user._id.toString()) ||
                     req.user.role === 'admin';

    if (!canUpdate) {
      return res.status(403).json(errorResponse('Access denied', 403));
    }

    const oldStatus = bug.status;
    const oldAssignedTo = bug.assignedTo;

    const updateData = {
      ...req.body,
      updatedBy: req.user._id
    };

    const updatedBug = await Bug.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);

    // Send notifications for assignment changes
    if (req.body.assignedTo && (!oldAssignedTo || oldAssignedTo._id.toString() !== req.body.assignedTo)) {
      if (updatedBug.assignedTo) {
        sendBugAssignmentEmail(updatedBug.assignedTo, updatedBug).catch(err =>
          console.error('Failed to send assignment email:', err)
        );
      }
    }

    // Send notifications for status changes
    if (req.body.status && req.body.status !== oldStatus) {
      if (updatedBug.assignedTo) {
        sendBugStatusUpdateEmail(updatedBug.assignedTo, updatedBug, oldStatus).catch(err =>
          console.error('Failed to send status update email:', err)
        );
      }
    }

    res.json(successResponse(updatedBug, 'Bug updated successfully'));
  } catch (error) {
    console.error('Error updating bug:', error);
    res.status(500).json(errorResponse('Failed to update bug', 500));
  }
};

const deleteBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json(errorResponse('Bug not found', 404));
    }

    const canDelete = bug.createdBy.toString() === req.user._id.toString() ||
                     req.user.role === 'admin';

    if (!canDelete) {
      return res.status(403).json(errorResponse('Access denied', 403));
    }

    await Bug.findByIdAndDelete(req.params.id);

    res.status(204).json();
  } catch (error) {
    console.error('Error deleting bug:', error);
    res.status(500).json(errorResponse('Failed to delete bug', 500));
  }
};

module.exports = {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug
};