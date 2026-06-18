import SupportTicket from '../models/SupportTicket.js';
import Notification from '../models/Notification.js';
import { sendNotification } from '../utils/socketHandler.js';

// @desc    Create a support ticket
// @route   POST /api/support
// @access  Private (Customer)
export const createTicket = async (req, res, next) => {
  try {
    const { subject, message } = req.body;

    const ticket = await SupportTicket.create({
      customer: req.user.id,
      subject,
      message,
      messages: [
        {
          sender: req.user.id,
          message,
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's support tickets
// @route   GET /api/support/customer
// @access  Private (Customer)
export const getCustomerTickets = async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find({ customer: req.user.id }).sort('-createdAt');
    res.status(200).json({
      success: true,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all support tickets (Admin view)
// @route   GET /api/support/admin
// @access  Private (Admin)
export const getAdminTickets = async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find()
      .populate('customer', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ticket details
// @route   GET /api/support/:id
// @access  Private
export const getTicketDetails = async (req, res, next) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('messages.sender', 'name role');

    if (!ticket) {
      res.status(404);
      throw new Error('Support ticket not found');
    }

    // Auth check: Admin or the owner of the ticket
    if (ticket.customer._id.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to access this ticket');
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to support ticket / Live chat update
// @route   POST /api/support/:id/reply
// @access  Private
export const replyTicket = async (req, res, next) => {
  try {
    const { message } = req.body;
    let ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      res.status(404);
      throw new Error('Support ticket not found');
    }

    if (ticket.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized');
    }

    // Append message
    ticket.messages.push({
      sender: req.user.id,
      message,
    });

    // Update status based on reply
    if (req.user.role === 'admin') {
      ticket.status = 'in_progress';

      // Notify customer of agent reply
      const msgText = `Support Ticket reply received regarding "${ticket.subject}"`;
      const notification = await Notification.create({
        recipient: ticket.customer,
        sender: req.user.id,
        type: 'chat',
        message: msgText,
      });

      sendNotification(ticket.customer, {
        _id: notification._id,
        type: 'chat',
        message: msgText,
        createdAt: notification.createdAt,
        isRead: false,
      });
    }

    await ticket.save();

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve support ticket
// @route   PUT /api/support/:id/resolve
// @access  Private (Admin)
export const resolveTicket = async (req, res, next) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );

    if (!ticket) {
      res.status(404);
      throw new Error('Ticket not found');
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};
