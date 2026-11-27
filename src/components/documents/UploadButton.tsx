
import { Upload } from "lucide-react";

interface UploadButtonProps {
    onClick: () => void;
}

export default function UploadButton({
    onClick,
}: UploadButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 transition-all hover:border-indigo-400/40 hover:bg-indigo-500/15"
        >
            <Upload size={17} />
            Add documents
        </button>
    );
}
