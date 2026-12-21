import type {
  InstagramPostNetworkContent,
  Media,
  MediaStatus,
  MediaUploadResponse,
  Post,
  PostFile,
  PostNetworkContent,
  PublicApiListResponse,
  Queue,
  SocialAccount,
  Usage,
  UsageQuota,
  Workspace,
} from '../postoria/types.js';

export type MediaUploadContext = {
  workspaceId: number;
  filename: string;
  contentType: string;
  thumbnailTimestampMs?: number;
};

export type MediaImportContext = {
  workspaceId: number;
  sourceUrl: string;
  thumbnailTimestampMs?: number;
};

export type PostContext = {
  workspaceId: number;
  socialAccountIds?: number[];
  mediaIds?: number[];
  media?: Array<{ media_id: number; thumbnail_media_id?: number }>;
  scheduledTime?: string | null;
  queueId?: number | null;
  caption?: string | null;
};

function formatQuota(label: string, quota: UsageQuota) {
  return `${label}: ${quota.used} used, ${quota.limit} limit, ${quota.remaining} remaining`;
}

export function formatUsage(usage: Usage) {
  const posts = usage.published_posts;
  return [
    'Postoria usage across your own workspaces',
    `Plan: ${usage.plan}`,
    formatQuota('Social accounts', usage.social_accounts),
    formatQuota('Workspaces', usage.workspaces),
    formatQuota('Successful publishing destinations this month', posts),
    `UTC month: ${posts.period_start} (inclusive) to ${posts.period_end} (exclusive)`,
    `X posting credits remaining: ${usage.x_posting_credits.remaining} (separate balance, no monthly reset)`,
  ].join('\n');
}

export function formatWorkspaces(response: PublicApiListResponse<Workspace>) {
  if (response.data.length === 0) {
    return 'No accessible Postoria workspaces found.';
  }

  return [
    'Postoria workspaces:',
    '',
    response.data.map(formatWorkspace).join('\n\n'),
    paginationNote(response.pagination),
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatSocialAccounts(
  workspaceId: number,
  response: PublicApiListResponse<SocialAccount>,
) {
  if (response.data.length === 0) {
    return `No social accounts found in workspace ${workspaceId}.`;
  }

  return [
    `Social accounts in workspace ${workspaceId}:`,
    '',
    response.data.map(formatSocialAccount).join('\n\n'),
    'Use the account ID when publishing, scheduling, or queueing posts.',
    paginationNote(response.pagination),
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatQueues(workspaceId: number, response: PublicApiListResponse<Queue>) {
  if (response.data.length === 0) {
    return `No queues found in workspace ${workspaceId}.`;
  }

  return [
    `Queues in workspace ${workspaceId}:`,
    '',
    response.data.map(formatQueue).join('\n\n'),
    'Use the queue ID when adding posts to a queue.',
    paginationNote(response.pagination),
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatMediaUploadCreated(upload: MediaUploadResponse, context: MediaUploadContext) {
  const mediaLines = [
    'Media',
    `ID: ${upload.id}`,
    `Status: ${upload.status}`,
    `Workspace ID: ${context.workspaceId}`,
    `Filename: ${context.filename}`,
    `Content type: ${context.contentType}`,
    ...formatOptionalField('Requested thumbnail timestamp (ms)', context.thumbnailTimestampMs),
    ...formatOptionalField('Thumbnail media ID', upload.thumbnail_media_id),
  ];

  if (isFailedMediaStatus(upload.status)) {
    return ['Media upload failed.', '', ...mediaLines].join('\n');
  }

  return [
    'Media upload created.',
    '',
    ...mediaLines,
    '',
    'Upload',
    'Method: PUT',
    `URL: ${upload.upload.url}`,
    '',
    'Next step:',
    'Upload the raw file bytes to the URL above using PUT.',
    '',
    'Example:',
    'curl -X PUT "<upload_url>" \\',
    '  --data-binary "@file.jpg"',
    '',
    `After the upload succeeds, call complete_media_upload with media ID ${upload.id}.`,
    formatThumbnailPairing(upload) || 'Wait for media status ready before using it in a post.',
  ].join('\n');
}

export function formatMediaUploadCompleted(media: Media, workspaceId: number) {
  if (isFailedMediaStatus(media.status)) {
    return formatMediaFailure('Media processing failed.', media, workspaceId);
  }

  return [
    'Media upload completed.',
    '',
    formatMediaCard(media, workspaceId),
    '',
    formatMediaNextSteps(media),
  ].join('\n');
}

export function formatMediaImportCreated(media: Media, context: MediaImportContext) {
  if (isFailedMediaStatus(media.status)) {
    return formatMediaFailure('Media import failed.', media, context.workspaceId);
  }

  return [
    'Media import created.',
    '',
    formatMediaCard(media, context.workspaceId),
    `Source URL: ${context.sourceUrl}`,
    ...formatOptionalField('Requested thumbnail timestamp (ms)', context.thumbnailTimestampMs),
    '',
    formatMediaNextSteps(media),
  ].join('\n');
}

export function formatExternalMediaRegistered(media: Media, workspaceId: number) {
  if (isFailedMediaStatus(media.status)) {
    return formatMediaFailure('External media registration failed.', media, workspaceId);
  }

  return [
    'External video registered.',
    '',
    formatMediaCard(media, workspaceId),
    '',
    formatMediaNextSteps(media),
  ].join('\n');
}

export function formatMedia(media: Media, workspaceId: number) {
  if (isFailedMediaStatus(media.status)) {
    return formatMediaFailure('Media found, but processing failed.', media, workspaceId);
  }

  return [
    'Media found.',
    '',
    formatMediaCard(media, workspaceId),
    '',
    formatMediaNextSteps(media),
  ].join('\n');
}

export function formatPostCreated(post: Post, action: string, context: PostContext) {
  return [
    `${action}.`,
    '',
    formatPostCard(post, context),
    '',
    'Use the post ID when checking post status or deleting/canceling this post.',
  ].join('\n');
}

export function formatPost(post: Post, workspaceId: number) {
  return ['Post found.', '', formatPostCard(post, { workspaceId })].join('\n');
}

export function formatPosts(workspaceId: number, response: PublicApiListResponse<Post>) {
  if (response.data.length === 0) {
    return `No posts found in workspace ${workspaceId}.`;
  }

  return [
    `Posts in workspace ${workspaceId}:`,
    '',
    response.data.map((post) => formatPostCard(post, { workspaceId })).join('\n\n'),
    paginationNote(response.pagination),
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatLocalFileMissing(filePath: string) {
  return [
    'Media upload failed.',
    '',
    'File path:',
    filePath,
    '',
    'Reason:',
    'The file does not exist or cannot be read by the local MCP server process.',
  ].join('\n');
}

export function formatLocalUploadFailed(
  upload: MediaUploadResponse,
  workspaceId: number,
  reason: string,
) {
  return [
    'Media upload failed.',
    '',
    'Media',
    `ID: ${upload.id}`,
    `Status: ${upload.status}`,
    `Workspace ID: ${workspaceId}`,
    ...formatOptionalField('Thumbnail media ID', upload.thumbnail_media_id),
    '',
    'Reason:',
    reason,
  ].join('\n');
}

export function formatLocalUploadSuccess(
  media: Media,
  context: MediaUploadContext,
  filePath: string,
) {
  if (isFailedMediaStatus(media.status)) {
    return formatMediaFailure('Media upload failed.', media, context.workspaceId);
  }

  return [
    'Media uploaded successfully.',
    '',
    formatMediaCard(media, context.workspaceId),
    `Filename: ${context.filename}`,
    `Content type: ${context.contentType}`,
    `Source file: ${filePath}`,
    ...formatOptionalField('Requested thumbnail timestamp (ms)', context.thumbnailTimestampMs),
    '',
    formatMediaNextSteps(media),
  ].join('\n');
}

function formatWorkspace(workspace: Workspace) {
  return [
    'Workspace',
    `ID: ${workspace.id}`,
    `Name: ${workspace.name}`,
    ...formatOptionalField('Team', workspace.team_name),
    ...formatOptionalField('Role', workspace.role),
    `Timezone: ${workspace.timezone}`,
    ...formatOptionalField('Default comment delay (minutes)', workspace.default_comment_delay),
    ...formatOptionalField('Analytics enabled', workspace.enable_analytics),
    ...formatOptionalField('Social Inbox enabled', workspace.enable_social_inbox),
    ...formatOptionalField('Social Inbox comment limit', workspace.social_inbox_comment_limit),
  ].join('\n');
}

function formatSocialAccount(account: SocialAccount) {
  return [
    'Social account',
    `ID: ${account.id}`,
    `Name: ${account.name}`,
    ...formatOptionalField('Custom name', account.custom_name?.trim() || undefined),
    ...formatOptionalField('Description', account.description?.trim() || undefined),
    `Network: ${account.network}`,
    `URL: ${account.url}`,
  ].join('\n');
}

function formatQueue(queue: Queue) {
  return ['Queue', `ID: ${queue.id}`, `Name: ${queue.name}`, `Paused: ${queue.is_paused}`].join(
    '\n',
  );
}

function formatMediaCard(media: Media, workspaceId: number) {
  return [
    'Media',
    `ID: ${media.id}`,
    `Status: ${media.status}`,
    `Workspace ID: ${workspaceId}`,
    `File ID: ${media.file_id ?? 'none'}`,
    ...formatOptionalField('Thumbnail media ID', media.thumbnail_media_id),
    ...formatOptionalField('Thumbnail timestamp (ms)', media.thumbnail_timestamp_ms),
    ...(media.error_code ? [`Error code: ${media.error_code}`] : []),
    ...(media.error_message ? [`Error message: ${media.error_message}`] : []),
  ].join('\n');
}

function formatThumbnailPairing(media: { id: number; thumbnail_media_id?: number | null }) {
  if (media.thumbnail_media_id == null) {
    return '';
  }

  return [
    `Call get_media for video media ID ${media.id} and thumbnail media ID ${media.thumbnail_media_id}; wait until both have status ready.`,
    `Then explicitly attach the cover with media: [{ media_id: ${media.id}, thumbnail_media_id: ${media.thumbnail_media_id} }] when creating, scheduling, or queueing the post.`,
    'The generated thumbnail is not attached automatically.',
  ].join('\n');
}

function formatMediaNextSteps(media: Media) {
  const ready = media.status.toLowerCase() === 'ready';
  const steps = [];

  if (media.status.toLowerCase() === 'waiting_for_upload') {
    steps.push(
      `Upload the raw file bytes to its upload URL, then call complete_media_upload with media ID ${media.id}.`,
    );
  }

  if (media.thumbnail_media_id != null) {
    if (!ready) {
      steps.push('Media processing is not complete.');
    }
    steps.push(formatThumbnailPairing(media));
  } else {
    if (!ready) {
      steps.push(
        `Media is not ready. Call get_media with media ID ${media.id} and wait for status ready before using it in a post.`,
      );
    }

    if (media.thumbnail_timestamp_ms != null) {
      steps.push(
        `This is a generated video thumbnail. Use ID ${media.id} as thumbnail_media_id for the source video's media_id.`,
        `Pass media: [{ media_id: <source_video_id>, thumbnail_media_id: ${media.id} }] only after both the source video and this thumbnail have status ready.`,
      );
    } else if (ready) {
      steps.push('Use this media ID when creating, scheduling, or queueing a media post.');
    }
  }

  return steps.join('\n');
}

function formatMediaFailure(title: string, media: Media, workspaceId: number) {
  const fallbackMessage = 'No processing error details were returned by the API.';

  return [
    title,
    '',
    formatMediaCard(media, workspaceId),
    ...(media.error_message ? [] : ['Error message: ' + fallbackMessage]),
  ].join('\n');
}

function formatPostCard(post: Post, context: PostContext) {
  const mediaIds = context.media?.length
    ? context.media.map((media) => media.media_id)
    : context.mediaIds;
  const resultLines = post.results.flatMap((result, index) => [
    `Result ${index + 1}`,
    `Account ID: ${result.account_id}`,
    `Link: ${result.link_to_post ?? 'none'}`,
    `Error: ${result.error ?? 'none'}`,
  ]);
  const networkContentLines = formatPostNetworkContent(post);

  return [
    'Post',
    `ID: ${post.id}`,
    `Status: ${post.status}`,
    `Workspace ID: ${context.workspaceId}`,
    ...formatOptionalField('AI generated', post.is_ai_generated),
    ...(post.date ? [`Date: ${post.date}`] : []),
    ...(context.socialAccountIds
      ? [`Social account IDs: ${context.socialAccountIds.join(', ')}`]
      : []),
    ...(mediaIds && mediaIds.length > 0 ? [`Media IDs: ${mediaIds.join(', ')}`] : []),
    ...((post.queue_id ?? context.queueId)
      ? [`Queue ID: ${post.queue_id ?? context.queueId}`]
      : []),
    ...(context.scheduledTime ? [`Scheduled time: ${context.scheduledTime}`] : []),
    ...(context.caption ? [`Caption: ${context.caption}`] : []),
    ...(networkContentLines.length > 0 ? ['', 'Content', ...networkContentLines] : []),
    ...(resultLines.length > 0 ? ['', 'Results', ...resultLines] : []),
  ].join('\n');
}

function formatPostNetworkContent(post: Post) {
  const commentFields = [
    ['First comment', 'comment'],
    ['Comment delay (minutes)', 'comment_delay'],
  ] as const;
  const commentLinkFields = [...commentFields, ['Link', 'link']] as const;

  return [
    ...formatNetworkContent('facebook', post.facebook, [
      ...commentLinkFields,
      ['Location ID', 'location_id'],
      ['Also publish media to Stories', 'also_publish_media_to_stories'],
    ]),
    ...formatInstagramContent(post.instagram),
    ...formatNetworkContent('linkedin', post.linkedin, commentLinkFields),
    ...formatNetworkContent('google_business_profile', post.google_business_profile, [
      ['Button type', 'button_type'],
      ['Button URL', 'button_url'],
    ]),
    ...formatNetworkContent('threads', post.threads, commentLinkFields),
    ...formatNetworkContent('x', post.x),
    ...formatNetworkContent('pinterest', post.pinterest, [
      ['Title', 'title'],
      ['Website', 'website'],
      ['Alt text', 'alt_text'],
    ]),
    ...formatNetworkContent('youtube', post.youtube, [
      ...commentFields,
      ['Title', 'title'],
      ['Visibility', 'visibility'],
      ['Category', 'category'],
      ['Made for kids', 'made_for_kids'],
      ['Paid promotion', 'has_paid_product_placement'],
      ['Video language', 'video_language'],
      ['Recording date', 'recording_date'],
      ['Tags', 'tags'],
    ]),
    ...formatNetworkContent('tiktok', post.tiktok, [
      ...commentFields,
      ['Who can watch', 'who_can_watch'],
      ['Allow comments', 'allow_comments'],
      ['Allow duet', 'allow_duet'],
      ['Allow stitch', 'allow_stitch'],
      ['Disclose post content', 'disclose_post_content'],
      ['Your brand', 'your_brand'],
      ['Branded content', 'branded_content'],
      ['Photo title', 'photo_title'],
      ['Auto add music', 'auto_add_music'],
    ]),
    ...formatNetworkContent('telegram', post.telegram, [['Link', 'link']]),
    ...formatNetworkContent('bluesky', post.bluesky, commentLinkFields),
    ...formatNetworkContent('reddit', post.reddit, [['Link', 'link']]),
    ...formatNetworkContent('tumblr', post.tumblr, [
      ['Link', 'link'],
      ['Tags', 'tags'],
    ]),
  ];
}

function formatInstagramContent(content: InstagramPostNetworkContent | null | undefined) {
  if (!content) {
    return [];
  }

  return [
    ...formatNetworkContent('instagram', content, [
      ['First comment', 'comment'],
      ['Comment delay (minutes)', 'comment_delay'],
      ['Location ID', 'location_id'],
      ['Also publish media to Stories', 'also_publish_media_to_stories'],
      ['Collaborators', 'collaborators'],
      ['Paid partnership', 'is_paid_partnership'],
      ['Publish as Trial Reel', 'publish_as_trial_reel'],
      ['Auto share if performs well', 'auto_share_if_performs_well'],
    ]),
    ...(content.user_tags != null
      ? content.user_tags.length > 0
        ? [
            'User tags:',
            ...content.user_tags.map(
              (tag) =>
                `- Username: ${tag.username}; File ID: ${tag.file_id}` +
                (tag.x != null ? `; X: ${tag.x}` : '') +
                (tag.y != null ? `; Y: ${tag.y}` : ''),
            ),
          ]
        : ['User tags: none']
      : []),
  ];
}

function formatNetworkContent<T extends PostNetworkContent>(
  network: string,
  content: T | null | undefined,
  fields: ReadonlyArray<readonly [label: string, key: keyof T]> = [],
) {
  if (!content) {
    return [];
  }

  return [
    `${network}:`,
    ...formatOptionalField('Content type', content.content),
    `Caption: ${content.caption || 'none'}`,
    ...(content.files.length > 0
      ? ['Files:', ...content.files.flatMap(formatPostFile)]
      : ['Files: none']),
    ...fields.flatMap(([label, key]) => formatOptionalField(label, content[key])),
  ];
}

function formatPostFile(file: PostFile) {
  return [
    `- ${file.url}`,
    ...formatOptionalField('  Thumbnail URL', file.thumbnail_url),
    ...formatOptionalField('  Thumbnail timestamp (ms)', file.thumbnail_timestamp_ms),
  ];
}

function formatOptionalField(label: string, value: unknown) {
  if (value == null) {
    return [];
  }

  const text = Array.isArray(value) ? value.join(', ') : String(value);
  return [`${label}: ${text || 'none'}`];
}

function paginationNote(pagination?: PublicApiListResponse<unknown>['pagination']) {
  if (!pagination?.has_more) {
    return undefined;
  }

  return [
    'More results are available.',
    ...(pagination.next ? [`Next URL: ${pagination.next}`] : []),
    `Next cursor: ${pagination.next_cursor ?? 'none'}`,
  ].join('\n');
}

function isFailedMediaStatus(status: MediaStatus) {
  return status.toLowerCase() === 'failed';
}
