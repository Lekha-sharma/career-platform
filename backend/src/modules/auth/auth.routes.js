import { Router } from "express";
import { loginController, logoutUserController, registerController } from "./auth.controller.js";

const authRouter = Router()

authRouter.post("/register", registerController)

authRouter.post("/login", loginController)

authRouter.post("/logout", logoutUserController)

export default authRouter 