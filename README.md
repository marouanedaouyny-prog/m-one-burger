# M-One Burgers

M-One Burgers — smash burgers, online ordering, and an interactive restaurant location map (Morocco). Multilingual menu (FR / AR / EN), prices in DH, cart checkout with WhatsApp, and a Gemini-powered AI concierge chat.

Built as a single-page React app on Vite, generated from the Google AI Studio repository template.

## Tech stack

| Layer | Tech |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS 4 |
| Animations | motion (Framer Motion) |
| Icons | lucide-react |
| Server | Express + dotenv |
| AI | @google/genai (Gemini API) |
| Maps | Google Maps Platform (Places Autocomplete, Maps JS) |

## Prerequisites

- Node.js 18+ and npm
- A Google Gemini API key (for the AI chat concierge)
- A Google Maps API key (for the location map + Places Autocomplete)

## Install

```bash
npm install
```

## Environment

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

`.env.example`:

```
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

- `GEMINI_API_KEY` — required for Gemini AI chat responses.
- `APP_URL` — the public URL where the app is hosted (used for self-referential links).

> `.env` is gitignored. Only `.env.example` is committed.

## Run

```bash
# dev server (http://localhost:3000)
npm run dev

# production build
npm run build

# preview production build locally
npm run preview

# type check
npm run lint
```

## Project structure

```
m-one-burger/
├── index.html            # Entry HTML with embedded CSS + fonts
├── metadata.json         # AI Studio app metadata (name, description, capabilities)
├── package.json          # Scripts + dependencies
├── tsconfig.json         # TypeScript config
├── vite.config.ts        # Vite config (React + Tailwind + asset copy plugin)
├── .env.example          # Environment variable template
├── .gitignore
├── public/
│   └── fonts/            # Castoro, Jost, Cairo webfonts (woff2)
└── src/
    ├── App.tsx           # Root component
    ├── main.tsx          # React DOM entry
    ├── index.css         # Base CSS
    ├── i18n.ts           # FR / AR / EN translations
    ├── menuData.ts       # Menu items, locations, checkout schema
    ├── mapLocation.ts    # Google Maps integration
    ├── storefront.ts     # UI rendering (menu grid, cart, checkout, chat)
    ├── storyMath.ts      # Scroll-story layout math
    ├── assets/images/    # Optimized WebP product images (16 items)
    └── *.test.ts         # Tests
```

## Images

All 16 product images were converted from JPEG to WebP (quality 82), reducing total image weight from **~9.5 MB to ~1.2 MB (−87 %)** for fast page loads. Every `` uses `loading="lazy"` so off-screen images don't block the initial paint.

Images live in `src/assets/images/` and are copied into `dist/src/assets/` on build via a Vite plugin (`copy-unbundled-src-assets`), so root-relative URLs like `/src/assets/images/...` keep resolving in production.

## Fonts

Three self-hosted webfonts in `public/fonts/`:
- **Castoro** — display headings (serif)
- **Jost** — UI / buttons (sans)
- **Cairo** — Arabic UI (sans, used in RTL mode)

Declared via `@font-face` in `index.html` and loaded with `font-display: block`.

## Demo

- Live site (Netlify): https://m-one-burger.netlify.app/
- Video demo: `linkedin/projects/burger mone/post.mp4` (screen recording of the site in action)

## Deploy to Netlify

1. Push this repo to GitHub.
2. Connect the repo in Netlify (Add new site → Import an existing project).
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables in Site settings → Environment variables:
   - `GEMINI_API_KEY`
   - `APP_URL` (your Netlify URL, e.g. `https://m-one-burger.netlify.app`)
6. Deploy.

The build output goes to `dist/` and is ready for static hosting.

## License

Apache-2.0 (see `App.tsx` header).
