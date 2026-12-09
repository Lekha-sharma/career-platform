import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id")
        .primaryKey(),
    
    username: varchar(
        "username",
        { length: 100 })
        .notNull()
        .unique(),
    
    email: varchar(
        "email",
        { length: 255 })
        .notNull()
        .unique(),
 
    passwordHash: varchar(
        "password_hash",
        { length: 255 })
        .notNull(),
    
    createAt: timestamp(
        "created_at",
        { withTimezone: true })
        .notNull()
        .defaultNow()
})