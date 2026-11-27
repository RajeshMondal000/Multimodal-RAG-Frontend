
import {
    useState,
    useEffect,
    useCallback,
} from "react";

import {
    getServiceHealth,
    type ConnectionStatus,
} from "../services/healthService";

interface ServiceHealth {
    qdrant: ConnectionStatus;
    gemini: ConnectionStatus;
    backend: ConnectionStatus;
    checkedAt: string | null;
}

const initialState: ServiceHealth = {
    qdrant: "checking",
    gemini: "checking",
    backend: "checking",
    checkedAt: null,
};

export function useServiceHealth() {
    const [health, setHealth] =
        useState<ServiceHealth>(initialState);

    const refresh = useCallback(async () => {
        try {
            const response = await getServiceHealth();

            setHealth({
                backend: response.success
                    ? response.status === "healthy"
                        ? "connected"
                        : "degraded"
                    : "unavailable",

                qdrant: response.services.qdrant.status,
                gemini: response.services.gemini.status,
                checkedAt: response.checkedAt,
            });
        } catch (error) {
            console.error(
                "[Frontend] Health check failed:",
                error
            );

            setHealth({
                backend: "unavailable",
                qdrant: "unknown",
                gemini: "unknown",
                checkedAt: null,
            });
        }
    }, []);

    useEffect(() => {
        let active = true;

        const check = async () => {
            try {
                const response = await getServiceHealth();

                if (!active) return;

                setHealth({
                    backend: response.success
                        ? response.status === "healthy"
                            ? "connected"
                            : "degraded"
                        : "unavailable",

                    qdrant: response.services.qdrant.status,
                    gemini: response.services.gemini.status,
                    checkedAt: response.checkedAt,
                });
            } catch (error) {
                if (!active) return;

                console.error(
                    "[Frontend] Health check failed:",
                    error
                );

                setHealth({
                    backend: "unavailable",
                    qdrant: "unknown",
                    gemini: "unknown",
                    checkedAt: null,
                });
            }
        };

        // Run initial check.
        void check();

        // Check again every minute.
        const interval = window.setInterval(() => {
            void check();
        }, 60_000);

        return () => {
            active = false;
            window.clearInterval(interval);
        };
    }, []);

    return {
        health,
        refresh,
    };
}
