import { basename, extname } from 'node:path';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { PostoriaClient } from '../postoria/client.js';
import type { Media, RegisterExternalMediaRequest } from '../postoria/types.js';
import { callFormattedTool, errorResult, textResult } from './common.js';
import {
  formatExternalMediaRegistered,
  formatLocalFileMissing,
  formatLocalUploadFailed,
  formatLocalUploadSuccess,
  formatMedia,
  formatMediaImportCreated,
  formatMediaUploadCompleted,
  formatMediaUploadCreated,
} from './formatters.js';
import { mediaIdSchema, workspaceIdSchema } from './schemas.js';

const thumbnailTimestampMsSchema = z
  .number()
  .int()
  .min(0)
  .max(2_147_483_647)
  .optional()
  .describe(
    'Optional video frame timestamp in milliseconds, for example 1:30 = 90000; 0 selects the first frame. Video only. Postoria creates a separate thumbnail media item and returns thumbnail_media_id. Wait until both items are ready, then explicitly pair them in the post media array using media_id and thumbnail_media_id.',
  );

export type RegisterMediaToolsOptions = {
  enableLocalFileUpload?: boolean;
};

export function registerMediaTools(
  server: any,
  client: PostoriaClient,
  options: RegisterMediaToolsOptions = {},
) {
  server.tool(
    'create_media_upload',
    'Create a media upload slot and signed upload URL, optionally extracting a video thumbnail at thumbnail_timestamp_ms. Upload raw bytes to the returned URL with PUT, then call complete_media_upload. A generated thumbnail is a separate media item; do not upload bytes to it.',
    {
      ...workspaceIdSchema,
      name: z
        .string()
        .min(1)
        .describe('Original file name, for example image.png, video.mp4, or document.pdf.'),
      content_type: z
        .string()
        .min(1)
        .describe('MIME content type, for example image/png, video/mp4, or application/pdf.'),
      thumbnail_timestamp_ms: thumbnailTimestampMsSchema,
    },
    async ({
      workspace_id,
      name,
      content_type,
      thumbnail_timestamp_ms,
    }: {
      workspace_id: number;
      name: string;
      content_type: string;
      thumbnail_timestamp_ms?: number;
    }) =>
      callFormattedTool(
        () =>
          client.createMediaUpload(workspace_id, { name, content_type, thumbnail_timestamp_ms }),
        (upload) =>
          formatMediaUploadCreated(upload, {
            workspaceId: workspace_id,
            filename: name,
            contentType: content_type,
            thumbnailTimestampMs: thumbnail_timestamp_ms,
          }),
      ),
  );

  server.tool(
    'complete_media_upload',
    'Complete a media upload after the raw file bytes have been uploaded to the signed upload URL. If a thumbnail was requested, check both the video and the generated thumbnail with get_media until ready, then explicitly pair their IDs when creating a post. Do not complete the generated thumbnail separately.',
    {
      ...workspaceIdSchema,
      ...mediaIdSchema,
    },
    async ({ workspace_id, media_id }: { workspace_id: number; media_id: number }) =>
      callMediaTool(
        () => client.completeMediaUpload(workspace_id, media_id),
        (media) => formatMediaUploadCompleted(media, workspace_id),
      ),
  );

  if (options.enableLocalFileUpload) {
    server.tool(
      'upload_media_from_file',
      'Upload a local file from the machine running this MCP server, optionally extracting a video thumbnail at thumbnail_timestamp_ms. Local stdio mode only. To use a separate image as a thumbnail, upload it separately and pair its media ID with the video when creating a post.',
      {
        ...workspaceIdSchema,
        file_path: z
          .string()
          .min(1)
          .describe('Path to a local file on the machine running the MCP server.'),
        content_type: z
          .string()
          .min(1)
          .optional()
          .describe('Optional MIME content type. If omitted, it is inferred from the filename.'),
        filename: z
          .string()
          .min(1)
          .optional()
          .describe('Optional filename to use in Postoria. Defaults to the local file basename.'),
        thumbnail_timestamp_ms: thumbnailTimestampMsSchema,
      },
      async ({
        workspace_id,
        file_path,
        content_type,
        filename,
        thumbnail_timestamp_ms,
      }: {
        workspace_id: number;
        file_path: string;
        content_type?: string;
        filename?: string;
        thumbnail_timestamp_ms?: number;
      }) =>
        uploadMediaFromFile(
          client,
          workspace_id,
          file_path,
          content_type,
          filename,
          thumbnail_timestamp_ms,
        ),
    );
  }

  server.tool(
    'import_media_from_url',
    'Import media into Postoria from a public URL, optionally extracting a video thumbnail at thumbnail_timestamp_ms. To use a separate image as a thumbnail, import or upload it separately and pair its media ID with the video when creating a post.',
    {
      ...workspaceIdSchema,
      url: z.string().url().describe('Publicly accessible media URL to import.'),
      thumbnail_timestamp_ms: thumbnailTimestampMsSchema,
    },
    async ({
      workspace_id,
      url,
      thumbnail_timestamp_ms,
    }: {
      workspace_id: number;
      url: string;
      thumbnail_timestamp_ms?: number;
    }) =>
      callMediaTool(
        () => client.importMediaFromUrl(workspace_id, { url, thumbnail_timestamp_ms }),
        (media) =>
          formatMediaImportCreated(media, {
            workspaceId: workspace_id,
            sourceUrl: url,
            thumbnailTimestampMs: thumbnail_timestamp_ms,
          }),
      ),
  );

  server.registerTool(
    'register_external_media',
    {
      title: 'Register external media',
      description:
        'Register a video in external storage for Facebook, Instagram, or YouTube. Use only when the user explicitly wants to keep the video in external storage; use import_media_from_url for ordinary URL imports. Returns a ready media ID for publishing, scheduling, or queueing.',
      inputSchema: {
        ...workspaceIdSchema,
        url: z
          .string()
          .url()
          .refine((url) => /^https:\/\//i.test(url), 'url must use HTTPS.')
          .describe(
            'Public HTTPS video URL accessible without authentication headers. Keep the URL valid and the content unchanged until publishing and retries finish. YouTube requires HTTP byte-range support.',
          ),
        media_type: z
          .enum(['image', 'video'])
          .describe(
            'Use video. External images are not supported; import or upload images instead.',
          ),
        file_size: z
          .number()
          .int()
          .positive()
          .max(5_368_709_120)
          .describe(
            'Exact file size in bytes, not a rounded MB/GB value. Ask for the exact size if it is unknown; do not estimate.',
          ),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, ...request }: RegisterExternalMediaRequest & { workspace_id: number }) =>
      callMediaTool(
        () => client.registerExternalMedia(workspace_id, request),
        (media) => formatExternalMediaRegistered(media, workspace_id),
      ),
  );

  server.tool(
    'get_media',
    'Get the processing status and details for a Postoria media item, including its thumbnail media ID or generated thumbnail timestamp when available. Check both the video and its thumbnail until ready before creating a post; the video being ready does not prove its thumbnail is ready.',
    {
      ...workspaceIdSchema,
      ...mediaIdSchema,
    },
    async ({ workspace_id, media_id }: { workspace_id: number; media_id: number }) =>
      callMediaTool(
        () => client.getMedia(workspace_id, media_id),
        (media) => formatMedia(media, workspace_id),
      ),
  );
}

async function callMediaTool(callback: () => Promise<Media>, formatter: (media: Media) => string) {
  try {
    const media = await callback();
    return textResult(formatter(media), media.status.toLowerCase() === 'failed');
  } catch (error) {
    return errorResult(error);
  }
}

async function uploadMediaFromFile(
  client: PostoriaClient,
  workspaceId: number,
  filePath: string,
  contentType: string | undefined,
  filename: string | undefined,
  thumbnailTimestampMs: number | undefined,
) {
  let data: Buffer;
  try {
    data = await readFile(filePath);
  } catch {
    return textResult(formatLocalFileMissing(filePath), true);
  }

  const finalFilename = filename || basename(filePath);
  const finalContentType = contentType || inferContentType(finalFilename);

  try {
    const upload = await client.createMediaUpload(workspaceId, {
      name: finalFilename,
      content_type: finalContentType,
      thumbnail_timestamp_ms: thumbnailTimestampMs,
    });

    try {
      await client.uploadToSignedUrl(upload.upload.url, data);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      return textResult(formatLocalUploadFailed(upload, workspaceId, reason), true);
    }

    const media = await client.completeMediaUpload(workspaceId, upload.id);
    return textResult(
      formatLocalUploadSuccess(
        media,
        {
          workspaceId,
          filename: finalFilename,
          contentType: finalContentType,
          thumbnailTimestampMs,
        },
        filePath,
      ),
      media.status.toLowerCase() === 'failed',
    );
  } catch (error) {
    return errorResult(error);
  }
}

function inferContentType(filename: string) {
  const extension = extname(filename).toLowerCase();

  switch (extension) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.gif':
      return 'image/gif';
    case '.webp':
      return 'image/webp';
    case '.mp4':
      return 'video/mp4';
    case '.mov':
      return 'video/quicktime';
    case '.pdf':
      return 'application/pdf';
    default:
      return 'application/octet-stream';
  }
}
