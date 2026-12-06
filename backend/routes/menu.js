const express = require("express");
const mongoose = require("mongoose");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

// @route   GET /api/menu/:restaurantId
// @desc    Get all menu items for a specific restaurant
// @access  Public
router.get("/:restaurantId", async (req, res) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({ message: "Invalid restaurant ID." });
    }

    const items = await MenuItem.find({ restaurantId }).sort({
      category: 1,
      name: 1,
    });
    res.json(items);
  } catch (error) {
    console.error("Get menu error:", error);
    res.status(500).json({ message: "Failed to fetch menu items." });
  }
});

// @route   POST /api/menu
// @desc    Add a new menu item to a restaurant
// @access  Admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const {
      restaurantId,
      name,
      description,
      price,
      image,
      category,
      isVeg,
      isAvailable,
    } = req.body;

    if (!restaurantId || !name || price === undefined || !category) {
      return res.status(400).json({
        message: "Restaurant, name, price, and category are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({ message: "Invalid restaurant ID." });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const item = await MenuItem.create({
      restaurantId,
      name: name.trim(),
      description: description ? description.trim() : "",
      price: Number(price),
      image: image ? image.trim() : undefined,
      category: category.trim(),
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    res.status(201).json(item);
  } catch (error) {
    console.error("Create menu item error:", error);
    res.status(400).json({ message: error.message || "Failed to create menu item." });
  }
});

// @route   PUT /api/menu/:id
// @desc    Update a menu item
// @access  Admin only
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid menu item ID." });
    }

    const updated = await MenuItem.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json(updated);
  } catch (error) {
    console.error("Update menu item error:", error);
    res.status(400).json({ message: error.message || "Failed to update menu item." });
  }
});

// @route   DELETE /api/menu/:id
// @desc    Delete a menu item
// @access  Admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid menu item ID." });
    }

    const deleted = await MenuItem.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json({ message: "Menu item deleted successfully." });
  } catch (error) {
    console.error("Delete menu item error:", error);
    res.status(500).json({ message: "Failed to delete menu item." });
  }
});

module.exports = router;
