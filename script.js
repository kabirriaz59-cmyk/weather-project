const apiKey = '7402841a7b9bb9c799a1c2ccc43f81bf';

async function checkWeather(city) {
    const errorLabel = document.getElementById('error');
    const weatherBox = document.getElementById('weatherBox');
    
    if (!city) return;

    try {
        errorLabel.innerHTML = "Loading...";
        
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        if (!response.ok) throw new Error("City not found");
        const data = await response.json();
        
        // Safety checks for UI updates
        document.getElementById('cityName').innerHTML = data.name || city;
        document.getElementById('temperature').innerHTML = data.main ? Math.round(data.main.temp) : "--";
        document.getElementById('description').innerHTML = data.weather ? data.weather[0].description : "";
        document.getElementById('humidity').innerHTML = data.main ? data.main.humidity + "%" : "--";
        document.getElementById('wind').innerHTML = data.wind ? data.wind.speed + " km/h" : "--";
        document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

        updateBackground(data.weather[0].main);
        
        // Fetch Forecast
        const fRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
        const fData = await fRes.json();
        
        if (fData && fData.list) displayForecast(fData);

        weatherBox.style.display = "block";
        errorLabel.innerHTML = "";
    } catch (err) {
        errorLabel.innerHTML = "⚠️ " + err.message;
        weatherBox.style.display = "none";
    }
}

function displayForecast(data) {
    const container = document.getElementById('forecastContainer');
    container.innerHTML = "";
    const list = data.list || [];
    for (let i = 0; i < list.length; i += 8) {
        const day = list[i];
        if (!day) continue;
        const date = new Date(day.dt * 1000).toLocaleDateString('en-US', {weekday: 'short'});
        container.innerHTML += `
            <div class="forecast-card">
                <p>${date}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <p><strong>${Math.round(day.main.temp)}°C</strong></p>
            </div>`;
    }
}

function updateBackground(condition) {
    const backgrounds = {
        "Clear": "https://images.unsplash.com/photo-1504386106331-3e4e71712b38?q=80&w=1600",
        "Clouds": "https://images.unsplash.com/photo-1483977399921-6cf3832f79a1?q=80&w=1600",
        "Rain": "https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1600",
        "Snow": "https://images.unsplash.com/photo-1478265409131-1f65c88f965c?q=80&w=1600",
        "Mist": "https://images.unsplash.com/photo-1533750349088-cd871a92f312?q=80&w=1600",
        "Haze": "https://images.unsplash.com/photo-1533750349088-cd871a92f312?q=80&w=1600"
    };
    const defaultImg = "https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1600";
    document.body.style.backgroundImage = `url('${backgrounds[condition] || defaultImg}')`;
}

document.getElementById('searchBtn').addEventListener('click', () => {
    checkWeather(document.getElementById('cityInput').value);
});

// Added Enter Key Support
document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkWeather(e.target.value);
});