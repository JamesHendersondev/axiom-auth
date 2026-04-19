# Axiom Console: UI Engineering Guide

## 🏛️ The Philosophy: "Fabrication Workshop"

Unlike traditional UI libraries (MUI, Bootstrap) that act as "Black Box" dependencies, the Axiom Console utilizes the **Copy-Paste Ownership** model via **Shadcn/UI**.

We do not "import" components from a library; we "fabricate" them in our local workshop (`src/components/ui`). This ensures:

- **Absolute Customizability:** We modify the raw source code to meet Axiom's specific needs.
- **Zero Bundle Bloat:** We only ship the code for components actively used in the Console.
- **Accessibility by Default:** Every component is built on Radix UI primitives, ensuring WCAG compliance and keyboard navigation.

---

## 🎨 Design Tokens & The Axiom Brand

The visual identity of the Console is governed by the **Axiom Design System**.

### 1. The Source of Truth

For the full specification of Axiom's color ramps (Axiom Purple), typography scales, and semantic meanings, refer to the global blueprint:
👉 **[Axiom Design Tokens](../../../docs/DESIGN_TOKENS.md)**

### 2. Implementation in Console

In this application, tokens are implemented as HSL CSS variables in `src/app/globals.css`.

- **Tailwind v4 Integration:** All variables are automatically mapped to Tailwind classes (e.g., `bg-primary`, `border-border-subtle`).
- **The Axiom Glow:** Primary actions utilize a signature glow effect: `hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.6)]`.

---

## 🛠️ Workshop Procedures (CLI Usage)

Because we are operating within a strict Turborepo environment, you must execute the Shadcn CLI from the **monorepo root** while targeting the Console workspace.

### Adding a New Component

Use the following command template:

```bash
pnpm dlx shadcn@latest add [component-name] --cwd apps/axiom-console
```

_Example: To add the Switch component:_
`pnpm dlx shadcn@latest add switch --cwd apps/axiom-console`

---

## 🛠️ Engineering Standards

### 1. The `cn` Utility

Never use string interpolation for conditional classes. Always use the `cn` helper from `@/lib/utils` to merge Tailwind classes safely and resolve conflicts.

```tsx
import { cn } from '@/lib/utils';

// Good: Correctly merges base and conditional styles
<div className={cn('px-4 py-2', isActive && 'bg-primary text-white')} />;
```

### 2. Ref Forwarding

All interactive components must use `React.forwardRef`. This is required for compatibility with animation libraries (Framer Motion) and high-level layout primitives.

### 3. Semantic Variants

When creating or modifying components, utilize the `brand` variant for interactive cards or navigation elements to match the Axiom landing page aesthetic.

---

## 🧪 Quality Gate (Testing)

We maintain a **100% Coverage Mandate** for UI components. Every file in `src/components/ui` must have a corresponding `.test.tsx` file in the same directory.

- **Test Runner:** Vitest
- **Environment:** JSDOM
- **Command:** `pnpm --filter @axiom/console test`

### Test Requirements:

1. **Visual Integrity:** Verify that variants (default, destructive, brand) apply the correct CSS classes.
2. **Interactive Logic:** Verify that `onClick`, `onValueChange`, and `disabled` states function correctly.
3. **Accessibility:** Use `screen.getByRole` to ensure components are discoverable by assistive technologies.
