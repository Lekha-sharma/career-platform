import express from "express";
import authRouter from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
const app = express();

app.use(express.json())

app.get("/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Career Platform API is running"
    });
});

app.use(cookieParser())

app.use("/api/v1/auth", authRouter)


export default app;