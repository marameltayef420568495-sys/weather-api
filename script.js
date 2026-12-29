const API_KEY = "ff395d86007a4c66ba2145528262912";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");

let searchHistory = JSON.parse(
    localStorage.getItem("searchHistory") || "[]"
);

async function getWeather(city) {
    if (!city.trim()) {
        weatherResult.innerHTML =
            '<p class="error">الرجاء إدخال اسم المدينة</p>';
        return;
    }

    weatherResult.innerHTML = "<p>جاري تحميل الطقس...</p>";

    try {
        const url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no&lang=ar`;

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 400) {
                throw new Error("لم يتم العثور على المدينة");
            }
            throw new Error("تعذر جلب بيانات الطقس");
        }

        const data = await response.json();
        const weather = data.current;
        const location = data.location;

        weatherResult.innerHTML = `
            <div class="weather-card">
                <h2>${location.name}, ${location.country}</h2>

                <img src="https:${weather.condition.icon}"
                     alt="${weather.condition.text}">

                <div class="temperature">
                    ${Math.round(weather.temp_c)}°C
                </div>

                <p class="weather-description">
                    ${weather.condition.text}
                </p>

                <div class="weather-details">
                    <div>
                        <span>💧 الرطوبة</span>
                        <p>${weather.humidity}%</p>
                    </div>

                    <div>
                        <span>🌬️ الرياح</span>
                        <p>${weather.wind_kph} كم/س</p>
                    </div>
                </div>

                <p style="margin-top:15px;">
                    درجة الحرارة المحسوسة:
                    ${Math.round(weather.feelslike_c)}°C
                </p>
            </div>
        `;

        saveSearch(location.name);

    } catch (error) {
        weatherResult.innerHTML =
            `<p class="error">${error.message}</p>`;
    }
}

function saveSearch(city) {
    searchHistory = searchHistory.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    searchHistory.unshift(city);
    searchHistory = searchHistory.slice(0, 10);

    localStorage.setItem(
        "searchHistory",
        JSON.stringify(searchHistory)
    );

    displayHistory();
}

function displayHistory() {
    historyList.innerHTML = "";

    searchHistory.forEach(city => {
        const button = document.createElement("button");

        button.textContent = city;
        button.className = "history-item";

        button.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        historyList.appendChild(button);
    });
}

searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value.trim());
});

cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        getWeather(cityInput.value.trim());
    }
});

displayHistory();