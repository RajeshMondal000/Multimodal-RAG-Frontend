export interface GenerationInfo {
    primaryProvider: "Gemini";
    primaryModel: string;

    modelProvider: "Gemini" | "Groq";
    modelUsed: string;

    fallbackUsed: boolean;

    fallbackReason?: {
        httpStatus?: number;
        providerStatus?: string;
        message: string;
    };
}

export interface Chat {
    id: string;
    title: string;
    documentCount: number;
    updatedAt: string;
    selected: boolean;
}

export interface Message {
    role: "user" | "assistant";
    content: string;
    generation?: GenerationInfo;
}

export interface ChatSession {
    id: string;
    documentId: string;
    title: string;
    messages: Message[];
    createdAt: string;
    updatedAt: string;
}