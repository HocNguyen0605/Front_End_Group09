// Gọi OpenWeather API
const OPENWEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";

export interface Weather {
    temperature: number;
    description: string;
    icon: string;
}
const CACHE_TTL = 5 * 60 * 1000;
const cache = new Map<string, { time: number; weather: Weather }>();

export async function fetchWeather(query: string): Promise<Weather> {
    const cached = cache.get(query);
    if (cached && Date.now() - cached.time < CACHE_TTL) return cached.weather;

    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("Chưa cấu hình");
    }

    const params = new URLSearchParams({
        q: query,
        units: "metric",
        lang: "vi",
        appid: apiKey,
    });

    const response = await fetch(`${OPENWEATHER_URL}?${params}`);
    if (!response.ok) {
        throw new Error(`Không lấy được thời tiết (HTTP ${response.status})`);
    }

    const data = await response.json();
    const weather: Weather = {
        temperature: data.main.temp,
        description: data.weather?.[0]?.description ?? "",
        icon: data.weather?.[0]?.icon ?? "",
    };
    cache.set(query, { time: Date.now(), weather });
    return weather;
}
