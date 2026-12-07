# Celebration Studio — Business DNA & UI/UX Pro Max Master System

## 1. Brand DNA (Extracted from Shipped Brand Crest `logo-square.png` & `logo-wordmark.png`)
- **Brand Essence:** Warm luxury heirloom keepsakes meet modern interactive Gen-Z digital gifting.
- **Voice & Tone:** Intimate, minimal, tactile, calm, honest pricing without SaaS hype.
- **Core Visual Motif:** Silk Ivory paper canvas (`#F6F2EA`), Obsidian Espresso ink (`#1C1917`), Heirloom Rose Garnet (`#9B2242` derived from logo crest rose `#D3A3A9`), and Botanical Sage (`#B4B6A3` / `#2A4D38` derived from logo crest sage dot).
- **UI Pattern & Surface Treatment (`ui-ux-pro-max`):** *Feature-Rich Showcase + Liquid Glass Header* (`backdrop-filter: blur(16px)`), linen ivory cards (`#FCFBF8`), and WebGL shader grounds tuned to warm sand, rosewood, and sage.

## 2. Color Tokens
| Token | Hex | Role | Contrast Notes |
|---|---|---|---|
| `--bg` | `#F4EFE6` | Silk Ivory page canvas | Derived directly from logo background `#F6F2EA` |
| `--surface` | `#EAE3D5` | Toasted alabaster secondary surface | Soft tonal separation between sections |
| `--card` | `#FCFBF8` | Crisp Linen Ivory card surface | Subtle `1px solid rgba(28, 25, 23, 0.09)` border |
| `--ink` | `#1C1917` | Obsidian Espresso primary ink | >14:1 AAA contrast on canvas and cards |
| `--muted` | `#57524C` | Warm walnut caption/label text | >6.3:1 AA/AAA accessible contrast |
| `--action` | `#9B2242` | Heirloom Rose Garnet primary CTA | Derived from logo rose pigment; >6.9:1 with `#FFFFFF` |
| `--action-hover` | `#7E1934` | Hover/pressed primary CTA | Smooth 160ms transition |
| `--sage-tint` | `#E3EAD2` | Botanical sage badge background | Derived from logo sage dot `#B4B6A3` |
| `--sage-ink` | `#244732` | Forest text inside sage badges | >7.5:1 on `--sage-tint` |
| `--gold` | `#A16207` | Heirloom amber highlight | Used for secondary accents & dark console highlights |

## 3. Typography Pairing (`ui-ux-pro-max`)
- **Display & Section Headings (`--font-display`):** `Cormorant Garamond` (`500`, `600`) — sculptural luxury editorial contrast paired with crisp geometric UI controls.
- **UI & Body Copy (`--font-text`):** `Host Grotesk` (`400`, `500`, `600`) — clean readability at 16px+ (`line-height: 1.5`).
- **Prices, Stats & Badges (`--font-mono`):** `JetBrains Mono` (`400`, `500`) with `tabular-nums`.

## 4. UI/UX Pro Max Standards Enforced
- **Accessibility:** `2px solid #9B2242` `:focus-visible` outline, explicit button/link labels, single `<h1>` per page, semantic landmarks.
- **Touch & Spacing:** `>= 40–44px` control height, `>= 8px` gap between adjacent buttons, uniform 3-column aligned card button bars, matching pricing card baselines.
- **Motion:** Subtle lift (`-2px` on cards) + kit `prefers-reduced-motion` safety.
