import Enquiry from '../models/Enquiry.js';
import Property from '../models/Property.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/emailService.js';
import { getPropertyEnquiryTemplate } from '../utils/emailTemplates.js';
import { sendNotification } from '../utils/socketHandler.js';

// @desc    Submit a property enquiry
// @route   POST /api/enquiries
// @access  Private (Customer)
export const createEnquiry = async (req, res, next) => {
  try {
    const { name, email, phone, message, propertyId } = req.body;

    // Verify property exists
    const property = await Property.findById(propertyId).populate('owner');
    if (!property) {
      res.status(404);
      throw new Error('Property listing not found');
    }

    const owner = property.owner;
    if (!owner) {
      res.status(400);
      throw new Error('Property owner not found');
    }

    // Create enquiry
    const enquiry = await Enquiry.create({
      name,
      email,
      phone,
      message,
      property: propertyId,
      customer: req.user.id,
      owner: owner._id,
    });

    // Create system notification for property owner
    const notificationMessage = `New property enquiry on "${property.title}" from ${name}`;
    const notification = await Notification.create({
      recipient: owner._id,
      sender: req.user.id,
      type: 'enquiry',
      message: notificationMessage,
    });

    // Emit live socket.io notification to owner
    sendNotification(owner._id, {
      _id: notification._id,
      type: 'enquiry',
      message: notificationMessage,
      createdAt: notification.createdAt,
      isRead: false,
    });

    // Send email to owner
    const emailHtml = getPropertyEnquiryTemplate(
      owner.name,
      { name, email, phone, message },
      { title: property.title, price: property.price, location: property.location }
    );
    await sendEmail({
      to: owner.email,
      subject: `Prime Estate: New Enquiry from ${name}`,
      html: emailHtml,
    });

    res.status(201).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get owner's enquiries (listings they own)
// @route   GET /api/enquiries/owner
// @access  Private (Owner / Admin)
export const getOwnerEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ owner: req.user.id })
      .populate('property', 'title price location images')
      .populate('customer', 'name email phoneNumber')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's submitted enquiries (enquiry history)
// @route   GET /api/enquiries/customer
// @access  Private (Customer)
export const getCustomerEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ customer: req.user.id })
      .populate('property', 'title price location images')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update enquiry status (replying/closing)
// @route   PUT /api/enquiries/:id
// @access  Private (Owner / Admin)
export const updateEnquiryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      res.status(404);
      throw new Error('Enquiry not found');
    }

    if (enquiry.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to manage this enquiry');
    }

    enquiry.status = status;
    await enquiry.save();

    res.status(200).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};
