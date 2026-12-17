# Design: rohannath1.github.io

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Index-First (a Poster hero over a generated character field)
- Theme: Cobalt
- Axes: light/grotesk-sans/cool · posture: restrained

## Tokens
`assets/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(98.6% 0.005 250);  --color-paper-2: oklch(96.2% 0.008 252);  --color-paper-3: oklch(93% 0.011 252);
  --color-ink: oklch(21% 0.028 262);  --color-ink-2: oklch(36% 0.022 260);  --color-muted: oklch(50% 0.018 258);  --color-rule: oklch(90% 0.009 252);
  --color-accent: oklch(52% 0.19 258);  --color-accent-ink: oklch(98.6% 0.005 250);  --color-focus: oklch(52% 0.19 258);
  --font-display: "Familjen Grotesk", system-ui, sans-serif;  --font-body: "IBM Plex Sans", system-ui, sans-serif;  --font-outlier: "JetBrains Mono", ui-monospace, monospace;
  --radius-card: 8px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: 0 1px 2px oklch(21% 0.028 262 / 0.06);
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `assets/tokens.css`. Page-only tokens (status inks and washes for the product previews) sit in the token block at the top of `assets/site.css`.

## Controls
- Primary: a solid cobalt keycap · 6px radius · 48px, one per page
- Secondary: a key-face keycap on a 3px bottom edge · same radius and height
- Panels are cut on two opposite corners (`corner-shape: bevel`), plain 8px radius as the fallback

## Motion
- Character: severe. The hero field runs at 30 fps, pauses off screen and on its toggle, and is one still under reduced motion; keys travel over 120ms; no reveals.

## Exports
`assets/tokens.css` in this project. Tailwind, DTCG or shadcn blocks are added here on request.
