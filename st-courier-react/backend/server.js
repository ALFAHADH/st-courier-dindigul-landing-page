import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const jwtSecret = process.env.JWT_SECRET || "change-me";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ensureAdminUser = async () => {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return;

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING",
    [username, hash]
  );
};

const waitForDatabase = async (retries = 10, delayMs = 2000) => {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return true;
    } catch (error) {
      if (attempt === retries) throw error;
      await sleep(delayMs);
    }
  }
  return false;
};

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

const requireAuth = (req, res, next) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
};

const normalizePhone = (value) => String(value || "").replace(/[^\d+]/g, "");
const isValidPhone = (value) => /^\+?\d{10,15}$/.test(normalizePhone(value));

app.post("/api/pickup-request", async (req, res) => {
  const {
    customer_name,
    phone_number,
    pickup_address,
    destination_address,
    courier_type,
    parcel_weight,
    message
  } = req.body || {};

  if (
    !customer_name ||
    !phone_number ||
    !pickup_address ||
    !destination_address ||
    !courier_type ||
    !parcel_weight
  ) {
    return res.status(400).json({
      error:
        "Customer name, phone, pickup address, destination address, courier type, and parcel weight are required."
    });
  }

  if (!isValidPhone(phone_number)) {
    return res.status(400).json({
      error: "Please enter a valid phone number."
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO pickup_requests
        (customer_name, phone_number, pickup_address, destination_address, courier_type, parcel_weight, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, created_at`,
      [
        customer_name.trim(),
        normalizePhone(phone_number),
        pickup_address.trim(),
        destination_address.trim(),
        courier_type.trim(),
        String(parcel_weight).trim(),
        message?.trim() || null
      ]
    );

    res.status(201).json({
      id: result.rows[0].id,
      created_at: result.rows[0].created_at
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to save pickup request." });
  }
});

app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  try {
    const result = await pool.query(
      "SELECT id, username, password_hash FROM admin_users WHERE username = $1",
      [username]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials." });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials." });

    const token = jwt.sign({ sub: user.id, username: user.username }, jwtSecret, {
      expiresIn: "8h"
    });

    return res.json({ token });
  } catch (error) {
    return res.status(500).json({ error: "Login failed." });
  }
});

app.get("/api/pickup-requests", requireAuth, async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const status = req.query.status || "All";
  const q = req.query.q ? `%${req.query.q}%` : null;

  const filters = [];
  const values = [];

  if (status && status !== "All") {
    values.push(status);
    filters.push(`status = $${values.length}`);
  }
  if (q) {
    values.push(q);
    filters.push(
      `(customer_name ILIKE $${values.length} OR phone_number ILIKE $${values.length})`
    );
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  try {
    const result = await pool.query(
      `SELECT id, customer_name, phone_number, pickup_address, destination_address,
        courier_type, parcel_weight, message, status, created_at
       FROM pickup_requests
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${values.length + 1}`,
      [...values, limit]
    );
    res.json({ items: result.rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load pickup requests." });
  }
});

app.put("/api/pickup-request/:id", requireAuth, async (req, res) => {
  const { status } = req.body || {};
  if (!status) {
    return res.status(400).json({ error: "Status is required." });
  }

  try {
    const result = await pool.query(
      "UPDATE pickup_requests SET status = $1 WHERE id = $2 RETURNING id, status",
      [status, req.params.id]
    );
    if (!result.rowCount) {
      return res.status(404).json({ error: "Request not found." });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update status." });
  }
});

app.delete("/api/pickup-request/:id", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM pickup_requests WHERE id = $1",
      [req.params.id]
    );
    if (!result.rowCount) {
      return res.status(404).json({ error: "Request not found." });
    }
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete request." });
  }
});

app.listen(port, async () => {
  try {
    await waitForDatabase();
    await ensureAdminUser();
  } catch (error) {
    console.error("Failed to ensure admin user", error);
  }
  console.log(`Backend listening on ${port}`);
});
