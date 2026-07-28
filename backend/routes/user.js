const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route  GET /api/user/me
// @desc   Get own profile
// @access Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  PATCH /api/user/me
// @desc   Update own profile
// @access Private
router.patch('/me', protect, async (req, res) => {
  try {
    const { name, phone, organization, location } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, organization, location },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route  GET /api/user/stats
// @desc   Get user activity stats
// @access Private
router.get('/stats', protect, async (req, res) => {
  try {
    const Food = require('../models/Food');

    let stats = {};

    if (req.user.role === 'donor') {
      const total = await Food.countDocuments({ donor: req.user._id });
      const completed = await Food.countDocuments({ donor: req.user._id, status: 'completed' });
      const active = await Food.countDocuments({ donor: req.user._id, status: 'available' });
      stats = { total, completed, active };
    } else {
      const total = await Food.countDocuments({ acceptedBy: req.user._id });
      const completed = await Food.countDocuments({ acceptedBy: req.user._id, status: 'completed' });
      const active = await Food.countDocuments({ acceptedBy: req.user._id, status: 'accepted' });
      stats = { total, completed, active };
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
