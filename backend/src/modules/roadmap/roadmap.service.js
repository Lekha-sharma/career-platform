import { createRoadmap } from "./roadmap.repo.js";

const createRoadmapService = async({
    userId,
    company,
    targetRole,
    jobDescription
}) => {
    
    const roadmapCreated = await createRoadmap({ userId, company, targetRole, jobDescription });

    return roadmapCreated;

}

export { createRoadmapService };