import SavedArticlesSection from "../Account/components/SavedArticlesSection";
import styles from "../Account/Account.module.css";

function Saved() {
    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <SavedArticlesSection />
            </div>
        </main>
    );
}

export default Saved;
