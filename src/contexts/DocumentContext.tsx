
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    useCallback,
    type ReactNode,
} from "react";

import {
    getDocuments,
    deleteDocument,
} from "../services/documentService";

import type { Document } from "../types/document";

interface DocumentContextType {
    documents: Document[];
    loading: boolean;
    selectedDocument: Document | null;
    selectDocument: (id: string) => void;
    addDocument: (document: Document) => void;
    removeDocument: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
}

const DocumentContext = createContext<DocumentContextType | null>(null);

interface Props {
    children: ReactNode;
}

export function DocumentProvider({ children }: Props) {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDocumentId, setSelectedDocumentId] =
        useState<string | null>(null);

    // Keeps the most recent selected ID available to asynchronous callbacks.
    const selectedIdRef = useRef<string | null>(null);

    // Newly uploaded documents stay visible until the backend confirms them.
    const pendingDocumentsRef = useRef<Map<string, Document>>(
        new Map()
    );

    const refresh = useCallback(async () => {
        setLoading(true);

        try {
            const remoteDocuments = await getDocuments();

            const remoteIds = new Set(
                remoteDocuments.map((doc) => doc.id)
            );

            // Remove optimistic entries once the backend returns them.
            for (const id of remoteIds) {
                pendingDocumentsRef.current.delete(id);
            }

            setDocuments(() => {
                const pending = Array.from(
                    pendingDocumentsRef.current.values()
                ).filter((doc) => !remoteIds.has(doc.id));

                const merged = new Map<string, Document>();

                pending.forEach((doc) => merged.set(doc.id, doc));
                remoteDocuments.forEach((doc) => merged.set(doc.id, doc));

                return Array.from(merged.values()).map((doc) => ({
                    ...doc,
                    selected: doc.id === selectedIdRef.current,
                }));
            });
        } catch (error) {
            console.error("[Documents] Refresh failed:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    function addDocument(document: Document) {
        pendingDocumentsRef.current.set(document.id, document);

        setDocuments((previous) => [
            {
                ...document,
                selected: document.id === selectedIdRef.current,
            },
            ...previous.filter((doc) => doc.id !== document.id),
        ]);
    }

    function selectDocument(id: string) {
        selectedIdRef.current = id;
        setSelectedDocumentId(id);

        setDocuments((previous) =>
            previous.map((doc) => ({
                ...doc,
                selected: doc.id === id,
            }))
        );
    }

    async function removeDocument(id: string) {
        await deleteDocument(id);

        pendingDocumentsRef.current.delete(id);

        setDocuments((previous) =>
            previous.filter((doc) => doc.id !== id)
        );

        if (selectedIdRef.current === id) {
            selectedIdRef.current = null;
            setSelectedDocumentId(null);
        }
    }

    useEffect(() => {
        void refresh().catch(() => {
            // Keep the current state and allow a later refresh.
        });
    }, [refresh]);

    const selectedDocument =
        documents.find((doc) => doc.id === selectedDocumentId) ?? null;

    return (
        <DocumentContext.Provider
            value={{
                documents,
                loading,
                selectedDocument,
                selectDocument,
                addDocument,
                removeDocument,
                refresh,
            }}
        >
            {children}
        </DocumentContext.Provider>
    );
}

export function useDocuments() {
    const context = useContext(DocumentContext);

    if (!context) {
        throw new Error(
            "useDocuments must be used inside DocumentProvider"
        );
    }

    return context;
}
