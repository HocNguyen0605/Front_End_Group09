import { WiDayCloudy } from "react-icons/wi";
import styles from "./Header.module.css";

function formatToday(date = new Date()) {
    const day = date.getDay();
    const weekday = day === 0 ? "Chủ nhật" : `Thứ ${day + 1}`;
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${weekday}, ${dd}/${mm}/${date.getFullYear()}`;
}
interface WeatherWidgetProps {
    city?: string;
    // TODO: lấy từ OpenWeather API, tạm thời để null
    temperature?: number | null;
}
function WeatherWidget({ city = "Hà Nội", temperature = null }: WeatherWidgetProps) {
    return (
        <div className={styles.weather}>
            <div className={styles.weatherDate}>
                <span className={styles.weatherCity}>{city}</span>
                <span>{formatToday()}</span>
            </div>

            <span className={styles.divider} aria-hidden="true" />

            <div className={styles.weatherTemp}>
                <WiDayCloudy aria-hidden="true" />
                <span>{temperature === null ? "--" : Math.round(temperature)}°C</span>
            </div>
        </div>
    );
}

export default WeatherWidget;
