// Gọi OpenWeather API
const OPENWEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";

export interface Weather {
    temperature: number;
    description: string;
    icon: string;
}

export async function fetchWeather(query: string): Promise<Weather> {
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
    return {
        temperature: data.main.temp,
        description: data.weather?.[0]?.description ?? "",
        icon: data.weather?.[0]?.icon ?? "",
    };
}
