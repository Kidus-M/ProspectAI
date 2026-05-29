import { relations } from "drizzle-orm";
import { boolean, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

const id = () => text("id").primaryKey().$defaultFn(() => nanoid());
const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
};

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" })
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow()
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const offerings = pgTable(
  "offerings",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull(),
    sourceUrl: text("source_url"),
    extractedContent: text("extracted_content"),
    ...timestamps
  },
  (table) => [index("offerings_user_id_idx").on(table.userId)]
);

export const prompts = pgTable(
  "prompts",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    content: text("content").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    ...timestamps
  },
  (table) => [index("prompts_user_id_idx").on(table.userId)]
);

export const prospects = pgTable(
  "prospects",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    title: text("title"),
    company: text("company"),
    notes: text("notes"),
    synthesizedContext: text("synthesized_context"),
    ...timestamps
  },
  (table) => [index("prospects_user_id_idx").on(table.userId)]
);

export const prospectSources = pgTable(
  "prospect_sources",
  {
    id: id(),
    prospectId: text("prospect_id")
      .notNull()
      .references(() => prospects.id, { onDelete: "cascade" }),
    sourceType: text("source_type").notNull(),
    url: text("url"),
    screenshotPath: text("screenshot_path"),
    extractedContent: text("extracted_content").notNull().default(""),
    createdAt: timestamp("created_at").notNull().defaultNow()
  },
  (table) => [index("prospect_sources_prospect_id_idx").on(table.prospectId)]
);

export const conversations = pgTable(
  "conversations",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    prospectId: text("prospect_id")
      .notNull()
      .references(() => prospects.id, { onDelete: "cascade" }),
    offeringId: text("offering_id")
      .notNull()
      .references(() => offerings.id, { onDelete: "cascade" }),
    promptId: text("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("active"),
    ...timestamps
  },
  (table) => [
    index("conversations_user_id_idx").on(table.userId),
    index("conversations_prospect_id_idx").on(table.prospectId)
  ]
);

export const messages = pgTable(
  "messages",
  {
    id: id(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    role: text("role").notNull(),
    rating: integer("rating"),
    isFavorite: boolean("is_favorite").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow()
  },
  (table) => [index("messages_conversation_id_idx").on(table.conversationId)]
);

export const userRelations = relations(user, ({ many }) => ({
  offerings: many(offerings),
  prompts: many(prompts),
  prospects: many(prospects),
  conversations: many(conversations)
}));

export const prospectRelations = relations(prospects, ({ many }) => ({
  sources: many(prospectSources),
  conversations: many(conversations)
}));

export const conversationRelations = relations(conversations, ({ one, many }) => ({
  prospect: one(prospects, { fields: [conversations.prospectId], references: [prospects.id] }),
  offering: one(offerings, { fields: [conversations.offeringId], references: [offerings.id] }),
  prompt: one(prompts, { fields: [conversations.promptId], references: [prompts.id] }),
  messages: many(messages)
}));

export const prospectSourceRelations = relations(prospectSources, ({ one }) => ({
  prospect: one(prospects, { fields: [prospectSources.prospectId], references: [prospects.id] })
}));

export const messageRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] })
}));

export type User = typeof user.$inferSelect;
export type Offering = typeof offerings.$inferSelect;
export type NewOffering = typeof offerings.$inferInsert;
export type Prompt = typeof prompts.$inferSelect;
export type Prospect = typeof prospects.$inferSelect;
export type ProspectSource = typeof prospectSources.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
