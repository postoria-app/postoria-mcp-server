import { z } from 'zod';
import { networks } from './types.js';

const pageLimit = z.number().int().min(1).max(100);
const page = {
  limit: pageLimit.default(20),
  cursor: z
    .string()
    .regex(/\S/, 'Cursor cannot be blank.')
    .optional()
    .describe('Pass next_cursor unchanged with the same filters. Omit to read the first page.'),
};

export const inboxAccountsSchema = z.object({
  ...page,
  limit: pageLimit.default(50),
});

export const inboxConversationsSchema = z.object({
  ...page,
  social_account_ids: z.array(z.number().int().positive()).max(100).optional(),
  networks: z.array(z.enum(networks)).optional(),
  kind: z.enum(['direct_message', 'comment', 'mention', 'review']).optional(),
  status: z.enum(['unanswered', 'replied', 'closed']).optional(),
});

export const inboxMessagesSchema = z.object(page);

const observedVersion = z
  .number()
  .int()
  .min(0)
  .max(2_147_483_647)
  .describe('Use conversation_version from the page of list_inbox_messages you actually read.');

export const inboxReplySchema = z.object({
  text: z
    .string()
    .max(10_000)
    .regex(/\S/, 'Reply text cannot be blank.')
    .describe('Exact text the user approved for sending.'),
  idempotency_key: z
    .string()
    .max(128)
    .regex(/\S/, 'Idempotency key cannot be blank.')
    .describe(
      'Generate a unique key once per intended reply in this workspace. Keep it and all arguments identical on retries, including after a timeout.',
    ),
  reply_to_message_id: z
    .string()
    .uuid()
    .optional()
    .describe(
      'Incoming message ID. Required for comments, mentions and reviews. Optional for direct messages.',
    ),
  observed_version: observedVersion,
});

export const inboxUpdateSchema = z.object({
  resolved: z.boolean().describe('True to close the conversation, false to reopen it.'),
  observed_version: observedVersion,
});

export type InboxPage = z.infer<typeof inboxMessagesSchema>;
export type InboxConversationFilters = z.infer<typeof inboxConversationsSchema>;
export type InboxReply = z.infer<typeof inboxReplySchema>;
export type InboxUpdate = z.infer<typeof inboxUpdateSchema>;
