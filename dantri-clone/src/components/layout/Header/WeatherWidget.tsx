import { WiDayCloudy } from "react-icons/wi";
import styles from "./Header.module.css";
import { useFetchWeather } from "../../../hooks/useFetchWeather";

function formatToday(date = new Date()) {
    const day = date.getDay();
    const weekday = day === 0 ? "Chủ nhật" : `Thứ ${day + 1}`;
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${weekday}, ${dd}/${mm}/${date.getFullYear()}`;
}
interface WeatherWidgetProps {
    city?: string;
    query?: string;
}

function WeatherWidget({ city = "Hà Nội", query = "Hanoi,VN" }: WeatherWidgetProps) {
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
