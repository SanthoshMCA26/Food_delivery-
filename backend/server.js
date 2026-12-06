require("node:dns").setServers(["8.8.8.8", "8.8.4.4"]);
const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB before handling requests
connectDB();

const app = express();

// Enable Cross-Origin Resource Sharing (allows requests from other origins/ports)
app.use(cors());

// Parse incoming JSON request bodies (e.g., req.body)
app.use(express.json());

// Mount API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/restaurants", require("./routes/restaurants"));
app.use("/api/menu", require("./routes/menu"));
app.use("/api/orders", require("./routes/orders"));

// Health check endpoint (useful for Render or monitoring)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Food Delivery API is running" });
});

// Return JSON 404 for unknown API routes so they don't fall through to HTML
app.use("/api/*", (req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

// Serve frontend files at both / and /frontend paths.
const frontendPath = path.join(__dirname, "..", "frontend");
app.use("/frontend", express.static(frontendPath));
app.use(express.static(frontendPath));

// Serve the project-root index for root and unmatched frontend paths.
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
