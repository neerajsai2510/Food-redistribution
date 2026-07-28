const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const { protect, authorizeRoles } = require('../middleware/auth');

// @route  POST /api/food
// @desc   Create a new food listing
// @access Private (donor only)
router.post('/', protect, authorizeRoles('donor'), async (req, res) => {
  try {
    const { title, description, quantity, foodType, expiryTime, location, image } = req.body;

    const food = await Food.create({
      title,
      description,
      quantity,
      foodType,
      expiryTime,
      location,
      image,
      donor: req.user._id,
    });

    const populated = await food.populate('donor', 'name email organization phone');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route  GET /api/food
// @desc   Get all available food listings (with optional filters)
// @access Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, foodType, search } = req.query;

    const filter = {};

    // Donors see their own listings; NGOs/volunteers see available ones
    if (req.user.role === 'donor') {
      filter.donor = req.user._id;
    } else {
      filter.status = status || 'available';
    }

    if (foodType) filter.foodType = foodType;
    if (search) filter.title = { $regex: search, $options: 'i' };

    // Auto-expire old listings
    await Food.updateMany(
      { status: 'available', expiryTime: { $lt: new Date() } },
      { status: 'expired' }
    );

    const foods = await Food.find(filter)
      .populate('donor', 'name email organization phone location')
      .populate('acceptedBy', 'name email organization phone')
      .sort({ createdAt: -1 });

    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/food/:id
// @desc   Get single food listing
// @access Private
router.get('/:id', protect, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id)
      .populate('donor', 'name email organization phone location')
      .populate('acceptedBy', 'name email organization phone');

    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }

    res.json(food);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  PATCH /api/food/:id/accept
// @desc   NGO or volunteer accepts a food listing
// @access Private (ngo, volunteer)
router.patch('/:id/accept', protect, authorizeRoles('ngo', 'volunteer'), async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }

    if (food.status !== 'available') {
      return res.status(400).json({ message: `Listing is already ${food.status}` });
    }

    food.status = 'accepted';
    food.acceptedBy = req.user._id;
    food.acceptedAt = new Date();
    await food.save();

    const updated = await Food.findById(food._id)
      .populate('donor', 'name email organization phone location')
      .populate('acceptedBy', 'name email organization phone');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  PATCH /api/food/:id/complete
// @desc   Mark food pickup as completed
// @access Private (ngo, volunteer, donor)
router.patch('/:id/complete', protect, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }

    if (food.status !== 'accepted') {
      return res.status(400).json({ message: 'Listing must be accepted before completing' });
    }

    // Only the donor or the accepted NGO can mark it complete
    const isDonor = food.donor.toString() === req.user._id.toString();
    const isAcceptor = food.acceptedBy?.toString() === req.user._id.toString();

    if (!isDonor && !isAcceptor) {
      return res.status(403).json({ message: 'Not authorized to complete this listing' });
    }

    food.status = 'completed';
    food.completedAt = new Date();
    await food.save();

    const updated = await Food.findById(food._id)
      .populate('donor', 'name email organization phone')
      .populate('acceptedBy', 'name email organization phone');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  DELETE /api/food/:id
// @desc   Delete a food listing (donor only)
// @access Private (donor)
router.delete('/:id', protect, authorizeRoles('donor'), async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }

    if (food.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await food.deleteOne();
    res.json({ message: 'Food listing removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
