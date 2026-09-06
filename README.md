<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/89c5fdb8-f50c-4bf4-b6fc-54c93f512f32

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Content workflow

The feed imports links to real English-language articles from the configured source sites. Opening an article fetches its source page and translates its extracted text to Russian; the application does not generate replacement articles or invented expert commentary. Translated results are saved in `data/content-store.json` and survive restarts.

For production, set `API_ADMIN_TOKEN`. Mutating API requests must then include that value in the `x-api-key` header; put authentication in a server-side session or reverse proxy rather than exposing this value in browser code.
