import express from "express";
import cors from "cors";
import mysql from "mysql2";
import dotenv from "dotenv";

/* LOAD ENV */
dotenv.config();

const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());

/* MYSQL CONNECTION */
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

/* CONNECT MYSQL */
db.connect((err) => {
  if (err) {
    console.log("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL");
  }
});

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("Backend is running");
});

/* =========================
   READ DATA
========================= */
app.get("/api/cash_advance_dashboard", (req, res) => {
  const sql = "SELECT * FROM cash_advances";

  db.query(sql, (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json(err);
    }

    res.json(results);
  });
});

/* =========================
   CREATE DATA
========================= */
app.post("/api/cash_advance_dashboard", (req, res) => {
  const {
    dv_date,
    dv_number,
    accountable_official,
    amount,
    spent,
    refund,
    status,
  } = req.body;

  const sql = `
    INSERT INTO cash_advances
    (
      dv_date,
      dv_number,
      accountable_official,
      amount,
      spent,
      refund,
      status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      dv_date,
      dv_number,
      accountable_official,
      amount,
      spent,
      refund,
      status,
    ],
    (err, result) => {
      if (err) {
        console.log(err);

        return res.status(500).json(err);
      }

      res.json({
        message:
          "Cash advance created successfully",
      });
    }
  );
});

/* =========================
   UPDATE DATA
========================= */
app.put(
  "/api/cash_advance_dashboard/:id",
  (req, res) => {
    const { id } = req.params;

    const {
      dv_date,
      dv_number,
      accountable_official,
      amount,
      spent,
      refund,
      status,
    } = req.body;

    console.log("UPDATE ID:", id); 
    
    console.log("UPDATE DATA:", req.body);

    const sql = `
      UPDATE cash_advances
      SET
        dv_date = ?,
        dv_number = ?,
        accountable_official = ?,
        amount = ?,
        spent = ?,
        refund = ?,
        status = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        dv_date,
        dv_number,
        accountable_official,
        amount,
        spent,
        refund,
        status,
        id,
      ],
      (err, result) => {
        if (err) {
          console.log("MYSQL UPDATE ERROR:", err);

          return res.status(500).json(err);
        }

        console.log("UPDATED:", result);

        res.json({
          message:
            "Cash advance updated successfully",
        });
      }
    );
  }
);

/* =========================
   DELETE DATA
========================= */
app.delete(
  "/api/cash_advance_dashboard/:id",
  (req, res) => {
    const { id } = req.params;

    const sql =
      "DELETE FROM cash_advances WHERE id = ?";

    db.query(sql, [id], (err, result) => {
      if (err) {
        console.log(err);

        return res.status(500).json(err);
      }

      res.json({
        message:
          "Cash advance deleted successfully",
      });
    });
  }
);

/* START SERVER */
app.listen(3000, () => {
  console.log(
    "Server running on http://localhost:3000"
  );
});

