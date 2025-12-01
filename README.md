# NameHat

A minimal gift exchange name-drawing app that randomly assigns givers to recipients while respecting exclusions and avoiding repeat assignments year-over-year.

**[Live Demo](https://namehat.app)**

## Features

- **Participant Management** - Add and remove participants with automatic localStorage persistence
- **Exclusion Rules** - Define pairs who should never draw each other (e.g., spouses)
- **Smart Drawing Algorithm** - Respects all constraints and avoids repeat pairings from recent years
- **Sequential Reveal** - Pass-the-phone friendly card-flip animation with confetti celebration
- **Drawing History** - View past drawings and manually enter historical data
- **Dark Mode** - Toggle between light and dark themes
- **Export/Import** - Backup and restore all your data as JSON
- **Privacy First** - All data stored locally in your browser, never sent to a server

## Tech Stack

- [React 19](https://react.dev/) + [Vite 6](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [Framer Motion](https://motion.dev/) + [canvas-confetti](https://github.com/catdad/canvas-confetti)
- [PostHog](https://posthog.com/) analytics

## Getting Started

```bash
# Clone the repository
git clone https://github.com/ashmortar/namehat.git
cd namehat

# Install dependencies
npm install

# (Optional) Create .env for PostHog analytics
echo "VITE_PUBLIC_POSTHOG_KEY=your_key_here" > .env
echo "VITE_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com" >> .env

# Start development server
npm run dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting |

## Deployment

The app is deployed to [Cloudflare Pages](https://pages.cloudflare.com/) with automatic deploys on push to `main`.

**Environment Variables (optional):**
- `VITE_PUBLIC_POSTHOG_KEY` - PostHog project API key
- `VITE_PUBLIC_POSTHOG_HOST` - PostHog API host

## License

[AGPL-3.0](LICENSE)
