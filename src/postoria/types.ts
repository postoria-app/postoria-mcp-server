import type { PostFieldsInput } from './postSchemas.js';

export type {
  ContentType,
  FacebookOptions,
  GoogleBusinessProfileOptions,
  InstagramOptions,
  PinterestOptions,
  RepostSettings,
  TikTokOptions,
  TumblrOptions,
  YouTubeOptions,
} from './postSchemas.js';

export type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export type PublicApiListResponse<T> = {
  data: T[];
  pagination?: {
    has_more: boolean;
    next_cursor: string | null;
    next?: string | null;
  };
};

export type Workspace = {
  id: number;
  team_name?: string;
  role?: 'owner' | 'manager';
  name: string;
  timezone: string;
  default_comment_delay?: number | null;
  enable_analytics?: boolean;
  enable_social_inbox?: boolean;
  social_inbox_comment_limit?: number | null;
};

export type UsageQuota = {
  used: number;
  limit: number;
  remaining: number;
};

export type Usage = {
  plan: string;
  social_accounts: UsageQuota;
  workspaces: UsageQuota;
  published_posts: UsageQuota & {
    period_start: string;
    period_end: string;
  };
  x_posting_credits: { remaining: number };
};

export const networks = [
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
] as const;

export type Network = (typeof networks)[number];

export type SocialAccount = {
  id: number;
  name: string;
  custom_name?: string | null;
  description: string | null;
  network: Network;
  url: string;
};

export type Queue = {
  id: number;
  name: string;
  is_paused: boolean;
};

export type MediaStatus = 'waiting_for_upload' | 'processing' | 'ready' | 'failed' | string;

export type CreateMediaUploadRequest = {
  name: string;
  content_type: string;
  thumbnail_timestamp_ms?: number;
};

export type MediaUploadResponse = {
  id: number;
  status: MediaStatus;
  thumbnail_media_id?: number | null;
  upload: {
    url: string;
  };
};

export type ImportMediaRequest = {
  url: string;
  thumbnail_timestamp_ms?: number;
};

export type RegisterExternalMediaRequest = {
  url: string;
  media_type: 'image' | 'video';
  file_size: number;
};

export type Media = {
  id: number;
  status: MediaStatus;
  file_id: number | null;
  thumbnail_media_id?: number | null;
  thumbnail_timestamp_ms?: number | null;
  error_code: string | null;
  error_message: string | null;
};

export type PublishMode = 'publish_now' | 'schedule' | 'queue';

export type CreatePostRequest = PostFieldsInput & {
  publish_mode: PublishMode;
  scheduled_time?: string | null;
  queue_id?: number | null;
};

export type ListPostsRequest = {
  account_ids?: number[];
  queue_id?: number;
  status?: PostStatus;
  networks?: Network[];
  date_from?: string;
  date_to?: string;
  limit?: number;
  cursor?: string;
};

export type PostStatus = 'draft' | 'scheduled' | 'in_progress' | 'posted' | 'queued' | string;

export type PostFile = {
  url: string;
  thumbnail_url?: string | null;
  thumbnail_timestamp_ms?: number | null;
};

export type PostNetworkContent = {
  content?: string | null;
  caption: string;
  files: PostFile[];
};

export type PostNetworkCommentContent = PostNetworkContent & {
  comment?: string | null;
  comment_delay?: number | null;
};

export type PostNetworkLinkContent = PostNetworkContent & {
  link?: string | null;
};

export type PostNetworkCommentLinkContent = PostNetworkCommentContent & PostNetworkLinkContent;

export type FacebookPostNetworkContent = PostNetworkCommentLinkContent & {
  location_id?: string | null;
  also_publish_media_to_stories?: boolean | null;
};

export type InstagramPostNetworkContent = PostNetworkCommentContent & {
  location_id?: string | null;
  also_publish_media_to_stories?: boolean | null;
  collaborators?: string[] | null;
  is_paid_partnership?: boolean | null;
  publish_as_trial_reel?: boolean | null;
  auto_share_if_performs_well?: boolean | null;
  user_tags?: Array<{
    file_id: number;
    username: string;
    x?: number | null;
    y?: number | null;
  }> | null;
};

export type YouTubePostNetworkContent = PostNetworkCommentContent & {
  title?: string | null;
  visibility?: string | null;
  category?: string | null;
  made_for_kids?: boolean | null;
  has_paid_product_placement?: boolean | null;
  video_language?: string | null;
  recording_date?: string | null;
  tags?: string[] | null;
};

export type TikTokPostNetworkContent = PostNetworkCommentContent & {
  who_can_watch?: string | null;
  allow_comments?: boolean | null;
  allow_duet?: boolean | null;
  allow_stitch?: boolean | null;
  disclose_post_content?: boolean | null;
  your_brand?: boolean | null;
  branded_content?: boolean | null;
  photo_title?: string | null;
  auto_add_music?: boolean | null;
};

export type PinterestPostNetworkContent = PostNetworkContent & {
  title?: string | null;
  website?: string | null;
  alt_text?: string | null;
};

export type GoogleBusinessProfilePostNetworkContent = PostNetworkContent & {
  button_type?: string | null;
  button_url?: string | null;
};

export type TumblrPostNetworkContent = PostNetworkLinkContent & {
  tags?: string[] | null;
};

export type Post = {
  id: number;
  status: PostStatus;
  date?: string | null;
  queue_id?: number | null;
  is_ai_generated: boolean;
  results: Array<{
    account_id: number;
    link_to_post: string | null;
    error: string | null;
  }>;
  facebook?: FacebookPostNetworkContent | null;
  instagram?: InstagramPostNetworkContent | null;
  linkedin?: PostNetworkCommentLinkContent | null;
  google_business_profile?: GoogleBusinessProfilePostNetworkContent | null;
  threads?: PostNetworkCommentLinkContent | null;
  x?: PostNetworkContent | null;
  pinterest?: PinterestPostNetworkContent | null;
  youtube?: YouTubePostNetworkContent | null;
  tiktok?: TikTokPostNetworkContent | null;
  telegram?: PostNetworkLinkContent | null;
  bluesky?: PostNetworkCommentLinkContent | null;
  reddit?: PostNetworkLinkContent | null;
  tumblr?: TumblrPostNetworkContent | null;
};

export type PublicApiErrorResponse = {
  error: {
    code: string;
    message: string;
    param?: string | null;
    details?: unknown;
    request_id?: string;
  };
};
