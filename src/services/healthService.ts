
import api from "../libb/api";

export type ConnectionStatus =
    | "checking"
    | "connected"
    | "degraded"
    | "unavailable"
    | "unknown";

export interface HealthResponse {
    success: boolean;
    status: "healthy" | "degraded";
    checkedAt: string;

    services: {
        qdrant: {
            status: "connected" | "unavailable";
        };

        gemini: {
            status: "connected" | "degraded" | "unavailable";
            chatModelAvailable: boolean;
            embeddingModelAvailable: boolean;
            chatModel: string;
            embeddingModel: string;
        };
    };
}

export async function getServiceHealth(): Promise<HealthResponse> {
    const response = await api.get<HealthResponse>(
        "/health",
        {
            timeout: 15000,
        }
    );

    return response.data;
}
