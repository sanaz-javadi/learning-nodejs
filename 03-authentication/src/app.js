import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import connectDB from "./config/database.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);

connectDB();

app.use(errorHandler);

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
