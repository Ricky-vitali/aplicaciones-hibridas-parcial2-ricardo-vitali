const Reservation = require('../models/Reservation');
const Activity = require('../models/Activity');

const getReservedCount = async (activityId) => {
  const result = await Reservation.aggregate([
    { $match: { activity: activityId, status: 'active' } },
    { $group: { _id: null, total: { $sum: '$quantity' } } },
  ]);
  return result[0]?.total || 0;
};

const createReservation = async ({ activityId, quantity = 1, userId }) => {
  const activity = await Activity.findById(activityId);
  if (!activity) {
    const error = new Error('Activity not found');
    error.statusCode = 404;
    throw error;
  }

  const existingActive = await Reservation.findOne({
    user: userId,
    activity: activityId,
    status: 'active',
  });

  if (existingActive) {
    const error = new Error('You already have an active reservation for this activity');
    error.statusCode = 409;
    throw error;
  }

  const reservedCount = await getReservedCount(activity._id);
  const available = activity.capacity - reservedCount;

  if (quantity > available) {
    const error = new Error(
      `Not enough capacity. Only ${available} spot(s) available`
    );
    error.statusCode = 400;
    throw error;
  }

  const reservation = await Reservation.create({
    user: userId,
    activity: activityId,
    quantity,
  });

  return reservation
    .populate([
      { path: 'activity', select: 'title date location category price' },
      { path: 'user', select: 'name email' },
    ]);
};

const getMyReservations = async (userId) => {
  return Reservation.find({ user: userId })
    .populate('activity', 'title date location category price imageUrl')
    .sort({ createdAt: -1 });
};

const getAllReservations = async () => {
  return Reservation.find()
    .populate('user', 'name email')
    .populate('activity', 'title date location category')
    .sort({ createdAt: -1 });
};

const getReservationById = async (id, userId, userRole) => {
  const reservation = await Reservation.findById(id)
    .populate('activity', 'title date location category price imageUrl')
    .populate('user', 'name email');

  if (!reservation) {
    const error = new Error('Reservation not found');
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'admin' && reservation.user._id.toString() !== userId.toString()) {
    const error = new Error('Not authorized to view this reservation');
    error.statusCode = 403;
    throw error;
  }

  return reservation;
};

const cancelReservation = async (id, userId, userRole) => {
  const reservation = await Reservation.findById(id);

  if (!reservation) {
    const error = new Error('Reservation not found');
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'admin' && reservation.user.toString() !== userId.toString()) {
    const error = new Error('Not authorized to cancel this reservation');
    error.statusCode = 403;
    throw error;
  }

  if (reservation.status === 'cancelled') {
    const error = new Error('Reservation is already cancelled');
    error.statusCode = 400;
    throw error;
  }

  reservation.status = 'cancelled';
  await reservation.save();

  return reservation.populate([
    { path: 'activity', select: 'title date location category price' },
    { path: 'user', select: 'name email' },
  ]);
};

const deleteReservation = async (id, userId, userRole) => {
  const reservation = await Reservation.findById(id);

  if (!reservation) {
    const error = new Error('Reservation not found');
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'admin' && reservation.user.toString() !== userId.toString()) {
    const error = new Error('Not authorized to delete this reservation');
    error.statusCode = 403;
    throw error;
  }

  await reservation.deleteOne();
  return reservation;
};

module.exports = {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservationById,
  cancelReservation,
  deleteReservation,
};
