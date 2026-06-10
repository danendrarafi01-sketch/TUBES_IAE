const STOCK_URL = process.env.STOCK_URL || "http://stock-service:3004";

// Endpoint untuk stock
app.get("/stock/:product_id", async (req, res) => {
  try {
    const resp = await fetch(`${STOCK_URL}/stock/${req.params.product_id}`);
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/stock", async (req, res) => {
  try {
    const resp = await fetch(`${STOCK_URL}/stock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body)
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/stock/reserve", async (req, res) => {
  try {
    const resp = await fetch(`${STOCK_URL}/stock/reserve`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body)
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/stock/restore", async (req, res) => {
  try {
    const resp = await fetch(`${STOCK_URL}/stock/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body)
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Tambahkan juga di daftar endpoints pada route "/"
endpoints: [
  "/produk",
  "/stock/:product_id",
  "/stock (POST)",
  "/stock/reserve",
  "/stock/restore",
  "/keranjang/:user_id",
  "/analytics"
]