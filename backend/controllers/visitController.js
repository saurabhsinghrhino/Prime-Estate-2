import VisitSchedule from '../models/VisitSchedule.js';
import Property from '../models/Property.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/emailService.js';
import { getScheduleVisitTemplate } from '../utils/emailTemplates.js';
import { sendNotification } from '../utils/socketHandler.js';

// @desc    Schedule a property visit
// @route   POST /api/visits
// @access  Private (Customer)
export const scheduleVisit = async (req, res, next) => {
  try {
    const { propertyId, date, timeSlot } = req.body;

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

    const visit = await VisitSchedule.create({
      property: propertyId,
      customer: req.user.id,
      owner: owner._id,
      date,
      timeSlot,
    });

    // Notify property owner (DB notification)
    const msgText = `${req.user.name} scheduled a viewing for "${property.title}"`;
    const notification = await Notification.create({
      recipient: owner._id,
      sender: req.user.id,
      type: 'visit_schedule',
      message: msgText,
    });

    // Socket.io emit
    sendNotification(owner._id, {
      _id: notification._id,
      type: 'visit_schedule',
      message: msgText,
      createdAt: notification.createdAt,
      isRead: false,
    });

    // Email owner
    const emailHtml = getScheduleVisitTemplate(
      owner.name,
      req.user.name,
      { date, timeSlot },
      property.title
    );
    await sendEmail({
      to: owner.email,
      subject: `Prime Estate: Viewing Request from ${req.user.name}`,
      html: emailHtml,
    });

    res.status(201).json({
      success: true,
      data: visit,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get owner's schedules
// @route   GET /api/visits/owner
// @access  Private (Owner / Admin)
export const getOwnerVisits = async (req, res, next) => {
  try {
    const visits = await VisitSchedule.find({ owner: req.user.id })
      .populate('property', 'title price location images')
      .populate('customer', 'name email phoneNumber')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's schedules
// @route   GET /api/visits/customer
// @access  Private (Customer)
export const getCustomerVisits = async (req, res, next) => {
  try {
    const visits = await VisitSchedule.find({ customer: req.user.id })
      .populate('property', 'title price location images')
      .populate('owner', 'name email phoneNumber')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update schedule status (Approve / Reject)
// @route   PUT /api/visits/:id
// @access  Private (Owner / Admin)
export const updateVisitStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved', 'rejected', 'completed'
    let visit = await VisitSchedule.findById(req.params.id)
      .populate('property')
      .populate('customer');

    if (!visit) {
      res.status(404);
      throw new Error('Visit schedule not found');
    }

    if (visit.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this viewing request');
    }

    visit.status = status;
    await visit.save();

    // Notify customer
    const msgText = `Your visit request for "${visit.property.title}" has been ${status}`;
    const notification = await Notification.create({
      recipient: visit.customer._id,
      sender: req.user.id,
      type: 'visit_schedule',
      message: msgText,
    });

    // Socket.io emit
    sendNotification(visit.customer._id, {
      _id: notification._id,
      type: 'visit_schedule',
      message: msgText,
      createdAt: notification.createdAt,
      isRead: false,
    });

    // Email client
    await sendEmail({
      to: visit.customer.email,
      subject: `Prime Estate: Viewing Request Update`,
      html: `
        <h2>Viewing Request Update</h2>
        <p>Hello ${visit.customer.name},</p>
        <p>The viewing request you scheduled for <strong>${visit.property.title}</strong> has been updated to: <strong>${status.toUpperCase()}</strong>.</p>
        <p>Details:</p>
        <ul>
          <li>Date: ${new Date(visit.date).toDateString()}</li>
          <li>Time Slot: ${visit.timeSlot}</li>
        </ul>
        <p>Check your dashboard for details or to contact the property owner.</p>
      `,
    });

    res.status(200).json({
      success: true,
      data: visit,
    });
  } catch (error) {
    next(error);
  }
};
