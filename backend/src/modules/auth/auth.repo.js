    import {db} from "../../config/db.js"
    import { users, refreshTokens } from "../../config/db/schema.js"
import {
    eq,
    and,
    isNull,
    gt,
    sql
} from "drizzle-orm"

const lockTokenFamily = async (tx,familyId) => {
    await tx.execute(
        sql`SELECT pg_advisory_xact_lock(
            hashtextextended(${familyId}::text, 0)
        )`
    )
}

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
const findActiveRefreshTokenByHash  = async (tokenHash) => {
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

// reusing the used token or issuing a refreshed token 

const rotateRefreshToken = async (tokenHash, newTokenData) => {
    return db.transaction(async (tx) => {
        const now = new Date();

        // 1. Find the token to identify its family.
        const [initialToken] = await tx.select()
            .from(refreshTokens)
            .where(eq(refreshTokens.tokenHash, tokenHash))
            .limit(1);

        if (!initialToken) {
            return { status: "not_found" };
        }

        // 2. Serialize refresh operations within this token family.
        await lockTokenFamily(tx, initialToken.familyId);

        // 3. Lock and re-read the token after acquiring the family lock.
        const [currentToken] = await tx.select()
            .from(refreshTokens)
            .where(eq(refreshTokens.tokenHash, tokenHash))
            .limit(1)
            .for("update");

        if (!currentToken) {
            return { status: "not_found" };
        }

        // 4. Detect reuse of a previously revoked token.
        if (currentToken.revokedAt) {
            await tx.update(refreshTokens)
                .set({ revokedAt: now })
                .where(
                    and(
                        eq(refreshTokens.familyId, currentToken.familyId),
                        isNull(refreshTokens.revokedAt)
                    )
                );

            return { status: "reuse_detected" };
        }

        // 5. Reject expired tokens.
        if (currentToken.expiresAt <= now) {
            return { status: "expired" };
        }

        // 6. Revoke the existing token.
        const [revokedToken] = await tx.update(refreshTokens)
            .set({ revokedAt: now })
            .where(
                and(
                    eq(refreshTokens.tokenHash, tokenHash),
                    isNull(refreshTokens.revokedAt),
                    gt(refreshTokens.expiresAt, now)
                )
            )
            .returning();

        if (!revokedToken) {
            return { status: "invalid" };
        }

        // 7. Insert its replacement within the same transaction.
        const [replacementToken] = await tx.insert(refreshTokens)
            .values({
                ...newTokenData,
                userId: currentToken.userId,
                familyId: currentToken.familyId
            })
            .returning();

        return {
            status: "rotated",
            replacementToken
        };
    });
};


const logoutRefreshToken = async (tokenHash) => {
    return db.transaction(async (tx) => {
        const [existingToken] = await tx.select()
            .from(refreshTokens)
            .where(
                eq(refreshTokens.tokenHash, tokenHash))
        .limit(1)
        
        if (!existingToken) {
            return {status: "not_found"}
        }
     
        await lockTokenFamily(tx, existingToken.familyId)
        
        const revokedTokens = await tx.update(refreshTokens)
            .set({ revokedAt: new Date() })
            .where(
                and(
                    eq(refreshTokens.familyId, existingToken.familyId)
                    , isNull(refreshTokens.revokedAt)
                )
            )    
            .returning();
        return {
            status: "logged-out",
            revokedCount: revokedTokens.length
        }

    })
}



    export {
        findUserByEmail,
        createUser,
        createRefreshToken,
        findRefreshTokenByHash,
        revokeRefreshToken,
    findActiveRefreshTokenByHash,
    rotateRefreshToken,
    lockTokenFamily,
    logoutRefreshToken
        
    }