const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const statusBanner = document.getElementById('status-banner');
const currentWeatherEl = document.getElementById('current-weather');
const forecastGridEl = document.getElementById('forecast-grid');

// Map WMO Weather Interpretation Codes to Icons & Descriptions
function getWeatherMeta(code) {
  const weatherMap = {
    0: { icon: '☀️', label: 'Clear Sky' },
    1: { icon: '🌤️', label: 'Mainly Clear' },
    2: { icon: '⛅', label: 'Partly Cloudy' },
    3: { icon: '☁️', label: 'Overcast' },
    45: { icon: '🌫️', label: 'Foggy' },
    48: { icon: '🌫️', label: 'Depositing Rime Fog' },
    51: { icon: '🌦️', label: 'Light Drizzle' },
    53: { icon: '🌦️', label: 'Moderate Drizzle' },
    55: { icon: '🌧️', label: 'Dense Drizzle' },
    61: { icon: '🌧️', label: 'Slight Rain' },
    63: { icon: '🌧️', label: 'Moderate Rain' },
    65: { icon: '⛈️', label: 'Heavy Rain' },
    71: { icon: '❄️', label: 'Slight Snow' },
    73: { icon: '❄️', label: 'Moderate Snow' },
    75: { icon: '❄️', label: 'Heavy Snow' },
    80: { icon: '🌦️', label: 'Rain Showers' },
    81: { icon: '🌧️', label: 'Heavy Showers' },
    95: { icon: '⛈️', label: 'Thunderstorm' },
    96: { icon: '⛈️', label: 'Thunderstorm with Hail' }
  };
  return weatherMap[code] || { icon: '🌡️', label: 'Variable' };
}

// Show or hide status/error banners
function showBanner(message, isError = false) {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${isError ? 'error' : ''}`;
}

function hideBanner() {
  statusBanner.classList.add('hidden');
}

// Validate user input before hitting the API
function validateCityInput(rawInput) {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return { valid: false, error: 'Please enter a city name before searching.' };
  }
  if (cleaned.length < 2) {
    return { valid: false, error: 'City name must be at least 2 characters long.' };
  }
  if (!/^[a-zA-Z\s\-.,']+$/.test(cleaned)) {
    return { valid: false, error: 'Please enter a valid city name without numbers or special symbols.' };
  }
  return { valid: true, value: cleaned };
}

// Fetch Coordinates + Weather Data via Async/Await
async function fetchWeatherForCity(cityName) {
  searchBtn.disabled = true;
  searchBtn.textContent = 'Loading...';
  hideBanner();

  try {
    // 1. Geocoding API: Resolve city name to latitude/longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);

    if (!geoRes.ok) {
      throw new Error(`Geocoding service failed (${geoRes.status})`);
    }

    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`No city found matching "${cityName}". Check the spelling and try again.`);
    }

    const { latitude, longitude, name, country, admin1 } = geoData.results[0];

    // 2. Forecast API: Fetch current weather + 5-day daily forecast
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const weatherRes = await fetch(weatherUrl);

    if (!weatherRes.ok) {
      throw new Error(`Weather data unavailable (${weatherRes.status})`);
    }

    const weatherData = await weatherRes.json();

    renderCurrentWeather(
      { name, country, admin1 },
      weatherData.current
    );
    renderForecast(weatherData.daily);

  } catch (err) {
    showBanner(err.message || 'Unable to fetch weather data. Check your network connection.', true);
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = 'Search';
  }
}

// Dynamically inject Current Weather Card
function renderCurrentWeather(location, current) {
  const meta = getWeatherMeta(current.weather_code);
  const regionText = [location.admin1, location.country].filter(Boolean).join(', ');
  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  currentWeatherEl.innerHTML = `
    <div class="location-meta">
      <h2>${location.name}</h2>
      <p>${regionText} · ${now}</p>
      <div class="condition-text">${meta.label}</div>
    </div>

    <div class="temp-display">
      <span class="weather-icon-lg">${meta.icon}</span>
      <span class="temp-value">${Math.round(current.temperature_2m)}°C</span>
    </div>

    <div class="metrics-grid">
      <div class="metric-item">
        <span>Feels Like</span>
        <strong>${Math.round(current.apparent_temperature)}°C</strong>
      </div>
      <div class="metric-item">
        <span>Humidity</span>
        <strong>${current.relative_humidity_2m}%</strong>
      </div>
      <div class="metric-item">
        <span>Wind Speed</span>
        <strong>${Math.round(current.wind_speed_10m)} km/h</strong>
      </div>
    </div>
  `;
}

// Dynamically inject 5-Day Forecast Cards
function renderForecast(daily) {
  forecastGridEl.innerHTML = '';

  daily.time.forEach((dateStr, idx) => {
    const dateObj = new Date(dateStr + 'T00:00:00');
    const dayName = idx === 0
      ? 'Today'
      : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

    const meta = getWeatherMeta(daily.weather_code[idx]);
    const maxTemp = Math.round(daily.temperature_2m_max[idx]);
    const minTemp = Math.round(daily.temperature_2m_min[idx]);

    const card = document.createElement('article');
    card.className = 'forecast-card';
    card.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <div class="forecast-icon">${meta.icon}</div>
      <div class="forecast-cond">${meta.label}</div>
      <div class="forecast-temps">
        <span>${maxTemp}°</span>
        <span class="low">${minTemp}°</span>
      </div>
    `;
    forecastGridEl.appendChild(card);
  });
}

// Form Submit Handler with Validation
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const validation = validateCityInput(cityInput.value);

  if (!validation.valid) {
    showBanner(validation.error, true);
    return;
  }

  fetchWeatherForCity(validation.value);
});

// Load default city on startup
fetchWeatherForCity('Chennai');