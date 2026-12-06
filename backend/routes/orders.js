const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

// Flat delivery fee matching the frontend cart/checkout calculation
const DELIVERY_FEE = 40;
const ALLOWED_STATUSES = [
  "Placed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

// @route   POST /api/orders
// @desc    Place a new Cash-on-Delivery order (recalculates prices from DB)
// @access  Private (logged-in user)
router.post("/", auth, async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress } = req.body;

    if (!restaurantId || !mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({ message: "Valid restaurantId is required." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Order must contain at least one item." });
    }

    if (
      !deliveryAddress ||
      !deliveryAddress.street ||
      !deliveryAddress.city ||
      !deliveryAddress.pincode ||
      !deliveryAddress.phone
    ) {
      return res.status(400).json({
        message: "Complete delivery address (street, city, pincode, phone) is required.",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }
    if (!restaurant.isOpen) {
      return res
        .status(400)
        .json({ message: "This restaurant is currently closed." });
    }

    // Look up menu items from MongoDB so prices cannot be tampered with on the client
    const itemIds = items.map((i) => i.menuItemId);
    const dbItems = await MenuItem.find({
      _id: { $in: itemIds },
      restaurantId,
    });

    const dbItemMap = new Map(dbItems.map((doc) => [doc._id.toString(), doc]));

    let subtotal = 0;
    const verifiedItems = [];

    for (const entry of items) {
      const dbItem = dbItemMap.get(String(entry.menuItemId));
      if (!dbItem) {
        return res.status(400).json({
          message: "One or more items do not belong to the selected restaurant.",
        });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({
          message: `"${dbItem.name}" is currently unavailable.`,
        });
      }

      const qty = parseInt(entry.quantity, 10);
      if (!Number.isInteger(qty) || qty < 1) {
        return res
          .status(400)
          .json({ message: "Item quantity must be at least 1." });
      }

      subtotal += dbItem.price * qty;
      verifiedItems.push({
        menuItemId: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
      });
    }

    const totalAmount = subtotal + DELIVERY_FEE;

    const order = await Order.create({
      userId: req.user.id,
      restaurantId,
      items: verifiedItems,
      totalAmount,
      deliveryAddress: {
        street: deliveryAddress.street.trim(),
        city: deliveryAddress.city.trim(),
        pincode: deliveryAddress.pincode.trim(),
        phone: deliveryAddress.phone.trim(),
      },
      paymentMethod: "COD",
      status: "Placed",
    });

    const populatedOrder = await Order.findById(order._id).populate(
      "restaurantId",
      "name cuisine image"
    );

    res.status(201).json(populatedOrder);
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ message: "Failed to place order." });
  }
});

// @route   GET /api/orders
// @desc    Get logged-in user's orders, or ALL orders if admin
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user.id };

    const orders = await Order.find(query)
      .populate("restaurantId", "name cuisine image")
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Admin only
router.put("/:id/status", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate("restaurantId", "name cuisine image")
      .populate("userId", "name email phone");

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ message: "Failed to update order status." });
  }
});

module.exports = router;
