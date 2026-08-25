import Service from '../models/serviceModel.js';

/**
 * @desc    Fetch all hotel services (with optional query filtering)
 * @route   GET /api/services
 * @access  Public
 */
export const getServices = async (req, res, next) => {
  try {
    const { category, status, minPrice, maxPrice } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const services = await Service.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single service by ID
 * @route   GET /api/services/:id
 * @access  Public
 */
export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error(`Service not found with ID: ${req.params.id}`);
    }

    return res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new hotel service
 * @route   POST /api/services
 * @access  Admin (Public for testing)
 */
export const createService = async (req, res, next) => {
  try {
    const { name, description, price, image, category, duration, amenities, status } = req.body;

    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Service name is required');
    }
    if (!description || !description.trim()) {
      res.status(400);
      throw new Error('Service description is required');
    }
    if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
      res.status(400);
      throw new Error('Valid positive service price is required');
    }

    const newService = await Service.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      image: image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
      category: category || 'Spa',
      duration: duration || '60 Minutes',
      amenities: Array.isArray(amenities) ? amenities : (amenities ? [amenities] : []),
      status: status || 'active',
    });

    return res.status(201).json({
      success: true,
      data: newService,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing hotel service
 * @route   PUT /api/services/:id
 * @access  Admin (Public for testing)
 */
export const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error(`Service not found with ID: ${req.params.id}`);
    }

    const { name, description, price, image, category, duration, amenities, status } = req.body;

    if (price !== undefined && (isNaN(price) || Number(price) < 0)) {
      res.status(400);
      throw new Error('Price must be a positive number');
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(price !== undefined && { price: Number(price) }),
        ...(image !== undefined && { image }),
        ...(category !== undefined && { category }),
        ...(duration !== undefined && { duration }),
        ...(amenities !== undefined && { amenities: Array.isArray(amenities) ? amenities : [amenities] }),
        ...(status !== undefined && { status }),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      data: updatedService,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a hotel service
 * @route   DELETE /api/services/:id
 * @access  Admin (Public for testing)
 */
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error(`Service not found with ID: ${req.params.id}`);
    }

    await Service.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};
