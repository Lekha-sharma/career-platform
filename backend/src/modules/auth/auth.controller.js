import {
    createUserService,
    loginUserService,
    logoutUserService,
    refreshUserService
} from "./auth.service.js";
import { refreshCookieOptions } from "../../utils/cookies.js";
import { verifyRefreshToken } from "../../utils/token.js";

const registerController = async (req, res) => {
    try {
        const { email, username, password } = req.body;

        const newUser = await createUserService(email, username, password);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (error) {
        return res.status(409).json({
            success: false,
            message: "user already exists"
        });
    }
};

const loginController = async (req, res) =>{
    try {
        const { email, password } = req.body;

        const result = await loginUserService(email, password);

       res.cookie(
    "refreshToken",
    result.refreshToken,
    refreshCookieOptions
);

      return res.status(200).json({
    message: "Login successful",
    user: result.user,
    accessToken: result.accessToken
});
       

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }


}


const logoutUserController = async (req, res, next) => {
    const refreshToken = req.cookies?.refreshToken;

    const clearRefreshCookie = () => {
        const { maxAge, ...clearOptions } = refreshCookieOptions;
        res.clearCookie("refreshToken", clearOptions);
    };

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "No active refresh session"
        });
    }

    try {
        // Verify signature, but allow an expired JWT to identify
        // its session so the database record can still be revoked.
        verifyRefreshToken(refreshToken, { ignoreExpiration: true });

        const result = await logoutUserService(refreshToken);

        if (result.status === "not_found") {
            clearRefreshCookie();

            return res.status(401).json({
                success: false,
                message: "Invalid refresh session"
            });
        }

        clearRefreshCookie();

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            clearRefreshCookie();

            return res.status(401).json({
                success: false,
                message: "Invalid refresh session"
            });
        }

        return next(error);
    }
};

const clearRefreshCookie = (res) => {
    const { maxAge, ...clearOptions } = refreshCookieOptions;

    res.clearCookie("refreshToken", clearOptions);
};
const refreshUserController = async(req, res, next) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "No active refresh session "
        })
    }

    try {
        
        const result = await refreshUserService(refreshToken);
         
        if (result.status != "rotated") {
            clearRefreshCookie(res);

            return res.status(401).json({
                success: false,
                message: "expired or reused token"
            })
        }

        res.cookie(
            "refreshToken"
            ,result.refreshToken
            ,refreshCookieOptions
        )

        res.status(200).json({
            success: true,
            message: "token refreshed successfully",
            accesToken: result.accessToken

        })



    } catch (error) {
           if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
               clearRefreshCookie(res);

            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh session"
            });
        }

        return next(error);
    }

}

export {
    registerController,
    loginController,
    logoutUserController,
    refreshUserController
};