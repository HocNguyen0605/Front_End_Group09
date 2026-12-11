import { useEffect, useState } from "react";
import { fetchWeather } from "../services/weatherService";
import type { Weather } from "../services/weatherService";

const REFRESH = 10 * 60 * 1000;

interface WeatherResult {
    query: string | null;
    weather: Weather | null;
    error: Error | null;
}

export function useFetchWeather(query: string) {
    const [result, setResult] = useState<WeatherResult>({ query: null, weather: null, error: null });

    useEffect(() => {
        let ignore = false;

        function load() {
            fetchWeather(query)
                .then((weather) => {
                    if (!ignore) setResult({ query, weather, error: null });
                })
                .catch((error) => {
                    if (!ignore) setResult({ query, weather: null, error });
                });
        }

        load();
        const timer = setInterval(load, REFRESH);

        return () => {
            ignore = true;
            clearInterval(timer);
        };
    }, [query]);

    const isCurrent = result.query === query;
    return {
        weather: isCurrent ? result.weather : null,
        loading: !isCurrent,
        error: isCurrent ? result.error : null,
    };
}
