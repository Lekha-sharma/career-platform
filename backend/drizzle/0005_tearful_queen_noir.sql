ALTER TABLE "roadmaps" RENAME COLUMN "generate_roadmap" TO "generated_roadmap";--> statement-breakpoint
DROP INDEX "roadmaps_user_is_idx";--> statement-breakpoint
ALTER TABLE "roadmaps" ALTER COLUMN "job_description" SET DATA TYPE varchar(1000);--> statement-breakpoint
CREATE INDEX "roadmaps_user_id_idx" ON "roadmaps" USING btree ("user_id");