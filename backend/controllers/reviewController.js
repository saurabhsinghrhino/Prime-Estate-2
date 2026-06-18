import Review from '../models/Review.js';
import Property from '../models/Property.js';

// @desc    Add a review for a property
// @route   POST /api/reviews/:propertyId
// @access  Private (Customer)
export const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const propertyId = req.params.propertyId;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      throw new Error('Property listing not found');
    }

    // Check if user already reviewed
    const alreadyReviewed = await Review.findOne({
      property: propertyId,
      user: req.user.id,
    });

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this property');
    }

    const review = await Review.create({
      property: propertyId,
      user: req.user.id,
      rating: Number(rating),
      comment,
      // Default to approved if admin, else pending
      status: req.user.role === 'admin' ? 'approved' : 'pending',
    });

    res.status(201).json({
      success: true,
      data: review,
      message: req.user.role === 'admin' 
        ? 'Review submitted successfully' 
        : 'Review submitted and is pending moderation',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a property
// @route   GET /api/reviews/:propertyId
// @access  Public
export const getPropertyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      property: req.params.propertyId,
      status: 'approved',
    }).populate('user', 'name');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews (for Admin moderation)
// @route   GET /api/reviews
// @access  Private (Admin)
export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email')
      .populate('property', 'title location');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Moderate Review (approve or reject)
// @route   PUT /api/reviews/moderate/:id
// @access  Private (Admin)
export const moderateReview = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status option');
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (Admin / User who wrote it)
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this review');
    }

    await Review.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
