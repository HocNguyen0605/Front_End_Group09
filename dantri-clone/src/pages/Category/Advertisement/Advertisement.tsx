import styles from "./Advertisement.module.css"

interface AdvertisementProps {
    title?: string;
    variant?: "featured" | "sidebar";
}
function Advertisement({ title = "QUẢNG CÁO", variant = "featured" }: AdvertisementProps){
    return(
        <aside className={`${styles.advertisement} ${styles[variant]}`}>
            <span className={styles.label}>{title}</span>
            <div className={styles.placeholder}>
                <span>Advertisement</span>
            </div>
        </aside>
    );
}

export default Advertisement;
