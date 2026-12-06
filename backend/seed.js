/**
 * Seed Script: Populates MongoDB with:
 * - 1 Admin account (admin@quickbite.com / admin123)
 * - 1 Demo Customer account (user@quickbite.com / user123)
 * - 5 Sample Restaurants
 * - 6 Menu Items per restaurant (30 items total)
 *
 * Run with: npm run seed (from the backend/ folder)
 */
require("node:dns").setServers(["8.8.8.8", "8.8.4.4"]);
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Restaurant = require("./models/Restaurant");
const MenuItem = require("./models/MenuItem");
const Order = require("./models/Order");

dotenv.config();

const restaurantsData = [
  {
    name: "Spice Garden",
    cuisine: "North Indian",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    address: "14 MG Road, Indiranagar, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Paneer Tikka",
        description: "Char-grilled cottage cheese cubes marinated in spiced yogurt.",
        price: 240,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Chicken Seekh Kebab",
        description: "Juicy minced chicken skewers seasoned with herbs and spices.",
        price: 290,
        category: "Starters",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Butter Chicken",
        description: "Tender tandoori chicken simmered in rich tomato-butter gravy.",
        price: 340,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Dal Makhani",
        description: "Slow-cooked black lentils finished with cream and butter.",
        price: 220,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Garlic Naan",
        description: "Soft tandoor-baked flatbread brushed with roasted garlic butter.",
        price: 65,
        category: "Breads",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Mango Lassi",
        description: "Chilled creamy yogurt smoothie blended with Alphonso mango.",
        price: 110,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Green Leaf Kitchen",
    cuisine: "South Indian",
    image:
      "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    address: "88 4th Block, Jayanagar, Bengaluru",
    isVeg: true,
    isOpen: true,
    menu: [
      {
        name: "Masala Dosa",
        description: "Crispy golden rice crepe stuffed with spiced potato masala.",
        price: 120,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Idli Sambar (3 pcs)",
        description: "Steamed fluffy rice cakes served with hot sambar and chutneys.",
        price: 85,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Medu Vada (2 pcs)",
        description: "Crunchy lentil doughnuts served with coconut chutney.",
        price: 90,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Ghee Pongal",
        description: "Comforting rice and moong dal dish tempered with cumin & ghee.",
        price: 130,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Filter Coffee",
        description: "Authentic South Indian frothy decoction coffee.",
        price: 55,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Rava Kesari",
        description: "Warm semolina pudding infused with saffron, ghee, and cashews.",
        price: 95,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Bella Napoli Pizzeria",
    cuisine: "Italian",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    address: "22 Church Street, Shanthala Nagar, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Garlic Bread Supreme",
        description: "Toasted baguette slices topped with mozzarella and herbs.",
        price: 160,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Margherita Pizza",
        description: "Wood-fired crust with San Marzano tomato sauce, basil & mozzarella.",
        price: 299,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Pepperoni Feast Pizza",
        description: "Classic thin-crust pizza loaded with crispy pepperoni and cheese.",
        price: 399,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Penne Alfredo",
        description: "Penne pasta tossed in creamy parmesan garlic sauce.",
        price: 270,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Tiramisu Cup",
        description: "Espresso-soaked sponge layered with whipped mascarpone cream.",
        price: 190,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Peach Iced Tea",
        description: "Refreshing brewed black tea chilled with natural peach flavor.",
        price: 99,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Wok & Dragon",
    cuisine: "Chinese",
    image:
      "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
    rating: 4.3,
    address: "105 Koramangala 5th Block, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Veg Spring Rolls",
        description: "Crispy golden rolls filled with shredded cabbage, carrots & glass noodles.",
        price: 165,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Chilli Chicken Dry",
        description: "Wok-tossed crispy chicken with bell peppers, green chillies & soy.",
        price: 260,
        category: "Starters",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Veg Hakka Noodles",
        description: "Stir-fried noodles with crunchy vegetables and aromatic garlic.",
        price: 195,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Schezwan Chicken Fried Rice",
        description: "Spicy wok-tossed rice with chicken strips and Schezwan pepper sauce.",
        price: 245,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Veg Manchurian Gravy",
        description: "Vegetable dumplings simmered in tangy soy-ginger gravy.",
        price: 210,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Honey Chilli Potatoes",
        description: "Crispy potato fingers glazed with sesame, chilli & honey.",
        price: 180,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Burger Barn",
    cuisine: "Fast Food",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    rating: 4.4,
    address: "71 HSR Layout Sector 2, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Classic Crispy Veg Burger",
        description: "Herbed veggie patty, lettuce, cheddar, and house burger sauce.",
        price: 149,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Double Smash Chicken Burger",
        description: "Two juicy grilled chicken patties with melted cheese & caramelized onions.",
        price: 249,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Peri Peri Fries",
        description: "Golden crispy French fries dusted with spicy peri-peri seasoning.",
        price: 119,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Cheesy Chicken Nuggets (6 pcs)",
        description: "Crunchy bite-sized chicken nuggets served with smoky BBQ dip.",
        price: 169,
        category: "Starters",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Belgian Chocolate Shake",
        description: "Thick ice-cream milkshake blended with rich dark chocolate.",
        price: 145,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Choco Lava Brownie",
        description: "Warm fudge brownie with a gooey molten chocolate center.",
        price: 129,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Royal Biryani House",
    cuisine: "Biryani",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    address: "42 Residency Road, Ashok Nagar, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Chicken Dum Biryani",
        description: "Fragrant basmati rice slow-cooked with spiced marinated chicken and saffron.",
        price: 299,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Mutton Hyderabadi Biryani",
        description: "Royal dum-cooked tender mutton layered with aged basmati rice and mint.",
        price: 379,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Veg Paneer Dum Biryani",
        description: "Aromatic saffron rice cooked with spiced paneer cubes and cashews.",
        price: 249,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Chicken 65",
        description: "Crispy deep-fried spicy chicken bites tempered with curry leaves.",
        price: 220,
        category: "Starters",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Mirchi Ka Salan & Raita",
        description: "Traditional tangy peanut-sesame gravy paired with cool cucumber raita.",
        price: 70,
        category: "Sides",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Double Ka Meetha",
        description: "Hyderabadi bread pudding soaked in saffron milk and topped with nuts.",
        price: 120,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Taco Fiesta",
    cuisine: "Mexican",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80",
    rating: 4.4,
    address: "19 12th Main, Indiranagar, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Crispy Veg Tacos (3 pcs)",
        description: "Crunchy corn shells loaded with spiced black beans, salsa, and sour cream.",
        price: 199,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Grilled Chicken Burrito Bowl",
        description: "Cilantro-lime rice topped with chipotle chicken, guacamole, and corn.",
        price: 289,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Loaded Nachos Supreme",
        description: "Tortilla chips smothered in melted queso, jalapenos, and pico de gallo.",
        price: 210,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Cheese Quesadilla",
        description: "Grilled flour tortilla stuffed with cheddar, mozzarella, and bell peppers.",
        price: 230,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Churros with Chocolate Dip",
        description: "Warm cinnamon-sugar churros served with rich dark chocolate sauce.",
        price: 155,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1624371414361-e670edf4898d?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Fresh Lime Agua Fresca",
        description: "Zesty chilled Mexican lime cooler with mint leaves.",
        price: 95,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Sattvik Pure Veg Thali",
    cuisine: "North Indian",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    address: "63 Malleswaram 8th Cross, Bengaluru",
    isVeg: true,
    isOpen: true,
    menu: [
      {
        name: "Deluxe North Indian Thali",
        description: "Complete platter with paneer curry, dal, 2 rotis, jeera rice, salad & sweet.",
        price: 260,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Kadai Paneer",
        description: "Cottage cheese and bell peppers tossed in freshly ground kadai spices.",
        price: 235,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Aloo Gobi Masala",
        description: "Homestyle cauliflower and potato stir-fry with turmeric and cumin.",
        price: 185,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Crispy Samosa Chaat",
        description: "Crushed samosas topped with spiced chickpeas, yogurt, and tangy chutneys.",
        price: 110,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Butter Tandoori Roti (2 pcs)",
        description: "Whole wheat flatbread baked in clay oven and brushed with butter.",
        price: 70,
        category: "Breads",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Gulab Jamun (2 pcs)",
        description: "Soft milk-solid dumplings soaked in warm cardamom rose syrup.",
        price: 90,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Tokyo Bowl & Sushi",
    cuisine: "Japanese",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    address: "31 Lavelle Road, Bengaluru",
    isVeg: false,
    isOpen: true,
    menu: [
      {
        name: "Veg Tempura Maki Roll",
        description: "Crispy asparagus and avocado sushi roll with spicy mayo drizzle.",
        price: 280,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Spicy Salmon Sushi Roll",
        description: "Fresh Atlantic salmon rolled with seasoned sushi rice and nori.",
        price: 390,
        category: "Starters",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Chicken Katsu Ramen",
        description: "Rich miso broth with wheat noodles, crispy chicken katsu, and soft egg.",
        price: 350,
        category: "Main Course",
        isVeg: false,
        image:
          "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Teriyaki Tofu Rice Bowl",
        description: "Glazed tofu over steamed Japanese rice with sesame broccoli.",
        price: 275,
        category: "Main Course",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Steamed Edamame",
        description: "Tender steamed soybeans tossed with flaky sea salt.",
        price: 175,
        category: "Starters",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1615361200141-f45040f367be?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Matcha Iced Latte",
        description: "Ceremonial-grade green tea whisked over cold milk and ice.",
        price: 165,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
  {
    name: "Sweet Cravings Bakery",
    cuisine: "Desserts",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    address: "108 Koramangala 4th Block, Bengaluru",
    isVeg: true,
    isOpen: true,
    menu: [
      {
        name: "Belgian Chocolate Truffle Slice",
        description: "Decadent dark chocolate sponge layered with silky ganache.",
        price: 180,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Red Velvet Jar Cake",
        description: "Moist red velvet crumbs layered with tangy cream cheese frosting.",
        price: 195,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Classic Blueberry Cheesecake",
        description: "Creamy baked cheesecake topped with wild blueberry compote.",
        price: 225,
        category: "Desserts",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Butter Croissant",
        description: "Flaky golden French pastry baked fresh every morning.",
        price: 110,
        category: "Bakery",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Iced Caramel Macchiato",
        description: "Chilled espresso layered with velvety milk and caramel drizzle.",
        price: 150,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "Lotus Biscoff Milkshake",
        description: "Thick vanilla ice-cream shake blended with caramelized Biscoff cookies.",
        price: 185,
        category: "Beverages",
        isVeg: true,
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80",
      },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log("Clearing existing collections...");
    await Promise.all([
      User.deleteMany({}),
      Restaurant.deleteMany({}),
      MenuItem.deleteMany({}),
      Order.deleteMany({}),
    ]);

    // Hash passwords for demo accounts
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash("admin@8380", salt);
    const userPassword = await bcrypt.hash("user123", salt);

    await User.create([
      {
        name: "Admin User",
        email: "admin@quickbite.com",
        password: adminPassword,
        role: "admin",
        phone: "9876543210",
      },
      {
        name: "Demo Customer",
        email: "user@quickbite.com",
        password: userPassword,
        role: "user",
        phone: "9123456780",
      },
    ]);

    console.log("Created admin (admin@quickbite.com / admin123) and demo user (user@quickbite.com / user123).");

    let totalMenuItems = 0;

    for (const r of restaurantsData) {
      const { menu, ...restaurantFields } = r;
      const restaurant = await Restaurant.create(restaurantFields);

      const menuDocs = menu.map((item) => ({
        ...item,
        restaurantId: restaurant._id,
        isAvailable: true,
      }));

      await MenuItem.insertMany(menuDocs);
      totalMenuItems += menuDocs.length;
    }

    console.log(
      `Seeded ${restaurantsData.length} restaurants and ${totalMenuItems} menu items successfully!`
    );

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
