const pool = require("../config/db");

// Register user (name + regno)
const registerUser = async (req, res, next) => {
  const { name, regno } = req.body;
  console.log("📩 Incoming body:", req.body);

  if (!name || !regno) {
    return res.status(400).json({ error: "Name and Register Number required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO users (name, regno) VALUES ($1, $2) RETURNING *",
      [name, regno]
    );

    console.log("✅ Insert success:", result.rows[0]);
    res.status(201).json({ message: "User registered", user: result.rows[0] });
  } catch (err) {
    console.error("❌ DB Error:", err);
    next(err); // let errorHandler.js format it
  }
};


module.exports = { registerUser };
