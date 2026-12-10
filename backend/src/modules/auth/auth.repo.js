import {db} from "../../config/db.js"
import { users } from "../../config/db/schema.js"
import {eq} from "drizzle-orm"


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




export {findUserByEmail, createUser}