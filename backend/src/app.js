import express from "express";
import authRouter from "./modules/auth/auth.routes.js";
const app = express();

app.use(express.json())

app.get("/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Career Platform API is running"
    });
});

app.use("/api/v1/auth", authRouter)


export default app;