
import { useState } from "react";
import {
    FilePlus2,
    Files,
    MessageSquare,
    Plus,
    Sparkles,
    X,
} from "lucide-react";

import ChatHistory from "../chat/ChatHistory";
import DocumentList from "../documents/DocumentList";
import UploadDialog from "../documents/UploadDialog";

import { useChat } from "../../contexts/ChatContext";
import { useDocuments } from "../../contexts/DocumentContext";

interface SidebarProps {
    mobileOpen?: boolean;
    onClose?: () => void;
}

export default function Sidebar({
    mobileOpen = false,
    onClose,
}: SidebarProps) {
    const { newChat } = useChat();
    const { selectedDocument, documents } = useDocuments();

    const [showUpload, setShowUpload] = useState(false);

    function handleNewChat() {
        if (!selectedDocument) return;

        newChat(selectedDocument.id);
        onClose?.();
    }

    function handleUpload() {
        setShowUpload(true);
        onClose?.();
    }

    return (
        <>
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex h-full w-[min(88vw,320px)] -translate-x-full flex-col border-r border-white/[0.07] bg-[#0d1525] transition-transform duration-300 lg:relative lg:z-auto lg:h-full lg:w-[300px] lg:translate-x-0 ${
                    mobileOpen ? "translate-x-0" : ""
                }`}
            >

                {/* Sidebar heading */}
                <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.06] px-5">

                    <div className="flex items-center gap-2.5">
                        <Files size={18} className="text-indigo-400" />

                        <h2 className="text-sm font-semibold text-slate-200">
                            Workspace
                        </h2>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-1 text-[10px] font-medium text-slate-500">
                            {documents.length} files
                        </span>

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-white lg:hidden"
                            aria-label="Close sidebar"
                        >
                            <X size={18} />
                        </button>
                    </div>

                </div>

                <div className="flex min-h-0 flex-1 flex-col p-4">

                    {/* Add document */}
                    <button
                        type="button"
                        onClick={handleUpload}
                        className="group flex w-full items-center justify-center gap-2.5 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 transition-all hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:shadow-lg hover:shadow-indigo-950/20"
                    >
                        <FilePlus2
                            size={17}
                            className="transition-transform group-hover:-translate-y-0.5"
                        />
                        Add documents
                    </button>

                    {/* Documents */}
                    <div className="mt-7 flex min-h-0 flex-1 flex-col">

                        <div className="mb-3 flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Files size={14} className="text-slate-500" />

                                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    Your library
                                </h3>
                            </div>
                        </div>

                        <div className="min-h-[80px] overflow-y-auto pr-1">
                            <DocumentList />
                        </div>

                    </div>

                    {/* Chat history */}
                    <div className="mt-5 flex min-h-0 flex-1 flex-col border-t border-white/[0.07] pt-5">

                        <div className="mb-3 flex items-center justify-between px-1">

                            <div className="flex items-center gap-2">
                                <MessageSquare size={14} className="text-slate-500" />

                                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    Conversations
                                </h3>
                            </div>

                            <Sparkles size={14} className="text-indigo-400/70" />

                        </div>

                        <button
                            type="button"
                            onClick={handleNewChat}
                            disabled={!selectedDocument}
                            className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-xs font-medium text-slate-300 transition-all hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-indigo-200 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <Plus size={15} />
                            New conversation
                        </button>

                        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                            <ChatHistory />
                        </div>

                    </div>

                </div>

                {/* Footer */}
                <div className="shrink-0 border-t border-white/[0.06] px-5 py-3">
                    <p className="text-center text-[10px] tracking-wide text-slate-600">
                        MULTIMODAL RAG WORKSPACE
                    </p>
                </div>

            </aside>

            <UploadDialog
                open={showUpload}
                onClose={() => setShowUpload(false)}
            />
        </>
    );
}
