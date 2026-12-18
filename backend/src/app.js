import express from "express";
import authRouter from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/error.middleware..js";
const app = express();

app.use(express.json())
app.use(cookieParser())

app.get("/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Career Platform API is running"
    });
});
 

app.use("/api/v1/auth", authRouter)

app.use(errorHandler);



export default app;