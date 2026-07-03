import express from "express";
import cors from "cors";
import mysql from "mysql2";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import { PDFDocument } from "pdf-lib";
import { fileURLToPath } from "url";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// THIS IS REQUIRED
const app = express();

app.use(cors());
app.use(express.json());
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "---" + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /\.(pdf|doc|docx)$/;
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowed.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF and Word files are allowed."));
  }
};
const uploadImage = multer({ storage: multer.memoryStorage() });

const upload = multer({
  storage,
  fileFilter,
});
export default upload;

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* MYSQL CONNECTION */
const db = mysql
  .createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  })
  .promise();

(async () => {
  try {
    await db.connect();
    console.log("Connected to MySQL");
  } catch (err) {
    console.error("Database connection failed:", err);
  }
})();

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("Backend is running");
});

/* =========================
   READ DATA
========================= */
app.get("/api/cash_advance_dashboard", async (req, res) => {
  try {
    const sql = "SELECT * FROM cash_advances";

    const [results] = await db.query(sql);

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

/* =========================
   CREATE DATA
========================= */
app.post("/api/cash_advance_dashboard", async (req, res) => {
  try {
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

    await db.query(sql, [
      dv_date,
      dv_number,
      accountable_official,
      amount,
      spent,
      refund,
      status,
    ]);

    res.json({
      message: "Cash advance created successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

/* =========================
   UPDATE DATA
========================= */
app.put("/api/cash_advance_dashboard/:id", async (req, res) => {
  try {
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

    await db.query(sql, [
      dv_date,
      dv_number,
      accountable_official,
      amount,
      spent,
      refund,
      status,
      id,
    ]);

    res.json({
      message: "Cash advance updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

/* =========================
   DELETE DATA
========================= */
app.delete("/api/cash_advance_dashboard/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM cash_advances WHERE id = ?",
      [id]
    );

    res.json({
      message: "Cash advance deleted successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});
app.get("/onlyoneBonded_Officials", async (req, res) => {
  try {
    const [bondedOfficials] = await db.query(
      "SELECT id, name, is_available FROM bonded_officials ORDER BY id ASC",
    );

    res.json(bondedOfficials);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [
      username,
    ]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "User not found" });
    }

    const user = rows[0];

    if (password !== user.password_hash) {
      return res.status(401).json({ message: "Wrong password" });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        descrip: user.descrip,
        role: user.role,
        image: user.image ? user.image.toString("base64") : null,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/all", async (req, res) => {
  try {
    const [usersRaw] = await db.query(
      "SELECT id, username,  password_hash ,role, descrip, image FROM users",
    );

    const users = usersRaw.map((user) => ({
      ...user,
      image: user.image ? Buffer.from(user.image).toString("base64") : null,
    }));

    const [bondedOfficials] = await db.query(
      "SELECT id, name, is_available FROM bonded_officials",
    );

    const [cashAdvances] = await db.query(`
    SELECT
        ca.id,
        ca.fund,
        ca.dv_date,
        ca.dv_number,
        bo.name AS bonded_official,
        ca.accountable_official,
        ca.amount,
        ca.spent,
        ca.refund,
        ca.status,
        ca.file_path,
        u.username AS created_by,
        ca.created_at
    FROM cash_advances ca
    LEFT JOIN bonded_officials bo
        ON ca.bonded_official_id = bo.id
    LEFT JOIN users u
        ON ca.created_by = u.id
        WHERE ca.deleted_at IS NULL
    ORDER BY ca.created_at DESC
`);

    res.json({
      users,
      bondedOfficials,
      cashAdvances,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});
async function logAudit(cashAdvanceId, userId, action, fieldChanged, oldValue, newValue, dvNumber) {
  await db.query(
    `INSERT INTO audit_logs 
     (cash_advance_id, user_id, action, field_changed, old_value, new_value, dv_number, changed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
    [cashAdvanceId, userId, action, fieldChanged, oldValue, newValue, dvNumber]
  );
}
app.get("/audit_logs", async (req, res) => {
  try {
    const [logs] = await db.query(`
      SELECT
        al.id,
        al.cash_advance_id,
        al.dv_number, 
        u.username,
        al.action,
        al.field_changed,
        al.old_value,
        al.new_value,
        al.changed_at
      FROM audit_logs al
      LEFT JOIN users u
        ON al.user_id = u.id
      LEFT JOIN cash_advances ca
        ON al.cash_advance_id = ca.id
        AND ca.deleted_at IS NULL
      ORDER BY al.changed_at DESC
    `);
    res.json({
      logs,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/* START SERVER */
app.listen(3000, () => {
  console.log(
    "Server running on http://localhost:3000"
  );
});

