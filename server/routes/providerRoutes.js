import express from "express";
import User from "../models/User.js";
import Review from "../models/Review.js";

const router = express.Router();

// GET /api/providers -> list all providers with average ratings
router.get("/", async (req, res) => {
  try {
    const filter = { role: "provider" };

    if (req.query.skill) {
      filter.skills = { $regex: req.query.skill, $options: "i" };
    }

    const [providers, reviews] = await Promise.all([
      User.find(filter).select("-password").sort({ createdAt: 1 }),
      Review.find({ provider: { $ne: null } }).select("provider rating"),
    ]);

    const ratingMap = {};
    for (const review of reviews) {
      const key = review.provider.toString();
      if (!ratingMap[key]) {
        ratingMap[key] = { total: 0, count: 0 };
      }
      ratingMap[key].total += review.rating;
      ratingMap[key].count += 1;
    }

    const result = providers.map((provider) => {
      const stats = ratingMap[provider._id.toString()];
      return {
        ...provider.toObject(),
        reviewCount: stats ? stats.count : 0,
        averageRating: stats
          ? Number((stats.total / stats.count).toFixed(1))
          : null,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch providers." });
  }
});

export default router;
