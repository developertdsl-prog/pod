# Brandshipper – POD Studio

The web app from the Figma file **"POD Studio – Brandshipper style"**: create print-on-demand phone case products from your own or AI-generated designs and publish them to Shopify and eBay stores.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. Desktop only (1440 px design), as the Figma documentation says.

> **Status:** all screens and their states are built as a front end with **mock data**. There is no backend yet.
> Every place that needs a real API call is marked with `// TODO(api): …`. Search for `TODO(api)` to find them.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (the same check Vercel runs)
npm run lint
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), go to **Add New → Project**, import the repo and click **Deploy**. Vercel detects Next.js; no settings are needed.

Or deploy from this folder with the CLI: `npx vercel` (preview) and `npx vercel --prod`.

## Pages

| Route | Figma screen | Demo states |
| --- | --- | --- |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Login, Sign up and their states | Wrong password: any password shorter than 8 characters. Taken email: `alex@funnycases.com` |
| `/dashboard` | Dashboard | `?state=new-user` (sign-up lands here) |
| `/create` → `/create/products` → `/create/publish` | Create batch, steps 1 to 3 | `?mode=upload\|ai\|batches` |
| `/designs` | My designs | |
| `/batches`, `/batches/[id]` | Generated batches, Batch details | |
| `/orders`, `/orders/[id]` | Orders, Order details | |
| `/channels` | Channels | |
| `/payments` | Payments | |
| `/tokens` | Buy tokens | |
| `/settings` | Settings | |
| any unknown URL | Page not found | |

Every state can be reached by clicking through. States that mock data can't reach naturally also open directly with a URL:

| Page | URLs |
| --- | --- |
| Dashboard | `/dashboard?state=new-user` |
| Create batch, step 1 | `/create?state=uploading`, `/create?state=uploaded-with-errors`, `/create?state=batch-picked`, `/create?mode=ai&state=first-time`, `…&state=generated`, `…&state=copy-from-a-link`, `…&state=generating`, `…&state=not-enough-tokens`, `…&state=generation-failed` |
| Create batch, steps 2 and 3 | `/create/products?state=no-phone-model`, `/create/publish?state=default-description`, `…?state=no-store`, `…?state=publishing`, `…?state=done` |
| My designs | `/designs?state=empty`, `/designs?q=unicorn` (nothing found) |
| Generated batches | `/batches?state=empty`, `/batches?fix=funny-dogs`, `/batches/funny-dogs?fix=title`, `/batches/funny-dogs?fix=all` |
| Orders, Payments | `/orders?state=empty`, `/payments?state=empty` |
| Buy tokens | `/tokens?state=success`, `/tokens?state=failed` |
| Channels | `/channels?state=no-stores`, `…?state=connect-shopify`, `…?state=disconnect` |
| Settings | `/settings?state=change-password` |

## Project structure

```
src/
  app/
    (auth)/            Login, sign up, password screens (photo background, parallax hand)
    (app)/             Everything behind login: header, left menu, footer from layout.tsx
      dashboard/ create/ designs/ batches/ orders/ channels/ payments/ tokens/ settings/
    globals.css        Design tokens from Figma (colours, text styles, radius, shadows)
    not-found.tsx      Page not found
  components/
    icons.tsx          All Figma icons as React components (exported from the .fig file)
    layout/            Header (notifications, account menu), Sidebar, Footer, PageHeader
    ui/                Button, Input, Chip, Checkbox, Label, StatusBadge, Modal, Toast, cards, Stepper
  lib/
    data.ts            Shared mock data (user, stores, orders, batches, notifications)
    mock/              Page-specific mock data
public/
  brand/               Brandshipper logos (SVG)
  images/              Login background, parallax hand, footer pattern
```

## Design system

The tokens match the Figma variables and styles exactly, and Tailwind's default palette is switched off, so only brand colours can be used:

- **Colours:** `teal-50/500/600/700`, `coral-50/100/500/600/700`, `navy-900`, `grey-100/200/400/600`, `green-50/500/700`, `red-50/500`, `blue-700`, `shopify-50/700`
- **Text styles:** `type-banner`, `type-page`, `type-popup`, `type-section`, `type-card`, `type-item`, `type-number-big`, `type-15`, `type-15-bold`, `type-14-semibold`, `type-13`, `type-button`, … (see `globals.css`)
- **Radius:** `rounded-field` (6), `rounded-card` (8), `rounded-popup` (12), `rounded-full` (buttons, chips, labels)
- **Shadows:** `shadow-button`, `shadow-selected`, `shadow-popup`, `shadow-login`, `shadow-dropdown`, `shadow-toast`
- **Font:** Nunito Sans via `next/font`

Behaviour rules from the Figma documentation, such as toasts for 3 seconds at the top right, pop-ups that close with Esc, errors under the field that keep the typed text, and a 2 px teal focus outline for keyboard users, are built into the shared components.

## Open questions from the designer

The Figma file has notes for the client that are still open:
- **"Powered by Claude"** on the AI generator: Claude writes text but doesn't draw pictures. Name the image service that makes the designs.
- **Reports** in the footer: there is no Reports page yet, so the link is shown as "coming soon".
