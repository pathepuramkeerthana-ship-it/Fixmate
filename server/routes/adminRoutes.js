import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Service from "../models/Service.js";
import Booking from "../models/Booking.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every route here is strictly for Admin accounts only
router.use(protect, authorizeRoles("admin"));

// GET /api/admin/overview -> counts + users + services + bookings
router.get("/overview", async (req, res) => {
  try {
    const [users, services, bookings] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }),
      Service.find().sort({ createdAt: 1 }),
      Booking.find()
        .populate("customer", "name email")
        .populate("provider", "name email skills")
        .populate("service", "icon title price")
        .sort({ createdAt: -1 }),
    ]);

    const stats = {
      customers: users.filter((u) => u.role === "customer").length,
      providers: users.filter((u) => u.role === "provider").length,
      services: services.length,
      bookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === "Pending").length,
    };

    res.json({ stats, users, services, bookings });
  } catch (error) {
    res.status(500).json({ message: "Could not load admin overview." });
  }
});

// PUT /api/admin/providers/:id/availability -> toggle provider availability
router.put("/providers/:id/availability", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid provider ID." });
    }

    const provider = await User.findOne({
      _id: req.params.id,
      role: "provider",
    });
    if (!provider) {
      return res.status(404).json({ message: "Provider not found." });
    }

    provider.isAvailable = !provider.isAvailable;
    await provider.save();

    res.json({
      id: provider._id,
      name: provider.name,
      isAvailable: provider.isAvailable,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not update provider availability." });
  }
});

export default router;
