
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

// Error class used to return specific HTTP status codes
// from inside MongoDB transactions.
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Get the start of the current calendar day.
// Events scheduled later today are still valid.
const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// Send a consistent error response.
const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({ error: message });
};

// Check for MongoDB duplicate-key errors.
const isDuplicateKeyError = (error) =>
  error && error.code === 11000;

// Populate event and organizer details.
const populateRegistration = async (registration) => {
  await registration.populate("eventId");

  await registration.populate({
    path: "eventId.organizerId",
    select: "name email",
  });

  return registration;
};

// ---------------------------------------------------------
// POST /api/registrations/:eventId/register
// Student registers for an event.
// Capacity increment and registration creation are atomic.
// ---------------------------------------------------------
const registerForEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;

    if (!isValidObjectId(eventId)) {
      return sendError(res, 404, "Event not found");
    }

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Find the event inside the transaction.
        const event = await Event.findById(eventId).session(session);

        if (!event) {
          throw new HttpError(404, "Event not found");
        }

        // Reject past events.
        if (event.date < startOfToday()) {
          throw new HttpError(
            400,
            "Cannot register for past events"
          );
        }

        // Prevent duplicate active registrations.
        const existing = await Registration.findOne({
          userId: req.user._id,
          eventId,
          status: "registered",
        }).session(session);

        if (existing) {
          throw new HttpError(
            409,
            "Already registered for this event"
          );
        }

        // Increment the counter only if a seat is available.
        const incrementResult = await Event.updateOne(
          {
            _id: event._id,
            currentRegistrations: {
              $lt: event.capacity,
            },
          },
          {
            $inc: { currentRegistrations: 1 },
          }
        ).session(session);

        if (incrementResult.modifiedCount === 0) {
          throw new HttpError(400, "Event is full");
        }

        // Create the registration in the same transaction.
        await Registration.create(
          [
            {
              userId: req.user._id,
              eventId,
              status: "registered",
            },
          ],
          { session }
        );
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        return sendError(
          res,
          409,
          "Already registered for this event"
        );
      }

      if (error instanceof HttpError) {
        return sendError(
          res,
          error.statusCode,
          error.message
        );
      }

      console.error("Register for event error:", error);

      return sendError(res, 500, "Internal server error");
    } finally {
      await session.endSession();
    }

    // Fetch the newly created registration after commit.
    let registration = await Registration.findOne({
      userId: req.user._id,
      eventId,
      status: "registered",
    });

    if (!registration) {
      return sendError(
        res,
        500,
        "Registration not found after creation"
      );
    }

    registration = await populateRegistration(registration);

    return res.status(201).json(registration);
  } catch (error) {
    console.error("Register for event error:", error);

    return sendError(res, 500, "Internal server error");
  }
};

// ---------------------------------------------------------
// GET /api/registrations/my-registrations
// Returns the student's active registrations.
// Includes event and organizer details.
// ---------------------------------------------------------
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({
      userId: req.user._id,
      status: "registered",
    })
      .populate("eventId")
      .populate({
        path: "eventId.organizerId",
        select: "name email",
      });

    return res.status(200).json(registrations);
  } catch (error) {
    console.error("Get my registrations error:", error);

    return sendError(res, 500, "Internal server error");
  }
};

// ---------------------------------------------------------
// DELETE /api/registrations/:eventId/cancel
// Cancels the student's active registration.
// Status update and counter decrement are atomic.
// ---------------------------------------------------------
const cancelRegistration = async (req, res) => {
  try {
    const eventId = req.params.eventId;

    if (!isValidObjectId(eventId)) {
      return sendError(res, 404, "Registration not found");
    }

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Find the active registration.
        const registration = await Registration.findOne({
          userId: req.user._id,
          eventId,
          status: "registered",
        }).session(session);

        if (!registration) {
          // Check whether a historical registration exists.
          const anyRegistration = await Registration.findOne({
            userId: req.user._id,
            eventId,
          }).session(session);

          if (!anyRegistration) {
            throw new HttpError(
              404,
              "Registration not found"
            );
          }

          throw new HttpError(
            400,
            "Cannot cancel a non-registered registration"
          );
        }

        // Change status only if still registered.
        const updateResult = await Registration.updateOne(
          {
            _id: registration._id,
            status: "registered",
          },
          {
            $set: { status: "cancelled" },
          }
        ).session(session);

        if (updateResult.modifiedCount === 0) {
          throw new HttpError(
            400,
            "Cannot cancel a non-registered registration"
          );
        }

        // Decrement the counter without allowing negative values.
        const decrementResult = await Event.updateOne(
          {
            _id: eventId,
            currentRegistrations: { $gt: 0 },
          },
          {
            $inc: { currentRegistrations: -1 },
          }
        ).session(session);

        if (decrementResult.modifiedCount === 0) {
          throw new HttpError(
            500,
            "Counter mismatch while cancelling"
          );
        }
      });
    } catch (error) {
      if (error instanceof HttpError) {
        return sendError(
          res,
          error.statusCode,
          error.message
        );
      }

      console.error("Cancel registration error:", error);

      return sendError(res, 500, "Internal server error");
    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      message: "Registration cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel registration error:", error);

    return sendError(res, 500, "Internal server error");
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
};
