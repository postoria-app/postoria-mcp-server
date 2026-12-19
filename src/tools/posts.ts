import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { PostoriaClient } from '../postoria/client.js';
import { postFieldsSchema } from '../postoria/postSchemas.js';
import type { CreatePostRequest, ListPostsRequest } from '../postoria/types.js';
import { callEmptyTool, callFormattedTool } from './common.js';
import type { InferShape } from './common.js';
import { formatPost, formatPostCreated, formatPosts } from './formatters.js';
import { createPostBaseSchema, postIdSchema, workspaceIdSchema } from './schemas.js';

type CreatePostArgs = InferShape<typeof createPostBaseSchema> &
  Pick<CreatePostRequest, 'publish_mode' | 'scheduled_time' | 'queue_id'>;

type ListPostsArgs = InferShape<typeof listPostsSchema>;

export function registerPostTools(server: McpServer, client: PostoriaClient) {
  server.tool(
    'publish_post_now',
    'Create and publish a Postoria post immediately. Supports Facebook/Instagram Stories and Reels, LinkedIn PDF documents, video thumbnails through media attachments, and optional settings for each selected network.',
    createPostBaseSchema,
    async (args) =>
      callFormattedTool(
        () =>
          client.createPost(
            args.workspace_id,
            buildPostBody({ ...args, publish_mode: 'publish_now' }),
          ),
        (post) => formatPostCreated(post, 'Post created for immediate publishing', context(args)),
      ),
  );

  server.tool(
    'schedule_post',
    'Create a Postoria post scheduled for a specific UTC date-time. Supports the same formats, video thumbnails, and network settings as publish_post_now, including Stories.',
    {
      ...createPostBaseSchema,
      scheduled_time: z.string().datetime().describe('UTC ISO 8601 date-time.'),
    },
    async (args) =>
      callFormattedTool(
        () =>
          client.createPost(
            args.workspace_id,
            buildPostBody({ ...args, publish_mode: 'schedule' }),
          ),
        (post) => formatPostCreated(post, 'Post scheduled successfully', context(args)),
      ),
  );

  server.tool(
    'add_post_to_queue',
    'Create a Postoria post and add it to a publishing queue. Supports the same formats, video thumbnails, and network settings as publish_post_now, including Stories.',
    {
      ...createPostBaseSchema,
      queue_id: z.number().int().positive().describe('Postoria queue ID.'),
    },
    async (args) =>
      callFormattedTool(
        () =>
          client.createPost(args.workspace_id, buildPostBody({ ...args, publish_mode: 'queue' })),
        (post) => formatPostCreated(post, 'Post added to queue successfully', context(args)),
      ),
  );

  server.tool(
    'get_post',
    'Get status, saved content formats and network settings, and publishing results for a Postoria post.',
    {
      ...workspaceIdSchema,
      ...postIdSchema,
    },
    async ({ workspace_id, post_id }) =>
      callFormattedTool(
        () => client.getPost(workspace_id, post_id),
        (post) => formatPost(post, workspace_id),
      ),
  );

  server.tool(
    'list_posts',
    'List posts in a Postoria workspace, optionally filtered by accounts, queue, status, networks, UTC date range, and cursor pagination.',
    listPostsSchema,
    async (args) =>
      callFormattedTool(
        () => client.listPosts(args.workspace_id, buildListPostsParams(args)),
        (posts) => formatPosts(args.workspace_id, posts),
      ),
  );

  server.tool(
    'delete_post',
    'Delete/cancel a Postoria post. This is destructive and should only be called after user confirmation.',
    {
      ...workspaceIdSchema,
      ...postIdSchema,
    },
    async ({ workspace_id, post_id }) =>
      callEmptyTool(
        () => client.deletePost(workspace_id, post_id),
        ['Post deleted.', '', 'Post', `ID: ${post_id}`, `Workspace ID: ${workspace_id}`].join('\n'),
      ),
  );
}

function buildPostBody(args: CreatePostArgs): CreatePostRequest {
  const fields = postFieldsSchema.parse(args);
  if (fields.media?.length && fields.media_ids.length > 0) {
    throw new Error('Use either media or media_ids, not both.');
  }

  validateInstagramTags(fields);

  return removeUndefined({
    ...fields,
    media_ids: fields.media?.length ? undefined : fields.media_ids,
    publish_mode: args.publish_mode,
    scheduled_time: args.scheduled_time,
    queue_id: args.queue_id,
  });
}

function validateInstagramTags(fields: z.infer<typeof postFieldsSchema>) {
  const tags = fields.instagram?.user_tags;
  if (!tags?.length) return;

  const mediaIds = new Set(
    fields.media?.length ? fields.media.map((item) => item.media_id) : fields.media_ids,
  );
  const isVideo = fields.content_type === 'video' || fields.content_type === 'reel';
  const requiresPosition = fields.content_type === 'image' || fields.content_type === 'carousel';
  const seen = new Set<string>();
  for (const tag of tags) {
    if (!mediaIds.has(tag.media_id)) {
      throw new Error('Each Instagram tag must reference media attached to this post.');
    }
    const key = `${tag.media_id}:${tag.username.toLowerCase()}`;
    if (seen.has(key)) {
      throw new Error('Tag each Instagram username only once per media item.');
    }
    seen.add(key);
    if (requiresPosition && tag.x === undefined) {
      throw new Error(
        'Instagram photo tags require both x and y. Only photos can be tagged in a carousel.',
      );
    }
    if (isVideo && tag.x !== undefined) {
      throw new Error('Omit x and y for Instagram video tags.');
    }
  }
}

function context(args: Omit<CreatePostArgs, 'publish_mode'>) {
  return {
    workspaceId: args.workspace_id,
    socialAccountIds: args.social_account_ids,
    mediaIds: args.media_ids,
    media: args.media,
    scheduledTime: args.scheduled_time,
    queueId: args.queue_id,
    caption: args.caption,
  };
}

function buildListPostsParams(args: ListPostsArgs): ListPostsRequest {
  return removeUndefined({
    account_ids: args.account_ids,
    queue_id: args.queue_id,
    status: args.status,
    networks: args.networks,
    date_from: args.date_from,
    date_to: args.date_to,
    limit: args.limit,
    cursor: args.cursor,
  });
}

function removeUndefined<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as T;
}

const listPostsSchema = {
  ...workspaceIdSchema,
  account_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe('Optional social account IDs. Posts matching any selected account are returned.'),
  queue_id: z.number().int().positive().optional().describe('Optional Postoria queue ID.'),
  status: z
    .enum(['draft', 'scheduled', 'in_progress', 'posted', 'queued'])
    .optional()
    .describe('Optional post status filter.'),
  networks: z
    .array(
      z.enum([
        'facebook',
        'instagram',
        'linkedin',
        'google_business_profile',
        'threads',
        'x',
        'pinterest',
        'youtube',
        'tiktok',
        'telegram',
        'bluesky',
        'reddit',
        'tumblr',
      ]),
    )
    .optional()
    .describe('Optional social network filters.'),
  date_from: z
    .string()
    .datetime()
    .optional()
    .describe('Optional UTC ISO 8601 lower bound for scheduled date/time.'),
  date_to: z
    .string()
    .datetime()
    .optional()
    .describe('Optional UTC ISO 8601 upper bound for scheduled date/time.'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe('Number of posts to return. Defaults to 25; maximum is 100.'),
  cursor: z
    .string()
    .optional()
    .describe('Pagination cursor returned by the previous list_posts call.'),
};
