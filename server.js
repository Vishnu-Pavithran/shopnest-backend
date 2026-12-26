require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const logger = require("./middleware/logger");

const userRoutes = require("./routes/users");
const orderRoutes = require("./routes/orders");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware
app.use(express.json());

// Custom middleware
app.use(logger);

//Cors

const corsOptions = {
  origin: ["http://localhost:5173", "https://shopnestonlineapp.netlify.app"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsOptions));

// Routes
app.get("/", (req, res) => res.json({ message: "Express API running" }));
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// Error middleware
app.use(notFound);
app.use(errorHandler);

mongoose
  .connect(process.env.DB_URI)
  .then(() => {
    console.log("Connected to mongoDB");
    app.listen(PORT, () =>
      console.log(`Server running at http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.log("MongoDB connection failed", err.message);
    process.exit(1);
  });
