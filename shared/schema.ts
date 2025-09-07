import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const validationRequests = pgTable("validation_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  result: text("result").notNull(), // 'deliverable', 'undeliverable', 'risky'
  confidence: integer("confidence").notNull(), // 0-100
  isValid: boolean("is_valid").notNull(),
  isSyntaxValid: boolean("is_syntax_valid").notNull(),
  isDomainValid: boolean("is_domain_valid").notNull(),
  isDisposable: boolean("is_disposable").notNull(),
  isCatchAll: boolean("is_catch_all").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bulkValidations = pgTable("bulk_validations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  totalEmails: integer("total_emails").notNull(),
  processedEmails: integer("processed_emails").notNull().default(0),
  validEmails: integer("valid_emails").notNull().default(0),
  invalidEmails: integer("invalid_emails").notNull().default(0),
  riskyEmails: integer("risky_emails").notNull().default(0),
  status: text("status").notNull().default('processing'), // 'processing', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertValidationRequestSchema = createInsertSchema(validationRequests).omit({
  id: true,
  createdAt: true,
});

export const insertBulkValidationSchema = createInsertSchema(bulkValidations).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertValidationRequest = z.infer<typeof insertValidationRequestSchema>;
export type ValidationRequest = typeof validationRequests.$inferSelect;
export type InsertBulkValidation = z.infer<typeof insertBulkValidationSchema>;
export type BulkValidation = typeof bulkValidations.$inferSelect;
