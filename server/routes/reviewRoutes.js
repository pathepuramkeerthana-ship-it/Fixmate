import express from "express";
import mongoose from "mongoose";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/reviews -> public list of all reviews
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("customer", "name")
      .populate("provider", "name skills")
      .populate("service", "icon title")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch reviews." });
  }
});

// GET /api/reviews/my -> logged-in customer's reviews
router.get("/my", protect, async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch your reviews." });
  }
});

// POST /api/reviews -> customer submits a review for a Completed booking
router.post("/", protect, authorizeRoles("customer"), async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || rating === undefined || !comment || !comment.trim()) {
      return res
        .status(400)
        .json({ message: "Booking, rating, and comment are required." });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be a number between 1 and 5." });
    }

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({ message: "Invalid booking ID." });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only review your own bookings." });
    }

    if (booking.status !== "Completed") {
      return res
        .status(400)
        .json({ message: "You can only review a completed booking." });
    }

    const existing = await Review.findOne({ booking: booking._id });
    if (existing) {
      return res
        .status(409)
        .json({ message: "You have already reviewed this booking." });
    }

    const review = await Review.create({
      booking: booking._id,
      customer: req.user._id,
      provider: booking.provider,
      service: booking.service,
      rating: numericRating,
      comment: comment.trim(),
    });

    const populated = await Review.findById(review._id)
      .populate("customer", "name")
      .populate("provider", "name skills")
      .populate("service", "icon title");

    res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "You have already reviewed this booking." });
    }
    res.status(500).json({ message: "Could not submit review." });
  }
});

// DELETE /api/reviews/:id -> admin removes a review
router.delete("/:id", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid review ID." });
    }

    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Review not found." });
    }

    res.json({ message: "Review deleted.", id: deleted._id });
  } catch (error) {
    res.status(500).json({ message: "Could not delete review." });
  }
});

export default router;
