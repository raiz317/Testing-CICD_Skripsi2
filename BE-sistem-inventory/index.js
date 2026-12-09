import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import passport from "./config/passport.js";
import Router from "./routes/routes.js";
import db from "./config/db.js";

dotenv.config();
const app = express();
const port = process.env.PORT;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  session({
    secret: process.env.SECRET_SESSION || "BE_Instockfow_Secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 60 * 60 * 1000,
    },
  }),
);

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.status(200).json({ status: "ok" });
  } catch (e) {
    console.error("Health check gagal:", e);
    res.status(503).json({ status: "error" });
  }
});

app.use(passport.initialize());
app.use(passport.session());

app.use(Router);

app.use((req, res) => {
  res.status(404).json({
    status: 404,
    message: `Rute API [${req.method}] ${req.originalUrl} tidak ditemukan di server!`,
  });
});

app.listen(port, () => {
  console.log(`Server running is port ${port}`);
});
