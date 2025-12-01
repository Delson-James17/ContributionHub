import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// --- Middlewares ---
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// --- ROUTES ---
import authRoutes from "./interfaces/http/routes/auth.routes";
import projectRoutes from "./interfaces/http/routes/project.routes";
import contributionRoutes from "./interfaces/http/routes/contribution.routes";
import dashboardRoutes from "./interfaces/http/routes/dashboard.routes";
import notificationRoutes from "./interfaces/http/routes/notificationRoutes";
import userRoutes from "./interfaces/http/routes/user.routes";
import uploadRoutes from "./interfaces/http/routes/upload.routes";
// Register them
app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);
app.use("/contributions", contributionRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/notifications", notificationRoutes);
app.use("/users", userRoutes);
app.use("/upload", uploadRoutes);

export default app;
