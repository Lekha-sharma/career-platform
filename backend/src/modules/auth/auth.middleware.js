import { verifyAccessToken } from "../../utils/token.js";

export const verifyUser = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access token is required"
            });
        }

const [scheme, token, ...extra] = authHeader.split(" ");

if (
    scheme !== "Bearer" ||
    !token ||
    extra.length > 0
) {
    return res.status(401).json({
        success: false,
        message: "Invalid authorization header"
    });
}
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization header"
            });
        }

        const decoded = verifyAccessToken(token);

        if (
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid access token payload"
            });
        }

        req.user = {
            id: decoded.id
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token"
        });
    }
};

