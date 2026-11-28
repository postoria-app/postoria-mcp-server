import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PostoriaClient } from '../postoria/client.js';
import {
  accountAnalyticsRequestSchema,
  accountPerformanceSummaryRequestSchema,
  postAnalyticsRequestSchema,
  postPerformanceSummaryRequestSchema,
} from '../postoria/analyticsSchemas.js';
import { callFormattedTool } from './common.js';
import {
  formatAccountAnalytics,
  formatAccountPerformanceSummary,
  formatPostAnalytics,
  formatPostPerformanceSummary,
} from './analyticsFormatters.js';
import { workspaceIdSchema } from './schemas.js';

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export function registerAnalyticsTools(server: McpServer, client: PostoriaClient) {
  server.registerTool(
    'get_post_analytics',
    {
      title: 'Post analytics',
      description:
        'Read the latest stored metrics for 1 to 100 selected Postoria posts, with account, network, publication time and analytics refresh time. Discover post IDs with list_posts. A post can have several result rows. Responses explain returned metric names and raw units. Missing metrics are not zero. Reading does not refresh analytics at the social network.',
      inputSchema: { ...workspaceIdSchema, ...postAnalyticsRequestSchema.shape },
      annotations: readOnlyAnnotations,
    },
    async (args) =>
      callFormattedTool(
        () => client.getPostAnalytics(args.workspace_id, postAnalyticsRequestSchema.parse(args)),
        (response) => formatPostAnalytics(response, args.workspace_id, args),
      ),
  );

  server.registerTool(
    'get_post_performance_summary',
    {
      title: 'Post performance summary',
      description:
        'Read aggregated latest metrics for posts published in a UTC interval of at most 366 days. This measures accumulated performance of those posts, not interactions that occurred during the interval. Optionally bucket by time in the workspace timezone and group by network, content type or account. post_count counts distinct Postoria posts per item; do not sum counts across groups to deduplicate. Responses explain returned metric names and raw units. The API omits zero totals and non-additive metrics; do not fill in missing metrics as zero.',
      inputSchema: { ...workspaceIdSchema, ...postPerformanceSummaryRequestSchema.shape },
      annotations: readOnlyAnnotations,
    },
    async (args) =>
      callFormattedTool(
        () =>
          client.getPostPerformanceSummary(
            args.workspace_id,
            postPerformanceSummaryRequestSchema.parse(args),
          ),
        (response) => formatPostPerformanceSummary(response, args.workspace_id, args),
      ),
  );

  server.registerTool(
    'get_account_analytics',
    {
      title: 'Daily account analytics',
      description:
        'Read one page of stored daily metrics for current social accounts. Uses source calendar dates (YYYY-MM-DD), without timezone conversion; the end date is exclusive and the interval is at most 366 days. Includes daily averages and rates when supplied. Responses explain returned metric names and raw units. Missing metrics are not zero. Follow the next cursor with the same dates and filters for remaining rows. Reading does not refresh analytics at the social network.',
      inputSchema: { ...workspaceIdSchema, ...accountAnalyticsRequestSchema.shape },
      annotations: readOnlyAnnotations,
    },
    async (args) =>
      callFormattedTool(
        () =>
          client.getAccountAnalytics(args.workspace_id, accountAnalyticsRequestSchema.parse(args)),
        (response) => formatAccountAnalytics(response, args.workspace_id, args),
      ),
  );

  server.registerTool(
    'get_account_performance_summary',
    {
      title: 'Account performance summary',
      description:
        "Read aggregated stored account metrics for a calendar-date interval of at most 366 days. Optional time buckets and grouping are independent. sum metrics total observations in the interval; last metrics sum each account's latest known value, carrying earlier observations forward. Audience totals count account audiences, not distinct people. Responses explain returned metric names and raw units. The API excludes non-additive metrics; missing metrics are not zero. Reading does not refresh analytics at the social network.",
      inputSchema: { ...workspaceIdSchema, ...accountPerformanceSummaryRequestSchema.shape },
      annotations: readOnlyAnnotations,
    },
    async (args) =>
      callFormattedTool(
        () =>
          client.getAccountPerformanceSummary(
            args.workspace_id,
            accountPerformanceSummaryRequestSchema.parse(args),
          ),
        (response) => formatAccountPerformanceSummary(response, args.workspace_id, args),
      ),
  );
}
