# Weight Tracker

A clean, single-user weight tracker built with Next.js and Vercel KV.

## Features

- 🚀 First-time setup screen — enter your name, initial weight, and goal
- ⚙️ Edit settings anytime via the settings button
- 📈 Line chart with goal reference line
- 💾 Persistent data via Vercel KV (Upstash Redis)
- 📱 Responsive dark UI

## Deploy to Vercel

1. Push this repo to GitHub
2. Import it at [vercel.com/new](https://vercel.com/new)
3. In your Vercel dashboard, go to **Storage → Create KV** and link it to the project
4. Deploy — the KV environment variables are added automatically
5. Open the app and complete the setup screen with your name, starting weight, and goal

## Local Development

```bash
npm install
# Copy .env.example to .env.local and fill in your KV credentials
cp .env.example .env.local
npm run dev
```
