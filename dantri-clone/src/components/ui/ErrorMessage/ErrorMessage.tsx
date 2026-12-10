import styles from "./ErrorMessage.module.css";

function ErrorMessage({message = "Đã xảy ra lỗi khi tải dữ liệu."}: { message?: string }){
    return(
      <div className={styles.error} role="alert">{message}</div>
    );
}

export default ErrorMessage;