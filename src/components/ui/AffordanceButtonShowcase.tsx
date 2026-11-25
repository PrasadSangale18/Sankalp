/**
 * AffordanceButtonShowcase — Affordances Law demo (Norman 1988)
 *
 * Shows every Button variant in four interactive states so it is immediately
 * obvious what each control affords before the user touches it.
 *
 * Constraints:
 *  - Uses ONLY the existing Button from ./button (no new abstractions)
 *  - Zero state management — purely presentational
 *  - ~50 meaningful lines of JSX; labels explain each state
 *
 * NOT VERIFIED at build time (requires runtime inspection):
 *  - Exact contrast ratios: depend on the active theme's CSS token values
 *  - Hover state: CSS-only, cannot be shown statically in a screenshot
 *  - Touch target size (44 × 44 px) on mobile viewports
 */

import { Button } from './button';

type Variant = 'default' | 'nature' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'subtle';

const VARIANTS: { name: Variant; label: string }[] = [
  { name: 'default',     label: 'Default'     },
  { name: 'nature',      label: 'Nature'      },
  { name: 'destructive', label: 'Destructive' },
  { name: 'outline',     label: 'Outline'     },
  { name: 'secondary',   label: 'Secondary'   },
  { name: 'ghost',       label: 'Ghost'       },
  { name: 'subtle',      label: 'Subtle'      },
];

const STATES = ['Default', 'Hover ↑', 'Focus ◉', 'Disabled'] as const;
type State = (typeof STATES)[number];

/** Returns extra classes that *simulate* or *demonstrate* a named state */
function stateClass(state: State): string {
  // Hover & focus are native CSS/keyboard states — we can only label them.
  // For documentation we apply the matching Tailwind variant class so the
  // rendered colour is representative even without real user interaction.
  if (state === 'Hover ↑')  return 'opacity-90 scale-[0.99]';
  if (state === 'Focus ◉')  return 'ring-2 ring-ring ring-offset-2 outline-none';
  return '';
}

export function AffordanceButtonShowcase() {
  return (
    <section className="p-6 space-y-8">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Interactive Button States — Affordances Law
        </h2>
        <p className="text-sm text-[var(--text-secondary,#6B7280)]">
          Each button signals its action possibilities through depth, cursor, and colour before it
          is clicked (Norman, 1988). Tab through the <em>Focus</em> column to see the
          <code className="mx-1 px-1 rounded bg-[var(--accent-bg)] text-xs">focus-visible</code>
          ring on every variant.
        </p>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-5 gap-3 items-center text-xs font-medium text-[var(--text-secondary,#6B7280)] uppercase tracking-wide pb-1 border-b border-[var(--border-default,rgba(255,255,255,0.1))]">
        <span>Variant</span>
        {STATES.map(s => <span key={s} className="text-center">{s}</span>)}
      </div>

      {/* Variant rows */}
      {VARIANTS.map(({ name, label }) => (
        <div key={name} className="grid grid-cols-5 gap-3 items-center">
          {/* Row label */}
          <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>

          {STATES.map(state => (
            <div key={state} className="flex flex-col items-center gap-1.5">
              <Button
                variant={name}
                size="sm"
                disabled={state === 'Disabled'}
                tabIndex={state === 'Disabled' ? -1 : 0}
                className={stateClass(state)}
                aria-label={`${label} button — ${state} state`}
              >
                {label}
              </Button>
              <span className="text-[10px] text-[var(--text-secondary,#9CA3AF)] leading-none">
                {state}
              </span>
            </div>
          ))}
        </div>
      ))}

      {/* Accessibility notes */}
      <footer className="pt-4 border-t border-[var(--border-default,rgba(255,255,255,0.1))] text-xs text-[var(--text-secondary,#6B7280)] space-y-1">
        <p>⚠️ <strong>Contrast ratio</strong> depends on the active theme — verify with DevTools at runtime.</p>
        <p>⚠️ <strong>Hover</strong> state is CSS-only; the column above applies a representative approximation class.</p>
        <p>⚠️ <strong>Touch targets</strong> (44 × 44 px WCAG 2.5.5) on mobile viewports are not enforced by this showcase.</p>
      </footer>
    </section>
  );
}
