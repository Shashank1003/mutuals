# followers_fe

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Before committing, run `npm run check`. To fix what can be fixed automatically,
run `npm run lint:fix`, then `npm run format`.

## Project structure

```text
app/                  Routes only, with one folder per page
  icon.svg            The browser tab icon. favicon.ico and apple-icon.png are
                      made from it
  layout.tsx          Shared by every page, including the top bar
  not-found.tsx       Shown when a page doesn't exist
  (home)/page.tsx     The home page, served at /
  add-export/page.tsx Adds an export to the history, served at /add-export
  add-part/page.tsx   Adds another .zip from a split export, served at /add-part
  categories/
    layout.tsx        Shares the lists between the pages below
    page.tsx          Your connections, served at /categories
    [list]/page.tsx   One list, such as /categories/fans
  guide/page.tsx      How to export from Instagram, served at /guide
features/             One folder per feature
  categories/         The followers and following files, and the people in them
  guide/              How to export data from Instagram
  upload/
    components/       The feature's UI
    hooks/            State and behavior
    utils/            Helper functions
components/           UI and state shared by several pages or features
lib/                  General helpers and browser storage for the whole app
  people/             Reads the people in Instagram's files
public/               Static files, such as the logo (mutuals-logo.svg). The top bar
                      uses components/logo.tsx, which has the theme's colors
  backgrounds/        Images for the themes' backgrounds
styles/               Global styles and design tokens
```

| To add               | Put it in                        |
| -------------------- | -------------------------------- |
| A page at `/reports` | `app/reports/page.tsx`           |
| UI for one feature   | `features/<feature>/components/` |
| A hook or helper     | The feature's `hooks/`, `utils/` |
| UI shared by several | `components/`                    |
| A general helper     | `lib/`                           |
| A list's name        | `lib/misc.ts`                    |

- Keep pages small: they arrange features, and features do the work.
- Only create the folders you need, and name files in `kebab-case`.
- Folders in parentheses, such as `(home)`, aren't part of the URL. Use them to
  group related pages, such as `app/(account)/settings/page.tsx` for `/settings`.
- Imports only go one way: `app` → `features` → `components` → `lib`. Features
  can't import each other, so move anything they share to `components/` or
  `lib/`.
- ESLint enforces the import rules and rejects code files in `app/` that aren't
  Next.js route files.

## Future plans

Ideas that haven't been built yet are in [FUTURE_PLANS.md](FUTURE_PLANS.md).

## Styling

The app uses Tailwind CSS v4, which is configured in CSS, so there is no
`tailwind.config` file. The Tailwind loader is set up in `next.config.ts`.

| File                     | Purpose                                        |
| ------------------------ | ---------------------------------------------- |
| `styles/globals.css`     | Entry point. Imports and scan exclusions.      |
| `styles/theme.css`       | Design tokens: each theme's colors, and fonts. |
| `styles/backgrounds.css` | Each theme's background.                       |
| `styles/base.css`        | Default styles for plain HTML elements.        |
| `lib/themes.ts`          | The list of themes, and the saved choice.      |
| `lib/cn.ts`              | Combines class names and resolves conflicts.   |

- Use color tokens such as `bg-primary` and `text-muted-foreground`. ESLint
  rejects palette colors such as `bg-indigo-600`. There are several
  themes, so don't use `dark:` variants.
- To add or change a color, edit every theme in `styles/theme.css`.
- To add a theme, add its colors to `styles/theme.css`, its background to
  `styles/backgrounds.css`, and its name to `lib/themes.ts`. Text must be easy to
  read on the background and on cards, with a contrast of at least 4.5:1.
- Use `bg-pop` with `text-pop-foreground` for main buttons. Don't use `text-pop`,
  because it's too light to read in some themes.
- Use `cn()` for conditional classes and for components that accept a
  `className`: `cn("p-4", isActive && "bg-muted", className)`.
- Write full class names. Tailwind can't detect names built from pieces, such as
  `` `bg-${color}` ``.

Use the same sizes and spacing on every page, so it's clear what belongs to
what. Headings are in `components/headings.tsx`:

| Level                  | Text                   | Space below             |
| ---------------------- | ---------------------- | ----------------------- |
| Page heading           | `PageHeader`           | Included                |
| Section heading        | `SectionHeading`       | `mb-4`                  |
| Section                |                        | `mt-10 sm:mt-12` (next) |
| Item, such as a person | `text-base sm:text-lg` | `space-y-3` (list)      |

Use `rounded-3xl` for large panels, `rounded-2xl` for the items in a list and
full-width buttons, and `rounded-full` for other buttons. Buttons are at least
44px tall (`min-h-11`).
