import { useEffect, useState } from "react";
import { fetchWeather } from "../services/weatherService";
import type { Weather } from "../services/weatherService";

const REFRESH = 10 * 60 * 1000;

interface WeatherResult {
    weather: Weather | null;
    error: Error | null;
}

export function useFetchWeather(query: string) {
    const [result, setResults] = useState<Record<string, WeatherResult>>({})

    useEffect(() => {
        let ignore = false;

        function load() {
            fetchWeather(query)
                .then((weather) => {
                    if (!ignore) setResults((prev) => ({ ...prev, [query]: { weather, error: null } }));
                })
                .catch((error) => {
                    if (!ignore) setResults((prev) => ({ ...prev, [query]: { weather: null, error } }));
                });
        }

        load();
        const timer = setInterval(load, REFRESH);

        return () => {
            ignore = true;
            clearInterval(timer);
        };
    }, [query]);

    const isCurrent = result[query];
    return {
        weather: isCurrent?.weather ?? null,
        loading: !isCurrent,
        error: isCurrent?.error ?? null,
    };
}
