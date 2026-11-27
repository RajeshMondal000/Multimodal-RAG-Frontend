
import { FilePlus2 } from "lucide-react";

import DocumentCard from "./DocumentCard";
import { useDocuments } from "../../contexts/DocumentContext";

export default function DocumentList() {
    const {
        documents,
        loading,
        selectDocument,
        removeDocument,
    } = useDocuments();

    if (loading) {
        return (
            <div className="space-y-3">
                {[1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-[66px] animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.025]"
                    />
                ))}
            </div>
        );
    }

    if (documents.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-white/[0.07] px-3 py-7 text-center">
                <FilePlus2 size={22} className="text-slate-600" />

                <p className="mt-3 text-xs font-medium text-slate-400">
                    Your library is empty
                </p>

                <p className="mt-1 text-[10px] leading-5 text-slate-600">
                    Add a document to start exploring your knowledge base.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {documents.map((doc) => (
                <DocumentCard
                    key={doc.id}
                    document={doc}
                    onClick={() => selectDocument(doc.id)}
                    onDelete={() => {
                        if (window.confirm(`Delete "${doc.name}"?`)) {
                            void removeDocument(doc.id).catch((error) => {
                                console.error("Failed to delete document:", error);
                            });
                        }
                    }}
                />
            ))}
        </div>
    );
}
