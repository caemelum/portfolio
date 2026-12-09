# Design system

This document records the design audit and the implementation choices for the portfolio refresh. The source reference is kept locally in `template/` and is excluded from the published Pages artifact.

## Reference audit

### Visual tokens

- The reference is dark only. Its recurring background is charcoal (`#0e0e0e`), with raised surfaces around `#1a1a1a` and `#212121`, muted copy near `#ccc`, warm ivory near `#dac5a7`, and a lighter gold near `#edd6b6`. Fine borders and glows use transparent versions of the warm text color. There is no reference light theme.
- The source uses Satoshi, Gambetta, Chillax, Inter, and Geist font assets. It requests fonts from Google Fonts and Framer asset hosts; the HTML does not include their license notices. This project uses local Inter and Fraunces files instead. Inter’s SIL Open Font License is included in `assets/fonts/Inter-OFL.txt`; Fraunces’ license is in `assets/fonts/OFL.txt`.
- The reference uses small uppercase utility labels, medium to large sans-serif headings, an italic serif accent, and 16–24px body copy. The observed heading range is roughly 56–128px. Its spacing ranges from about 8–96px, with a content width around 1280px.
- Corners are mostly nearly square (about 2px), with occasional 16px panels and pill-shaped controls. Borders are thin and low contrast; shadows are rare and soft. Stacking levels are low (roughly 1–10) apart from the Framer preview badge.
- Responsive variants use breakpoints at 810px and 1280px. The HTML has no alternate theme, no cross-page transition, and no custom cursor effect.

### Layout and components

The reference has a compact navigation row, a centered portrait-led hero, a short service introduction, a horizontal logo strip, selected work, a numbered process, testimonials, an about section, and a large contact/footer area. The layout opens up at desktop widths and collapses into a single column with a mobile menu and stacked cards on narrow screens.

Buttons are mostly rounded or pill-shaped, with warm filled primary actions and restrained outlined secondary actions. Text links use subtle color or underline changes. Cards use generous breathing room, quiet borders, and small hover movement. The source provides little explicit disabled or keyboard-focus styling; this implementation adds visible focus indicators and keeps control states legible.

### Motion and dependencies

- Scroll reveals use an inline IntersectionObserver script. Revealed elements animate opacity and vertical position for about 1s with a smooth cubic-bezier easing.
- The repeated logo/contact strip moves linearly at about 55px per second. Navigation, links, and buttons use short transitions in the 180–280ms range. The mobile navigation has a short entrance animation of about 400ms.
- There is no page transition or cursor effect. No external JavaScript library or tracker is included. The reference’s fonts and imagery are served from external font and Framer hosts, and no license notices are bundled with the HTML.

## Mapping to this portfolio

The refresh carries over the charcoal-and-ivory palette, warm gold accents, small uppercase labels, editorial heading scale, thin rules, restrained cards, rounded controls, marquee, and scroll reveals. The supplied portrait remains the portfolio photo and its red-orange poster light supplies the small red accent. The theme toggle remains available; dark is now the default, and a warm light palette is defined for the alternate mode.

Existing portfolio records and routes populate the sections: technical focus, selected work, experience and leadership, training and certificates, affiliations, achievements, contact, and the plain resume. No client logos, testimonials, or other reference demo material was added because no matching portfolio data was supplied. The reference’s process and about content are represented by the existing experience, education, and profile sections.

## Tokens

All site palette, typography, spacing, motion, border, and layout values are centralized in [`css/tokens.css`](css/tokens.css). Edit that file to adjust the design. The `--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`, and state tokens define both themes. The dark palette is the default; `:root[data-theme="light"]` switches `light-dark()` tokens to the warm light values.

Typography is self-hosted: Inter is the body/interface family and Fraunces is the italic display accent. Change `--font-body`, `--font-display`, or `--font-mono` to change those roles. Keep the font files and license notices under `assets/fonts/` when changing fonts. Both font faces use `font-display: swap`.

Spacing and typography use named scales such as `--space-1` through `--space-24`, `--text-*`, and `--line-*`. Layout, radii, borders, shadows, and layering use `--content-width`, `--radius-*`, `--border-*`, `--shadow-*`, and `--z-*`. Animation timing and easing use `--duration-*` and `--ease-*`; reveal observation uses `--reveal-threshold` and `--reveal-start-vh`. Sumward’s surrounding interface consumes the same palette, font, and motion roles, with its remaining pixel sizes held in the `--game-*` tokens. Media-query breakpoints are named alongside the rules; CSS currently requires literal values in `@media` conditions.

## Components and behavior

- **Header and navigation:** shared masthead, wordmark, page links, theme control, and a collapsible mobile menu. Links underline or change color on hover. Escape closes the mobile menu. The keyboard focus outline uses the red accent.
- **Hero:** bordered charcoal panel, editorial name treatment, introductory copy, action links, badges, and the supplied portrait with a caption. The portrait uses a restrained warm lift and pointer tilt on fine pointers; touch and reduced-motion settings disable the tilt.
- **Sections and cards:** numbered headings, fine divider rules, skill cards, project artwork, timelines, and two-column collections that stack on small screens. Card hover movement is enabled only for hover-capable fine pointers.
- **Controls and dialogs:** primary and outlined pill controls; native dialogs for Ask, typing, the maze, and the tour. Ask opens with Ctrl/Cmd+K, the typing test with Ctrl/Cmd+J or T, and the maze with G. Escape closes dialogs, focus returns to the trigger, and keyboard focus remains visible. Copy email retains its existing live status message.
- **Resume and game:** print-specific resume styles remain available. Sumward keeps its canvas world artwork and gameplay, while its surrounding interface uses the shared palette and self-hosted type.
- **Light theme:** the theme toggle persists the visitor’s selection. Both palettes were checked for text, control, and surface contrast. The dark hero and footer stay charcoal in either theme so the reference’s signature contrast remains.

## Motion specification

| Effect | Trigger | Timing and easing | Properties |
| --- | --- | --- | --- |
| Section reveal | Initial viewport or when a section reaches 25% visibility | 1000ms, `cubic-bezier(.5, 1, .89, 1)` | Opacity and vertical translation |
| Skill marquee | Page load; recalculated after fonts, resize, or motion preference changes | Linear, 55px/s | Horizontal translation |
| Mobile navigation | Menu button opens navigation | 400ms, `cubic-bezier(.22, 1, .36, 1)` | Opacity and vertical translation |
| Buttons and links | Hover, focus, or active state | 180–280ms, `cubic-bezier(.22, 1, .36, 1)` | Color, border, background, and small transform |
| Cards | Hover on fine pointers | 280ms, `cubic-bezier(.22, 1, .36, 1)` | Border, shadow, and small vertical translation |
| Dialog entrance | Native dialog opens | 180ms, `cubic-bezier(.22, 1, .36, 1)` | Opacity and vertical translation |
| Portrait tilt | Pointer movement over portrait on fine pointers | Pointer driven | X/Y rotation; no continuous loop |

`prefers-reduced-motion: reduce` removes nonessential CSS animation and transitions, suppresses the marquee and scroll reveals, and resets the portrait. Content remains visible. Native scrolling is used throughout; there is no smooth-scroll library or scroll hijacking.

## Deviations and reasons

1. The reference’s Satoshi, Gambetta, Chillax, and Geist faces are not bundled with license notices. Inter and the already-local Fraunces are used as self-hosted open-license alternatives.
2. The reference is dark-only, while this portfolio already has a theme toggle. The toggle is preserved and its alternate theme uses the same warm palette; dark remains the default.
3. The reference contains client logos, testimonials, and process/about content that do not map to supplied records. Those demo assets and claims were omitted; real experience, training, affiliations, and achievements fill the available sections.
4. The portfolio keeps its existing information architecture, URLs, and interactive features. The hero remains a split editorial layout at desktop rather than copying the reference’s centered service pitch, so the supplied photo and full student profile remain readable.
5. Sumward’s pixel-art scenes and game controls remain intact to preserve the game. Its page chrome, controls, typography, and tokenized sizes use the shared theme; the canvas artwork keeps its original world palette.
6. The existing portrait tilt remains because it is part of the portfolio’s interaction. Its angle and threshold are tokens, and it is disabled for touch and reduced-motion settings.
7. No page transition was added because the reference has none. The reference’s Framer badge, demo links, remote logos, remote font loading, and analytics/tracking code were not carried into the project.
