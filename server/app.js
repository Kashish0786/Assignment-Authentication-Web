const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes.js");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("RSVR Authentication API is running");
});

module.exports = app;
