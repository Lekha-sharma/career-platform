import { Router } from "express";
import { loginController, registerController } from "./auth.controller.js";

const authRouter = Router()

authRouter.get("/register", registerController)

authRouter.post("/login", loginController)

export default authRouter 