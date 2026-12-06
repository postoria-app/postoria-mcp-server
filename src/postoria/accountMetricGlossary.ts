// API identifiers and aggregation rules:
// ../api.main/Postoria.Analytics.Data/Entities/AccountAnalytics.cs
// ../api.main/Postoria.Main.Services/Analytics/AccountAnalyticsMetricRules.cs
// ../api.main/Postoria.Public.Api/Services/PublicApiAccountAnalyticsService.cs
// Provider mappings (paths relative to this repository's root):
// ../publisher/Postoria.Publisher.Clients/Networks/Meta/MetaAccountAnalyticsMapper.cs
// ../publisher/Postoria.Publisher.Clients/Networks/{Facebook,Instagram,LinkedIn,TikTok,
//   GoogleBusinessProfile,Pinterest,X}/*Client.cs
// ../api.main/Postoria.Main.Services/NetworkHandlers/{Bluesky,Telegram}NetworkHandler.cs
// LinkedIn engagement is copied without scaling from the provider's ratio:
// https://learn.microsoft.com/en-us/linkedin/marketing/community-management/organizations/share-statistics
// The rolling_year fields receive the report without timeIntervals; do not promise
// that their coverage equals either the requested dates or exactly twelve months.
// Snapshot fields use LAST; daily counts use SUM unless the API excludes a
// non-additive metric from summaries. Units below describe unchanged raw values.
export const accountMetricGlossary: Readonly<Record<string, string>> = {
  followers:
    'Snapshot count of followers (board followers for Pinterest); not followers gained during the requested period.',
  active_followers24_hours:
    'Snapshot count of followers active on the network in the preceding 24 hours; not additive across dates. For X, requires account analytics, is omitted for accounts with 50 or fewer followers, and is estimated from 20,000 followers.',
  verified_followers:
    'Snapshot count of followers verified under provider rules; a subset of followers, not new followers or additive across dates.',
  paid_subscribers:
    'Snapshot count of paid subscribers to the account; not new subscriptions during the requested period or additive across dates.',
  followers_gained: 'Count of new follows reported for each source day.',
  followers_lost: 'Count of unfollows reported for each source day.',
  followers_net_change:
    'Signed count of net follower change for each source day, as reported by the provider.',
  followers_gained_organic:
    'Count of new followers attributed to organic activity for each source day.',
  followers_gained_paid: 'Count of new followers attributed to paid activity for each source day.',
  followers_gained_unique:
    'Count of distinct new followers within a source day; not deduplicated across days or accounts and excluded from summaries.',
  followers_lost_unique:
    'Count of distinct unfollowers within a source day; not deduplicated across days or accounts and excluded from summaries.',
  following: 'Snapshot count of accounts this account follows; not a count of new follows.',
  list_memberships:
    'Snapshot count of lists that include this account; not lists created or followed by the account, and not additive across dates.',
  members: 'Snapshot count of Telegram chat or channel members; not membership growth.',
  fans: 'Snapshot count of Facebook Page likes; distinct from post likes and Page followers.',
  posts:
    'Snapshot count of posts reported by the account; not posts created during the requested period.',
  media:
    'Snapshot count of media items reported by the provider; not media added during the requested period.',
  customer_media:
    'Snapshot count of customer photos and videos on Google Business Profile; not items added during the requested period.',
  videos: 'Snapshot count of account videos; not videos created during the requested period.',
  total_likes:
    'Snapshot count of accumulated likes received by the TikTok account; not likes received during the requested period.',
  likes_given:
    'Snapshot count of posts the account has liked; these are likes given by the account, not likes received or likes during the requested period.',
  impressions: 'Count of content displays for each source day; repeated displays can be counted.',
  reach:
    'Count of people or accounts reached within each source day under provider rules; sums across days or accounts are not a deduplicated audience.',
  views:
    'Count of content views for each source day under provider rules; not necessarily unique viewers.',
  profile_views:
    'Count of account profile or Page views for each source day; repeat visits can be counted.',
  unique_page_views:
    'Count of unique LinkedIn Page views within a source day; not deduplicated across days or accounts and excluded from summaries.',
  linked_in_desktop_page_views: 'Count of LinkedIn Page views from desktop for each source day.',
  linked_in_mobile_page_views: 'Count of LinkedIn Page views from mobile for each source day.',
  linked_in_overview_page_views: 'Count of LinkedIn Page Overview tab views for each source day.',
  linked_in_careers_page_views: 'Count of LinkedIn Careers page views for each source day.',
  linked_in_jobs_page_views: 'Count of LinkedIn Page Jobs tab views for each source day.',
  linked_in_life_at_page_views: 'Count of LinkedIn Page Life tab views for each source day.',
  linked_in_lifetime_page_views:
    'Snapshot count of lifetime LinkedIn Page views; not a total for the requested period and not additive across dates.',
  linked_in_lifetime_unique_page_views:
    'Snapshot count of lifetime unique LinkedIn Page views; not additive across dates or deduplicated across accounts.',
  linked_in_lifetime_desktop_page_views:
    'Snapshot count of lifetime LinkedIn Page views from desktop; not additive across dates.',
  linked_in_lifetime_mobile_page_views:
    'Snapshot count of lifetime LinkedIn Page views from mobile; not additive across dates.',
  linked_in_lifetime_overview_page_views:
    'Snapshot count of lifetime LinkedIn Page Overview tab views; not additive across dates.',
  linked_in_lifetime_careers_page_views:
    'Snapshot count of lifetime LinkedIn Careers page views; not additive across dates.',
  linked_in_lifetime_jobs_page_views:
    'Snapshot count of lifetime LinkedIn Page Jobs tab views; not additive across dates.',
  linked_in_lifetime_life_at_page_views:
    'Snapshot count of lifetime LinkedIn Page Life tab views; not additive across dates.',
  linked_in_rolling_year_impressions:
    'Snapshot count of organic share impressions from the LinkedIn report without a date filter, stored as rolling_year; not a requested-period total or additive across snapshots.',
  linked_in_rolling_year_reach:
    'Snapshot count of organic unique impressions from the LinkedIn report without a date filter, stored as rolling_year; not additive across snapshots or deduplicated across accounts.',
  linked_in_rolling_year_clicks:
    'Snapshot count of organic share clicks from the LinkedIn report without a date filter, stored as rolling_year; not a requested-period total or additive across snapshots.',
  linked_in_rolling_year_likes:
    'Snapshot count of organic share likes from the LinkedIn report without a date filter, stored as rolling_year; not a requested-period total or additive across snapshots.',
  linked_in_rolling_year_comments:
    'Snapshot count of organic share comments from the LinkedIn report without a date filter, stored as rolling_year; not a requested-period total or additive across snapshots.',
  linked_in_rolling_year_shares:
    'Snapshot count of organic shares from the LinkedIn report without a date filter, stored as rolling_year; not a requested-period total or additive across snapshots.',
  linked_in_rolling_year_engagement_rate:
    'LinkedIn organic engagement ratio: (clicks + likes + comments + shares) / impressions; 0.01 = 1%. From its report without a date filter, stored as rolling_year; excluded from summaries.',
  engagements:
    'Count of interactions for each source day under provider rules; can overlap likes, comments, shares and clicks, so do not add those again.',
  engagement_rate:
    'LinkedIn organic engagement ratio for a source day: (clicks + likes + comments + shares) / impressions; 0.01 = 1%, excluded from summaries.',
  engaged_users:
    'Count of distinct engaged people or accounts within each source day under provider rules; sums are not deduplicated across days or accounts.',
  likes:
    'Count of likes reported for each source day; separate from accumulated account total_likes.',
  reactions:
    'Count of reactions for each source day; reaction-type breakdowns overlap this total and must not be added to it.',
  like_reactions:
    'Count of Facebook Like reactions for each source day; a reaction-type breakdown.',
  love_reactions:
    'Count of Facebook Love reactions for each source day; a reaction-type breakdown.',
  wow_reactions: 'Count of Facebook Wow reactions for each source day; a reaction-type breakdown.',
  haha_reactions:
    'Count of Facebook Haha reactions for each source day; a reaction-type breakdown.',
  sad_reactions: 'Count of Facebook Sad reactions for each source day; a reaction-type breakdown.',
  angry_reactions:
    'Count of Facebook Angry reactions for each source day; a reaction-type breakdown.',
  comments: 'Count of comments reported for each source day.',
  shares: 'Count of shares reported for each source day under provider rules.',
  replies: 'Count of replies reported for each source day.',
  reposts: 'Count of reposts reported for each source day.',
  quotes: 'Count of quote posts reported for each source day.',
  saves: 'Count of content saves reported for each source day.',
  clicks:
    'Count of clicks or Page actions for each source day under provider rules; can overlap specific click metrics.',
  link_clicks: 'Count of link clicks reported for each source day.',
  website_clicks:
    'Count of website-link clicks for each source day (TikTok bio-link clicks); not confirmed website visits.',
  call_clicks:
    'Count of phone or call-button clicks for each source day; not confirmed completed calls.',
  direction_requests:
    'Count of direction requests for each source day under provider rules; Facebook can report unique requesters, so sums need not be unique people.',
  email_clicks: 'Count of email-contact clicks for each source day; not confirmed sent emails.',
  message_clicks:
    'Count of message-contact clicks reported for each source day; not confirmed sent messages.',
  text_message_clicks:
    'Count of text-message contact clicks for each source day; not confirmed sent text messages.',
  button_clicks: 'Count of button clicks reported for each source day under provider rules.',
  lead_submissions: 'Count of lead submissions reported by TikTok for each source day.',
  app_download_clicks:
    'Count of app-download link clicks reported by TikTok for each source day; not confirmed installations.',
  profile_links_taps: 'Count of Instagram profile-link taps for each source day.',
  address_clicks:
    'Count of TikTok address clicks for each source day; not confirmed physical visits.',
  video_views:
    'Count of video views for each source day using the provider threshold; not necessarily unique viewers.',
  video_views_paid:
    'Count of paid Facebook video views for each source day; a subset of video views.',
  video_views_organic:
    'Count of organic Facebook video views for each source day; a subset of video views.',
  video_views_autoplayed:
    'Count of autoplayed Facebook video views for each source day; a playback-mode breakdown.',
  video_views_click_to_play:
    'Count of click-to-play Facebook video views for each source day; a playback-mode breakdown.',
  video_repeat_views:
    'Count of repeat Facebook video views for each source day; not unique viewers.',
  video_complete_views30_seconds:
    'Count of Facebook video views meeting its 30-second completion rule for each source day; not a duration in seconds.',
  video_complete_views30_seconds_paid:
    'Count of paid Facebook video views meeting its 30-second completion rule for each source day.',
  video_complete_views30_seconds_organic:
    'Count of organic Facebook video views meeting its 30-second completion rule for each source day.',
  video_complete_views30_seconds_autoplayed:
    'Count of autoplayed Facebook video views meeting its 30-second completion rule for each source day.',
  video_complete_views30_seconds_click_to_play:
    'Count of click-to-play Facebook video views meeting its 30-second completion rule for each source day.',
  video_complete_views30_seconds_unique:
    'Count of unique Facebook viewers meeting its 30-second completion rule within a source day; not deduplicated across days or accounts and excluded from summaries.',
  video_complete_views30_seconds_repeat:
    'Count of repeat Facebook video views meeting its 30-second completion rule for each source day.',
  video_starts: 'Count of video playback starts reported for each source day; not completed views.',
  video_completions:
    'Count of completed video playbacks reported for each source day under provider rules.',
  video_watch_time_milliseconds:
    'Total video watch time in milliseconds for each source day; 1000 ms = 1 second.',
  video_average_watch_time_milliseconds:
    'Average video watch time in milliseconds for a source day; 1000 ms = 1 second, not additive and excluded from summaries.',
  desktop_search_impressions:
    'Count of Google Business Profile displays on desktop Search for each source day under Google counting rules.',
  mobile_search_impressions:
    'Count of Google Business Profile displays on mobile Search for each source day under Google counting rules.',
  desktop_maps_impressions:
    'Count of Google Business Profile displays on desktop Maps for each source day under Google counting rules.',
  mobile_maps_impressions:
    'Count of Google Business Profile displays on mobile Maps for each source day under Google counting rules.',
  bookings: 'Count of bookings attributed to Google Business Profile for each source day.',
  food_orders: 'Count of food orders attributed to Google Business Profile for each source day.',
  food_menu_clicks: 'Count of Google Business Profile food-menu clicks for each source day.',
  checkins: 'Snapshot count of Facebook Page check-ins; not check-ins during the requested period.',
  country_page_likes:
    'Snapshot count of Facebook country-specific Page likes; not new Page likes during the requested period.',
  overall_star_rating:
    'Provider-reported average rating in stars at the snapshot time; not a count or percentage and excluded from summaries.',
  rating_count:
    'Snapshot count of ratings or reviews reported by the provider; not new reviews during the requested period.',
  talking_about_count:
    'Facebook snapshot count of people talking about the Page under its reporting window; not the requested period, and not additive across dates.',
  were_here_count:
    'Facebook snapshot count of people reported as having been at the place; not visits during the requested period or additive across dates.',
  bluesky_lists:
    'Snapshot count of lists associated with the Bluesky account; not lists created during the requested period.',
  bluesky_feed_generators:
    'Snapshot count of custom feeds associated with the Bluesky account; not feeds created during the requested period.',
  bluesky_starter_packs:
    'Snapshot count of starter packs associated with the Bluesky account; not packs created during the requested period.',
  pinterest_board_pins:
    'Snapshot count of Pins on the connected Pinterest board; not Pins added during the requested period.',
  pinterest_board_collaborators:
    'Snapshot count of collaborators on the connected Pinterest board; not collaborators added during the requested period.',
};
