# Sankalp Product, Design & Export System

## 1. Brand Identity & Semantic Color System
Sankalp uses a cohesive **Green / Black / White** executive identity across three themes (`Green Dark`, `Full Dark`, `Full Light`):
- **Primary Green (`#39845A` / `#2E7D5B` / Emerald-600)**: Primary actions (`Launch Deep Flow`), active navigation, growth, and completion.
- **Black / Charcoal (`#101510`, `#181F19`)**: Focus, structure, and visual depth.
- **White / Off-White (`#FFFFFF`, `#F1F5EF`)**: Clarity and readable surfaces.
- **Semantic Status Colors**: Blue (Knowledge/Mind), Amber (Upcoming Deadlines/Attention), Red (Critical/Overdue), Rose (Social), Cyan (Money).

## 2. Sound Design System (`src/utils/soundEngine.ts`)
- Offline Web Audio API synthesis with a restrained default volume (`0.65`), persisted `sankalp_sound_volume`, and category toggles (`ui`, `completion`, `focus`, `alerts`).
- Respects browser autoplay rules by unlocking AudioContext only on user interaction.

## 3. Universal Data Centre & Export (`DataSheetView.tsx` & `src/utils/exportPrompt.ts`)
All user items (Tasks, Notes, Journal, Habits, Goals, Principles) can be searched, filtered, sorted, copied, and exported in:
- **PDF Report** (`printExecutivePDFReport`)
- **Microsoft Word** (`.doc` via `exportToWordDoc`)
- **Microsoft Excel** (`.xls` via `exportToExcelXML`)
- **CSV & Google Sheets TSV** (`exportToCSV`, `exportToGoogleSheetsTSV`, `sanitizeSpreadsheetCell`)
- **Markdown** (`.md`) & **Copy Prompt** (`exportToMarkdown`)
- **Plain Text** (`.txt` via `exportToPlainText`)
- **JSON Backup** (`.json` via `exportToJSON`)
