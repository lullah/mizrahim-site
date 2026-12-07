# Working rules for this repository

- Keep every requested change tightly scoped. Change only the files and sections needed for that request; preserve unrelated content, assets, layout, and formatting.
- Do not make opportunistic cleanups, redesigns, or unrelated edits.
- Create a dedicated branch from the latest `main` for each feature or change.
- Make and commit the change on that branch. Keep `main` as the accepted baseline until the user approves the change.
- For visual website changes, provide a localhost preview for review. For non-visual changes, show a concise diff summary.
- Wait for the user's explicit approval before pushing or merging. After approval, push the feature branch and merge it into `main`.
- Preserve existing remote files, assets, and domain configuration. Do not force-push or rewrite shared history unless the user explicitly asks.
