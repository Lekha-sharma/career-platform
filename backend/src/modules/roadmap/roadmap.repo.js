import { db } from "../../config/db.js";
import { roadmaps } from "../../config/db/schema.js";

const createRoadmap = async ({ userId, company, targetRole, jobDescription }) => {
    const [roadmap] = await db.insert(roadmaps)
        .values(
            {
                userId,
                company,
                targetRole,
                jobDescription: jobDescription ?? null
        }
    )
        .returning()
    return roadmap;
}

export { createRoadmap };