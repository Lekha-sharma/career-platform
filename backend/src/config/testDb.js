import { db } from "./db.js";
import { sql } from "drizzle-orm";


const result = await db.execute(sql`SELECT NOW()`);

console.log("Database connected successfully");
console.log(result);