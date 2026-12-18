const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    if (res.headersSent) {
        return next(err);
    }

    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.statusCode
            ? err.message
            : "Internal server error"
    });
};

export { errorHandler };