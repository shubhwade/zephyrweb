# Zephyr 2026

The website for ZEPHYR 2026, the annual techfest at Thakur College of Engineering & Technology (TCET), Mumbai, held from 29 September to 1 October 2026.

Visitors can browse the events, filter them by chapter, category and fee, see prizes and entry tiers, and go straight to the right ParkAdda booking page. Events marked as sold out stay listed, but can't be booked. The site also has pages about the festival, coordinator contacts and past sponsors.

It is a single-page app built with React, Vite and Tailwind CSS.

## Quick start

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```bash
git clone https://github.com/shubhwade/zephyrweb.git
cd zephyrweb
npm ci
npm run dev
```

Then open the address Vite prints, usually <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code with Oxlint |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

## Usage: changing the events

The content lives in `src/data/`, separate from the components:

| File | Contents |
| --- | --- |
| `eventsMaster.js` | Events, prices, prizes and sold out status |
| `parkadda.js` | The ParkAdda package each event books |
| `scheduleData.js` | Festival days and sessions |
| `committeeContacts.js` | The coordinator for each chapter |

For example, to close bookings for an event, set `isSoldOut` on its entry in `eventsMaster.js`:

```js
isSoldOut: true,
```

Its card and details then show "Sold Out" and drop the booking link. Run `npm test` after a change. The tests catch missing images, events without a booking package, and sessions that point to an event or day that doesn't exist.

## Deployment

`vercel.json` configures the site for [Vercel](https://vercel.com/). It sends every path to `index.html` so that links such as `/events` work when opened directly.

## License

The source code is released under the [MIT License](LICENSE).

The license does not cover the images and videos in `public/`, the photos loaded from Unsplash, or any names and logos of the festival, the college, its chapters, sponsors and games. Those belong to their respective owners.
