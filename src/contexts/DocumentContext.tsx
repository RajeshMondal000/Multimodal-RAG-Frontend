
/* eslint-disable react-refresh/only-export-components */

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

    const selectedIdRef = useRef<string | null>(null);

    // Correctly typed pending document store.
    const pendingDocumentsRef = useRef<Map<string, Document>>(
        new Map<string, Document>()
    );

    // Merge backend documents with locally pending uploads.
    const mergeDocuments = useCallback(
        (remoteDocuments: Document[]) => {
            const remoteIds = new Set(
                remoteDocuments.map((doc) => doc.id)
            );

            // Remove documents confirmed by the backend.
            for (const id of remoteIds) {
                pendingDocumentsRef.current.delete(id);
            }

            const pending = Array.from(
                pendingDocumentsRef.current.values()
            ).filter((doc) => !remoteIds.has(doc.id));

            const merged = new Map<string, Document>();

            pending.forEach((doc) => merged.set(doc.id, doc));

            remoteDocuments.forEach((doc) =>
                merged.set(doc.id, doc)
            );

            setDocuments(
                Array.from(merged.values()).map((doc) => ({
                    ...doc,
                    selected: doc.id === selectedIdRef.current,
                }))
            );
        },
        []
    );

    // Manually refresh documents.
    const refresh = useCallback(async () => {
        setLoading(true);

        try {
            const remoteDocuments = await getDocuments();

            mergeDocuments(remoteDocuments);
        } catch (error) {
            console.error("[Documents] Refresh failed:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [mergeDocuments]);

    // Add newly uploaded documents immediately.
    const addDocument = useCallback((document: Document) => {
        pendingDocumentsRef.current.set(document.id, document);

        setDocuments((previous) => [
            {
                ...document,
                selected: document.id === selectedIdRef.current,
            },
            ...previous.filter((doc) => doc.id !== document.id),
        ]);
    }, []);

    // Select a document.
    const selectDocument = useCallback((id: string) => {
        selectedIdRef.current = id;

        setSelectedDocumentId(id);

        setDocuments((previous) =>
            previous.map((doc) => ({
                ...doc,
                selected: doc.id === id,
            }))
        );
    }, []);

    // Delete a document.
    const removeDocument = useCallback(async (id: string) => {
        await deleteDocument(id);

        pendingDocumentsRef.current.delete(id);

        setDocuments((previous) =>
            previous.filter((doc) => doc.id !== id)
        );

        if (selectedIdRef.current === id) {
            selectedIdRef.current = null;
            setSelectedDocumentId(null);
        }
    }, []);

    // Initial document loading.
    // Keep this separate from refresh to avoid synchronous
    // state updates inside the initialization effect.
    useEffect(() => {
        let active = true;

        async function loadInitialDocuments() {
            try {
                const remoteDocuments = await getDocuments();

                if (!active) return;

                mergeDocuments(remoteDocuments);
            } catch (error) {
                console.error(
                    "[Documents] Initial loading failed:",
                    error
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadInitialDocuments();

        return () => {
            active = false;
        };
    }, [mergeDocuments]);

    const selectedDocument =
        documents.find(
            (doc) => doc.id === selectedDocumentId
        ) ?? null;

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
