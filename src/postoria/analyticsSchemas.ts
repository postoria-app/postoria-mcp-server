import { z } from 'zod';

const utcTimestampSchema = z
  .string()
  .datetime({ offset: true })
  .regex(/(?:Z|[+-]00:00)$/, 'Use a UTC timestamp ending in Z or +00:00.');

const accountFilters = {
  social_account_ids: z
    .array(z.number().int().positive())
    .max(100)
    .optional()
    .describe(
      'Optional social account IDs, at most 100. Every ID must belong to this workspace. Omit or use an empty array for all current accounts.',
    ),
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
    .describe(
      'Optional network filters, applied together with social_account_ids. Omit or use an empty array for all networks.',
    ),
};

const accountDateRange = {
  date_from: z
    .string()
    .date()
    .describe(
      'Inclusive start calendar date (YYYY-MM-DD). Uses the source network calendar dates without timezone conversion.',
    ),
  date_to: z
    .string()
    .date()
    .describe(
      'Exclusive end calendar date (YYYY-MM-DD). Must be after date_from, at most 366 days later. To include a whole day, use the following date as the end.',
    ),
};

export const postAnalyticsRequestSchema = z.object({
  post_ids: z
    .array(z.number().int().positive())
    .min(1)
    .max(100)
    .describe(
      '1 to 100 Postoria post IDs from list_posts or a publication tool. All must belong to this workspace; otherwise the entire request fails.',
    ),
});

export const postPerformanceSummaryRequestSchema = z.object({
  published_from: utcTimestampSchema.describe(
    'Inclusive start of the publication interval, as a UTC ISO 8601 timestamp ending in Z or +00:00. Filters when posts were published, not when their interactions occurred.',
  ),
  published_to: utcTimestampSchema.describe(
    'Exclusive end of the publication interval, as a UTC ISO 8601 timestamp ending in Z or +00:00. Must be after published_from, at most 366 days later.',
  ),
  granularity: z
    .enum(['hour', 'day', 'month', 'year'])
    .optional()
    .describe(
      'Optional time buckets in the workspace timezone. Omit for one period covering the entire requested interval.',
    ),
  group_by: z
    .enum(['network', 'content_type', 'social_account'])
    .optional()
    .describe(
      'Optional grouping dimension, independent of granularity. Omit for no grouping dimension. Applies to all posts in the publication interval.',
    ),
});

export const accountAnalyticsRequestSchema = z.object({
  ...accountDateRange,
  ...accountFilters,
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe('Maximum daily records per page, from 1 to 100. The API defaults to 100.'),
  cursor: z
    .string()
    .max(2048)
    .optional()
    .describe(
      'Next cursor from the previous get_account_analytics response. Keep the same workspace, dates, and filters when fetching subsequent pages.',
    ),
});

export const accountPerformanceSummaryRequestSchema = z.object({
  ...accountDateRange,
  ...accountFilters,
  granularity: z
    .enum(['day', 'month', 'year'])
    .optional()
    .describe(
      'Optional calendar buckets using source date labels without timezone conversion. Omit for the whole interval. Partial buckets include only the requested dates.',
    ),
  group_by: z
    .enum(['network', 'social_account'])
    .optional()
    .describe(
      'Optional grouping dimension, independent of granularity. Omit both for one overall summary.',
    ),
});

export type PostAnalyticsRequest = z.input<typeof postAnalyticsRequestSchema>;
export type PostPerformanceSummaryRequest = z.input<typeof postPerformanceSummaryRequestSchema>;
export type AccountAnalyticsRequest = z.input<typeof accountAnalyticsRequestSchema>;
export type AccountPerformanceSummaryRequest = z.input<
  typeof accountPerformanceSummaryRequestSchema
>;
