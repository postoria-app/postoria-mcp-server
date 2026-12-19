import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { PostoriaClient } from '../postoria/client.js';
import { callFormattedTool } from './common.js';
import { formatQueues, formatSocialAccounts, formatUsage, formatWorkspaces } from './formatters.js';

export function registerWorkspaceTools(server: McpServer, client: PostoriaClient) {
  server.registerTool(
    'get_usage',
    {
      title: 'Plan and usage',
      description:
        'Read your own paid plan, social account and workspace limits, monthly publishing usage and remaining X posting credits. Includes only workspaces you own. Team access alone does not grant access to usage.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async () => callFormattedTool(() => client.getUsage(), formatUsage),
  );

  server.tool(
    'list_workspaces',
    'List accessible workspaces with team names, roles, IDs, timezones, comment delays, analytics and Social Inbox settings. Check the team when names match and use the workspace ID in follow-up tools.',
    {},
    async () => callFormattedTool(() => client.listWorkspaces(), formatWorkspaces),
  );

  server.tool(
    'list_social_accounts',
    'List social accounts in a workspace, including custom names and descriptions when available. Use the account IDs when publishing, scheduling, or queueing posts.',
    {
      workspace_id: z.number().int().positive().describe('Postoria workspace ID.'),
    },
    async ({ workspace_id }: { workspace_id: number }) =>
      callFormattedTool(
        () => client.listSocialAccounts(workspace_id),
        (accounts) => formatSocialAccounts(workspace_id, accounts),
      ),
  );

  server.tool(
    'list_queues',
    'List publishing queues in a Postoria workspace. Returns queue IDs that should be used with add_post_to_queue.',
    {
      workspace_id: z.number().int().positive().describe('Postoria workspace ID.'),
    },
    async ({ workspace_id }: { workspace_id: number }) =>
      callFormattedTool(
        () => client.listQueues(workspace_id),
        (queues) => formatQueues(workspace_id, queues),
      ),
  );
}
