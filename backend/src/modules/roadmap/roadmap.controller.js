import { createRoadmapService } from "./roadmap.service.js";

const createRoadmapController = async (req, res, next) => {
    try {
        const {
            company,
            targetRole,
            jobDescription
        } = req.body;

        const userId = req.user.id

        const roadmap = await createRoadmapService({
            userId,
            company,
            targetRole,
            jobDescription
        });

        return res.status(201).json({
            success: true,
            message: "Roadmap created successfully",
            data: roadmap
        });

    } catch (error) {
        next(error);
    }
};

export {
    createRoadmapController
};