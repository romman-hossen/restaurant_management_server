import express from "express";
import authRouter from "./routes/auth.router.js";
import { AppError } from "./common/index.js";
import { errorHandler } from "./middlewares/index.js";

const app = express();

app.use(express.json());

app.use("/auth", authRouter);

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;
