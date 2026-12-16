import { loginService, registerService } from "../services/index.js";

export const register = async (req, res) => {
  const result = await registerService(req.body);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result,
  });
};

export const login = async (req, res) => {
  const result = await loginService(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
