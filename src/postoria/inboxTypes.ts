import type { Network, PublicApiListResponse } from './types.js';

export type InboxAccount = {
  social_account_id: number;
  name: string;
  network: Network;
  state: string;
  error: string | null;
  capabilities: string[];
  active_since: string | null;
};

export type InboxConversation = {
  id: string;
  social_account_id: number;
  network: Network;
  kind: string;
  title: string | null;
  username: string | null;
  preview: string | null;
  preview_author: string | null;
  review_rating: number | null;
  status: string;
  needs_reply_count: number;
  last_activity_at: string;
  version: number;
  history_incomplete: boolean;
  comment_limit_reached: boolean;
  comment_limit: number | null;
  can_reply: boolean;
  reply_capabilities: string[];
  reply_window_ends_at: string | null;
};

type InboxAuthor = {
  id: string | null;
  name: string | null;
  username: string | null;
  profile_url: string | null;
  avatar_url: string | null;
  is_own: boolean;
};

export type InboxConversationDetail = InboxConversation & {
  source_url: string | null;
  profile_url: string | null;
  post_text: string | null;
  post_author_username: string | null;
  post_preview_url: string | null;
  reply_author: InboxAuthor | null;
  pending_replies: InboxReplyOperation[];
};

export type InboxMessage = {
  id: string;
  parent_message_id: string | null;
  author: InboxAuthor;
  review_rating: number | null;
  review_reply_state: string | null;
  review_reply_policy_violation: string | null;
  text: string | null;
  occurred_at: string;
  edited_at: string | null;
  deleted: boolean;
  expired: boolean;
  answered: boolean;
  closed_without_reply: boolean;
  attachments: Array<{
    type: string;
    url: string | null;
    name: string | null;
    mime_type: string | null;
    poster_url: string | null;
    file_size: number | null;
    width: number | null;
    height: number | null;
    duration: number | null;
  }>;
  text_mentions: Array<{ start: number; length: number; url: string | null }>;
};

export type InboxMessageList = PublicApiListResponse<InboxMessage> & {
  conversation_version: number;
};

export type InboxReplyOperation = {
  operation_id: string;
  conversation_id: string;
  status: 'queued' | 'sending' | 'sent' | 'failed' | 'unknown';
  error: string | null;
};
