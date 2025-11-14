const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const nano = require("nano")("http://admin:password@localhost:5984"); // change admin/password if needed

const app = express();
app.use(cors());
app.use(bodyParser.json());

const dbName = "users";
let db;

// ✅ Create database if it doesn't exist
(async () => {
  try {
    const dbList = await nano.db.list();
    if (!dbList.includes(dbName)) {
      await nano.db.create(dbName);
      console.log(`✅ Database '${dbName}' created.`);
    } else {
      console.log(`ℹ️ Database '${dbName}' already exists.`);
    }
    db = nano.db.use(dbName);
  } catch (err) {
    console.error("❌ CouchDB connection failed:", err);
  }
})();

// Root endpoint
app.get("/", (req, res) => {
  res.send("✅ Node.js + CouchDB backend is running!");
});

// Get all users
app.get("/api/users", async (req, res) => {
  try {
    const data = await db.list({ include_docs: true });
    res.json(data.rows.map(r => r.doc));
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).send(err);
  }
});

// Add new user
app.post("/api/users", async (req, res) => {
  try {
    const result = await db.insert(req.body);
    res.send(result);
  } catch (err) {
    console.error("❌ Error inserting user:", err);
    res.status(500).send(err);
  }
});

app.listen(3000, () => console.log("✅ Backend running at http://localhost:3000"));
