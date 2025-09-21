const express = require("express");
require("dotenv").config();
const cors = require("cors");
require("dotenv").config();

const userRoutes = require("./routes/userRoutes");
const quizRoutes = require("./routes/quizRoutes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", userRoutes);
app.use("/api/quizzes", quizRoutes);

// Error handling middleware (last one)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
