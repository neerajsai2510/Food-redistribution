const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Food title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
    },
    foodType: {
      type: String,
      enum: ['veg', 'non-veg', 'both'],
      required: [true, 'Food type is required'],
    },
    expiryTime: {
      type: Date,
      required: [true, 'Expiry time is required'],
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      address: { type: String, required: [true, 'Address is required'] },
      lat: { type: Number },
      lng: { type: Number },
    },
    status: {
      type: String,
      enum: ['available', 'accepted', 'completed', 'expired'],
      default: 'available',
    },
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual: is this listing urgent? (expiring within 2 hours)
foodSchema.virtual('isUrgent').get(function () {
  const twoHoursFromNow = new Date(Date.now() + 2 * 60 * 60 * 1000);
  return this.expiryTime <= twoHoursFromNow && this.status === 'available';
});

foodSchema.set('toJSON', { virtuals: true });
foodSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Food', foodSchema);
