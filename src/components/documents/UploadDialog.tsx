
import { useState } from "react";
import {
    X,
    FileText,
    FileSpreadsheet,
    Image as ImageIcon,
    Trash2,
    UploadCloud,
    CheckCircle2,
} from "lucide-react";

import UploadZone from "./UploadZone";
import UploadProgress from "./UploadProgress";

import { useUpload } from "../../hooks/useUpload";
import { useDocuments } from "../../contexts/DocumentContext";
import ErrorAlert from "../common/ErrorAlert";

interface UploadDialogProps {
    open: boolean;
    onClose: () => void;
}

export default function UploadDialog({
    open,
    onClose,
}: UploadDialogProps) {
    const [files, setFiles] = useState<File[]>([]);

    const {
        upload,
        uploading,
        progress,
        error,
        status,
    } = useUpload();

    const {
        addDocument,
        refresh,
        selectDocument,
    } = useDocuments();

    if (!open) return null;

    function handleClose() {
        if (uploading) return;

        setFiles([]);
        onClose();
    }

    function getFileIcon(fileName: string) {
        const ext = fileName.split(".").pop()?.toLowerCase();

        if (["xlsx", "csv"].includes(ext ?? "")) {
            return FileSpreadsheet;
        }

        if (["png", "jpg", "jpeg", "webp"].includes(ext ?? "")) {
            return ImageIcon;
        }

        return FileText;
    }

    async function handleUpload() {
        if (!files.length || uploading) return;

        try {
            const outcome = await upload(files);

            const successfulUploads = outcome.successful;

            // Add only documents whose backend jobs completed.
            successfulUploads.forEach((uploaded) => {
                addDocument({
                    id: uploaded.documentId,
                    name: uploaded.fileName,
                    uploadedAt: uploaded.uploadedAt,
                    status: "ready",
                    type:
                        uploaded.fileName.split(".").pop()?.toLowerCase() ??
                        "document",
                    selected: false,
                });
            });

            if (successfulUploads.length > 0) {
                selectDocument(successfulUploads[0].documentId);

                window.setTimeout(() => {
                    void refresh().catch((refreshError) => {
                        console.error(
                            "Document refresh failed:",
                            refreshError
                        );
                    });
                }, 2500);
            }

            // Keep failed files in the dialog so they can be retried.
            if (outcome.failed.length > 0) {
                const failedNames = new Set(
                    outcome.failed.map((item) => item.fileName)
                );

                setFiles((previous) =>
                    previous.filter((file) =>
                        failedNames.has(file.name)
                    )
                );

                return;
            }

            if (successfulUploads.length === 0) {
                throw new Error("No documents were processed successfully.");
            }

            setFiles([]);
            onClose();

        } catch (uploadError) {
            console.error("Upload failed:", uploadError);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-md"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="upload-dialog-title"
                className="animate-fade-up my-auto w-full max-w-[580px] overflow-hidden rounded-3xl border border-white/[0.10] bg-[#111b2c] shadow-2xl shadow-black/50"
            >

                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5 sm:px-7">

                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                            <UploadCloud size={20} />
                        </div>

                        <div>
                            <h2
                                id="upload-dialog-title"
                                className="text-base font-semibold text-white"
                            >
                                Add documents
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Expand your knowledge workspace
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={uploading}
                        aria-label="Close upload dialog"
                        className="rounded-xl border border-white/[0.06] bg-white/[0.035] p-2 text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
                    >
                        <X size={17} />
                    </button>

                </div>

                {/* Content */}
                <div className="p-5 sm:p-7">

                    <UploadZone
                        onFilesSelected={(selectedFiles) => {
                            setFiles((previous) => {
                                const existing = new Set(
                                    previous.map(
                                        (file) =>
                                            `${file.name}-${file.size}-${file.lastModified}`
                                    )
                                );

                                const newFiles = selectedFiles.filter(
                                    (file) =>
                                        !existing.has(
                                            `${file.name}-${file.size}-${file.lastModified}`
                                        )
                                );

                                return [...previous, ...newFiles];
                            });
                        }}
                    />

                    {/* Selected files */}
                    {files.length > 0 && (
                        <div className="mt-6">

                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-slate-200">
                                    Selected files
                                </h3>

                                <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
                                    {files.length} files
                                </span>
                            </div>

                            <div className="max-h-40 space-y-2 overflow-y-auto pr-1">

                                {files.map((file) => {
                                    const Icon = getFileIcon(file.name);

                                    return (
                                        <div
                                            key={`${file.name}-${file.lastModified}`}
                                            className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b1424] p-3"
                                        >

                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-300">
                                                <Icon size={17} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-medium text-slate-200">
                                                    {file.name}
                                                </p>

                                                <p className="mt-1 text-[10px] text-slate-500">
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={uploading}
                                                onClick={() =>
                                                    setFiles((previous) =>
                                                        previous.filter(
                                                            (item) => item !== file
                                                        )
                                                    )
                                                }
                                                aria-label={`Remove ${file.name}`}
                                                className="rounded-lg p-2 text-slate-600 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                                            >
                                                <Trash2 size={15} />
                                            </button>

                                        </div>
                                    );
                                })}

                            </div>
                        </div>
                    )}

                    {uploading && (
                        <UploadProgress
                            progress={progress}
                            status={status}
                        />
                    )}

                    {error && (
                        <div className="mt-4">
                            <ErrorAlert
                                title="Upload failed"
                                message={error}
                            />
                        </div>
                    )}

                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] bg-[#0d1626] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">

                    <p className="hidden items-center gap-1.5 text-[10px] text-slate-600 sm:flex">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        Multiple document uploads supported
                    </p>

                    <div className="flex gap-2 sm:ml-auto">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={uploading}
                            className="flex-1 rounded-xl border border-white/[0.08] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.05] disabled:opacity-40 sm:flex-none"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleUpload()}
                            disabled={!files.length || uploading}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-950/30 transition-all hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none sm:flex-none"
                        >
                            {uploading ? (
                                <>
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <UploadCloud size={15} />
                                    Upload {files.length > 0 ? `(${files.length})` : ""}
                                </>
                            )}
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
}
