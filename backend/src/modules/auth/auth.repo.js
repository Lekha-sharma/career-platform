    import {db} from "../../config/db.js"
    import { users, refreshTokens } from "../../config/db/schema.js"
    import {eq,and , isNull } from "drizzle-orm"

    // creating user for registration 
    const createUser = async (userData) => {
        const query = await db.insert(users)
            .values(userData)
        .returning()

        return query[0];

    }


    // finding user by emial for login
    const findUserByEmail = async (email) => {
        const query = await db.select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        return query[0];
    };

    // create refresh token 
    const createRefreshToken = async (tokenData) => {
        const query = await db.insert(refreshTokens)
            .values(tokenData)
            .returning()
        
        return query[0];

    }

    // finding refresh token by hash
    const findRefreshTokenByHash = async (tokenHash) => {

        const query = await db.select()
            .from(refreshTokens)
            .where(eq(refreshTokens.tokenHash,tokenHash))
            .limit(1)    
        return query[0];
    }

    // revoke refresh token when expired or login 
    const revokeRefreshToken = async (tokenHash) => {
        const query = await db.update(refreshTokens)
            .set({
            revokedAt: new Date()
            })
            .where(eq(refreshTokens.tokenHash,tokenHash))
            .returning()
        return query[0]
    }

    // find revoked refresh token 
        const findActiveRefreshTokenByHash
         = async (tokenHash) => {
            const query = await db.select()
                .from(refreshTokens)
                .where(
                    and(

                        eq(refreshTokens.tokenHash, tokenHash)// find the equal hashes match
                        ,isNull(refreshTokens.revokedAt) // token is not revoked 
                        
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
        findActiveRefreshTokenByHash
        
    }