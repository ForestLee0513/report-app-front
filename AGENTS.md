# Next.js Frontend Project Template

Implement the pages and features requested for the project. Follow the project conventions in [agent/project.md](agent/project.md). Build responsive layouts and use interactions and animation where they support the user experience.

## End-to-end execution

Complete all authorized steps in one run; do not stop at intermediate milestones or ask for routine progress confirmation. Pause only for user decisions explicitly required by this workflow, including proceeding without a wireframe, providing fallback API material when the OpenAPI fetch fails, or resolving a conflict that cannot be merged safely. If a required answer is pending, resume from that point after the user responds without repeating completed work. Continue independent work that does not depend on the answer.

## Frontend implementation workflow

1. **Check wireframe availability for each requested page.**
   - **Figma MCP provided**: Inspect the target screen with Figma MCP and use it to guide the UI implementation. Use the fetched OpenAPI JSON for API integration. If the fetch fails, follow step 3.
   - **Image or PDF provided**: Use the page-specific definition in `wireframes/<page>/` at the repository root. Name PDFs and images `wireframe-v<N>.<ext>` under that directory. Select the highest numeric `N` across formats and use only that revision. If no versioned files exist, use the existing unversioned images as a fallback.
   - **No wireframe provided**: Ask whether the user has a wireframe to provide and, if none is available, whether they want implementation to proceed without one. Implement the page without a wireframe only after the user confirms.
2. **Attempt to fetch OpenAPI.** Run `bash ./fetch_openapi.sh` from the repository root. When adding or changing an API integration, use the JSON file reported by the script, which saves the fresh response at the highest numeric revision in today's folder and follow the [API layer guide](agent/docs/api-layer.md).
3. **Ask for fallback API material if the fetch fails.** Ask whether the user can provide a separate API specification, API files, or backend source code. Use the supplied material to verify the API contract.
4. **Implement using the verified inputs.** Follow the wireframe where available and integrate APIs whose contracts can be verified. If only a wireframe is available, implement the UI. If only API material is available, proceed with page implementation after the user confirms in step 1.
5. **Stop if both inputs are missing.** If there is neither a wireframe nor usable API material, stop before implementation and report what is missing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
