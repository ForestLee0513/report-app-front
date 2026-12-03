---
name: create-nextjs-project
description: Implement requested pages and features in a Next.js app, or offer to scaffold one in the current workspace with create-next-app before continuing.
metadata:
  short-description: Build or scaffold a Next.js project
---

# Make Next.js Project

Use this skill when the user asks to build or modify a web page or feature in this workspace.

## Run the task end to end

Complete every authorized stage in one continuous run: inspect inputs and project guidance, scaffold if approved, reconcile files, fetch and verify API material, implement the requested work, and perform the required verification. Do not stop or ask for progress confirmation after finishing an intermediate stage. Pause only at genuine decision gates already required by the repository instructions, such as approval to scaffold a non-Next.js workspace, whether to proceed without a missing wireframe, missing API contract material after a failed fetch, or an unresolved file or configuration conflict. If a required answer is pending, do not repeat completed work; when the user responds, resume from that exact gate and continue through the remaining stages. When work independent of a pending answer is possible, continue it while waiting.

## Start by identifying the workspace

1. Inspect the workspace root before editing. Treat it as an existing Next.js project when its `package.json` declares `next` and the project has a Next.js app or pages entry point. A folder name or an `AGENTS.md` mentioning Next.js is not sufficient evidence by itself.
2. If it is not already a Next.js project, ask whether the user wants a Next.js app created in the current workspace before doing project implementation. Explain that the app will first be initialized in a temporary folder and then merged into the current workspace. Wait for an explicit yes; if declined, stop the Next.js implementation workflow.
3. After the user agrees, create a uniquely named temporary directory for this run. Run `npx create-next-app .` from inside that empty temporary directory and complete its prompts using the user's choices. Do not initialize the app directly in the non-Next.js workspace.
4. After scaffolding succeeds, inspect the generated files and the workspace tree. Merge generated files back into the workspace while preserving their relative paths:
   - For a generated directory whose path does not exist in the workspace, move that directory into place.
   - If the same directory already exists, keep the workspace directory and merge only generated children whose paths do not conflict. Never place the app as a nested project folder.
   - If a generated file's path already exists, keep the workspace file; never overwrite it automatically. Reconcile essential configuration such as `package.json`, `.gitignore`, `tsconfig.json`, Next.js config, and lint config by adding only compatible missing setup. If the conflict cannot be reconciled safely, pause and ask the user how to resolve it.
   - For lockfiles, keep the workspace's package-manager choice and lockfile. After reconciling dependencies, refresh the lockfile with that package manager when needed; do not replace it with the temporary app's lockfile.
   - Preserve existing routes and source files. Add generated starter routes only when their destination is unused; if a route conflicts, keep the existing route and integrate the requested feature into the existing structure when appropriate.
5. Once files are merged and the resulting project configuration is inspected, remove only the exact temporary directory created for this run. Clean it up after a failed scaffold as well. Never remove or clean a path unless it is confirmed to be the temporary directory created by this run.
6. After scaffolding and cleanup, inspect the workspace files and instructions, including any `AGENTS.md`, package scripts, and installed framework documentation. Then continue with the user's original request. Do not stop after creating the scaffold if the original request also asked for a page or feature.
7. For an existing Next.js project, continue directly with the requested implementation.

For this workspace, keep Next.js agent feedback disabled. Recent `create-next-app` defaults may add `experimental.agentFeedback: true`; set it to `false` in the merged `next.config` before running Next.js. Do not add or retain the `nextjs-agent-feedback` managed block in `AGENTS.md`, and do not run the agent feedback reporting command. Setting the option to `false` also tells `next dev` to remove a previously generated block while preserving the rest of `AGENTS.md`.

## Read preparation and project guidance

- Read [`agent/README.md`](../../../agent/README.md) for the user's pre-work checklist and expected wireframe/API materials when it exists.
- Read the workspace root `AGENTS.md` and follow its instructions.
- If `agent/project.md` exists, read it for shared conventions and its map of detailed guides. Read the relevant guide(s) from `agent/docs/` before changing those areas. In this repository those guides are `api-layer.md`, `app-router.md`, `components.md`, `lib.md`, `providers.md`, and `styles.md`.
- Keep existing project Markdown guides canonical. Read and link to them where useful instead of copying their full contents into this skill.
- Read the relevant installed Next.js docs under `node_modules/next/dist/docs/` before using framework APIs; follow version-specific guidance and deprecation notices.

## Implement the request

- For each requested page, select the highest numeric wireframe revision according to `AGENTS.md` (for example, `v10` over `v9`). Follow the root `AGENTS.md` for asking about missing wireframes and for implementation boundaries.
- When an API integration is needed, use the fresh OpenAPI snapshot reported by `fetch_openapi.sh` (the highest numeric revision in today's folder) and only integrate contracts that can be verified. If fetching fails, request fallback API material as directed by `AGENTS.md`.
- Follow the project's package manager, code organization, language, import, styling, and environment conventions when documented. Avoid inventing project conventions when setting up a fresh app; use the generated project configuration and the user's choices.
- Build responsive layouts and add interactions or animation when they support the requested experience.
- Follow the project's verification instructions. Do not claim checks that were not run.
- For a UI change, start the app on the project's assigned default port (normally `3000`) and verify the requested screen once. Prefer the configured browser tool; use an HTTP or code-level check only when browser verification is unavailable.
- After verification, stop the development server started for this task. Do not leave it running; the user will start it when they want to use the app. Never stop a process that was already using the port before this task.

## Finish

Summarize the scaffold or implementation, key files changed, and verification performed. Mention any missing input or setup conflict that prevented completion.
