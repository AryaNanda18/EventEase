
const mongoose = require("mongoose");
const Event = require("../models/Event");

// Fields a client is allowed to send.
// organizerId always comes from the authenticated user.
const ALLOWED_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "time",
  "venue",
  "capacity",
];

const isPositiveInteger = (value) =>
  Number.isInteger(value) && value > 0;

const isValidDate = (value) =>
  !Number.isNaN(new Date(value).getTime());

const sendServerError = (res, error, context) => {
  console.error(`${context} error:`, error);
  return res.status(500).json({ error: "Internal server error" });
};

const sendValidationError = (res, error) => {
  return res.status(400).json({ error: error.message });
};

// Create a new event (organizer only).
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      capacity,
    } = req.body || {};

    if (
      !title ||
      !date ||
      !venue ||
      capacity === undefined ||
      capacity === null
    ) {
      return res.status(400).json({
        error: "Title, date, venue and capacity are required",
      });
    }

    if (!isPositiveInteger(capacity)) {
      return res.status(400).json({
        error: "Capacity must be a positive integer",
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        error: "Date must be a valid date",
      });
    }

    const event = await Event.create({
      title,
      description,
      category,
      date,
      time,
      venue,
      capacity,
      organizerId: req.user._id,
    });

    return res.status(201).json(event);
  } catch (error) {
    if (error.name === "ValidationError") {
      return sendValidationError(res, error);
    }

    return sendServerError(res, error, "Create event");
  }
};

// Public: get all events, optionally filtered by category.
const getEvents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const events = await Event.find(filter)
      .populate("organizerId", "name email")
      .sort({ date: 1 });

    return res.status(200).json(events);
  } catch (error) {
    return sendServerError(res, error, "Get events");
  }
};

// Public: get a single event by ID.
const getEventById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = await Event.findById(req.params.id).populate(
      "organizerId",
      "name email"
    );

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    return res.status(200).json(event);
  } catch (error) {
    return sendServerError(res, error, "Get event");
  }
};

// Update an event (only its owner can update it).
const updateEvent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Check event ownership.
    if (
      !event.organizerId ||
      event.organizerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        error: "You can only update your own events",
      });
    }

    const updates = req.body || {};

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        error: "Title cannot be empty",
      });
    }

    if (
      updates.venue !== undefined &&
      (typeof updates.venue !== "string" || !updates.venue.trim())
    ) {
      return res.status(400).json({
        error: "Venue cannot be empty",
      });
    }

    if (updates.date !== undefined && !isValidDate(updates.date)) {
      return res.status(400).json({
        error: "Date must be a valid date",
      });
    }

    if (
      updates.capacity !== undefined &&
      !isPositiveInteger(updates.capacity)
    ) {
      return res.status(400).json({
        error: "Capacity must be a positive integer",
      });
    }

    // Prevent reducing capacity below active registrations.
    if (
      updates.capacity !== undefined &&
      updates.capacity < event.currentRegistrations
    ) {
      return res.status(400).json({
        error: "Cannot reduce capacity below current registrations",
      });
    }

    // Apply only allowed fields.
    for (const field of ALLOWED_FIELDS) {
      if (updates[field] !== undefined) {
        event[field] = updates[field];
      }
    }

    await event.save();

    return res.status(200).json(event);
  } catch (error) {
    if (error.name === "ValidationError") {
      return sendValidationError(res, error);
    }

    return sendServerError(res, error, "Update event");
  }
};

// Delete an event (only its owner can delete it).
const deleteEvent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Check event ownership.
    if (
      !event.organizerId ||
      event.organizerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        error: "You can only delete your own events",
      });
    }

    // Prevent deleting events with active registrations.
    if (event.currentRegistrations > 0) {
      return res.status(409).json({
        error: "Cannot delete an event with active registrations",
      });
    }

    await Event.findByIdAndDelete(event._id);

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    return sendServerError(res, error, "Delete event");
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
