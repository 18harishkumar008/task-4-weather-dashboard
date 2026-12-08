const form=document.querySelector("#search-form");
const cityInput=document.querySelector("#city-input");
const searchButton=document.querySelector("#search-button");
const statusMessage=document.querySelector("#status");
const weatherCard=document.querySelector("#weather-card");

const weatherDescriptions={
0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
45:["Fog","🌫️"],48:["Depositing rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Moderate drizzle","🌦️"],55:["Dense drizzle","🌧️"],
56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],
66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Moderate snow","❄️"],75:["Heavy snow","❄️"],
77:["Snow grains","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Violent rain showers","⛈️"],85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],
95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Thunderstorm with hail","⛈️"]};

function setStatus(message,isError=false){statusMessage.textContent=message;statusMessage.classList.toggle("error",isError)}
function formatDate(value){return new Intl.DateTimeFormat(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date(value))}
async function getJSON(url){const response=await fetch(url);if(!response.ok)throw new Error(`Request failed (${response.status}). Please try again.`);return response.json()}

async function searchWeather(city){
 searchButton.disabled=true;searchButton.textContent="Loading...";setStatus("Finding city and fetching the latest weather...");weatherCard.hidden=true;
 try{
  const geoUrl=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoData=await getJSON(geoUrl);
  if(!geoData.results||geoData.results.length===0)throw new Error("City not found. Check the spelling and try again.");
  const place=geoData.results[0];
  const weatherUrl=new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.search=new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",timezone:"auto"}).toString();
  const weatherData=await getJSON(weatherUrl);displayWeather(place,weatherData.current);setStatus("Weather updated successfully.");
 }catch(error){setStatus(error.message||"Something went wrong. Please try again.",true)}
 finally{searchButton.disabled=false;searchButton.innerHTML='Search <span aria-hidden="true">→</span>'}
}
function displayWeather(place,current){
 const [description,icon]=weatherDescriptions[current.weather_code]||["Current conditions","🌡️"];
 const location=[place.name,place.admin1,place.country].filter(Boolean).join(", ");
 document.querySelector("#city-name").textContent=location;
 document.querySelector("#date-text").textContent=formatDate(current.time);
 document.querySelector("#weather-icon").textContent=icon;
 document.querySelector("#temperature").textContent=Math.round(current.temperature_2m);
 document.querySelector("#condition").textContent=description;
 document.querySelector("#feels-like").textContent=Math.round(current.apparent_temperature);
 document.querySelector("#humidity").textContent=`${current.relative_humidity_2m}%`;
 document.querySelector("#wind").textContent=`${current.wind_speed_10m} km/h`;
 document.querySelector("#feels-metric").textContent=`${Math.round(current.apparent_temperature)}°C`;
 document.querySelector("#updated-at").textContent=`Local time: ${current.time.replace("T"," ")}`;
 weatherCard.hidden=false;
}
form.addEventListener("submit",event=>{event.preventDefault();const city=cityInput.value.trim();if(!city){setStatus("Please enter a city name.",true);return}searchWeather(city)});