import {   findUserByEmail,
    createUser,
    createRefreshToken,
     } from "./auth.repo.js";
import {generateAccessToken,generateRefreshToken} from "../../utils/token.js"
import bcrypt from "bcrypt"
import { createHash } from "crypto";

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

    const accesstoken = generateAccessToken(existingUser.id)
    const refreshtoken = generateRefreshToken(existingUser.id)

    await saveRefreshTokenService(
        existingUser.id,refreshtoken
    )
    return {
        user: {
            id: existingUser.id,
            username: existingUser.username,
            email: existingUser.email
        },
        accesstoken,
        refreshtoken
    }
}

const saveRefreshTokenService = async (userId, refreshtoken) => {
   
    const tokenHash = createHash("sha256")
        .update(refreshtoken)
    .digest("hex")
     
    const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    )

    const savedToken = await createRefreshToken(
       { userId,
        tokenHash,
        expiresAt}
    )

    return savedToken;
}

export {
    createUserService,
    loginUserService,
    saveRefreshTokenService
}

