import { accountMetricGlossary } from '../postoria/accountMetricGlossary.js';
import { postMetricGlossary } from '../postoria/postMetricGlossary.js';
import { youtubeMetricGlossary } from '../postoria/youtubeMetricGlossary.js';
import type { AnalyticsMetric } from '../postoria/analyticsTypes.js';

export function formatAnalyticsMetricGlossary(
  rows: ReadonlyArray<{ metrics: ReadonlyArray<AnalyticsMetric> }>,
  scope: 'post' | 'account',
) {
  const names = [...new Set(rows.flatMap((row) => row.metrics.map((metric) => metric.name)))];
  if (names.length === 0) {
    return [];
  }

  const glossary = scope === 'post' ? postMetricGlossary : accountMetricGlossary;
  return [
    [
      'Metric definitions (original API names and raw units):',
      'Definitions describe source measures; the response period and aggregation rules still apply. Related totals and their components may overlap. Reach and unique counts are not deduplicated across rows.',
      ...(names.some((name) => name.startsWith('you_tube_'))
        ? [
            scope === 'post'
              ? 'YouTube post metrics are accumulated values for the video through the stored collection window, not interactions within the requested publication interval.'
              : 'YouTube account activity uses source calendar days; channel totals are snapshots. Summary aggregation follows the returned sum/last labels.',
          ]
        : []),
      ...names.map((name) => {
        const definition = Object.hasOwn(glossary, name)
          ? glossary[name]
          : Object.hasOwn(youtubeMetricGlossary, name)
            ? youtubeMetricGlossary[name]
            : 'No verified definition or unit is available. Preserve the raw value; do not infer its meaning or scale.';
        return `- ${name}: ${definition}`;
      }),
    ].join('\n'),
  ];
}
