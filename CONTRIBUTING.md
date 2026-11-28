# Contributing

Thanks for your interest in improving the Postoria MCP Server.

## Development

CI and releases use Node.js 24.18.0 and npm 11.16.0.

```bash
npm install
npm run typecheck
npm run build
npm run format:check
```

## Pull requests

Please keep changes focused, documented, and covered by TypeScript type checks.

When adding or changing MCP tools, update:

- `src/tools/*`
- `src/tools/schemas.ts`
- `src/postoria/types.ts` when request or response types change
- `README.md` if the public usage changes
- `server.json` if distribution metadata changes

## Publishing

The `release.yml` GitHub Actions workflow publishes to npm when a version tag is pushed.
Tags can include the `v` prefix, for example `v1.2.1` or `1.2.1`. Creating a GitHub Release
is optional and does not trigger another npm publish.

Before tagging a release:

1. Choose a version that has not been published to npm.
2. Update `package.json`, both root version fields in `package-lock.json`, and the server
   and npm package versions in `server.json` to the same version.
3. Run the development checks above and review the changes.
4. Commit and push the changes, then push a matching version tag on that commit. The tagged
   commit must include the updated `release.yml` workflow.

The workflow checks that the tag and all package versions match, builds the package, checks
formatting and package contents, and publishes with provenance. Stable versions use the `latest`
npm dist-tag; prereleases such as `v1.3.0-beta.1` use `beta`.

Publishing uses npm Trusted Publishing (OIDC) on a GitHub-hosted runner. Configure the trusted
publisher for `@postoria/mcp-server` on npm with:

- Organization or user: `postoria-app`
- Repository: `postoria-mcp-server`
- Workflow filename: `release.yml`
- Environment name: leave empty
- Allowed actions: enable `npm publish`

The workflow does not require an `NPM_TOKEN` secret. See the
[npm Trusted Publishing documentation](https://docs.npmjs.com/trusted-publishers/) for setup details.
