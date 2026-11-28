import type {
  AccountAnalyticsRequest,
  AccountPerformanceSummaryRequest,
  PostAnalyticsRequest,
  PostPerformanceSummaryRequest,
} from '../postoria/analyticsSchemas.js';
import type {
  AccountAnalytics,
  AccountPerformanceSummary,
  AnalyticsMetric,
  AnalyticsPeriod,
  PostAnalytics,
  PostPerformanceSummary,
} from '../postoria/analyticsTypes.js';
import type { PublicApiListResponse } from '../postoria/types.js';
import { formatAnalyticsMetricGlossary } from './analyticsMetricGlossary.js';

const nativeMetricNote =
  "Metric names and values use the API's original units, without conversion. Missing metrics must not be treated as zero.";

export function formatPostAnalytics(
  response: PublicApiListResponse<PostAnalytics>,
  workspaceId: number,
  params: PostAnalyticsRequest,
) {
  return [
    [
      'Post analytics',
      `Workspace ID: ${workspaceId}`,
      `Requested post IDs: ${params.post_ids.join(', ')}`,
      `Publication rows returned: ${response.data.length}`,
      'Latest available metrics for each post/account publication; unavailable metrics are omitted and known zeros are preserved.',
      nativeMetricNote,
    ].join('\n'),
    ...(response.data.length === 0
      ? ['No publication rows returned for the requested posts.']
      : response.data.map((row) =>
          [
            `Post ID: ${row.post_id}`,
            `Social account ID: ${row.social_account_id}`,
            `Network: ${row.network}`,
            `Content type: ${row.content_type ?? 'not available'}`,
            `Published at (UTC): ${row.published_at ?? 'not available'}`,
            `Analytics refreshed at (UTC): ${row.analytics_refreshed_at ?? 'not available'}`,
            ...formatMetrics(row.metrics),
          ].join('\n'),
        )),
    ...formatAnalyticsMetricGlossary(response.data, 'post'),
  ].join('\n\n');
}

export function formatPostPerformanceSummary(
  response: PostPerformanceSummary,
  workspaceId: number,
  params: PostPerformanceSummaryRequest,
) {
  return [
    [
      'Post performance summary',
      `Workspace ID: ${workspaceId}`,
      `Published from (inclusive, UTC): ${params.published_from}`,
      `Published to (exclusive, UTC): ${params.published_to}`,
      `Granularity: ${params.granularity ?? 'none'}`,
      `Group by: ${params.group_by ?? 'none'}`,
      ...(response.timezone != null ? [`Bucket timezone: ${response.timezone}`] : []),
      `Summary rows returned: ${response.data.length}`,
      'Sums the latest available metrics of posts published in this interval, not interactions that occurred during it.',
      'Post counts are distinct Postoria posts within each row; counts from different groups may overlap.',
      'Zero totals, unavailable metrics, and non-additive averages/rates are omitted by this endpoint.',
      nativeMetricNote,
      ...(params.granularity
        ? [
            'Bucket labels use the returned timezone; boundaries are UTC instants. Only publications within the requested interval contribute, including in partial buckets.',
          ]
        : []),
    ].join('\n'),
    ...(response.data.length === 0
      ? ['No post-performance summary rows returned for this interval.']
      : response.data.map((row) =>
          [
            ...formatPeriod('Published period', row.published_period),
            ...formatGroup(row),
            `Distinct Postoria posts: ${row.post_count}`,
            ...formatMetrics(row.metrics),
          ].join('\n'),
        )),
    ...formatAnalyticsMetricGlossary(response.data, 'post'),
  ].join('\n\n');
}

export function formatAccountAnalytics(
  response: PublicApiListResponse<AccountAnalytics>,
  workspaceId: number,
  params: AccountAnalyticsRequest,
) {
  return [
    [
      'Daily account analytics',
      `Workspace ID: ${workspaceId}`,
      ...formatAccountSelection(params),
      `Page: ${params.cursor ? 'continuation' : 'first'}`,
      `Limit: ${params.limit ?? 100}`,
      `Account/date rows returned on this page: ${response.data.length}`,
      'Stored source calendar dates are not converted to the workspace timezone. Reading analytics does not request a network refresh.',
      'Unavailable metrics are omitted; known zeros and available source averages/rates are preserved.',
      nativeMetricNote,
    ].join('\n'),
    ...(response.data.length === 0
      ? ['No daily account records returned on this page.']
      : response.data.map((row) =>
          [
            `Social account ID: ${row.social_account_id}`,
            `Network: ${row.network}`,
            `Analytics date: ${row.analytics_date}`,
            `Analytics refreshed at (UTC): ${row.analytics_refreshed_at ?? 'not available'}`,
            ...formatMetrics(row.metrics),
          ].join('\n'),
        )),
    ...formatPagination(response.pagination, params.cursor),
    ...formatAnalyticsMetricGlossary(response.data, 'account'),
  ].join('\n\n');
}

export function formatAccountPerformanceSummary(
  response: AccountPerformanceSummary,
  workspaceId: number,
  params: AccountPerformanceSummaryRequest,
) {
  return [
    [
      'Account performance summary',
      `Workspace ID: ${workspaceId}`,
      ...formatAccountSelection(params),
      `Granularity: ${params.granularity ?? 'none'}`,
      `Group by: ${params.group_by ?? 'none'}`,
      `Summary rows returned: ${response.data.length}`,
      'Calendar dates are not converted to the workspace timezone. Reading analytics does not request a network refresh.',
      'Aggregation sum: totals observations within the requested interval and bucket.',
      "Aggregation last: sums each account's latest known value before the effective exclusive end; values may be carried forward from before the requested start.",
      'Audience totals sum account audience sizes, not deduplicated people. Do not sum last values across time buckets.',
      'Refresh time is the latest among contributing source observations, including carried-forward values; it does not mean every selected account or metric is that fresh.',
      'Known zeros are preserved; unavailable or excluded metrics are omitted.',
      nativeMetricNote,
      ...(params.granularity
        ? [
            'Period boundaries describe calendar buckets. Partial buckets cover only the requested dates for sum metrics; last metrics retain carried-forward snapshots.',
          ]
        : []),
    ].join('\n'),
    ...(response.data.length === 0
      ? ['No account-performance summary rows returned for this selection.']
      : response.data.map((row) =>
          [
            ...formatPeriod('Analytics period', row.analytics_period),
            ...formatGroup(row),
            `Analytics refreshed at (UTC): ${row.analytics_refreshed_at ?? 'not available'}`,
            ...formatMetrics(row.metrics),
          ].join('\n'),
        )),
    ...formatAnalyticsMetricGlossary(response.data, 'account'),
  ].join('\n\n');
}

function formatMetrics(metrics: Array<AnalyticsMetric & { aggregation?: string }>) {
  if (metrics.length === 0) {
    return ['Metrics: none returned; no zero total can be inferred.'];
  }

  return [
    'Metrics:',
    ...metrics.map(
      (metric) =>
        `- ${metric.name}: ${metric.value}` +
        (metric.aggregation != null ? ` (aggregation: ${metric.aggregation})` : ''),
    ),
  ];
}

function formatPeriod(label: string, period?: AnalyticsPeriod | null) {
  return period
    ? [
        `${label} key: ${period.key}`,
        `${label} start (inclusive): ${period.start}`,
        `${label} end (exclusive): ${period.end}`,
      ]
    : [];
}

function formatGroup(row: {
  network?: string | null;
  social_account_id?: number | null;
  content_type?: string | null;
}) {
  return [
    ...(row.network != null ? [`Network: ${row.network}`] : []),
    ...(row.social_account_id != null ? [`Social account ID: ${row.social_account_id}`] : []),
    ...(row.content_type != null ? [`Content type: ${row.content_type}`] : []),
  ];
}

function formatAccountSelection(params: AccountPerformanceSummaryRequest) {
  return [
    `Date from (inclusive): ${params.date_from}`,
    `Date to (exclusive): ${params.date_to}`,
    `Social account IDs: ${params.social_account_ids?.length ? params.social_account_ids.join(', ') : 'all current accounts matching filters'}`,
    `Networks: ${params.networks?.length ? params.networks.join(', ') : 'all'}`,
    ...(params.social_account_ids?.length && params.networks?.length
      ? ['Accounts must match both the account ID and network filters.']
      : []),
  ];
}

function formatPagination(
  pagination: PublicApiListResponse<unknown>['pagination'],
  requestCursor?: string,
) {
  if (!pagination) {
    return ['Pagination metadata was not returned; completeness is unknown.'];
  }

  if (!pagination.has_more) {
    return [
      requestCursor
        ? 'No more pages. This response does not include records from earlier pages.'
        : 'No more pages.',
    ];
  }

  return [
    [
      'More results are available. This page is not the complete result for the selected interval.',
      `Next cursor: ${pagination.next_cursor ?? 'not available'}`,
      ...(pagination.next ? [`Next URL: ${pagination.next}`] : []),
      'To continue, call get_account_analytics with this next cursor and the same workspace, dates, and filters.',
    ].join('\n'),
  ];
}
