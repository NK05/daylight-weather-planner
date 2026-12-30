# Daylight

[Open Daylight](https://daylight.techdemo.co.zw) · The free Render service may take about a minute to wake after inactivity.

Knowing it might rain tomorrow helps. If you need two hours to work outside, the next question is when to start.

Daylight compares hourly forecasts between sunrise and sunset. Choose a city and a day, set aside one to six hours, then decide how much wind or precipitation you can work with. On a phone, use the days above the duration buttons to compare plans without scrolling back and forth.

![Daylight showing current conditions, outdoor planner and the hourly forecast for Harare](docs/dashboard.png)

[Today's forecast](docs/today.png) · [Explore the planner](docs/planner.png) · [See the phone layout](docs/mobile.png)

## How the planner decides

Suppose the forecast gives 09:00–11:00 hourly precipitation chances of 10% and 40%. The next two hours have 25% and 25%. Daylight picks 11:00–13:00 because its highest hourly chance is lower. Neither pair tells us the probability of rain over the entire two hours.

1. Start with future whole hours in the city's local time. If sunset is at 18:33, a two-hour activity can start at 16:00 at the latest.
2. Exclude blocks with missing probabilities, clock changes, forecast thunderstorms or hours outside your limits.
3. Rank by the highest hourly precipitation chance, then by peak forecast wind. If both tie, take the earlier start.

The highlighted columns show the chosen hours. Switch between precipitation, temperature and wind to see the trade-offs. By default, alternatives can overlap. Choose **Show non-overlapping times only** to keep the best window and skip any later choices that overlap an already selected period. This gives you different times to consider, though it may yield fewer than three options.

Wind and temperature bars share a scale for each metric across the forecast week. Temperature bars show relative changes. Read the numbers for the displayed values. Wind uses forecast speeds at the hour, so gusts can be stronger. Check local warnings before heading out.

## Under the hood

```text
City search → Next.js API → Open-Meteo geocoding and forecast
                                ↓
React dashboard ← ranked windows ← local dates and hourly intervals
```

The server converts timestamps using the city's time zone. Open-Meteo reports precipitation probability for the preceding hour, so the value at 11:00 belongs to the 10:00–11:00 column. The last interval is left blank when its end is unavailable.

The browser remembers the location locally. It checks for updates every ten minutes while visible and when you return. If current conditions are over 45 minutes old or the forecast belongs to a previous day, planning pauses until fresh data arrives.

## What to keep in mind

On Render, the server resolves the city and the browser requests the forecast directly from Open-Meteo. This sends the selected city's coordinates and your IP address to Open-Meteo. Forecasts are cached for up to five minutes in the current tab. On other hosts, the server requests the forecast first and the browser can retry directly. Both paths use the same validation and hourly alignment.

- The planner compares the highest hourly chance in each window. It cannot predict whether your whole activity will stay dry.
- Wind limits use the original forecast speed. The screen rounds speeds to one decimal place, including conversions to mph.
- The planner does not account for gusts, heat exposure or local warnings. Missing sunrise or sunset times can leave a day without a recommendation.
- The server reuses a successful forecast for up to five minutes within one running instance. It checks the local date and forecast age first. Simultaneous requests for the same place share a download. Refresh skips the stored forecast.
- A first visit still depends on Open-Meteo. If an update fails, the previous forecast stays visible with a warning. A server restart clears the in-memory cache.

## Run locally

Use Node.js 24 and npm. Forecasts need internet access. No API key is required for this setup.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, stop the development server and run the following.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

In a second terminal, run `npm run test:browser` with Chrome installed. The browser suite uses fixed forecasts and a controlled clock. Run `node tests/live.mjs` separately to compare the Harare forecast with Open-Meteo. Run `node tests/search.cjs` to check live city selection and persistence. Set `BASE_URL` to test a different local port.

## Deployment and data

Use a Next.js server with Node.js 24. The included Vercel configuration uses the Next.js preset. Static hosting alone cannot run the weather API.

Forecasts from [Open-Meteo](https://open-meteo.com/en/docs) and place names from [GeoNames](https://www.geonames.org/) via [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api). See [attribution and usage terms](https://open-meteo.com/en/terms).
