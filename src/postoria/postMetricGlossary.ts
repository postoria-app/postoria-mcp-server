// Raw fields are copied by api.main/Scheduler/Postoria.Main.Host/Helpers/AnalyticsResultMapper.cs.
// Provider mappings: publisher/Postoria.Publisher.Clients/Networks/{Facebook,Instagram,LinkedIn}/*ApiClient.cs.
// Instagram definitions: https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights
// LinkedIn definitions: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/members/post-statistics
// https://learn.microsoft.com/en-us/linkedin/marketing/community-management/members/video-statistics
// Definitions describe source measures, not calculations across publication rows.
export const postMetricGlossary: Readonly<Record<string, string>> = {
  reach:
    "Audience reached, using the network's definition (count). Summed publication reach is not a deduplicated audience.",
  views:
    'Content views or impressions mapped from the source network (count). May include repeat exposure; not a universal video-view or unique-viewer measure.',
  reactions:
    'Reactions reported by the network (count); reaction-type breakdowns can overlap this total. For Instagram and Threads this duplicates likes.',
  comments:
    'Comments reported for the publication (count); Facebook Story replies and Threads replies are also mapped here.',
  shares:
    'Source sharing counter (count). LinkedIn and Threads duplicate reposts; Pinterest is mapped from saves and duplicates saves.',
  clicks:
    'Clicks reported for the publication (count); specific click categories may be part of this total.',
  likes: 'Likes reported for the publication (count); may overlap reactions.',
  replies: 'Replies reported for the publication (count).',
  reposts: 'Reposts reported for the publication (count).',
  quotes: 'Quote posts reported for the publication (count).',
  external_shares: 'Shares to external destinations reported by the network (count).',
  saves: 'Saves or bookmarks of the publication (count).',
  sends: 'Sends of the publication through LinkedIn messaging (count).',
  total_interactions:
    'Total interactions reported by the network (count). Its components are network-specific; do not add it to individual interaction counters.',
  link_clicks:
    'Link clicks (count). For LinkedIn organization posts this is mapped from the general share-click counter and duplicates clicks.',
  outbound_clicks: 'Clicks through to an external destination (count).',
  pin_clicks: 'Clicks on the Pinterest Pin (count), distinct from outbound clicks.',
  photo_views: 'Facebook photo-view clicks from the post click-type breakdown (count).',
  other_clicks: "Clicks in the source network's other-click category (count).",
  profile_views: 'Profile views attributed to the publication by the network (count).',
  profile_activity:
    'Profile actions attributed to the publication (count). Specific profile-action counters can be components of this total.',
  bio_link_clicks: 'Profile biography-link clicks attributed to the publication (count).',
  call_clicks: 'Call-button clicks attributed to the publication (count), not completed calls.',
  direction_clicks:
    'Directions-button clicks attributed to the publication (count), not physical visits.',
  email_clicks: 'Email-button clicks attributed to the publication (count), not delivered emails.',
  text_message_clicks:
    'Text-message-button clicks attributed to the publication (count), not delivered messages.',
  other_profile_activity:
    'Other profile actions attributed to the publication by the network (count).',
  follows: "Follows attributed to the publication (count), not the account's total followers.",
  premium_cta_clicks:
    'Clicks on the LinkedIn Premium call-to-action associated with the publication (count).',
  video_views:
    "Video views meeting the source network's criteria (count); thresholds differ between networks. For Instagram Reels this duplicates views.",
  video_plays:
    'Source-defined video-play count: Facebook video-play clicks, or LinkedIn VIDEO_PLAY events. These definitions differ; do not assume the same view threshold.',
  video_unique_viewers:
    "Unique video viewers within the source network's measurement scope (count). Summing publications does not deduplicate viewers.",
  video_watch_time_milliseconds:
    'Total video watch time (milliseconds); 1000 milliseconds = 1 second.',
  video_average_watch_time_milliseconds:
    'Average video watch time (milliseconds). An average, not total watch time; do not sum or average across rows without the appropriate weights.',
  video_skip_rate:
    "Instagram Reel initial views skipped within the first 3 seconds, reported by the provider as a percentage. Preserve the supplied scale; do not rescale based on the value's magnitude.",
  story_exits: 'Exits reported for the Story (count).',
  story_taps_back: 'Backward navigation taps reported for the Story (count).',
  story_taps_forward: 'Forward navigation taps reported for the Story (count).',
  story_swipe_forward:
    'Swipes to the next Story reported by Instagram (count); separate from forward taps.',
  like_reactions:
    'Like-type reactions (count), a component of reactions where that total is available.',
  love_reactions:
    'Love-type reactions (count), a component of reactions where that total is available.',
  care_reactions:
    'Care-type reactions (count), a component of reactions where that total is available.',
  haha_reactions:
    'Haha-type reactions (count), a component of reactions where that total is available.',
  wow_reactions:
    'Wow-type reactions (count), a component of reactions where that total is available.',
  sad_reactions:
    'Sad-type reactions (count), a component of reactions where that total is available.',
  angry_reactions:
    'Angry-type reactions (count), a component of reactions where that total is available.',
};
