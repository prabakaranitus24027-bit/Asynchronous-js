/**
 * Asynchronous Weather Dashboard Module
 * Features: Fetch API with async/await, HTTP & network error handling,
 * nested JSON parsing, loading states, and dynamic DOM rendering.
 */
document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. CONFIGURATION & STATE
  // ==========================================
  
  // Replace with your OpenWeatherMap API key (https://home.openweathermap.org/api_keys)
  const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
  const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

  // DOM Elements Cache
  const searchForm = document.getElementById('search-form');
  const cityInput = document.getElementById('city-input');
  const weatherCard = document.getElementById('weather-card');
  const loadingSpinner = document.getElementById('loading-spinner');
  const errorMessage = document.getElementById('error-message');

  // UI Component Elements
  const ui = {
    cityName: document.getElementById('city-name'),
    countryTag: document.getElementById('country-tag'),
    weatherIcon: document.getElementById('weather-icon'),
    weatherCondition: document.getElementById('weather-condition'),
    temperature: document.getElementById('temperature'),
    feelsLike: document.getElementById('feels-like'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('wind-speed'),
    pressure: document.getElementById('pressure'),
  };

  // ==========================================
  // 2. STATE MANAGEMENT & UI TOGGLES
  // ==========================================

  const showLoading = () => {
    loadingSpinner.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    weatherCard.classList.add('hidden');
  };

  const hideLoading = () => {
    loadingSpinner.classList.add('hidden');
  };

  const showError = (message) => {
    hideLoading();
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    weatherCard.classList.add('hidden');
  };

  const showWeatherCard = () => {
    hideLoading();
    errorMessage.classList.add('hidden');
    weatherCard.classList.remove('hidden');
  };

  // ==========================================
  // 3. ASYNCHRONOUS API SERVICE
  // ==========================================

  /**
   * Fetches weather data for a specified city
   * @param {string} city - City name entered by user
   * @returns {Promise<Object>} Formatted JSON payload
   */
  const fetchWeatherData = async (city) => {
    const endpoint = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

    try {
      const response = await fetch(endpoint);

      // Handle HTTP Error status codes (404, 401, 500, etc.)
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`City "${city}" not found. Please check spelling.`);
        } else if (response.status === 401) {
          throw new Error('Invalid API Key. Please verify your OpenWeatherMap credentials.');
        } else if (response.status >= 500) {
          throw new Error('Weather service is currently unavailable. Try again later.');
        } else {
          throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
      }

      // Parse JSON payload
      const data = await response.json();
      return data;

    } catch (error) {
      // Handle Network Failures or Custom Thrown Errors
      if (error instanceof TypeError) {
        throw new Error('Network failure. Please check your internet connection.');
      }
      throw error;
    }
  };

  // ==========================================
  // 4. DATA PROCESSING & DOM RENDERING
  // ==========================================

  /**
   * Parses nested JSON payload and updates DOM elements
   * @param {Object} data - Raw OpenWeatherMap response object
   */
  const renderWeatherUI = (data) => {
    // Destructure nested JSON response safely
    const {
      name,
      sys: { country } = {},
      main: { temp, feels_like, humidity, pressure } = {},
      weather: [{ main: condition, icon, description }] = [{}],
      wind: { speed } = {},
    } = data;

    // Safely populate DOM nodes
    ui.cityName.textContent = name;
    ui.countryTag.textContent = country || '';
    ui.weatherCondition.textContent = description
      ? description.charAt(0).toUpperCase() + description.slice(1)
      : condition;
    
    // Icon URL mapping
    ui.weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    ui.weatherIcon.alt = condition || 'Weather condition icon';

    // Metrics formatting
    ui.temperature.textContent = `${Math.round(temp)}°C`;
    ui.feelsLike.textContent = `${Math.round(feels_like)}°C`;
    ui.humidity.textContent = `${humidity}%`;
    ui.windSpeed.textContent = `${(speed * 3.6).toFixed(1)} km/h`; // m/s to km/h conversion
    ui.pressure.textContent = `${pressure} hPa`;

    showWeatherCard();
  };

  // ==========================================
  // 5. EVENT HANDLERS
  // ==========================================

  const handleSearch = async (event) => {
    event.preventDefault();

    const query = cityInput.value.trim();
    if (!query) {
      showError('Please enter a city name.');
      return;
    }

    showLoading();

    try {
      const weatherData = await fetchWeatherData(query);
      renderWeatherUI(weatherData);
    } catch (err) {
      showError(err.message);
    }
  };

  // Attach Listener
  searchForm.addEventListener('submit', handleSearch);
});