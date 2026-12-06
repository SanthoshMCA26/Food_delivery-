const express = require("express");
const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

// Helper to safely escape special regex characters in user search strings
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @route   GET /api/restaurants
// @desc    Get all restaurants with optional ?search=, ?cuisine=, ?isVeg= filters
// @access  Public
router.get("/", async (req, res) => {
  try {
    const { search, cuisine, isVeg } = req.query;
    const filter = {};

    // Search by restaurant name or cuisine (case-insensitive)
    if (search && search.trim() !== "") {
      const safeRegex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: safeRegex }, { cuisine: safeRegex }];
    }

    // Filter by exact cuisine (case-insensitive)
    if (cuisine && cuisine.trim() !== "" && cuisine !== "All") {
      filter.cuisine = new RegExp(`^${escapeRegex(cuisine.trim())}$`, "i");
    }

    // Filter by pure veg / non-veg if explicitly passed
    if (isVeg === "true") {
      filter.isVeg = true;
    } else if (isVeg === "false") {
      filter.isVeg = false;
    }

    const restaurants = await Restaurant.find(filter).sort({ createdAt: -1 });
    res.json(restaurants);
  } catch (error) {
    console.error("Get restaurants error:", error);
    res.status(500).json({ message: "Failed to fetch restaurants." });
  }
});

// @route   GET /api/restaurants/:id
// @desc    Get a single restaurant by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid restaurant ID." });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    res.json(restaurant);
  } catch (error) {
    console.error("Get restaurant error:", error);
    res.status(500).json({ message: "Failed to fetch restaurant details." });
  }
});

// @route   POST /api/restaurants
// @desc    Create a new restaurant
// @access  Admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { name, cuisine, image, rating, address, isVeg, isOpen } = req.body;

    if (!name || !cuisine || !address) {
      return res
        .status(400)
        .json({ message: "Name, cuisine, and address are required." });
    }

    const restaurant = await Restaurant.create({
      name: name.trim(),
      cuisine: cuisine.trim(),
      image: image ? image.trim() : undefined,
      rating: rating !== undefined ? Number(rating) : 4.2,
      address: address.trim(),
      isVeg: Boolean(isVeg),
      isOpen: isOpen !== undefined ? Boolean(isOpen) : true,
    });

    res.status(201).json(restaurant);
  } catch (error) {
    console.error("Create restaurant error:", error);
    res.status(400).json({ message: error.message || "Failed to create restaurant." });
  }
});

// @route   PUT /api/restaurants/:id
// @desc    Update an existing restaurant
// @access  Admin only
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid restaurant ID." });
    }

    const updated = await Restaurant.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    res.json(updated);
  } catch (error) {
    console.error("Update restaurant error:", error);
    res.status(400).json({ message: error.message || "Failed to update restaurant." });
  }
});

// @route   DELETE /api/restaurants/:id
// @desc    Delete a restaurant and its menu items
// @access  Admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid restaurant ID." });
    }

    const deleted = await Restaurant.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    // Clean up menu items belonging to the deleted restaurant
    await MenuItem.deleteMany({ restaurantId: id });

    res.json({ message: "Restaurant and its menu items deleted successfully." });
  } catch (error) {
    console.error("Delete restaurant error:", error);
    res.status(500).json({ message: "Failed to delete restaurant." });
  }
});

module.exports = router;
