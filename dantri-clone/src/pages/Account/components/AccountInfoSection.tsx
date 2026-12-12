import { useState } from "react";
import type { FormEvent } from "react";
import { FiEdit2 } from "react-icons/fi";
import { useAuth } from "../../../hooks/useAuth";
import { formatDate } from "../../../utils/formatDate";
import styles from "../Account.module.css";

function getAvatarInitial(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : "U";
}

function AccountInfoSection() {
    const { user, updateProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(user?.name || "");
    const [birthDate, setBirthDate] = useState(user?.birthDate || "");
    const [gender, setGender] = useState(user?.gender || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [statusMessage, setStatusMessage] = useState("");

    if (!user) return null;

    function startEditing() {
        if (!user) return;
        setName(user.name || "");
        setBirthDate(user.birthDate || "");
        setGender(user.gender || "");
        setPhone(user.phone || "");
        setStatusMessage("");
        setIsEditing(true);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) return;

        updateProfile({
            name: trimmedName,
            birthDate: birthDate.trim(),
            gender: gender.trim(),
            phone: phone.trim(),
        });
        setIsEditing(false);
        setStatusMessage("Đã cập nhật thông tin tài khoản.");
    }

    const formattedBirthDate = user.birthDate
        ? formatDate(user.birthDate) || user.birthDate
        : "";

    const infoRows = [
        { label: "Email", value: user.email },
        { label: "Họ và tên", value: user.name },
        { label: "Ngày sinh", value: formattedBirthDate },
        { label: "Giới tính", value: user.gender || "" },
        { label: "Số điện thoại", value: user.phone || "" },
    ];

    return (
        <section aria-labelledby="account-info-heading">
            <h1 id="account-info-heading" className={styles.pageTitle}>
                Thông tin tài khoản
            </h1>

            <div className={styles.profileCard}>
                <div className={styles.profileHeader}>
                    <div className={styles.profileIdentity}>
                        <span className={styles.profileAvatar} aria-hidden="true">
                            {getAvatarInitial(user.name)}
                        </span>
                        <div>
                            <h2 className={styles.profileName}>{user.name}</h2>
                            <p className={styles.profileEmail}>{user.email}</p>
                        </div>
                    </div>

                    {!isEditing && (
                        <button
                            type="button"
                            className={styles.editButton}
                            onClick={startEditing}
                        >
                            <FiEdit2 />
                            <span>Chỉnh sửa</span>
                        </button>
                    )}
                </div>

                {isEditing ? (
                    <form className={styles.editForm} onSubmit={handleSubmit}>
                        <div className={styles.formGrid}>
                            <div className={`${styles.formField} ${styles.formFieldFull}`}>
                                <label className={styles.fieldLabel} htmlFor="account-email">
                                    Email
                                </label>
                                <input
                                    id="account-email"
                                    type="email"
                                    className={styles.fieldInput}
                                    value={user.email}
                                    disabled
                                />
                            </div>

                            <div className={styles.formField}>
                                <label className={styles.fieldLabel} htmlFor="account-name">
                                    Họ và tên
                                </label>
                                <input
                                    id="account-name"
                                    type="text"
                                    className={styles.fieldInput}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <div className={styles.formField}>
                                <label className={styles.fieldLabel} htmlFor="account-birthdate">
                                    Ngày sinh
                                </label>
                                <input
                                    id="account-birthdate"
                                    type="date"
                                    className={styles.fieldInput}
                                    value={birthDate}
                                    onChange={(e) => setBirthDate(e.target.value)}
                                />
                            </div>

                            <div className={styles.formField}>
                                <label className={styles.fieldLabel} htmlFor="account-gender">
                                    Giới tính
                                </label>
                                <select
                                    id="account-gender"
                                    className={styles.fieldInput}
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                >
                                    <option value="">Chưa có</option>
                                    <option value="Nam">Nam</option>
                                    <option value="Nữ">Nữ</option>
                                    <option value="Khác">Khác</option>
                                </select>
                            </div>

                            <div className={styles.formField}>
                                <label className={styles.fieldLabel} htmlFor="account-phone">
                                    Số điện thoại
                                </label>
                                <input
                                    id="account-phone"
                                    type="tel"
                                    className={styles.fieldInput}
                                    placeholder="Nhập số điện thoại"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    maxLength={15}
                                />
                            </div>
                        </div>

                        <div className={styles.formActions}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={() => setIsEditing(false)}
                            >
                                Hủy
                            </button>
                            <button type="submit" className={styles.saveButton}>
                                Lưu thay đổi
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className={styles.infoList}>
                        {infoRows.map((row) => (
                            <div key={row.label} className={styles.infoRow}>
                                <span className={styles.infoLabel}>{row.label}</span>
                                <span
                                    className={`${styles.infoValue} ${!row.value ? styles.infoEmpty : ""}`}
                                >
                                    {row.value || "Chưa có"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {statusMessage && (
                    <p className={styles.statusToast} role="status">
                        {statusMessage}
                    </p>
                )}
            </div>
        </section>
    );
}

export default AccountInfoSection;
