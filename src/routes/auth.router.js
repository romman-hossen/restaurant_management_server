import express from "express";

const router = express.Router();

router.post("/register", (req, res, next) => {
  res.send("From Register");
});

router.post("/login", (req, res, next) => {
  res.send("FROM login");
});


export default router;
