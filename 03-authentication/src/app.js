import express from "express";
import authRoutes from "./routes/auth.routes.js";
import connectDB from "./config/database.js";

const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
connectDB();

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
