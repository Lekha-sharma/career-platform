import {
    pgTable,
    serial,
    varchar,
    timestamp,
    integer,
    uuid
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id")
        .primaryKey(),
    
    username: varchar("username",{ length: 100 })
        .notNull()
        .unique(),
    
    email: varchar("email",  { length: 255 })
        .notNull()
        .unique(),
 
    passwordHash: varchar("password_hash",{ length: 255 })
        .notNull(),
    
    createAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow()
})

export const refreshTokens = pgTable("refresh_tokens", {
    id: serial("id").primaryKey(),

    userId: integer("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),

familyId: uuid("family_id")
        .notNull(),
        
    tokenHash: varchar("token_hash", { length: 255 })
        .notNull()
        .unique(),

    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),

    revokedAt: timestamp("revoked_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow()
});