import {
    pgTable,
    serial,
    varchar,
    timestamp,
    integer,
    uuid,
    pgEnum,
    jsonb,
    index
} from "drizzle-orm/pg-core";
import { table } from "node:console";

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

export const roadmapStatusEnum = pgEnum("roadmap_status", [
    "pending",
    "processing",
    "completed",
    "failed"
]);

export const roadmaps = pgTable("roadmaps", {
    id: serial("id").primaryKey(),

    userId: integer("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    
    company: varchar("company", { length: 150 })
        .notNull(),
    
    targetRole: varchar("target_role", { length: 150 })
        .notNull(),
    
    jobDescription: varchar("job_description", { length: 10000 }),

    generatedRoadmap: jsonb("generated_roadmap"),

    status: roadmapStatusEnum("status")
        .notNull()
        .default("pending"),
    
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow()
    
}, (table) =>
    [index("roadmaps_user_id_idx").on(table.userId)]
);

