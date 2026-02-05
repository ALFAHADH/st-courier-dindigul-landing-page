import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(
  cors({
    origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((o) => o.trim())
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
});

app.post("/api/pickups", async (req, res) => {
  const { name, phone, address, message } = req.body || {};

  if (!name || !phone || !address) {
    return res.status(400).json({
      error: "Name, phone, and pickup address are required."
    });
  }

  const phoneClean = String(phone).replace(/[^\d+]/g, "");
  if (!/^\+?\d{10,15}$/.test(phoneClean)) {
    return res.status(400).json({
      error: "Please enter a valid phone number."
    });
  }

  try {
    const result = await pool.query(
      "INSERT INTO pickup_requests (name, phone, address, message) VALUES ($1, $2, $3, $4) RETURNING id, created_at",
      [name.trim(), phoneClean, address.trim(), message?.trim() || null]
    );

    res.status(201).json({
      id: result.rows[0].id,
      created_at: result.rows[0].created_at
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to save pickup request." });
  }
});

app.get("/api/pickups", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  try {
    const result = await pool.query(
      "SELECT id, name, phone, address, message, created_at FROM pickup_requests ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    res.json({ items: result.rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load pickup requests." });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on ${port}`);
});
