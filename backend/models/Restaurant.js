const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Restaurant name is required"],
    trim: true,
  },
  cuisine: {
    type: String,
    required: [true, "Cuisine type is required"],
    trim: true,
  },
  image: {
    type: String,
    trim: true,
    default:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  },
  rating: {
    type: Number,
    default: 4.2,
    min: [0, "Rating cannot be less than 0"],
    max: [5, "Rating cannot exceed 5"],
  },
  address: {
    type: String,
    required: [true, "Address is required"],
    trim: true,
  },
  isVeg: {
    type: Boolean,
    default: false,
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Restaurant", restaurantSchema);
