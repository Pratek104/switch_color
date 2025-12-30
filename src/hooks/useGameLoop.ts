import { useRef, useEffect, useCallback } from 'react';

export const useGameLoop = (
    onUpdate: (deltaTime: number) => void,
    isRunning: boolean
) => {
    const requestRef = useRef<number | null>(null);
    const previousTimeRef = useRef<number | null>(null);
    const isRunningRef = useRef(isRunning);

    // Sync ref with prop
    useEffect(() => {
        isRunningRef.current = isRunning;
        if (isRunning && requestRef.current === null) {
            previousTimeRef.current = performance.now();
            requestRef.current = requestAnimationFrame(animate);
        } else if (!isRunning && requestRef.current !== null) {
            cancelAnimationFrame(requestRef.current);
            requestRef.current = null;
            previousTimeRef.current = null;
        }
    }, [isRunning]);

    const animate = useCallback((time: number) => {
        if (!isRunningRef.current) return;

        if (previousTimeRef.current !== null) {
            const deltaTime = (time - previousTimeRef.current) / 1000; // ms to seconds

            // Cap delta time to prevent physics anomalies during lag spikes (e.g. max 50ms)
            const safeDelta = Math.min(deltaTime, 0.05);

            onUpdate(safeDelta);
        }

        previousTimeRef.current = time;
        requestRef.current = requestAnimationFrame(animate);
    }, [onUpdate]); // Dependency on stable onUpdate

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (requestRef.current !== null) {
                cancelAnimationFrame(requestRef.current);
            }
        };
    }, []);
};
