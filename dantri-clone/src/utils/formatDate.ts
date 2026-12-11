type DateInput = string | number | Date | null | undefined;
//Chuoi cua rss -> date
function toDate(value: DateInput): Date | null{
    if (!value) return null;
    //Chuyển về ISO 8601 của Date
    if (typeof value ==="string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)){
        value = value.replace(" ", "T");
    }
    const date = new Date(value);
    return Number.isNaN(date.getDate())? null : date;
}


//Format ngay
export function formatDate(value: DateInput) {
    const date = toDate(value);
    return date ? date.toLocaleDateString("vi-VN") : "";
}

const WEEKDAYS_VI = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy",
];

//Format thu, ngay thang nam - gio:phut
export function formatDateTime(value: DateInput) {
    const date = toDate(value);
    if (!date) return "";
    const weekday = WEEKDAYS_VI[date.getDay()];
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${weekday}, ${day}/${month}/${year} - ${hours}:${minutes}`;
}

//Format giờ phút
export function timeAgo(value: DateInput) {
    const date = toDate(value);
    if (!date) return "";
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return formatDate(value);
}