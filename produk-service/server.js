const express = require("express");
const mysql = require("mysql2/promise");
const app = express();
const PORT = 3001;

app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || "produk-db",
  user: process.env.DB_USER || "produk_user",
  password: process.env.DB_PASSWORD || "produk_pass",
  database: process.env.DB_NAME || "produk_db",
  port: 3306
};

let db;

async function connectWithRetry(retries = 20, delay = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      db = await mysql.createConnection(dbConfig);
      console.log("Produk service connected to MySQL");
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
    CREATE TABLE IF NOT EXISTS produk (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nama VARCHAR(100) NOT NULL,
      harga INT NOT NULL
    )
  `);
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM produk");
  if (rows[0].total === 0) {
    await db.execute(`
      INSERT INTO produk (nama, harga) VALUES
      ('Laptop', 7500000),
      ('Mouse', 150000),
      ('Keyboard', 350000)
    `);
    console.log("Sample produk inserted");
  }
}

app.get("/health", (req, res) => {
  res.json({ service: "produk-service", database: "mysql", status: "running" });
});

app.get("/produk", async (req, res) => {
  try {
    const [produk] = await db.execute("SELECT * FROM produk");
    res.json({ service: "produk-service", data: produk });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/produk/:id", async (req, res) => {
  try {
    const [produk] = await db.execute("SELECT * FROM produk WHERE id = ?", [req.params.id]);
    if (produk.length === 0) return res.status(404).json({ message: "Produk tidak ditemukan" });
    res.json({ data: produk[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/produk", async (req, res) => {
  const { nama, harga } = req.body;
  if (!nama || !harga) return res.status(400).json({ error: "nama dan harga required" });
  try {
    const [result] = await db.execute("INSERT INTO produk (nama, harga) VALUES (?, ?)", [nama, harga]);
    res.status(201).json({ id: result.insertId, nama, harga });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  await connectWithRetry();
  await initDatabase();
  app.listen(PORT, () => console.log(`Produk service running on port ${PORT}`));
}
startServer();