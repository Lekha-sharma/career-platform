import {   findUserByEmail,
    createUser,
    createRefreshToken,
    logoutRefreshToken,
    rotateRefreshToken,

} from "./auth.repo.js";
import {
    generateAccessToken
    , generateRefreshToken
    , verifyRefreshToken
} from "../../utils/token.js"

import bcrypt from "bcrypt"
import {
    createHash,
    randomUUID
} from "crypto";

const createUserService = async (email, username, password) => {

    const finduser = await findUserByEmail(email)
    
    if (finduser) {
    throw new Error("email already exists")
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    
    const newUser = await createUser(
        {
            email,
            username,
            passwordHash: hashedPassword,
        }
    )

    return newUser;
    
}

const loginUserService = async (email, password) => {
    
    const existingUser = await findUserByEmail(email)

if (!existingUser) {
    throw new Error("Invalid email or password")
    }
    
const isPasswordCorrect = await bcrypt.compare(password, existingUser.passwordHash)

    if (!isPasswordCorrect) {
    throw new Error("Invalid email or password")
    }

    const accessToken = generateAccessToken(existingUser.id)
    const refreshToken = generateRefreshToken(existingUser.id)
    const familyId = randomUUID();

    await saveRefreshTokenService(
        existingUser.id,
        refreshToken,
                familyId
    )

    return {
        user: {
            id: existingUser.id,
            username: existingUser.username,
            email: existingUser.email
        },
        accessToken,
        refreshToken
    }
}

const saveRefreshTokenService = async (userId, refreshtoken, familyId) => {
   
    const tokenHash = createHash("sha256")
        .update(refreshtoken)
    .digest("hex")
     
    const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    )

    const savedToken = await createRefreshToken(
        {
            userId,
           familyId,
        tokenHash,
        expiresAt}
    )

    return savedToken;
}

const logoutUserService = async (refreshToken) => {
    const tokenHash = createHash("sha256")
        .update(refreshToken)
    .digest("hex")
    
    const logout = await logoutRefreshToken(tokenHash);
    return logout;
}


const refreshUserService = async (refreshToken) => {

    const decodedToken = verifyRefreshToken(refreshToken)
        console.log("2. JWT verified:", decodedToken.id);

    if (!Number.isInteger(decodedToken.id) ||
        decodedToken.id <= 0 ||
        typeof decodedToken.jti != "string"
    ) {
        return {status: "Invalid"}
    }
    const tokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex")
    console.log("Incoming token hash:", tokenHash);
    
    const newRefreshToken = generateRefreshToken(decodedToken.id)

    const newTokenHash = createHash("sha256")
        .update(newRefreshToken)
        .digest("hex")
    
    const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    )

    const result = await rotateRefreshToken(tokenHash, {
        tokenHash: newTokenHash,
        expiresAt: expiresAt
    })

    if (result.status != "rotated")
        
    {
        return result;
    }
    
    const accessToken = generateAccessToken(decodedToken.id)

    return {
         status: "rotated",
        accessToken,
        refreshToken: newRefreshToken
    }
}
export {
    createUserService,
    loginUserService,
    saveRefreshTokenService,
    logoutUserService,
    refreshUserService,
}

