
import {
    MessageSquare,
    Trash2,
} from "lucide-react";

import type { ChatSession } from "../../types/chat";

interface Props {
    chat: ChatSession;
    selected: boolean;
    onClick: () => void;
    onDelete: () => void;
}

export default function ChatHistoryItem({
    chat,
    selected,
    onClick,
    onDelete,
}: Props) {
    return (
        <div
            className={`group flex items-center gap-1 rounded-xl border p-1 transition-all ${
                selected
                    ? "border-indigo-400/15 bg-indigo-500/[0.09]"
                    : "border-transparent hover:border-white/[0.06] hover:bg-white/[0.035]"
            }`}
        >
            <button
                type="button"
                onClick={onClick}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-2.5 text-left"
            >
                <MessageSquare
                    size={15}
                    className={`shrink-0 ${
                        selected ? "text-indigo-300" : "text-slate-500"
                    }`}
                />

                <div className="min-w-0 flex-1">
                    <p
                        className={`truncate text-xs font-medium ${
                            selected ? "text-indigo-100" : "text-slate-400"
                        }`}
                    >
                        {chat.title}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-600">
                        {chat.messages.length} messages
                    </p>
                </div>

            </button>

            <button
                type="button"
                onClick={() => {
                    if (window.confirm(`Delete "${chat.title}"?`)) {
                        onDelete();
                    }
                }}
                aria-label={`Delete conversation ${chat.title}`}
                title="Delete conversation"
                className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
            >
                <Trash2 size={13} />
            </button>
        </div>
    );
}
