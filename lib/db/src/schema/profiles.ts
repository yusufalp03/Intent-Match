import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const personalityAnswerSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const profilesTable = pgTable("profiles", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  displayName: text("display_name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  location: text("location"),
  bio: text("bio").notNull(),
  photos: jsonb("photos").$type<string[]>().notNull().default([]),
  values: jsonb("values").$type<string[]>().notNull().default([]),
  lifeGoals: jsonb("life_goals").$type<string[]>().notNull().default([]),
  dealbreakers: jsonb("dealbreakers").$type<string[]>().notNull().default([]),
  relationshipTimeline: text("relationship_timeline").notNull(),
  personalityAnswers: jsonb("personality_answers").$type<Array<{ question: string; answer: string }>>().notNull().default([]),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProfileSchema = createInsertSchema(profilesTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profilesTable.$inferSelect;
