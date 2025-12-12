import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

// ⭐⭐⭐ Razorpay + Crypto ⭐⭐⭐
import Razorpay from "razorpay";
import crypto from "crypto";

// ---------- Import Data ----------
import frockData from "./data/Frockdesign.js";
import blouseDataFile from "./data/Blousedesign.js";
import chudidarData from "./data/Chudidardesign.js";
import lehengaData from "./data/Lehengadesign.js";
import handbagData from "./data/Handbagdesign.js";
import partyData from "./data/Partydesign.js";
import slipperData from "./data/Slipperdesign.js";
import watchData from "./data/Watchdesign.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Static images
app.use("/image", express.static(path.join(__dirname, "../front/public/image")));

// ---------- Data Memory Arrays ----------
let blouseItems = Array.isArray(blouseDataFile) ? [...blouseDataFile] : [];
let handbagItems = Array.isArray(handbagData) ? [...handbagData] : [];
let chudidarItems = Array.isArray(chudidarData) ? [...chudidarData] : [];
let slipperItems = Array.isArray(slipperData) ? [...slipperData] : [];
let watchItems = Array.isArray(watchData) ? [...watchData] : [];

// ---------- Admin Auth Config ----------
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const generateToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"] || req.headers["Authorization"];
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer")
    return res.status(401).json({ message: "Invalid authorization format" });

  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// ---------- Admin Login ----------
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = generateToken({ username: ADMIN_USERNAME, role: "admin" });
    return res.json({ token, expiresIn: JWT_EXPIRES_IN });
  }

  return res.status(401).json({ message: "Invalid credentials" });
});

// ---------- Public APIs ----------

// Frock
app.get("/api/frockdetails", (req, res) => res.json(frockData));
app.get("/api/frockdetails/:id", (req, res) => {
  const item = frockData.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Frock not found" });
});

// Blouse
app.get("/api/blousemodel", (req, res) => res.json(blouseItems));
app.get("/api/blousemodel/:id", (req, res) => {
  const item = blouseItems.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Blouse not found" });
});

// Chudidar
app.get("/api/chudidarmodel", (req, res) => res.json(chudidarItems));
app.get("/api/chudidarmodel/:id", (req, res) => {
  const item = chudidarItems.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Chudidar not found" });
});

// Lehenga
app.get("/api/lehengadetails", (req, res) => res.json(lehengaData));
app.get("/api/lehengadetails/:id", (req, res) => {
  const item = lehengaData.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Lehenga not found" });
});

// Handbag
app.get("/api/handbagdetails", (req, res) => res.json(handbagItems));
app.get("/api/handbagdetails/:id", (req, res) => {
  const item = handbagItems.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Handbag not found" });
});

// Partywear
app.get("/api/partydetails", (req, res) => res.json(partyData));
app.get("/api/partydetails/:id", (req, res) => {
  const item = partyData.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Partywear not found" });
});

// Slipper
app.get("/api/slippermodel", (req, res) => res.json(slipperItems));
app.get("/api/slippermodel/:id", (req, res) => {
  const item = slipperItems.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Slipper not found" });
});

// ⭐ WATCH PUBLIC API
app.get("/api/watchmodel", (req, res) => res.json(watchItems));
app.get("/api/watchmodel/:id", (req, res) => {
  const item = watchItems.find((x) => x.id === req.params.id);
  item ? res.json(item) : res.status(404).json({ message: "Watch not found" });
});

// ---------- ADMIN CRUD ----------

// Blouse CRUD
app.post("/api/blousemodel", verifyToken, (req, res) => {
  const obj = req.body;
  if (!obj || !obj.id)
    return res.status(400).json({ message: "Blouse object with unique 'id' required" });
  if (blouseItems.find((x) => x.id === obj.id))
    return res.status(400).json({ message: "Blouse ID exists" });
  blouseItems.push({ ...obj });
  res.status(201).json({ message: "Blouse added", data: obj });
});

app.put("/api/blousemodel/:id", verifyToken, (req, res) => {
  const index = blouseItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Blouse not found" });
  blouseItems[index] = { ...blouseItems[index], ...req.body };
  res.json({ message: "Blouse updated", data: blouseItems[index] });
});

app.delete("/api/blousemodel/:id", verifyToken, (req, res) => {
  const index = blouseItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Blouse not found" });
  const deleted = blouseItems.splice(index, 1)[0];
  res.json({ message: "Blouse deleted", data: deleted });
});

// Handbag CRUD
app.post("/api/handbagdetails", verifyToken, (req, res) => {
  const obj = req.body;
  if (!obj.id) return res.status(400).json({ message: "ID required" });
  if (handbagItems.find((x) => x.id === obj.id))
    return res.status(400).json({ message: "ID exists" });
  handbagItems.push({ ...obj });
  res.status(201).json({ message: "Handbag added", data: obj });
});

app.put("/api/handbagdetails/:id", verifyToken, (req, res) => {
  const index = handbagItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Handbag not found" });
  handbagItems[index] = { ...handbagItems[index], ...req.body };
  res.json({ message: "Handbag updated", data: handbagItems[index] });
});

app.delete("/api/handbagdetails/:id", verifyToken, (req, res) => {
  const index = handbagItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Handbag not found" });
  const deleted = handbagItems.splice(index, 1)[0];
  res.json({ message: "Handbag deleted", data: deleted });
});

// Chudidar CRUD
app.post("/api/chudidarmodel", verifyToken, (req, res) => {
  const obj = req.body;
  if (!obj.id) return res.status(400).json({ message: "ID required" });
  if (chudidarItems.find((x) => x.id === obj.id))
    return res.status(400).json({ message: "ID exists" });
  chudidarItems.push({ ...obj });
  res.status(201).json({ message: "Chudidar added", data: obj });
});

app.put("/api/chudidarmodel/:id", verifyToken, (req, res) => {
  const index = chudidarItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Chudidar not found" });
  chudidarItems[index] = { ...chudidarItems[index], ...req.body };
  res.json({ message: "Chudidar updated", data: chudidarItems[index] });
});

app.delete("/api/chudidarmodel/:id", verifyToken, (req, res) => {
  const index = chudidarItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Chudidar not found" });
  const deleted = chudidarItems.splice(index, 1)[0];
  res.json({ message: "Chudidar deleted", data: deleted });
});

// Slipper CRUD
app.post("/api/slippermodel", verifyToken, (req, res) => {
  const obj = req.body;
  if (!obj.id) return res.status(400).json({ message: "ID required" });
  if (slipperItems.find((x) => x.id === obj.id))
    return res.status(400).json({ message: "ID exists" });
  slipperItems.push({ ...obj });
  res.status(201).json({ message: "Slipper added", data: obj });
});

app.put("/api/slippermodel/:id", verifyToken, (req, res) => {
  const index = slipperItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Slipper not found" });
  slipperItems[index] = { ...slipperItems[index], ...req.body };
  res.json({ message: "Slipper updated", data: slipperItems[index] });
});

app.delete("/api/slippermodel/:id", verifyToken, (req, res) => {
  const index = slipperItems.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Slipper not found" });
  const deleted = slipperItems.splice(index, 1)[0];
  res.json({ message: "Slipper deleted", data: deleted });
});

// WATCH CRUD
app.post("/api/watchmodel", verifyToken, (req, res) => {
  const obj = req.body;
  if (!obj.id)
    return res.status(400).json({ message: "Watch object with unique 'id' required" });
  if (watchItems.find((x) => x.id === obj.id))
    return res.status(400).json({ message: "Watch ID already exists" });

  watchItems.push({ ...obj });
  res.status(201).json({ message: "Watch added successfully", data: obj });
});

app.put("/api/watchmodel/:id", verifyToken, (req, res) => {
  const index = watchItems.findIndex((x) => x.id === req.params.id);
  if (index === -1)
    return res.status(404).json({ message: "Watch not found" });

  watchItems[index] = { ...watchItems[index], ...req.body };
  res.json({ message: "Watch updated", data: watchItems[index] });
});

app.delete("/api/watchmodel/:id", verifyToken, (req, res) => {
  const index = watchItems.findIndex((x) => x.id === req.params.id);
  if (index === -1)
    return res.status(404).json({ message: "Watch not found" });

  const deleted = watchItems.splice(index, 1)[0];
  res.json({ message: "Watch deleted", data: deleted });
});


// ======================================================
// ⭐⭐⭐ RAZORPAY STARTS HERE (Option B: Order + Verify) ⭐⭐⭐
// ======================================================

// Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Order
app.post("/api/razorpay/order", async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: "order_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    res.json(order);
  } catch (error) {
    console.log("Order error:", error);
    res.status(500).json({ message: "Order creation failed" });
  }
});

// Payment Verification
app.post("/api/razorpay/verify", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    res.json({ success: true, message: "Payment verified successfully" });
  } else {
    res.status(400).json({ success: false, message: "Invalid Signature" });
  }
});

// ======================================================
// ⭐⭐⭐ RAZORPAY END ⭐⭐⭐
// ======================================================


// ---------- Default Route ----------
app.get("/", (req, res) => res.send("API is running successfully ✅"));

// ---------- Start Server ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
