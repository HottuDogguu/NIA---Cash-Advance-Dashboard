import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import 'dotenv/config';

const app = express();
app.use(cors());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE
});

// THIS IS THE ROUTE
// The endpoint your frontend is calling
app.get('/api/cash_advance', (req, res) => {
  // CHANGED: Use the correct table name 'cash_advances'
  db.query('SELECT * FROM cash_advances', (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});