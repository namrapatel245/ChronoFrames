require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const promptRoutes = require("./routes/promptRoutes");
const adminRoutes = require("./routes/adminRoutes"); // 🔐 ADMIN AUTH

const app = express();

/* =========================
   🌐 MIDDLEWARE
   ========================= */
app.use(
    cors({
        origin: [
            "http://localhost:5173", // Vite dev
            "http://localhost:3000"  // optional
        ],
        credentials: true
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================
   📌 ROUTES
   ========================= */
app.use("/api/prompts", promptRoutes);
app.use("/api/admin", adminRoutes);

/* =========================
   🏠 HEALTH CHECK
   ========================= */
app.get("/", (req, res) => {
    res.send("ChronoFrames API is running 🚀");
});

/* =========================
   🗄️ DATABASE + SERVER
   ========================= */
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB connected");
        app.listen(process.env.PORT || 5000, () => {
            console.log(
                `🚀 Server running on port ${process.env.PORT || 5000}`
            );
        });
    })
    .catch((err) => {
        console.error("❌ MongoDB connection failed", err);
    });
