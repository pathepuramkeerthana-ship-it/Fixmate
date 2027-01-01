import express from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// All booking routes require the user to be logged in
router.use(protect);

// POST /api/bookings -> customer creates a new booking
router.post("/", authorizeRoles("customer"), async (req, res) => {
  try {
    const { serviceId, providerId, problem, address, date, time } = req.body;

    if (!serviceId || !problem || !address || !date || !time) {
      return res
        .status(400)
        .json({ message: "Service, problem, address, date, and time are required." });
    }

    if (!mongoose.isValidObjectId(serviceId)) {
      return res.status(400).json({ message: "Invalid service selected." });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    let validProviderId = null;
    if (providerId) {
      if (!mongoose.isValidObjectId(providerId)) {
        return res.status(400).json({ message: "Invalid provider selected." });
      }
      const provider = await User.findOne({ _id: providerId, role: "provider" });
      if (!provider) {
        return res.status(404).json({ message: "Provider not found." });
      }
      validProviderId = provider._id;
    }

    const booking = await Booking.create({
      customer: req.user._id,
      provider: validProviderId,
      service: service._id,
      problem: problem.trim(),
      address: address.trim(),
      date,
      time,
      status: "Pending",
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate("customer", "name email")
      .populate("provider", "name email skills pricePerVisit")
      .populate("service", "icon title price");

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: "Could not create booking." });
  }
});

// GET /api/bookings/my -> return bookings based on the logged-in user's role
router.get("/my", async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "customer") {
      filter = { customer: req.user._id };
    } else if (req.user.role === "provider") {
      filter = { provider: req.user._id };
    }
    // admin sees all bookings (empty filter)

    const bookings = await Booking.find(filter)
      .populate("customer", "name email")
      .populate("provider", "name email skills pricePerVisit")
      .populate("service", "icon title price")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch bookings." });
  }
});

// PUT /api/bookings/:id/status -> provider or admin updates booking status
router.put(
  "/:id/status",
  authorizeRoles("provider", "admin"),
  async (req, res) => {
    try {
      const { status } = req.body;
      const allowedStatuses = [
        "Accepted",
        "Rejected",
        "In Progress",
        "Completed",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: `Status must be one of: ${allowedStatuses.join(", ")}.`,
        });
      }

      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid booking ID." });
      }

      const booking = await Booking.findById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found." });
      }

      if (
        req.user.role === "provider" &&
        (!booking.provider ||
          booking.provider.toString() !== req.user._id.toString())
      ) {
        return res
          .status(403)
          .json({ message: "You can only update bookings assigned to you." });
      }

      const allowedTransitions = {
        Pending: ["Accepted", "Rejected"],
        Accepted: ["In Progress", "Rejected"],
        "In Progress": ["Completed"],
        Completed: [],
        Rejected: [],
        Cancelled: [],
      };

      const nextAllowed = allowedTransitions[booking.status] || [];
      if (!nextAllowed.includes(status)) {
        return res.status(400).json({
          message: `Cannot change status from "${booking.status}" to "${status}".`,
        });
      }

      booking.status = status;
      await booking.save();

      const updatedBooking = await Booking.findById(booking._id)
        .populate("customer", "name email")
        .populate("provider", "name email skills pricePerVisit")
        .populate("service", "icon title price");

      res.json(updatedBooking);
    } catch (error) {
      res.status(500).json({ message: "Could not update booking status." });
    }
  }
);

// DELETE /api/bookings/:id -> customer cancels a Pending booking (or admin cancels)
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking ID." });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    const isOwner = booking.customer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "You can only cancel your own bookings." });
    }

    if (!isAdmin && booking.status !== "Pending") {
      return res
        .status(400)
        .json({ message: "Only Pending bookings can be cancelled." });
    }

    booking.status = "Cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled.", booking });
  } catch (error) {
    res.status(500).json({ message: "Could not cancel booking." });
  }
});

export default router;
