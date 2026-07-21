// ===== 实时天气与时间 · 前端逻辑（纯原生 JS，无依赖） =====
// 天气数据：Open-Meteo（免费、无需 API Key）
// 时间数据：来自用户设备本地时间

const $ = (sel) => document.querySelector(sel);

// ---------- 时钟 ----------
function tick() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  $("#clock").textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const week = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
  $("#date").textContent = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${week}`;
}
setInterval(tick, 1000);
tick();

// ---------- 状态提示 ----------
function setStatus(msg, isError = false) {
  const el = $("#status");
  el.textContent = msg || "";
  el.style.color = isError ? "#FECACA" : "rgba(255,255,255,0.9)";
}

// ---------- WMO 天气代码映射 ----------
const WMO = {
  0: ["晴", "☀️"], 1: ["大致晴朗", "🌤️"], 2: ["局部多云", "⛅"], 3: ["阴", "☁️"],
  45: ["有雾", "🌫️"], 48: ["霜雾", "🌫️"],
  51: ["小毛毛雨", "🌦️"], 53: ["毛毛雨", "🌦️"], 55: ["大毛毛雨", "🌧️"],
  56: ["冻毛毛雨", "🌧️"], 57: ["强冻毛毛雨", "🌧️"],
  61: ["小雨", "🌦️"], 63: ["中雨", "🌧️"], 65: ["大雨", "🌧️"],
  66: ["冻雨", "🌧️"], 67: ["强冻雨", "🌧️"],
  71: ["小雪", "🌨️"], 73: ["中雪", "🌨️"], 75: ["大雪", "❄️"], 77: ["雪粒", "🌨️"],
  80: ["阵雨", "🌦️"], 81: ["强阵雨", "🌧️"], 82: ["暴雨", "⛈️"],
  85: ["阵雪", "🌨️"], 86: ["强阵雪", "❄️"],
  95: ["雷阵雨", "⛈️"], 96: ["雷阵雨伴冰雹", "⛈️"], 99: ["强雷暴冰雹", "⛈️"],
};

function renderWeather(c) {
  const [text, icon] = WMO[c.weather_code] || ["未知", "🌡️"];
  $("#icon").textContent = icon;
  $("#condition").textContent = text;
  $("#temp").textContent = Math.round(c.temperature_2m);
  $("#feels").textContent = Math.round(c.apparent_temperature);
  $("#humidity").textContent = c.relative_humidity_2m;
  $("#wind").textContent = c.wind_speed_10m;
}

// ---------- 获取天气 ----------
async function getWeather(lat, lon) {
  setStatus("正在获取天气…");
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m";
  const res = await fetch(url);
  if (!res.ok) throw new Error("weather");
  const data = await res.json();
  renderWeather(data.current);
  setStatus("");
}

// 反向地理编码（无 Key）取城市名
async function reverseGeocode(lat, lon) {
  try {
    const url =
      "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
      lat + "&longitude=" + lon + "&localityLanguage=zh";
    const res = await fetch(url);
    const j = await res.json();
    return j.city || j.locality || j.principalSubdivision || "我的位置";
  } catch (e) {
    return "我的位置";
  }
}

// ---------- 城市搜索 ----------
async function searchCity(name) {
  setStatus("正在查找城市…");
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(name) + "&count=1&language=zh";
  const res = await fetch(url);
  const j = await res.json();
  if (!j.results || !j.results.length) {
    setStatus("找不到该城市，换个名字试试～", true);
    return;
  }
  const g = j.results[0];
  const label = g.name + (g.country ? " · " + g.country : "");
  $("#location").textContent = label;
  await getWeather(g.latitude, g.longitude);
}

// ---------- 定位 ----------
function useMyLocation() {
  if (!navigator.geolocation) {
    setStatus("当前浏览器不支持定位，已使用默认城市", true);
    searchCity("北京");
    return;
  }
  setStatus("正在获取你的位置…");
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const name = await reverseGeocode(latitude, longitude);
      $("#location").textContent = name;
      await getWeather(latitude, longitude);
    },
    () => {
      setStatus("定位失败，已使用默认城市", true);
      searchCity("北京");
    },
    { enableHighAccuracy: false, timeout: 8000 }
  );
}

// ---------- 事件绑定 ----------
$("#locateBtn").addEventListener("click", useMyLocation);
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#cityInput").value.trim();
  if (v) searchCity(v);
});

// ---------- 首次加载：尝试定位，失败回退默认城市 ----------
(function init() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await reverseGeocode(latitude, longitude);
        $("#location").textContent = name;
        await getWeather(latitude, longitude);
      },
      () => searchCity("北京"),
      { enableHighAccuracy: false, timeout: 8000 }
    );
  } else {
    searchCity("北京");
  }
})();
