const express = require("express");
const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} = require("../controllers/registrationController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorizeMiddleware");

const router = express.Router();

// All three endpoints require authentication + student role.
// - POST /:eventId/register  — register for an event
// - GET /my-registrations    — list the student's active registrations
// - DELETE /:eventId/cancel  — cancel the student's registration
router.post("/:eventId/register", protect, authorize("student"), registerForEvent);
router.get("/my-registrations", protect, authorize("student"), getMyRegistrations);
router.delete("/:eventId/cancel", protect, authorize("student"), cancelRegistration);

module.exports = router;