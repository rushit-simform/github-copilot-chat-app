# Code Quality Tooling

This project uses the following tooling for consistency and quality:

| Tool | Purpose |
|------|---------|
| ESLint | Linting for JS/TS and React best practices |
| Prettier | Opinionated code formatting |
| Husky | Git hooks integration |
| lint-staged | Run linters only on staged files |
| EditorConfig | Cross-editor basic formatting rules |

## Commands

- `yarn lint` – run ESLint
- `yarn format` – run Prettier write on all files
- `yarn format:check` – verify formatting

## Pre-commit Hook
A Husky pre-commit hook runs `lint-staged` which:
- Lints & auto-fixes staged JS/TS/TSX
- Formats code with Prettier

## Adding New Rules
ESLint config: `eslint.config.js`
Prettier config: `.prettierrc.json`

## Case Sensitivity
`eslint-plugin-import` helps catch incorrect import casing. Keep filenames in `PascalCase` for components and `camelCase` for utilities/hooks.

## Recommended VS Code Extensions
- ESLint
- Prettier
- EditorConfig

## Environment Variables
Ensure `.env` contains:
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Next Improvements
- Enable type-aware linting (add parserOptions.project) if needed.
- Add testing (Vitest + Testing Library).
