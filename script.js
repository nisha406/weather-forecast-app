const API_KEY = "YOUR_OPENWEATHER_API_KEY";
const DEFAULT_CITY = "Chennai";

const cityInput = document.getElementById("cityInput");
const searchForm = document.getElementById("searchForm");
const locateButton = document.getElementById("locateButton");
const themeToggle = document.getElementById("themeToggle");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const weatherCard = document.getElementById("weatherCard");

const elements = {
  cityName: document.getElementById("cityName"),
  countryName: document.getElementById("countryName"),
  temperature: document.getElementById("temperature"),
  description: document.getElementById("description"),
  dateText: document.getElementById("dateText"),
  weatherIcon: document.getElementById("weatherIcon"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  feelsLike: document.getElementById("feelsLike"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),
  sunrise: document.getElementById("sunrise"),
  sunset: document.getElementById("sunset")
};

function setLoading(isLoading) {
  loading.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
  weatherCard.classList.add("hidden");
}

function hideError() {
  errorMessage.classList.add("hidden");
}

function formatTime(timestamp) {
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

function formatDate(timestamp) {
  return new Date(timestamp * 1000).toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function createDemoWeather(city = DEFAULT_CITY, latitude = 0, longitude = 0) {
  const seed = `${city}${latitude}${longitude}`.toLowerCase();
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(index);
    hash |= 0;
  }

  const temperature = 14 + Math.abs(hash % 22);
  const humidity = 40 + Math.abs(hash % 35);
  const pressure = 980 + Math.abs(hash % 45);
  const windSpeed = 1 + Math.abs(hash % 12);
  const visibility = 7000 + Math.abs(hash % 5000);
  const conditionIndex = Math.abs(hash % 6);
  const sunriseHour = 5 + Math.abs(hash % 3);
  const sunriseMinute = 15 + Math.abs((hash >> 1) % 45);
  const sunsetHour = 17 + Math.abs((hash >> 2) % 4);
  const sunsetMinute = 15 + Math.abs((hash >> 3) % 45);
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const sunrise = new Date(date.getFullYear(), date.getMonth(), date.getDate(), sunriseHour, sunriseMinute).getTime() / 1000;
  const sunset = new Date(date.getFullYear(), date.getMonth(), date.getDate(), sunsetHour, sunsetMinute).getTime() / 1000;
  const conditions = [
    { description: "clear sky", icon: "01d" },
    { description: "few clouds", icon: "02d" },
    { description: "scattered clouds", icon: "03d" },
    { description: "light rain", icon: "10d" },
    { description: "mist", icon: "50d" },
    { description: "snow", icon: "13d" }
  ];

  return {
    name: city,
    sys: { country: "IN", sunrise, sunset },
    main: {
      temp: temperature,
      feels_like: temperature + 2,
      humidity,
      pressure
    },
    weather: [conditions[conditionIndex]],
    wind: { speed: windSpeed },
    visibility,
    dt: Date.now() / 1000
  };
}

function renderDemoWeather(city = DEFAULT_CITY, latitude = 0, longitude = 0) {
  updateWeatherUI(createDemoWeather(city, latitude, longitude));
}

function updateWeatherUI(data) {
  elements.cityName.textContent = data.name;
  elements.countryName.textContent = data.sys.country;
  elements.temperature.textContent = `${Math.round(data.main.temp)}°C`;
  elements.description.textContent = data.weather[0].description;
  elements.dateText.textContent = formatDate(data.dt);
  elements.weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  elements.weatherIcon.alt = data.weather[0].description;
  elements.humidity.textContent = `${data.main.humidity}%`;
  elements.windSpeed.textContent = `${data.wind.speed} m/s`;
  elements.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  elements.pressure.textContent = `${data.main.pressure} hPa`;
  elements.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
  elements.sunrise.textContent = formatTime(data.sys.sunrise);
  elements.sunset.textContent = formatTime(data.sys.sunset);
  hideError();
  weatherCard.classList.remove("hidden");
}

async function fetchWeatherByCity(city) {
  if (API_KEY === "YOUR_OPENWEATHER_API_KEY") {
    renderDemoWeather(city);
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch weather data.");
    }

    updateWeatherUI(data);
  } catch (error) {
    showError(error.message || "Something went wrong while fetching weather data.");
  } finally {
    setLoading(false);
  }
}

async function fetchWeatherByCoordinates(latitude, longitude) {
  if (API_KEY === "YOUR_OPENWEATHER_API_KEY") {
    renderDemoWeather("Your Location", latitude, longitude);
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch your local weather.");
    }

    updateWeatherUI(data);
  } catch (error) {
    showError(error.message || "Unable to load local weather data.");
  } finally {
    setLoading(false);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    showError("Please enter a city name.");
    return;
  }

  fetchWeatherByCity(city);
});

locateButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      fetchWeatherByCoordinates(position.coords.latitude, position.coords.longitude);
    },
    () => {
      showError("Location access was denied. Please try again or search by city.");
    }
  );
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

fetchWeatherByCity(DEFAULT_CITY);
