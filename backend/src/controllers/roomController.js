import Room from '../models/roomModel.js';

/**
 * @desc    Fetch all rooms (with optional query filtering)
 * @route   GET /api/rooms
 * @access  Public
 */
export const getRooms = async (req, res, next) => {
  try {
    const { roomType, status, minPrice, maxPrice, capacity } = req.query;
    const filter = {};

    if (roomType && roomType !== 'All') {
      filter.roomType = roomType;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (capacity) {
      filter.capacity = { $gte: Number(capacity) };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const rooms = await Room.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single room by ID
 * @route   GET /api/rooms/:id
 * @access  Public
 */
export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error(`Room not found with ID: ${req.params.id}`);
    }

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new room
 * @route   POST /api/rooms
 * @access  Admin (Public for testing)
 */
export const createRoom = async (req, res, next) => {
  try {
    const { name, description, price, roomType, capacity, images, amenities, status, size, view } = req.body;

    // Basic required field validations
    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Room name is required');
    }
    if (!description || !description.trim()) {
      res.status(400);
      throw new Error('Room description is required');
    }
    if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
      res.status(400);
      throw new Error('Valid positive room price is required');
    }
    if (capacity === undefined || capacity === null || isNaN(capacity) || Number(capacity) < 1) {
      res.status(400);
      throw new Error('Room capacity must be at least 1 person');
    }

    const newRoom = await Room.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      roomType: roomType || 'Deluxe',
      capacity: Number(capacity),
      images: Array.isArray(images) ? images : (images ? [images] : []),
      amenities: Array.isArray(amenities) ? amenities : (amenities ? [amenities] : []),
      status: status || 'available',
      size: size || '50 m²',
      view: view || 'Garden View',
    });

    return res.status(201).json({
      success: true,
      data: newRoom,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing room
 * @route   PUT /api/rooms/:id
 * @access  Admin (Public for testing)
 */
export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error(`Room not found with ID: ${req.params.id}`);
    }

    const { name, description, price, roomType, capacity, images, amenities, status, size, view } = req.body;

    if (price !== undefined && (isNaN(price) || Number(price) < 0)) {
      res.status(400);
      throw new Error('Price must be a positive number');
    }
    if (capacity !== undefined && (isNaN(capacity) || Number(capacity) < 1)) {
      res.status(400);
      throw new Error('Capacity must be at least 1 person');
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(price !== undefined && { price: Number(price) }),
        ...(roomType !== undefined && { roomType }),
        ...(capacity !== undefined && { capacity: Number(capacity) }),
        ...(images !== undefined && { images: Array.isArray(images) ? images : [images] }),
        ...(amenities !== undefined && { amenities: Array.isArray(amenities) ? amenities : [amenities] }),
        ...(status !== undefined && { status }),
        ...(size !== undefined && { size }),
        ...(view !== undefined && { view }),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      data: updatedRoom,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a room
 * @route   DELETE /api/rooms/:id
 * @access  Admin (Public for testing)
 */
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error(`Room not found with ID: ${req.params.id}`);
    }

    await Room.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Room deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};
