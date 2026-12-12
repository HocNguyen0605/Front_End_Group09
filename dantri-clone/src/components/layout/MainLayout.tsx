import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import styles from "./MainLayout.module.css";
import BackToTop from "../ui/BackToTop/BackToTop";

function MainLayout(){
    return(
        <div className ={ styles.layout }>
            <Header />
            <main className={ styles.main }>
                <Outlet />
            </main>
            <Footer />
            <BackToTop />
        </div>
    );
}

export default MainLayout;