# Design system

The idea: Kufic script takes its name from Kufa, next door to Najaf, and square Kufic is drawn on a grid.
The name سجاد is the one bold element. Everything else stays quiet.

## Tokens (`app/globals.css`)

| Token | Value | Use |
|---|---|---|
| `lapis` | `#17286f` | Hero, contact, headings, primary button |
| `lapis-deep` | `#101d55` | Text on gold, primary hover |
| `lapis-mist` | `#c3cbec` | Secondary text on lapis |
| `gold` | `#e0b660` | The name, one main action, active state. Never text on `quartz` |
| `quartz` | `#eef1f6` | Page background, text on lapis |
| `line` | `#cdd4e3` | Dividers, idle route |
| `ink` / `slate` | `#131a3a` / `#525b7c` | Body / secondary text |

- **Type:** Readex Pro for Arabic and Latin. Sizes: `hero`, `title`, `lead`, then Tailwind's `lg` and `base`.
- **Shape:** square. Only buttons have a small radius. No shadows, no gradients.
- **Motion:** the name is written once on load. Anything else moves only after a click. `prefers-reduced-motion` turns it off.

## Components

| Component | Notes |
|---|---|
| `Button` | `default` on quartz, `gold` and `outline` on lapis. One `gold` per view. `asChild` for links |
| `KuficName` | 17 x 9 grid, one unit of stroke and one of gap. Decorative (`aria-hidden`); the name is also in the `h1` |
| `RequestRoute` | Ordered list. States: idle, travelling, delivered, announced through `role="status"` |
| `CopyEmail` | Confirms for 2.5 s |

## Rules

- Use logical utilities (`ps-`, `start-`), so RTL and LTR share one markup. The lettering is the exception: it is always right to left.
- Wrap Latin names inside Arabic text in `<bdi dir="ltr">`.
- Put focusable elements on lapis inside `.on-lapis`, which makes the focus ring gold.
