# SkyPulse — Live Weather Dashboard

A responsive real-time weather dashboard built with HTML5, CSS3, and vanilla JavaScript using the Fetch API and `async/await` to display current conditions and a 5-day forecast for any city worldwide.

## Features

- **Real-Time Weather & 5-Day Forecast:** Fetches live temperature, "feels like" temperature, humidity, wind speed, weather condition icons, and a 5-day high/low temperature breakdown.
- **Zero-Config API Integration:** Uses the Open-Meteo Geocoding and Forecast APIs—no API key registration or environment setup required.
- **Input Validation & Error States:** Validates city queries client-side before sending network requests and displays clear alert banners for invalid input, unmatched cities, or network failures.
- **Loading State Feedback:** Disables the search trigger with active loading text while asynchronous requests are in flight.
- **Responsive Dark UI:** Built with CSS Grid, Flexbox, and custom properties for clean readability across desktop and mobile screens.

## Tech Stack

- **HTML5** — Semantic dashboard layout and accessible alert states
- **CSS3** — CSS Grid, Flexbox, custom properties, and responsive breakpoints
- **JavaScript (ES6+)** — `fetch()`, `async/await`, `try/catch/finally` error handling, and dynamic DOM injection
- **APIs** — [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) & [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)

## Project Structure

```text
skypulse-weather-dashboard/
├── index.html   # Search bar, alert banner, and weather containers
├── style.css    # Dark-mode theme, forecast grid, and responsive layout
├── script.js    # Input validation, async API calls, and DOM rendering
└── README.md    # Project documentation