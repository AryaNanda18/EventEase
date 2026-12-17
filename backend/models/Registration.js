
const mongoose = require("mongoose");

const RegistrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
    },

    status: {
      type: String,
      enum: ["registered", "cancelled"],
      default: "registered",
    },

    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Only one active registration per student per event.
// Cancelled registrations are excluded from this unique index.
RegistrationSchema.index(
  { userId: 1, eventId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "registered",
    },
  }
);

const Registration = mongoose.model(
  "Registration",
  RegistrationSchema
);

module.exports = Registration;
