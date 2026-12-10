import { useMemo, useState } from "react";
import {FiCalendar, FiChevronLeft, FiChevronRight, FiChevronDown,} from "react-icons/fi";
import styles from "./DateRangePicker.module.css";
import type { ChangeEvent } from "react";

const MONTHS = [
    "Tháng Một",
    "Tháng Hai",
    "Tháng Ba",
    "Tháng Tư",
    "Tháng Năm",
    "Tháng Sáu",
    "Tháng Bảy",
    "Tháng Tám",
    "Tháng Chín",
    "Tháng Mười",
    "Tháng Mười Một",
    "Tháng Mười Hai",
];
const WEEK_DAYS = [
    "Thứ 2",
    "Thứ 3",
    "Thứ 4",
    "Thứ 5",
    "Thứ 6",
    "Thứ 7",
    "CN",
];
const MIN_YEAR = 2007;

export interface DateRange {
    startDate: Date;
    endDate: Date;
}
interface DateRangePickerProps {
    onConfirm?: (range: DateRange) => void;
}
function dateValue(date: Date): number {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    ).getTime();
}
function isSameDate(first: Date | null, second: Date | null): boolean{
    return first !== null && second !== null &&
        dateValue(first) === dateValue(second);
}
function formatDate(date: Date | null): string {
    if (!date) {
        return "";
    }
    return `${date.getDate()} thg ${date.getMonth() + 1}, ${date.getFullYear()}`;
}
function DateRangePicker({ onConfirm }: DateRangePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const today = useMemo(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }, []);
    const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [activeField, setActiveField] = useState<"start" | "end">("start");
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const years = Array.from({ length: currentYear - MIN_YEAR + 1 }, (_, index) => currentYear - index);
    const calendarDays = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const offset = (firstDay.getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const totalCells =
            Math.ceil((offset + daysInMonth) / 7) * 7;
        return Array.from({ length: totalCells }, (_, index) => {
            return new Date(year, month, index - offset + 1);
        });
    }, [viewDate]);
    const isFutureMonth = (year: number, month: number) => {
        return (year > currentYear || (year === currentYear && month > currentMonth));
    };
    const handleSelectDate = (date: Date) => {
        if (dateValue(date) > dateValue(today)) {
            return;
        }
        if (activeField === "start" || !startDate || endDate) {
            setStartDate(date);
            setEndDate(null);
            setActiveField("end");
            return;
        }
        if (dateValue(date) < dateValue(startDate)) {
            setStartDate(date);
            setEndDate(null);
            setActiveField("end");
            return;
        }
        setEndDate(date);
        setActiveField("start");
    };
    const handleStartField = () => {setStartDate(null);setEndDate(null);setActiveField("start");};
    const handleEndField = () => {
        if (!startDate) {
            setActiveField("start");
            return;
        }
        setEndDate(null);
        setActiveField("end");
    };
    const handleChangeMonth = (offset: number) => {
        const nextDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1);
        const nextYear = nextDate.getFullYear();
        if (
            nextYear < MIN_YEAR ||
            isFutureMonth(nextYear, nextDate.getMonth())
        ) {
            return;
        }
        setViewDate(nextDate);
    };
    const handleMonthChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const month = Number(event.target.value);
        const year = viewDate.getFullYear();
        if (!isFutureMonth(year, month)) {
            setViewDate(new Date(year, month, 1));
        }
    };
    const handleYearChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const year = Number(event.target.value);
        let month = viewDate.getMonth();
        if (isFutureMonth(year, month)) {
            month = currentMonth;
        }
        setViewDate(new Date(year, month, 1));
    };
    const handleConfirm = () => {
        if (!startDate || !endDate) {
            return;
        }
        onConfirm?.({startDate, endDate,});
        setIsOpen(false);
    };
    const handleToggle = () => {
        if (!isOpen && startDate) {setViewDate(new Date(startDate.getFullYear(), startDate.getMonth(), 1));}
        setIsOpen((previous) => !previous);
    };
    const isFirstMonth = viewDate.getFullYear() === MIN_YEAR && viewDate.getMonth() === 0;
    const isLastMonth = isFutureMonth(viewDate.getFullYear(), viewDate.getMonth() + 1);

    return (
        <div className={styles.wrapper}>
            {/* Popup lịch */}
            {isOpen && (
                <div
                    id="date-range-popup"
                    className={styles.popup}
                    role="dialog"
                    aria-label="Chọn khoảng ngày xem tin"
                >
                    {/* Hai ô ngày */}
                    <div className={styles.dateFields}>
                        <button
                            type="button"
                            className={`${styles.dateField} ${activeField === "start" ? styles.selectedField : ""}`}
                            onClick={handleStartField}
                        >
                            {startDate ? formatDate(startDate) : "Nhập ngày bắt đầu"}
                        </button>

                        <button
                            type="button"
                            className={` ${styles.dateField} ${activeField === "end" ? styles.selectedField : ""}`}
                            onClick={handleEndField}
                        >
                            {endDate ? formatDate(endDate) : "Nhập ngày kết thúc"}
                        </button>
                    </div>

                    {/* Thanh chọn tháng và năm */}
                    <div className={styles.calendarNav}>
                        <button
                            type="button"
                            className={styles.navArrow}
                            onClick={() => handleChangeMonth(-1)}
                            disabled={isFirstMonth}
                            aria-label="Tháng trước"
                        >
                            <FiChevronLeft />
                        </button>

                        <div className={styles.selectWrapper}>
                            <select
                                className={styles.selectBox}
                                value={viewDate.getMonth()}
                                onChange={handleMonthChange}
                                aria-label="Chọn tháng"
                            >
                                {MONTHS.map((month, index) => (
                                    <option
                                        key={month}
                                        value={index}
                                        disabled={isFutureMonth(
                                            viewDate.getFullYear(),
                                            index
                                        )}
                                    >
                                        {month}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown />
                        </div>

                        <div className={styles.selectWrapper}>
                            <select
                                className={styles.selectBox}
                                value={viewDate.getFullYear()}
                                onChange={handleYearChange}
                                aria-label="Chọn năm"
                            >
                                {years.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown />
                        </div>

                        <button
                            type="button"
                            className={styles.navArrow}
                            onClick={() => handleChangeMonth(1)}
                            disabled={isLastMonth}
                            aria-label="Tháng sau"
                        >
                            <FiChevronRight />
                        </button>
                    </div>

                    {/* Các thứ trong tuần */}
                    <div className={styles.weekDays}>
                        {WEEK_DAYS.map((day) => (
                            <span key={day}>{day}</span>
                        ))}
                    </div>

                    {/* Lưới ngày */}
                    <div className={styles.daysGrid}>
                        {calendarDays.map((date) => {
                            const isCurrentMonth =
                                date.getMonth() === viewDate.getMonth() &&
                                date.getFullYear() === viewDate.getFullYear();
                            const isFuture = dateValue(date) > dateValue(today);
                            const isStart = isSameDate(date, startDate);
                            const isEnd = isSameDate(date, endDate);
                            const isInRange =
                                startDate &&
                                endDate &&
                                dateValue(date) >= dateValue(startDate) &&
                                dateValue(date) <= dateValue(endDate);
                            const isToday = isSameDate(date, today);
                            const dayClass = [
                                styles.day,
                                !isCurrentMonth ? styles.outside : "",
                                isFuture ? styles.future : "",
                                isInRange ? styles.inRange : "",
                                isStart ? styles.rangeStart : "",
                                isEnd ? styles.rangeEnd : "",
                                isToday ? styles.today : "",
                            ]
                                .filter(Boolean)
                                .join(" ");

                            return (
                                <button
                                    key={date.toISOString()}
                                    type="button"
                                    className={dayClass}
                                    disabled={!isCurrentMonth || isFuture}
                                    onClick={() => handleSelectDate(date)}
                                    aria-label={formatDate(date)}
                                >
                                    {date.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    {/* Xác nhận */}
                    <div className={styles.confirmWrapper}>
                        <button
                            type="button"
                            className={styles.confirmButton}
                            onClick={handleConfirm}
                            disabled={!startDate || !endDate}
                        >
                            Xác nhận
                        </button>
                    </div>
                </div>
            )}

            {/* Nút mở popup */}
            <button
                type="button"
                className={styles.trigger}
                onClick={handleToggle}
                aria-expanded={isOpen}
                aria-controls="date-range-popup"
            >
                <FiCalendar className={styles.calendarIcon} />
                <span>Xem tin theo ngày</span>
            </button>
        </div>
    );
}

export default DateRangePicker;
