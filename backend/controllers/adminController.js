import User from '../models/User.js';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import VisitSchedule from '../models/VisitSchedule.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import { sendNotification } from '../utils/socketHandler.js';

// @desc    Get global analytics/statistics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
export const getGlobalAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalOwners = await User.countDocuments({ role: 'owner' });
    
    const totalProperties = await Property.countDocuments();
    const approvedProperties = await Property.countDocuments({ status: 'approved' });
    const pendingProperties = await Property.countDocuments({ status: 'pending' });
    
    const totalEnquiries = await Enquiry.countDocuments();
    const totalVisits = await VisitSchedule.countDocuments();
    const totalReviews = await Review.countDocuments();

    // Sum view counts across all properties
    const propertyViewsObj = await Property.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$views' } } },
    ]);
    const totalViews = propertyViewsObj[0]?.totalViews || 0;

    res.status(200).json({
      success: true,
      analytics: {
        users: { total: totalUsers, customers: totalCustomers, owners: totalOwners },
        properties: { total: totalProperties, approved: approvedProperties, pending: pendingProperties },
        enquiries: totalEnquiries,
        visits: totalVisits,
        reviews: totalReviews,
        views: totalViews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle block/unblock a user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin)
export const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Cannot block/unblock an administrator account');
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User has been successfully ${user.isBlocked ? 'blocked' : 'unblocked'}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
export const changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'owner', 'admin'].includes(role)) {
      res.status(400);
      throw new Error('Invalid role specified');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Reject property listing
// @route   PUT /api/admin/properties/:id/status
// @access  Private (Admin)
export const updateListingStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status configuration');
    }

    const property = await Property.findById(req.params.id).populate('owner');
    if (!property) {
      res.status(404);
      throw new Error('Property listing not found');
    }

    property.status = status;
    await property.save();

    // Notify the owner
    const msgText = `Your property listing "${property.title}" has been ${status} by administrators.`;
    const notification = await Notification.create({
      recipient: property.owner._id,
      type: 'listing_approval',
      message: msgText,
    });

    sendNotification(property.owner._id, {
      _id: notification._id,
      type: 'listing_approval',
      message: msgText,
      createdAt: notification.createdAt,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      message: `Property listing ${status} successfully`,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};
