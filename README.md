# Weather App

A premium responsive weather dashboard built with Next.js, TypeScript, Tailwind CSS, and the Open-Meteo API. The application allows users to search for any city and view current weather conditions through a polished, mobile-friendly interface with dynamic day/night theming and condition-aware weather icons.

---

## Features

- Search weather by city name
- Default weather view for Harare on first load
- Dynamic day/night and weather-aware visual themes
- Sunrise/sunset-aware weather icons
- Current temperature, condition, humidity, wind speed, cloud cover, city, and country display
- Internal Next.js API route for server-side weather fetching
- Loading, validation, city-not-found, and network error states
- Responsive premium dashboard UI for mobile and desktop
- Typed API responses and normalized weather models
- Accessibility-focused form and loading behavior

---

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- Weather Icons
- Vercel-ready project structure

---

## API Used

This project uses Open-Meteo, which does not require an API key.

### Geocoding API

```txt
https://geocoding-api.open-meteo.com/v1/search
```

### Forecast API

```txt
https://api.open-meteo.com/v1/forecast
```

The browser communicates only with the internal Next.js route:

```txt
/api/weather?city=Harare
```

The route handler fetches Open-Meteo data server-side, validates the response, normalizes the weather data, and returns a clean response to the frontend.

---

## Setup

Install dependencies:

```bash
npm install
```

---

## Run Locally

Start the development server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

---

## Build

Run a production build:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

---

## Deploy to Vercel

1. Push the project to a GitHub repository
2. Import the repository into Vercel
3. Keep the default Next.js build settings
4. Deploy

No environment variables are required because Open-Meteo does not require an API key.

---

## Architecture Overview

The application uses a clean separation between UI and API logic.

### Frontend

- Built with Next.js App Router
- Responsive dashboard UI using Tailwind CSS
- Reusable components for search, weather display, loading states, and errors

### Backend Route

- Internal API route at `/api/weather`
- Handles Open-Meteo requests server-side
- Performs response validation and normalization
- Prevents direct browser communication with external APIs

### Weather Logic

- Weather condition mapping utilities
- Sunrise/sunset-aware day and night icon selection
- Dynamic visual themes based on weather conditions

---

## Optimization Highlights

The application includes a final optimization pass focused on:

- Improved error handling and validation
- Open-Meteo request timeout protection
- Safer API response parsing
- Input normalization and validation
- Accessibility improvements
- Responsive layout refinements
- UI consistency and visual polish
- Cleaner TypeScript utilities and reusable helpers

---

## Error Handling

The application handles multiple edge cases including:

- Empty or whitespace-only searches
- Overly long city inputs
- City not found responses
- Failed API requests
- Malformed API responses
- Loading state duplication prevention
- Friendly user-facing error messages

---

## Trade-offs

- The application uses the first Open-Meteo geocoding result for simplicity, which may be less precise for cities with shared names.
- Weather data is fetched fresh on each request to prioritize current conditions over caching efficiency.
- The project focuses on current weather conditions only to keep the experience lightweight and focused.
- Weather Icons were chosen for improved condition-specific visuals without introducing heavy UI dependencies.

---

## Future Improvements

- Add a location disambiguation list when multiple cities match a search
- Add recent searches or favorites
- Support unit switching between Celsius/Fahrenheit and km/h/mph
- Add multi-day and hourly forecasts
- Add geolocation support for automatic local weather
- Introduce caching for repeated requests
- Add weather animations and richer visual transitions

---

## Validation

The project was validated with:

```bash
npm run lint
npm run build
```

Additional manual testing included:

- Default Harare weather load
- Valid city searches
- Invalid city handling
- Empty search handling
- Mobile responsiveness
- Loading and error states
- Dynamic weather icon rendering

---