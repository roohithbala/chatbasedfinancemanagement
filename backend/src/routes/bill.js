const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Bill = require('../models/Bill');
const Message = require('../models/Message');
const natural = require('natural');

// Create a new bill
router.post('/', auth, async (req, res) => {
  try {
    const { amount, splitBetween, groupId, title, description } = req.body;
    
    const bill = new Bill({
      title,
      amount,
      paidBy: req.user._id,
      splitBetween: splitBetween.map(user => ({
        user: user.id,
        amount: user.amount,
        status: 'PENDING'
      })),
      groupId,
      description
    });

    await bill.save();

    // Create a bill message in the chat
    const message = new Message({
      sender: req.user._id,
      content: `Created a new bill: ${title} - $${amount}`,
      type: 'BILL_SPLIT',
      billId: bill._id,
      groupId
    });

    await message.save();

    res.status(201).json({ bill, message });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Process natural language bill creation
router.post('/process-text', auth, async (req, res) => {
  try {
    const { text, groupId } = req.body;
    
    // Basic NLP to extract amount and split information
    const tokenizer = new natural.WordTokenizer();
    const tokens = tokenizer.tokenize(text.toLowerCase());
    
    // Extract amount
    const amountMatch = text.match(/\$?(\d+(\.\d{2})?)/);
    if (!amountMatch) {
      return res.status(400).json({ message: 'No amount found in the message' });
    }
    
    const amount = parseFloat(amountMatch[1]);
    
    // Extract split type (equal or custom)
    const isEqualSplit = tokens.includes('equally') || tokens.includes('equal');
    
    // Get group members
    const group = await Group.findById(groupId).populate('members');
    const memberCount = group.members.length;
    
    let splitBetween = [];
    if (isEqualSplit) {
      const splitAmount = amount / memberCount;
      splitBetween = group.members.map(member => ({
        user: member._id,
        amount: splitAmount,
        status: member._id.equals(req.user._id) ? 'PAID' : 'PENDING'
      }));
    }
    // TODO: Add custom split handling
    
    const bill = new Bill({
      title: 'Bill from chat',
      amount,
      paidBy: req.user._id,
      splitBetween,
      groupId,
      description: text
    });

    await bill.save();

    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get bills for a group
router.get('/group/:groupId', auth, async (req, res) => {
  try {
    const bills = await Bill.find({ groupId: req.params.groupId })
      .populate('paidBy', 'username')
      .populate('splitBetween.user', 'username')
      .sort({ createdAt: -1 });
    
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mark bill as paid
router.patch('/:billId/pay', auth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.billId);
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const userSplit = bill.splitBetween.find(split => 
      split.user.toString() === req.user._id.toString()
    );

    if (!userSplit) {
      return res.status(400).json({ message: 'User not part of this bill' });
    }

    userSplit.status = 'PAID';
    await bill.save();

    // Create a payment message in the chat
    const message = new Message({
      sender: req.user._id,
      content: `Marked payment of $${userSplit.amount} as paid`,
      type: 'PAYMENT_REQUEST',
      billId: bill._id,
      groupId: bill.groupId
    });

    await message.save();

    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
