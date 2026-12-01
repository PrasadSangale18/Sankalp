# Unregistered Utility Files Audit

Generated on `2026-12-01`. Total files in `src/components/productivity/utils/`: **31** (`19` registered in `UTILITIES_REGISTRY`, **12** unregistered).

> **Note:** No files were deleted or registered in this pass. Awaiting approval before deleting or registering any file below.

| File | Imported Anywhere? | Last Git Change | Classification | Recommendation |
|---|---|---|---|---|
| `MeetingCostUtil.tsx` | No | `1d78c71` (2026-11-26) | future feature | Keep unmounted or delete (niche meeting ROI tool) |
| `MeetingNotesUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete or fold into `NoteTakingTemplateUtil` |
| `PowerPointGenUtil.tsx` | No | `1d78c71` (2026-11-26) | future feature | Delete (off-mission vs core focus/execution loop) |
| `ProsConsUtil.tsx` | No | `1d78c71` (2026-11-26) | register candidate | Register under Tasks & Planning or keep archived |
| `RandomDecisionUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (low leverage vs Eisenhower / RICE) |
| `ReadingTimeUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (overlaps `WpmEstimatorUtil` / `WordCounterUtil`) |
| `ScratchpadUtil.tsx` | No | `1d78c71` (2026-11-26) | register candidate | Register or fold into `HomeView` / `StickyNotesUtil` |
| `SurveyBuilderUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (off-mission for personal Productivity OS) |
| `TaskEstimatorUtil.tsx` | Yes (`src/utils/productivity.test.ts`) | `1d78c71` (2026-11-26) | hidden internal | Keep or extract pure PERT math helper + register |
| `TypingSpeedUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (off-mission typing game) |
| `WordCounterUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (utility micro-tool outside core loop) |
| `WpmEstimatorUtil.tsx` | No | `1d78c71` (2026-11-26) | dead code | Delete (overlaps `ReadingTimeUtil`) |
