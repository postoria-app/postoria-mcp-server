import { z } from 'zod';

export const socialAccountIdsSchema = z
  .array(z.number().int().positive())
  .min(1)
  .describe(
    'One or more Postoria social account IDs. Every selected account must support the content type.',
  );

export const mediaIdsSchema = z
  .array(z.number().int().positive())
  .default([])
  .describe(
    'Legacy media IDs created or imported through the Postoria Public API. Wait until every media item is ready before publishing. Use media instead to attach video thumbnails; do not provide both lists with items.',
  );

export const mediaSchema = z
  .array(
    z.object({
      media_id: z
        .number()
        .int()
        .positive()
        .describe('Ready Postoria media ID in this workspace, not the internal file_id.'),
      thumbnail_media_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          'Optional ready image media ID in the same workspace, for a video only. Upload/import a custom image separately, or use the thumbnail_media_id returned when loading this video with thumbnail_timestamp_ms. A generated thumbnail must come from this video. Pass this ID explicitly; generated thumbnails are not attached automatically. TikTok uses the generated frame timestamp, not a custom image. Thumbnails do not apply to Stories.',
        ),
    }),
  )
  .optional()
  .describe(
    'Ordered media attachments with optional video thumbnails. Wait until every video and thumbnail is ready. Use either media or legacy media_ids, not both with items.',
  );

export const publishModeSchema = z
  .enum(['publish_now', 'schedule', 'queue'])
  .describe('How Postoria should publish this post.');

export const contentTypeSchema = z
  .enum(['text', 'image', 'video', 'carousel', 'link', 'story', 'reel', 'document'])
  .optional()
  .describe(
    'Optional content type. If omitted, Postoria infers it from media/link/caption. Set story explicitly for Facebook/Instagram Stories with image or video media; reel for Facebook/Instagram Reels with a single video; document for a LinkedIn PDF post. Stories do not support first comments.',
  );

export const repostSchema = z
  .object({
    frequency: z
      .enum([
        'do_not_repeat',
        ...Array.from({ length: 60 }, (_, i) => `every${i + 1}_day` as const),
        'every1_month',
        'every2_month',
        'every3_month',
        'every4_month',
        'every6_month',
        'every1_year',
      ])
      .optional()
      .describe(
        'Use every1_day for daily posts, every7_day for weekly posts, or do_not_repeat to disable repetition.',
      ),
    until: z
      .string()
      .datetime()
      .optional()
      .describe('Optional UTC ISO 8601 time until which Postoria should repeat the post.'),
  })
  .optional()
  .describe('Optional repost/recycle settings.');

const locationIdSchema = z
  .string()
  .optional()
  .describe(
    'Facebook Page ID for a physical location, as a positive numeric string of up to 64 digits. Keep it as a string to preserve large IDs.',
  );

export const facebookSchema = z
  .object({
    location_id: locationIdSchema,
    also_publish_media_to_stories: z
      .boolean()
      .optional()
      .describe(
        'Publish the regular Facebook post, then each attached media item as a separate Story. Story media limits apply. Has no effect for content_type story or link. Omit or set false for the regular post only.',
      ),
  })
  .optional()
  .describe(
    'Optional Facebook settings. Requires a selected Facebook account; applies only to Facebook.',
  );

const instagramUserTagSchema = z
  .object({
    media_id: z
      .number()
      .int()
      .positive()
      .describe('ID of an attached media item, not its file_id.'),
    username: z
      .string()
      .trim()
      .max(30)
      .regex(/^[A-Za-z_][A-Za-z0-9_.]*$/)
      .describe('Instagram username without the leading @.'),
    x: z.number().min(0).max(1).optional().describe('Horizontal position from left to right.'),
    y: z.number().min(0).max(1).optional().describe('Vertical position from top to bottom.'),
  })
  .refine((tag) => (tag.x === undefined) === (tag.y === undefined), {
    message: 'Provide both x and y for an Instagram tag or omit both.',
  });

export const instagramSchema = z
  .object({
    location_id: locationIdSchema,
    user_tags: z
      .array(instagramUserTagSchema)
      .max(20)
      .optional()
      .describe(
        'Up to 20 tags per post. Tag each username once per media item. Photos require x and y from 0 to 1, including carousel photos. Coordinates are optional for Story photos. Omit coordinates for a single video or Reel. Videos in carousels cannot be tagged.',
      ),
    also_publish_media_to_stories: z
      .boolean()
      .optional()
      .describe(
        'Publish the regular Instagram post, then each attached media item as a separate Story. Story media limits apply. Has no effect for content_type story. Omit or set false for the regular post only.',
      ),
    collaborators: z
      .array(z.string())
      .max(3)
      .optional()
      .describe(
        'Up to 3 unique Instagram collaborator usernames, without @. Applies to feed posts and Reels, not Stories.',
      ),
    is_paid_partnership: z
      .boolean()
      .optional()
      .describe('Request the Paid partnership label on Instagram.'),
    publish_as_trial_reel: z
      .boolean()
      .optional()
      .describe(
        'Publish as an Instagram Trial Reel. Requires a single video; does not apply to Stories or carousels. Defaults to false if omitted.',
      ),
    auto_share_if_performs_well: z
      .boolean()
      .optional()
      .describe(
        'For Trial Reels only: true lets Instagram automatically share with followers if the Reel performs well based on views in the first 72 hours; false or omitted keeps sharing manual.',
      ),
  })
  .optional()
  .describe(
    'Optional Instagram settings. Requires a selected Instagram account; applies only to Instagram.',
  );

export const pinterestSchema = z
  .object({
    title: z.string().optional().describe('Pin title.'),
    website: z.string().url().optional().describe('Destination URL for the Pin.'),
    alt_text: z.string().optional().describe('Alternative text describing the Pin image.'),
  })
  .optional()
  .describe(
    'Optional Pinterest settings. Requires a selected Pinterest account; applies only to Pinterest.',
  );

export const googleBusinessProfileSchema = z
  .object({
    button_type: z
      .enum(['BOOK', 'ORDER', 'SHOP', 'LEARN_MORE', 'SIGN_UP', 'CALL'])
      .optional()
      .describe(
        'Google Business Profile action button. A button URL is required for every type except CALL.',
      ),
    button_url: z
      .string()
      .optional()
      .describe(
        'Button destination: an HTTP(S) URL or the literal {{location.website_url}} to use the location website.',
      ),
  })
  .optional()
  .describe(
    'Optional Google Business Profile settings. Requires a selected Google Business Profile account; applies only to that network.',
  );

export const tumblrSchema = z
  .object({
    tags: z.array(z.string()).optional().describe('Tumblr post tags.'),
  })
  .optional()
  .describe(
    'Optional Tumblr settings. Requires a selected Tumblr account; applies only to Tumblr.',
  );

export const youtubeSchema = z
  .object({
    title: z.string().optional().describe('YouTube video title.'),
    visibility: z
      .enum(['private', 'unlisted', 'public'])
      .optional()
      .describe('YouTube visibility.'),
    category: z.string().optional().describe('YouTube category.'),
    made_for_kids: z.boolean().optional().describe('Whether the YouTube video is made for kids.'),
    has_paid_product_placement: z
      .boolean()
      .optional()
      .describe(
        'Whether the YouTube video includes paid product placement, sponsorships, or endorsements. Omit to leave the declaration unset; false explicitly declares no paid promotion.',
      ),
    video_language: z.string().optional().describe('YouTube video language code.'),
    recording_date: z
      .string()
      .datetime()
      .optional()
      .describe('Optional UTC ISO 8601 YouTube recording date.'),
    tags: z.array(z.string()).optional().describe('YouTube tags.'),
  })
  .optional()
  .describe(
    'Optional YouTube settings. Requires a selected YouTube account; applies only to YouTube.',
  );

export const tiktokSchema = z
  .object({
    who_can_watch: z
      .enum(['public', 'followers', 'friends', 'private'])
      .optional()
      .describe('Who can watch the TikTok post.'),
    allow_comments: z.boolean().optional(),
    allow_duet: z.boolean().optional(),
    allow_stitch: z.boolean().optional(),
    disclose_post_content: z.boolean().optional(),
    your_brand: z.boolean().optional(),
    branded_content: z.boolean().optional(),
    photo_title: z.string().optional().describe('Optional TikTok photo/carousel title.'),
    auto_add_music: z
      .boolean()
      .optional()
      .describe('Whether TikTok should automatically add music to photo/carousel posts.'),
  })
  .optional()
  .describe(
    'Optional TikTok settings. Requires a selected TikTok account; applies only to TikTok.',
  );

// Shared by the MCP input schemas, API request types, and request builder.
// Adding a publication field here makes it available in all three publishing modes.
export const postFieldsSchema = z.object({
  social_account_ids: socialAccountIdsSchema,
  content_type: contentTypeSchema,
  media_ids: mediaIdsSchema,
  media: mediaSchema,
  caption: z.string().optional().describe('Post caption text.'),
  link_url: z.string().url().optional().describe('Optional link URL for link posts.'),
  first_comment: z
    .string()
    .optional()
    .describe('Optional first comment on supported networks. Not supported for Stories.'),
  comment_delay: z
    .number()
    .int()
    .nonnegative()
    .max(120)
    .optional()
    .describe('Optional first comment delay, from 0 to 120 minutes. Not supported for Stories.'),
  is_ai_generated: z
    .boolean()
    .optional()
    .describe(
      'Request AI-generated-content disclosure where supported. For Facebook, applies only to regular video posts, Reels, and video Stories, including additional video Stories. Ignored for other Facebook formats and TikTok photo posts. Defaults to false if omitted.',
    ),
  repost: repostSchema,
  facebook: facebookSchema,
  instagram: instagramSchema,
  pinterest: pinterestSchema,
  google_business_profile: googleBusinessProfileSchema,
  tumblr: tumblrSchema,
  youtube: youtubeSchema,
  tiktok: tiktokSchema,
});

export type PostFieldsInput = z.input<typeof postFieldsSchema>;
export type ContentType = NonNullable<z.input<typeof contentTypeSchema>>;
export type RepostSettings = NonNullable<z.input<typeof repostSchema>>;
export type FacebookOptions = NonNullable<z.input<typeof facebookSchema>>;
export type InstagramOptions = NonNullable<z.input<typeof instagramSchema>>;
export type PinterestOptions = NonNullable<z.input<typeof pinterestSchema>>;
export type GoogleBusinessProfileOptions = NonNullable<z.input<typeof googleBusinessProfileSchema>>;
export type TumblrOptions = NonNullable<z.input<typeof tumblrSchema>>;
export type YouTubeOptions = NonNullable<z.input<typeof youtubeSchema>>;
export type TikTokOptions = NonNullable<z.input<typeof tiktokSchema>>;
