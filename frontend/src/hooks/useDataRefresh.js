/**
 * useDataRefresh - lightweight event bus for cross-section data synchronization.
 * 
 * When any page mutates data (add/edit/delete), it calls `triggerRefresh('donations')` etc.
 * All other pages that care about that data type will automatically re-fetch.
 * 
 * Usage:
 *   const { triggerRefresh } = useDataRefresh({ donations: fetchDonations, expenses: fetchExpenses });
 *   // After a mutation:
 *   triggerRefresh('donations');
 */
import { useEffect, useCallback } from 'react';

const EVENT_NAME = 'app:data-refresh';

export function triggerDataRefresh(dataType) {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { dataType } }));
}

export function useDataRefresh(handlers) {
    useEffect(() => {
        const listener = (e) => {
            const { dataType } = e.detail;
            // If a specific handler matches, call it. Otherwise call all handlers (for 'all').
            if (dataType === 'all') {
                Object.values(handlers).forEach(fn => fn && fn());
            } else if (handlers[dataType]) {
                handlers[dataType]();
            }
        };
        window.addEventListener(EVENT_NAME, listener);
        return () => window.removeEventListener(EVENT_NAME, listener);
    }, [handlers]);
}
