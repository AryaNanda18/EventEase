const express = require("express");
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorizeMiddleware");

const router = express.Router();

// Public routes: any visitor can view events
router.get("/", getEvents);
router.get("/:id", getEventById);

// Organizer-only routes: require a valid JWT and the organizer role.
// Ownership (only your own events) is enforced in the controller.
router.post("/", protect, authorize("organizer"), createEvent);
router.put("/:id", protect, authorize("organizer"), updateEvent);
router.delete("/:id", protect, authorize("organizer"), deleteEvent);

module.exports = router;
