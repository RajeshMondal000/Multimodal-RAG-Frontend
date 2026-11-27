
import { LoaderCircle, Sparkles } from "lucide-react";

interface UploadProgressProps {
    progress: number;
    status: string;
}

export default function UploadProgress({
    progress,
    status,
}: UploadProgressProps) {
    return (
        <div className="mt-5 rounded-xl border border-indigo-400/15 bg-indigo-500/[0.06] p-4">

            <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <LoaderCircle
                        size={16}
                        className="shrink-0 animate-spin text-indigo-300"
                    />

                    <span className="truncate text-xs font-medium text-slate-200">
                        {status}
                    </span>
                </div>

                <span className="shrink-0 text-xs font-semibold tabular-nums text-indigo-300">
                    {progress}%
                </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-300"
                    style={{
                        width: `${progress}%`,
                    }}
                />
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
                <Sparkles size={12} className="text-indigo-400" />
                <span>Preparing your document for intelligent retrieval</span>
            </div>

        </div>
    );
}
