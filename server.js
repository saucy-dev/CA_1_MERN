const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Body Parser Middleware
app.use(express.json());

// API Routes
app.use("/api/students", studentRoutes);

// Serve static frontend from client/ folder
app.use(express.static(path.join(__dirname, "client")));

// Catch-all: serve index.html for any non-API route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

// Error Handler Middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
