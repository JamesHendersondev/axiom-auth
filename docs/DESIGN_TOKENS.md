# Axiom Design Tokens

This document defines the visual language of the Axiom Console. We use a **Utility-First, Variable-Backed** approach. Always prefer semantic classes over raw color weights.

## 1. Typography

- **Sans-serif**: `Geist Sans` (Variable Font) - Used for all UI elements and headings.
- **Monospace**: `Geist Mono` (Variable Font) - Used for code snippets, IDs, and technical metadata.

## 2. Foundation Colors

These tokens shift automatically based on the `.dark` class.

| Token                      | CSS Variable             | Usage                                                |
| :------------------------- | :----------------------- | :--------------------------------------------------- |
| `bg-background`            | `--background`           | Main page background.                                |
| `bg-background-secondary`  | `--background-secondary` | Sidebars, cards, and inset sections.                 |
| `bg-background-tertiary`   | `--background-tertiary`  | Hover states and subtle highlights.                  |
| `text-foreground`          | `--foreground`           | Primary body text and headings.                      |
| `text-foreground-muted`    | `--foreground-muted`     | Descriptions, labels, and secondary info.            |
| `text-foreground-disabled` | `--foreground-disabled`  | Placeholder text and disabled states.                |
| `border-border-subtle`     | `--border-subtle`        | Default card and section borders (8% white in dark). |
| `border-border-strong`     | `--border-strong`        | Input borders and high-contrast dividers.            |

## 3. Primary Palette (Axiom Purple)

Use these for brand identity, primary actions, and focus states.

- **Class Pattern**: `bg-primary-{weight}`, `text-primary-{weight}`, `border-primary-{weight}`
- **Weights**: `50, 100, 200, 300, 400, 500, 600, 700, 800, 900`
- **Default Action Color**: `primary-500`

## 4. Semantic Tokens

Use these to communicate status and intent.

| Intent      | Class        | Usage                                     |
| :---------- | :----------- | :---------------------------------------- |
| **Success** | `bg-success` | Positive outcomes, "SYS_OK" indicators.   |
| **Error**   | `bg-error`   | Destructive actions, validation failures. |
| **Warning** | `bg-warning` | Cautionary states, near-limit usage.      |
| **Info**    | `bg-info`    | Neutral system notifications.             |

## 5. Layout & Shapes

- **Default Radius**: `0.6rem`
- **Classes**: `rounded-lg` (0.6rem), `rounded-md` (0.4rem), `rounded-sm` (0.2rem).
