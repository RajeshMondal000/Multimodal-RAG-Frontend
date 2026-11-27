
import {
    FileSpreadsheet,
    FileText,
    Image as ImageIcon,
    Trash2,
    Check,
} from "lucide-react";

import type { Document } from "../../types/document";

interface Props {
    document: Document;
    onClick: () => void;
    onDelete: () => void;
}

export default function DocumentCard({
    document,
    onClick,
    onDelete,
}: Props) {
    const extension = document.name.split(".").pop()?.toLowerCase() ?? "";

    const isSpreadsheet = ["xlsx", "csv"].includes(extension);
    const isImage = document.type === "image";

    const Icon = isSpreadsheet
        ? FileSpreadsheet
        : isImage
            ? ImageIcon
            : FileText;

    return (
        <div
            className={`group relative flex items-center gap-2 rounded-xl border p-2 transition-all ${
                document.selected
                    ? "border-indigo-400/25 bg-indigo-500/[0.09] shadow-lg shadow-indigo-950/10"
                    : "border-transparent bg-white/[0.02] hover:border-white/[0.07] hover:bg-white/[0.045]"
            }`}
        >

            <button
                type="button"
                onClick={onClick}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left"
            >
                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        document.selected
                            ? "bg-indigo-500/20 text-indigo-300"
                            : "bg-white/[0.045] text-slate-400"
                    }`}
                >
                    <Icon size={17} />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className={`truncate text-xs font-medium ${
                            document.selected ? "text-indigo-100" : "text-slate-300"
                        }`}
                        title={document.name}
                    >
                        {document.name}
                    </p>

                    <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] uppercase text-slate-600">
                            {extension || "file"}
                        </span>

                        <span className="h-0.5 w-0.5 rounded-full bg-slate-600" />

                        <span className="text-[10px] text-slate-600">
                            {document.uploadedAt}
                        </span>
                    </div>
                </div>

                {document.selected && (
                    <Check
                        size={15}
                        className="mr-1 shrink-0 text-indigo-300"
                    />
                )}
            </button>

            <button
                type="button"
                onClick={(event) => {
                    event.stopPropagation();
                    onDelete();
                }}
                title="Delete document"
                aria-label={`Delete ${document.name}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
            >
                <Trash2 size={13} />
            </button>

        </div>
    );
}
