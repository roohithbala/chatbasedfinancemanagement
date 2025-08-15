const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  splitBetween: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    amount: Number,
    status: {
      type: String,
      enum: ['PENDING', 'PAID'],
      default: 'PENDING'
    }
  }],
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
  },
  description: String,
  date: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Bill', billSchema);
