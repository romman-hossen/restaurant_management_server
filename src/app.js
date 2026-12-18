import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.router.js";
import categoryRouter from "./routes/category.router.js";
import menuRouter from "./routes/menu.router.js";
import customerRouter from "./routes/customer.router.js";
import messageRouter from "./routes/message.router.js";
import reservationRouter from "./routes/reservation.router.js";
import orderRouter from "./routes/order.router.js";
import adminRouter from "./routes/admin.router.js";
import { AppError } from "./common/index.js";
import { errorHandler } from "./middlewares/index.js";

const app = express();

app.use(cors());
// Food cards carry a picture, so /menu reads its own, bigger body.
app.use("/menu", menuRouter);
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "hello world" });
});

app.use("/auth", authRouter);
app.use("/categories", categoryRouter);
app.use("/orders", orderRouter);
app.use("/reservations", reservationRouter);
app.use("/customers", customerRouter);
app.use("/messages", messageRouter);
app.use(adminRouter);

app.use((req, res, next) => {
  return next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;
