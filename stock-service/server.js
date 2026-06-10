const express = require("express");
const mysql = require("mysql2/promise");
const app = express();
const PORT = 3004;

app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || "stock-db",
  user: process.env.DB_USER || "stock_user",
  password: process.env.DB_PASSWORD || "stock_pass",
  database: process.env.DB_NAME || "stock_db",
  port: 3306
};

let db;

async function connectWithRetry(retries = 20, delay = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      db = await mysql.createConnection(dbConfig);
      console.log("Stock service connected to MySQL");
      return;
    } catch (err) {
      console.log(`Waiting for MySQL... attempt ${i}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error("Cannot connect to MySQL");
}

async function initDatabase() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS stocks (
      product_id INT PRIMARY KEY,
      quantity INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM stocks");
  if (rows[0].total === 0) {
    await db.execute(`
      INSERT INTO stocks (product_id, quantity) VALUES
      (1, 100),
      (2, 200),
      (3, 50)
    `);
    console.log("Sample stock inserted");
  }
}

app.get("/health", (req, res) => {
  res.json({ service: "stock-service", database: "mysql", status: "running" });
});

app.get("/stock/:product_id", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT product_id, quantity FROM stocks WHERE product_id = ?", [req.params.product_id]);
    if (rows.length === 0) return res.status(404).json({ message: "Stock not found" });
    res.json({ data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/stock", async (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || quantity === undefined) {
    return res.status(400).json({ error: "product_id and quantity required" });
  }
  try {
    await db.execute(
      "INSERT INTO stocks (product_id, quantity) VALUES (?, ?) ON DUPLICATE KEY UPDATE quantity = ?",
      [product_id, quantity, quantity]
    );
    res.json({ message: "Stock updated", product_id, quantity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/stock/reserve", async (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || !quantity || quantity <= 0) {
    return res.status(400).json({ error: "product_id and positive quantity required" });
  }
  try {
    await db.execute("START TRANSACTION");
    const [rows] = await db.execute("SELECT quantity FROM stocks WHERE product_id = ? FOR UPDATE", [product_id]);
    if (rows.length === 0) {
      await db.execute("ROLLBACK");
      return res.status(404).json({ error: "Product not found in stock" });
    }
    const currentStock = rows[0].quantity;
    if (currentStock < quantity) {
      await db.execute("ROLLBACK");
      return res.status(400).json({ error: "Insufficient stock", available: currentStock });
    }
    await db.execute("UPDATE stocks SET quantity = quantity - ? WHERE product_id = ?", [quantity, product_id]);
    await db.execute("COMMIT");
    res.json({ message: "Stock reserved", product_id, reserved: quantity, remaining: currentStock - quantity });
  } catch (err) {
    await db.execute("ROLLBACK");
    res.status(500).json({ error: err.message });
  }
});

app.post("/stock/restore", async (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || !quantity || quantity <= 0) {
    return res.status(400).json({ error: "product_id and positive quantity required" });
  }
  try {
    await db.execute("UPDATE stocks SET quantity = quantity + ? WHERE product_id = ?", [quantity, product_id]);
    res.json({ message: "Stock restored", product_id, quantity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  await connectWithRetry();
  await initDatabase();
  app.listen(PORT, () => console.log(`Stock service running on port ${PORT}`));
}
startServer();