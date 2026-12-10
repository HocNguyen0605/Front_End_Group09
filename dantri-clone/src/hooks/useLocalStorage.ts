import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export function useLocalStorage<T>(key: string, initialValue:T): [T, Dispatch<SetStateAction<T>>]  {
    const [value, setValue] = useState(() => {
        try {
            const item = localStorage.getItem(key);
            return item !== null ? JSON.parse(item) : initialValue;
        } catch {
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn(
                `Không thể lưu dữ liệu vào localStorage với key: ${key}`,
                error
            );}
    }, [key, value]);

    return [value, setValue];
}