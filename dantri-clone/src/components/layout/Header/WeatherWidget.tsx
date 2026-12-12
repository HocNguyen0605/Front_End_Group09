import { WiDayCloudy } from "react-icons/wi";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import styles from "./Header.module.css";
import { useFetchWeather } from "../../../hooks/useFetchWeather";

function formatToday(date = new Date()) {
    const day = date.getDay();
    const weekday = day === 0 ? "Chủ nhật" : `Thứ ${day + 1}`;
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${weekday}, ${dd}/${mm}/${date.getFullYear()}`;
}

const CITIES = [
    { city: "Hà Nội", query: "Hanoi,VN" },
    { city: "TP. HCM", query: "Ho Chi Minh City,VN" },
];

function WeatherWidget() {
    const location = useLocation();
    const [cityState, setCityState] = useState({ key: location.key, index: 0 });

    if (cityState.key !== location.key) {
        setCityState({ key: location.key, index: (cityState.index + 1) % CITIES.length });
    }

    const { city, query } = CITIES[cityState.index];
    const { weather, error } = useFetchWeather(query);
    const temperature = weather ? `${Math.round(weather.temperature)}°C` : "--°C";
    const title = error ? error.message : weather?.description;

    return (
        <div className={styles.weather}>
            <div className={styles.weatherDate}>
                <span className={styles.weatherCity}>{city}</span>
                <span>{formatToday()}</span>
            </div>

            <span className={styles.divider} aria-hidden="true" />

            <div className={styles.weatherTemp} title={title}>
                {weather?.icon ? (
                    <img
                        className={styles.weatherIcon}
                        src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                        alt={weather.description}
                        width={36}
                        height={36}
                    />
                ) : (
                    <WiDayCloudy aria-hidden="true" />
                )}
                <span>{temperature}</span>
            </div>
        </div>
    );
}

export default WeatherWidget;
