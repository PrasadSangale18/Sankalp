# Contributing to Sankalp

Thank you for your interest in contributing to **Sankalp**! We welcome bug reports, UX improvements, documentation updates, and well-scoped pull requests.

## Ways to Contribute

- **Report Bugs:** Open an issue with clear reproduction steps, browser/device info, and screenshots if applicable.
- **Suggest Improvements:** Propose focused enhancements that keep Sankalp fast, quiet, offline-first, and distraction-free.
- **Submit Pull Requests:** Keep changes small, modular, and aligned with the existing architecture.

## Tech Stack (Locked Standard)

- **Languages:** TypeScript, JavaScript, HTML/CSS, SQL, Bash/Shell
- **Web Stack:** Node.js (`v18+`), React 19, Vite, Tailwind CSS v4, Zustand
- **Databases:** Dexie.js (IndexedDB offline-first) + optional PostgreSQL via Supabase (RLS)
- **Tooling:** oxlint (Rust), Vitest, TypeScript (`tsc -b`)

## Local Development Setup

```bash
git clone https://github.com/PrasadSangale18/Sankalp.git
cd Sankalp
npm install
npm run dev
```

Open `http://localhost:5173`. Sankalp runs completely offline out of the box with no API keys or cloud setup required.

## Pull Request Checklist

Before opening a pull request, run all verification checks locally and make sure they pass with **zero errors**:

```bash
npm run check:safe   # Credential and repository safety check
npm run lint         # oxlint static analysis
npm test             # Vitest unit & integration test suite
npm run build        # TypeScript check (tsc -b) + Vite production build
```

### Guidelines

1. **Create a focused branch** from `main` (e.g., `feat/cashflow-csv`, `fix/topbar-mobile`).
2. **Preserve local-first behavior:** Features must continue working without Supabase or external API keys.
3. **Respect user privacy & calm UX:** Do not add third-party tracking, intrusive notification spam, or hardcoded personal names.
4. **Never commit secrets:** Keep API keys and `.env` files strictly out of Git.
5. **Write tests** for new calculation utilities, store actions, or bug fixes.

## Code of Conduct

Please note that this project follows our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## License

By contributing to Sankalp, you agree that your contributions will be licensed under the [MIT License](LICENSE).
