import { PostoriaApiError } from './errors.js';
import type {
  InboxConversationFilters,
  InboxPage,
  InboxReply,
  InboxUpdate,
} from './inboxSchemas.js';
import type {
  InboxAccount,
  InboxConversation,
  InboxConversationDetail,
  InboxMessage,
  InboxMessageList,
  InboxReplyOperation,
} from './inboxTypes.js';
import type {
  AccountAnalyticsRequest,
  AccountPerformanceSummaryRequest,
  PostAnalyticsRequest,
  PostPerformanceSummaryRequest,
} from './analyticsSchemas.js';
import type {
  AccountAnalytics,
  AccountPerformanceSummary,
  PostAnalytics,
  PostPerformanceSummary,
} from './analyticsTypes.js';
import type {
  CreateMediaUploadRequest,
  CreatePostRequest,
  ImportMediaRequest,
  ListPostsRequest,
  Media,
  MediaUploadResponse,
  Post,
  PublicApiErrorResponse,
  PublicApiListResponse,
  Queue,
  RegisterExternalMediaRequest,
  SocialAccount,
  Usage,
  Workspace,
} from './types.js';

export type PostoriaClientOptions = {
  bearerToken?: string;
  bearerTokenProvider?: () => string | Promise<string>;
  baseUrl?: string;
  userAgent?: string;
};

export class PostoriaClient {
  private readonly bearerTokenProvider: () => string | Promise<string>;
  private readonly baseUrl: string;
  private readonly userAgent: string;

  constructor(options: PostoriaClientOptions) {
    if (options.bearerTokenProvider) {
      this.bearerTokenProvider = options.bearerTokenProvider;
    } else if (options.bearerToken && options.bearerToken.trim().length > 0) {
      const bearerToken = options.bearerToken.trim();
      this.bearerTokenProvider = () => bearerToken;
    } else {
      throw new Error('Postoria bearer token is required.');
    }

    this.baseUrl = normalizeBaseUrl(
      options.baseUrl || process.env.POSTORIA_API_BASE_URL || 'https://api.postoria.io/v1',
    );
    this.userAgent = options.userAgent || '@postoria/mcp-server';
  }

  listWorkspaces() {
    return this.request<PublicApiListResponse<Workspace>>('/workspaces');
  }

  getUsage() {
    return this.request<Usage>('/usage');
  }

  listSocialAccounts(workspaceId: number) {
    return this.request<PublicApiListResponse<SocialAccount>>(
      `/workspaces/${workspaceId}/social-accounts`,
    );
  }

  listQueues(workspaceId: number) {
    return this.request<PublicApiListResponse<Queue>>(`/workspaces/${workspaceId}/queues`);
  }

  listInboxAccounts(workspaceId: number, params: InboxPage) {
    return this.request<PublicApiListResponse<InboxAccount>>(
      `/workspaces/${workspaceId}/inbox/accounts${buildFilterQuery(params)}`,
    );
  }

  listInboxConversations(workspaceId: number, params: InboxConversationFilters) {
    return this.request<PublicApiListResponse<InboxConversation>>(
      `/workspaces/${workspaceId}/inbox/conversations${buildFilterQuery(params)}`,
    );
  }

  getInboxConversation(workspaceId: number, conversationId: string) {
    return this.request<InboxConversationDetail>(conversationPath(workspaceId, conversationId));
  }

  listInboxMessages(workspaceId: number, conversationId: string, params: InboxPage) {
    return this.request<InboxMessageList>(
      `${conversationPath(workspaceId, conversationId)}/messages${buildFilterQuery(params)}`,
    );
  }

  getInboxMessage(workspaceId: number, conversationId: string, messageId: string) {
    return this.request<InboxMessage>(
      `${conversationPath(workspaceId, conversationId)}/messages/${messageId}`,
    );
  }

  sendInboxReply(workspaceId: number, conversationId: string, body: InboxReply) {
    return this.request<InboxReplyOperation>(
      `${conversationPath(workspaceId, conversationId)}/replies`,
      {
        method: 'POST',
        body,
      },
    );
  }

  getInboxReplyOperation(workspaceId: number, operationId: string) {
    return this.request<InboxReplyOperation>(
      `/workspaces/${workspaceId}/inbox/reply-operations/${operationId}`,
    );
  }

  updateInboxConversation(workspaceId: number, conversationId: string, body: InboxUpdate) {
    return this.request<InboxConversationDetail>(conversationPath(workspaceId, conversationId), {
      method: 'PATCH',
      body,
    });
  }

  createMediaUpload(workspaceId: number, body: CreateMediaUploadRequest) {
    return this.request<MediaUploadResponse>(`/workspaces/${workspaceId}/media/uploads`, {
      method: 'POST',
      body,
    });
  }

  completeMediaUpload(workspaceId: number, mediaId: number) {
    return this.request<Media>(`/workspaces/${workspaceId}/media/${mediaId}/complete`, {
      method: 'POST',
    });
  }

  importMediaFromUrl(workspaceId: number, body: ImportMediaRequest) {
    return this.request<Media>(`/workspaces/${workspaceId}/media/imports`, {
      method: 'POST',
      body,
    });
  }

  registerExternalMedia(workspaceId: number, body: RegisterExternalMediaRequest) {
    return this.request<Media>(`/workspaces/${workspaceId}/media/external`, {
      method: 'POST',
      body,
    });
  }

  getMedia(workspaceId: number, mediaId: number) {
    return this.request<Media>(`/workspaces/${workspaceId}/media/${mediaId}`);
  }

  async uploadToSignedUrl(uploadUrl: string, data: Uint8Array | Buffer) {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: data as unknown as BodyInit,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `Signed upload failed with HTTP ${response.status}${text ? `: ${text}` : ''}`,
      );
    }
  }

  createPost(workspaceId: number, body: CreatePostRequest) {
    return this.request<Post>(`/workspaces/${workspaceId}/posts`, {
      method: 'POST',
      body,
    });
  }

  listPosts(workspaceId: number, params: ListPostsRequest = {}) {
    const query = buildQueryString(params);
    return this.request<PublicApiListResponse<Post>>(`/workspaces/${workspaceId}/posts${query}`);
  }

  getPost(workspaceId: number, postId: number) {
    return this.request<Post>(`/workspaces/${workspaceId}/posts/${postId}`);
  }

  deletePost(workspaceId: number, postId: number) {
    return this.request<void>(`/workspaces/${workspaceId}/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  getPostAnalytics(workspaceId: number, params: PostAnalyticsRequest) {
    return this.request<PublicApiListResponse<PostAnalytics>>(
      `/workspaces/${workspaceId}/analytics/posts${buildFilterQuery(params)}`,
    );
  }

  getPostPerformanceSummary(workspaceId: number, params: PostPerformanceSummaryRequest) {
    return this.request<PostPerformanceSummary>(
      `/workspaces/${workspaceId}/analytics/post-performance/summary${buildFilterQuery(params)}`,
    );
  }

  getAccountAnalytics(workspaceId: number, params: AccountAnalyticsRequest) {
    return this.request<PublicApiListResponse<AccountAnalytics>>(
      `/workspaces/${workspaceId}/analytics/accounts${buildFilterQuery(params)}`,
    );
  }

  getAccountPerformanceSummary(workspaceId: number, params: AccountPerformanceSummaryRequest) {
    return this.request<AccountPerformanceSummary>(
      `/workspaces/${workspaceId}/analytics/account-performance/summary${buildFilterQuery(params)}`,
    );
  }

  private async request<T>(
    path: string,
    options: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const bearerToken = await this.bearerTokenProvider();
    if (!bearerToken || bearerToken.trim().length === 0) {
      throw new Error('Postoria bearer token is required.');
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      method: options.method || 'GET',
      headers: {
        authorization: `Bearer ${bearerToken.trim()}`,
        accept: 'application/json',
        'user-agent': this.userAgent,
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    if (!response.ok) {
      let parsed: PublicApiErrorResponse | undefined;
      try {
        parsed = text ? (JSON.parse(text) as PublicApiErrorResponse) : undefined;
      } catch {
        parsed = undefined;
      }

      throw new PostoriaApiError(response.status, text, parsed, response.headers);
    }

    if (!text) {
      return undefined as T;
    }

    return JSON.parse(text) as T;
  }
}

function normalizeBaseUrl(value: string) {
  const trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed.endsWith('/v1')) {
    return `${trimmed}/v1`;
  }

  return trimmed;
}

function buildQueryString(params: ListPostsRequest) {
  const query = new URLSearchParams();

  appendRepeated(query, 'account_ids', params.account_ids);
  appendScalar(query, 'queue_id', params.queue_id);
  appendScalar(query, 'status', params.status);
  appendRepeated(query, 'networks', params.networks);
  appendScalar(query, 'date_from', params.date_from);
  appendScalar(query, 'date_to', params.date_to);
  appendScalar(query, 'limit', params.limit);
  appendScalar(query, 'cursor', params.cursor);

  const value = query.toString();
  return value ? `?${value}` : '';
}

function conversationPath(workspaceId: number, conversationId: string) {
  return `/workspaces/${workspaceId}/inbox/conversations/${conversationId}`;
}

function buildFilterQuery(
  params: Record<string, string | number | string[] | number[] | undefined>,
) {
  const query = new URLSearchParams();

  for (const [name, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      appendRepeated(query, name, value);
    } else {
      appendScalar(query, name, value);
    }
  }

  const value = query.toString();
  return value ? `?${value}` : '';
}

function appendScalar(query: URLSearchParams, name: string, value: string | number | undefined) {
  if (value !== undefined) {
    query.append(name, String(value));
  }
}

function appendRepeated(
  query: URLSearchParams,
  name: string,
  values: Array<string | number> | undefined,
) {
  for (const value of values ?? []) {
    query.append(name, String(value));
  }
}
