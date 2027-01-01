# KPIA Design System and UX Standards

## Brand tokens
- Emerald `#0D6049`
- Gold `#B0891B`
- Ivory `#F8F6F0`
- Charcoal `#25332D`
- White surfaces.

Use existing `globals.css` tokens as the source of truth. Do not scatter arbitrary hex values across components.

## Typography
- Plus Jakarta Sans: English interface.
- Noto Sans Arabic: Arabic UI.
- Noto Naskh Arabic: Quranic/extended Arabic reading content where appropriate.

## Component system
Use the existing shadcn/ui installation configured for Base UI. Verify `components.json` and installed packages before generating components. Reuse components and variants consistently.

## UX standards
- Mobile-first responsive layouts.
- Clear visual hierarchy and restrained gold accents.
- Accessible form labels and errors.
- Loading, empty, error, success and disabled states.
- Keyboard focus and navigation.
- Adequate colour contrast.
- Arabic RTL layout when Arabic content is displayed.
- Avoid unnecessary animation.
- Dashboard tables need mobile-friendly alternatives or responsive overflow patterns.
- Destructive actions require clear confirmation and permission checks.

## Screenshot workflow
Owner-provided screenshots take precedence as visual references. If none are supplied, research current design/accessibility patterns, propose layout, then implement. Capture real desktop/tablet/mobile screenshots and inspect them before reporting completion.
