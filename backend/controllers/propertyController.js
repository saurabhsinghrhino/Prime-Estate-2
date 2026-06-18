import Property from '../models/Property.js';
import User from '../models/User.js';
import Enquiry from '../models/Enquiry.js';
import VisitSchedule from '../models/VisitSchedule.js';

// @desc    Get all properties (with filters, sorting, search, pagination)
// @route   GET /api/properties
// @access  Public
export const getProperties = async (req, res, next) => {
  try {
    let query = { status: 'approved' }; // default only show approved listings

    // For admins or owners requesting all, let them see their own or everything
    if (req.query.showAll === 'true' && req.user && (req.user.role === 'admin' || req.user.role === 'owner')) {
      delete query.status;
      if (req.user.role === 'owner') {
        query.owner = req.user.id;
      }
    }

    // Filters
    // 1. Search Query / Location
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { location: { $regex: req.query.search, $options: 'i' } },
      ];
    } else if (req.query.location) {
      query.location = { $regex: req.query.location, $options: 'i' };
    }

    // 2. Property Type
    if (req.query.type && req.query.type !== 'all') {
      query.type = req.query.type;
    }

    // 3. Price Range
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // 4. Bedrooms
    if (req.query.bedrooms && req.query.bedrooms !== 'any') {
      query.bedrooms = Number(req.query.bedrooms);
    }

    // 5. Bathrooms
    if (req.query.bathrooms && req.query.bathrooms !== 'any') {
      query.bathrooms = Number(req.query.bathrooms);
    }

    // 6. Area Size (sqft)
    if (req.query.minArea || req.query.maxArea) {
      query.areaSize = {};
      if (req.query.minArea) query.areaSize.$gte = Number(req.query.minArea);
      if (req.query.maxArea) query.areaSize.$lte = Number(req.query.maxArea);
    }

    // Build Mongoose Query
    let propertiesPromise = Property.find(query).populate('owner', 'name email phoneNumber');

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort;
      if (sortBy === 'price_asc') {
        propertiesPromise = propertiesPromise.sort('price');
      } else if (sortBy === 'price_desc') {
        propertiesPromise = propertiesPromise.sort('-price');
      } else if (sortBy === 'newest') {
        propertiesPromise = propertiesPromise.sort('-createdAt');
      } else if (sortBy === 'size_desc') {
        propertiesPromise = propertiesPromise.sort('-areaSize');
      }
    } else {
      propertiesPromise = propertiesPromise.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 6;
    const startIndex = (page - 1) * limit;
    const total = await Property.countDocuments(query);

    propertiesPromise = propertiesPromise.skip(startIndex).limit(limit);

    // Execute query
    const properties = await propertiesPromise;

    // Pagination result
    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
    };

    res.status(200).json({
      success: true,
      count: properties.length,
      pagination,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property details
// @route   GET /api/properties/:id
// @access  Public
export const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name email phoneNumber')
      .populate({
        path: 'reviews',
        match: { status: 'approved' },
        populate: { path: 'user', select: 'name' },
      });

    if (!property) {
      res.status(404);
      throw new Error('Property listing not found');
    }

    // Increment views for analytics (non-blocking)
    property.views = (property.views || 0) + 1;
    await property.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new property listing
// @route   POST /api/properties
// @access  Private (Owner / Admin)
export const createProperty = async (req, res, next) => {
  try {
    const {
      title,
      description,
      price,
      location,
      type,
      bedrooms,
      bathrooms,
      areaSize,
      amenities,
    } = req.body;

    // Convert amenities from string if sent as JSON string or comma-separated
    let parsedAmenities = amenities;
    if (typeof amenities === 'string') {
      try {
        parsedAmenities = JSON.parse(amenities);
      } catch (e) {
        parsedAmenities = amenities.split(',').map((a) => a.trim());
      }
    }

    // Get uploaded images
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        // If local disk fallback is used
        const fileUrl = file.path.startsWith('public')
          ? `${process.env.BACKEND_URL || 'http://localhost:5001'}/${file.path.replace('public/', '')}`
          : file.path; // Cloudinary URL

        images.push({
          url: fileUrl,
          publicId: file.filename || '',
        });
      });
    }

    // Check if at least 1 image is uploaded, if not provide default elegant images as fallbacks
    if (images.length === 0) {
      images.push({
        url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
        publicId: 'default_real_estate_luxury',
      });
    }

    const property = await Property.create({
      title,
      description,
      price: Number(price),
      location,
      type,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      areaSize: Number(areaSize),
      amenities: parsedAmenities || [],
      images,
      owner: req.user.id,
      status: req.user.role === 'admin' ? 'approved' : 'pending', // Admins bypass moderation
    });

    res.status(201).json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update property listing
// @route   PUT /api/properties/:id
// @access  Private (Owner / Admin)
export const updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      res.status(404);
      throw new Error('Property not found');
    }

    // Make sure user is property owner or admin
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to edit this listing');
    }

    // Handle new uploads if any
    const updatedImages = [...property.images];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        const fileUrl = file.path.startsWith('public')
          ? `${process.env.BACKEND_URL || 'http://localhost:5001'}/${file.path.replace('public/', '')}`
          : file.path;
        updatedImages.push({
          url: fileUrl,
          publicId: file.filename || '',
        });
      });
    }

    const updateFields = { ...req.body };
    if (req.files && req.files.length > 0) {
      updateFields.images = updatedImages;
    }

    // If amenities was sent as string or array
    if (updateFields.amenities && typeof updateFields.amenities === 'string') {
      try {
        updateFields.amenities = JSON.parse(updateFields.amenities);
      } catch (e) {
        updateFields.amenities = updateFields.amenities.split(',').map((a) => a.trim());
      }
    }

    // Owners re-submitting changes puts it back to pending status for Admin approval
    if (req.user.role !== 'admin') {
      updateFields.status = 'pending';
    }

    property = await Property.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete property listing
// @route   DELETE /api/properties/:id
// @access  Private (Owner / Admin)
export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      res.status(404);
      throw new Error('Property not found');
    }

    // Make sure user is owner or admin
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this listing');
    }

    // Note: If using Cloudinary in production, we could trigger image deletion via Cloudinary API using publicId
    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Property listing deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get owner's listings
// @route   GET /api/properties/my-listings
// @access  Private (Owner / Admin)
export const getOwnerProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user.id }).sort('-createdAt');
    res.status(200).json({
      success: true,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get property analytics for owner dashboard
// @route   GET /api/properties/analytics/:id
// @access  Private (Owner / Admin)
export const getPropertyAnalytics = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      res.status(404);
      throw new Error('Property not found');
    }

    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized');
    }

    const totalEnquiries = await Enquiry.countDocuments({ property: property._id });
    const totalVisits = await VisitSchedule.countDocuments({ property: property._id });

    res.status(200).json({
      success: true,
      analytics: {
        views: property.views || 0,
        enquiries: totalEnquiries,
        visits: totalVisits,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Save Property / Wishlist
// @route   POST /api/properties/save/:id
// @access  Private (Customer)
export const toggleSaveProperty = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const propertyId = req.params.id;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      throw new Error('Property not found');
    }

    const isAlreadySaved = user.savedProperties.includes(propertyId);

    if (isAlreadySaved) {
      // Remove from saved
      user.savedProperties = user.savedProperties.filter(
        (id) => id.toString() !== propertyId
      );
      await user.save();
      res.status(200).json({
        success: true,
        message: 'Removed from saved properties',
        saved: false,
      });
    } else {
      // Add to saved
      user.savedProperties.push(propertyId);
      await user.save();
      res.status(200).json({
        success: true,
        message: 'Saved to wishlist successfully',
        saved: true,
      });
    }
  } catch (error) {
    next(error);
  }
};
