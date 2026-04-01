const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());

const PORT = 5001;
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'task_01_ecommerce_listing',
});

app.get('/products', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, image, price FROM products ORDER BY id');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Database error', error: error.message });
  }
});

app.listen(PORT, () => console.log(`Task 1 API running on ${PORT}`));



