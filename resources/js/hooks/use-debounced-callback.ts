import { useEffect, useMemo, useRef } from 'react';

export function useDebouncedCallback<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delayMs = 300,
) {
    const callbackRef = useRef(callback);

    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
    );

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    return useMemo(
        () =>
            (...args: Args) => {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = setTimeout(
                    () => callbackRef.current(...args),
                    delayMs,
                );
            },
        [delayMs],
    );
}
