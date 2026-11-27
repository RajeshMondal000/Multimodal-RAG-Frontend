
import { UploadCloud, ShieldCheck } from "lucide-react";
import { useDropzone } from "react-dropzone";

interface UploadZoneProps {
    onFilesSelected: (files: File[]) => void;
}

export default function UploadZone({
    onFilesSelected,
}: UploadZoneProps) {
    const {
        getRootProps,
        getInputProps,
        isDragActive,
    } = useDropzone({
        multiple: true,
        onDrop: (acceptedFiles) => {
            onFilesSelected(acceptedFiles);
        },
    });

    return (
        <div
            {...getRootProps()}
            className={`group flex min-h-[230px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-all ${
                isDragActive
                    ? "border-indigo-400 bg-indigo-500/10"
                    : "border-white/[0.12] bg-[#0b1424] hover:border-indigo-400/40 hover:bg-indigo-500/[0.035]"
            }`}
        >
            <input {...getInputProps()} />

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 transition-transform group-hover:-translate-y-1">
                <UploadCloud size={27} />
            </div>

            <h3 className="text-base font-semibold text-slate-100">
                {isDragActive
                    ? "Drop your files here"
                    : "Drag and drop your documents"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
                or <span className="font-medium text-indigo-300">browse files</span> from your device
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["PDF", "DOCX", "XLSX", "CSV", "TXT", "MD", "HTML", "Images"].map((type) => (
                    <span
                        key={type}
                        className="rounded-md border border-white/[0.06] bg-white/[0.035] px-2 py-1 text-[10px] font-medium text-slate-500"
                    >
                        {type}
                    </span>
                ))}
            </div>

            <div className="mt-5 flex items-center gap-1.5 text-[10px] text-slate-600">
                <ShieldCheck size={13} />
                <span>Files are processed by your RAG workspace</span>
            </div>
        </div>
    );
}
