# Contributing to AstroNow

Thanks for your interest! Issues, feature ideas, translations and PRs are all welcome.

## Ways to help

- **Report bugs / request features** — open an issue with steps to reproduce or a clear description.
- **Add a language** — copy `frontend/src/i18n/locales/en.json` to a new file (e.g. `fr.json`),
  translate the values, keep the `_meta` block with the correct `code`/`name`. No code changes needed;
  the new language appears automatically in Settings.
- **Improve the reference data** — reference tables live in `backend/astronow_backend/data/horary_refs.json`
  (condensed doctrine and public-domain classical tables). Keep entries concise and cite standard sources;
  do **not** paste copyrighted textbook prose.
- **Code** — see below.

## Dev setup

Requirements: Python ≥ 3.10, Node ≥ 18.

```bash
scripts/dev.sh      # vite (5173) + uvicorn (8787), hot reload
scripts/test.sh     # backend pytest + frontend vitest
```

Before opening a PR, please make sure:

- `python -m pytest backend/tests -q` passes,
- `cd frontend && npx tsc -b && npm run build && npx vitest run` passes,
- new user-facing strings go through i18n (both `zh-CN` and `en`).

## Commit style

Conventional commits are appreciated (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## License

By contributing you agree your contributions are licensed under the project's AGPL-3.0.
