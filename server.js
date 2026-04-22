const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const studyRoutes = require("./routes/studyRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const adaptiveRoutes = require("./routes/adaptiveRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const { register, login } = require("./controllers/authController");
const {
  addSession,
  getDailyTotal,
  getWeeklyStats
} = require("./controllers/studyController");
const {
  getConsistencyScore,
  getStreak,
  getHeatmap
} = require("./controllers/analyticsController");
const { getAdaptiveGoal } = require("./controllers/adaptiveController");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/study", studyRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/adaptive", adaptiveRoutes);

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "dashboard.html"));
});

app.get("/analytics", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "analytics.html"));
});

app.get("/focus", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "focus.html"));
});

app.post("/register", register);
app.post("/login", login);
app.post("/add-session", authMiddleware, addSession);
app.get("/daily-total", authMiddleware, getDailyTotal);
app.get("/weekly-stats", authMiddleware, getWeeklyStats);
app.get("/consistency-score", authMiddleware, getConsistencyScore);
app.get("/streak", authMiddleware, getStreak);
app.get("/heatmap", authMiddleware, getHeatmap);
app.get("/adaptive-goal", authMiddleware, getAdaptiveGoal);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
