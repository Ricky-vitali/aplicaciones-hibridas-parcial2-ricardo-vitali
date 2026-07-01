const Activity = require('../models/Activity');
const Reservation = require('../models/Reservation');

const getAllActivities = async (query = {}) => {
  const { category, search, page = 1, limit = 20 } = query;
  const filter = {};

  if (category) filter.category = { $regex: category, $options: 'i' };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(Number(limit)),
    Activity.countDocuments(filter),
  ]);

  return { activities, total, page: Number(page), limit: Number(limit) };
};

const getActivityById = async (id) => {
  const activity = await Activity.findById(id).populate('createdBy', 'name email');
  if (!activity) {
    const error = new Error('Activity not found');
    error.statusCode = 404;
    throw error;
  }

  const reserved = await Reservation.aggregate([
    { $match: { activity: activity._id, status: 'active' } },
    { $group: { _id: null, total: { $sum: '$quantity' } } },
  ]);

  const reservedCount = reserved[0]?.total || 0;

  return {
    ...activity.toObject(),
    availableCapacity: activity.capacity - reservedCount,
    reservedCount,
  };
};

const createActivity = async (data, userId) => {
  const activity = await Activity.create({ ...data, createdBy: userId });
  return activity.populate('createdBy', 'name email');
};

const updateActivity = async (id, data) => {
  const activity = await Activity.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email');

  if (!activity) {
    const error = new Error('Activity not found');
    error.statusCode = 404;
    throw error;
  }

  return activity;
};

const deleteActivity = async (id) => {
  const activity = await Activity.findByIdAndDelete(id);
  if (!activity) {
    const error = new Error('Activity not found');
    error.statusCode = 404;
    throw error;
  }
  await Reservation.deleteMany({ activity: id });
  return activity;
};

module.exports = {
  getAllActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
};
