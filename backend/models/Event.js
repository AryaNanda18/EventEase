const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Event title is required"],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        trim: true
    },
    date: {
        type: Date,
        required: [true, "Event date is required"]
    },
    time: {
        type: String,
        trim: true
    },
    venue: {
        type: String,
        required: [true, "Event venue is required"],
        trim: true
    },
    capacity: {
        type: Number,
        required: [true, "Event capacity is required"],
        min: [1, "Capacity must be at least 1"]
    },
    organizerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    currentRegistrations: {
        type: Number,
        default: 0,
        min: [0, "Current registrations cannot be negative"]
    }
}, {
    timestamps: true
});

const Event = mongoose.model("Event", EventSchema);
module.exports = Event;
