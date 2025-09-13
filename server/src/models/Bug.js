const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  value: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },
  source: {
    type: String,
    enum: ['AI', 'User'],
    required: true
  }
}, { _id: false });

const bugSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
    default: 'Open'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  tags: [tagSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dueDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

bugSchema.index({ createdAt: -1 });
bugSchema.index({ severity: 1 });
bugSchema.index({ status: 1 });
bugSchema.index({ assignedTo: 1 });
bugSchema.index({ 'tags.value': 1 });
bugSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Bug', bugSchema);