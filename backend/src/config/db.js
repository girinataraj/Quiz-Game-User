const { Pool } = require("pg");
require("dotenv").config();

console.log("ENV CHECK:", {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  db: process.env.DB_NAME,
});


const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.connect()
  .then(client => {
    console.log("✅ Connected to PostgreSQL:", process.env.DB_NAME);
    client.release();
  })
  .catch(err => {
    console.error("❌ DB Connection Error:", err.message);
  });

  

module.exports = pool;
