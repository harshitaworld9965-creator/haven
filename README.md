# Haven 🎬

One cinematic home screen for all your apps. Drag or swipe the cards, flick to spin, and tap the one in the centre to open it.

## Run it

```bash
npm install
npm run dev
```

No Supabase and no `.env` needed. It's just a doorway to your other apps.

## Add your app links

Open `src/apps.js` and paste each app's Vercel link into its `url: ''`, for example:

```js
url: 'https://nest-harshita.vercel.app',
```

Until a link is added, tapping that app shows a small reminder instead of opening.

## Add, remove or change an app

Everything lives in `src/apps.js`:

- **Add an app:** copy one block, change the name, blurb, link and image. Put its photo (wide, like the others) in `public/scenes/`.
- **Remove an app:** delete its block.
- **Redesign an app:** nothing to change here. Haven only opens the link.

## Controls

- Drag or swipe left and right (a quick flick travels further)
- Arrow keys or the mouse wheel / trackpad
- Tap a side card to bring it to the centre, tap the centre card (or "Open") to open it

## Deploy

Push to GitHub and import the repo in Vercel. No environment variables needed. Then open the link on Nova and tap Install.
