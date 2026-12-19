

const validateCreateRoadmap = (req, res, next) => {
    const { company, targetRole, jobDescription } = req.body;

    if (
        typeof company !== "string" ||
        !company.trim() ||
        company.trim().length > 150
    ) {
        return res.status(400).json({
            success: false,
            message: "Company must be a non-empty string with a maximum of 150 characters"
        });
    }

    if (
        typeof targetRole !== "string" ||
        !targetRole.trim() ||
        targetRole.trim().length > 150
    ) {
        return res.status(400).json({
            success: false,
            message: "Target role must be a non-empty string with a maximum of 150 characters"
        });
    }

    if (
        jobDescription !== undefined &&
        jobDescription !== null &&
        (
            typeof jobDescription !== "string" ||
            jobDescription.trim().length > 10000
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Job description must be a string with a maximum of 10000 characters"
        });
    }

    req.body.company = company.trim();
    req.body.targetRole = targetRole.trim();
    req.body.jobDescription = jobDescription?.trim() || null;

    next();
};

export {
    validateCreateRoadmap
};