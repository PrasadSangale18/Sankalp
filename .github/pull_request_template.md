## Summary

<!-- Briefly describe what this PR changes and why. -->

## Type of Change

- [ ] Bug fix
- [ ] New feature or enhancement
- [ ] Accessibility / UI polish
- [ ] Documentation or repository tooling

## Verification Checklist

- [ ] `npm run check:safe` passes (no hardcoded secrets or forbidden files)
- [ ] `npm run lint` passes with zero errors (`oxlint`)
- [ ] `npm test` passes (`vitest run`)
- [ ] `npm run build` succeeds (`tsc -b && vite build`)
- [ ] Preserves offline Local-First functionality without requiring Supabase or external AI keys
- [ ] Checked across Green Dark, Full Dark (Charcoal), and Full Light themes (for UI changes)
