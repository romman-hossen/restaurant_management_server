import app from "./app.js";
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "hello world" });
});
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
