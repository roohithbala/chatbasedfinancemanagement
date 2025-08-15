const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Group = require('../models/Group');
const natural = require('natural');

// Create a new group or direct chat
router.post('/group', auth, async (req, res) => {
  try {
    const { name, members, type } = req.body;
    
    const group = new Group({
      name,
      members: [...members, req.user._id],
      admins: [req.user._id],
      type
    });

    await group.save();
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's groups
router.get('/groups', auth, async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id
    }).populate('members', 'username email');
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send message
router.post('/message', auth, async (req, res) => {
  try {
    const { content, groupId } = req.body;
    
    // Simple NLP to detect bill splitting intent
    const tokenizer = new natural.WordTokenizer();
    const tokens = tokenizer.tokenize(content.toLowerCase());
    
    let type = 'TEXT';
    if (tokens.some(token => ['split', 'bill', 'pay', 'share'].includes(token))) {
      type = 'BILL_SPLIT';
    }

    const message = new Message({
      sender: req.user._id,
      content,
      type,
      groupId
    });

    await message.save();
    
    // If it's a bill split message, we'll handle it differently
    if (type === 'BILL_SPLIT') {
      // TODO: Implement bill splitting logic
      // This will be handled by the bill routes
    }

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get messages for a group
router.get('/messages/:groupId', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      groupId: req.params.groupId
    })
    .populate('sender', 'username')
    .populate('billId')
    .sort({ createdAt: -1 })
    .limit(50);
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
