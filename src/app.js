import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.router.js";
import { AppError } from "./common/index.js";
import { errorHandler } from "./middlewares/index.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "hello world" });
});

app.use("/auth", authRouter);

app.use((req, res, next) => {
  return next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;
