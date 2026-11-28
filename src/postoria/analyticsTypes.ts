import type { Network } from './types.js';

export type AnalyticsMetric = {
  name: string;
  value: number;
};

export type PostAnalytics = {
  post_id: number;
  social_account_id: number;
  network: Network;
  content_type: string | null;
  published_at: string | null;
  analytics_refreshed_at: string | null;
  metrics: AnalyticsMetric[];
};

export type AnalyticsPeriod = {
  start: string;
  end: string;
  key: string;
};

export type PostPerformanceSummaryItem = {
  published_period?: AnalyticsPeriod | null;
  network?: Network | null;
  content_type?: string | null;
  social_account_id?: number | null;
  post_count: number;
  metrics: AnalyticsMetric[];
};

export type PostPerformanceSummary = {
  data: PostPerformanceSummaryItem[];
  timezone?: string | null;
};

export type AccountAnalytics = {
  social_account_id: number;
  network: Network;
  analytics_date: string;
  analytics_refreshed_at: string;
  metrics: AnalyticsMetric[];
};

export type AccountAnalyticsSummaryMetric = AnalyticsMetric & {
  aggregation: string;
};

export type AccountPerformanceSummaryItem = {
  analytics_period?: AnalyticsPeriod | null;
  network?: Network | null;
  social_account_id?: number | null;
  analytics_refreshed_at: string | null;
  metrics: AccountAnalyticsSummaryMetric[];
};

export type AccountPerformanceSummary = {
  data: AccountPerformanceSummaryItem[];
};
