# Haven 🌙

One calm home screen for all your apps: a card for each app with its character, joined to the middle by soft lines. Tap a card to open the app.

## Run it

```bash
npm install
npm run dev
```

No Supabase and no `.env` needed. It's just a doorway to your other apps.

## Your app links

They're already in `src/apps.js`. If an app's link changes, paste the new one into its `url`.

## Add, remove or change an app

Everything lives in `src/apps.js`:

- **Add an app:** copy one block in `src/apps.js`, change the name, blurb, link, tint colour and character. Put its character (a see-through PNG) in `public/characters/`.
- **Remove an app:** delete its block.
- **Redesign an app:** nothing to change here. Haven only opens the link.

## Deploy

Push to GitHub and import the repo in Vercel. No environment variables needed. Then open the link on Nova and tap Install.
