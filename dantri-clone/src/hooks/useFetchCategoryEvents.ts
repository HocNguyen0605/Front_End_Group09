import { useEffect, useState } from "react";
import {fetchCategoryEvents, type CategoryEvent} from "../services/categoryEventService";

interface CategoryEventState {
    categorySlug: string;
    events: CategoryEvent[];
    error: Error | null;
}

export function useFetchCategoryEvents(
    categorySlug: string | undefined
) {
    const [state, setState] = useState<CategoryEventState>({
        categorySlug: "",
        events: [],
        error: null,
    });

    useEffect(() => {
        if (!categorySlug) {
            return;
        }

        const currentSlug = categorySlug;
        let ignore = false;

        async function loadEvents() {
            try {
                const events = await fetchCategoryEvents(currentSlug);

                if (!ignore) {
                    setState({
                        categorySlug: currentSlug,
                        events,
                        error: null,
                    });
                }
            } catch (error) {
                if (!ignore) {
                    setState({
                        categorySlug: currentSlug,
                        events: [],
                        error:
                            error instanceof Error
                                ? error
                                : new Error(String(error)),
                    });
                }
            }
        }
        loadEvents();
        return () => {
            ignore = true;
        };
    }, [categorySlug]);

    const isCurrentCategory = state.categorySlug === categorySlug;

    return {
        events: isCurrentCategory ? state.events : [],
        loading: Boolean(categorySlug) && !isCurrentCategory,
        error: isCurrentCategory ? state.error : null,
    };
}
