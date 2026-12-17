import { Router } from "express";
import {
    loginController,
    logoutUserController,
    refreshUserController,
    registerController
} from "./auth.controller.js";

const authRouter = Router()

authRouter.post("/register", registerController)

authRouter.post("/login", loginController)

authRouter.post("/logout", logoutUserController)

authRouter.post("/refresh", refreshUserController);

export default authRouter   