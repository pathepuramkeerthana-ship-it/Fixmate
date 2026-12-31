import express from "express";
import mongoose from "mongoose";
import Service from "../models/Service.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/services -> return all services from MongoDB
router.get("/", async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch services." });
  }
});

// GET /api/services/:id -> return one service by ID
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    res.json(service);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch service." });
  }
});

// POST /api/services -> add a new service (admin only)
router.post("/", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    const { icon, title, description, price } = req.body;

    if (!icon || !title || !description || price === undefined) {
      return res.status(400).json({ message: "All service fields are required." });
    }

    const service = await Service.create({
      icon: icon.trim(),
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
    });

    res.status(201).json(service);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This service already exists." });
    }
    res.status(500).json({ message: "Could not create service." });
  }
});

// PUT /api/services/:id -> edit an existing service (admin only)
router.put("/:id", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const { icon, title, description, price } = req.body;
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    if (icon) service.icon = icon.trim();
    if (title) service.title = title.trim();
    if (description) service.description = description.trim();
    if (price !== undefined && price !== "") service.price = Number(price);

    await service.save();
    res.json(service);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Another service already uses this title." });
    }
    res.status(500).json({ message: "Could not update service." });
  }
});

// DELETE /api/services/:id -> delete a service (admin only)
router.delete("/:id", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Service not found." });
    }

    res.json({ message: "Service deleted.", id: deleted._id });
  } catch (error) {
    res.status(500).json({ message: "Could not delete service." });
  }
});

export default router;
