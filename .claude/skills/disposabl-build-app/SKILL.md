---
name: disposabl-build-app
description: Build and publish Disposabl apps from the agent sandbox, including optional pull request previews.
---

# Build a Disposabl app

1. For a new app, run `bunx create-disposabl-app@latest <slug>` from the workspace. Pass the requested platforms with `--platforms` and redirect stdin from `/dev/null`. The sandbox supplies the Disposabl session. If a provider connection is missing, give the user the authorization link and resume with `--resume` after they connect.
2. For a production build, commit a new scaffold and push it to `main` immediately to start GitHub Actions. Implement and verify the user's request while that build runs. Commit the finished app and push it to `main` for production.
3. When the user asks for a preview, create a branch and worktree from `main`. Make the changes there, push that branch, and open a pull request to start preview CI.
4. Wait for CI for the exact commit you delivered. Check the run with `gh`. For production, read the synced links with `bunx --package @disposabl/cli@latest disposabl --origin <serviceOrigin> apps get --appSlug <appSlug>`. Read both values from the app's `disposabl.json`. For a preview, use `previews get --previewSlug <appSlug>--pr-<number>`. Share the verified links or the CI failure that blocked them.
