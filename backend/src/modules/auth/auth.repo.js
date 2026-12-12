import {db} from "../../config/db.js"
import { users, refreshTokens } from "../../config/db/schema.js"
import {eq,and , isNull } from "drizzle-orm"


const createUser = async (userData) => {
    const query = await db.insert(users)
        .values(userData)
    .returning()

    return query[0];

}

const findUserByEmail = async (email) => {
    const query = await db.select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

    return query[0];
};

const createRefreshToken = async (tokenData) => {
    const query = await db.insert(refreshTokens)
        .values(tokenData)
        .returning()
    
    return query[0];

}
const findRefreshTokenByHash = async (tokenHash) => {

    const query = await db.select()
        .from(refreshTokens)
        .where(eq(refreshTokens.tokenHash,tokenHash))
        .limit(1)    
    return query[0];
}

const revokeRefreshToken = async (tokenHash) => {
    const query = await db.update(refreshTokens)
        .set({
        revokedAt: new Date()
        })
        .where(eq(refreshTokens.tokenHash,tokenHash))
        .returning()
    return query[0]
}

const findRevokeRefreshToken = async (tokenHash) => {
    const query = await db.select()
        .from(refreshTokens)
        .where(
            and(

                eq(refreshTokens.tokenHash, tokenHash)
                 ,isNull(refreshTokens.revokedAt)
                
        )
    )
    .limit(1)
 
    return query[0]
}


export {
    findUserByEmail,
    createUser,
    createRefreshToken,
    findRefreshTokenByHash,
    revokeRefreshToken,
    findRevokeRefreshToken
}