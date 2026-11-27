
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
        setHealth((previous) => ({
            ...previous,
            backend: "checking",
        }));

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
            console.error("[Frontend] Health check failed:", error);

            setHealth({
                backend: "unavailable",
                qdrant: "unknown",
                gemini: "unknown",
                checkedAt: null,
            });
        }
    }, []);

    useEffect(() => {
        // Check immediately when the application starts.
        void refresh();

        // Refresh service status every 60 seconds.
        const interval = window.setInterval(() => {
            void refresh();
        }, 60_000);

        return () => window.clearInterval(interval);
    }, [refresh]);

    return {
        health,
        refresh,
    };
}
