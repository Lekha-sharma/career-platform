import { createUser, findUserByEmail } from "./auth.repo.js";
import {generateAccessToken,generateRefreshToken} from "../../utils/token.js"
import bcrypt from "bcrypt"

const createUserService = async (email, username, password) => {

    const finduser = await findUserByEmail(email)
    
    if (finduser) {
    throw new error("email already exists")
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

   

    // const isPasswordCorrect = bcrypt.compare(
    //     password,
    //     existingUser.passwordHash
    // )

    // if (!isPasswordCorrect) {
    //             throw new error("Incorrect password")

    // }
if (!existingUser) {
    throw new Error("Invalid email or password")
}
const isPasswordCorrect = await bcrypt.compare(password, existingUser.passwordHash)
if (!isPasswordCorrect) {
    throw new Error("Invalid email or password")
}
    const accesstoken = generateAccessToken(existingUser.id)
    const refreshtoken = generateRefreshToken(existingUser.id)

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

export {createUserService, loginUserService}

