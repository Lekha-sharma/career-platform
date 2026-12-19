import { Router } from "express";
import { verifyUser } from "../auth/auth.middleware.js";
import { validateCreateRoadmap } from "./roadmap.validation.js";
import { createRoadmapController } from "./roadmap.controller.js";

const roadmapRouter = Router();

roadmapRouter.post(
    "/",
    verifyUser,
    validateCreateRoadmap,
    createRoadmapController
);

export default roadmapRouter;