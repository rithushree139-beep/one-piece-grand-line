# One Piece · Voyage the Grand Line

An unofficial, spoiler-filled guide built with Vite, Three.js and plain JavaScript. The content and artwork are local. The extended directory also links to MyAnimeList.

## Run it

Use Node.js 22.12+ or Node.js 24 with npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Build with `npm run build`. The `dist/` folder can be served at the root of a static host. Run `npm run preview` to check it locally.

## Explore

- Swipe the opening scenes or use the left and right arrow keys. Use the audio control to enable synthesized surf and chimes.
- Press `/` to search all sections. Press Escape to close a dialog or skip the intro.
- Spin the helm to meet a random character in the active group. Browse 38 featured biographies, 74 additional profiles and an extended index of 1,483 entries.
- Use the compass to return to the route, drag the chart or select one of 29 stops. **Sail the route** advances every five seconds. The map is illustrative and uses approximate positions.
- Explore 11 sagas and open their destinations. Rotate the ship and 3D fruit studies by dragging or using the left and right arrow keys. Double-click or press Home to reset the viewing angle.
- Find 15 pirate crews by name, ship or member. Open a roster to see roles, including selected former members and allies. Each entry links to a profile.
- Search 50 Devil Fruits by name, technique or user. Each page links to its users, a story location and a rotatable 3D study. The models and 27 thumbnails rendered from them are artistic interpretations. The other 23 thumbnails come from API One Piece.

## Architecture

`src/voyage.js` coordinates the shared WebGL scene and scroll positions. `src/models.js` builds the compass, wheel, schooner and fruit geometry. `src/world.js` projects points and islands using Three.js vectors and a 2D canvas. This lets the map work independently of WebGL. The profile directory, map controls and story guide also work without GPU acceleration. Reduced motion skips the opening sequence and idle rotations. The replay control opts into a single intro.

`src/data.js` contains the guide, historical bounty figures and cross-links. Crew rosters live in `src/crews.js`. Power notes and fruit holder IDs live in `src/fruits.js`. Regenerate the 27 study thumbnails with `node scripts/render-fruits.mjs` using Chromium. `public/index-data.json` is a static character directory. Episode groups may include anime-only stories.

## Checks

```sh
npm test
npm run build
npm run test:ui
```

The UI suite starts a temporary preview on loopback port 4188. It uses system Chromium at `/usr/bin/chromium`, a browser supplied via `CHROME_PATH`, or the Playwright Chromium install. If necessary, install the matching browser using `npx playwright install chromium`.

## Credits

One Piece was created by Eiichiro Oda. This fan project is unaffiliated with the rights holders. One Piece, its characters and the logo belong to their respective owners. The character illustrations stay static. The motion and models use original procedural geometry.

- [MyAnimeList](https://myanimelist.net/anime/21/One_Piece/characters) for portraits and the wider cast index
- [API One Piece](https://api-onepiece.com/) for fruit illustrations and reference data
- [Alpha Coders](https://wall.alphacoders.com/big.php?i=1401182) for the opening vista and ship illustrations
- [Wikipedia](https://en.wikipedia.org/wiki/One_Piece_(1999_TV_series)) for the anime logo
- Edo SZ by Vic Fieger and Manrope via Fontsource
- Three.js and Lucide for rendering and icons

See [illustration sources](public/art/credits.json) for individual URLs. Source links do not convey redistribution rights. Review permissions or replace third-party art before public or commercial distribution.
