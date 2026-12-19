import { z } from 'zod';
import { postFieldsSchema } from '../postoria/postSchemas.js';

export {
  socialAccountIdsSchema,
  mediaIdsSchema,
  mediaSchema,
  publishModeSchema,
  contentTypeSchema,
  repostSchema,
  facebookSchema,
  instagramSchema,
  pinterestSchema,
  googleBusinessProfileSchema,
  tumblrSchema,
  youtubeSchema,
  tiktokSchema,
} from '../postoria/postSchemas.js';

export const workspaceIdSchema = {
  workspace_id: z.number().int().positive().describe('Postoria workspace ID.'),
};

export const inboxConversationSchema = {
  ...workspaceIdSchema,
  conversation_id: z.string().uuid().describe('Conversation ID from list_inbox_conversations.'),
};

export const mediaIdSchema = {
  media_id: z.number().int().positive().describe('Postoria media ID.'),
};

export const postIdSchema = {
  post_id: z.number().int().positive().describe('Postoria post ID.'),
};

export const createPostBaseSchema = {
  ...workspaceIdSchema,
  ...postFieldsSchema.shape,
};
