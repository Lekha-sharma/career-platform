import jwt from "jsonwebtoken"
import { randomUUID } from "crypto";

const generateAccessToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    )

};


// const generateRefreshToken = (userId) => {
//     return jwt.sign(
//         {
//             id: userId,
//             jti: randomUUID()
//         },
//         process.env.JWT_REFRESH_SECRET,
//         { expiresIn: "7d" }
//     );
// };
const generateRefreshToken = (userId) => {
    return jwt.sign(
        {
            id: userId,
            jti: randomUUID()
        },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: "7d",
            algorithm: "HS256"
        }
    );
};

const verifyAccessToken = (token) => {
    return jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET,
        {
            algorithms: ["HS256"]
        }
    );
};

const verifyRefreshToken = (token, options = {}) => {
    return jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET,
        {
            algorithms: ["HS256"],
            ignoreExpiration: options.ignoreExpiration ?? false
        }
    );
};


export {
    generateAccessToken
    , generateRefreshToken
    , verifyRefreshToken
    ,verifyAccessToken
}