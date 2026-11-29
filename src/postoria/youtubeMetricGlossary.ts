// Raw values pass through YouTubeApiClient and YouTubeAnalyticsMapper without rescaling.
// Native metric definitions and units:
// https://developers.google.com/youtube/analytics/metrics
// https://developers.google.com/youtube/reporting/v1/reports/metrics
// Channel snapshot definitions:
// https://developers.google.com/youtube/data/reference/rest/v3/channels#statistics
export const youtubeMetricGlossary: Readonly<Record<string, string>> = {
  you_tube_channel_views:
    'Channel cumulative video views (count), including estimated TV co-views; snapshot, not views gained on the observation date.',
  you_tube_channel_subscribers:
    'Channel subscribers (count); snapshot rounded down to three significant figures, not subscriber gains.',
  you_tube_channel_videos:
    'Channel public videos (count); snapshot excludes private and unlisted videos.',
  you_tube_engaged_views:
    'Engaged views (count): playback past the first frame or an explicit play click/tap; excludes TV co-views and is distinct from all views.',
  you_tube_views:
    'YouTube video views (count), including estimated TV co-views; not unique viewers or channel lifetime views.',
  you_tube_red_views: 'YouTube Premium views (count); red is the legacy YouTube Red name.',
  you_tube_comments: 'YouTube video comment actions (count).',
  you_tube_likes: 'YouTube video positive ratings (count).',
  you_tube_dislikes: 'YouTube video negative ratings (count).',
  you_tube_videos_added_to_playlists:
    'Playlist addition events (count), including repeat additions; not distinct videos or playlists.',
  you_tube_videos_removed_from_playlists:
    'Playlist removal events (count), including repeat removals; not distinct videos or playlists.',
  you_tube_shares: 'YouTube Share-button actions (count).',
  you_tube_estimated_minutes_watched:
    'Estimated watch time (minutes), including estimated watch time from TV co-views.',
  you_tube_estimated_red_minutes_watched:
    'Estimated YouTube Premium watch time (minutes); red is the legacy YouTube Red name.',
  you_tube_average_view_duration:
    'Average playback duration (seconds); an average, not total watch time.',
  you_tube_average_view_percentage:
    'Average video percentage watched (percent: 50 means 50%); not a 0-1 ratio or a completion rate.',
  you_tube_annotation_click_through_rate:
    'Annotation clicks / clickable annotation impressions (ratio: 0.05 means 5%); do not sum rates.',
  you_tube_annotation_close_rate:
    'Annotation closes / all annotation impressions (ratio: 0.05 means 5%); do not sum rates.',
  you_tube_annotation_impressions: 'Annotation displays (count).',
  you_tube_annotation_clickable_impressions: 'Displays of clickable annotations (count).',
  you_tube_annotation_closable_impressions: 'Displays of closable annotations (count).',
  you_tube_annotation_clicks: 'Annotation click events (count).',
  you_tube_annotation_closes: 'Annotation close events (count).',
  you_tube_card_click_rate:
    'Card clicks / card impressions (ratio: 0.05 means 5%); do not sum rates.',
  you_tube_card_teaser_click_rate:
    'Card teaser clicks / teaser impressions (ratio: 0.05 means 5%); do not sum rates.',
  you_tube_card_impressions:
    'Card displays (count); multiple cards can be counted per panel opening.',
  you_tube_card_teaser_impressions:
    'Card teaser displays (count); multiple displays can occur per video view.',
  you_tube_card_clicks: 'Card click events (count).',
  you_tube_card_teaser_clicks: 'Card teaser click events (count).',
  you_tube_subscribers_gained:
    'Subscriptions gained (count); post analytics includes only subscriptions from that video watch page.',
  you_tube_subscribers_lost:
    'Unsubscriptions (count); post analytics includes only unsubscriptions from that video watch page.',
};
