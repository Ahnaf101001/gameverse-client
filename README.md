# GameVerse client

The GameVerse store, built with React, Vite, Tailwind CSS and Firebase Auth.

- Live site: https://gameverse10100.netlify.app
- Server: https://github.com/Ahnaf101001/gameverse-server

## Run it

```bash
npm install
cp .env.example .env   # then fill in the Firebase values
npm run dev
```

`npm run lint` checks the code. `npm run build` makes the production build in `dist`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/Pages` | One file per page |
| `src/components` | Shared parts: cards, forms, menu, route guards |
| `src/context` | Sign-in, catalog, and cart and wishlist state |
| `src/lib` | API client, prices and filters, error messages |
| `public/covers` | Local copies of the first game covers |
